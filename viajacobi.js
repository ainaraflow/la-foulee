/* ViaJacobi dentro de La Foulée: ruta, salidas y presupuesto.
   Los datos de la ruta están aquí arriba; lo que cambiáis se guarda con el resto, en elementos «cam:…».
   Es un plan COMÚN: al sincronizar, los cambios «cam:» de la otra persona se mezclan con los tuyos y gana el más reciente. */
const ViaJacobi = (() => {
const PLACES = {
  rorschach: ['Rorschach', 47.478, 9.490], stgallen: ['St. Gallen', 47.424, 9.377], herisau: ['Herisau', 47.386, 9.279], wattwil: ['Wattwil', 47.300, 9.087],
  gallenkappel: ['St. Gallenkappel', 47.246, 8.964], eschenbach: ['Eschenbach SG', 47.240, 8.922], rapperswil: ['Rapperswil', 47.227, 8.818], einsiedeln: ['Einsiedeln', 47.127, 8.752],
  schwyz: ['Schwyz', 47.021, 8.653], brunnen: ['Brunnen', 46.994, 8.606], treib: ['Treib', 46.990, 8.588], emmetten: ['Emmetten', 46.957, 8.515], beckenried: ['Beckenried', 46.967, 8.476], buochs: ['Buochs', 46.974, 8.423], stans: ['Stans', 46.958, 8.366],
  flueli: ['Flüeli-Ranft', 46.872, 8.267], brunig: ['Brünigpass', 46.757, 8.137], brienzwiler: ['Brienzwiler', 46.750, 8.100], brienz: ['Brienz', 46.754, 8.038], oberried: ['Oberried', 46.738, 7.963], niederried: ['Niederried', 46.718, 7.930], ringgenberg: ['Ringgenberg', 46.702, 7.895], interlaken: ['Interlaken', 46.686, 7.855],
  spiez: ['Spiez', 46.686, 7.680], wattenwil: ['Wattenwil', 46.769, 7.508], schwarzenburg: ['Schwarzenburg', 46.818, 7.343], fribourg: ['Fribourg', 46.803, 7.151], autigny: ['Autigny', 46.735, 7.022], romont: ['Romont', 46.695, 6.919],
  moudon: ['Moudon', 46.669, 6.798], montpreveyres: ['Montpreveyres', 46.585, 6.742], gobet: ['Chalet-à-Gobet', 46.565, 6.693], lausanne: ['Lausana', 46.523, 6.635], sulpice: ['St-Sulpice', 46.511, 6.559], morges: ['Morges', 46.509, 6.498], prex: ['St-Prex', 46.480, 6.457], rolle: ['Rolle', 46.459, 6.337],
  gland: ['Gland', 46.421, 6.270], nyon: ['Nyon', 46.383, 6.239], coppet: ['Coppet', 46.316, 6.191], geneve: ['Ginebra', 46.204, 6.143], charrot: ['Charrot (frontera)', 46.140, 6.128]
};
/* n, pueblos en orden, km, minutos, subida, bajada, temporada [mes, mes] o 'todo' o null, corte posible, avisos */
const S = (n, via, km, min, up, down, season, split, notes) => ({ n, via, km, min, up, down, season, split, notes: notes || [] });
const DETOUR = 'Hay desvíos o cortes anunciados: mira SchweizMobil antes de ir.';
const STAGES = [
  S(1, ['rorschach', 'stgallen', 'herisau'], 26, 410, 800, 420, 'todo', null, ['Albergue de peregrinos en St. Gallen: 20 CHF por persona y noche, según el listado de camino-europe.eu.']),
  S(2, ['herisau', 'wattwil'], 24, 420, 1000, 1150, null, null, ['Albergue de peregrinos en Wattwil: 40–50 CHF, con reserva, según el listado de camino-europe.eu.']),
  S(3, ['wattwil', 'gallenkappel', 'eschenbach', 'rapperswil'], 28, 445, 740, 950, [3, 10], 'gallenkappel', ['Hof Eichholz, en St. Gallenkappel: 28 CHF con desayuno, según el listado de camino-europe.eu.']),
  S(4, ['rapperswil', 'einsiedeln'], 17, 300, null, null, [3, 10], null, []),
  S(5, ['einsiedeln', 'schwyz'], 19, 335, 600, 950, [5, 9], null, ['Puede quedar nieve en mayo.']),
  S(6, ['schwyz', 'brunnen', 'treib', 'emmetten', 'beckenried', 'buochs', 'stans'], 29, 480, 880, 950, [3, 10], 'beckenried', ['Hay que cruzar en barco de Brunnen a Treib: mira el horario y cuenta con el billete.']),
  S(7, ['stans', 'flueli'], 17, 290, 740, 480, [3, 10], null, []),
  S(8, ['flueli', 'brunig'], 24, 400, 820, 540, [5, 9], null, []),
  S(9, ['brunig', 'brienzwiler', 'brienz', 'oberried', 'niederried', 'ringgenberg', 'interlaken'], 30, 495, 860, 1300, [5, 9], 'niederried', [DETOUR, 'Albergue de peregrinos en Brienzwiler: 30–50 CHF, según el listado de camino-europe.eu.']),
  S(10, ['interlaken', 'spiez'], 13, 225, 420, 440, [3, 10], null, [DETOUR]),
  S(11, ['spiez', 'wattenwil'], 23, 360, 560, 520, 'todo', null, []),
  S(12, ['wattenwil', 'schwarzenburg'], 21, 350, 700, 500, 'todo', null, []),
  S(13, ['schwarzenburg', 'fribourg'], 20, 315, 400, 560, 'todo', null, []),
  S(14, ['fribourg', 'autigny', 'romont'], 28, 420, 620, 460, 'todo', 'autigny', []),
  S(15, ['romont', 'moudon'], 15, 220, 170, 440, 'todo', null, []),
  S(16, ['moudon', 'montpreveyres', 'gobet', 'lausanne'], 30, 470, 760, 740, [3, 10], 'montpreveyres', [DETOUR, 'Acaba en casa.']),
  S(17, ['lausanne', 'sulpice', 'morges', 'prex', 'rolle'], 32, 470, 300, 440, 'todo', 'morges', ['Sale de casa.']),
  S(18, ['rolle', 'gland', 'nyon', 'coppet'], 29, 420, 400, 340, 'todo', 'nyon', ['La descripción oficial acaba en Commugny, junto a Coppet.']),
  S(19, ['coppet', 'geneve'], 17, 255, 200, null, 'todo', null, [DETOUR]),
  S(20, ['geneve', 'charrot'], 10, 150, 180, 90, 'todo', null, ['Última etapa: la frontera con Francia.'])
];
const DEFAULT_SPLIT = [17, 18];
/* Primera etapa de cada salida y fecha ORIENTATIVA (sábado) */
const DEFAULT_CUTS = { s1: '2027-04-24', s3: '2027-05-15', s6: '2027-06-05', s8: '2027-06-26', s10: '2027-07-17', s12: '2027-08-21', s14: '2027-09-04', s16: '2027-09-18', s17: '2027-10-02', s18: '2027-10-16', s19: '2027-10-30' };

/* Viaje desde Lausana. min = minutos vistos en search.ch el 1 ene 2027 (salidas de tarde-noche); null = sin comprobar.
   half / full = CHF por persona y trayecto, 2.ª clase, [desde, hasta]; 'dia' = compensa el abono de un día. */
const TRIP = {
  rorschach: { min: 227, t: 'Directo', fare: 'dia' }, wattwil: { min: 217, t: '1 cambio, en Wil', fare: 'dia' }, schwyz: { min: 188, t: '1 cambio, en Lucerna', fare: 'dia' },
  herisau: { fare: 'dia' }, gallenkappel: { fare: 'dia' }, rapperswil: { fare: 'dia' }, einsiedeln: { fare: 'dia' }, beckenried: { fare: 'dia' }, stans: { fare: 'dia' }, brunig: { fare: 'dia' },
  flueli: { min: 182, t: 'Hasta Sachseln, y de ahí bus o 68 min a pie', fare: 'dia' },
  interlaken: { min: 134, t: '1 cambio, en Berna', half: [26, 26], full: [37, 51] }, wattenwil: { min: 138, t: 'Tren a Thun y bus' }, spiez: { min: 106, t: '1 cambio, en Berna' },
  fribourg: { min: 45, t: 'Directo', half: [13, 13], full: [25, 26] }, moudon: { min: 39, t: 'Directo' },
  morges: { min: 11, t: 'Directo', half: [0, 12], full: [0, 24] }, rolle: { min: 25, t: 'Directo', half: [0, 12], full: [0, 24] }, nyon: { min: 34, t: 'Directo', half: [0, 12], full: [0, 24] }, coppet: { half: [0, 12], full: [0, 24] }, geneve: { half: [12, 12], full: [24, 24] },
  lausanne: { min: 0, t: 'En casa', half: [0, 0], full: [0, 0] }
};
const DAYPASS = { half: [29, 81], full: [52, null] };
const NEAR = ['fribourg', 'autigny', 'romont', 'moudon', 'montpreveyres', 'lausanne', 'morges', 'rolle', 'nyon', 'coppet', 'geneve', 'charrot'];
const FAR_NIGHT = ['rorschach', 'herisau', 'wattwil', 'gallenkappel', 'rapperswil', 'einsiedeln', 'schwyz', 'beckenried', 'stans', 'flueli', 'brunig'];

const fMin = m => m == null ? 'sin comprobar' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + pad(m % 60) : ''}`;
const place = k => PLACES[k][0];
const fDay = s => fShort(s);
const KEY = /^(cut|split|date|done|note|price|nights|set):(s?\d{1,2}b?|half|night|food)$/;
function cleanVal(k, v) {
  if (v === null) return null;
  const t = k.split(':')[0];
  if (['cut', 'split', 'done'].includes(t) || k === 'set:half') return typeof v === 'boolean' ? v : undefined;
  if (t === 'date') return v === '' || isDate(v) ? v : undefined;
  if (t === 'note') return typeof v === 'string' ? v.slice(0, 3000) : undefined;
  return typeof v === 'number' && v >= 0 && v <= 9999 ? v : undefined;
}
const val = (k, d) => { const r = items['cam:' + k]; return r && !r.deleted && r.v != null ? r.v : d; };
const change = (k, v) => put('cam:' + k, { v });
const rad = x => x * Math.PI / 180;
function dist(a, b) { const [, la, lo] = PLACES[a], [, lb, l2] = PLACES[b], h = Math.sin(rad(lb - la) / 2) ** 2 + Math.cos(rad(la)) * Math.cos(rad(lb)) * Math.sin(rad(l2 - lo) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }
const len = via => via.slice(1).reduce((s, p, i) => s + dist(via[i], p), 0);
const isSplit = s => !!s.split && val('split:' + s.n, DEFAULT_SPLIT.includes(s.n));
/* Un «día» es una etapa oficial o media. Los km de media etapa se reparten según la distancia entre pueblos: aproximados. */
function days() {
  const out = [];
  STAGES.forEach(s => {
    const base = { s, up: s.up, down: s.down };
    if (!isSplit(s)) { out.push(Object.assign({ id: 's' + s.n, via: s.via, km: s.km, min: s.min }, base)); return; }
    const i = s.via.indexOf(s.split), a = s.via.slice(0, i + 1), b = s.via.slice(i), km = Math.round(s.km * len(a) / len(s.via)), mn = Math.round(s.min * km / s.km / 5) * 5;
    out.push({ id: 's' + s.n, via: a, km, min: mn, s, part: 1, up: null, down: null }, { id: 's' + s.n + 'b', via: b, km: s.km - km, min: s.min - mn, s, part: 2, up: null, down: null });
  });
  return out;
}
const isCut = id => id === 's1' || val('cut:' + id, id in DEFAULT_CUTS);
const from = d => d.via[0], to = d => d.via[d.via.length - 1];
const done = d => val('done:' + d.id, false);
function trips() {
  const out = [];
  days().forEach(d => { if (isCut(d.id) || !out.length) out.push({ id: d.id, days: [] }); out[out.length - 1].days.push(d); });
  out.forEach((t, i) => {
    t.n = i + 1; t.date = val('date:' + t.id, DEFAULT_CUTS[t.id] || '');
    t.km = t.days.reduce((a, d) => a + d.km, 0); t.min = t.days.reduce((a, d) => a + d.min, 0);
    t.start = from(t.days[0]); t.end = to(t.days[t.days.length - 1]);
    t.home = t.days.every(d => NEAR.includes(from(d)) && NEAR.includes(to(d)));
    t.nights = val('nights:' + t.id, t.home ? 0 : t.days.length - 1 + (FAR_NIGHT.includes(t.start) ? 1 : 0));
    t.done = t.days.every(done);
    t.hard = t.days.some(d => d.min > 450) || t.km / t.days.length > 27;
    t.cost = cost(t);
  });
  return out;
}
const dateOf = (t, i) => t.date ? addDays(t.date, i) : '';
function season(d, date) { const s = d.s.season; if (!date || !Array.isArray(s)) return true; const m = parse(date).getMonth() + 1; return m >= s[0] && m <= s[1]; }
const seasonTxt = s => s === 'todo' ? 'todo el año' : s ? `${MESES[s[0] - 1]}–${MESES[s[1] - 1]}` : 'sin comprobar';

/* ───────── dinero (CHF por persona) ───────── */
const half = () => val('set:half', true), nightCost = () => val('set:night', 50), foodCost = () => val('set:food', 0);
function cost(t) {
  const k = half() ? 'half' : 'full', legs = t.home && !t.nights ? t.days.reduce((a, d) => a.concat([[from(d), d.id], [to(d), d.id]]), []) : [[t.start, 'ida'], [t.end, t.days.length === 1 && !t.nights ? 'ida' : 'vuelta']];
  let lo = 0, hi = 0, open = false; const miss = [], pass = {};
  legs.forEach(([p, day]) => {
    const r = TRIP[p] || {};
    if (r.fare === 'dia') { if (pass[day]) return; pass[day] = 1; lo += DAYPASS[k][0]; if (DAYPASS[k][1] == null) { open = true; hi += DAYPASS[k][0]; } else hi += DAYPASS[k][1]; }
    else if (r[k]) { lo += r[k][0]; hi += r[k][1]; } else miss.push(place(p));
  });
  const real = val('price:' + t.id, null);
  const stay = t.nights * nightCost(), food = t.days.length * foodCost();
  return { lo: real != null ? real : lo, hi: real != null ? real : hi, open: real == null && open, miss: real != null ? [] : [...new Set(miss)], real: real != null, stay, food, pass: Object.keys(pass).length };
}
const fN = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const range = (l, h, open) => ((lo, hi) => open ? `desde ${lo} CHF` : lo === hi ? `${lo} CHF` : lo === 0 ? `hasta ${hi} CHF` : `${lo}–${hi} CHF`)(l && fN(l), h && fN(h));
const costTxt = c => c.miss.length && c.hi === 0 ? 'Precio sin comprobar' : range(c.lo, c.hi, c.open) + (c.miss.length ? ' + lo que falta' : '');

/* ───────── mapa: teselas de swisstopo con la ruta encima, sin librerías ───────── */
const TS = 256, map = { z: 8, cx: 0, cy: 0 };
const px = (la, lo, z) => { const n = TS * 2 ** z, r = rad(la); return [(lo + 180) / 360 * n, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n]; };
function fit(keys, el) {
  const w = el.clientWidth, h = el.clientHeight;
  for (let z = 13; z >= 6; z--) { const p = keys.map(k => px(PLACES[k][1], PLACES[k][2], z)), xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); if ((x1 - x0 <= w - 50 && y1 - y0 <= h - 60) || z === 6) { map.z = z; map.cx = (x0 + x1) / 2; map.cy = (y0 + y1) / 2; return; } }
}
function drawMap(el, hot) {
  const w = el.clientWidth, h = el.clientHeight, ox = map.cx - w / 2, oy = map.cy - h / 2, z = map.z, max = 2 ** z; let g = '', tiles = '';
  for (let x = Math.floor(ox / TS); x <= Math.floor((ox + w) / TS); x++) for (let y = Math.floor(oy / TS); y <= Math.floor((oy + h) / TS); y++) if (x >= 0 && y >= 0 && x < max && y < max)
    tiles += `<img alt="" draggable="false" src="https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/${z}/${x}/${y}.jpeg" style="left:${Math.round(x * TS - ox)}px;top:${Math.round(y * TS - oy)}px">`;
  const P = k => { const q = px(PLACES[k][1], PLACES[k][2], z); return [q[0] - ox, q[1] - oy]; }, pts = via => via.map(k => P(k).map(v => v.toFixed(1)).join(',')).join(' ');
  const ds = days(), act = d => !hot || hot.includes(d.id);
  ds.forEach(d => { g += `<polyline points="${pts(d.via)}" stroke="#fff" stroke-width="9"/>`; });
  ds.forEach(d => { g += `<polyline points="${pts(d.via)}" stroke="${done(d) ? '#1F7A52' : act(d) ? '#C2321F' : '#7C8A86'}" stroke-width="${act(d) ? 5 : 3}"/>`; });
  const used = []; let lab = '';
  const ends = ds.filter(act).reduce((a, d) => a.concat([from(d), to(d)]), []).filter((k, i, a) => a.indexOf(k) === i);
  const first = hot ? [] : ['rorschach', 'einsiedeln', 'interlaken', 'fribourg', 'lausanne', 'charrot'];
  first.concat(ends.filter(k => !first.includes(k))).forEach(k => {
    const [x, y] = P(k); if (x < -20 || y < -20 || x > w + 20 || y > h + 20) return;
    g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#fff" stroke="#16211E" stroke-width="2.5"/>`;
    const t = place(k).replace(' (frontera)', ''), tw = t.length * 7 + 8, right = x + tw + 10 < w, bx = right ? x + 9 : x - 9 - tw;
    for (const dy of [0, -14, 14]) { const b = [bx, y - 9 + dy, bx + tw, y + 9 + dy]; if (bx < 0 || b[1] < 0 || b[3] > h || used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])) continue; used.push(b); lab += `<text x="${right ? x + 10 : x - 10}" y="${y + 4.5 + dy}" text-anchor="${right ? 'start' : 'end'}">${esc(t)}</text>`; break; }
  });
  el.querySelector('.tiles').innerHTML = tiles; el.querySelector('svg').innerHTML = g + lab;
  el.querySelector('svg').setAttribute('viewBox', `0 0 ${w} ${h}`);
}
const mapHtml = small => `<div class="map ${small ? 'small' : ''}" role="img" aria-label="Mapa de la ruta"><div class="tiles"></div><svg fill="none" stroke-linejoin="round" stroke-linecap="round"></svg><div class="zoom"><button data-act="v-zoom" data-v="1" aria-label="Acercar">+</button><button data-act="v-zoom" data-v="-1" aria-label="Alejar">−</button></div><span class="attr">© swisstopo. Línea orientativa</span></div>`;
function mountMap(root, hot) {
  const el = $('.map', root); if (!el) return; el._hot = hot;
  const ds = days().filter(d => !hot || hot.includes(d.id)); fit(ds.reduce((a, d) => a.concat(d.via), []), el); drawMap(el, hot);
  el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const s = [e.clientX, e.clientY, map.cx, map.cy]; try { el.setPointerCapture(e.pointerId); } catch (x) { /* nada */ }
    const mv = q => { map.cx = s[2] - (q.clientX - s[0]); map.cy = s[3] - (q.clientY - s[1]); drawMap(el, hot); }, up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); });
  el.querySelector('.tiles').addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true);
}

/* ───────── pantallas ───────── */
let sub = 'ruta', sheet = null;
const when = t => t.date ? `${fDay(t.date)}${t.days.length > 1 ? ' – ' + fDay(dateOf(t, t.days.length - 1)) : ''}` : 'Sin fecha';
const tripRow = t => `<button class="sign ${t.done ? 'is-done' : ''}" data-act="v-trip" data-id="${t.id}"><span class="no">${t.done ? '✓' : t.n}</span><span class="txt"><b>${place(t.start)} – ${place(t.end)}</b><span>${when(t)}</span><span>${plur(t.days.length, 'día', 'días')}, ${t.km} km, ${fMin(t.min)} andando</span></span></button>`;

function viewRuta() {
  const ds = days(), ok = ds.filter(done), km = ok.reduce((a, d) => a + d.km, 0), tot = ds.reduce((a, d) => a + d.km, 0), next = trips().find(t => !t.done);
  return `<p class="lead">De Rorschach a la frontera de Ginebra, desde casa y por salidas.</p>${mapHtml()}
    <div class="facts"><div><b>${km}</b> de ${tot} km</div><div><b>${ok.length}</b> de ${ds.length} días</div><div><b>${trips().filter(t => t.done).length}</b> de ${trips().length} salidas</div></div>
    <div class="cbar" role="progressbar" aria-label="Kilómetros hechos" aria-valuemin="0" aria-valuemax="${tot}" aria-valuenow="${km}"><i style="width:${km / tot * 100}%"></i></div>
    ${next ? `<h2>Próxima salida</h2>${tripRow(next)}` : '<div class="note ok"><b>Camino completo.</b> Habéis cruzado Suiza a pie.</div>'}
    <h2>Todas las etapas</h2><div class="card">${ds.map(d => `<button class="item" data-act="v-day" data-id="${d.id}"><span class="cdot ${done(d) ? 'on' : ''}">${done(d) ? '✓' : d.s.n + (d.part ? (d.part === 1 ? 'a' : 'b') : '')}</span><span class="txt"><b>${place(from(d))} – ${place(to(d))}</b><span>${d.part ? 'unos ' : ''}${d.km} km, ${fMin(d.min)}${d.up ? `, ↑ ${d.up} m` : ''}</span></span></button>`).join('')}</div>`;
}
function viewSalidas() {
  return `<p class="lead">Las fechas son orientativas. Abre una salida para cambiarla, partir etapas o repartir los días de otra forma.</p>${trips().map(t => tripRow(t) + (t.hard && !t.done ? '<p class="under">Exigente: tiene un día de más de 7 h 30 o muchos km seguidos.</p>' : '')).join('')}`;
}
function tripHtml(t) {
  const leg = (p, label) => { const r = TRIP[p] || {}; return `<div class="leg"><b>${label}: ${place(p)}</b><span>${p === 'lausanne' ? 'En casa' : r.min != null ? `${fMin(r.min)} desde Lausana. ${esc(r.t)}` : 'Tiempo sin comprobar'}</span>${p === 'lausanne' ? '' : `<a href="https://search.ch/timetable/Lausanne..${encodeURIComponent(link(p))}" target="_blank" rel="noopener">Ver horarios</a>`}</div>`; };
  const c = t.cost, ix = trips().findIndex(x => x.id === t.id);
  return `${mapHtml(true)}<div class="facts"><div><b>${t.km}</b> km</div><div><b>${fMin(t.min)}</b> andando</div><div><b>${t.nights}</b> ${t.nights === 1 ? 'noche' : 'noches'}</div></div>
    ${t.hard ? '<div class="note">Salida exigente. Puedes partir una etapa larga o pasar un día a otra salida.</div>' : ''}
    <h2>Días</h2><div class="card">${t.days.map((d, i) => { const dt = dateOf(t, i); return `<button class="item" data-act="v-day" data-id="${d.id}"><span class="cdot ${done(d) ? 'on' : ''}">${done(d) ? '✓' : i + 1}</span><span class="txt"><b>${place(from(d))} – ${place(to(d))}</b><span>${dt ? fDay(dt) + ', ' : ''}${d.part ? 'unos ' : ''}${d.km} km, ${fMin(d.min)}</span>${season(d, dt) ? '' : `<span class="warn">Fuera de temporada (${seasonTxt(d.s.season)})</span>`}</span></button>`; }).join('')}</div>
    <h2>Cómo llegar</h2><div class="card">${t.home && !t.nights ? `<p class="soft">Se puede dormir en casa: cada día vais y volvéis.</p>${t.days.map((d, i) => `<p class="lab">Día ${i + 1}</p>${leg(from(d), 'Ida')}${leg(to(d), 'Vuelta')}`).join('')}` : leg(t.start, 'Ida') + leg(t.end, 'Vuelta')}${FAR_NIGHT.includes(t.start) ? '<p class="soft" style="margin:10px 0 0">Está lejos: mejor viajar la tarde anterior.</p>' : ''}</div>
    <h2>Coste por persona</h2><div class="card"><div class="line"><span>Transporte</span><b>${costTxt(c)}</b></div><div class="line"><span>${plur(t.nights, 'noche', 'noches')} a ${nightCost()} CHF</span><b>${c.stay} CHF</b></div>${c.food ? `<div class="line"><span>Comida</span><b>${c.food} CHF</b></div>` : ''}
      ${c.miss.length ? `<p class="warn">Falta el precio del trayecto a ${c.miss.map(esc).join(' y ')}.</p>` : ''}${c.pass ? `<p class="soft small">Calculado con abono de un día ${half() ? 'con medio abono: desde 29 CHF reservando pronto, 81 CHF como máximo' : 'sin medio abono: desde 52 CHF reservando pronto'}.</p>` : ''}
      <div class="row"><div class="f"><label for="t-price">Transporte real (CHF)</label><input id="t-price" data-vsave="price:${t.id}" type="text" inputmode="decimal" value="${c.real ? String(c.lo).replace('.', ',') : ''}" placeholder="Por persona"></div><div class="f"><label for="t-nights">Noches fuera</label><input id="t-nights" data-vsave="nights:${t.id}" type="text" inputmode="numeric" value="${t.nights}"></div></div></div>
    <h2>Fecha y notas</h2><div class="card"><div class="f"><label for="t-date">Primer día (orientativo)</label><input id="t-date" data-vsave="date:${t.id}" type="date" value="${t.date}"></div>${t.date ? `<button class="btn" data-act="v-nodate" data-id="${t.id}">Dejar sin fecha</button>` : ''}
      <div class="f" style="margin-top:14px"><label for="t-note">Notas: alojamiento, reservas, ideas</label><textarea id="t-note" data-vsave="note:${t.id}">${esc(val('note:' + t.id, ''))}</textarea></div></div>
    ${ix > 0 ? `<button class="btn" data-act="v-join" data-id="${t.id}">Unir con la salida anterior</button>` : ''}`;
}
const link = p => ({ lausanne: 'Lausanne', geneve: 'Genève', flueli: 'Flüeli-Ranft', interlaken: 'Interlaken-West', charrot: 'Charrot', brunig: 'Brünig-Hasliberg' }[p] || place(p));
function dayHtml(d) {
  const s = d.s, ds = days(), i = ds.findIndex(x => x.id === d.id), cut = isCut(d.id), t = trips().find(x => x.days.some(y => y.id === d.id)), dt = dateOf(t, t.days.findIndex(y => y.id === d.id)), mid = PLACES[d.via[Math.floor(d.via.length / 2)]];
  return `<div class="post"><span>${place(from(d))}</span><span>${place(to(d))}</span></div><div class="facts"><div><b>${d.part ? '~' : ''}${d.km}</b> km</div><div><b>${d.part ? '~' : ''}${fMin(d.min)}</b></div><div>${d.part ? 'Media etapa' : `<b>↑ ${s.up == null ? '?' : s.up}</b> ↓ ${s.down == null ? '?' : s.down} m`}</div></div>
    ${d.part ? `<p class="soft small">Km y tiempo de media etapa calculados por mí a partir de la etapa ${s.n} completa (${s.km} km, ${fMin(s.min)}, ↑ ${s.up} m, ↓ ${s.down} m).</p>` : ''}
    ${season(d, dt) ? '' : `<div class="note">En la fecha prevista está fuera de temporada.</div>`}
    <div class="card"><div class="line"><span>Etapa oficial</span><b>${s.n} de 20</b></div><div class="line"><span>Temporada</span><b>${seasonTxt(s.season)}</b></div>${d.via.length > 2 ? `<div class="line"><span>Pasa por</span><b>${d.via.slice(1, -1).map(place).join(', ')}</b></div>` : ''}<div class="line"><span>Salida</span><b>${t.n}${dt ? ', ' + fDay(dt) : ''}</b></div></div>
    ${s.notes.map(n => `<div class="note">${esc(n)}</div>`).join('')}
    <button class="btn main" data-act="v-done" data-id="${d.id}">${done(d) ? '✓ Hecha (toca para desmarcar)' : 'Marcar como hecha'}</button>
    <a class="btn" href="https://schweizmobil.ch/en/hiking-in-switzerland/route-4/stage-${pad(s.n)}" target="_blank" rel="noopener">Ver el recorrido exacto en SchweizMobil</a>
    ${s.split ? `<button class="btn" data-act="v-split" data-n="${s.n}">${isSplit(s) ? 'Volver a hacerla en un día' : `Partir en dos días, parando en ${place(s.split)}`}</button>` : ''}
    ${i > 0 ? `<button class="btn" data-act="v-cut" data-id="${d.id}">${cut ? 'Unir con la salida anterior' : 'Empezar aquí otra salida'}</button>` : ''}`;
}
function viewDinero() {
  const ts = trips(), sum = f => ts.reduce((a, t) => a + f(t.cost), 0), lo = sum(c => c.lo), hi = sum(c => c.hi), open = ts.some(t => t.cost.open), ext = sum(c => c.stay + c.food), miss = ts.filter(t => t.cost.miss.length).length;
  return `<p class="lead">Para hacerse a la idea. Todo por persona, en 2.ª clase.</p><div class="card"><div class="line"><span>Transporte</span><b>${range(lo, hi, open)}</b></div><div class="line"><span>Alojamiento (${plur(ts.reduce((a, t) => a + t.nights, 0), 'noche', 'noches')})</span><b>${sum(c => c.stay)} CHF</b></div>${foodCost() ? `<div class="line"><span>Comida</span><b>${sum(c => c.food)} CHF</b></div>` : ''}
    <div class="line total"><span>Por persona</span><b>${range(lo + ext, hi + ext, open)}</b></div><div class="line"><span>Los dos</span><b>${range(2 * (lo + ext), 2 * (hi + ext), open)}</b></div>${miss ? `<p class="warn">No incluye trayectos sin comprobar en ${plur(miss, 'salida', 'salidas')}.</p>` : ''}</div>
    <h2>Con qué se calcula</h2><div class="card"><p class="lab">¿Tenéis medio abono (demi-tarif)?</p><div class="seg"><button data-act="v-half" data-v="1" aria-pressed="${half()}">Sí</button><button data-act="v-half" data-v="0" aria-pressed="${!half()}">No</button></div>
    <div class="row"><div class="f"><label for="p-night">Noche (CHF)</label><input id="p-night" data-vsave="set:night" type="text" inputmode="numeric" value="${nightCost()}"></div><div class="f"><label for="p-food">Comida al día (CHF)</label><input id="p-food" data-vsave="set:food" type="text" inputmode="numeric" value="${foodCost()}"></div></div><p class="soft small" style="margin:0">Los 50 CHF por noche son un supuesto: cambiadlo. En los albergues de peregrinos que he encontrado la noche va de 20 a 50 CHF.</p></div>
    <h2>Por salida</h2><div class="card">${ts.map(t => `<button class="item" data-act="v-trip" data-id="${t.id}"><span class="cdot">${t.n}</span><span class="txt"><b>${place(t.start)} – ${place(t.end)}</b><span>Transporte: ${costTxt(t.cost)}</span>${t.nights ? `<span>${plur(t.nights, 'noche', 'noches')}: ${t.cost.stay} CHF</span>` : '<span>Se duerme en casa</span>'}</span></button>`).join('')}</div>
    <p class="soft small">Precios de SBB (abonos de un día) y de Omio, Virail y una tabla de tarifas de 2024 (trayectos cercanos), consultados el 1 de enero de 2027. Compra siempre mirando el precio del día.</p>`;
}

const SUBS = [['ruta', 'Ruta'], ['salidas', 'Salidas'], ['dinero', 'Presupuesto']];
const view = () => `<div class="cam"><h1>ViaJacobi</h1><div class="seg">${SUBS.map(s => `<button data-act="v-sub" data-v="${s[0]}" aria-pressed="${s[0] === sub}">${s[1]}</button>`).join('')}</div>${{ ruta: viewRuta, salidas: viewSalidas, dinero: viewDinero }[sub]()}</div>`;
const mount = () => { if (!sheet && sub === 'ruta') mountMap($('#main'), null); };
/* Aviso en «Hoy»: si la próxima salida es en 14 días o menos, o cuando ya ha pasado la carrera */
function today14() {
  const t = trips().find(x => !x.done); if (!t) return '';
  const n = t.date ? diff(today(), t.date) : null;
  return today() > RACE_DATE || (n != null && n >= -2 && n <= 14) ? `<div class="cam"><h2>ViaJacobi: próxima salida</h2>${tripRow(t)}</div>` : '';
}
function show(s) {
  const t = s.trip && trips().find(x => x.id === s.trip), d = s.day && days().find(x => x.id === s.day);
  if (!t && !d) { sheet = null; closeSheet(); return render(); }
  const old = $('#sheet .panel'), top = s.keep && old ? old.scrollTop : 0; s.keep = false; sheet = s;
  openSheet(t ? `Salida ${t.n}` : `Etapa ${d.s.n}${d.part ? (d.part === 1 ? ', primera mitad' : ', segunda mitad') : ''}`, `<div class="cam">${t ? tripHtml(t) : dayHtml(d)}</div>`);
  if (t) mountMap($('#sheet'), t.days.map(x => x.id)); $('#sheet .panel').scrollTop = top;
}
/* true = la hoja abierta era de ViaJacobi y ya está resuelta */
function close() { if (!sheet) return false; const back = sheet.back; sheet = null; if (back) show({ trip: back }); else { closeSheet(); render(); } return true; }
const refresh = () => { if (sheet) { sheet.keep = true; show(sheet); } else render(); };
const act = {
  sub(b) { sub = b.dataset.v; render(); }, trip(b) { show({ trip: b.dataset.id }); }, day(b) { show({ day: b.dataset.id, back: sheet && sheet.trip }); },
  done(b) { const k = 'done:' + b.dataset.id, v = !val(k, false); change(k, v); refresh(); toast(v ? 'Etapa hecha' : 'Pendiente de nuevo'); },
  split(b) { const s = STAGES[b.dataset.n - 1], v = !isSplit(s); change('split:' + s.n, v); if (!v && sheet && sheet.day) sheet.day = 's' + s.n; refresh(); toast(v ? `Partida en ${place(s.split)}` : 'Etapa en un solo día'); },
  cut(b) { const id = b.dataset.id, v = !isCut(id); change('cut:' + id, v); if (sheet) sheet.back = null; refresh(); toast(v ? 'Nueva salida creada' : 'Salidas unidas'); },
  join(b) { const ts = trips(), i = ts.findIndex(t => t.id === b.dataset.id); change('cut:' + b.dataset.id, false); show({ trip: ts[i - 1].id }); toast('Salidas unidas'); },
  nodate(b) { change('date:' + b.dataset.id, ''); refresh(); }, half(b) { change('set:half', b.dataset.v === '1'); render(); },
  zoom(b) { const el = b.closest('.map'), z = Math.max(7, Math.min(15, map.z + +b.dataset.v)), f = 2 ** (z - map.z); map.z = z; map.cx *= f; map.cy *= f; drawMap(el, el._hot); }
};
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.vsave; if (!k) return; const type = k.split(':')[0]; let v = t.value.trim();
  if (type === 'date') { if (v && !isDate(v)) return; } else if (type !== 'note') { if (v === '') v = null; else { v = +v.replace(',', '.'); if (!(v >= 0 && v <= 9999) || (type === 'nights' && (v % 1 || v > 30))) { toast('Escribe un número válido.'); refresh(); return; } } }
  change(k, v); if (type !== 'note') setTimeout(() => { refresh(); toast('Guardado'); }, 0); else toast('Guardado');
});
addEventListener('resize', () => { const el = document.querySelector('#sheet .map') || document.querySelector('#main .map'); if (el && el.clientWidth) drawMap(el, el._hot); });
/* Validación de un elemento guardado o recibido */
function cleanItem(id, r) { const k = id.slice(4); if (!KEY.test(k) || !(r.updated >= 0 && r.updated < 9e15)) return null; const v = cleanVal(k, r.v === undefined ? null : r.v); return v === undefined ? null : { id, updated: r.updated, v }; }
/* Etapa prevista para una fecha: la usa el menú */
function dayOn(d) { for (const t of trips()) { const i = t.date ? diff(t.date, d) : -1; if (i >= 0 && i < t.days.length) return t.days[i]; } return null; }
return { view, mount, today14, close, act, cleanItem, dayOn, label: d => `${place(from(d))} – ${place(to(d))}`, isDone: done, toggle(id) { change('done:' + id, !val('done:' + id, false)); }, doneDays: () => trips().reduce((a, t) => a.concat(t.days.map((d, i) => ({ d, date: dateOf(t, i) })).filter(x => done(x.d)).map(x => ({ t: `${place(from(x.d))} – ${place(to(x.d))}`, date: x.date }))), []), progress() { const ds = days(); return [ds.filter(done).reduce((a, d) => a + d.km, 0), ds.reduce((a, d) => a + d.km, 0)]; } };
})();
