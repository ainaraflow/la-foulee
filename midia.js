/* «Mi cuaderno»: planificador personal. La idea: meta → pasos → un día → conseguido.
   Todo son elementos «pl:…»: se sincronizan entre tus dispositivos y NUNCA van al enlace compartido.
   Las fotos se quedan en el dispositivo (IndexedDB): no se sincronizan ni se exportan. */
const MiDia = (() => {
  const CATS = { vida: 'Vida', trabajo: 'Trabajo', cuerpo: 'Cuerpo', idiomas: 'Idiomas', casa: 'Casa' };
  const REPS = { '': 'No', d: 'Cada día', l: 'Lunes a viernes', s: 'Cada semana' };
  const BASE = { agua: ['Vasos de agua', 8], pasos: ['8.000 pasos', 1], estirar: ['Estirar 10 min', 1], kobo: ['Repasar Mes mots en el Kobo', 1], dormir: ['Dormir 7–8 horas', 1] };
  const REFLE = [['bien', 'Lo que ha ido bien'], ['dificil', 'Lo que ha sido difícil'], ['aprendo', 'Lo que he aprendido'], ['ajusto', 'Lo que cambio'], ['foco', 'Mi foco de la próxima semana']];
  const it = id => { const r = items[id]; return r && !r.deleted ? r : null; }, all = p => Object.values(items).filter(r => !r.deleted && r.id.startsWith(p));
  const time = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
  const D = '\\d{4}-\\d\\d-\\d\\d', ID = new RegExp(`^pl:(task:\\w{1,30}|tick:\\w{1,30}:${D}|day:${D}|week:${D}|hab:\\w{1,30}|hc:\\w{1,30}:${D}|goal:\\w{1,30}|win:\\w{1,30}|st:[\\w-]{1,40})$`);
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
    return a.sort((x, y) => (x.time || '99') < (y.time || '99') ? -1 : (x.time || '99') > (y.time || '99') ? 1 : 0);
  }
  function habits() {
    const o = Object.keys(BASE).filter(k => !items['pl:hab:' + k]).map(k => ({ k, n: BASE[k][0], goal: BASE[k][1] }));
    return o.concat(all('pl:hab:').sort((a, b) => a.id < b.id ? -1 : 1).map(r => ({ k: r.id.slice(7), n: r.n, goal: r.goal })));
  }
  const hval = (k, d) => { const r = it(`pl:hc:${k}:${d}`); return r ? r.v : 0; };
  const late = () => { const t = today(), o = []; all('pl:task:').forEach(x => { if (!x.rep && x.date < t && !ticked(x, x.date)) o.push({ t: x.t, date: x.date, act: 'task', id: x.id }); }); goals().forEach(g => !g.done && g.steps.forEach((s, i) => { if (s.on && s.on < t && !s.d) o.push({ t: s.t, date: s.on, act: 'step', id: g.id, i }); })); return o.sort((a, b) => a.date < b.date ? -1 : 1); };
  const planPart = p => { const s = SESSIONS.filter(x => x.plan === p && counts(x)); return [s.filter(x => state(me, x).status === 'done').length, s.length]; };
  const pct = (n, t) => t ? Math.round(n / t * 100) : 0;
  const gPct = g => g.done ? 100 : g.steps.length ? pct(g.steps.filter(s => s.d).length, g.steps.length) : 0;

  /* ───── lo conseguido: sale solo de lo que marcas y registras ───── */
  function wins() {
    const o = [], add = (date, t, k) => { if (date && date <= today()) o.push({ date, t, k }); };
    all('pl:win:').forEach(w => o.push({ date: w.date, t: w.t, k: 'mio', id: w.id }));
    all('pl:day:').forEach(r => r.win && add(r.id.slice(7), r.win, 'bueno'));
    goals().forEach(g => { if (g.done) add(g.at || today(), 'Meta conseguida: ' + g.t, 'meta'); g.steps.forEach(s => s.d && add(s.at || s.on, `${s.t} (${g.t})`, 'paso')); });
    [['tcf', 'de TCF'], ['run', 'de carrera'], ['str', 'de fuerza']].forEach(([p, n]) => { const ds = SESSIONS.filter(s => s.plan === p && counts(s) && state(me, s).status === 'done').map(s => state(me, s).date).sort(), tot = planPart(p)[1]; [1, 5, 10, 15, 20, tot].forEach(q => { if (ds.length >= q) add(ds[q - 1], q === 1 ? `Primera sesión ${n}` : q === tot ? `Plan completo ${n}: ${q} sesiones` : `${q} sesiones ${n}`, p); }); });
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
    for (const el of document.querySelectorAll('#main [data-foto]')) { try { const v = await tx('readonly', s => s.get(me + ':' + el.dataset.foto)); if (v && /^data:image\//.test(v)) { el.innerHTML = `<img alt="Foto de la semana del ${fShort(el.dataset.foto)}" src="${v}">`; el.classList.add('con'); el.parentNode.classList.add('con'); } } catch (e) { /* sin fotos */ } }
    const g = $('#gal'); if (g) try { const ks = (await tx('readonly', s => s.getAllKeys())).filter(k => String(k).startsWith(me + ':')).sort().reverse(); let h = ''; for (const k of ks.slice(0, 30)) { const v = await tx('readonly', s => s.get(k)), w = String(k).split(':')[1]; if (/^data:image\//.test(v) && isDate(w)) h += `<figure><img alt="" src="${v}"><figcaption>Semana del ${fShort(w)}</figcaption></figure>`; } if (h && $('#gal') === g) g.innerHTML = `<h2>Fotos del año</h2><div class="gal">${h}</div>`; } catch (e) { /* sin fotos */ }
  }

  /* ───── pantallas ───── */
  let sub = 'inicio', day = null, month = null, wk = null, open = false, off = {};
  const SUBS = [['inicio', 'Inicio'], ['semana', 'Semana'], ['metas', 'Metas'], ['logros', 'Logros'], ['entrenos', 'Entrenos']];
  const cur = () => day || today(), curW = () => wk || monday(today());
  const seg = () => `<div class="seg cseg">${SUBS.map(s => `<button data-act="d-sub" data-v="${s[0]}" aria-pressed="${s[0] === sub}">${s[1]}</button>`).join('')}</div>`;
  const ring = (p, n, big) => { const c = 2 * Math.PI * 26; return `<div class="rg ${big ? 'big-r' : ''}"><svg viewBox="0 0 62 62" role="img" aria-label="${esc(n)}: ${p} %"><circle class="r0" cx="31" cy="31" r="26"/><circle class="r1" cx="31" cy="31" r="26" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 31 31)" ${p ? '' : 'opacity="0"'}/><text x="31" y="36" text-anchor="middle">${p} %</text></svg>${n ? `<span>${n}</span>` : ''}</div>`; };
  const ck = (on, a, label) => `<button class="ck ${on ? 'on' : ''}" ${a} aria-pressed="${!!on}" aria-label="${esc(label)}">${on ? '✓' : ''}</button>`;
  const line = (a, d, small) => `<div class="ag ${a.done ? 'on' : ''}">${ck(a.done, `data-act="d-tick" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}" data-d="${d}"`, a.t + ' hecho')}<button class="agt" data-act="d-open" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}" data-d="${d}">${a.time ? `<span class="num tm">${a.time}</span>` : ''}<span class="nm">${esc(a.t)}${a.sub ? `<small>${esc(a.sub)}</small>` : ''}</span>${small ? `<i class="pt ${a.cls}"></i>` : `<span class="chip ${a.cls}">${a.tag}</span>`}</button></div>`;
  const adder = (id, d, ph, mini) => `<div class="adder"><input id="${id}" maxlength="200" placeholder="${ph}" aria-label="${ph}" data-add="${d}"><button data-act="d-quick" data-for="${id}" data-d="${d}" ${mini ? 'aria-label="Añadir"' : ''}>${mini ? '+' : 'Añadir'}</button></div>`;
  const GR = [['tcf', 'TCF'], ['run', 'Carrera'], ['str', 'Fuerza'], ['via', 'ViaJacobi'], ['meta', 'Metas'], ['mio', 'Mis cosas']];

  function viewInicio() {
    const t = today(), d = cur(), isT = d === t, ag = agenda(d), hb = habits(), hd = hb.filter(b => hval(b.k, d) >= b.goal).length, x = dayOf(d), lt = isT ? late() : [];
    const w = monday(d), wa = [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a.concat(agenda(addDays(w, i))), []), gs = goals(), parts = gs.map(gPct).concat(['tcf', 'run', 'str'].map(p => pct(...planPart(p))));
    const nexts = gs.filter(g => !g.done).map(g => ({ g, i: g.steps.findIndex(s => !s.d) })).filter(n => n.i >= 0 && n.g.steps[n.i].on !== t).slice(0, 4), ws = wins().slice(0, 4);
    const mm = month || t.slice(0, 8) + '01', m0 = monday(mm), nx = addDays(mm, 32).slice(0, 8) + '01', rows = Math.ceil(diff(m0, nx) / 7);
    return `<header class="ch"><div><h1>${isT ? 'Mi 2027' : cap(fLong(d))}</h1><p class="soft">${isT ? cap(fLong(d)) : '<button class="lnk" data-act="d-today">Volver a hoy</button>'}</p></div><div class="nv"><button class="round" data-act="d-go" data-n="-1" aria-label="Día anterior">‹</button><button class="round" data-act="d-go" data-n="1" aria-label="Día siguiente">›</button></div></header>
      <div class="card rings">${ring(pct(ag.filter(a => a.done).length, ag.length), isT ? 'Hoy' : 'Este día')}${ring(pct(hd, hb.length), 'Hábitos')}${ring(pct(wa.filter(a => a.done).length, wa.length), 'Semana')}${ring(Math.round(parts.reduce((a, b) => a + b, 0) / parts.length), 'Metas')}</div>
      <div class="cols"><div>
      <section class="card"><h3>${isT ? 'Para hoy' : 'Para este día'}</h3>${ag.map(a => line(a, d)).join('') || '<p class="soft" style="margin:8px 0">Nada apuntado.</p>'}${adder('q-day', d, 'Añadir una tarea')}</section>
      ${lt.length ? `<section class="card"><h3>Se quedó pendiente</h3>${lt.slice(0, 6).map(a => `<div class="ag">${ck(false, `data-act="d-tick" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}" data-d="${a.date}"`, a.t + ' hecho')}<span class="nm">${esc(a.t)}<small>${cap(fShort(a.date))}</small></span><button class="lnk" data-act="d-tod" data-k="${a.act}" data-id="${a.id}" data-i="${a.i == null ? '' : a.i}">Pasar a hoy</button></div>`).join('')}</section>` : ''}
      <section class="card"><div class="ttl"><h3>El siguiente paso</h3><button class="lnk" data-act="d-sub" data-v="metas">Mis metas</button></div>${nexts.map(({ g, i }) => `<div class="ag"><span class="nm">${esc(g.steps[i].t)}<small>${esc(g.t)}${g.steps[i].on ? ', ' + fShort(g.steps[i].on) : ''}</small></span><button class="lnk" data-act="d-plan" data-id="${g.id}" data-i="${i}">Elegir día</button></div>`).join('') || `<p class="soft" style="margin:6px 0 12px">${gs.some(g => !g.done) ? 'Lo siguiente ya está puesto para hoy.' : 'Escribe una meta, divídela en pasos y pon cada paso en un día.'}</p>${gs.some(g => !g.done) ? '' : '<button class="btn main" data-act="d-goal">Escribir una meta</button>'}`}</section>
      <section class="card"><div class="ttl"><h3>Hábitos</h3><button class="lnk" data-act="d-habits">Editar</button></div>${hb.map(b => { const v = hval(b.k, d); return b.goal === 1 ? `<div class="hab">${ck(v, `data-act="d-hab" data-k="${b.k}" data-v="${v ? 0 : 1}"`, b.n)}<span>${esc(b.n)}</span></div>` : `<div class="hab"><span class="cn num">${v}/${b.goal}</span><span>${esc(b.n)}</span><span class="pm"><button data-act="d-hab" data-k="${b.k}" data-v="${Math.max(0, v - 1)}" aria-label="Quitar uno a ${esc(b.n)}">−</button><button data-act="d-hab" data-k="${b.k}" data-v="${Math.min(20, v + 1)}" aria-label="Sumar uno a ${esc(b.n)}">+</button></span></div>`; }).join('') || '<p class="soft">Sin hábitos.</p>'}</section>
      </div><div>
      <section class="card"><div class="ttl"><button class="round" data-act="d-month" data-n="-1" aria-label="Mes anterior">‹</button><h3 style="text-align:center">${cap(MESES[parse(mm).getMonth()])} ${mm.slice(0, 4)}</h3><button class="round" data-act="d-month" data-n="1" aria-label="Mes siguiente">›</button></div>
        <div class="fl">${GR.map(([k, n]) => `<button data-act="d-filter" data-v="${k}" aria-pressed="${!off[k]}"><i class="pt ${k}"></i>${n}</button>`).join('')}</div>
        <div class="cal"><b>L</b><b>M</b><b>X</b><b>J</b><b>V</b><b>S</b><b>D</b>${Array.from({ length: rows * 7 }, (_, i) => { const q = addDays(m0, i); if (q.slice(0, 7) !== mm.slice(0, 7)) return '<span></span>'; const a = agenda(q).filter(e => !off[e.grp]); return `<button class="${q === t ? 'hoy' : ''} ${q === d ? 'sel' : ''}" data-act="d-pick" data-d="${q}" aria-label="${fLong(q)}, ${plur(a.length, 'cosa', 'cosas')}"><span class="num">${+q.slice(8)}</span>${a.slice(0, 4).map(e => `<i class="ev ${e.grp} ${e.done ? 'ok' : ''}"><em>${esc(e.t)}</em></i>`).join('')}</button>`; }).join('')}</div></section>
      <section class="card"><div class="ttl"><h3>Lo último conseguido</h3><button class="lnk" data-act="d-sub" data-v="logros">Ver todo</button></div>${ws.map(winRow).join('') || '<p class="soft" style="margin:6px 0 0">Aquí irá apareciendo lo que consigas, empezando por la primera cosa que marques.</p>'}</section>
      <section class="card"><button class="fold" data-act="d-fold" aria-expanded="${open}"><h3>Mi diario de ${isT ? 'hoy' : 'este día'}</h3><span aria-hidden="true">${open ? '–' : '+'}</span></button>${open ? `<div class="f"><label for="p-en">Energía: <span id="p-env" class="num">${x.energy ? x.energy + '/10' : 'sin apuntar'}</span></label><input id="p-en" class="range" type="range" min="1" max="10" step="1" value="${x.energy || 5}" data-pl="energy"></div><p class="lab">¿Cómo ha ido? <span class="soft" style="font-weight:400">1 = difícil, 5 = muy bien</span></p><div class="pick" style="margin-bottom:14px">${[1, 2, 3, 4, 5].map(i => `<button data-act="d-mood" data-v="${i}" aria-pressed="${x.mood === i}">${i}</button>`).join('')}</div><div class="f"><label for="p-win">Algo bueno de hoy</label><input id="p-win" class="ln" maxlength="500" value="${esc(x.win)}" data-pl="win" placeholder="Escribe aquí"></div><div class="f" style="margin:0"><label for="p-note">Notas</label><textarea id="p-note" class="ln" maxlength="3000" data-pl="note" placeholder="Escribe aquí">${esc(x.note)}</textarea></div>` : ''}</section>
      </div></div>`;
  }
  function viewSemana() {
    const w = curW(), r = weekRec(w), prev = it('pl:week:' + addDays(w, -7));
    return `<header class="ch"><div><h1>Mi semana</h1><p class="soft">Del ${fShort(w)} al ${fShort(addDays(w, 6))}</p></div><div class="nv"><button class="round" data-act="d-week" data-n="-7" aria-label="Semana anterior">‹</button><button class="round" data-act="d-week" data-n="7" aria-label="Semana siguiente">›</button></div></header>
      <section class="card"><h3>Lo importante de esta semana</h3>${prev && prev.foco ? `<p class="soft small" style="margin:6px 0 0">La semana pasada escribiste: «${esc(prev.foco)}»</p>` : ''}${[0, 1, 2].map(i => `<div class="prio">${ck(r.pd[i], `data-act="d-wprio" data-i="${i}"`, `Objetivo ${i + 1} hecho`)}<input id="w-p${i}" class="ln" maxlength="200" value="${esc(r.p[i])}" data-wk="p${i}" aria-label="Objetivo ${i + 1}" placeholder="Objetivo ${i + 1}"></div>`).join('')}</section>
      <div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(w, i), a = agenda(d); return `<section class="card ${d === today() ? 'now' : ''}"><h3>${cap(fShort(d))}</h3>${a.map(e => line(e, d, true)).join('')}${adder('q-' + i, d, 'Añadir', true)}</section>`; }).join('')}</div>
      <h2>Mirar atrás</h2><div class="refl">${REFLE.map(([k, n]) => `<section class="card"><label for="r-${k}"><h3>${n}</h3></label><textarea id="r-${k}" class="ln" maxlength="1500" data-wk="${k}" placeholder="Escribe aquí">${esc(r[k] || '')}</textarea></section>`).join('')}
      <div class="foto"><button data-act="d-photo" data-foto="${w}">+ Foto de la semana</button><button class="lnk" data-act="d-nophoto" data-w="${w}">Quitar foto</button><input type="file" id="f-foto" accept="image/*" data-w="${w}" hidden></div></div><p class="small soft">La foto se queda en este dispositivo.</p>`;
  }
  function viewMetas() {
    const auto = [['Examen TCF', fLong(EXAM_DATE), planPart('tcf'), 'sesiones'], ['10K a 5:06–5:12 /km', fLong(RACE_DATE), planPart('run'), 'sesiones'], ['Fuerza tres días por semana', 'Hasta la carrera', planPart('str'), 'sesiones'], ['ViaJacobi', 'Por salidas', ViaJacobi.progress(), 'km']];
    return `<header class="ch"><div><h1>Mis metas</h1><p class="soft">Una meta, sus pasos y un día para cada uno.</p></div></header><button class="btn main" data-act="d-goal" style="margin-bottom:14px">Nueva meta</button>
      <div class="metas">${goals().map(g => `<section class="card ${g.done ? 'gone' : ''}"><div class="ttl">${ring(gPct(g), '')}<div style="flex:1;min-width:0"><h3>${esc(g.t)}</h3><p class="small soft" style="margin:2px 0 0">${CATS[g.cat]}${g.due ? ', para el ' + fLong(g.due) : ''}</p></div><button class="lnk" data-act="d-goal" data-id="${g.id}">Editar</button></div>${g.why ? `<p class="why">${esc(g.why)}</p>` : ''}${g.steps.map((s, i) => `<div class="ag ${s.d ? 'on' : ''}">${ck(s.d, `data-act="d-tick" data-k="step" data-id="${g.id}" data-i="${i}" data-d="${today()}"`, s.t)}<span class="nm">${esc(s.t)}</span>${s.d ? `<span class="small soft">${s.at ? fShort(s.at) : ''}</span>` : `<button class="lnk" data-act="d-plan" data-id="${g.id}" data-i="${i}">${s.on ? cap(fShort(s.on)) : 'Elegir día'}</button>`}</div>`).join('') || '<p class="soft">Añade pasos en Editar.</p>'}${!g.done && g.steps.length && g.steps.every(s => s.d) ? `<button class="btn main" data-act="d-reach" data-id="${g.id}" style="margin-top:12px">Meta conseguida</button>` : ''}</section>`).join('')}</div>
      <h2>Las que ya sigue la app</h2><div class="metas">${auto.map(a => `<section class="card"><div class="ttl" style="margin:0">${ring(pct(...a[2]), '')}<div style="flex:1"><h3>${a[0]}</h3><p class="small soft" style="margin:2px 0 0">${a[1]}</p><p class="small" style="margin:2px 0 0">${a[2][0]} de ${a[2][1]} ${a[3]}</p></div></div></section>`).join('')}</div>`;
  }
  const winRow = w => `<div class="wr"><i class="pt ${w.k}"></i><span>${esc(w.t)}<small>${cap(fShort(w.date))}</small></span>${w.id ? `<button class="lnk" data-act="d-delwin" data-id="${w.id}" aria-label="Quitar ${esc(w.t)}">Quitar</button>` : ''}</div>`;
  function viewLogros() {
    const ws = wins(), y = today().slice(0, 4), j1 = y + '-01-01', s0 = monday(j1), n = diff(j1, today()) + 1, km = list(me, 'run').reduce((a, r) => a + (r.dist || 0), 0), done = ['tcf', 'run', 'str'].reduce((a, p) => a + planPart(p)[0], 0);
    let px = '', best = 0; for (let i = 0; i < 366; i++) { const d = addDays(j1, i); if (d.slice(0, 4) !== y) break; const c = i < n ? agenda(d).filter(a => a.done).length + habits().filter(b => hval(b.k, d) >= b.goal).length : 0, k = diff(s0, d); if (c) best++; px += `<rect class="q${c ? Math.min(4, Math.ceil(c / 2)) : 0} ${d === today() ? 'h' : ''}" x="${Math.floor(k / 7) * 6.6}" y="${k % 7 * 6.6}" width="5.4" height="5.4" rx="1.2"/>`; }
    const stepsN = goals().reduce((a, g) => a + g.steps.filter(s => s.d).length, 0), tasksN = all('pl:tick:').filter(r => r.v && it('pl:task:' + r.id.split(':')[2])).length, ds = all('pl:day:').map(r => r.id.slice(7)).filter(d => { const x = dayOf(d); return x.energy || x.mood || x.note; }).sort().reverse();
    let mes = '';
    return `<header class="ch"><div><h1>Lo que voy consiguiendo</h1><p class="soft">${ws.length ? plur(ws.length, 'logro', 'logros') + ' en ' + y : 'Empieza hoy'}</p></div></header>
      <section class="card"><h3>Mi año, día a día</h3><svg class="anio" viewBox="0 0 350 47" role="img" aria-label="${plur(best, 'día', 'días')} con algo hecho este año">${px}</svg><p class="small soft" style="margin:6px 0 0">${plur(best, 'día', 'días')} con algo hecho. Cuanto más oscuro, más cosas.</p></section>
      <div class="nums">${[[done, 'sesiones'], [fNum(km), 'km corridos'], [stepsN, 'pasos de mis metas'], [tasksN, 'tareas']].map(a => `<div class="card"><b class="num">${a[0]}</b><span>${a[1]}</span></div>`).join('')}</div>
      <section class="card"><h3>Apuntar un logro</h3><div class="adder"><input id="q-win" maxlength="300" placeholder="Algo de lo que estés orgullosa" aria-label="Logro"><button data-act="d-addwin">Añadir</button></div></section>
      <section class="card">${ws.slice(0, 80).map(w => { const m = w.date.slice(0, 7), h = m !== mes ? `<h3 class="mh">${cap(MESES[+m.slice(5) - 1])}</h3>` : ''; mes = m; return h + winRow(w); }).join('') || '<p class="soft" style="margin:0">Cada sesión, paso o meta que marques se guardará aquí sola.</p>'}</section>
      <div id="gal"></div>
      ${ds.length ? `<h2>Mi diario</h2>${ds.slice(0, 40).map(d => { const x = dayOf(d); return `<button class="card entry" data-act="d-pick" data-d="${d}"><b>${cap(fLong(d))}</b><span class="small soft">${[x.energy && `energía ${x.energy}/10`, x.mood && `día ${x.mood}/5`].filter(Boolean).join(', ')}</span>${x.note ? `<span>${esc(x.note)}</span>` : ''}</button>`; }).join('')}` : ''}`;
  }
  const view = old => seg() + (sub === 'entrenos' ? old() : `<div class="cua">${{ inicio: viewInicio, semana: viewSemana, metas: viewMetas, logros: viewLogros }[sub]()}</div>`);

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
    sub(b) { sub = b.dataset.v; render(); scrollTo(0, 0); }, go(b) { day = addDays(cur(), +b.dataset.n); if (day === today()) day = null; render(); }, today() { day = null; render(); },
    pick(b) { day = b.dataset.d === today() ? null : b.dataset.d; sub = 'inicio'; render(); scrollTo(0, 0); },
    month(b) { const m = month || today().slice(0, 8) + '01'; month = +b.dataset.n > 0 ? addDays(m, 32).slice(0, 8) + '01' : addDays(m, -1).slice(0, 8) + '01'; render(); }, week(b) { wk = addDays(curW(), +b.dataset.n); render(); scrollTo(0, 0); },
    filter(b) { off[b.dataset.v] = !off[b.dataset.v]; render(); }, fold() { open = !open; render(); },
    tick(b) {
      const { k, id, d } = b.dataset;
      if (k === 'sess') { const s = byId[id]; setState(s, { status: state(me, s).status === 'done' ? 'pending' : 'done' }); }
      else if (k === 'step') { const g = it(id), i = +b.dataset.i, on = !g.steps[i].d; setStep(g, i, { d: on, at: on ? today() : '' }); if (on) { const n = it(id); toast(n.steps.every(s => s.d) ? '¡Todos los pasos hechos!' : 'Un paso más'); } }
      else if (k === 'via') ViaJacobi.toggle(id);
      else { const t = it(id); put(`pl:tick:${key(t)}:${d}`, { v: !ticked(t, d) }); }
      render();
    },
    open(b) {
      const { k, id, d } = b.dataset; if (k === 'task') return taskSheet(it(id), d); if (k === 'step') return planSheet(it(id), +b.dataset.i); if (k === 'via') { tab = 'viajacobi'; render(); return scrollTo(0, 0); }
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
    photo() { $('#f-foto').click(); }, async nophoto(b) { try { await tx('readwrite', s => s.delete(me + ':' + b.dataset.w)); } catch (e) { /* nada */ } render(); }
  };
  document.addEventListener('input', e => { if (e.target.id === 'p-en') document.querySelector('#p-env').textContent = e.target.value + '/10'; });
  document.addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Enter' || e.isComposing) return; if (t.dataset && t.dataset.add && t.value.trim()) { const id = t.id; addTask(t.value.trim(), t.dataset.add); render(); const n = document.getElementById(id); if (n) n.focus(); } else if (t.id === 'q-win') act.addwin(); });
  document.addEventListener('change', async e => {
    const t = e.target, k = t.dataset.pl, w = t.dataset.wk;
    if (t.id === 'f-foto') { if (!t.files[0]) return; const wkk = t.dataset.w; try { const v = await shrink(t.files[0]); await tx('readwrite', s => s.put(v, me + ':' + wkk)); render(); toast('Foto guardada en este dispositivo'); } catch (x) { toast('No se ha podido guardar la foto.'); } return; }
    if (t.dataset.sess) { put('pl:st:' + t.dataset.sess, { time: t.value }); render(); return; }
    if (w) { const r = weekRec(curW()); if (/^p\d$/.test(w)) { const p = r.p.slice(), pd = r.pd.slice(); p[+w[1]] = t.value.trim(); if (!p[+w[1]]) pd[+w[1]] = false; setWeek(curW(), { p, pd }); } else setWeek(curW(), { [w]: t.value.trim() }); return; }
    if (k) setDay(cur(), { [k]: k === 'energy' ? +t.value : t.value.trim() });
  });
  return { view, act, cleanItem, agenda, mount, wins, reset() { sub = 'inicio'; day = null; month = null; wk = null; } };
})();
