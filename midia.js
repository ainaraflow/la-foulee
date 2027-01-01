/* «Mi día»: planificador personal. Todo son elementos «pl:…»: se sincronizan entre tus dispositivos
   y NUNCA van al enlace compartido. */
const MiDia = (() => {
  const CATS = { vida: 'Vida', trabajo: 'Trabajo', cuerpo: 'Cuerpo', idiomas: 'Idiomas', casa: 'Casa' };
  const REPS = { '': 'No', d: 'Cada día', l: 'Lunes a viernes', s: 'Cada semana' };
  /* Hábitos de partida: se pueden cambiar o borrar. Pasos y sueño vienen del plan de comidas; «Mes mots», del plan TCF. */
  const BASE = { agua: ['Vasos de agua', 8], pasos: ['8.000 pasos', 1], estirar: ['Estirar 10 min', 1], kobo: ['Repasar Mes mots en el Kobo', 1], dormir: ['Dormir 7–8 horas', 1] };
  const FRASES = ['Un paso cada vez.', 'Lo pequeño también suma.', 'Hoy, lo importante primero.', 'Con calma se llega.', 'Hecho es mejor que perfecto.', 'Descansar también es avanzar.', 'Tú marcas el ritmo.', 'Una cosa, y luego otra.', 'Empieza por lo fácil.', 'Mañana te lo agradecerás.', 'Respira y sigue.', 'Vas mejor de lo que crees.', 'Menos prisa, más foco.', 'Cada día cuenta un poco.'];
  const it = id => { const r = items[id]; return r && !r.deleted ? r : null; }, all = p => Object.values(items).filter(r => !r.deleted && r.id.startsWith(p));
  const time = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
  const D = '\\d{4}-\\d\\d-\\d\\d', ID = new RegExp(`^pl:(task:\\w{1,30}|tick:\\w{1,30}:${D}|day:${D}|hab:\\w{1,30}|hc:\\w{1,30}:${D}|goal:\\w{1,30}|st:[\\w-]{1,40})$`);
  function cleanItem(id, r) {
    if (!ID.test(id)) return null;
    const o = { id, updated: num(r.updated, 0, 9e15) || 0 }, k = id.split(':')[1];
    if (r.deleted === true) { o.deleted = true; return o; }
    if (k === 'task') { if (!isDate(r.date) || !str(r.t, 200).trim()) return null; o.date = r.date; o.t = str(r.t, 200).trim(); o.time = time(r.time); o.cat = CATS[r.cat] ? r.cat : 'vida'; o.rep = REPS[r.rep] ? r.rep : ''; }
    else if (k === 'tick') o.v = r.v === true;
    else if (k === 'day') { o.energy = num(r.energy, 1, 10); o.mood = num(r.mood, 1, 5); o.p = [0, 1, 2].map(i => str(r.p && r.p[i], 200)); o.pd = [0, 1, 2].map(i => !!(r.pd && r.pd[i] === true)); o.win = str(r.win, 500); o.note = str(r.note, 3000); }
    else if (k === 'hab') { if (!str(r.n, 80).trim()) return null; o.n = str(r.n, 80).trim(); o.goal = Math.round(num(r.goal, 1, 20) || 1); }
    else if (k === 'hc') o.v = Math.round(num(r.v, 0, 20) || 0);
    else if (k === 'goal') { if (!str(r.t, 200).trim()) return null; o.t = str(r.t, 200).trim(); o.cat = CATS[r.cat] ? r.cat : 'vida'; o.due = isDate(r.due) ? r.due : ''; o.done = r.done === true; o.steps = (Array.isArray(r.steps) ? r.steps : []).slice(0, 30).map(s => ({ t: str(s && s.t, 200).trim(), d: !!(s && s.d === true) })).filter(s => s.t); }
    else o.time = time(r.time);
    return o;
  }
  /* ───── datos del día ───── */
  const dayOf = d => it('pl:day:' + d) || { energy: null, mood: null, p: ['', '', ''], pd: [false, false, false], win: '', note: '' };
  const setDay = (d, x) => { const c = dayOf(d); put('pl:day:' + d, Object.assign({ energy: c.energy, mood: c.mood, p: c.p, pd: c.pd, win: c.win, note: c.note }, x)); };
  const falls = (t, d) => t.date === d || (t.rep && d > t.date && (t.rep === 'd' || (t.rep === 'l' && parse(d).getDay() % 6 !== 0) || (t.rep === 's' && parse(d).getDay() === parse(t.date).getDay())));
  const key = t => t.id.slice(8), ticked = (t, d) => { const r = it(`pl:tick:${key(t)}:${d}`); return !!(r && r.v); };
  function agenda(d) {
    const a = all('pl:task:').filter(t => falls(t, d)).map(t => ({ t: t.t, time: t.time, tag: CATS[t.cat], cls: 'c-' + t.cat, done: ticked(t, d), act: 'task', id: t.id, rep: t.rep }));
    onDate(me, d).filter(s => !s.optional && state(me, s).status !== 'skipped').forEach(s => { const h = it('pl:st:' + s.id); a.push({ t: s.title, time: h ? h.time : '', tag: PLAN_NAME[s.plan], cls: s.plan, done: state(me, s).status === 'done', act: 'sess', id: s.id }); });
    return a.sort((x, y) => (x.time || '99') < (y.time || '99') ? -1 : (x.time || '99') > (y.time || '99') ? 1 : 0);
  }
  function habits() {
    const o = Object.keys(BASE).filter(k => !items['pl:hab:' + k]).map(k => ({ k, n: BASE[k][0], goal: BASE[k][1] }));
    Object.keys(BASE).forEach((k, i) => { const r = it('pl:hab:' + k); if (r) o.splice(i, 0, { k, n: r.n, goal: r.goal }); });
    return o.concat(all('pl:hab:').filter(r => !BASE[r.id.slice(7)]).sort((a, b) => a.id < b.id ? -1 : 1).map(r => ({ k: r.id.slice(7), n: r.n, goal: r.goal })));
  }
  const hval = (k, d) => { const r = it(`pl:hc:${k}:${d}`); return r ? r.v : 0; };

  /* ───── pantallas ───── */
  let sub = 'dia', day = null, steps = null;
  const SUBS = [['dia', 'Mi día'], ['entrenos', 'Entrenos'], ['metas', 'Metas'], ['diario', 'Diario']];
  const seg = () => `<div class="seg">${SUBS.map(s => `<button data-act="d-sub" data-v="${s[0]}" aria-pressed="${s[0] === sub}">${s[1]}</button>`).join('')}</div>`;
  const ring = (n, t) => { const p = t ? n / t : 0, c = 2 * Math.PI * 17; return `<svg class="ring" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="17" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="5"/><circle cx="21" cy="21" r="17" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 21 21)" ${p ? '' : 'opacity="0"'}/></svg>`; };
  function viewDia() {
    const t = today(), d = day || t, h = new Date().getHours(), x = dayOf(d), ag = agenda(d), ok = ag.filter(a => a.done).length, hb = habits(), isT = d === t;
    const hi = h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
    const inCard = `<div class="card"><h3>Empezar el día</h3><div class="f" style="margin-top:10px"><label for="p-en">¿Cuánta energía tienes? <span id="p-env" class="num">${x.energy ? x.energy + '/10' : 'sin apuntar'}</span></label><input id="p-en" class="range" type="range" min="1" max="10" step="1" value="${x.energy || 5}" data-pl="energy"></div><p class="lab">Mis 3 prioridades</p>${[0, 1, 2].map(i => `<div class="prio"><button class="ck ${x.pd[i] ? 'on' : ''}" data-act="d-prio" data-i="${i}" aria-pressed="${x.pd[i]}" aria-label="Prioridad ${i + 1} hecha">${x.pd[i] ? '✓' : ''}</button><div class="f"><input id="p-p${i}" maxlength="200" value="${esc(x.p[i])}" data-pl="p${i}" aria-label="Prioridad ${i + 1}" placeholder="Prioridad ${i + 1}"></div></div>`).join('')}</div>`;
    const outCard = `<div class="card"><h3>Cerrar el día</h3><p class="lab" style="margin-top:10px">¿Cómo ha ido?</p><div class="pick moods">${[1, 2, 3, 4, 5].map(i => `<button data-act="d-mood" data-v="${i}" aria-pressed="${x.mood === i}">${i}</button>`).join('')}</div><p class="small soft" style="margin:6px 0 12px">1 = difícil, 5 = muy bien</p><div class="f"><label for="p-win">Algo bueno de hoy</label><input id="p-win" maxlength="500" value="${esc(x.win)}" data-pl="win"></div><div class="f" style="margin-bottom:0"><label for="p-note">Diario</label><textarea id="p-note" maxlength="3000" data-pl="note">${esc(x.note)}</textarea></div></div>`;
    return `<p class="soft" style="margin:0">${cap(fLong(d))}</p><h1 class="hi">${isT ? `${hi}, ${PEOPLE[me]}.` : diff(t, d) === 1 ? 'Mañana.' : diff(t, d) === -1 ? 'Ayer.' : cap(DIAS[parse(d).getDay()]) + '.'} <em>${FRASES[Math.abs(diff('2027-01-01', d)) % FRASES.length]}</em></h1>
      <div class="weeknav"><button class="round" data-act="d-go" data-n="-1" aria-label="Día anterior">‹</button><div>${isT ? `<span class="soft small">TCF ${left(EXAM_DATE)}, 10K ${left(RACE_DATE)}</span>` : '<button class="lnk" data-act="d-today">Volver a hoy</button>'}</div><button class="round" data-act="d-go" data-n="1" aria-label="Día siguiente">›</button></div>
      <div class="card"><div class="ttl"><h3>Tu día</h3><span class="soft small">${ok} de ${ag.length}</span>${ring(ok, ag.length)}</div>${ag.map(a => `<div class="ag ${a.done ? 'on' : ''}"><button class="ck ${a.done ? 'on' : ''}" data-act="d-tick" data-k="${a.act}" data-id="${a.id}" aria-pressed="${a.done}" aria-label="${esc(a.t)} hecho">${a.done ? '✓' : ''}</button><button class="agt" data-act="d-open" data-k="${a.act}" data-id="${a.id}"><span class="num tm">${a.time || ''}</span><span class="nm">${esc(a.t)}</span><span class="chip ${a.cls}">${a.tag}</span></button></div>`).join('') || '<p class="soft">Nada apuntado todavía.</p>'}<button class="btn" data-act="d-new" style="margin-top:12px">Añadir algo</button></div>
      ${isT && h >= 18 ? outCard + inCard : inCard + outCard}
      <div class="card"><div class="ttl"><h3>Hábitos</h3><button class="lnk" data-act="d-habits">Editar</button></div>${hb.map(b => { const v = hval(b.k, d); return b.goal === 1 ? `<div class="hab"><span>${esc(b.n)}</span><button class="ck ${v ? 'on' : ''}" data-act="d-hab" data-k="${b.k}" data-v="${v ? 0 : 1}" aria-pressed="${!!v}" aria-label="${esc(b.n)}">${v ? '✓' : ''}</button></div>` : `<div class="hab cnt"><span>${esc(b.n)} <b class="num">${v}/${b.goal}</b></span><span class="pm"><button data-act="d-hab" data-k="${b.k}" data-v="${Math.max(0, v - 1)}" aria-label="Quitar uno a ${esc(b.n)}">−</button><button data-act="d-hab" data-k="${b.k}" data-v="${Math.min(20, v + 1)}" aria-label="Sumar uno a ${esc(b.n)}">+</button></span><span class="dots" aria-hidden="true">${Array.from({ length: b.goal }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</span></div>`; }).join('') || '<p class="soft">Sin hábitos. Añade uno en Editar.</p>'}</div>`;
  }
  const left = d => { const n = diff(today(), d); return n > 1 ? `en ${n} días` : n === 1 ? 'mañana' : n === 0 ? 'hoy' : 'hecho'; };
  const pbar = (n, t) => `<div class="pb" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}"><i style="width:${t ? n / t * 100 : 0}%"></i></div>`;
  function viewMetas() {
    const c = p => { const s = SESSIONS.filter(x => x.plan === p && counts(x)); return [s.filter(x => state(me, x).status === 'done').length, s.length]; }, v = ViaJacobi.progress(), gs = all('pl:goal:').sort((a, b) => a.done - b.done || ((a.due || '9') < (b.due || '9') ? -1 : 1));
    const auto = [['Examen TCF', fShort(EXAM_DATE), c('tcf'), 'sesiones'], ['Carrera 10K a 5:06–5:12 /km', fShort(RACE_DATE), c('run'), 'sesiones'], ['Fuerza tres días por semana', 'hasta la carrera', c('str'), 'sesiones'], ['ViaJacobi', 'por salidas', v, 'km']];
    return `<h1 class="hi">Mis metas. <em>${new Date().getFullYear()}</em></h1><button class="btn main" data-act="d-goal" style="margin-bottom:14px">Nueva meta</button>
      ${gs.map(g => { const n = g.steps.filter(s => s.d).length; return `<div class="card ${g.done ? 'gone' : ''}"><div class="ttl"><h3>${g.done ? '✓ ' : ''}${esc(g.t)}</h3><button class="lnk" data-act="d-goal" data-id="${g.id}">Editar</button></div><p class="small soft" style="margin:4px 0 0"><span class="chip c-${g.cat}">${CATS[g.cat]}</span> ${g.due ? 'Para el ' + fLong(g.due) : 'Sin fecha'}</p>${g.steps.length ? pbar(n, g.steps.length) + g.steps.map((s, i) => `<div class="hab"><span>${esc(s.t)}</span><button class="ck ${s.d ? 'on' : ''}" data-act="d-step" data-id="${g.id}" data-i="${i}" aria-pressed="${s.d}" aria-label="${esc(s.t)}">${s.d ? '✓' : ''}</button></div>`).join('') : ''}</div>`; }).join('')}
      <h2>Las que ya sigue la app</h2><div class="card">${auto.map(a => `<div style="padding:8px 0"><b>${a[0]}</b><div class="small soft">${a[1]}: ${a[2][0]} de ${a[2][1]} ${a[3]}</div>${pbar(a[2][0], a[2][1])}</div>`).join('')}</div>`;
  }
  function viewDiario() {
    const t = today(), ds = all('pl:day:').map(r => r.id.slice(7)).filter(d => { const x = dayOf(d); return x.energy || x.mood || x.win || x.note || x.p.some(Boolean); }).sort().reverse(), wk = [6, 5, 4, 3, 2, 1, 0].map(i => addDays(t, -i)), hb = habits();
    const av = k => { const v = wk.map(d => dayOf(d)[k]).filter(Boolean); return v.length ? fNum(Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10) : '–'; };
    return `<h1 class="hi">Diario. <em>Los últimos siete días</em></h1><div class="two"><div class="card"><div class="soft small">Energía media</div><div class="big num">${av('energy')}</div></div><div class="card"><div class="soft small">Cómo ha ido</div><div class="big num">${av('mood')}</div></div></div>
      ${hb.length ? `<div class="card"><h3>Hábitos</h3><table class="hw"><tr><th></th>${wk.map(d => `<th>${DIA3[parse(d).getDay()].charAt(0).toUpperCase()}</th>`).join('')}</tr>${hb.map(b => `<tr><td>${esc(b.n)}</td>${wk.map(d => { const v = hval(b.k, d); return `<td aria-label="${v >= b.goal ? 'hecho' : v ? 'a medias' : 'no'}"><i class="${v >= b.goal ? 'on' : v ? 'half' : ''}"></i></td>`; }).join('')}</tr>`).join('')}</table></div>` : ''}
      ${ds.slice(0, 60).map(d => { const x = dayOf(d); return `<button class="card entry" data-act="d-day" data-d="${d}"><b>${cap(fLong(d))}</b><span class="small soft">${[x.energy && `energía ${x.energy}/10`, x.mood && `día ${x.mood}/5`].filter(Boolean).join(', ')}</span>${x.win ? `<span><em>${esc(x.win)}</em></span>` : ''}${x.note ? `<span>${esc(x.note)}</span>` : ''}${x.p.some(Boolean) ? `<span class="small soft">${x.p.map((p, i) => p && (x.pd[i] ? '✓ ' : '· ') + esc(p)).filter(Boolean).join('<br>')}</span>` : ''}</button>`; }).join('') || '<div class="card"><p class="soft" style="margin:0">Aquí aparecerán tus días cuando rellenes «Empezar el día» o «Cerrar el día».</p></div>'}`;
  }
  const view = old => seg() + (sub === 'entrenos' ? old() : { dia: viewDia, metas: viewMetas, diario: viewDiario }[sub]());

  /* ───── hojas ───── */
  function taskSheet(r) {
    form = { kind: 'task', id: r ? r.id : null, cat: r ? r.cat : 'vida', rep: r ? REPS[r.rep] : 'No' };
    openSheet(r ? 'Editar' : 'Añadir a mi día', `<div class="f"><label for="k-t">Qué</label><input id="k-t" maxlength="200" value="${esc(r ? r.t : '')}"></div><div class="row"><div class="f"><label for="k-d">Día</label><input id="k-d" type="date" value="${r ? r.date : day || today()}"></div><div class="f"><label for="k-h">Hora (opcional)</label><input id="k-h" type="time" value="${r ? r.time : ''}"></div></div>
      <div class="f"><span class="lab">Tipo</span><div class="pick" data-pick="cat">${Object.keys(CATS).map(c => `<button data-act="d-cat" data-v="${c}" aria-pressed="${c === form.cat}">${CATS[c]}</button>`).join('')}</div></div><div class="f"><span class="lab">¿Se repite?</span>${pick('rep', Object.values(REPS), form.rep)}</div><p class="err" id="k-err" role="alert"></p><button class="btn main" data-act="d-savetask">Guardar</button>${r ? `<button class="btn danger" data-act="d-deltask">${r.rep ? 'Borrar, todos los días' : 'Borrar'}</button>` : ''}`);
  }
  function goalSheet(r) {
    form = { kind: 'goal', id: r ? r.id : null, cat: r ? r.cat : 'vida', old: r };
    openSheet(r ? 'Editar meta' : 'Nueva meta', `<div class="f"><label for="g-t">Meta</label><input id="g-t" maxlength="200" value="${esc(r ? r.t : '')}"></div><div class="f"><label for="g-d">Para cuándo (opcional)</label><input id="g-d" type="date" value="${r ? r.due : ''}"></div><div class="f"><span class="lab">Tipo</span><div class="pick">${Object.keys(CATS).map(c => `<button data-act="d-cat" data-v="${c}" aria-pressed="${c === form.cat}">${CATS[c]}</button>`).join('')}</div></div>
      <div class="f"><label for="g-s">Pasos, uno por línea</label><textarea id="g-s" style="min-height:130px">${esc(r ? r.steps.map(s => s.t).join('\n') : '')}</textarea></div><p class="err" id="g-err" role="alert"></p><button class="btn main" data-act="d-savegoal">Guardar</button>${r ? `<button class="btn" data-act="d-donegoal">${r.done ? 'Volver a abrirla' : 'Meta conseguida'}</button><button class="btn danger" data-act="d-delgoal">Borrar</button>` : ''}`);
  }
  function habSheet() {
    form = { kind: 'hab' };
    openSheet('Hábitos', `<div class="card">${habits().map(b => `<div class="hab"><span>${esc(b.n)}${b.goal > 1 ? ` (${b.goal} al día)` : ''}</span><button class="lnk" data-act="d-delhab" data-k="${b.k}">Quitar</button></div>`).join('') || '<p class="soft" style="margin:0">No hay ninguno.</p>'}</div><h2>Añadir uno</h2><div class="f"><label for="h-n">Hábito</label><input id="h-n" maxlength="80"></div><div class="f"><label for="h-g">Veces al día</label><input id="h-g" ${N} value="1"></div><p class="err" id="h-err" role="alert"></p><button class="btn main" data-act="d-addhab">Añadir hábito</button>`);
  }
  const cur = () => day || today();
  const act = {
    sub(b) { sub = b.dataset.v; render(); scrollTo(0, 0); }, go(b) { day = addDays(cur(), +b.dataset.n); if (day === today()) day = null; render(); }, today() { day = null; render(); }, day(b) { day = b.dataset.d === today() ? null : b.dataset.d; sub = 'dia'; render(); scrollTo(0, 0); },
    tick(b) { const id = b.dataset.id; if (b.dataset.k === 'sess') { const s = byId[id]; setState(s, { status: state(me, s).status === 'done' ? 'pending' : 'done' }); } else { const t = it(id); put(`pl:tick:${key(t)}:${cur()}`, { v: !ticked(t, cur()) }); } render(); },
    open(b) {
      if (b.dataset.k === 'task') return taskSheet(it(b.dataset.id));
      const s = byId[b.dataset.id], h = it('pl:st:' + s.id); openSheet(cap(fLong(state(me, s).date)), `<div class="card"><div class="f" style="margin:0"><label for="s-h">A qué hora (solo en Mi día)</label><input id="s-h" type="time" value="${h ? h.time : ''}" data-sess="${s.id}"></div></div>` + sessionCard(s));
    },
    new() { taskSheet(null); }, cat(b) { form.cat = b.dataset.v; [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); },
    savetask() {
      const t = val('k-t'), d = val('k-d'), bad = x => { $('#k-err').textContent = x; }; if (!t) return bad('Escribe qué quieres hacer.'); if (!isDate(d)) return bad('Elige un día.');
      put(form.id || 'pl:task:' + uid(), { t, date: d, time: val('k-h'), cat: form.cat, rep: Object.keys(REPS).find(k => REPS[k] === form.rep) }); closeSheet(); render(); toast('Guardado');
    },
    deltask() { removeItem(form.id); closeSheet(); render(); toast('Borrado'); },
    prio(b) { const i = +b.dataset.i, x = dayOf(cur()), pd = x.pd.slice(), p = x.p.slice(); p[i] = val('p-p' + i); if (!p[i]) return toast('Escribe antes la prioridad.'); pd[i] = !pd[i]; setDay(cur(), { pd, p }); render(); },
    mood(b) { const v = +b.dataset.v; setDay(cur(), { mood: dayOf(cur()).mood === v ? null : v }); render(); },
    hab(b) { put(`pl:hc:${b.dataset.k}:${cur()}`, { v: +b.dataset.v }); render(); }, habits: habSheet,
    addhab() { const n = val('h-n'), g = int('h-g'), bad = x => { $('#h-err').textContent = x; }; if (!n) return bad('Escribe el hábito.'); if (!(g >= 1 && g <= 20)) return bad('Las veces van de 1 a 20.'); put('pl:hab:x' + uid(), { n, goal: g }); habSheet(); render(); },
    delhab(b) { removeItem('pl:hab:' + b.dataset.k); habSheet(); render(); },
    goal(b) { goalSheet(b.dataset.id ? it(b.dataset.id) : null); },
    savegoal(b, x) {
      const t = val('g-t'), o = form.old; if (!t) { $('#g-err').textContent = 'Escribe la meta.'; return; }
      const was = o ? o.steps : []; put(form.id || 'pl:goal:' + uid(), Object.assign({ t, due: val('g-d'), cat: form.cat, done: o ? o.done : false, steps: val('g-s').split('\n').map(s => s.trim()).filter(Boolean).map(s => ({ t: s, d: was.some(w => w.t === s && w.d) })) }, x)); closeSheet(); render(); toast('Guardado');
    },
    donegoal() { act.savegoal(null, { done: !form.old.done }); }, delgoal() { removeItem(form.id); closeSheet(); render(); toast('Borrado'); },
    step(b) { const g = it(b.dataset.id), s = g.steps.map((x, i) => i === +b.dataset.i ? { t: x.t, d: !x.d } : x); put(g.id, { t: g.t, due: g.due, cat: g.cat, done: g.done, steps: s }); render(); }
  };
  document.addEventListener('input', e => { if (e.target.id === 'p-en') document.querySelector('#p-env').textContent = e.target.value + '/10'; });
  document.addEventListener('change', e => {
    const t = e.target, k = t.dataset.pl; if (t.dataset.sess) { put('pl:st:' + t.dataset.sess, { time: t.value }); render(); return; } if (!k) return;
    const x = dayOf(cur()); if (k === 'energy') setDay(cur(), { energy: +t.value }); else if (/^p\d$/.test(k)) { const p = x.p.slice(), pd = x.pd.slice(); p[+k[1]] = t.value.trim(); if (!p[+k[1]]) pd[+k[1]] = false; setDay(cur(), { p, pd }); } else setDay(cur(), { [k]: t.value.trim() });
  });
  return { view, act, cleanItem, agenda, reset() { sub = 'dia'; day = null; }, training() { sub = 'entrenos'; } };
})();
