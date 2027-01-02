'use strict';
const APP_VERSION = '2027-01-02 · v18';

/* ───────── utilidades ───────── */
const PEOPLE = { ainara: 'Ainara', mikel: 'Mikel' };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIA3 = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const diff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const monday = s => addDays(s, -((parse(s).getDay() + 6) % 7));
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(parse(s)) && iso(parse(s)) === s;
const fShort = s => { const d = parse(s); return `${DIA3[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
const fLong = s => { const d = parse(s); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
const inDays = s => { const n = diff(today(), s); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n > 0 ? `en ${n} días` : n === -1 ? 'ayer' : `hace ${-n} días`; };
const fPace = s => `${Math.floor(Math.round(s) / 60)}:${pad(Math.round(s) % 60)}`;
const fTime = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`; };
const fNum = n => String(Math.round(n * 100) / 100).replace('.', ',');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const plur = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const md = s => esc(s)
  .replace(/\[\[(\w+)\|(.*?)\]\]/g, (m, k, t) => `<a href="${LINKS[k]}" target="_blank" rel="noopener">${t}</a>`)
  .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\*(.*?)\*/g, '<i>$1</i>');
const plain = s => s.replace(/\[\[\w+\|(.*?)\]\]/g, '$1').replace(/\*/g, '');
const PLAN_IDS = ['tcf', 'run', 'str'], PLAN_NAME = { tcf: 'TCF', run: 'Carrera', str: 'Fuerza' };
const kg = n => fNum(n) + ' kg';
const exOf = s => { const q = ROUTINES[s.routine]; return q.main.concat(q.core); };
const EX = {}; Object.values(ROUTINES).forEach(q => q.main.concat(q.core, q.finisher ? [q.finisher] : []).forEach(e => { EX[e[0]] = EX[e[0]] || e; }));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ───────── almacenamiento ─────────
   dm.me                quién usa este móvil
   dm.<persona>.items   resultados y estados (se sincroniza y se exporta)
   dm.<persona>.cfg     ajustes sin secretos
   dm.<persona>.token   token de GitHub: nunca sale de aquí
   dm.<persona>.partner última copia leída de la otra persona */
const store = {
  get(k, def) { try { const v = localStorage.getItem('dm.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem('dm.' + k, JSON.stringify(v)); return true; } catch (e) { toast('No se ha podido guardar: el móvil no tiene espacio o bloquea los datos de la app.'); return false; } },
  del(k) { try { localStorage.removeItem('dm.' + k); } catch (e) { /* nada */ } }
};
const byId = {}; SESSIONS.forEach(s => { byId[s.id] = s; });

/* nombre, fondo, acento, ¿oscuro? */
const THEMES = { cuaderno: ['Cuaderno', '#E8E6E1', '#5E1B2D', false], medianoche: ['Medianoche', '#1B315F', '#F4D9AE', true], noche: ['Azul noche', '#101C38', '#A9CCFF', true], grafito: ['Grafito', '#1E2127', '#F0DCC0', true], cielo: ['Cielo', '#E4EDF9', '#1F3F86', false], clara: ['Claro', '#E9EEF5', '#2F55D4', false] };
let me, other, items, cfg, partner;
function loadProfile() {
  me = store.get('me', null);
  if (!PEOPLE[me]) me = null;
  if (!me) return;
  other = me === 'ainara' ? 'mikel' : 'ainara';
  items = cleanItems(store.get(me + '.items', {})); MiDia.seed();
  cfg = Object.assign({ remind: '18:00', sharePulse: false, planner: me === 'ainara', theme: me === 'ainara' ? 'cuaderno' : 'clara' }, store.get(me + '.cfg', {}));
  /* El cuaderno trae su propio aspecto: se pone una vez, y después manda lo que se elija en Ajustes */
  if (me === 'ainara' && !cfg.cuaderno) { cfg.cuaderno = true; cfg.theme = 'cuaderno'; saveCfg(); }
  if (!THEMES[cfg.theme]) cfg.theme = me === 'ainara' ? 'cuaderno' : 'clara';
  partner = store.get(me + '.partner', null) || { items: {}, when: 0 };
  partner.items = cleanItems(partner.items);
}
const saveCfg = () => store.set(me + '.cfg', cfg);

/* Solo se aceptan campos conocidos y con el tipo correcto (copia, gist propio o gist de la otra persona) */
const num = (v, a, b) => { const n = typeof v === 'number' ? v : NaN; return n >= a && n <= b ? n : null; };
const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
function cleanItem(id, r) {
  if (r && typeof r === 'object' && id.startsWith('cam:')) return ViaJacobi.cleanItem(id, r);
  if (r && typeof r === 'object' && id.startsWith('pl:')) return MiDia.cleanItem(id, r);
  if (r && typeof r === 'object' && /^(men|bio|body):/.test(id)) return Menu.cleanItem(id, r);
  if (!r || typeof r !== 'object' || !/^(st|run|tcf|err|str):[\w-]{1,60}$/.test(id)) return null;
  const o = { id, updated: num(r.updated, 0, 9e15) || 0 };
  if (r.deleted === true) { o.deleted = true; return o; }
  const kind = id.split(':')[0];
  if (kind === 'st') {
    if (!byId[id.slice(3)]) return null;
    o.status = ['done', 'skipped'].includes(r.status) ? r.status : 'pending';
    o.date = isDate(r.date) ? r.date : null;
    return o;
  }
  if (!isDate(r.date)) return null;
  o.date = r.date; o.session = byId[r.session] ? r.session : null;
  if (kind === 'run') {
    o.type = SUNDAY_TYPES.concat(EXTRA_TYPES).includes(r.type) ? r.type : 'Carrera';
    o.dist = num(r.dist, 0.01, 200); o.secs = num(r.secs, 1, 86400); o.series = num(r.series, 120, 900);
    o.pulse = num(r.pulse, 30, 250); o.feel = num(r.feel, 1, 5); o.note = str(r.note, 2000);
  } else if (kind === 'tcf') {
    o.type = TCF_TEST_TYPES.includes(r.type) ? r.type : 'Prueba extra opcional';
    o.unit = r.unit === 'hits' ? 'hits' : 'pts'; o.note = str(r.note, 2000);
    ['CO', 'EL', 'CE'].forEach(k => {
      o[k] = o.unit === 'pts' ? num(r[k], 100, 699) : num(r[k], 0, 500);
      if (o.unit === 'hits') { o[k + 'n'] = num(r[k + 'n'], 1, 500); if (o[k + 'n'] == null || o[k] > o[k + 'n']) o[k] = o[k + 'n'] = null; }
    });
  } else if (kind === 'str') {
    if (!o.session || byId[o.session].plan !== 'str') return null;
    o.feel = num(r.feel, 1, 5); o.note = str(r.note, 2000); o.ex = {};
    Object.keys(EX).forEach(k => { const e = r.ex && r.ex[k]; if (!e || typeof e !== 'object') return; const c = { d: e.d === true, w: num(e.w, 0.1, 300), b: BANDS.includes(e.b) ? e.b : null }; if (c.d || c.w || c.b) o.ex[k] = c; });
  } else {
    o.section = ['CO', 'EL', 'CE'].includes(r.section) ? r.section : 'CO';
    o.cause = ERROR_CAUSES.includes(r.cause) ? r.cause : ERROR_CAUSES[0]; o.rule = str(r.rule, 2000);
  }
  return o;
}
function cleanItems(map) {
  const out = {};
  if (map && typeof map === 'object') Object.keys(map).forEach(k => { const c = cleanItem(k, map[k]); if (c) out[k] = c; });
  return out;
}
/* Merge por elemento: gana el «updated» más reciente; los borrados viajan como tombstones */
function merge(a, b) {
  const out = Object.assign({}, a);
  Object.keys(b).forEach(k => { if (!out[k] || b[k].updated > out[k].updated) out[k] = b[k]; });
  return out;
}
function put(id, data) {
  const prev = items[id];
  const it = cleanItem(id, Object.assign({}, data, { updated: Math.max(Date.now(), prev ? prev.updated + 1 : 0) }));
  if (!it) return;
  items[id] = it;
  store.set(me + '.items', items);
  queueSync();
}
const removeItem = id => put(id, { deleted: true });

/* ───────── consultas ───────── */
const itemsOf = who => who === me ? items : partner.items;
const list = (who, kind) => Object.values(itemsOf(who)).filter(i => !i.deleted && i.id.startsWith(kind + ':')).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.updated - a.updated);
function state(who, s) {
  const it = itemsOf(who)['st:' + s.id];
  const ok = it && !it.deleted;
  return { status: ok ? it.status : 'pending', date: ok && it.date || s.date, moved: !!(ok && it.date && it.date !== s.date) };
}
function setState(s, patch) {
  const cur = state(me, s);
  put('st:' + s.id, Object.assign({ status: cur.status, date: cur.moved ? cur.date : null }, patch));
}
const resultOf = (who, s) => { const r = itemsOf(who)[s.plan + ':' + s.id]; return r && !r.deleted ? r : null; };
const onDate = (who, d) => SESSIONS.filter(s => state(who, s).date === d);
const counts = s => !s.optional && s.id !== 'tcf-examen';
const order = (who) => (a, b) => state(who, a).date < state(who, b).date ? -1 : state(who, a).date > state(who, b).date ? 1 : 0;

const TOL = 5; // margen ± s/km cuando el PDF da un solo ritmo
function compare(s, r) {
  if (!s || !s.target || !r) return null;
  const pace = s.scope === 'series' ? r.series : (r.dist && r.secs ? r.secs / r.dist : null);
  if (!pace) return null;
  const single = s.target[0] === s.target[1];
  const lo = s.target[0] - (single ? TOL : 0), hi = s.target[1] + (single ? TOL : 0), p = Math.round(pace);
  if (p < lo) return { k: 'fast', p, text: `Más rápido que el objetivo (${lo - p} s/km)` };
  if (p > hi) return { k: 'slow', p, text: `Más lento que el objetivo (${p - hi} s/km)` };
  return { k: 'in', p, text: 'Dentro del objetivo' };
}
const level = p => p == null ? '' : p < 200 ? 'A1' : p < 300 ? 'A2' : p < 400 ? 'B1' : p < 500 ? 'B2' : p < 600 ? 'C1' : 'C2';
function runText(r) {
  const s = byId[r.session], b = [];
  if (r.dist) b.push(fNum(r.dist) + ' km');
  if (r.secs) b.push(fTime(r.secs));
  if (r.dist && r.secs) b.push(fPace(r.secs / r.dist) + ' /km');
  if (r.series) b.push('series a ' + fPace(r.series) + ' /km');
  if (r.pulse) b.push(r.pulse + ' ppm');
  if (r.feel) b.push('sensaciones ' + r.feel + '/5');
  const c = compare(s, r);
  return b.join(', ') + (c ? `. ${c.text}` : '');
}
const tcfText = r => ['CO', 'EL', 'CE'].filter(k => r[k] != null).map(k => r.unit === 'pts' ? `${k} ${r[k]} (${level(r[k])})` : `${k} ${r[k]}/${r[k + 'n']}`).join(', ');
function strText(r) {
  const s = byId[r.session], all = exOf(s), b = [`${all.filter(e => r.ex[e[0]] && r.ex[e[0]].d).length} de ${all.length} ejercicios`];
  if (r.ex.final && r.ex.final.d) b.push('final opcional hecho');
  if (r.feel) b.push('sensaciones ' + r.feel + '/5');
  return b.join(', ');
}
const resText = r => r.id.startsWith('run') ? runText(r) : r.id.startsWith('str') ? strText(r) : tcfText(r);
/* Último peso o goma de un ejercicio, sin contar la sesión que se está editando */
function lastLoad(key, notId, before) {
  for (const r of list(me, 'str')) { const e = r.ex[key]; if (r.id !== notId && r.date <= before && e && (e.w || e.b)) return { w: e.w, b: e.b, date: r.date }; }
  return null;
}

/* ───────── piezas de interfaz ───────── */
let tab = 'hoy', week = null, viewWho = null, lastDay = today();
const SVG = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const TABS = [
  ['hoy', 'Hoy', '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'],
  ['semanas', 'Semanas', '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'],
  ['registrar', 'Registrar', '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>'],
  ['progreso', 'Progreso', '<path d="M4 19V5M4 19h16M8 14l4-4 3 2 5-6"/>'],
  ['menu', 'Menú', '<path d="M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 3v18M17 21V3c-3 1-4.500 4-4.500 8H17"/>'],
  ['viajacobi', 'ViaJacobi', '<path d="M12 20 4.5 12.5a8 8 0 0 1 15 0zM12 20V6M12 20 8 7M12 20l4-13M9 20h6"/>']
];
/* Con el cuaderno: Semana y Mi año reúnen sus pantallas, y Registrar sube a la barra de arriba */
const TABS_CUA = TABS.map(t => t[0] === 'semanas' ? ['semanas', 'Semana', t[2]] : t[0] === 'registrar' ? ['ano', 'Mi año', '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>'] : t);
let toastT;
function toast(t) { const el = $('#toast'); el.innerHTML = `<span>${esc(t)}</span>`; clearTimeout(toastT); toastT = setTimeout(() => { el.innerHTML = ''; }, 2600); }
const openSheet = (title, html) => {
  const el = $('#sheet'); $('#toast').innerHTML = '';
  el.innerHTML = `<div class="panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="panel-top"><h2>${esc(title)}</h2><button class="round" data-act="close" aria-label="Cerrar">×</button></div>${html}</div>`;
  el.hidden = false; document.body.style.overflow = 'hidden'; $('.panel', el).scrollTop = 0;
};
const closeSheet = () => { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; document.body.style.overflow = ''; form = null; };
const ST_MARK = { done: '✓', skipped: '–', pending: '' };
const stName = (s, st) => st.status === 'done' ? 'Hecha' : st.status === 'skipped' ? 'Saltada' : s.optional ? 'Opcional' : st.date < today() ? 'Sin marcar' : 'Pendiente';
const whoSeg = cur => `<div class="seg">${[me, other].map(w => `<button data-act="who" data-w="${w}" aria-pressed="${w === cur}">${PEOPLE[w]}</button>`).join('')}</div>`;
const partnerHint = () => partner.when ? `<p class="small soft">Datos de ${PEOPLE[other]} leídos el ${fShort(iso(new Date(partner.when)))} a las ${pad(new Date(partner.when).getHours())}:${pad(new Date(partner.when).getMinutes())}. Solo lectura.</p>`
  : `<div class="note">Todavía no hay datos de ${PEOPLE[other]}. En Ajustes, pega el enlace que te da su app.</div>`;
const subOf = s => s.plan === 'str' ? `Fuerza, ${ROUTINES[s.routine].sub.toLowerCase()}, ${s.min} min` : s.plan === 'tcf' ? (s.min ? `TCF, ${s.focus}, ${s.min} min` : 'TCF') : s.optional ? 'Monte, piscina o descanso' : s.pace;

function sessionRow(s, who, extra) {
  const st = state(who, s), r = resultOf(who, s);
  return `<button class="item ${s.plan}" data-act="open" data-id="${s.id}" data-w="${who}">
    <span class="st ${st.status} ${s.optional ? 'opt' : ''}" aria-hidden="true">${ST_MARK[st.status]}</span>
    <span class="txt"><b>${esc(s.title)}</b><span class="sub">${esc(subOf(s))}${extra ? `. ${esc(extra)}` : ''}</span>
    <span class="sub" style="display:block">${stName(s, st)}${st.moved ? `, movida desde el ${fShort(s.date)}` : ''}${r ? `. ${esc(resText(r))}` : ''}</span></span></button>`;
}

function sessionCard(s) {
  const st = state(me, s), r = resultOf(me, s), isT = s.plan === 'tcf';
  const ost = state(other, s), or = resultOf(other, s);
  let body = '';
  if (isT) {
    body += `<p>${md(s.task)}</p>`;
    const keys = []; s.task.replace(/\[\[(\w+)\|/g, (m, k) => { if (!keys.includes(k)) keys.push(k); });
    const names = { sim: 'Abrir el simulador TV5Monde', tcf: 'Abrir TV5Monde TCF', liv: 'Abrir los livrets PDF / MP3' };
    body += keys.map((k, i) => `<a class="btn" ${i ? '' : 'style="border-color:var(--c);color:var(--c)"'} href="${LINKS[k]}" target="_blank" rel="noopener">${names[k]}</a>`).join('');
    if (TCF_NOTEBOOK.includes(s.id)) body += `<button class="btn" data-act="notebook">Abrir mi cuaderno de errores</button>`;
    if (s.event) body += rulesHtml(true);
  } else if (s.plan === 'str') {
    const q = ROUTINES[s.routine], li = e => `<li><b>${esc(e[1])}</b><br><span class="soft">${esc(e[3])}</span>${Dibujos.svg(e[0], esc(e[1]))}</li>`;
    body += `<ol class="steps">${q.main.map(li).join('')}</ol>${q.core.length ? `<p class="lab">Para terminar, core</p><ol class="steps">${q.core.map(li).join('')}</ol>` : ''}${q.finisher ? `<p class="soft"><b>${esc(q.finisher[1])}:</b> ${esc(q.finisher[3])} de ${esc(q.finisher[4])}</p>${Dibujos.svg(q.finisher[0], esc(q.finisher[1]))}` : ''}`;
    if (s.moveNote) body += `<div class="note">${esc(s.moveNote)}</div>`;
  } else {
    if (s.pace) body += `<div class="pace num">${esc(s.pace)}</div><div class="small soft">${!s.target ? 'Por esfuerzo, sin ritmo objetivo' : s.scope === 'series' ? 'Ritmo de las series, no del total' : s.pace.includes('→') ? 'Ritmo de inicio y ritmo final' : 'Ritmo medio de la sesión'}</div>`;
    body += `<ol class="steps">${s.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    if (s.note) body += `<p>${esc(s.note)}</p>`;
    if (s.moveNote) body += `<div class="note">${esc(s.moveNote)}</div>`;
    body += `<details><summary>Pulso y recuperación</summary>${RUN_NOTES.map(n => `<p class="small"><b>${esc(n[0])}.</b> ${esc(n[1])}</p>`).join('')}</details>`;
  }
  if (st.moved) body += `<div class="note">Movida desde el ${fLong(s.date)}.</div>`;
  if (r) body += `<div class="note ok"><b>Tu resultado:</b> ${esc(resText(r))}${r.note ? `<br>${esc(r.note)}` : ''}</div>`;
  const isS = s.plan === 'str', reg = `<button class="btn ${isS && st.status !== 'done' ? 'main' : ''}" data-act="register" data-id="${s.id}">${isS ? (st.status === 'done' ? 'Ver o editar la sesión' : r ? 'Seguir la sesión' : 'Empezar la sesión') : r ? 'Editar resultado' : 'Registrar resultado'}</button>`;
  body += `<div style="height:12px"></div>`;
  if (st.status === 'done') body += `<button class="btn done" data-act="st" data-id="${s.id}" data-v="pending">✓ Hecha (toca para desmarcar)</button><div class="row">${reg}</div>`;
  else {
    const mk = `<button class="btn ${isS ? '' : 'main'}" data-act="st" data-id="${s.id}" data-v="done">Marcar como hecha</button>`;
    body += isS ? `${reg}<div class="row">${mk}</div>` : `${mk}<div class="row">${reg}</div>`;
    if (!s.event) body += `<div class="row"><button class="btn" data-act="move" data-id="${s.id}">Mover de día</button>${s.optional ? '' : st.status === 'skipped' ? `<button class="btn" data-act="st" data-id="${s.id}" data-v="pending">Quitar «saltada»</button>` : `<button class="btn" data-act="st" data-id="${s.id}" data-v="skipped">Saltar</button>`}</div>`;
  }
  if (isT) body += `<div class="row"><button class="btn" data-act="newerr" data-id="${s.id}">Apuntar un error</button></div>`;
  if (partner.when) body += `<div class="mates"><b>${PEOPLE[other]}:</b> ${stName(s, ost).toLowerCase()}${ost.moved ? `, la tiene el ${fShort(ost.date)}` : ''}${or ? `. ${esc(resText(or))}` : ''}</div>`;
  return `<article class="card sess ${s.plan}"><div class="head"><div class="kind"><span>${PLAN_NAME[s.plan]}${s.optional ? ' (opcional)' : ''}</span><span>${cap(fShort(st.date))}</span></div><h3>${esc(s.title)}</h3>${s.min ? `<div>${esc(isT ? s.focus : ROUTINES[s.routine].sub)}, ${s.min} min</div>` : ''}</div><div class="in">${body}</div></article>`;
}
const rulesHtml = open => `<details ${open ? 'open' : ''}><summary>Reglas de oro para el día del examen</summary>${GOLDEN_RULES.map(r => `<p><b>${esc(r[0])}:</b> ${md(r[1])}</p>`).join('')}</details>`;

/* ───────── HOY ───────── */
const BADGE = {
  tcf: '<svg viewBox="0 0 44 44"><defs><clipPath id="fr"><circle cx="22" cy="22" r="17"/></clipPath></defs><circle cx="22" cy="22" r="22" fill="#fff"/><circle cx="22" cy="22" r="20" fill="#2F55D4"/><g clip-path="url(#fr)"><path fill="#1F3FA8" d="M0 0h16.4v44H0z"/><path fill="#fff" d="M16.4 0h11.2v44H16.4z"/><path fill="#E0322F" d="M27.6 0H44v44H27.6z"/></g><circle cx="22" cy="22" r="18" fill="none" stroke="#fff" stroke-width="2"/></svg>',
  run: '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill="#fff"/><circle cx="22" cy="22" r="20" fill="#C8442B"/><g transform="translate(3.6 3.2) scale(.0725)" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="42"><path d="M288 196 238 306M238 306l84 28-18 90M238 306l-42 78-92-6"/><path stroke-width="34" d="M282 206l-78-12-44 62M284 208l50 54 64-30"/><circle cx="326" cy="122" r="44" fill="#fff" stroke="none"/></g></svg>'
};
function lane(cls, name, date) {
  const total = diff(PLAN_START, RACE_DATE), t = today(), left = diff(t, date);
  const end = diff(PLAN_START, date) / total * 100, pos = Math.max(0, Math.min(end, diff(PLAN_START, t) / total * 100));
  const txt = left > 1 ? `${left} días` : left === 1 ? 'Mañana' : left === 0 ? 'Es hoy' : 'Completado';
  const clamp = `clamp(20px, ${pos.toFixed(2)}%, calc(100% - 20px))`;
  return `<div class="lane ${cls}"><div class="lane-top"><span><strong>${name}</strong> <span class="soft">${fShort(date)}</span></span><b class="num">${txt}</b></div>
    <div class="bar" aria-hidden="true"><div class="way" style="width:${end.toFixed(2)}%"></div><div class="gone" style="width:${clamp}"></div><div class="flag" style="left:calc(${end.toFixed(2)}% - 10px)"></div><div class="me" style="left:${clamp}">${BADGE[cls]}</div></div></div>`;
}
const overdue = () => SESSIONS.filter(s => counts(s) && state(me, s).status === 'pending' && state(me, s).date < today()).sort(order(me));
const dueToday = () => onDate(me, today()).filter(s => !s.optional && state(me, s).status === 'pending');
function viewHoy() {
  const t = today(), day = onDate(me, t), due = dueToday(), late = overdue();
  let h = `<h1>${cap(fLong(t))}</h1><section class="track" aria-label="Cuenta atrás">${lane('tcf', 'Examen TCF', EXAM_DATE)}${lane('run', 'Carrera 10K', RACE_DATE)}</section>`;
  if (due.length) h += `<div class="banner">Hoy te falta:${due.map(s => `<br>${PLAN_NAME[s.plan]}: ${esc(s.title)}`).join('')}</div>`;
  else if (day.some(s => !s.optional)) h += `<div class="banner ok">${day.some(s => !s.optional && state(me, s).status === 'done') ? 'Todo listo por hoy.' : 'Hoy no te queda nada pendiente.'}</div>`;
  if (t === addDays(EXAM_DATE, -1) || (t > addDays(EXAM_DATE, -7) && t < EXAM_DATE)) h += `<div class="card">${rulesHtml(false).replace('<details ', '<details style="margin:0" ')}</div>`;
  h += day.map(sessionCard).join('');
  if (!day.length || day.every(s => s.optional)) {
    if (!day.length) h += `<div class="card"><h3>Hoy no toca nada</h3><p class="soft" style="margin:6px 0 0">${t > RACE_DATE ? 'Los planes han terminado.' : 'Descansa. Lo próximo de cada plan:'}</p>${nextHtml()}</div>`;
    else h += `<div class="card"><h3>Lo próximo</h3>${nextHtml()}</div>`;
  } else {
    const plans = PLAN_IDS.filter(p => !day.some(s => s.plan === p)), n = nextHtml(plans);
    if (plans.length && n) h += `<div class="card"><h3>Lo próximo</h3>${n}</div>`;
  }
  h += Menu.todayHtml();
  if (late.length) h += `<h2>Sin marcar de días anteriores</h2><div class="card">${late.map(s => sessionRow(s, me, cap(fShort(state(me, s).date)))).join('')}</div>`;
  return h + ViaJacobi.today14();
}
function nextHtml(plans = PLAN_IDS) {
  return plans.map(p => SESSIONS.filter(s => s.plan === p && !s.optional && state(me, s).date > today() && state(me, s).status === 'pending').sort(order(me))[0])
    .filter(Boolean).sort(order(me)).map(s => sessionRow(s, me, `${cap(fLong(state(me, s).date))} (${inDays(state(me, s).date)})`)).join('');
}

/* ───────── SEMANAS ───────── */
function viewSemanas() {
  const first = RUN_WEEKS[0].from, last = RUN_WEEKS[RUN_WEEKS.length - 1].from;
  if (!week) week = monday(today());
  if (week < first) week = first; if (week > last) week = last;
  const who = viewWho || me, tw = TCF_WEEKS.find(w => w.from === week), rw = RUN_WEEKS.find(w => w.from === week), end = addDays(week, 6);
  const a = parse(week), b = parse(end);
  let h = `<div class="weeknav"><button class="round" data-act="week" data-n="-7" aria-label="Semana anterior" ${week === first ? 'disabled' : ''}>‹</button><div><h1>${a.getDate()} ${MESES[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MESES[b.getMonth()].slice(0, 3)}</h1>${week !== monday(today()) && today() >= first && today() <= RACE_DATE ? '<button data-act="thisweek" style="border:0;background:none;min-height:44px;color:var(--tcf);font-weight:600">Ir a esta semana</button>' : '<span class="small soft">' + (week === monday(today()) ? 'Esta semana' : '') + '</span>'}</div><button class="round" data-act="week" data-n="7" aria-label="Semana siguiente" ${week === last ? 'disabled' : ''}>›</button></div>`;
  h += whoSeg(who); if (who !== me) h += partnerHint();
  if (tw) h += `<div class="phase tcf"><b>TCF, ${tw.label}.</b> ${tw.phase}</div>`;
  if (rw) h += `<div class="phase run"><b>Carrera, ${rw.label}.</b> ${rw.phase}</div>`;
  h += '<div class="card" style="padding:4px 0">';
  for (let i = 0; i < 7; i++) {
    const d = addDays(week, i), dt = parse(d), ss = onDate(who, d);
    const ex = list(who, 'run').filter(r => r.date === d && !r.session);
    h += `<div class="day ${d === today() ? 'today' : ''}"><div class="d">${DIA3[dt.getDay()]}<b class="num">${dt.getDate()}</b></div><div class="list">${ss.map(s => sessionRow(s, who)).join('')}${ex.map(r => `<div class="item run"><span class="st done" aria-hidden="true">✓</span><span class="txt"><b>${esc(r.type)} (extra)</b><span class="sub">${esc(runText(r))}</span></span></div>`).join('')}${ss.length + ex.length ? '' : '<div class="empty">Nada previsto</div>'}</div></div>`;
  }
  return h + '</div>';
}

/* ───────── REGISTRAR ───────── */
let allOf = {};
function viewRegistrar() {
  const sec = (key, title, rows, empty) => {
    const n = allOf[key] ? rows.length : 5;
    return `<h2>${title}</h2><div class="card">${rows.length ? rows.slice(0, n).join('') : `<p class="soft" style="margin:0">${empty}</p>`}${rows.length > n ? `<button class="btn" data-act="all" data-k="${key}">Ver los ${rows.length}</button>` : ''}</div>`;
  };
  const row = (i, cls, t, sub) => `<button class="item ${cls}" data-act="edit" data-id="${i.id}"><span class="txt"><b>${esc(t)}</b><span class="sub">${esc(sub)}</span></span><span class="soft" aria-hidden="true">Editar</span></button>`;
  return `<h1>Registrar</h1><p class="soft">Lo que apuntas aquí es tuyo, ${PEOPLE[me]}. Lo de ${PEOPLE[other]} está en Progreso.</p>
    <button class="btn main tcf" data-act="newtcf">Puntuación TCF</button><button class="btn main tcf" data-act="newerr">Error TCF</button><button class="btn main run" data-act="newrun">Carrera u otra actividad</button><button class="btn main str" data-act="newstr">Sesión de fuerza</button><button class="btn main men" data-act="m-body">Peso y medidas</button>`
    + sec('run', 'Mis carreras', list(me, 'run').map(r => row(r, 'run', `${cap(fShort(r.date))}: ${r.session ? byId[r.session].title : r.type}`, runText(r) || r.type)), 'Aún no hay ninguna. Regístrala desde la sesión de hoy o con el botón de arriba.')
    + sec('str', 'Mi fuerza', list(me, 'str').map(r => row(r, 'str', `${cap(fShort(r.date))}: ${byId[r.session].title}`, strText(r))), 'Abre la sesión del día y marca cada ejercicio según lo haces.')
    + sec('tcf', 'Mis puntuaciones TCF', list(me, 'tcf').map(r => row(r, 'tcf', `${cap(fShort(r.date))}: ${r.session && byId[r.session].id !== 'tcf-examen' && r.type === 'Serie de práctica' ? byId[r.session].title : r.type}`, tcfText(r) + (r.note ? `. ${r.note}` : ''))), 'La primera será el diagnóstico del lunes 4 de enero.')
    + sec('err', 'Mi cuaderno de errores', list(me, 'err').map(r => row(r, 'tcf', `${r.section}, ${fShort(r.date)}: ${r.cause}`, r.rule)), 'Cuando falles una pregunta, apunta la causa y la regla para no repetirla.');
}

/* ───────── formularios ───────── */
let form = null;
const pick = (name, opts, val) => `<div class="pick" data-pick="${name}">${opts.map(o => `<button type="button" data-act="pick" data-v="${esc(o)}" aria-pressed="${String(o) === String(val)}">${esc(o)}</button>`).join('')}</div>`;
const inp = (id, v, attrs) => `<input id="${id}" value="${esc(v == null ? '' : v)}" autocomplete="off" ${attrs}>`;
const N = 'type="text" inputmode="numeric" pattern="[0-9]*"';
const defDate = s => { if (!s) return today(); const d = state(me, s).date; return d < today() ? d : today(); };

function formRun(s, r, id) {
  const sun = s && s.optional, types = sun ? SUNDAY_TYPES : EXTRA_TYPES;
  form = { kind: 'run', id: id || (s ? 'run:' + s.id : 'run:x' + uid()), s, type: r ? r.type : types[0], feel: r ? r.feel : null };
  const T = r && r.secs, v = (x) => T ? x : '';
  openSheet(r ? 'Editar resultado' : 'Registrar carrera', `
    ${s ? `<p><b>${esc(s.title)}</b>${s.pace ? `, objetivo ${esc(s.pace)}` : ''}</p>` : ''}
    ${!s || sun ? `<div class="f"><span class="lab">Actividad</span>${pick('type', types, form.type)}</div>` : ''}
    <div class="f"><label for="f-date">Fecha</label>${inp('f-date', r ? r.date : defDate(s), 'type="date"')}</div>
    <div class="f"><label for="f-dist">Distancia total (km)</label>${inp('f-dist', r && r.dist ? fNum(r.dist) : '', 'type="text" inputmode="decimal" placeholder="7,5"')}</div>
    <div class="f"><span class="lab">Tiempo total</span><div class="row">
      <div class="unit">${inp('f-h', v(Math.floor(T / 3600)), N + ' placeholder="0" aria-label="Horas"')}<span>h</span></div>
      <div class="unit">${inp('f-m', v(Math.floor(T % 3600 / 60)), N + ' placeholder="45" aria-label="Minutos"')}<span>min</span></div>
      <div class="unit">${inp('f-s', v(T % 60), N + ' placeholder="00" aria-label="Segundos"')}<span>s</span></div></div></div>
    ${s && s.scope === 'series' ? `<div class="f"><span class="lab">${s.target ? 'Ritmo medio de las series o bloques' : 'Ritmo medio de las cuestas (opcional)'}</span><div class="row"><div class="unit">${inp('f-pm', r && r.series ? Math.floor(r.series / 60) : '', N + ' placeholder="5" aria-label="Minutos por kilómetro"')}<span>min</span></div><div class="unit">${inp('f-ps', r && r.series ? pad(r.series % 60) : '', N + ' placeholder="10" aria-label="Segundos por kilómetro"')}<span>s /km</span></div></div></div>` : ''}
    <div class="calc" id="calc"></div>
    <div class="f"><label for="f-pulse">Pulso medio (opcional)</label>${inp('f-pulse', r && r.pulse, N + ' placeholder="ppm"')}</div>
    <div class="f"><span class="lab">Sensaciones (1 = muy mal, 5 = muy bien)</span>${pick('feel', [1, 2, 3, 4, 5], form.feel)}</div>
    <div class="f"><label for="f-note">Nota (solo la ves tú)</label><textarea id="f-note">${esc(r ? r.note : '')}</textarea></div>
    ${formEnd(r)}`);
  calc();
}
const formEnd = r => `<p class="err" id="f-err" role="alert"></p><button class="btn main" data-act="save">Guardar</button>${r ? '<button class="btn danger" data-act="askdel">Borrar</button>' : ''}`;
const val = id => { const e = $('#' + id); return e ? e.value.trim() : ''; };
const int = id => { const v = val(id); return v === '' ? null : /^\d+$/.test(v) ? +v : NaN; };
function readRun() {
  const dv = val('f-dist').replace(',', '.'), h = int('f-h'), m = int('f-m'), s = int('f-s'), pm = int('f-pm'), ps = int('f-ps');
  const o = { date: val('f-date'), session: form.s ? form.s.id : null, type: form.type, feel: form.feel, note: val('f-note'), pulse: int('f-pulse') };
  o.dist = dv === '' ? null : /^\d*\.?\d+$/.test(dv) ? +dv : NaN;
  o.secs = h == null && m == null && s == null ? null : (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
  if ([h, m, s].some(x => x !== x) || s > 59 || (h && m > 59)) o.secs = NaN;
  o.series = pm == null && ps == null ? null : (pm || 0) * 60 + (ps || 0);
  if (pm !== pm || ps !== ps || ps > 59) o.series = NaN;
  return o;
}
function calc() {
  const el = $('#calc'); if (!el) return;
  if (form.kind === 'tcf') return;
  const o = readRun(), c = compare(form.s, o);
  el.innerHTML = (o.dist > 0 && o.secs > 0 ? `<b class="num" style="font-size:20px">${fPace(o.secs / o.dist)} /km</b> de media total` : '<span class="soft">El ritmo medio sale solo con la distancia y el tiempo.</span>')
    + (c ? `<br><b style="color:${c.k === 'in' ? 'var(--ok)' : 'var(--warn)'}">${c.k === 'in' ? '✓' : c.k === 'fast' ? '▲' : '▼'} ${c.text}</b>${form.s.scope === 'series' ? ' (series)' : ''}` : '');
}
function formTcf(s, r, id) {
  const type = r ? r.type : s ? TCF_TEST_TYPES[TCF_TEST_OF[s.id] != null ? TCF_TEST_OF[s.id] : 4] : TCF_TEST_TYPES[3];
  form = { kind: 'tcf', id: id || (s ? 'tcf:' + s.id : 'tcf:x' + uid()), s, r, unit: r ? r.unit : (cfg.unit || 'pts') };
  openSheet(r ? 'Editar puntuación' : 'Puntuación TCF', `
    ${s ? `<p><b>${esc(s.title)}</b></p>` : ''}
    <div class="f"><label for="f-type">Tipo de prueba</label><select id="f-type">${TCF_TEST_TYPES.map(t => `<option ${t === type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
    <div class="f"><label for="f-date">Fecha</label>${inp('f-date', r ? r.date : defDate(s), 'type="date"')}</div>
    <div class="seg"><button data-act="unit" data-v="pts" aria-pressed="${form.unit === 'pts'}">Puntos TCF</button><button data-act="unit" data-v="hits" aria-pressed="${form.unit === 'hits'}">Aciertos</button></div>
    <div class="f" id="scores"></div>
    <div class="f"><label for="f-note">Nivel / Notas (solo las ves tú)</label><textarea id="f-note">${esc(r ? r.note : '')}</textarea></div>${formEnd(r)}`);
  scores();
}
function scores() {
  const r = form.r && form.r.unit === form.unit ? form.r : {}, tot = cfg.totals || {};
  $('#scores').innerHTML = `<p class="small soft">${form.unit === 'pts' ? 'De 100 a 699. Deja en blanco la prueba que no hayas hecho.' : 'Aciertos y número de preguntas. Irán al gráfico en %, no al de B2/C1.'}</p>` + ['CO', 'EL', 'CE'].map(k => `<div class="trio ${form.unit}"><b>${k}</b>${inp('f-' + k, r[k], N + ` aria-label="${k}"`)}${form.unit === 'hits' ? `<span>de</span>${inp('f-' + k + 'n', r[k + 'n'] || tot[k], N + ` aria-label="Preguntas de ${k}"`)}` : ''}</div>`).join('');
}
function formErr(s, r, id) {
  form = { kind: 'err', id: id || 'err:' + uid(), s, section: r ? r.section : s && /^(CO|EL|CE)/.test(s.focus) ? s.focus.slice(0, 2) : 'CO', cause: r ? r.cause : null, session: r ? r.session : s ? s.id : null };
  openSheet(r ? 'Editar error' : 'Error TCF', `
    <div class="f"><span class="lab">Sección</span>${pick('section', ['CO', 'EL', 'CE'], form.section)}</div>
    <div class="f"><label for="f-date">Fecha</label>${inp('f-date', r ? r.date : defDate(s), 'type="date"')}</div>
    <div class="f"><span class="lab">Causa</span>${pick('cause', ERROR_CAUSES, form.cause)}</div>
    <div class="f"><label for="f-rule">Regla, expresión o aprendizaje para no repetirlo</label><textarea id="f-rule">${esc(r ? r.rule : '')}</textarea></div>${formEnd(r)}`);
}
/* Fuerza: cada marca se guarda al momento, por si el móvil cierra la app a mitad de sesión */
function formStr(s, r) {
  form = { kind: 'str', id: 'str:' + s.id, s, feel: r ? r.feel : null, done: {} };
  const q = ROUTINES[s.routine], date = r ? r.date : defDate(s);
  const row = e => {
    const c = r && r.ex[e[0]] || {}, last = lastLoad(e[0], form.id, date); form.done[e[0]] = !!c.d;
    const load = e[5] === 'kg' ? `<div class="unit load">${inp('w-' + e[0], c.w ? fNum(c.w) : '', `type="text" inputmode="decimal" aria-label="Peso en ${esc(e[1])}"`)}<span>kg</span></div>`
      : e[5] === 'goma' ? `<select id="b-${e[0]}" class="load" aria-label="Goma en ${esc(e[1])}"><option value="">Goma</option>${BANDS.map(b => `<option ${b === (c.b || (c.d ? '' : last && last.b || e[6])) ? 'selected' : ''}>${b}</option>`).join('')}</select>` : '';
    return `<div class="ex"><button class="tick" data-act="tick" data-k="${e[0]}" aria-pressed="${!!c.d}" aria-label="${esc(e[1])} hecho">✓</button><div class="txt"><b>${esc(e[1])}</b><div class="num">${esc(e[3])}</div>${e[4] ? `<div class="small soft">${esc(e[4])}</div>` : ''}<div class="small soft"><i lang="en">${esc(e[2])}</i>${last ? `. Última vez: ${last.w ? kg(last.w) : 'goma ' + last.b.toLowerCase()}` : ''}</div></div>${load}${Dibujos.svg(e[0], esc(e[1]))}</div>`;
  };
  openSheet(s.title, `${s.moveNote ? `<div class="note">${esc(s.moveNote)}</div>` : ''}<p class="soft small" id="str-n"></p>
    <div class="card f">${q.main.map(row).join('')}</div>${q.core.length ? `<p class="lab">Para terminar, core</p><div class="card f">${q.core.map(row).join('')}</div>` : ''}${q.finisher ? `<div class="card f">${row(q.finisher)}</div>` : ''}
    <details style="margin:0 0 12px"><summary>Qué goma usar</summary>${BAND_GUIDE.map(g => `<p class="small"><b>${g[0]}</b> (${g[1]}): ${g[2]}</p>`).join('')}</details>
    <div class="f"><label for="f-date">Fecha</label>${inp('f-date', date, 'type="date"')}</div>
    <div class="f"><span class="lab">Sensaciones (1 = muy mal, 5 = muy bien)</span>${pick('feel', [1, 2, 3, 4, 5], form.feel)}</div>
    <div class="f"><label for="f-note">Nota (solo la ves tú)</label><textarea id="f-note">${esc(r ? r.note : '')}</textarea></div>
    <p class="err" id="f-err" role="alert"></p><button class="btn main str" data-act="finish">Terminar y marcar como hecha</button>${r ? '<button class="btn danger" data-act="askdel">Borrar</button>' : ''}`);
  strCount();
}
function strCount() { const a = exOf(form.s); $('#str-n').textContent = `${a.filter(e => form.done[e[0]]).length} de ${a.length} hechos. Se guarda solo.`; }
function saveStr() {
  const bad = t => { $('#f-err').textContent = t; return false; }, date = val('f-date'), ex = {};
  if (!isDate(date) || date > today()) return bad('Elige una fecha que no sea futura.');
  for (const k of Object.keys(form.done)) {
    const w = val('w-' + k).replace(',', '.'), d = form.done[k];
    if (w && !(/^\d*\.?\d+$/.test(w) && +w > 0 && +w <= 300)) return bad(`${EX[k][1]}: el peso debe ser un número en kg, por ejemplo 7,5.`);
    ex[k] = { d, w: w ? +w : null, b: d ? val('b-' + k) || null : null };
  }
  bad('');
  put(form.id, { date, session: form.s.id, feel: form.feel, note: val('f-note'), ex });
  return true;
}
function saveForm() {
  const bad = t => { $('#f-err').textContent = t; };
  const date = val('f-date');
  if (!isDate(date)) return bad('Elige una fecha.');
  if (date > today()) return bad('La fecha no puede ser futura.');
  let o;
  if (form.kind === 'run') {
    o = readRun();
    if (o.dist !== null && !(o.dist > 0 && o.dist <= 200)) return bad('La distancia debe ser un número en km, por ejemplo 7,5.');
    if (o.secs !== null && !(o.secs > 0 && o.secs <= 86400)) return bad('Revisa el tiempo: los minutos (si hay horas) y los segundos van de 0 a 59.');
    if (o.series !== null && !(o.series >= 120 && o.series <= 900)) return bad('Revisa el ritmo de las series: minutos y segundos por km, por ejemplo 5 y 10.');
    if (o.pulse !== null && !(o.pulse >= 30 && o.pulse <= 250)) return bad('El pulso debe estar entre 30 y 250.');
    if (o.dist === null && o.secs === null && o.type !== 'Descanso') return bad('Pon al menos la distancia o el tiempo.');
  } else if (form.kind === 'tcf') {
    o = { date, session: form.s ? form.s.id : null, type: val('f-type'), unit: form.unit, note: val('f-note') };
    let any = false; const tot = Object.assign({}, cfg.totals);
    for (const k of ['CO', 'EL', 'CE']) {
      const v = int('f-' + k); o[k] = v; if (v === null) continue;
      any = true;
      if (form.unit === 'pts') { if (!(v >= 100 && v <= 699)) return bad(`${k}: los puntos van de 100 a 699.`); }
      else { const n = int('f-' + k + 'n'); if (!(n > 0 && n <= 500)) return bad(`${k}: indica cuántas preguntas había.`); if (!(v <= n)) return bad(`${k}: no puede haber más aciertos que preguntas.`); o[k + 'n'] = n; tot[k] = n; }
    }
    if (!any) return bad('Rellena al menos una prueba.');
    cfg.unit = form.unit; cfg.totals = tot; saveCfg();
  } else {
    if (!form.cause) return bad('Elige la causa del error.');
    o = { date, session: form.session, section: form.section, cause: form.cause, rule: val('f-rule') };
    if (!o.rule) return bad('Escribe la regla o lo que has aprendido.');
  }
  put(form.id, o);
  if (form.kind !== 'err' && form.s && state(me, form.s).status !== 'done') setState(form.s, { status: 'done' });
  closeSheet(); render(); toast('Guardado');
}
const openResult = s => { ({ run: formRun, tcf: formTcf, str: formStr })[s.plan](s, resultOf(me, s)); };

function moveSheet(s) {
  const st = state(me, s), max = s.plan === 'tcf' ? addDays(EXAM_DATE, -1) : addDays(RACE_DATE, -1);
  form = { kind: 'move', s, max };
  const quick = [addDays(st.date, 1), addDays(st.date, 2), addDays(st.date, 3)].map(d => d < today() ? null : d).filter(d => d && d <= max);
  if (st.date < today() && !quick.includes(today()) && today() <= max) quick.unshift(today());
  openSheet('Mover de día', `<p><b>${esc(s.title)}</b>, ahora el ${fLong(st.date)}. Solo cambia en tu calendario.</p>
    ${quick.slice(0, 3).map(d => { const o = onDate(me, d).filter(x => x !== s && !x.optional); return `<button class="btn" data-act="moveto" data-d="${d}" style="flex-direction:column;gap:2px"><span>${cap(fLong(d))}</span><span class="small soft" style="font-weight:400">${o.length ? 'Ya tienes: ' + esc(o.map(x => x.title).join('; ')) : 'Día libre'}</span></button>`; }).join('')}
    <div class="f" style="margin-top:16px"><label for="f-date">Otro día</label>${inp('f-date', st.date, `type="date" min="${PLAN_START}" max="${max}"`)}</div><p class="err" id="f-err" role="alert"></p>
    <button class="btn main" data-act="moveto">Mover a ese día</button>${st.moved ? `<button class="btn" data-act="moveto" data-d="${s.date}">Devolver al ${fLong(s.date)}</button>` : ''}`);
}
function moveTo(d) {
  const s = form.s;
  if (!isDate(d) || d < PLAN_START || d > form.max) { $('#f-err').textContent = `Elige un día entre el ${fShort(PLAN_START)} y el ${fShort(form.max)}.`; return; }
  setState(s, { date: d === s.date ? null : d, status: 'pending' });
  closeSheet(); render(); toast(`Movida al ${fLong(d)}`);
}

/* ───────── PROGRESO ───────── */
const COL = { CO: '#2F55D4', EL: '#D9730D', CE: '#0E8F7E', tcf: '#2F55D4', run: '#C8442B', str: '#7A4BD0' };
let chartN = 0;
/* y crece hacia arriba; con invert, los valores pequeños (ritmo rápido) quedan arriba */
function lineChart({ series, from, to, yMin, yMax, ticks, fmt, invert, band, refs = [], goal, label }) {
  const W = 340, H = 210, L = 38, R = 30, T = 14, B = 24, id = 'c' + (++chartN);
  const X = d => L + Math.max(0, Math.min(1, diff(from, d) / diff(from, to))) * (W - L - R);
  const Y = v => { const k = (v - yMin) / (yMax - yMin); return T + (invert ? k : 1 - k) * (H - T - B); };
  let g = '';
  if (band) { const a = Y(band[0]), b = Y(band[1]); g += `<rect x="${L}" y="${Math.min(a, b)}" width="${W - L - R}" height="${Math.max(3, Math.abs(a - b))}" fill="#BFE5CF"/>`; }
  ticks.forEach(v => { g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E1E7F0"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`; });
  refs.forEach(r => { g += `<line x1="${L}" x2="${W - R}" y1="${Y(r[0])}" y2="${Y(r[0])}" stroke="#16213A" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${W - R + 5}" y="${Y(r[0]) + 4}" style="fill:#16213A;font-weight:700">${r[1]}</text>`; });
  const months = []; for (let d = from.slice(0, 8) + '01'; d <= to; d = addDays(d, 32).slice(0, 8) + '01') if (d >= monday(from)) months.push(d);
  months.filter((d, i) => i % Math.ceil(months.length / 5) === 0).forEach(d => { g += `<text x="${X(d)}" y="${H - 6}">1 ${MESES[parse(d).getMonth()].slice(0, 3)}</text>`; });
  if (goal) g += `<line x1="${X(goal)}" x2="${X(goal)}" y1="${T}" y2="${H - B}" stroke="#16213A" stroke-width="2"/>`;
  series.forEach(s => { if (s.pts.length > 1) g += `<polyline fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" points="${s.pts.map(p => `${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ')}"/>`; });
  series.forEach(s => s.pts.forEach(p => { g += `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="5" fill="${s.color}" stroke="#fff" stroke-width="2"/>`; }));
  /* zona táctil por fecha: al tocar sale todo lo de ese día */
  const days = [...new Set(series.reduce((a, s) => a.concat(s.pts.map(p => p.x)), []))].sort();
  days.forEach((d, i) => {
    const x = X(d), a = i ? (X(days[i - 1]) + x) / 2 : L - 10, b = i < days.length - 1 ? (X(days[i + 1]) + x) / 2 : W;
    const t = `${cap(fShort(d))}: ${series.reduce((r, s) => r.concat(s.pts.filter(p => p.x === d).map(p => `${s.name} ${p.t}`)), []).join(', ')}`;
    g += `<g data-act="tip" data-c="${id}" data-t="${esc(t)}"><rect x="${a.toFixed(1)}" y="${T}" width="${Math.max(4, b - a).toFixed(1)}" height="${H - T}" fill="transparent"/><title>${esc(t)}</title></g>`;
  });
  const rows = series.reduce((a, s) => a.concat(s.pts.map(p => [p.x, s.name, p.t])), []).sort((a, b) => a[0] < b[0] ? -1 : 1);
  return `${series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}</div>` : ''}
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${g}</svg><p class="tip" id="${id}"><span class="soft">Toca una fecha para ver el detalle.</span></p>
    <details style="margin-top:0"><summary>Ver en tabla</summary><table><tr><th>Fecha</th><th>Serie</th><th>Valor</th></tr>${rows.map(r => `<tr><td>${fShort(r[0])}</td><td>${r[1]}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></details>`;
}
function weeklyChart(who) {
  const cur = monday(today()), ws = RUN_WEEKS.filter(w => w.from <= cur);
  if (!ws.length) return '';
  const data = ws.map(w => { const f = p => { const ss = SESSIONS.filter(s => s.plan === p && counts(s) && monday(s.date) === w.from); return { n: ss.length, d: ss.filter(s => state(who, s).status === 'done').length }; }; return { w, tcf: f('tcf'), run: f('run'), str: f('str') }; });
  const W = 340, H = 180, L = 38, B = 24, T = 12, slot = (W - L) / RUN_WEEKS.length, bw = 7, id = 'c' + (++chartN);
  const Y = v => T + (1 - v / 100) * (H - T - B);
  let g = [0, 50, 100].map(v => `<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E1E7F0"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v} %</text>`).join('');
  data.forEach((r, i) => {
    const cx = L + slot * i + slot / 2, t = `${fShort(r.w.from)}: TCF ${r.tcf.n ? r.tcf.d + '/' + r.tcf.n : '–'}, carrera ${r.run.d}/${r.run.n}, fuerza ${r.str.n ? r.str.d + '/' + r.str.n : '–'}${r.w.from === cur ? ' (semana en curso)' : ''}`;
    g += `<g data-act="tip" data-c="${id}" data-t="${esc(t)}"><rect x="${cx - slot / 2}" y="${T}" width="${slot}" height="${H - T}" fill="transparent"/>`;
    PLAN_IDS.forEach((p, j) => { const q = r[p]; if (!q.n) return; const pc = q.d / q.n * 100, x = cx - bw * 1.5 - 2 + j * (bw + 2), h = Math.max(pc ? 4 : 2, Y(0) - Y(pc)), y = Y(0) - h; g += pc ? `<path d="M${x} ${Y(0)}v${-(h - 3)}q0-3 3-3h${bw - 6}q3 0 3 3v${h - 3}z" fill="${COL[p]}"/>` : `<rect x="${x}" y="${y}" width="${bw}" height="2" fill="${COL[p]}"/>`; });
    const d = parse(r.w.from); g += `<text x="${cx}" y="${H - 6}" text-anchor="middle">${d.getDate()}/${d.getMonth() + 1}</text><title>${esc(t)}</title></g>`;
  });
  return `<div class="legend"><span><i style="background:${COL.tcf}"></i>TCF</span><span><i style="background:${COL.run}"></i>Carrera</span><span><i style="background:${COL.str}"></i>Fuerza</span></div><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Porcentaje de sesiones cumplidas por semana">${g}</svg><p class="tip" id="${id}"><span class="soft">Toca una semana para ver el detalle.</span></p>
    <details style="margin-top:0"><summary>Ver en tabla</summary><table><tr><th>Semana del</th><th>TCF</th><th>Carrera</th><th>Fuerza</th></tr>${data.map(r => `<tr><td>${fShort(r.w.from)}</td>${PLAN_IDS.map(p => `<td>${r[p].n ? `${r[p].d}/${r[p].n} (${Math.round(r[p].d / r[p].n * 100)} %)` : '–'}</td>`).join('')}</tr>`).join('')}</table></details>`;
}
function viewProgreso() {
  chartN = 0;
  const who = viewWho || me, t = today();
  const sum = w => { if (w !== me && !partner.when) return '<div class="soft">Sin datos todavía</div>'; return PLAN_IDS.map(p => { const ss = SESSIONS.filter(s => s.plan === p && counts(s)), d = ss.filter(s => state(w, s).status === 'done').length; return `<div class="num"><span class="big" style="color:${COL[p]}">${d}</span> <span class="soft">de ${ss.length} ${p === 'tcf' ? 'TCF' : PLAN_NAME[p].toLowerCase()}</span></div>`; }).join(''); };
  let h = `<h1>Progreso</h1><div class="two">${[me, other].map(w => `<div class="card"><h3 style="margin-bottom:6px">${PEOPLE[w]}</h3>${sum(w)}</div>`).join('')}</div>${whoSeg(who)}`;
  if (who !== me) { h += partnerHint(); if (!partner.when) return h; }
  const tcf = list(who, 'tcf').slice().reverse(), pts = tcf.filter(r => r.unit === 'pts'), hits = tcf.filter(r => r.unit === 'hits');
  const empty = x => `<p class="soft" style="margin:8px 0 0">${x}</p>`;
  const S = (rows, f, tx) => ['CO', 'EL', 'CE'].map(k => ({ name: k, color: COL[k], pts: rows.filter(r => r[k] != null).map(r => ({ x: r.date, y: f(r, k), t: tx(r, k) })) })).filter(s => s.pts.length);
  h += `<div class="card"><h3>TCF: camino a B2 y C1</h3>${pts.length ? lineChart({ series: S(pts, (r, k) => r[k], (r, k) => `${r[k]} puntos (${level(r[k])})`), from: '2027-01-01', to: EXAM_DATE, goal: EXAM_DATE, yMin: 100, yMax: 700, ticks: [200, 300, 400, 500, 600], fmt: v => v, refs: [[400, 'B2'], [500, 'C1']], label: 'Puntos TCF por prueba' }) : empty('Registra una puntuación en puntos TCF para ver la evolución hacia 400 (B2) y 500 (C1).')}</div>`;
  if (hits.length) h += `<div class="card"><h3>TCF: % de aciertos</h3><p class="small soft" style="margin:4px 0 0">No equivale a puntos TCF.</p>${lineChart({ series: S(hits, (r, k) => r[k] / r[k + 'n'] * 100, (r, k) => `${Math.round(r[k] / r[k + 'n'] * 100)} % (${r[k]}/${r[k + 'n']})`), from: '2027-01-01', to: EXAM_DATE, goal: EXAM_DATE, yMin: 0, yMax: 100, ticks: [0, 25, 50, 75, 100], fmt: v => v + ' %', label: 'Porcentaje de aciertos por prueba' })}</div>`;
  const runs = list(who, 'run').slice().reverse().filter(r => r.type === 'Carrera' || (r.session && !byId[r.session].optional));
  const a = runs.filter(r => r.dist && r.secs && !(r.session && byId[r.session].scope === 'series')).map(r => ({ x: r.date, y: r.secs / r.dist, t: `${fPace(r.secs / r.dist)} /km` }));
  const b = runs.filter(r => r.series && r.session && byId[r.session].target).map(r => ({ x: r.date, y: r.series, t: `${fPace(r.series)} /km` }));
  const all = a.concat(b).map(p => p.y), lo = Math.min(285, ...all.map(v => Math.floor(v / 30) * 30 - 15)), hi = Math.max(390, ...all.map(v => Math.ceil(v / 30) * 30 + 15));
  const tk = []; const stp = hi - lo > 210 ? 60 : 30; for (let v = Math.ceil(lo / stp) * stp; v <= hi; v += stp) tk.push(v);
  h += `<div class="card"><h3>Carrera: camino a 5:06–5:12 /km</h3>${all.length ? '<p class="small soft" style="margin:4px 0 0">Más arriba es más rápido. La franja verde es el ritmo objetivo.</p>' + lineChart({ series: [{ name: 'Ritmo total (rodajes)', color: COL.run, pts: a }, { name: 'Series y bloques', color: '#0E8F7E', pts: b }].filter(s => s.pts.length), from: PLAN_START, to: RACE_DATE, goal: RACE_DATE, yMin: lo, yMax: hi, ticks: tk, fmt: fPace, invert: true, band: [306, 312], label: 'Ritmos de carrera en minutos por kilómetro' }) : empty('Registra una carrera para ver cómo te acercas al ritmo objetivo.')}</div>`;
  h += `<div class="card"><h3>Sesiones cumplidas por semana</h3>${weeklyChart(who) || empty('El plan empieza el 1 de enero.')}<p class="small soft" style="margin:0">Cada sesión cuenta en su semana del plan, aunque la muevas. Los domingos opcionales no cuentan.</p></div>`;
  const loads = {}; list(who, 'str').slice().reverse().forEach(x => Object.keys(x.ex).forEach(k => { const w = x.ex[k].w; if (w) (loads[k] = loads[k] || []).push(w); }));
  h += `<div class="card"><h3>Fuerza: pesos</h3>${Object.keys(loads).length ? `<table style="margin-top:8px"><tr><th>Ejercicio</th><th>Primero</th><th>Último</th><th>Máximo</th></tr>${Object.keys(loads).map(k => `<tr><td>${esc(EX[k][1])}</td><td class="num">${kg(loads[k][0])}</td><td class="num">${kg(loads[k][loads[k].length - 1])}</td><td class="num">${kg(Math.max(...loads[k]))}</td></tr>`).join('')}</table>` : empty('Apunta los kg en una sesión de fuerza para ver cómo suben.')}</div>`;
  const errs = list(who, 'err'), cs = ERROR_CAUSES.map(c => [c, errs.filter(e => e.cause === c).length]).sort((x, y) => y[1] - x[1]), mx = cs[0][1];
  h += `<div class="card"><h3>Causas de error</h3>${mx ? cs.map(c => `<div class="hb"><span>${c[0]}</span><span><div style="width:${c[1] / mx * 100}%"></div></span><b class="num">${c[1]}</b></div>`).join('') : empty('Aún no hay errores apuntados.')}</div>`;
  if (who === me) h += Menu.progress();
  if (who !== me) {
    const last = list(who, 'run').concat(list(who, 'tcf'), list(who, 'str')).sort((x, y) => x.date < y.date ? 1 : -1).slice(0, 12);
    h += `<h2>Resultados de ${PEOPLE[who]}</h2><div class="card">${last.length ? last.map(r => `<div class="item ${r.id.split(':')[0]}"><span class="txt"><b>${cap(fShort(r.date))}: ${esc(r.session ? byId[r.session].title : r.type)}</b><span class="sub">${esc(resText(r) || r.type)}</span></span></div>`).join('') : empty('Aún no ha registrado resultados.')}</div>`;
  }
  return h;
}

/* ───────── AJUSTES ───────── */
let syncMsg = '', syncing = false;
const token = () => store.get(me + '.token', '') || '';
function viewAjustes() {
  const has = !!token(), link = cfg.shareGist ? 'https://gist.github.com/' + cfg.shareGist : '';
  return `<h1>Ajustes</h1>
  <div class="card"><h3>Quién usa este móvil</h3><p class="small soft" style="margin:4px 0 10px">Cada perfil guarda sus datos por separado.</p><div class="seg" style="margin:0">${Object.keys(PEOPLE).map(p => `<button data-act="iam" data-v="${p}" aria-pressed="${p === me}">${PEOPLE[p]}</button>`).join('')}</div></div>
  <div class="card"><h3>Aspecto</h3><p class="small soft" style="margin:4px 0 10px">Solo cambia en este dispositivo.</p><div class="skins">${Object.keys(THEMES).map(k => `<button data-act="theme" data-v="${k}" aria-pressed="${cfg.theme === k}"><i style="--a:${THEMES[k][1]};--b:${THEMES[k][2]}" aria-hidden="true"></i>${THEMES[k][0]}</button>`).join('')}</div><button class="btn" data-act="planner" aria-pressed="${!!cfg.planner}">${cfg.planner ? '✓ Mi cuaderno activado' : 'Activar mi cuaderno'}</button>${cfg.planner ? MiDia.settings() : ''}</div>
  <div class="card"><h3>Sincronización</h3>
    ${has ? `<p class="small" style="margin:6px 0 12px">${syncMsg ? esc(syncMsg) : cfg.lastSync ? 'Última vez: ' + esc(new Date(cfg.lastSync).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })) : 'Token guardado en este dispositivo.'}</p>
      <button class="btn main" data-act="sync" ${syncing ? 'disabled' : ''}>${syncing ? 'Sincronizando…' : 'Sincronizar ahora'}</button><button class="btn danger" data-act="askuntoken">Quitar el token de este móvil</button>`
    : `<p class="small soft" style="margin:6px 0 12px">Con tu propia cuenta de GitHub y un token que solo tenga el permiso «gist». Se queda en este dispositivo.</p>
      <div class="f"><label for="tok">Tu token</label>${inp('tok', '', 'type="password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="ghp_…"')}</div><p class="err" id="tok-err" role="alert">${esc(syncMsg)}</p><button class="btn main" data-act="savetoken">Guardar y sincronizar</button>`}</div>
  <div class="card"><h3>Compartir con ${PEOPLE[other]}</h3>
    <p class="small soft" style="margin:6px 0 12px">Tu app publica solo fechas, estados y números. No incluye las notas de entrenos ni las reglas de errores. El plan de ViaJacobi es común y sí se comparte entero, con sus notas. Del menú se comparten los platos y la compra, nunca tu peso, tus medidas ni tus datos. Quien tenga el enlace puede leerlo, así que pásaselo solo a ${PEOPLE[other]}.</p>
    ${link ? `<p class="small"><code>${esc(link)}</code></p><button class="btn" data-act="sharelink">Enviar mi enlace a ${PEOPLE[other]}</button>` : '<p class="small"><b>Tu enlace aparecerá aquí tras la primera sincronización.</b></p>'}
    <button class="btn" data-act="pulse" aria-pressed="${cfg.sharePulse}">${cfg.sharePulse ? '✓ Comparto también el pulso' : 'Compartir también el pulso'}</button>
    <div class="f" style="margin-top:16px"><label for="pgist">Enlace de ${PEOPLE[other]}</label>${inp('pgist', cfg.partnerGist ? 'https://gist.github.com/' + cfg.partnerGist : '', 'type="url" autocapitalize="off" autocorrect="off" placeholder="https://gist.github.com/…"')}</div><p class="err" id="pg-err" role="alert"></p>
    <button class="btn" data-act="savepartner">Guardar y leer sus resultados</button></div>
  <div class="card"><h3>Recordatorio diario</h3><p class="small soft" style="margin:6px 0 12px">Crea un archivo de calendario con un aviso cada día que tengas sesión, desde hoy, con las sesiones que has movido ya en su sitio.</p>
    <div class="f"><label for="rem">Hora del aviso</label>${inp('rem', cfg.remind, 'type="time"')}</div><button class="btn main" data-act="ics">Crear archivo .ics</button></div>
  <div class="card"><h3>Copia de seguridad</h3><p class="small soft" style="margin:6px 0 12px">Guarda todos tus resultados y cambios. El token no se incluye.</p>
    <button class="btn" data-act="export">Exportar en JSON</button><button class="btn" data-act="import">Importar una copia</button><input type="file" id="file" accept=".json,application/json" hidden></div>
  <div class="card"><h3>Versión</h3><p style="margin:6px 0 12px" class="num">${esc(APP_VERSION)}</p><button class="btn" data-act="update">🔄 Buscar actualización</button></div>`;
}

/* ───────── sincronización con GitHub Gist ───────── */
const API = 'https://api.github.com';
const F_DATA = () => `la-foulee-${me}.json`, F_SHARE = w => `la-foulee-${w}-compartido.json`;
async function gh(path, opt = {}, tok = token()) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (tok) headers.Authorization = 'Bearer ' + tok;
  if (opt.body) headers['Content-Type'] = 'application/json';
  let res;
  try { res = await fetch(API + path, Object.assign({ cache: 'no-store' }, opt, { headers })); }
  catch (e) { throw Object.assign(new Error('Sin conexión con GitHub. Tus datos están guardados en el móvil.'), { status: 0 }); }
  if (!res.ok) {
    const left = res.headers.get('x-ratelimit-remaining');
    const m = res.status === 401 ? 'GitHub no acepta el token: puede haber caducado. Quítalo y pon uno nuevo.' : left === '0' ? 'GitHub pide esperar un rato (demasiadas consultas).' : res.status === 403 ? 'El token no tiene el permiso «gist».' : res.status === 404 ? 'No se encuentra ese gist.' : `GitHub ha respondido con el error ${res.status}.`;
    throw Object.assign(new Error(m), { status: res.status });
  }
  return res.json();
}
async function fileOf(g, name) {
  const f = g.files && g.files[name];
  if (!f) return null;
  let text = f.content;
  if (f.truncated) {
    if (!/^https:\/\/gist\.githubusercontent\.com\//.test(f.raw_url)) throw new Error('No se ha podido leer el gist.');
    const r = await fetch(f.raw_url, { cache: 'no-store' }); if (!r.ok) throw new Error('No se ha podido leer el gist.'); text = await r.text();
  }
  try { return JSON.parse(text); } catch (e) { throw new Error('El gist no contiene datos válidos. No se ha cambiado nada.'); }
}
async function findGist(key, name) {
  if (cfg[key]) { try { const g = await gh('/gists/' + cfg[key]); if (g.files && g.files[name]) return g; } catch (e) { if (e.status !== 404) throw e; } }
  for (let p = 1; p <= 10; p++) {
    const l = await gh(`/gists?per_page=100&page=${p}`), hit = l.find(g => g.files && g.files[name]);
    if (hit) { cfg[key] = hit.id; return gh('/gists/' + hit.id); }
    if (l.length < 100) return null;
  }
  return null;
}
async function writeGist(key, g, name, desc, data) {
  const files = { [name]: { content: JSON.stringify(data) } };
  const r = g ? await gh('/gists/' + g.id, { method: 'PATCH', body: JSON.stringify({ files }) }) : await gh('/gists', { method: 'POST', body: JSON.stringify({ description: desc, public: false, files }) });
  cfg[key] = r.id;
}
const sameItems = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => b[x] && JSON.stringify(a[x]) === JSON.stringify(b[x])); };
function shareItems() {
  const out = {};
  Object.values(items).forEach(i => { if (i.deleted || /^(bio|body|pl):/.test(i.id)) return; const o = Object.assign({}, i); delete o.note; delete o.rule; if (!cfg.sharePulse) delete o.pulse; out[i.id] = o; });
  return cleanItems(out);
}
async function readPartner() {
  if (!cfg.partnerGist) return;
  const who = me; let g;
  try { g = await gh('/gists/' + cfg.partnerGist); } catch (e) { if (!token() || ![401, 403, 404].includes(e.status)) throw e; g = await gh('/gists/' + cfg.partnerGist, {}, ''); }
  if (g.files && g.files[F_SHARE(me)]) throw new Error(`Ese enlace es el tuyo. Pide a ${PEOPLE[other]} el suyo.`);
  const d = await fileOf(g, F_SHARE(other));
  if (!d) throw new Error(`Ese enlace no contiene los resultados de ${PEOPLE[other]}.`);
  if (who !== me) return;
  partner = { items: cleanItems(d.items), when: Date.now() };
  store.set(me + '.partner', partner);
  /* ViaJacobi y los platos del menú son comunes: los cambios de la otra persona entran en el mío */
  const cam = {}; Object.keys(partner.items).forEach(k => { if (/^(cam|men):/.test(k) && (!items[k] || partner.items[k].updated > items[k].updated)) cam[k] = partner.items[k]; });
  if (Object.keys(cam).length) { items = merge(items, cam); store.set(me + '.items', items); if (token()) again = true; }
}
let syncT, again = false;
function queueSync() { if (!token()) return; clearTimeout(syncT); syncT = setTimeout(() => sync(), 3000); }
async function sync(loud) {
  if (!me || (!token() && !cfg.partnerGist)) return false;
  if (syncing) { again = true; return false; }
  syncing = true; syncMsg = ''; clearTimeout(syncT); const who = me; let ok = false;
  const guard = () => { if (who !== me) throw Object.assign(new Error('perfil'), { swapped: true }); };
  if (tab === 'ajustes') softRender();
  try {
    if (token()) {
      const g = await findGist('dataGist', F_DATA()); guard();
      const rd = g ? await fileOf(g, F_DATA()) : null; guard();
      const remote = cleanItems(rd && rd.items);
      items = merge(items, remote); store.set(me + '.items', items);
      if (!g || !sameItems(items, remote)) { await writeGist('dataGist', g, F_DATA(), `La Foulée: datos de ${PEOPLE[me]}`, { app: 'la-foulee', v: 1, profile: me, items }); guard(); }
      const sg = await findGist('shareGist', F_SHARE(me)); guard();
      const old = sg ? await fileOf(sg, F_SHARE(me)) : null; guard();
      const sh = shareItems();
      if (!sg || !sameItems(sh, cleanItems(old && old.items))) { await writeGist('shareGist', sg, F_SHARE(me), `La Foulée: resultados de ${PEOPLE[me]} (solo números)`, { app: 'la-foulee', v: 1, profile: me, items: sh }); guard(); }
      cfg.lastSync = Date.now(); saveCfg();
    }
    await readPartner(); ok = true;
    if (loud) toast('Sincronizado');
  } catch (e) { if (!e.swapped) { syncMsg = e.message; saveCfg(); if (loud) toast(e.message); } }
  syncing = false; softRender();
  if (again) { again = false; queueSync(); }
  return ok;
}

/* ───────── archivos: .ics y JSON ───────── */
async function saveFile(name, mime, text) {
  const file = new File([text], name, { type: mime });
  if (navigator.maxTouchPoints > 0 && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function buildIcs(time) {
  const e = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const enc = new TextEncoder();
  const fold = l => { let out = '', n = 0; for (const ch of l) { const b = enc.encode(ch).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += ch; n += b; } return out; };
  const hm = time.replace(':', '') + '00', stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//La Foulée//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:La Foulée'];
  let n = 0;
  for (let d = today() > PLAN_START ? today() : PLAN_START; d <= RACE_DATE; d = addDays(d, 1)) {
    const ss = onDate(me, d).filter(s => !s.optional && state(me, s).status === 'pending');
    if (!ss.length) continue; n++;
    const sum = ss.map(s => s.plan === 'tcf' ? `TCF: ${s.title}${s.min ? ` (${s.min} min)` : ''}` : `${PLAN_NAME[s.plan]}: ${s.title}`).join(' + ');
    const desc = ss.map(s => s.plan === 'tcf' ? `TCF, ${s.title}: ${plain(s.task)}` : s.plan === 'str' ? `Fuerza, ${s.title}: ${exOf(s).map(x => `${x[1]} (${x[3]})`).join('; ')}` : `Carrera, ${s.title} (${s.pace}): ${s.steps.join(' + ')} ${s.note}`.trim()).join('\n\n');
    L.push('BEGIN:VEVENT', `UID:doble-meta-${me}-${d}@doble-meta`, `DTSTAMP:${stamp}`, `DTSTART:${d.replace(/-/g, '')}T${hm}`, 'DURATION:PT15M', `SUMMARY:${e(sum)}`, `DESCRIPTION:${e(desc)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${e(sum)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return { n, text: L.map(fold).join('\r\n') + '\r\n' };
}
async function importFile(f) {
  try {
    const d = JSON.parse(await f.text());
    if (!d || !['la-foulee', 'doble-meta'].includes(d.app) || !d.items) throw new Error('Ese archivo no es una copia de La Foulée.');
    if (d.profile !== me) throw new Error(`Esa copia es de ${PEOPLE[d.profile] || 'otra persona'}. Cambia primero de perfil en este móvil.`);
    items = merge(items, cleanItems(d.items)); store.set(me + '.items', items);
    if (d.cfg) { ['remind', 'partnerGist'].forEach(k => { if (typeof d.cfg[k] === 'string' && (k === 'remind' ? /^\d\d:\d\d$/ : /^[0-9a-f]{20,40}$/).test(d.cfg[k])) cfg[k] = d.cfg[k]; }); saveCfg(); }
    queueSync(); render(); toast('Copia importada. Se ha conservado lo más reciente de cada cosa.');
  } catch (e) { toast(e instanceof SyntaxError ? 'Ese archivo no es un JSON válido.' : e.message); }
}
async function checkUpdate() {
  toast('Buscando…');
  try {
    const r = await fetch('app.js?comprobar=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0;
    const m = (await r.text()).match(/APP_VERSION = '([^']+)'/);
    if (navigator.serviceWorker) { const reg = await navigator.serviceWorker.getRegistration(); if (reg) await reg.update().catch(() => {}); }
    if (m && m[1] !== APP_VERSION) { toast(`Hay una versión nueva: ${m[1]}. Abriendo…`); setTimeout(() => location.reload(), 1200); } else toast('Ya tienes la última versión.');
  } catch (e) { toast('No se ha podido comprobar. Mira si tienes conexión.'); }
}

/* ───────── render y eventos ───────── */
function paint() { const t = me ? cfg.theme : 'clara', h = document.documentElement; h.dataset.theme = t; if (THEMES[t][3]) h.dataset.skin = 'oscuro'; else delete h.dataset.skin; $('meta[name=theme-color]').content = THEMES[t][1]; }
function render() {
  paint();
  if (!me) {
    $('#tabs').hidden = true;
    $('#main').innerHTML = `<div class="who"><h1>La Foulée</h1><p>El TCF el 27 de febrero y el 10K el 7 de marzo. ¿Quién va a usar este móvil?</p>${Object.keys(PEOPLE).map((p, i) => `<button class="btn main ${i ? 'run' : 'tcf'}" data-act="iam" data-v="${p}">${PEOPLE[p]}</button>`).join('')}</div>`; return;
  }
  $('#tabs').hidden = false;
  const dot = dueToday().length > 0;
  $('#tabs').innerHTML = (cfg.planner ? TABS_CUA : TABS).map(t => `<button data-act="tab" data-t="${t[0]}" ${t[0] === tab ? 'aria-current="page"' : ''}>${SVG(t[2])}${t[1]}${t[0] === 'hoy' && dot ? '<span class="dot" role="img" aria-label="Hay sesiones pendientes hoy"></span>' : ''}</button>`).join('');
  $('#main').innerHTML = `<div class="topbar"><span>La Foulée</span>${cfg.planner ? `<button data-act="tab" data-t="registrar" ${tab === 'registrar' ? 'aria-current="page"' : ''}>${SVG(TABS[2][2])}Registrar</button>` : ''}<button data-act="tab" data-t="ajustes" ${tab === 'ajustes' ? 'aria-current="page"' : ''}>${SVG('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')}Ajustes</button></div>` + { hoy: cfg.planner ? MiDia.view : viewHoy, semanas: cfg.planner ? MiDia.view : viewSemanas, ano: MiDia.view, registrar: viewRegistrar, progreso: viewProgreso, menu: Menu.view, viajacobi: ViaJacobi.view, ajustes: viewAjustes }[tab]();
  document.body.classList.toggle('ancho', !!cfg.planner && (tab === 'semanas' || tab === 'ano'));
  if (cfg.planner && ['hoy', 'semanas', 'ano'].includes(tab)) MiDia.mount();
  if (tab === 'viajacobi') ViaJacobi.mount();
}
/* Para refrescos en segundo plano: no pisa lo que se está escribiendo ni cierra desplegables */
function softRender() {
  const a = document.activeElement;
  if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('#main').contains(a)) return;
  const op = [...document.querySelectorAll('#main details')].map(d => d.open); render();
  const now = document.querySelectorAll('#main details'); if (now.length === op.length) now.forEach((d, i) => { d.open = op[i]; });
}
const confirmSheet = (title, text, btn, act) => openSheet(title, `<p>${esc(text)}</p><button class="btn main" data-act="${act}">${esc(btn)}</button><button class="btn" data-act="close">Cancelar</button>`);

const ACT = {
  tab(b) { tab = b.dataset.t; if (tab === 'semanas') week = null; viewWho = null; allOf = {}; Menu.reset(); MiDia.reset(); render(); scrollTo(0, 0); },
  close() { if (ViaJacobi.close()) return; const k = form && form.kind === 'str'; closeSheet(); if (k) render(); },
  tick(b) { const k = b.dataset.k; form.done[k] = !form.done[k]; b.setAttribute('aria-pressed', form.done[k]); strCount(); saveStr(); },
  finish() { if (!saveStr()) return; const s = form.s; setState(s, { status: 'done' }); closeSheet(); render(); toast('Sesión guardada'); },
  newstr() {
    const ss = STR_SESSIONS.filter(s => { const d = state(me, s).date; return d <= today() && (d === today() || state(me, s).status === 'pending'); }).sort(order(me)).reverse().slice(0, 6);
    if (!ss.length) { const n = STR_SESSIONS.filter(s => state(me, s).date > today()).sort(order(me))[0]; return toast(n ? `La próxima es el ${fLong(state(me, n).date)}.` : 'No quedan sesiones de fuerza.'); }
    openSheet('Sesión de fuerza', ss.map(s => `<button class="btn str" data-act="register" data-id="${s.id}">${esc(s.title)}, ${fShort(state(me, s).date)}</button>`).join(''));
  },
  who(b) { viewWho = b.dataset.w; render(); },
  iam(b) { if (b.dataset.v === me) return; clearTimeout(syncT); store.set('me', b.dataset.v); loadProfile(); syncMsg = ''; viewWho = null; render(); scrollTo(0, 0); sync(); },
  week(b) { week = addDays(week, +b.dataset.n); render(); }, thisweek() { week = null; render(); },
  open(b) {
    const s = byId[b.dataset.id], w = b.dataset.w;
    if (w === me) return openSheet(cap(fLong(state(me, s).date)), sessionCard(s));
    const r = resultOf(w, s), st = state(w, s);
    openSheet(PEOPLE[w], `<div class="card"><h3>${esc(s.title)}</h3><p class="soft">${cap(fLong(st.date))}. ${esc(subOf(s))}</p><p style="margin:0">${stName(s, st)}${r ? `. ${esc(resText(r))}` : ''}</p></div>`);
  },
  st(b) { const s = byId[b.dataset.id], v = b.dataset.v; setState(s, { status: v }); closeSheet(); render(); toast(v === 'done' ? 'Hecha' : v === 'skipped' ? 'Saltada' : 'Pendiente de nuevo'); },
  move(b) { moveSheet(byId[b.dataset.id]); }, moveto(b) { moveTo(b.dataset.d || val('f-date')); },
  register(b) { openResult(byId[b.dataset.id]); },
  newrun() { const s = onDate(me, today()).find(x => x.plan === 'run' && !resultOf(me, x)); if (!s) return formRun(null, null); openSheet('Registrar carrera', `<button class="btn main run" data-act="register" data-id="${s.id}">${esc(s.title)} (hoy)</button><button class="btn" data-act="newextra">Otra actividad</button><p class="small soft" style="margin-top:14px">Para una sesión de otro día, ábrela en Semanas.</p>`); },
  newextra() { formRun(null, null); }, newtcf() { formTcf(null, null); },
  newerr(b) { formErr(b.dataset.id ? byId[b.dataset.id] : null, null); },
  notebook() { closeSheet(); tab = 'registrar'; allOf = { err: true }; render(); const h = [...document.querySelectorAll('h2')].pop(); if (h) h.scrollIntoView(); },
  all(b) { allOf[b.dataset.k] = true; render(); },
  edit(b) { const r = items[b.dataset.id], s = byId[r.session] || null, k = r.id.split(':')[0]; ({ run: formRun, tcf: formTcf, err: formErr, str: formStr })[k](s, r, r.id); },
  pick(b) { const p = b.parentNode, k = p.dataset.pick; form[k] = k === 'feel' ? +b.dataset.v : b.dataset.v; [...p.children].forEach(x => x.setAttribute('aria-pressed', x === b)); if (form.kind === 'str') saveStr(); },
  unit(b) { form.unit = b.dataset.v; [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); scores(); },
  save: saveForm,
  askdel() { const id = form.id; confirmSheet('Borrar', 'Se borrará este registro en todos tus dispositivos. La sesión sigue marcada como está.', 'Borrar', 'del'); form = { id }; },
  del() { removeItem(form.id); closeSheet(); render(); toast('Borrado'); },
  tip(b) { const el = document.getElementById(b.dataset.c); if (el) el.textContent = b.dataset.t; },
  savetoken() { const t = val('tok'); if (!/^[A-Za-z0-9_]{20,255}$/.test(t)) { $('#tok-err').textContent = 'Eso no parece un token de GitHub. Cópialo entero, sin espacios.'; return; } $('#tok').blur(); store.set(me + '.token', t); sync(true); },
  askuntoken() { confirmSheet('Quitar el token', 'Este móvil dejará de sincronizar. Tus datos no se borran, ni aquí ni en GitHub.', 'Quitar', 'untoken'); },
  untoken() { store.del(me + '.token'); syncMsg = ''; closeSheet(); render(); toast('Token quitado'); },
  sync() { sync(true); },
  theme(b) { cfg.theme = b.dataset.v; saveCfg(); render(); }, planner() { cfg.planner = !cfg.planner; saveCfg(); render(); },
  pulse() { cfg.sharePulse = !cfg.sharePulse; saveCfg(); softRender(); queueSync(); },
  async sharelink() {
    const u = 'https://gist.github.com/' + cfg.shareGist;
    if (navigator.share) { try { await navigator.share({ url: u }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(u); toast('Enlace copiado'); } catch (e) { toast('Mantén pulsado el enlace para copiarlo.'); }
  },
  async savepartner() {
    const v = val('pgist'), m = v.match(/[0-9a-f]{20,40}/gi); $('#pgist').blur();
    if (!v) { delete cfg.partnerGist; saveCfg(); partner = { items: {}, when: 0 }; store.del(me + '.partner'); render(); return toast('Enlace quitado'); }
    if (!m) { $('#pg-err').textContent = 'Pega el enlace completo, empieza por https://gist.github.com/'; return; }
    const old = cfg.partnerGist; cfg.partnerGist = m[m.length - 1].toLowerCase();
    try { await readPartner(); saveCfg(); render(); toast(`Ya ves los resultados de ${PEOPLE[other]}`); } catch (e) { cfg.partnerGist = old; const el = $('#pg-err'); if (el) el.textContent = e.message; }
  },
  async ics() { const t = val('rem'); if (!/^\d\d:\d\d$/.test(t)) return toast('Elige una hora.'); cfg.remind = t; saveCfg(); const r = buildIcs(t); if (!r.n) return toast('No te queda ninguna sesión pendiente.'); await saveFile(`la-foulee-${me}.ics`, 'text/calendar', r.text); },
  async export() { await saveFile(`la-foulee-${me}-${today()}.json`, 'application/json', JSON.stringify({ app: 'la-foulee', v: 1, version: APP_VERSION, profile: me, exported: new Date().toISOString(), cfg: { remind: cfg.remind, partnerGist: cfg.partnerGist }, items }, null, 1)); },
  import() { $('#file').click(); }, update: checkUpdate
};
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') return form ? null : ACT.close();
  const b = e.target.closest('[data-act]'); if (b && b.dataset.act.startsWith('v-')) return ViaJacobi.act[b.dataset.act.slice(2)](b); if (b && b.dataset.act.startsWith('d-')) return MiDia.act[b.dataset.act.slice(2)](b); if (b && b.dataset.act.startsWith('m-')) return Menu.act[b.dataset.act.slice(2)](b); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b);
});
document.addEventListener('input', e => { if (form && form.kind === 'run' && $('#sheet').contains(e.target)) calc(); });
document.addEventListener('change', e => {
  if (form && form.kind === 'str' && $('#sheet').contains(e.target)) saveStr();
  if (e.target.id === 'file' && e.target.files[0]) { importFile(e.target.files[0]); e.target.value = ''; } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) ACT.close(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' || !me) return;
  if (today() !== lastDay) { lastDay = today(); week = null; }
  softRender(); sync();
});

loadProfile(); render(); if (me) sync();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
