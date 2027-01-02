/* «Mi cuaderno»: planificador personal. La idea: meta → pasos → un día → conseguido.
   Todo son elementos «pl:…»: se sincronizan entre tus dispositivos y NUNCA van al enlace compartido.
   Las fotos se quedan en el dispositivo (IndexedDB): no se sincronizan ni se exportan. */
const MiDia = (() => {
  const CATS = { vida: 'Vida', trabajo: 'Trabajo', cuerpo: 'Cuerpo', idiomas: 'Idiomas', casa: 'Casa' };
  const REPS = { '': 'No', d: 'Cada día', l: 'Lunes a viernes', s: 'Cada semana' };
  const BASE = { agua: ['Vasos de agua', 8], pasos: ['8.000 pasos', 1], estirar: ['Estirar 10 min', 1], kobo: ['Repasar Mes mots en el Kobo', 1], dormir: ['Dormir 7–8 horas', 1] };
  const REFLE = [['bien', 'Lo que ha ido bien'], ['dificil', 'Lo que ha sido difícil'], ['aprendo', 'Lo que he aprendido'], ['ajusto', 'Lo que cambio'], ['foco', 'Mi foco de la próxima semana']];
  const BST = { leyendo: 'Leyendo', leido: 'Leído', quiero: 'Quiero leerlo' }, LANGS = ['Español', 'Francés', 'Euskera', 'Inglés', 'Alemán', 'Italiano'];
  /* Partes que cada uno puede quitar. Al quitarlas no se borra nada: vuelven con todo al activarlas */
  const PARTES = { piano: 'Piano', libros: 'Lecturas', discos: 'Discos', habitos: 'Hábitos', diario: 'Diario del día' };
  const on = p => { const v = it('pl:set:ver'); return !(v && v.off.includes(p)); };
  const it = id => { const r = items[id]; return r && !r.deleted ? r : null; }, all = p => Object.values(items).filter(r => !r.deleted && r.id.startsWith(p));
  const time = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
  const D = '\\d{4}-\\d\\d-\\d\\d', ID = new RegExp(`^pl:(task:\\w{1,30}|tick:\\w{1,30}:${D}|day:${D}|week:${D}|hab:\\w{1,30}|hc:\\w{1,30}:${D}|goal:\\w{1,30}|win:\\w{1,30}|libro:\\w{1,30}|disco:\\w{1,30}|piano:\\w{1,30}|set:piano|set:curso|set:ver|bloque:\\w{1,20}|st:[\\w-]{1,40})$`);
  const three = a => [0, 1, 2].map(i => str(a && a[i], 200)), flags = a => [0, 1, 2].map(i => !!(a && a[i] === true));
  function cleanItem(id, r) {
    if (!ID.test(id)) return null;
    const o = { id, updated: num(r.updated, 0, 9e15) || 0 }, k = id.split(':')[1];
    if (r.deleted === true) { o.deleted = true; return o; }
    if (k === 'task') { if (!isDate(r.date) || !str(r.t, 200).trim()) return null; o.date = r.date; o.t = str(r.t, 200).trim(); o.time = time(r.time); o.cat = CATS[r.cat] ? r.cat : 'vida'; o.rep = REPS[r.rep] ? r.rep : ''; }
    else if (k === 'tick') o.v = r.v === true;
    else if (k === 'day') { o.energy = num(r.energy, 1, 10); o.mood = num(r.mood, 1, 5); o.p = three(r.p); o.pd = flags(r.pd); o.win = str(r.win, 500); o.note = str(r.note, 3000); }
    else if (k === 'week') { o.p = three(r.p); o.pd = flags(r.pd); REFLE.forEach(([q]) => { o[q] = str(r[q], 1500); }); }
    else if (k === 'hab') { if (!str(r.n, 80).trim()) return null; o.n = str(r.n, 80).trim(); o.goal = Math.round(num(r.goal, 1, 20) || 1); }
    else if (k === 'hc') o.v = Math.round(num(r.v, 0, 20) || 0);
    else if (k === 'libro') { if (!str(r.t, 200).trim()) return null; o.t = str(r.t, 200).trim(); o.a = str(r.a, 150).trim(); o.st = BST[r.st] ? r.st : 'leyendo'; o.fin = isDate(r.fin) ? r.fin : ''; if (o.st === 'leido' && !o.fin) return null; o.lang = LANGS.includes(r.lang) ? r.lang : ''; o.pag = Math.round(num(r.pag, 0, 20000) || 0); o.tot = Math.round(num(r.tot, 1, 20000) || 0); o.stars = num(r.stars, 1, 5); o.note = str(r.note, 3000); }
    else if (k === 'disco') { if (!isDate(r.date) || !str(r.t, 200).trim()) return null; o.date = r.date; o.t = str(r.t, 200).trim(); o.a = str(r.a, 150).trim(); o.stars = num(r.stars, 1, 5); o.note = str(r.note, 3000); }
    else if (k === 'piano') { const m = Math.round(num(r.min, 1, 600) || 0); if (id === 'pl:set:piano' || !isDate(r.date) || !m) return null; o.date = r.date; o.min = m; o.les = Math.round(num(r.les, 0, 200) || 0); o.t = str(r.t, 200).trim(); o.note = str(r.note, 2000); }
    else if (id === 'pl:set:ver') o.off = Object.keys(PARTES).filter(x => Array.isArray(r.off) && r.off.includes(x));
    else if (k === 'bloque') { if (!isDate(r.date)) return null; o.date = r.date; }
    else if (id === 'pl:set:curso') { if (!CURSOS[r.c]) return null; o.c = r.c; o.b = Math.min(CURSOS[r.c][1].length - 1, Math.round(num(r.b, 0, 20) || 0)); o.n = Math.round(num(r.n, 0, 500) || 0); o.ini = isDate(r.ini) ? r.ini : '2027-01-02'; o.fin = isDate(r.fin) ? r.fin : ''; o.tot = {}; if (r.tot && typeof r.tot === 'object') Object.keys(CURSOS).forEach(c => CURSOS[c][1].forEach((b, i) => { const v = num(r.tot[c + i], 0, 500); if (v != null) o.tot[c + i] = Math.round(v); })); }
    else if (k === 'set') { o.sem = [1, 2, 3, 4, 5, 6, 0].filter(x => (Array.isArray(r.sem) ? r.sem : [2, 4, 0]).includes(x)); if (!o.sem.length) o.sem = [2, 4, 0]; o.dias = o.sem.length; o.min = Math.round(num(r.min, 1, 240) || 10); }
    else if (k === 'win') { if (!isDate(r.date) || !str(r.t, 300).trim()) return null; o.date = r.date; o.t = str(r.t, 300).trim(); }
    else if (k === 'goal') { if (!str(r.t, 200).trim()) return null; o.t = str(r.t, 200).trim(); o.why = str(r.why, 500); o.cat = CATS[r.cat] ? r.cat : 'vida'; o.due = isDate(r.due) ? r.due : ''; o.done = r.done === true; o.at = isDate(r.at) ? r.at : ''; o.steps = (Array.isArray(r.steps) ? r.steps : []).slice(0, 40).map(s => ({ t: str(s && s.t, 200).trim(), d: !!(s && s.d === true), on: s && isDate(s.on) ? s.on : '', at: s && isDate(s.at) ? s.at : '' })).filter(s => s.t); }
    else o.time = time(r.time);
    return o;
  }

  /* ───── datos ───── */
  const copy = (r, x) => { const o = Object.assign({}, r, x); delete o.id; delete o.updated; return o; };
  const dayOf = d => it('pl:day:' + d) || { energy: null, mood: null, p: ['', '', ''], pd: [false, false, false], win: '', note: '' }, setDay = (d, x) => put('pl:day:' + d, copy(dayOf(d), x));
  const weekRec = w => it('pl:week:' + w) || { p: ['', '', ''], pd: [false, false, false] }, setWeek = (w, x) => put('pl:week:' + w, copy(weekRec(w), x));
  const goals = () => all('pl:goal:').sort((a, b) => a.done - b.done || ((a.due || '9') < (b.due || '9') ? -1 : 1));
  const falls = (t, d) => t.date === d || (t.rep && d > t.date && (t.rep === 'd' || (t.rep === 'l' && parse(d).getDay() % 6 !== 0) || (t.rep === 's' && parse(d).getDay() === parse(t.date).getDay())));
  const key = t => t.id.slice(8), ticked = (t, d) => { const r = it(`pl:tick:${key(t)}:${d}`); return !!(r && r.v); };
  function agenda(d) {
    const a = all('pl:task:').filter(t => falls(t, d)).map(t => ({ t: t.t, time: t.time, tag: CATS[t.cat], cls: 'c-' + t.cat, grp: 'mio', done: ticked(t, d), act: 'task', id: t.id }));
    goals().forEach(g => g.steps.forEach((s, i) => { if (s.on === d) a.push({ t: s.t, time: '', tag: 'Meta', sub: g.t, cls: 'meta', grp: 'meta', done: s.d, act: 'step', id: g.id, i }); }));
    onDate(me, d).filter(s => !s.optional && state(me, s).status !== 'skipped').forEach(s => { const h = it('pl:st:' + s.id); a.push({ t: s.title, time: h ? h.time : '', tag: PLAN_NAME[s.plan], cls: s.plan, grp: s.plan, done: state(me, s).status === 'done', act: 'sess', id: s.id }); });
    const c = ViaJacobi.dayOn(d); if (c) a.push({ t: ViaJacobi.label(c), time: '', tag: 'ViaJacobi', cls: 'via', grp: 'via', done: ViaJacobi.isDone(c), act: 'via', id: c.id });
    const k = curso(); if (k && d >= k.ini) { const p = piano().filter(x => x.date === d), on = pset().sem.includes(parse(d).getDay()), q = pos(k); if ((on && (q.d < q.all || p.length)) || (p.length && on)) a.push({ t: 'Piano', sub: p.length ? hm(p.reduce((a, x) => a + x.min, 0)) : d >= today() ? nBl(k.c, k.b) + (d === today() && q.d < q.all ? `, lección ${Math.min(k.n + 1, q.t[k.b])}` : '') : '', time: '', tag: 'Piano', cls: 'pia', grp: 'pia', done: p.length > 0, act: 'pia', id: p.length ? p[0].id : '' }); }
    return a.sort((x, y) => (x.time || '99') < (y.time || '99') ? -1 : (x.time || '99') > (y.time || '99') ? 1 : 0);
  }
  function habits() {
    if (!on('habitos')) return [];
    const o = Object.keys(BASE).filter(k => !items['pl:hab:' + k]).map(k => ({ k, n: BASE[k][0], goal: BASE[k][1] }));
    return o.concat(all('pl:hab:').sort((a, b) => a.id < b.id ? -1 : 1).map(r => ({ k: r.id.slice(7), n: r.n, goal: r.goal })));
  }
  const hval = (k, d) => { const r = it(`pl:hc:${k}:${d}`); return r ? r.v : 0; };
  const late = () => { const t = today(), o = []; all('pl:task:').forEach(x => { if (!x.rep && x.date < t && !ticked(x, x.date)) o.push({ t: x.t, date: x.date, act: 'task', id: x.id }); }); goals().forEach(g => !g.done && g.steps.forEach((s, i) => { if (s.on && s.on < t && !s.d) o.push({ t: s.t, date: s.on, act: 'step', id: g.id, i }); })); return o.sort((a, b) => a.date < b.date ? -1 : 1); };
  const planPart = p => { const s = SESSIONS.filter(x => x.plan === p && counts(x)); return [s.filter(x => state(me, x).status === 'done').length, s.length]; };
  const pct = (n, t) => t ? Math.round(n / t * 100) : 0;
  const gPct = g => g.done ? 100 : g.steps.length ? pct(g.steps.filter(s => s.d).length, g.steps.length) : 0;

  /* ───── libros, discos y piano ───── */
  const books = () => on('libros') ? all('pl:libro:') : [], discs = () => (on('discos') ? all('pl:disco:') : []).sort((a, b) => a.date < b.date ? 1 : -1), piano = () => (on('piano') ? all('pl:piano:') : []).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.updated - a.updated);
  const pset = () => it('pl:set:piano') || { dias: 3, min: 10, sem: [2, 4, 0] }, pdays = w => new Set(piano().filter(p => monday(p.date) === w).map(p => p.date)).size;
  const hm = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + m % 60 + ' min' : ''}`, byA = x => x.a ? ` de ${x.a}` : '', stars = n => n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '';

  /* ───── lo conseguido: sale solo de lo que marcas y registras ───── */
  function wins() {
    const o = [], add = (date, t, k) => { if (date && date <= today()) o.push({ date, t, k }); };
    all('pl:win:').forEach(w => o.push({ date: w.date, t: w.t, k: 'mio', id: w.id }));
    all('pl:day:').forEach(r => r.win && add(r.id.slice(7), r.win, 'bueno'));
    goals().forEach(g => { if (g.done) add(g.at || today(), 'Meta conseguida: ' + g.t, 'meta'); g.steps.forEach(s => s.d && add(s.at || s.on, `${s.t} (${g.t})`, 'paso')); });
    [['tcf', 'de TCF'], ['run', 'de carrera'], ['str', 'de fuerza']].forEach(([p, n]) => { const ds = SESSIONS.filter(s => s.plan === p && counts(s) && state(me, s).status === 'done').map(s => state(me, s).date).sort(), tot = planPart(p)[1]; [1, 5, 10, 15, 20, tot].forEach(q => { if (ds.length >= q) add(ds[q - 1], q === 1 ? `Primera sesión ${n}` : q === tot ? `Plan completo ${n}: ${q} sesiones` : `${q} sesiones ${n}`, p); }); });
    books().forEach(b => b.st === 'leido' && add(b.fin, `Libro leído: ${b.t}${byA(b)}`, 'libro'));
    const di = discs().reverse(); [1, 10, 25, 50, 100, 200].forEach(q => { if (di.length >= q) add(di[q - 1].date, q === 1 ? `Primer disco del cuaderno: ${di[0].t}` : `${q} discos escuchados`, 'disco'); });
    if (on('piano')) all('pl:bloque:').forEach(x => { const [c, i] = x.id.slice(10).split('_'); if (CURSOS[c] && CURSOS[c][1][i]) add(x.date, `${CURSOS[c][0]}, ${nBl(c, +i)}: terminado`, 'piano'); });
    const pi = piano().reverse(); let mins = 0; if (pi[0]) add(pi[0].date, 'Vuelvo a tocar el piano', 'piano'); pi.forEach(p => { [1, 5, 10, 25, 50, 100].forEach(q => { if (mins < q * 60 && mins + p.min >= q * 60) add(p.date, `${plur(q, 'hora', 'horas')} de piano`, 'piano'); }); mins += p.min; });
    [...new Set(pi.map(p => monday(p.date)))].forEach(w => { const ds = [...new Set(pi.filter(p => monday(p.date) === w).map(p => p.date))].sort(), n = pset().dias; if (ds.length >= n) add(ds[n - 1], `Piano ${plur(n, 'día', 'días')} en la semana`, 'piano'); });
    const runs = list(me, 'run').filter(r => r.dist).reverse(); let km = 0, best = 0; runs.forEach(r => { [10, 25, 50, 100, 150, 200, 300].forEach(q => { if (km < q && km + r.dist >= q) add(r.date, `${q} km corridos en total`, 'run'); }); km += r.dist; if (best && r.dist > best) add(r.date, `Tu carrera más larga: ${fNum(r.dist)} km`, 'run'); best = Math.max(best, r.dist); });
    const lv = {}; list(me, 'tcf').filter(r => r.unit === 'pts').reverse().forEach(r => ['CO', 'EL', 'CE'].forEach(k => [[400, 'B2'], [500, 'C1']].forEach(([q, n]) => { if (r[k] >= q && !lv[k + n]) { lv[k + n] = 1; add(r.date, `${n} en ${k}: ${r[k]} puntos`, 'tcf'); } })));
    RUN_WEEKS.forEach(w => { const ss = SESSIONS.filter(s => counts(s) && monday(s.date) === w.from); if (ss.length && ss.every(s => state(me, s).status === 'done')) add(addDays(w.from, 6) > today() ? today() : addDays(w.from, 6), 'Semana completa: todas las sesiones', 'semana'); });
    ViaJacobi.doneDays().forEach(c => add(c.date || today(), 'ViaJacobi: ' + c.t, 'via'));
    return o.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  }

  /* ───── fotos, solo en este dispositivo ───── */
  const db = () => new Promise((ok, no) => { const q = indexedDB.open('lafoulee-fotos', 1); q.onupgradeneeded = () => q.result.createObjectStore('f'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const tx = async (m, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('f', m), r = f(t.objectStore('f')); t.oncomplete = () => { ok(r && r.result); d.close(); }; t.onerror = t.onabort = () => no(t.error); }); };
  const shrink = file => new Promise((ok, no) => { const u = new FileReader(); u.onerror = no; u.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => { const k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.82)); }; im.src = u.result; }; u.readAsDataURL(file); });
  async function mount() {
    const sg = $('#main .cseg'), on = sg && sg.querySelector('[aria-pressed=true]'); if (on) sg.scrollLeft = on.offsetLeft - sg.offsetLeft - (sg.clientWidth - on.offsetWidth) / 2;
    for (const el of document.querySelectorAll('#main [data-foto]')) { try { const v = await tx('readonly', s => s.get(me + ':' + el.dataset.foto)); if (v && /^data:image\//.test(v)) { el.innerHTML = `<img alt="Foto de la semana del ${fShort(el.dataset.foto)}" src="${v}">`; el.classList.add('con'); el.parentNode.classList.add('con'); } } catch (e) { /* sin fotos */ } }
    const g = $('#gal'); if (g) try { const ks = (await tx('readonly', s => s.getAllKeys())).filter(k => String(k).startsWith(me + ':')).sort().reverse(); let h = ''; for (const k of ks.slice(0, 30)) { const v = await tx('readonly', s => s.get(k)), w = String(k).split(':')[1]; if (/^data:image\//.test(v) && isDate(w)) h += `<figure><img alt="" src="${v}"><figcaption>Semana del ${fShort(w)}</figcaption></figure>`; } if (h && $('#gal') === g) g.innerHTML = `<h2>Fotos del año</h2><div class="gal">${h}</div>`; } catch (e) { /* sin fotos */ }
  }

  /* ───── curso de piano (musihacks.com) ─────
     Bloques y número de lecciones contados en la página del curso el 2 ene 2027, sin los PDF: aproximados y editables en la app. */
  const CURSO_URL = 'https://www.musihacks.com/aprende-a-tocar-el-piano';
  const CURSOS = {
    basico: ['Piano Básico', [['Familiarízate con el piano', 9], ['Acordes básicos con la mano derecha', 20], ['La temida mano izquierda', 27], ['La jungla de los acordes', 38], ['Cómo tocar cualquier canción que te guste', 24], ['Despedida', 5]]],
    melodias: ['Piano Melodías', [['Bienvenida', 4], ['Repaso de ritmos y acordes', 30], ['Partituras y pulso', 42], ['Despertamos la mano derecha', 75], ['Ligaduras, puntillos y contratiempos', 93], ['El gran final', 55], ['Desafíos', 70]], 0],
    acomp: ['Piano Acompañamientos', [['Pongámonos al día', 5], ['Pedal y dinámicas', 24], ['Arpegios, bajos y notas de paso', 49], ['Invertir acordes', 31], ['Séptimas, add y sus', 47], ['Ejercicios finales', 43]], 0],
    part: ['Piano Partituras', [['¡Arrancamos!', 25], ['Estudio II', 49], ['Greensleeves', 57], ['El castillo ambulante', 108], ['Hallelujah', 57], ['In the Hall of the Mountain King', 49], ['Forrest Gump', 73], ['Adiós a los nombres de las notas', 84], ['El concierto de Mercurio', 5], ['Trabajo final: Para Elisa', 54], ['Trabajo final: Bohemian Rhapsody', 44]], 0]
  };
  const curso = () => on('piano') ? it('pl:set:curso') : null, nBl = (c, i) => /^(Despedida|Desafíos|El concierto|Trabajo final)/.test(CURSOS[c][1][i][0]) ? CURSOS[c][1][i][0] : `Bloque ${i + (CURSOS[c][2] === 0 ? 0 : 1)}: ${CURSOS[c][1][i][0]}`;
  const tots = (k, c) => CURSOS[c][1].map((b, i) => { const t = k && k.tot && k.tot[c + i]; return t == null ? b[1] : t; });
  /* posición total ↔ bloque y lección */
  function pos(k) { const t = tots(k, k.c), all = t.reduce((a, b) => a + b, 0), d = t.slice(0, k.b).reduce((a, b) => a + b, 0) + Math.min(k.n, t[k.b]); return { t, all, d }; }
  function advance(x) {
    const k = curso(); if (!k || !x) return; const p = pos(k), to = Math.max(0, Math.min(p.all, p.d + x)); let b = 0, acc = 0;
    while (b < p.t.length - 1 && to >= acc + p.t[b]) { acc += p.t[b]; b++; }
    const ends = []; p.t.reduce((a, t, i) => { const e = a + t; if (t) ends.push([i, e]); return e; }, 0);
    ends.forEach(([i, e]) => { const id = `pl:bloque:${k.c}_${i}`; if (to >= e && p.d < e) put(id, { date: today() }); else if (to < e && it(id)) removeItem(id); });
    put(k.id, copy(k, { b, n: to - acc }));
    const hit = ends.filter(([, e]) => to >= e && p.d < e).pop(); if (hit) setTimeout(() => toast(to === p.all ? `¡${CURSOS[k.c][0]} terminado!` : `¡${nBl(k.c, hit[0])}, terminado!`), 50);
  }
  /* La meta genérica de la v16 se retira si no se había empezado: ahora manda el curso */
  function seed() { const g = me === 'ainara' && it('pl:goal:piano4'); if (g && !g.steps.some(x => x.d)) removeItem(g.id); }

  /* ───── pantallas ───── */
  let sub = '', oldOpen = false, day = null, month = null, wk = null, open = false, off = {}, cy = null;
  const SUBS = { semanas: [['semana', 'Semana'], ['mes', 'Mes'], ['plan', 'Plan']], ano: [['metas', 'Metas'], ['cultura', 'Cultura'], ['logros', 'Logros']] };
  const subs = () => (SUBS[tab] || []).filter(s => s[0] !== 'cultura' || cult()), cs = () => { const l = subs(); return l.length ? (l.find(s => s[0] === sub) || l[0])[0] : 'inicio'; };
  const jump = v => { sub = v; tab = Object.keys(SUBS).find(t => SUBS[t].some(s => s[0] === v)) || 'hoy'; };
  const cur = () => day || today(), curW = () => wk || monday(today());
  const seg = () => subs().length ? `<div class="seg cseg">${subs().map(s => `<button data-act="d-sub" data-v="${s[0]}" aria-pressed="${s[0] === cs()}">${s[1]}</button>`).join('')}</div>` : '';
  const ring = (p, n, big) => { const c = 2 * Math.PI * 26; return `<div class="rg ${big ? 'big-r' : ''}"><svg viewBox="0 0 62 62" role="img" aria-label="${esc(n)}: ${p} %"><circle class="r0" cx="31" cy="31" r="26"/><circle class="r1" cx="31" cy="31" r="26" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 31 31)" ${p ? '' : 'opacity="0"'}/><text x="31" y="36" text-anchor="middle">${p} %</text></svg>${n ? `<span>${n}</span>` : ''}</div>`; };
  const ck = (on, a, label) => `<button class="ck ${on ? 'on' : ''}" ${a} aria-pressed="${!!on}" aria-label="${esc(label)}">${on ? '✓' : ''}</button>`;
  const line = (a, d, small) => `<div class="ag ${a.done ? 'on' : ''}">${ck(a.done, `data-act="d-tick" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}" data-d="${d}"`, a.t + ' hecho')}<button class="agt" data-act="d-open" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}" data-d="${d}">${a.time ? `<span class="num tm">${a.time}</span>` : ''}<span class="nm">${esc(a.t)}${a.sub ? `<small>${esc(a.sub)}</small>` : ''}</span>${small ? `<i class="pt ${a.cls}"></i>` : `<span class="chip ${a.cls}">${a.tag}</span>`}</button></div>`;
  const adder = (id, d, ph, mini) => `<div class="adder"><input id="${id}" maxlength="200" placeholder="${ph}" aria-label="${ph}" data-add="${d}"><button data-act="d-quick" data-for="${id}" data-d="${d}" ${mini ? 'aria-label="Añadir"' : ''}>${mini ? '+' : 'Añadir'}</button></div>`;
  const GR = [['tcf', 'TCF'], ['run', 'Carrera'], ['str', 'Fuerza'], ['via', 'ViaJacobi'], ['pia', 'Piano'], ['meta', 'Metas'], ['mio', 'Mis cosas']];

  /* Hoy: solo lo que toca ese día. Lo demás vive en Semana y en Mi año */
  function viewInicio() {
    const t = today(), d = cur(), isT = d === t, ag = agenda(d), hb = habits(), x = dayOf(d), lt = isT ? late() : [];
    const left = [['TCF', EXAM_DATE], ['10K', RACE_DATE]].filter(e => e[1] >= t).map(e => e[1] === t ? `${e[0]} hoy` : `${e[0]} en ${plur(diff(t, e[1]), 'día', 'días')}`).join(', ');
    const num = hb.filter(b => b.goal > 1), bin = hb.filter(b => b.goal === 1);
    return `<header class="ch"><div><h1 class="fecha">${cap(fLong(d))}</h1><p class="soft">${isT ? left : '<button class="lnk" data-act="d-today">Volver a hoy</button>'}</p></div><div class="nv"><button class="round" data-act="d-go" data-n="-1" aria-label="Día anterior">‹</button><button class="round" data-act="d-go" data-n="1" aria-label="Día siguiente">›</button></div></header>
      ${isT && t > addDays(EXAM_DATE, -7) && t < EXAM_DATE ? `<div class="card">${rulesHtml(false).replace('<details ', '<details style="margin:0" ')}</div>` : ''}
      <section class="card dia">${ag.map(a => line(a, d, true)).join('') || '<p class="soft" style="margin:8px 0">Nada apuntado.</p>'}${adder('q-day', d, 'Añadir una tarea', true)}
      ${lt.length ? `<button class="fold late" data-act="d-late" aria-expanded="${oldOpen}"><span>${plur(lt.length, 'cosa pendiente', 'cosas pendientes')} de otros días</span><span aria-hidden="true">${oldOpen ? '–' : '+'}</span></button>${oldOpen ? lt.slice(0, 12).map(a => `<div class="ag">${ck(false, `data-act="d-tick" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}" data-d="${a.date}"`, a.t + ' hecho')}<span class="nm">${esc(a.t)}<small>${cap(fShort(a.date))}</small></span><button class="lnk" data-act="d-tod" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}">Pasar a hoy</button></div>`).join('') : ''}` : ''}</section>
      ${on('habitos') ? `<section class="card"><div class="ttl"><h3>Hábitos</h3><button class="lnk" data-act="d-habits">Editar</button></div>${num.map(b => { const v = hval(b.k, d); return `<div class="hab"><span class="cn num">${v}/${b.goal}</span><span>${esc(b.n)}</span><span class="pm"><button data-act="d-hab" data-k="${b.k}" data-v="${Math.max(0, v - 1)}" aria-label="Quitar uno a ${esc(b.n)}">−</button><button data-act="d-hab" data-k="${b.k}" data-v="${Math.min(20, v + 1)}" aria-label="Sumar uno a ${esc(b.n)}">+</button></span></div>`; }).join('')}${bin.length ? `<div class="hp">${bin.map(b => { const v = hval(b.k, d); return `<button data-act="d-hab" data-k="${b.k}" data-v="${v ? 0 : 1}" aria-pressed="${!!v}">${v ? '✓ ' : ''}${esc(b.n)}</button>`; }).join('')}</div>` : ''}${hb.length ? '' : '<p class="soft">Sin hábitos.</p>'}</section>` : ''}
      ${on('diario') ? `<section class="card"><button class="fold" data-act="d-fold" aria-expanded="${open}"><h3>Mi diario de ${isT ? 'hoy' : 'este día'}</h3><span aria-hidden="true">${open ? '–' : '+'}</span></button>${open ? `<div class="f"><label for="p-en">Energía: <span id="p-env" class="num">${x.energy ? x.energy + '/10' : 'sin apuntar'}</span></label><input id="p-en" class="range" type="range" min="1" max="10" step="1" value="${x.energy || 5}" data-pl="energy"></div><p class="lab">¿Cómo ha ido? <span class="soft" style="font-weight:400">1 = difícil, 5 = muy bien</span></p><div class="pick" style="margin-bottom:14px">${[1, 2, 3, 4, 5].map(i => `<button data-act="d-mood" data-v="${i}" aria-pressed="${x.mood === i}">${i}</button>`).join('')}</div><div class="f"><label for="p-win">Algo bueno de hoy</label><input id="p-win" class="ln" maxlength="500" value="${esc(x.win)}" data-pl="win" placeholder="Escribe aquí"></div><div class="f" style="margin:0"><label for="p-note">Notas</label><textarea id="p-note" class="ln" maxlength="3000" data-pl="note" placeholder="Escribe aquí">${esc(x.note)}</textarea></div>` : ''}</section>` : ''}`;
  }
  function viewMes() {
    const t = today(), d = cur(), mm = month || t.slice(0, 8) + '01', m0 = monday(mm), nx = addDays(mm, 32).slice(0, 8) + '01', rows = Math.ceil(diff(m0, nx) / 7);
    return `<section class="card"><div class="ttl"><button class="round" data-act="d-month" data-n="-1" aria-label="Mes anterior">‹</button><h3 style="text-align:center">${cap(MESES[parse(mm).getMonth()])} ${mm.slice(0, 4)}</h3><button class="round" data-act="d-month" data-n="1" aria-label="Mes siguiente">›</button></div>
        <div class="fl">${GR.filter(g => g[0] !== 'pia' || on('piano')).map(([k, n]) => `<button data-act="d-filter" data-v="${k}" aria-pressed="${!off[k]}"><i class="pt ${k}"></i>${n}</button>`).join('')}</div>
        <div class="cal"><b>L</b><b>M</b><b>X</b><b>J</b><b>V</b><b>S</b><b>D</b>${Array.from({ length: rows * 7 }, (_, i) => { const q = addDays(m0, i); if (q.slice(0, 7) !== mm.slice(0, 7)) return '<span></span>'; const a = agenda(q).filter(e => !off[e.grp]); return `<button class="${q === t ? 'hoy' : ''} ${q === d ? 'sel' : ''}" data-act="d-pick" data-d="${q}" aria-label="${fLong(q)}, ${plur(a.length, 'cosa', 'cosas')}"><span class="num">${+q.slice(8)}</span>${a.slice(0, 4).map(e => `<i class="ev ${e.grp} ${e.done ? 'ok' : ''}"><em>${esc(e.t)}</em></i>`).join('')}</button>`; }).join('')}</div></section>`;
  }
  /* Apuntar en un toque lo que si no se olvida */
  function pianoQuick(solo) { if (!on('piano')) return ''; const w = monday(today()), n = pdays(w), g = pset(); const k = curso(), q = k && pos(k); return `<div class="pq">${k && !solo ? `<p style="margin:0 0 4px"><b>${nBl(k.c, k.b)}</b><br><span class="small soft">${q.d >= q.all ? 'Curso terminado' : `Te toca la lección ${Math.min(k.n + 1, q.t[k.b])} de ${q.t[k.b]}`}</span></p>` : ''}<div class="ttl" style="margin:0"><b style="flex:1">Piano <span class="soft" style="font-weight:400">${n} de ${g.dias} días esta semana</span></b><span class="pd" aria-hidden="true">${Array.from({ length: Math.max(g.dias, n) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div><div class="qs">${[...new Set([g.min, 15, 20, 30])].sort((a, b) => a - b).map(m => `<button data-act="d-play" data-m="${m}">${m} min</button>`).join('')}<button data-act="d-piano">${curso() ? 'Con lecciones' : 'Otro'}</button></div></div>`; }
  const cult = () => ['piano', 'libros', 'discos'].some(on);
  const pb = p => `<span class="pb" style="display:block" role="img" aria-label="${p} %"><i style="width:${p}%"></i></span>`;
  /* Color y altura fijos para cada título: el estante siempre se ve igual */
  const hash = t => { let h = 7; for (const c of t) h = (h * 31 + c.codePointAt(0)) % 99991; return h; }, TONES = ['#5E1B2D', '#43577F', '#4A6656', '#9C4530', '#6C4B7C', '#7A6330', '#35525C', '#8C2943'];
  const spine = b => { const h = hash(b.t); return `<button class="spine" data-act="d-book" data-id="${b.id}" style="background:${TONES[h % 8]};height:${128 + h % 5 * 8}px" aria-label="${esc(b.t + byA(b))}"><span>${esc(b.t)}</span></button>`; };
  const vinyl = d => `<button class="vin" data-act="d-disc" data-id="${d.id}"><i style="--t:${TONES[hash(d.t) % 8]}" aria-hidden="true"></i><span>${esc(d.t)}</span>${d.a ? `<small>${esc(d.a)}</small>` : ''}</button>`;
  function viewCultura() {
    const y = cy || today().slice(0, 4), inY = d => d && d.slice(0, 4) === y, rd = books().filter(b => b.st === 'leido' && inY(b.fin)).sort((a, b) => a.fin < b.fin ? 1 : -1), di = discs().filter(d => inY(d.date)), pi = piano().filter(p => inY(p.date)), now = books().filter(b => b.st === 'leyendo'), want = books().filter(b => b.st === 'quiero'), tm = pi.reduce((a, p) => a + p.min, 0);
    const M = Array.from({ length: 12 }, (_, i) => `${y}-${pad(i + 1)}`), of = (a, m, k) => a.filter(x => x[k].slice(0, 7) === m), mx = Math.max(1, ...M.map(m => of(rd, m, 'fin').length + of(di, m, 'date').length));
    const pcs = {}; piano().forEach(p => { if (p.t) (pcs[p.t] = pcs[p.t] || { n: 0, m: 0, d: p.date }, pcs[p.t].n++, pcs[p.t].m += p.min); });
    const live = M.filter(m => m <= today().slice(0, 7)).reverse().map(m => ({ m, b: of(rd, m, 'fin'), d: of(di, m, 'date'), p: of(pi, m, 'date') })).filter(x => x.b.length + x.d.length + x.p.length);
    return `<header class="ch"><div><h1>Lo que ${[on('libros') && 'leo', on('discos') && 'escucho', on('piano') && 'toco'].filter(Boolean).join(', ').replace(/, (?=[^,]*$)/, ' y ')}</h1><p class="soft">${y}</p></div><div class="nv"><button class="round" data-act="d-year" data-n="-1" aria-label="Año anterior">‹</button><button class="round" data-act="d-year" data-n="1" aria-label="Año siguiente" ${y >= today().slice(0, 4) ? 'disabled' : ''}>›</button></div></header>
      <div class="nums tres" style="grid-template-columns:repeat(${['libros', 'discos', 'piano'].filter(on).length},1fr)!important">${[on('libros') && [rd.length, rd.length === 1 ? 'libro' : 'libros'], on('discos') && [di.length, di.length === 1 ? 'disco' : 'discos'], on('piano') && [tm < 60 ? tm : fNum(Math.round(tm / 6) / 10), tm < 60 ? 'min de piano' : 'h de piano']].filter(Boolean).map(a => `<div class="card"><b class="num">${a[0]}</b><span>${a[1]}</span></div>`).join('')}</div>
      <div class="row" style="margin-bottom:14px">${on('libros') ? '<button class="btn main" data-act="d-book">+ Libro</button>' : ''}${on('discos') ? '<button class="btn main" data-act="d-disc">+ Disco</button>' : ''}${on('piano') ? '<button class="btn main" data-act="d-piano">+ Piano</button>' : ''}</div>
      <div class="cols"><div>${cursoCard()}${on('piano') ? `<section class="card"><div class="ttl"><h3>Piano</h3><button class="lnk" data-act="d-pset">Mi ritmo</button></div>${pianoQuick(true)}${Object.keys(pcs).length ? `<p class="lab" style="margin-top:14px">Lo que estoy tocando</p>${Object.keys(pcs).sort((a, b) => pcs[a].d < pcs[b].d ? 1 : -1).slice(0, 8).map(k => `<div class="wr"><i class="pt piano"></i><span>${esc(k)}<small>${plur(pcs[k].n, 'vez', 'veces')}, ${hm(pcs[k].m)}. Última: ${fShort(pcs[k].d)}</small></span></div>`).join('')}` : `<p class="soft small" style="margin:12px 0 0">En «${curso() ? 'Con lecciones' : 'Otro'}» puedes apuntar también qué has tocado.</p>`}</section>` : ''}
      ${now.length ? `<section class="card"><h3>Leyendo ahora</h3>${now.map(b => `<button class="item" data-act="d-book" data-id="${b.id}"><span class="txt"><b>${esc(b.t)}</b><span class="sub">${esc(b.a)}${b.tot ? `${b.a ? ', ' : ''}página ${b.pag} de ${b.tot}` : ''}</span>${b.tot ? pb(pct(Math.min(b.pag, b.tot), b.tot)) : ''}</span></button>`).join('')}</section>` : ''}
      ${want.length ? `<section class="card"><h3>Quiero leer</h3>${want.map(b => `<button class="item" data-act="d-book" data-id="${b.id}"><span class="txt"><b>${esc(b.t)}</b><span class="sub">${esc(b.a)}</span></span></button>`).join('')}</section>` : ''}</div>
      <div>${on('libros') || on('discos') ? `<section class="card"><h3>Mes a mes</h3><div class="mm" role="img" aria-label="Libros y discos por mes">${M.map((m, i) => { const b = of(rd, m, 'fin').length, d = of(di, m, 'date').length; return `<div><span class="mb">${d ? `<i class="d" style="height:${d / mx * 64}px"></i>` : ''}${b ? `<i class="b" style="height:${b / mx * 64}px"></i>` : ''}</span><small>${MESES[i].charAt(0).toUpperCase()}</small></div>`; }).join('')}</div><p class="small soft" style="margin:6px 0 0"><i class="pt libro"></i> Libros &nbsp; <i class="pt disco"></i> Discos</p></section>` : ''}
      ${live.map(x => `<section class="card"><h3>${cap(MESES[+x.m.slice(5) - 1])}</h3><p class="small soft" style="margin:3px 0 10px">${[x.b.length && plur(x.b.length, 'libro', 'libros'), x.d.length && plur(x.d.length, 'disco', 'discos'), x.p.length && hm(x.p.reduce((a, p) => a + p.min, 0)) + ' de piano'].filter(Boolean).join(', ')}</p>${x.b.length ? `<div class="shelf">${x.b.map(spine).join('')}</div>` : ''}${x.d.length ? `<div class="vins">${x.d.map(vinyl).join('')}</div>` : ''}${x.p.length ? `<details><summary>Sesiones de piano</summary>${x.p.map(p => `<button class="item" data-act="d-piano" data-id="${p.id}"><span class="txt"><b>${cap(fShort(p.date))}: ${hm(p.min)}</b><span class="sub">${esc(p.t)}</span></span><span class="soft">Editar</span></button>`).join('')}</details>` : ''}</section>`).join('') || '<section class="card"><p class="soft" style="margin:0">Cada mes se irá llenando con lo que apuntes. También puedes apuntar los que recuerdes de antes: pon su fecha.</p></section>'}</div></div>`;
  }
  function cursoCard() {
    if (!on('piano')) return '';
    const k = curso(); if (!k) return `<section class="card"><h3>Mi curso de piano</h3><p class="soft" style="margin:6px 0 12px">Dime por qué curso y lección vas, y la app lleva la cuenta hasta que lo termines.</p><button class="btn main" data-act="d-curso">Decir por dónde voy</button></section>`;
    const p = pos(k), rest = p.all - p.d, t = today(), les = piano().filter(x => x.date > addDays(t, -28)).reduce((a, x) => a + x.les, 0), old = Math.min(28, diff(k.ini, t) + 1), wkl = les / old * 7, wl = k.fin ? Math.max(1, diff(t, k.fin) / 7) : 0;
    return `<section class="card"><div class="ttl">${ring(pct(p.d, p.all), '')}<div style="flex:1;min-width:0"><h3>${CURSOS[k.c][0]}</h3><p class="small soft" style="margin:2px 0 0">${p.d} de ${p.all} lecciones</p></div><button class="lnk" data-act="d-curso">Ajustar</button></div>
      ${rest ? `<p style="margin:6px 0"><b>${nBl(k.c, k.b)}</b><br>Lección ${Math.min(k.n + 1, p.t[k.b])} de ${p.t[k.b]}</p>` : '<p style="margin:6px 0"><b>¡Curso terminado!</b> En «Ajustar» puedes elegir el siguiente.</p>'}
      ${rest && k.fin ? `<p class="small soft" style="margin:0 0 8px">${k.fin >= t ? `Para acabar el ${fLong(k.fin)}: unas ${Math.ceil(rest / wl)} lecciones por semana.` : 'La fecha que pusiste ya ha pasado. Cámbiala en «Ajustar».'}</p>` : ''}${rest && old >= 14 && wkl > 0 ? `<p class="small soft" style="margin:0 0 8px">A tu ritmo de ahora, hacia ${MESES[parse(addDays(t, Math.min(3650, Math.ceil(rest / wkl * 7)))).getMonth()]} de ${addDays(t, Math.min(3650, Math.ceil(rest / wkl * 7))).slice(0, 4)}.</p>` : ''}
      <div class="row"><button class="btn main" data-act="d-piano">He practicado</button><a class="btn" href="${CURSO_URL}" target="_blank" rel="noopener">Abrir el curso</a></div>
      <details><summary>Todos los bloques</summary>${CURSOS[k.c][1].map((b, i) => { const n = i < k.b ? p.t[i] : i === k.b ? Math.min(k.n, p.t[i]) : 0; return `<div class="wr"><span>${nBl(k.c, i)}<small>${p.t[i] ? `${n} de ${p.t[i]}` : 'Saltado'}</small>${p.t[i] ? pb(pct(n, p.t[i])) : ''}</span></div>`; }).join('')}</details></section>`;
  }
  function cursoSheet() {
    const k = curso() || { c: 'basico', b: 0, n: 0, fin: '', tot: {} }; form = { kind: 'curso', c: k.c, b: k.b };
    openSheet('Mi curso de piano', `<div class="f"><label for="u-c">Curso</label><select id="u-c" data-cur="c">${Object.keys(CURSOS).map(c => `<option value="${c}" ${c === k.c ? 'selected' : ''}>${CURSOS[c][0]}</option>`).join('')}</select></div><div class="f"><label for="u-b">Bloque en el que estás</label><select id="u-b" data-cur="b"></select></div>
      <div class="row"><div class="f"><label for="u-n">Lecciones hechas del bloque</label><input id="u-n" ${N} value="${k.n}"></div><div class="f"><label for="u-t">Lecciones que tiene</label><input id="u-t" ${N}></div></div><p class="small soft">El total sale de la web del curso y puede bailar en una o dos. Corrígelo si no coincide; con 0, el bloque se salta.</p>
      <div class="f"><label for="u-f">Quiero terminarlo el (opcional)</label><input id="u-f" type="date" value="${k.fin}"></div><p class="err" id="x-err" role="alert"></p><button class="btn main" data-act="d-savecurso">Guardar</button>`); cursoOpts(k.b);
  }
  function cursoOpts(b) { const c = $('#u-c').value, e = $('#u-b'); e.innerHTML = CURSOS[c][1].map((x, i) => `<option value="${i}" ${i === b ? 'selected' : ''}>${nBl(c, i)}</option>`).join(''); $('#u-t').value = tots(curso(), c)[b]; }
  const starPick = v => `<div class="f"><span class="lab">¿Cuánto te ha gustado?</span><div class="pick stars">${[1, 2, 3, 4, 5].map(i => `<button data-act="d-star" data-v="${i}" aria-label="${plur(i, 'estrella', 'estrellas')}" aria-pressed="${v >= i}">★</button>`).join('')}</div></div>`;
  const tail = (r, a) => `<p class="err" id="x-err" role="alert"></p><button class="btn main" data-act="d-${a}">Guardar</button>${r ? '<button class="btn danger" data-act="d-delx">Borrar</button>' : ''}`;
  function bookSheet(r) {
    form = { kind: 'libro', id: r ? r.id : null, st: r ? r.st : 'leyendo', stars: r ? r.stars : null };
    openSheet(r ? 'Libro' : 'Añadir libro', `<div class="f"><label for="b-t">Título</label><input id="b-t" maxlength="200" value="${esc(r ? r.t : '')}"></div><div class="f"><label for="b-a">Autor o autora (opcional)</label><input id="b-a" maxlength="150" value="${esc(r ? r.a : '')}"></div><div class="f"><span class="lab">Estado</span><div class="pick">${Object.keys(BST).map(k => `<button data-act="d-bst" data-v="${k}" aria-pressed="${k === form.st}">${BST[k]}</button>`).join('')}</div></div>
      <div id="b-pg" class="row" ${form.st === 'leyendo' ? '' : 'hidden'}><div class="f"><label for="b-p">Voy por la página</label><input id="b-p" ${N} value="${r && r.pag ? r.pag : ''}"></div><div class="f"><label for="b-n">Páginas en total</label><input id="b-n" ${N} value="${r && r.tot ? r.tot : ''}"></div></div>
      <div id="b-fi" ${form.st === 'leido' ? '' : 'hidden'}><div class="f"><label for="b-f">Terminado el</label><input id="b-f" type="date" value="${r && r.fin ? r.fin : today()}"></div>${starPick(form.stars)}</div>
      <div class="f"><label for="b-l">Idioma (opcional)</label><select id="b-l"><option value="">Sin indicar</option>${LANGS.map(l => `<option ${r && r.lang === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="f"><label for="b-o">Notas o una frase que quieras recordar</label><textarea id="b-o" maxlength="3000">${esc(r ? r.note : '')}</textarea></div>${tail(r, 'savebook')}`);
  }
  function discSheet(r) {
    form = { kind: 'disco', id: r ? r.id : null, stars: r ? r.stars : null };
    openSheet(r ? 'Disco' : 'Añadir disco', `<div class="f"><label for="c-t">Disco</label><input id="c-t" maxlength="200" value="${esc(r ? r.t : '')}"></div><div class="f"><label for="c-a">Artista (opcional)</label><input id="c-a" maxlength="150" value="${esc(r ? r.a : '')}"></div><div class="f"><label for="c-d">Escuchado el</label><input id="c-d" type="date" value="${r ? r.date : today()}"></div>${starPick(form.stars)}<div class="f"><label for="c-o">Notas (opcional)</label><textarea id="c-o" maxlength="3000">${esc(r ? r.note : '')}</textarea></div>${tail(r, 'savedisc')}`);
  }
  function pianoSheet(r, d) {
    form = { kind: 'piano', id: r ? r.id : null, d, les: r ? r.les : 0 }; const rec = [...new Set(piano().map(p => p.t).filter(Boolean))].slice(0, 6);
    openSheet(r ? 'Piano' : 'He tocado el piano', `<div class="row"><div class="f"><label for="i-m">Minutos</label><input id="i-m" ${N} value="${r ? r.min : ''}"></div><div class="f"><label for="i-d">Día</label><input id="i-d" type="date" value="${r ? r.date : form.d || today()}"></div></div>${curso() ? `<div class="f"><label for="i-l">Lecciones del curso terminadas</label><input id="i-l" ${N} value="${r ? r.les : ''}" placeholder="0"></div>` : ''}<div class="f"><label for="i-t">Qué has tocado (opcional)</label><input id="i-t" maxlength="200" value="${esc(r ? r.t : '')}" placeholder="Obra, ejercicio, escalas…">${rec.length ? `<div class="qs">${rec.map(x => `<button data-act="d-piece" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}</div><div class="f"><label for="i-o">Notas (opcional)</label><textarea id="i-o" maxlength="2000" placeholder="Qué sale ya, qué falta">${esc(r ? r.note : '')}</textarea></div>${tail(r, 'savepiano')}`);
  }
  function viewSemana() {
    const w = curW(), r = weekRec(w), prev = it('pl:week:' + addDays(w, -7));
    return `<header class="ch"><div><h1>Mi semana</h1><p class="soft">Del ${fShort(w)} al ${fShort(addDays(w, 6))}</p></div><div class="nv"><button class="round" data-act="d-week" data-n="-7" aria-label="Semana anterior">‹</button><button class="round" data-act="d-week" data-n="7" aria-label="Semana siguiente">›</button></div></header>
      <section class="card"><h3>Lo importante de esta semana</h3>${prev && prev.foco ? `<p class="soft small" style="margin:6px 0 0">La semana pasada escribiste: «${esc(prev.foco)}»</p>` : ''}${[0, 1, 2].map(i => `<div class="prio">${ck(r.pd[i], `data-act="d-wprio" data-i="${i}"`, `Objetivo ${i + 1} hecho`)}<input id="w-p${i}" class="ln" maxlength="200" value="${esc(r.p[i])}" data-wk="p${i}" aria-label="Objetivo ${i + 1}" placeholder="Objetivo ${i + 1}"></div>`).join('')}</section>
      <div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(w, i), a = agenda(d); return `<section class="card ${d === today() ? 'now' : ''}"><h3>${cap(fShort(d))}</h3>${a.map(e => line(e, d, true)).join('')}${adder('q-' + i, d, 'Añadir', true)}</section>`; }).join('')}</div>
      ${(() => { const e = addDays(w, 6), inW = d => d >= w && d <= e, b = books().filter(x => x.st === 'leido' && inW(x.fin)), c = discs().filter(x => inW(x.date)), p = piano().filter(x => inW(x.date)); return b.length + c.length + p.length ? `<section class="card"><h3>Ratos para mí</h3>${b.map(x => `<div class="wr"><i class="pt libro"></i><span>${esc(x.t)}<small>Libro terminado</small></span></div>`).join('')}${c.map(x => `<div class="wr"><i class="pt disco"></i><span>${esc(x.t)}<small>${esc(x.a || 'Disco')}</small></span></div>`).join('')}${p.length ? `<div class="wr"><i class="pt piano"></i><span>Piano, ${hm(p.reduce((a, x) => a + x.min, 0))}<small>${plur(pdays(w), 'día', 'días')}</small></span></div>` : ''}</section>` : ''; })()}
      <h2>Mirar atrás</h2><div class="refl">${REFLE.map(([k, n]) => `<section class="card"><label for="r-${k}"><h3>${n}</h3></label><textarea id="r-${k}" class="ln" maxlength="1500" data-wk="${k}" placeholder="Escribe aquí">${esc(r[k] || '')}</textarea></section>`).join('')}
      <div class="foto"><button data-act="d-photo" data-foto="${w}">+ Foto de la semana</button><button class="lnk" data-act="d-nophoto" data-w="${w}">Quitar foto</button><input type="file" id="f-foto" accept="image/*" data-w="${w}" hidden></div></div><p class="small soft">La foto se queda en este dispositivo.</p>`;
  }
  function viewMetas() {
    const kc = curso(), pc = kc && pos(kc), auto = (kc ? [['Curso ' + CURSOS[kc.c][0], kc.fin ? cap(fLong(kc.fin)) : nBl(kc.c, kc.b), [pc.d, pc.all], 'lecciones']] : []).concat([['Examen TCF', fLong(EXAM_DATE), planPart('tcf'), 'sesiones'], ['10K a 5:06–5:12 /km', fLong(RACE_DATE), planPart('run'), 'sesiones'], ['Fuerza tres días por semana', 'Hasta la carrera', planPart('str'), 'sesiones'], ['ViaJacobi', 'Por salidas', ViaJacobi.progress(), 'km']]);
    return `<header class="ch"><div><h1>Mis metas</h1><p class="soft">Una meta, sus pasos y un día para cada uno.</p></div></header><button class="btn main" data-act="d-goal" style="margin-bottom:14px">Nueva meta</button>
      <div class="metas">${goals().map(g => `<section class="card ${g.done ? 'gone' : ''}"><div class="ttl">${ring(gPct(g), '')}<div style="flex:1;min-width:0"><h3>${esc(g.t)}</h3><p class="small soft" style="margin:2px 0 0">${CATS[g.cat]}${g.due ? ', para el ' + fLong(g.due) : ''}</p></div><button class="lnk" data-act="d-goal" data-id="${g.id}">Editar</button></div>${g.why ? `<p class="why">${esc(g.why)}</p>` : ''}${g.steps.map((s, i) => `<div class="ag ${s.d ? 'on' : ''}">${ck(s.d, `data-act="d-tick" data-k="step" data-id="${g.id}" data-i="${i}" data-d="${today()}"`, s.t)}<span class="nm">${esc(s.t)}</span>${s.d ? `<span class="small soft">${s.at ? fShort(s.at) : ''}</span>` : `<button class="lnk" data-act="d-plan" data-id="${g.id}" data-i="${i}">${s.on ? cap(fShort(s.on)) : 'Elegir día'}</button>`}</div>`).join('') || '<p class="soft">Añade pasos en Editar.</p>'}${!g.done && g.steps.length && g.steps.every(s => s.d) ? `<button class="btn main" data-act="d-reach" data-id="${g.id}" style="margin-top:12px">Meta conseguida</button>` : ''}</section>`).join('')}</div>
      <h2>Las que ya sigue la app</h2><div class="metas">${auto.map(a => `<section class="card"><div class="ttl" style="margin:0">${ring(pct(...a[2]), '')}<div style="flex:1"><h3>${a[0]}</h3><p class="small soft" style="margin:2px 0 0">${a[1]}</p><p class="small" style="margin:2px 0 0">${a[2][0]} de ${a[2][1]} ${a[3]}</p></div></div></section>`).join('')}</div>`;
  }
  const winRow = w => `<div class="wr"><i class="pt ${w.k}"></i><span>${esc(w.t)}<small>${cap(fShort(w.date))}</small></span>${w.id ? `<button class="lnk" data-act="d-delwin" data-id="${w.id}" aria-label="Quitar ${esc(w.t)}">Quitar</button>` : ''}</div>`;
  function viewLogros() {
    const ws = wins(), y = today().slice(0, 4), j1 = y + '-01-01', s0 = monday(j1), n = diff(j1, today()) + 1, km = list(me, 'run').reduce((a, r) => a + (r.dist || 0), 0), done = ['tcf', 'run', 'str'].reduce((a, p) => a + planPart(p)[0], 0);
    const plus = {}; books().forEach(b => b.st === 'leido' && (plus[b.fin] = (plus[b.fin] || 0) + 1)); discs().concat(piano()).forEach(x => { plus[x.date] = (plus[x.date] || 0) + 1; });
    let px = '', best = 0; for (let i = 0; i < 366; i++) { const d = addDays(j1, i); if (d.slice(0, 4) !== y) break; const c = i < n ? agenda(d).filter(a => a.done).length + habits().filter(b => hval(b.k, d) >= b.goal).length + (plus[d] || 0) : 0, k = diff(s0, d); if (c) best++; px += `<rect class="q${c ? Math.min(4, Math.ceil(c / 2)) : 0} ${d === today() ? 'h' : ''}" x="${Math.floor(k / 7) * 6.6}" y="${k % 7 * 6.6}" width="5.4" height="5.4" rx="1.2"/>`; }
    const stepsN = goals().reduce((a, g) => a + g.steps.filter(s => s.d).length, 0), tasksN = all('pl:tick:').filter(r => r.v && it('pl:task:' + r.id.split(':')[2])).length, ds = all('pl:day:').map(r => r.id.slice(7)).filter(d => { const x = dayOf(d); return x.energy || x.mood || x.note; }).sort().reverse();
    let mes = '';
    return `<header class="ch"><div><h1>Lo que voy consiguiendo</h1><p class="soft">${ws.length ? plur(ws.length, 'logro', 'logros') + ' en ' + y : 'Empieza hoy'}</p></div></header>
      <section class="card"><h3>Mi año, día a día</h3><svg class="anio" viewBox="0 0 350 47" role="img" aria-label="${plur(best, 'día', 'días')} con algo hecho este año">${px}</svg><p class="small soft" style="margin:6px 0 0">${plur(best, 'día', 'días')} con algo hecho. Cuanto más oscuro, más cosas.</p></section>
      <div class="nums">${[[done, 'sesiones'], [fNum(km), 'km corridos'], [stepsN, 'pasos de mis metas'], [tasksN, 'tareas'], on('libros') && [books().filter(b => b.st === 'leido' && b.fin.slice(0, 4) === y).length, 'libros leídos'], on('discos') && [discs().filter(x => x.date.slice(0, 4) === y).length, 'discos']].filter(Boolean).map(a => `<div class="card"><b class="num">${a[0]}</b><span>${a[1]}</span></div>`).join('')}</div>
      <section class="card"><h3>Apuntar un logro</h3><div class="adder"><input id="q-win" maxlength="300" placeholder="Algo que te alegre haber hecho" aria-label="Logro"><button data-act="d-addwin">Añadir</button></div></section>
      <section class="card">${ws.slice(0, 80).map(w => { const m = w.date.slice(0, 7), h = m !== mes ? `<h3 class="mh">${cap(MESES[+m.slice(5) - 1])}</h3>` : ''; mes = m; return h + winRow(w); }).join('') || '<p class="soft" style="margin:0">Cada sesión, paso o meta que marques se guardará aquí sola.</p>'}</section>
      <div id="gal"></div>
      ${ds.length ? `<h2>Mi diario</h2>${ds.slice(0, 40).map(d => { const x = dayOf(d); return `<button class="card entry" data-act="d-pick" data-d="${d}"><b>${cap(fLong(d))}</b><span class="small soft">${[x.energy && `energía ${x.energy}/10`, x.mood && `día ${x.mood}/5`].filter(Boolean).join(', ')}</span>${x.note ? `<span>${esc(x.note)}</span>` : ''}</button>`; }).join('')}` : ''}`;
  }
  const view = () => seg() + (cs() === 'plan' ? viewSemanas() : `<div class="cua">${{ inicio: viewInicio, semana: viewSemana, mes: viewMes, metas: viewMetas, cultura: viewCultura, logros: viewLogros }[cs()]()}</div>`);

  /* ───── hojas ───── */
  const catPick = () => `<div class="pick">${Object.keys(CATS).map(c => `<button data-act="d-cat" data-v="${c}" aria-pressed="${c === form.cat}">${CATS[c]}</button>`).join('')}</div>`;
  function taskSheet(r, d) {
    form = { kind: 'task', id: r ? r.id : null, cat: r ? r.cat : 'vida', rep: r ? REPS[r.rep] : 'No' };
    openSheet('Editar tarea', `<div class="f"><label for="k-t">Qué</label><input id="k-t" maxlength="200" value="${esc(r ? r.t : '')}"></div><div class="row"><div class="f"><label for="k-d">Día</label><input id="k-d" type="date" value="${r ? r.date : d}"></div><div class="f"><label for="k-h">Hora (opcional)</label><input id="k-h" type="time" value="${r ? r.time : ''}"></div></div>
      <div class="f"><span class="lab">Tipo</span>${catPick()}</div><div class="f"><span class="lab">¿Se repite?</span>${pick('rep', Object.values(REPS), form.rep)}</div><p class="err" id="k-err" role="alert"></p><button class="btn main" data-act="d-savetask">Guardar</button><button class="btn danger" data-act="d-deltask">${r && r.rep ? 'Borrar, todos los días' : 'Borrar'}</button>`);
  }
  function goalSheet(r) {
    form = { kind: 'goal', id: r ? r.id : null, cat: r ? r.cat : 'vida', old: r };
    openSheet(r ? 'Editar meta' : 'Nueva meta', `<div class="f"><label for="g-t">¿Qué quieres conseguir?</label><input id="g-t" maxlength="200" value="${esc(r ? r.t : '')}"></div><div class="f"><label for="g-w">¿Por qué es importante para ti? (opcional)</label><input id="g-w" maxlength="500" value="${esc(r ? r.why : '')}"></div><div class="f"><label for="g-d">Para cuándo (opcional)</label><input id="g-d" type="date" value="${r ? r.due : ''}"></div><div class="f"><span class="lab">Tipo</span>${catPick()}</div>
      <div class="f"><label for="g-s">Pasos, uno por línea</label><textarea id="g-s" style="min-height:140px" placeholder="Que cada uno quepa en un día">${esc(r ? r.steps.map(s => s.t).join('\n') : '')}</textarea></div><p class="err" id="g-err" role="alert"></p><button class="btn main" data-act="d-savegoal">Guardar</button>${r ? `<button class="btn" data-act="d-donegoal">${r.done ? 'Volver a abrirla' : 'Meta conseguida'}</button><button class="btn danger" data-act="d-delgoal">Borrar</button>` : ''}`);
  }
  function habSheet() {
    form = { kind: 'hab' };
    openSheet('Hábitos', `<div class="card">${habits().map(b => `<div class="hab"><span>${esc(b.n)}${b.goal > 1 ? ` (${b.goal} al día)` : ''}</span><button class="lnk" data-act="d-delhab" data-k="${b.k}">Quitar</button></div>`).join('') || '<p class="soft" style="margin:0">No hay ninguno.</p>'}</div><h2>Añadir uno</h2><div class="f"><label for="h-n">Hábito</label><input id="h-n" maxlength="80"></div><div class="f"><label for="h-g">Veces al día</label><input id="h-g" ${N} value="1"></div><p class="err" id="h-err" role="alert"></p><button class="btn main" data-act="d-addhab">Añadir hábito</button>`);
  }
  function planSheet(g, i) {
    form = { kind: 'step', id: g.id, i }; const s = g.steps[i], t = today();
    openSheet('¿Qué día?', `<p><b>${esc(s.t)}</b><br><span class="soft">${esc(g.t)}</span></p>${[0, 1, 2, 3, 4, 5, 6].map(n => { const d = addDays(t, n), c = agenda(d).length; return `<button class="btn" data-act="d-setday" data-d="${d}" style="justify-content:space-between"><span>${n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : cap(fLong(d))}</span><span class="small soft">${c ? plur(c, 'cosa', 'cosas') : 'libre'}</span></button>`; }).join('')}<div class="f" style="margin-top:14px"><label for="s-d">Otro día</label><input id="s-d" type="date" value="${s.on}"></div><p class="err" id="s-err" role="alert"></p><button class="btn main" data-act="d-setday">Poner ese día</button>${s.on ? '<button class="btn" data-act="d-setday" data-d="no">Dejarlo sin día</button>' : ''}`);
  }
  const setStep = (g, i, x) => put(g.id, copy(g, { steps: g.steps.map((s, j) => j === i ? Object.assign({}, s, x) : s) }));
  const addTask = (t, d) => put('pl:task:' + uid(), { t, date: d, time: '', cat: 'vida', rep: '' });
  const act = {
    sub(b) { jump(b.dataset.v); render(); scrollTo(0, 0); }, go(b) { day = addDays(cur(), +b.dataset.n); if (day === today()) day = null; render(); }, today() { day = null; render(); },
    pick(b) { day = b.dataset.d === today() ? null : b.dataset.d; jump('inicio'); render(); scrollTo(0, 0); },
    month(b) { const m = month || today().slice(0, 8) + '01'; month = +b.dataset.n > 0 ? addDays(m, 32).slice(0, 8) + '01' : addDays(m, -1).slice(0, 8) + '01'; render(); }, week(b) { wk = addDays(curW(), +b.dataset.n); render(); scrollTo(0, 0); },
    filter(b) { off[b.dataset.v] = !off[b.dataset.v]; render(); }, fold() { open = !open; render(); }, late() { oldOpen = !oldOpen; render(); },
    tick(b) {
      const { k, id, d } = b.dataset;
      if (k === 'sess') { const s = byId[id]; setState(s, { status: state(me, s).status === 'done' ? 'pending' : 'done' }); }
      else if (k === 'step') { const g = it(id), i = +b.dataset.i, on = !g.steps[i].d; setStep(g, i, { d: on, at: on ? today() : '' });
        if (on) { const n = it(id); toast(n.steps.every(s => s.d) ? '¡Todos los pasos hechos!' : 'Un paso más'); } }
      else if (k === 'pia') return pianoSheet(id ? it(id) : null, d <= today() ? d : today());
      else if (k === 'via') ViaJacobi.toggle(id);
      else { const t = it(id); put(`pl:tick:${key(t)}:${d}`, { v: !ticked(t, d) }); }
      render();
    },
    open(b) {
      const { k, id, d } = b.dataset; if (k === 'task') return taskSheet(it(id), d); if (k === 'step') return planSheet(it(id), +b.dataset.i); if (k === 'pia') return id ? pianoSheet(it(id)) : act.sub({ dataset: { v: 'cultura' } }); if (k === 'via') { tab = 'viajacobi'; render(); return scrollTo(0, 0); }
      const s = byId[id], h = it('pl:st:' + s.id); openSheet(cap(fLong(state(me, s).date)), `<div class="card"><div class="f" style="margin:0"><label for="s-h">A qué hora (solo en mi cuaderno)</label><input id="s-h" type="time" value="${h ? h.time : ''}" data-sess="${s.id}"></div></div>` + sessionCard(s));
    },
    quick(b) { const e = document.getElementById(b.dataset.for), t = e.value.trim(); if (!t) { e.focus(); return; } addTask(t, b.dataset.d); render(); },
    tod(b) { const r = it(b.dataset.id); if (b.dataset.k === 'task') put(r.id, copy(r, { date: today() })); else setStep(r, +b.dataset.i, { on: today() }); render(); toast('Pasado a hoy'); },
    plan(b) { planSheet(it(b.dataset.id), +b.dataset.i); },
    setday(b) { const v = b.dataset.d || val('s-d'); if (v !== 'no' && !isDate(v)) { $('#s-err').textContent = 'Elige un día.'; return; } setStep(it(form.id), form.i, { on: v === 'no' ? '' : v }); closeSheet(); render(); toast(v === 'no' ? 'Sin día' : 'Puesto el ' + fShort(v)); },
    cat(b) { form.cat = b.dataset.v; [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); },
    savetask() { const t = val('k-t'), d = val('k-d'), bad = x => { $('#k-err').textContent = x; }; if (!t) return bad('Escribe qué quieres hacer.'); if (!isDate(d)) return bad('Elige un día.'); put(form.id, { t, date: d, time: val('k-h'), cat: form.cat, rep: Object.keys(REPS).find(k => REPS[k] === form.rep) }); closeSheet(); render(); toast('Guardado'); },
    deltask() { removeItem(form.id); closeSheet(); render(); toast('Borrado'); },
    wprio(b) { const i = +b.dataset.i, x = weekRec(curW()), pd = x.pd.slice(), p = x.p.slice(); p[i] = val('w-p' + i); if (!p[i]) return toast('Escribe antes el objetivo.'); pd[i] = !pd[i]; setWeek(curW(), { pd, p }); render(); },
    mood(b) { const v = +b.dataset.v; setDay(cur(), { mood: dayOf(cur()).mood === v ? null : v, win: val('p-win'), note: val('p-note') }); render(); },
    hab(b) { put(`pl:hc:${b.dataset.k}:${cur()}`, { v: +b.dataset.v }); render(); }, habits: habSheet,
    addhab() { const n = val('h-n'), g = int('h-g'), bad = x => { $('#h-err').textContent = x; }; if (!n) return bad('Escribe el hábito.'); if (!(g >= 1 && g <= 20)) return bad('Las veces van de 1 a 20.'); put('pl:hab:x' + uid(), { n, goal: g }); habSheet(); render(); },
    delhab(b) { removeItem('pl:hab:' + b.dataset.k); habSheet(); render(); },
    goal(b) { goalSheet(b.dataset.id ? it(b.dataset.id) : null); },
    savegoal(b, x) {
      const t = val('g-t'), o = form.old; if (!t) { $('#g-err').textContent = 'Escribe la meta.'; return; } const was = o ? o.steps.slice() : [];
      const steps = val('g-s').split('\n').map(s => s.trim()).filter(Boolean).map(s => { const j = was.findIndex(w => w.t === s); return j < 0 ? { t: s, d: false, on: '', at: '' } : was.splice(j, 1)[0]; });
      put(form.id || 'pl:goal:' + uid(), Object.assign({ t, why: val('g-w'), due: val('g-d'), cat: form.cat, done: o ? o.done : false, at: o ? o.at : '', steps }, x)); closeSheet(); render(); toast('Guardado');
    },
    donegoal() { const d = !form.old.done; act.savegoal(null, { done: d, at: d ? today() : '' }); }, reach(b) { const g = it(b.dataset.id); put(g.id, copy(g, { done: true, at: today() })); render(); toast('¡Meta conseguida!'); }, delgoal() { removeItem(form.id); closeSheet(); render(); toast('Borrado'); },
    addwin() { const t = val('q-win'); if (!t) return $('#q-win').focus(); put('pl:win:' + uid(), { t, date: today() }); render(); toast('Apuntado'); }, delwin(b) { removeItem(b.dataset.id); render(); },
    year(b) { cy = String(+(cy || today().slice(0, 4)) + +b.dataset.n); render(); },
    play(b) { const m = +b.dataset.m; put('pl:piano:' + uid(), { date: today(), min: m, t: '', note: '' }); render(); const n = pdays(monday(today())); toast(n === pset().dias ? `${m} min. ¡Objetivo de la semana cumplido!` : `${m} min de piano apuntados`); },
    piano(b) { pianoSheet(b.dataset.id ? it(b.dataset.id) : null); }, disc(b) { discSheet(b.dataset.id ? it(b.dataset.id) : null); }, book(b) { bookSheet(b.dataset.id ? it(b.dataset.id) : null); },
    piece(b) { $('#i-t').value = b.dataset.v; },
    star(b) { const v = +b.dataset.v; form.stars = form.stars === v ? null : v; [...b.parentNode.children].forEach((x, i) => x.setAttribute('aria-pressed', form.stars >= i + 1)); },
    bst(b) { form.st = b.dataset.v; [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('#b-pg').hidden = form.st !== 'leyendo'; $('#b-fi').hidden = form.st !== 'leido'; },
    savebook() {
      const bad = x => { $('#x-err').textContent = x; }, t = val('b-t'), p = int('b-p'), n = int('b-n'), f = val('b-f'), fin = form.st === 'leido'; if (!t) return bad('Escribe el título.');
      if ((p !== null && !(p >= 0 && p <= 20000)) || (n !== null && !(n >= 1 && n <= 20000))) return bad('Las páginas son un número.'); if (p && n && p > n) return bad('No puedes ir por una página mayor que el total.'); if (fin && (!isDate(f) || f > today())) return bad('Elige el día en que lo terminaste.');
      put(form.id || 'pl:libro:' + uid(), { t, a: val('b-a'), st: form.st, fin: fin ? f : '', lang: val('b-l'), pag: p, tot: n, stars: fin ? form.stars : null, note: val('b-o') }); closeSheet(); render(); toast(fin ? '¡Un libro más!' : 'Guardado');
    },
    savedisc() { const bad = x => { $('#x-err').textContent = x; }, t = val('c-t'), d = val('c-d'); if (!t) return bad('Escribe el nombre del disco.'); if (!isDate(d) || d > today()) return bad('Elige un día que no sea futuro.'); put(form.id || 'pl:disco:' + uid(), { t, a: val('c-a'), date: d, stars: form.stars, note: val('c-o') }); closeSheet(); render(); toast('Guardado'); },
    savepiano() { const bad = x => { $('#x-err').textContent = x; }, m = int('i-m'), d = val('i-d'); if (!(m >= 1 && m <= 600)) return bad('Pon los minutos, de 1 a 600.'); if (!isDate(d) || d > today()) return bad('Elige un día que no sea futuro.'); const l = $('#i-l') ? int('i-l') || 0 : form.les; if (!(l >= 0 && l <= 200)) return bad('Las lecciones van de 0 a 200.'); put(form.id || 'pl:piano:' + uid(), { date: d, min: m, les: l, t: val('i-t'), note: val('i-o') }); toast('Guardado'); advance(l - form.les); closeSheet(); render(); },
    delx() { if (form.kind === 'piano') advance(-form.les); removeItem(form.id); closeSheet(); render(); toast('Borrado'); },
    pset() { const g = pset(); form = { kind: 'pset', sem: g.sem.slice() }; openSheet('Mi ritmo de piano', `<p class="soft">Para recuperar el hábito, mejor poco y a menudo. Súbelo cuando te salga solo.</p><div class="f"><span class="lab">Qué días</span><div class="pick">${[1, 2, 3, 4, 5, 6, 0].map(x => `<button data-act="d-dow" data-v="${x}" aria-pressed="${g.sem.includes(x)}" style="min-width:44px;padding:6px 4px">${DIA3[x]}</button>`).join('')}</div></div><div class="f"><label for="i-y">Minutos cada vez</label><input id="i-y" ${N} value="${g.min}"></div><p class="err" id="x-err" role="alert"></p><button class="btn main" data-act="d-savepset">Guardar</button>`); },
    dow(b) { const v = +b.dataset.v, i = form.sem.indexOf(v); if (i < 0) form.sem.push(v); else form.sem.splice(i, 1); b.setAttribute('aria-pressed', i < 0); },
    savepset() { const m = int('i-y'), e = $('#x-err'); if (!form.sem.length) { e.textContent = 'Elige al menos un día.'; return; } if (!(m >= 1 && m <= 240)) { e.textContent = 'Los minutos van de 1 a 240.'; return; } put('pl:set:piano', { sem: form.sem, min: m }); closeSheet(); render(); toast('Guardado'); },
    parte(b) { const v = it('pl:set:ver'), off = v ? v.off.slice() : [], i = off.indexOf(b.dataset.v); if (i < 0) off.push(b.dataset.v); else off.splice(i, 1); put('pl:set:ver', { off }); softRender(); },
    curso: cursoSheet,
    savecurso() {
      const bad = x => { $('#x-err').textContent = x; }, c = $('#u-c').value, b = +$('#u-b').value, n = int('u-n') || 0, t = int('u-t'), f = val('u-f'), o = curso(); if (!(t >= 0 && t <= 500) || t === null) return bad('Pon cuántas lecciones tiene el bloque.'); if (!(n >= 0) || n > t) return bad('No puedes llevar más lecciones hechas que las que tiene el bloque.'); if (f && f < today()) return bad('Elige una fecha futura.');
      put('pl:set:curso', { c, b, n, fin: f, ini: o ? o.ini : today(), tot: Object.assign({}, o && o.tot, { [c + b]: t }) }); closeSheet(); render(); toast('Guardado');
    },
    photo() { $('#f-foto').click(); }, async nophoto(b) { try { await tx('readwrite', s => s.delete(me + ':' + b.dataset.w)); } catch (e) { /* nada */ } render(); }
  };
  document.addEventListener('input', e => { if (e.target.id === 'p-en') document.querySelector('#p-env').textContent = e.target.value + '/10'; });
  document.addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Enter' || e.isComposing) return; if (t.dataset && t.dataset.add && t.value.trim()) { const id = t.id; addTask(t.value.trim(), t.dataset.add); render(); const n = document.getElementById(id); if (n) n.focus(); } else if (t.id === 'q-win') act.addwin(); });
  document.addEventListener('change', async e => {
    const t = e.target, k = t.dataset.pl, w = t.dataset.wk;
    if (t.id === 'f-foto') { if (!t.files[0]) return; const wkk = t.dataset.w; try { const v = await shrink(t.files[0]); await tx('readwrite', s => s.put(v, me + ':' + wkk)); render(); toast('Foto guardada en este dispositivo'); } catch (x) { toast('No se ha podido guardar la foto.'); } return; }
    if (t.dataset.cur) { cursoOpts(t.dataset.cur === 'c' ? 0 : +t.value); $('#u-n').value = 0; return; }
    if (t.dataset.sess) { put('pl:st:' + t.dataset.sess, { time: t.value }); render(); return; }
    if (w) { const r = weekRec(curW()); if (/^p\d$/.test(w)) { const p = r.p.slice(), pd = r.pd.slice(); p[+w[1]] = t.value.trim(); if (!p[+w[1]]) pd[+w[1]] = false; setWeek(curW(), { p, pd }); } else setWeek(curW(), { [w]: t.value.trim() }); return; }
    if (k) setDay(cur(), { [k]: k === 'energy' ? +t.value : t.value.trim() });
  });
  const settings = () => `<p class="lab" style="margin-top:14px">Qué quiero en mi cuaderno</p>${Object.keys(PARTES).map(p => `<div class="hab"><span>${PARTES[p]}</span><button class="sw" role="switch" aria-checked="${on(p)}" aria-label="${PARTES[p]}" data-act="d-parte" data-v="${p}"><i></i></button></div>`).join('')}<p class="small soft" style="margin:8px 0 0">Quitar una parte no borra lo que ya has apuntado.</p>`;
  return { view, act, cleanItem, seed, settings, agenda, mount, wins, reset() { sub = ''; oldOpen = false; cy = null; day = null; month = null; wk = null; } };
})();
