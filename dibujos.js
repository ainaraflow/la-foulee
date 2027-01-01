/* Dibujos propios de los ejercicios de fuerza: posición inicial y final.
   Cada postura se define con ángulos (0 = abajo, 90 = derecha, 180 = arriba) desde la cadera.
   h: cadera · t: tronco · l, L: pierna cercana y lejana [muslo, tibia] · a, A: brazo cercano y lejano [brazo, antebrazo] */
const Dibujos = (() => {
  const T = 27, M = 21, B = 14, rad = a => a * Math.PI / 180, go = ([x, y], a, l) => [x + l * Math.sin(rad(a)), y + l * Math.cos(rad(a))];
  const P = p => p.map(v => v.toFixed(1)).join(' '), line = (pts, c, w) => `<polyline points="${pts.map(P).join(' ')}" stroke="${c}" stroke-width="${w}"/>`;
  const C = '#5B34A8', FAR = '#BFA9E6', INK = '#16213A', BAND = '#E0701A', SEAT = '#B9C3D3';
  const bell = ([x, y], v) => v ? `<path d="M${x} ${y - 5}v10" stroke="${INK}" stroke-width="3"/><path d="M${x - 4} ${y - 6}h8M${x - 4} ${y + 6}h8" stroke="${INK}" stroke-width="5"/>` : `<path d="M${x - 5} ${y}h10" stroke="${INK}" stroke-width="3"/><path d="M${x - 6} ${y - 4}v8M${x + 6} ${y - 4}v8" stroke="${INK}" stroke-width="5"/>`;
  function pose(p) {
    const sh = go(p.h, p.t, T), hd = go(sh, p.nk == null ? p.t : p.nk, 12), leg = l => { const k = go(p.h, l[0], M), f = go(k, l[1], M); return [p.h, k, f]; }, arm = a => { const e = go(sh, a[0], B), q = go(e, a[1], B); return [sh, e, q]; };
    const l = leg(p.l), L = leg(p.L || p.l), a = arm(p.a), A = arm(p.A || p.a), foot = q => p.front ? '' : line([q[2], go(q[2], (p.ft == null ? Math.atan2(q[2][0] - q[1][0], q[2][1] - q[1][1]) * 180 / Math.PI + 90 : p.ft), 6)], 'X', 6), far = p.front ? C : FAR;
    const j = { sh, hand: a[2], Hand: A[2], foot: l[2], Foot: L[2], knee: l[1], hip: p.h };
    return (p.back ? p.back(j) : '') + line(L, far, 6) + foot(L).replace('X', far) + line(A, far, 5) + line([p.h, sh], C, 9) + line(l, '#fff', 9) + line([p.h, sh], C, 9) + line(l, C, 6) + foot(l).replace('X', C) + `<circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="7.5" fill="${C}"/>` + line(a, '#fff', 9) + line(a.slice(0, 2), C, 5) + line(a, C, 5) + (p.top ? p.top(j) : '');
  }
  const band = (a, b) => `<path d="M${P(a)}L${P(b)}" stroke="${BAND}" stroke-width="2.5"/>`, rect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${SEAT}"/>`;
  const chair = (x, y, back) => () => rect(x, y, 20, 5) + rect(x + 1, y, 3, 93 - y) + rect(x + 16, y, 3, 93 - y) + (back ? rect(x, y - 24, 4, 26) : '');
  const ring = ([x, y]) => `<circle cx="${x + 4}" cy="${y}" r="9" stroke="${INK}" stroke-width="3.5"/>`, ball = ([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${INK}"/>`;
  const two = j => bell(j.Hand) + bell(j.hand), one = j => bell(j.hand), st = { h: [50, 50], t: 180, l: [0, 0], a: [0, 0] }, mk = (b, o) => Object.assign({}, b, o);
  const seat = { h: [42, 70], t: 180, l: [88, 2] }, lie = { h: [56, 87], t: -90 }, plank = { h: [46, 71], t: 105, l: [-64, -64], a: [0, 0], ft: 20 };
  const squat = { h: [40, 69], t: 160, l: [95, -14], a: [40, 170] }, hinge = { h: [38, 52], t: 106, l: [10, -10], a: [-22, -22] }, lunge = { h: [48, 67], t: 180, l: [82, -2], L: [-15, -82], a: [0, 0] }, tall = { h: [66, 50], t: 180, l: [0, 0], a: [0, 0] };
  const row = { h: [36, 50], t: 115, l: [2, -2], L: [-22, -14], A: [20, 20], back: chair(64, 67) }, front = { h: [50, 50], t: 180, l: [8, 3], L: [-8, -3], front: true };
  const EX = {
    remo: [mk(row, { a: [0, 0], top: one }), mk(row, { a: [-98, 0], top: one })],
    'press-hombro-goma': [mk(seat, { a: [45, 168], back: j => chair(32, 75)() + band([42, 92], j.hand) }), mk(seat, { a: [160, 178], back: j => chair(32, 75)() + band([42, 92], j.hand) })],
    'press-pecho-goma': [mk(seat, { a: [-25, 95], back: j => chair(32, 75, 1)() + rect(4, 34, 4, 59) + band([7, 50], j.hand) }), mk(seat, { a: [84, 90], back: j => chair(32, 75, 1)() + rect(4, 34, 4, 59) + band([7, 46], j.hand) })],
    'laterales-goma': [mk(front, { a: [14, 6], A: [-14, -6], back: j => band(j.foot, j.hand) + band(j.Foot, j.Hand) }), mk(front, { a: [90, 92], A: [-90, -92], back: j => band(j.foot, j.hand) + band(j.Foot, j.Hand) })],
    'curl-martillo-goma': [mk(st, { a: [4, 14], top: j => band(j.foot, j.hand) }), mk(st, { a: [4, 148], top: j => band(j.foot, j.hand) })],
    triceps: [mk(seat, { a: [162, -62], back: chair(32, 75), top: j => bell(j.hand, 1) }), mk(seat, { a: [168, 178], back: chair(32, 75), top: one })],
    'crunch-inverso': [mk(lie, { l: [178, 95], a: [180, 180], top: j => ball(j.hand) }), mk(lie, { t: -112, nk: -130, l: [172, 100], a: [110, 130], top: j => ball(j.hand) })],
    'plancha-hombro': [plank, mk(plank, { a: [35, -140], A: [0, 0] })],
    'hip-thrust': [{ h: [46, 82], t: -132, l: [122, 4], a: [55, 55], back: () => rect(6, 66, 20, 27), top: j => bell([j.hip[0] + 2, j.hip[1] - 8]) }, { h: [50, 67], t: -90, l: [94, 2], a: [80, 100], back: () => rect(6, 70, 20, 23), top: j => bell([j.hip[0], j.hip[1] - 9]) }],
    bulgara: [{ h: [52, 50], t: 180, l: [12, 5], L: [-14, -76], a: [0, 0], back: chair(8, 78), top: two }, { h: [44, 66], t: 175, l: [72, -4], L: [-12, -118], a: [0, 0], back: chair(8, 78), top: two }],
    goblet: [mk(st, { a: [30, 160], top: j => bell(j.hand, 1) }), mk(squat, { top: j => bell(j.hand, 1) })],
    rumano: [mk(st, { a: [12, 6], top: one }), mk(hinge, { top: one })],
    zancada: [mk(tall, { top: two }), mk(lunge, { top: two })],
    abduccion: [mk(front, { a: [42, -62], A: [-42, 62], top: j => band(j.foot, j.Foot) }), mk(front, { l: [34, 34], a: [42, -62], A: [-42, 62], top: j => band(j.foot, j.Foot) })],
    'dead-bug': [mk(lie, { l: [180, 90], a: [180, 180] }), mk(lie, { l: [98, 98], L: [180, 90], a: [180, 180], A: [-106, -106] })],
    plancha: [{ h: [46, 75], t: 95, l: [-70, -70], a: [0, 90], ft: 20 }],
    'rumano-goma': [mk(st, { a: [12, 6], top: j => band(j.foot, j.hand) }), mk(hinge, { top: j => band(j.foot, j.hand) })],
    'zancada-aro': [mk(tall, { a: [50, 110], top: j => ring(j.hand) }), mk(lunge, { a: [50, 110], top: j => ring(j.hand) })],
    puente: [{ h: [52, 86], t: -90, l: [142, 8], a: [74, 90] }, { h: [49, 71], t: -61, l: [100, 2], a: [84, 90] }],
    maleta: [mk(st, { top: one }), mk(st, { l: [88, 2], L: [0, 0], top: one })],
    final: [mk(squat, { a: [75, 90] }), mk(plank, { l: [62, -58], L: [-64, -64] })]
  };
  /* Ejercicios en el suelo: se recorta el hueco de arriba */
  const TOP = { puente: 44, 'dead-bug': 44, 'crunch-inverso': 40, 'plancha-hombro': 40, plancha: 52, 'hip-thrust': 40 };
  const cache = {};
  function svg(k, label) {
    const e = EX[k]; if (!e) return '';
    if (!cache[k]) { const n = e.length, w = n === 1 ? 104 : 224; cache[k] = `viewBox="0 ${TOP[k] || 0} ${w} ${98 - (TOP[k] || 0)}" fill="none" stroke-linecap="round" stroke-linejoin="round">${e.map((p, i) => `<g transform="translate(${i * 120} 0)"><path d="M2 95H100" stroke="#CBD4E1" stroke-width="2"/>${pose(p)}</g>`).join('')}${n > 1 && k !== 'final' ? `<path d="M105 ${TOP[k] ? 74 : 52}h10m-4-4 4 4-4 4" stroke="#55617A" stroke-width="2"/>` : ''}</svg>`; }
    return `<svg class="dib ${e.length === 1 ? 'uno' : ''}" role="img" aria-label="${label}" ${cache[k]}`;
  }
  return { svg, keys: Object.keys(EX) };
})();
