/* Menú y medidas dentro de La Foulée.
   «men:…» = cambios del menú y compra: comunes, se mezclan con los de la otra persona.
   «bio:…» y «body:…» = datos y medidas de cada uno: van a tu copia privada y NUNCA al enlace compartido. */
const Menu = (() => {
  /* ───── alimentos: nombre, kcal, proteína, hidratos, grasa por 100 g (en crudo o seco, aproximados), papel, [g por unidad, singular, plural] ───── */
  const FOODS = {
    pollo: ['Pechuga de pollo', 110, 23, 0, 1.5, 'P'], pavo: ['Pechuga de pavo', 107, 23.5, 0, 1.2, 'P'], ternera: ['Ternera magra', 125, 21.5, 0, 4.5, 'P'], merluza: ['Merluza', 80, 17, 0, 1.5, 'P'], blanco: ['Pescado blanco', 80, 18, 0, 0.8, 'P'], lubina: ['Lubina o dorada', 100, 19, 0, 2.7, 'P'], salmon: ['Salmón', 200, 20, 0, 13, 'P'], atun: ['Atún al natural', 110, 25, 0, 1, 'P'],
    huevo: ['Huevo', 145, 12.5, 0.7, 10, 'E', [50, 'huevo', 'huevos']], clara: ['Claras', 50, 11, 0.7, 0.2, 'P', [33, 'clara', 'claras']], skyr: ['Skyr 0 %', 62, 11, 4, 0.2, 'P'], yogur: ['Yogur 0 %', 45, 5, 6, 0.2, 'L'], leche: ['Leche', 47, 3.3, 4.8, 1.6, 'L'],
    avena: ['Avena', 370, 13, 60, 7, 'C'], pan: ['Pan integral', 240, 9, 42, 3, 'C', [40, 'rebanada', 'rebanadas']], arroz: ['Arroz (en seco)', 350, 7, 78, 0.7, 'C'], pasta: ['Pasta (en seco)', 355, 12.5, 71, 1.5, 'C'], patata: ['Patata', 77, 2, 17, 0.1, 'C'], boniato: ['Boniato', 86, 1.6, 20, 0.1, 'C'],
    calabacin: ['Calabacín', 18, 1.2, 3, 0.3, 'V'], zanahoria: ['Zanahoria', 38, 0.9, 8, 0.2, 'V'], judia: ['Judía verde', 31, 1.8, 5, 0.2, 'V'], esparrago: ['Espárragos', 20, 2.2, 2, 0.1, 'V'], champi: ['Champiñones', 24, 3, 2, 0.3, 'V'], espinaca: ['Espinacas', 23, 2.9, 1.5, 0.4, 'V'], tomate: ['Tomate', 18, 0.9, 3.5, 0.2, 'V'], pepino: ['Pepino', 14, 0.7, 2.5, 0.1, 'V'], lechuga: ['Lechuga', 15, 1.3, 2, 0.2, 'V'], calabaza: ['Calabaza', 26, 1, 6, 0.1, 'V'],
    rojos: ['Frutos rojos', 45, 0.8, 9, 0.4, 'R'], platano: ['Plátano', 90, 1.1, 21, 0.3, 'R', [120, 'plátano', 'plátanos']], kiwi: ['Kiwi o piña', 55, 0.8, 12.5, 0.3, 'R'], nueces: ['Nueces', 655, 15, 7, 65, 'F'], almendras: ['Almendras', 590, 21, 9, 50, 'F'], aguacate: ['Aguacate', 160, 2, 3, 15, 'F'], aceite: ['Aceite de oliva', 900, 0, 0, 100, 'O'], caldo: ['Caldo desgrasado', 5, 0.5, 0.5, 0, 'O']
  };
  const SLOTS = [['des', 'Desayuno'], ['med', 'Media mañana o merienda'], ['com', 'Comida'], ['cen', 'Cena']];
  /* [nombre, ingredientes, 1 = plato del PDF · 0 = variante mía con la misma estructura] */
  const DISH = {
    des: [['Huevos con claras y tostada', { huevo: 100, clara: 99, pan: 40 }, 1], ['Skyr con canela y frutos rojos', { skyr: 250, rojos: 150 }, 1], ['Avena con leche y skyr', { avena: 40, leche: 200, skyr: 100 }, 1], ['Huevos revueltos con aguacate', { huevo: 100, aguacate: 70 }, 1], ['Tostada con huevo y pavo', { pan: 40, huevo: 50, pavo: 60 }, 1], ['Skyr con avena y canela', { avena: 40, skyr: 200 }, 1], ['Tortilla francesa y tostada', { huevo: 100, pan: 40 }, 1],
      ['Tostada con aguacate y huevo', { pan: 40, aguacate: 50, huevo: 50 }, 0], ['Porridge de avena con plátano', { avena: 40, leche: 200, platano: 120 }, 0], ['Yogur con avena y kiwi', { yogur: 200, avena: 40, kiwi: 120 }, 0], ['Tostada con pavo y tomate', { pan: 40, pavo: 70, tomate: 80 }, 0], ['Tortitas de avena y claras', { avena: 40, clara: 99, huevo: 50 }, 0]],
    med: [['Skyr', { skyr: 150 }, 1], ['Pavo con pepino', { pavo: 120, pepino: 150 }, 1], ['Nueces', { nueces: 20 }, 1], ['Yogur', { yogur: 150 }, 1], ['Kiwi o piña', { kiwi: 150 }, 1], ['Almendras', { almendras: 15 }, 1], ['Yogur con fruta', { yogur: 150, kiwi: 120 }, 1], ['Plátano', { platano: 120 }, 0], ['Skyr con frutos rojos', { skyr: 150, rojos: 100 }, 0], ['Huevo duro', { huevo: 50 }, 1], ['Tostada con pavo', { pan: 40, pavo: 50 }, 0]],
    com: [['Pollo a la plancha con arroz y calabacín', { pollo: 160, arroz: 50, calabacin: 200, aceite: 8 }, 1], ['Pavo salteado con patata y judía verde', { pavo: 160, patata: 220, judia: 180, aceite: 8 }, 1], ['Ternera con arroz y calabacín', { ternera: 150, arroz: 50, calabacin: 200, aceite: 8 }, 1], ['Pavo con arroz y zanahoria', { pavo: 160, arroz: 50, zanahoria: 150, aceite: 8 }, 0], ['Pollo con patata, zanahoria y calabacín', { pollo: 160, patata: 220, zanahoria: 100, calabacin: 120, aceite: 8 }, 1], ['Ternera con patata asada y ensalada', { ternera: 150, patata: 220, lechuga: 80, tomate: 120, aceite: 8 }, 1], ['Comida flexible', null, 1],
      ['Pasta con atún y tomate', { atun: 120, pasta: 60, tomate: 200, aceite: 8 }, 0], ['Salmón con patata y espárragos', { salmon: 130, patata: 220, esparrago: 180, aceite: 3 }, 0], ['Ternera con boniato y judía verde', { ternera: 150, boniato: 200, judia: 180, aceite: 8 }, 0], ['Pollo con pasta y calabacín', { pollo: 150, pasta: 60, calabacin: 200, aceite: 8 }, 0], ['Pescado blanco con arroz y zanahoria', { blanco: 190, arroz: 50, zanahoria: 150, aceite: 8 }, 1],
      ['Ensalada de pasta con pollo y tomate', { pollo: 150, pasta: 60, tomate: 150, lechuga: 60, aceite: 8 }, 0], ['Bol de arroz con salmón y pepino', { salmon: 130, arroz: 50, pepino: 120, zanahoria: 60, aceite: 3 }, 0], ['Ensalada de patata, atún y huevo', { atun: 100, huevo: 50, patata: 220, tomate: 120, judia: 100, aceite: 8 }, 0], ['Tortilla de patata al horno con ensalada', { huevo: 100, clara: 66, patata: 220, lechuga: 80, tomate: 100, aceite: 8 }, 0], ['Arroz con pavo y champiñones', { pavo: 160, arroz: 50, champi: 180, aceite: 8 }, 0], ['Hamburguesa casera de ternera con boniato', { ternera: 150, boniato: 200, lechuga: 80, tomate: 100, aceite: 8 }, 0], ['Bocadillo de pollo, tomate y lechuga', { pollo: 130, pan: 80, tomate: 100, lechuga: 50, aceite: 5 }, 0], ['Pasta con salmón y espinacas', { salmon: 110, pasta: 60, espinaca: 150, aceite: 3 }, 0], ['Crema de calabaza y pollo con patata', { pollo: 160, calabaza: 250, patata: 150, aceite: 8 }, 0], ['Merluza con patata y judía verde', { merluza: 200, patata: 220, judia: 180, aceite: 8 }, 0], ['Wok de ternera con verduras y arroz', { ternera: 150, arroz: 50, calabacin: 120, zanahoria: 80, aceite: 8 }, 0], ['Pavo asado con boniato y espárragos', { pavo: 160, boniato: 200, esparrago: 180, aceite: 8 }, 0]],
    cen: [['Merluza al horno con espárragos y zanahoria', { merluza: 190, esparrago: 180, zanahoria: 80, aceite: 5 }, 1], ['Tortilla con claras y champiñones', { huevo: 50, clara: 132, champi: 200, aceite: 5 }, 1], ['Pollo al curry suave con crema de calabacín', { pollo: 150, calabacin: 300, aceite: 5 }, 1], ['Lubina o dorada con judía verde', { lubina: 180, judia: 200, aceite: 5 }, 1], ['Revuelto de claras, huevo y espinacas', { huevo: 50, clara: 132, espinaca: 200, aceite: 5 }, 1], ['Caldo, pescado blanco y calabacín', { caldo: 300, blanco: 190, calabacin: 200, aceite: 5 }, 1], ['Caldo y pollo a la plancha', { caldo: 300, pollo: 150, tomate: 120, aceite: 5 }, 1], ['Pescado blanco con crema de calabaza', { blanco: 200, calabaza: 300, aceite: 5 }, 1], ['Pavo con espárragos y champiñones', { pavo: 150, esparrago: 180, champi: 120, aceite: 5 }, 0],
      ['Salmón con calabacín a la plancha', { salmon: 130, calabacin: 250, aceite: 3 }, 0], ['Ensalada de pollo y tomate', { pollo: 150, lechuga: 100, tomate: 150, pepino: 80, aceite: 8 }, 0], ['Tortilla de espinacas con tomate', { huevo: 100, clara: 66, espinaca: 150, tomate: 100, aceite: 5 }, 0], ['Crema de calabaza y huevos a la plancha', { calabaza: 300, huevo: 100, aceite: 5 }, 0], ['Hamburguesa de pavo con ensalada', { pavo: 150, lechuga: 80, tomate: 120, aceite: 5 }, 0], ['Merluza en papillote con calabacín y zanahoria', { merluza: 190, calabacin: 150, zanahoria: 80, aceite: 5 }, 0], ['Ensalada de atún, huevo y judía verde', { atun: 100, huevo: 50, judia: 180, tomate: 100, aceite: 5 }, 0], ['Brochetas de pollo y calabacín', { pollo: 150, calabacin: 220, tomate: 80, aceite: 5 }, 0], ['Sopa de pollo y zanahoria', { caldo: 300, pollo: 130, zanahoria: 100, calabacin: 100, aceite: 3 }, 0]]
  };
  /* Los platos nuevos van siempre AL FINAL de su lista: los índices guardados no cambian.
     Tres propuestas por fase: [desayunos, entre horas, comidas, cenas], de lunes a domingo.
     Cada carácter es la posición del plato en su lista de DISH (0–9, a = 10, b = 11…). */
  const STYLES = [['Clásica', 'La del PDF o la más parecida: plancha, horno y guarnición.'], ['Rápida', 'Ensaladas, bocadillos y platos para llevar o dejar hechos.'], ['Variada', 'Más pescado, cremas, boles y recetas distintas.']];
  const WEEKS = {
    suave: [['6150423', '3150620', '9871ab6', '7480231'], ['95a925b', '3a05730', '0c7eif6', 'ab4fdh1'], ['71840b6', '8236150', 'd9jm8n6', '7g9c3eb']],
    carrera: [['0284526', '7073470', '0134b26', '0625e81'], ['9a9a8a5', '37a0777', 'c7iae06', 'h1gd64b'], ['8b84286', '6748770', 'dnml3a6', '79eg502']],
    b1: [['0123456', '0123450', '0123456', '0123456'], ['a519a5b', '03a9530', '3e0cf76', 'dh4abf1'], ['17b4026', '8241650', 'bh8gnl6', '9c7e3g2']],
    b2: [['0204156', '0920530', '1042536', '3051472'], ['5a9b50a', '0a31930', 'c0fe716', '4dfha1b'], ['3b17246', '8521640', 'n8mdkh6', 'e79g2c3']],
    b3: [['5050201', '3093091', '1402b56', '0175364'], ['95950ab', '0930930', '0ieac56', 'fbh1d4a'], ['1b5b376', '8396450', 'lgnh8b6', '79ec8g3']],
    man: [['2086524', '6727650', '0a42816', '0231657'], ['98a95b8', 'a763a70', '7cief06', 'a1dhf4b'], ['8b72846', '6784620', 'jhdmna6', '9g7e3c8']],
    b4: [['0512046', '0139053', '3154b26', '5043176'], ['a95ab09', '9303a15', 'ec3f0i6', 'hadb4f1'], ['4b137b6', '8291530', 'kldgh96', 'c9e7g82']],
    b5: [['0101022', '3135136', '0b12456', '0481756'], ['5a1905a', '0931903', '0e3lkc6', 'hfa4db1'], ['1b3174b', '8190285', 'kbnl856', 'ce7g953']],
    b6: [['0125046', '6016235', '0254316', '3017256'], ['95a8b50', '7a03960', 'c0ei7f6', 'd4hbaf1'], ['8b74216', '8627410', 'mjkhdn6', '9e8gc73']]
  };
  const SHARE = { des: 0.22, med: 0.1, com: 0.35, cen: 0.28 };
  const START = '2027-01-04', FULL = '2027-03-08';
  const TYPES = { descanso: 'Descanso', entreno: 'Entreno', fuerte: 'Día fuerte' };
  const AVISO = 'Consultad con un médico o dietista antes de empezar si tenéis alguna enfermedad, tomáis medicación, hay embarazo o habéis tenido problemas con la comida.';

  /* ───── fases ───── */
  const wk = d => Math.floor(diff(FULL, d) / 7) + 1;
  function phase(d) {
    if (d < '2027-03-01') return { k: 'suave', m: 'suave', n: 'Suave hasta la carrera', t: 'Déficit pequeño, y ninguno los días fuertes: primero, rendir en los entrenos.', def: 250 };
    if (d < FULL) return { k: 'carrera', m: 'carrera', n: 'Semana de la carrera', t: 'Sin déficit, para llegar con energía.', def: 0 };
    const w = wk(d), b = (n, t, def, low) => ({ k: 'plan', w, m: w === 12 ? 'man' : 'b' + (w <= 4 ? 1 : w <= 8 ? 2 : w <= 11 ? 3 : w <= 16 ? 4 : w <= 20 ? 5 : 6), n: `${n} (semana ${w} de 24)`, t, def, low });
    if (w <= 4) return b('Bloque 1: arranque', 'Proteína en cada comida, verdura abundante e hidratos cerca de la actividad.', 500);
    if (w <= 8) return b('Bloque 2: pérdida sostenida', 'Los días de descanso, doble de verdura en vez del hidrato de la comida.', 500, true);
    if (w <= 11) return b('Bloque 3: gestión de la fatiga', 'Misma estructura. Dormid de 7 a 8 horas.', 500, true);
    if (w === 12) return b('Semana de mantenimiento', 'Descanso del déficit, subiendo arroz, patata, avena y fruta.', 0);
    if (w <= 16) return b('Bloque 4: segundo empujón', 'Raciones recalculadas con vuestro peso de ahora; la proteína no baja.', 500, true);
    if (w <= 20) return b('Bloque 5: recta final', 'Platos con mucho volumen y una comida flexible a la semana.', 500, true);
    if (w <= 24) return b('Bloque 6: salida progresiva', 'Cada semana se come un poco más, hasta el mantenimiento.', Math.max(0, 500 - 125 * (w - 20)));
    return { k: 'fin', m: 'man', n: 'Mantenimiento', t: 'Plan terminado: los mismos hábitos, sin déficit.', def: 0 };
  }

  /* ───── datos ───── */
  const it = k => { const r = items[k]; return r && !r.deleted ? r : null; };
  const bio = () => it('bio:me');
  const bodies = () => Object.values(items).filter(r => !r.deleted && r.id.startsWith('body:')).sort((a, b) => a.date < b.date ? -1 : 1);
  function cleanItem(id, r) {
    if (!/^(men:(opt:\d{4}-\d\d-\d\d|sw:\d{4}-\d\d-\d\d:(des|med|com|cen)|buy:\d{4}-\d\d-\d\d:[a-z]{2,12})|bio:(me|type:\d{4}-\d\d-\d\d)|body:\d{4}-\d\d-\d\d)$/.test(id)) return null;
    const o = { id, updated: num(r.updated, 0, 9e15) || 0 };
    if (r.deleted === true) { o.deleted = true; return o; }
    if (id.startsWith('men:sw')) {
      /* v = plato de la lista · t = plato vuestro, con x = ingredientes para la compra */
      if (typeof r.t === 'string' && r.t.trim()) { o.v = null; o.t = str(r.t.trim(), 120); o.x = str(r.x, 300); return o; }
      const n = num(r.v, 0, DISH[id.slice(-3)].length - 1); if (n == null || n % 1) return null; o.v = n;
    } else if (id.startsWith('men:opt')) { if (![0, 1, 2].includes(r.v)) return null; o.v = r.v; }
    else if (id.startsWith('men:buy')) o.v = r.v === true;
    else if (id.startsWith('bio:type')) { if (!TYPES[r.v]) return null; o.v = r.v; }
    else if (id === 'bio:me') { o.sex = r.sex === 'h' ? 'h' : 'm'; o.year = num(r.year, 1920, 2020); o.height = num(r.height, 120, 230); o.goal = num(r.goal, 30, 250); if (!o.year || !o.height) return null; }
    else { o.date = id.slice(5); if (!isDate(o.date)) return null; o.w = num(r.w, 30, 250); o.waist = num(r.waist, 40, 200); o.fat = num(r.fat, 3, 70); o.mus = num(r.mus, 10, 120); if (o.w == null && o.waist == null) return null; }
    return o;
  }
  const weekOf = d => monday(d);
  /* Media por semana natural, con cuántos pesajes */
  function weekly() { const m = {}; bodies().forEach(b => { if (b.w) (m[weekOf(b.date)] = m[weekOf(b.date)] || []).push(b.w); }); return Object.keys(m).sort().map(k => ({ k, n: m[k].length, v: m[k].reduce((a, x) => a + x, 0) / m[k].length })); }
  const nowW = () => { const b = weekly(); return b.length ? b[b.length - 1].v : null; };

  /* ───── tipo de día: sale de tus sesiones (también si las mueves) y de las salidas de ViaJacobi ───── */
  function dayInfo(d) {
    const ss = onDate(me, d).filter(s => s.plan !== 'tcf' && !s.optional && state(me, s).status !== 'skipped'), hike = ViaJacobi.dayOn(d), o = it('bio:type:' + d);
    const hard = ss.filter(s => s.plan === 'run' && (s.scope === 'series' || s.event || /Tirada/.test(s.title)));
    const gym = d > RACE_DATE && !hike && [1, 2, 4].includes(parse(d).getDay());
    const auto = hike || hard.length ? 'fuerte' : ss.length || gym ? 'entreno' : 'descanso';
    let ex = ss.reduce((a, s) => a + (s.plan === 'str' ? 2 : hard.includes(s) ? 9 : 6.5), 0) + (gym ? 2 : 0) + (hike ? hike.min / 60 * 4 : 0);
    if (o && o.v !== auto) ex = { descanso: 0, entreno: 4, fuerte: 9 }[o.v];
    const why = hike ? `ViaJacobi, ${hike.km} km` : ss.length ? ss.map(s => s.title).join(' + ') : gym ? 'Fuerza, si seguís con lunes, martes y jueves' : 'Sin entreno';
    return { type: o ? o.v : auto, auto, ex, why, hike };
  }

  /* ───── energía: estimación Mifflin-St Jeor + actividad diaria + entreno ───── */
  function energy(d, info) {
    const b = bio(), w = nowW(); if (!b || !w) return null;
    const age = +d.slice(0, 4) - b.year, h = b.height / 100, bmi = w / h / h, gb = b.goal ? b.goal / h / h : null;
    const bmr = 10 * w + 6.25 * b.height - 5 * age + (b.sex === 'h' ? 5 : -161), ex = info.ex * w, keep = bmr * 1.45 + ex;
    let why = '';
    if (age < 18) why = 'Con menos de 18 años la app no aplica déficit.';
    else if (bmi < 18.5 || (gb && gb < 18.5)) why = 'Ese peso queda por debajo del rango saludable (IMC 18,5), así que la app no aplica déficit. Háblalo con un profesional.';
    else if (!b.goal || b.goal >= w) why = b.goal && b.goal < w + 0.5 ? 'Has llegado a tu objetivo: raciones de mantenimiento.' : 'Sin objetivo de bajar peso: raciones de mantenimiento.';
    const want = why || info.type === 'fuerte' ? 0 : phase(d).def;
    /* Suelo de seguridad: nunca por debajo de 1,2 × gasto en reposo + el entreno, ni más de un 20 % de déficit */
    const target = Math.max(keep - want, keep * 0.8, bmr * 1.2 + ex);
    return { keep, target, want, cut: keep - target, prot: 1.8 * Math.min(w, 27 * h * h), why };
  }

  /* ───── menú de un día ───── */
  /* Propuesta elegida para la semana; si no se elige, van rotando */
  const option = w => { const o = it('men:opt:' + w); return o ? o.v : Math.abs(Math.floor(diff(START, w) / 7)) % 3; };
  const edited = (d, slot) => it(`men:sw:${d}:${slot}`);
  const proposed = (d, slot) => parseInt(WEEKS[phase(weekOf(d)).m][option(weekOf(d))][SLOTS.findIndex(x => x[0] === slot)][(parse(d).getDay() + 6) % 7], 36);
  function dishOf(d, slot) { const e = edited(d, slot); if (e && e.t) return { own: true, n: e.t, x: e.x, ing: null }; const ix = e ? e.v : proposed(d, slot), x = DISH[slot][ix]; return { ix, n: x[0], ing: x[1] ? Object.assign({}, x[1]) : null }; }
  const sum = (ing, j) => Object.keys(ing).reduce((a, k) => a + ing[k] * FOODS[k][j] / 100, 0);
  function round(k, g) { const f = FOODS[k]; if (f[6]) return Math.max(1, Math.round(g / f[6][0])) * f[6][0]; return g < 30 ? Math.round(g) : g < 100 ? Math.round(g / 5) * 5 : Math.round(g / 10) * 10; }
  function plan(d) {
    const info = dayInfo(d), en = energy(d, info), ph = phase(d), next = dayInfo(addDays(d, 1));
    const meals = SLOTS.map(([k, n]) => { const x = dishOf(d, k); return { k, n, ix: x.ix, dish: x.n, own: x.own, x: x.x, edited: !!edited(d, k), ing: x.ing, notes: [] }; });
    const get = k => meals.find(m => m.k === k);
    if (ph.low && info.type === 'descanso' && get('com').ing) { const c = get('com'); Object.keys(c.ing).forEach(k => { if (FOODS[k][5] === 'C') delete c.ing[k]; else if (FOODS[k][5] === 'V') c.ing[k] *= 2; }); c.notes.push('Día de descanso: mejor con el doble de verdura en lugar del hidrato.'); }
    if (info.type === 'fuerte') meals.unshift({ k: 'pre', n: info.hike ? 'Para el camino' : 'Cerca del entreno', dish: info.hike ? 'Bocadillo de pavo y plátano' : 'Plátano', ing: info.hike ? { pan: 80, pavo: 60, platano: 120 } : { platano: 120 }, notes: [info.hike ? 'Llevad agua y algo más para picar.' : 'Antes o justo después, como mejor os siente.'] });
    if (info.type === 'fuerte' || next.type === 'fuerte') { const c = get('cen'); if (c.ing) c.ing.patata = (c.ing.patata || 0) + 180; c.notes.push(next.type === 'fuerte' ? 'Añadid patata, arroz o pan: mañana es día fuerte.' : 'Añadid patata, arroz o pan, para recuperar.'); }
    const free = meals.filter(m => !m.ing), fs = free.reduce((a, m) => a + SHARE[m.k], 0), all = () => meals.filter(m => m.ing);
    if (en) {
      const share = fs, P = all().reduce((a, m) => a + Object.keys(m.ing).reduce((q, k) => q + ('P' === FOODS[k][5] ? m.ing[k] * FOODS[k][2] / 100 : 0), 0), 0), rest = all().reduce((a, m) => a + sum(m.ing, 2), 0) - P;
      const mp = P ? Math.max(0.8, Math.min(1.5, (en.prot * (1 - share) - rest) / P)) : 1;
      const scale = (role, f) => all().forEach(m => Object.keys(m.ing).forEach(k => { if (FOODS[k][5] === role) m.ing[k] = Math.max(1, m.ing[k] * f); }));
      scale('P', mp);
      const goal = en.target * (1 - share), C = all().reduce((a, m) => a + Object.keys(m.ing).reduce((q, k) => q + (FOODS[k][5] === 'C' ? m.ing[k] * FOODS[k][1] / 100 : 0), 0), 0), other = all().reduce((a, m) => a + sum(m.ing, 1), 0) - C;
      if (C) scale('C', Math.max(0.6, Math.min(Math.max(1.5, Math.min(2.4, en.target / 1700)), (goal - other) / C)));
      let gap = goal - all().reduce((a, m) => a + sum(m.ing, 1), 0); const extra = {};
      [['platano', 120], ['almendras', 20], ['pan', 80], ['avena', 50], ['nueces', 20], ['platano', 120], ['pan', 80], ['leche', 300], ['avena', 50], ['kiwi', 200], ['pan', 80], ['almendras', 20]].forEach(([k, g]) => { const c = g * FOODS[k][1] / 100; if (gap > c * 0.7) { extra[k] = (extra[k] || 0) + g; gap -= c; } });
      if (Object.keys(extra).length) meals.push({ k: 'ext', n: 'Extra para llegar a tu energía', dish: 'Repartido durante el día', ing: extra, notes: [] });
    }
    all().forEach(m => Object.keys(m.ing).forEach(k => { m.ing[k] = round(k, m.ing[k]); }));
    const tot = j => all().reduce((a, m) => a + sum(m.ing, j), 0), fk = (en ? en.target : 1800) * fs;
    free.forEach(m => { m.kcal = (en ? en.target : 1800) * SHARE[m.k]; });
    return { d, info, en, ph, meals, kcal: tot(1) + fk, prot: tot(2), carb: tot(3), flex: free.length > 0 };
  }
  const amount = (k, g) => { const f = FOODS[k], u = f[6]; if (k === 'aceite') return `Aceite de oliva, ${g} g (${g <= 6 ? '1 cucharadita' : g <= 12 ? '1 cucharada' : '1–2 cucharadas'})`; if (u) { const n = Math.round(g / u[0]); return k === 'pan' ? `Pan integral, ${n} ${n === 1 ? u[1] : u[2]} (${g} g)` : `${n} ${n === 1 ? u[1] : u[2]}`; } return k === 'caldo' ? 'Caldo desgrasado, 1 taza' : `${f[0]}, ${g} g`; };

  /* ───── pantallas ───── */
  let sub = 'semana', day = null, buyX = 1, putting = null;
  const SUBS = [['semana', 'Semana'], ['ideas', 'Ideas'], ['compra', 'Compra'], ['medidas', 'Medidas']];
  const first = () => today() < START ? START : today();
  const nav = (label, step) => `<div class="weeknav"><button class="round" data-act="m-go" data-n="${-step}" aria-label="Anterior" ${addDays(day, -step) < START ? 'disabled' : ''}>‹</button><div><b style="font-size:18px">${label}</b></div><button class="round" data-act="m-go" data-n="${step}" aria-label="Siguiente">›</button></div>`;
  const needBio = () => `<div class="note">Estas son raciones de referencia. Rellena <b>Medidas > Mis datos</b> y apunta tu peso para adaptarlas a ti.</div>`;
  function viewDia() {
    const p = plan(day), { info, en, ph } = p;
    return `<button class="back" data-act="m-sub" data-v="semana">‹ Volver a la semana</button>` + nav(cap(fLong(day)), 1) + `<div class="phase men"><b>${ph.n}.</b> ${ph.t}</div>
      <div class="card"><h3>${TYPES[info.type]}</h3><p class="soft" style="margin:4px 0 10px">${esc(info.why)}</p>${en ? `<div class="mac"><div><b class="num">${Math.round(p.kcal / 10) * 10}</b> kcal aprox.</div>${p.flex ? '' : `<div><b class="num">${Math.round(p.prot)} g</b> proteína</div><div><b class="num">${Math.round(p.carb)} g</b> hidratos</div>`}</div><p class="small soft" style="margin:8px 0 0">${en.why || (en.cut < 20 ? 'Hoy sin déficit.' : `Unas ${Math.round(en.cut / 10) * 10} kcal por debajo de lo que gastas, según una estimación.`)}</p>` : ''}
        <details><summary>Cambiar el tipo de día</summary><div class="pick">${Object.keys(TYPES).map(t => `<button data-act="m-type" data-v="${t}" aria-pressed="${t === info.type}">${TYPES[t]}</button>`).join('')}</div></details></div>
      ${en ? '' : needBio()}
      ${p.meals.map(m => `<div class="card meal"><div class="mt"><span class="soft">${m.n}</span>${DISH[m.k] ? `<button data-act="m-edit" data-d="${day}" data-k="${m.k}">Cambiar plato</button>` : ''}</div><h3>${esc(m.dish)}</h3>${m.ing ? `<ul>${Object.keys(m.ing).map(k => `<li>${amount(k, m.ing[k])}</li>`).join('')}</ul>` : `<p style="margin:6px 0 0">${m.own ? esc(m.x || 'Plato vuestro.') : 'Lo que os apetezca, mejor con algo de proteína y sin alcohol ni fritos.'}${en ? ` Cuenta unas ${Math.round(m.kcal / 50) * 50} kcal.` : ''}</p>`}${m.notes.map(n => `<p class="small soft" style="margin:6px 0 0">${n}</p>`).join('')}</div>`).join('')}
      <p class="small soft">Las cantidades son orientativas. Pesos en crudo o en seco. Café o té al gusto. Sin legumbres, brócoli, coliflor ni ajo.</p>`;
  }
  function viewSemana() {
    const w = weekOf(day), a = parse(w), b = parse(addDays(w, 6));
    const o = option(w), n = edits(w).length, ph = phase(w);
    return nav(`${a.getDate()} ${MESES[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MESES[b.getMonth()].slice(0, 3)}`, 7) + `<div class="phase men"><b>${ph.n}.</b> ${ph.t}</div>
      <p class="lab" style="margin-top:14px">Propuesta para esta semana</p><div class="seg" style="margin-bottom:6px">${STYLES.map((x, i) => `<button data-act="m-opt" data-v="${i}" aria-pressed="${i === o}">${x[0]}</button>`).join('')}</div><p class="small soft">${STYLES[o][1]} Toca cualquier plato para cambiarlo.</p>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(w, i), p = plan(d); return `<div class="card wday ${d === today() ? 'now' : ''}"><div class="mt"><b>${cap(fShort(d))} <span class="tag men">${TYPES[p.info.type]}</span></b><button data-act="m-day" data-d="${d}">Cantidades</button></div>${p.meals.filter(m => DISH[m.k]).map(m => `<button class="wm" data-act="m-edit" data-d="${d}" data-k="${m.k}"><span class="soft">${SHORT[m.k]}</span><span>${esc(m.dish)}${m.edited ? ' <span class="ed">cambiado</span>' : ''}</span></button>`).join('')}${p.meals.filter(m => m.k !== 'ext').reduce((q, m) => q.concat(m.k === 'pre' ? [`${m.n}: ${m.dish.toLowerCase()}.`] : m.notes.map(t => `${SHORT[m.k]}: ${t.charAt(0).toLowerCase() + t.slice(1)}`)), []).map(t => `<p class="small soft wn">${t}</p>`).join('')}</div>`; }).join('')}
      ${n ? `<button class="btn" data-act="m-reset" style="margin-bottom:14px">Deshacer ${n === 1 ? 'el cambio' : `los ${n} cambios`} de esta semana</button>` : ''}
      <div class="card"><h3>Fases</h3><table style="margin-top:8px">${[['4 ene – 28 feb', 'Suave hasta la carrera'], ['1 – 7 mar', 'Semana de la carrera, sin déficit'], ['8 mar – 4 abr', 'Bloque 1: arranque'], ['5 abr – 2 may', 'Bloque 2: pérdida sostenida'], ['3 – 23 may', 'Bloque 3: gestión de la fatiga'], ['24 – 30 may', 'Semana de mantenimiento'], ['31 may – 27 jun', 'Bloque 4: segundo empujón'], ['28 jun – 25 jul', 'Bloque 5: recta final'], ['26 jul – 22 ago', 'Bloque 6: salida progresiva']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
      <details><summary>Hábitos del plan</summary><p>De 8.000 a 10.000 pasos al día, dormir de 7 a 8 horas, 1–2 cucharadas de aceite al día y evitar alcohol, zumos y refrescos azucarados.</p><p>Después de una comida especial, seguid con el menú normal: sin compensar ni saltarse comidas.</p><p>${AVISO}</p></details></div>`;
  }
  const SHORT = { des: 'Desayuno', med: 'Entre horas', com: 'Comida', cen: 'Cena' };
  const edits = w => [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a.concat(SLOTS.filter(x => edited(addDays(w, i), x[0])).map(x => `men:sw:${addDays(w, i)}:${x[0]}`)), []);
  /* Ideas de una fase: los platos de sus tres propuestas. Después, los demás. */
  function ideas(m, slot) { const i = SLOTS.findIndex(x => x[0] === slot), fit = [...new Set(WEEKS[m].map(w => w[i]).join('').split('').map(c => parseInt(c, 36)))]; return { fit, rest: DISH[slot].map((x, j) => j).filter(j => !fit.includes(j)) }; }
  const own = slot => { const seen = {}; return Object.values(items).filter(x => !x.deleted && x.t && x.id.startsWith('men:sw:') && x.id.endsWith(slot)).sort((a, b) => b.updated - a.updated).filter(x => !seen[x.t] && (seen[x.t] = 1)); };
  const TIPS = {
    suave: ['Arroz, pasta, patata o pan en la comida y antes de los días fuertes.', 'Proteína en las cuatro comidas.', 'Si os quedáis con hambre tras correr, comed más: aquí manda el entreno.'],
    carrera: ['Platos conocidos y fáciles de digerir: nada nuevo.', 'Más arroz, pasta y patata de jueves a sábado.', 'El sábado, cena temprana y sencilla.'],
    b1: ['Proteína clara en cada comida y mucha verdura.', 'Una o dos piezas de fruta al día.', 'Hidratos en las comidas cercanas a la actividad.'],
    b2: ['En descanso, doble de verdura en vez del hidrato de la comida.', 'Si algo os hincha: calabacín, zanahoria, patata cocida o judía verde.'],
    b3: ['Cenas ligeras con pescado, tortilla o caldo.', 'Si estáis muy cansados o con mucha hambre, comed como en la semana de mantenimiento.'],
    man: ['Más arroz, patata, avena y fruta, no bollería.', 'Un buen momento para platos que os apetecían.'],
    b4: ['Raciones de hidrato algo menores; la proteína, igual.', 'Verdura abundante para quedar saciados.'],
    b5: ['Platos de mucho volumen: caldos, cremas sin nata, verdura cocida, pescado blanco.', 'Una comida flexible a la semana, sin compensar al día siguiente.'],
    b6: ['Semana 21: una fruta o una cucharada de aceite más al día.', 'Semana 22: más hidrato en la comida de los días de entreno.', 'Semana 23: tostada o patata pequeña en 2–3 cenas.']
  };
  function viewIdeas() {
    const w = weekOf(day), ph = phase(w);
    return nav('Semana del ' + fShort(w), 7) + `<div class="phase men"><b>${ph.n}.</b> ${ph.t}</div><div class="card"><h3>Para esta fase</h3><ul class="tips">${TIPS[ph.m].map(t => `<li>${t}</li>`).join('')}</ul></div>
      <p class="soft">Toca una idea para ponerla en un día de esta semana.</p>${SLOTS.map(([k, n]) => `<h2>${n}</h2><div class="card">${own(k).slice(0, 8).map(x => `<button class="item men" data-act="m-put" data-k="${k}" data-own="${x.id}"><span class="txt"><b>${esc(x.t)}</b><span class="sub">Vuestro</span></span></button>`).join('')}${ideas(ph.m, k).fit.map(j => `<button class="item men" data-act="m-put" data-k="${k}" data-v="${j}"><span class="txt"><b>${DISH[k][j][0]}</b>${DISH[k][j][1] ? `<span class="sub">${Object.keys(DISH[k][j][1]).filter(f => f !== 'aceite').map(f => FOODS[f][0].replace(' (en seco)', '').toLowerCase()).join(', ')}</span>` : ''}</span></button>`).join('')}</div>`).join('')}`;
  }
  /* Cambiar un plato: escribir uno propio o elegir una idea */
  function editSheet(d, k) {
    const cur = dishOf(d, k), e = edited(d, k), id = ideas(phase(weekOf(d)).m, k), row = j => `<button class="item men" data-act="m-set" data-v="${j}"><span class="st ${!cur.own && cur.ix === j ? 'done' : ''}" aria-hidden="true">${!cur.own && cur.ix === j ? '✓' : ''}</span><span class="txt"><b>${DISH[k][j][0]}</b></span></button>`;
    form = { kind: 'dish', d, k };
    openSheet(`${SHORT[k]}, ${fShort(d)}`, `<div class="card"><p class="soft small" style="margin:0">Ahora</p><h3>${esc(cur.n)}</h3>${e ? '<button class="btn" data-act="m-unset" style="margin-top:12px">Volver a la propuesta</button>' : ''}</div>
      <div class="card"><h3 style="margin-bottom:10px">Escribir vuestro plato</h3><div class="f"><label for="d-t">Plato</label><input id="d-t" maxlength="120" value="${esc(cur.own ? cur.n : '')}" placeholder="Por ejemplo: marmitako"></div><div class="f"><label for="d-x">Ingredientes para la compra (opcional)</label><textarea id="d-x" maxlength="300" placeholder="Separados por comas">${esc(cur.own ? cur.x : '')}</textarea></div><p class="err" id="d-err" role="alert"></p><button class="btn main men" data-act="m-own">Guardar plato</button></div>
      ${own(k).length ? `<h2>Platos vuestros</h2><div class="card">${own(k).slice(0, 12).map(x => `<button class="item men" data-act="m-set" data-own="${x.id}"><span class="txt"><b>${esc(x.t)}</b></span></button>`).join('')}</div>` : ''}
      <h2>Ideas para esta fase</h2><div class="card">${id.fit.map(row).join('')}</div>${id.rest.length ? `<h2>Otras ideas</h2><div class="card">${id.rest.map(row).join('')}</div>` : ''}`);
  }
  const GROUP = [['Carne, pescado, huevos y lácteos', 'PEL'], ['Verdura', 'V'], ['Fruta', 'R'], ['Arroz, pasta, pan, avena y patata', 'C'], ['Otros', 'FO']];
  function viewCompra() {
    const w = weekOf(day), tot = {}, mine = []; for (let i = 0; i < 7; i++) plan(addDays(w, i)).meals.forEach(m => m.own ? mine.push(m) : m.ing && Object.keys(m.ing).forEach(k => { tot[k] = (tot[k] || 0) + m.ing[k] * buyX; }));
    const q = (k, g) => { const u = FOODS[k][6]; return k === 'caldo' ? `${fNum(Math.round(g / 100) / 10)} l` : u && k !== 'clara' ? plur(Math.ceil(g / u[0]), u[1], u[2]) : g >= 1000 ? `${fNum(Math.ceil(g / 50) / 20)} kg` : `${Math.ceil(g / 10) * 10} g`; };
    return nav('Semana del ' + fShort(w), 7) + `<div class="seg"><button data-act="m-x" data-v="1" aria-pressed="${buyX === 1}">Solo para mí</button><button data-act="m-x" data-v="2" aria-pressed="${buyX === 2}">Para dos</button></div>${buyX === 2 ? '<p class="small soft">«Para dos» es tu ración doble: la app no ve los datos de la otra persona.</p>' : ''}
      ${GROUP.map(([n, r]) => { const ks = Object.keys(tot).filter(k => r.includes(FOODS[k][5])); return ks.length ? `<h2>${n}</h2><div class="card">${ks.map(k => { const on = it(`men:buy:${w}:${k}`), v = !!(on && on.v); return `<button class="item men buy ${v ? 'on' : ''}" data-act="m-buy" data-k="${k}" aria-pressed="${v}"><span class="st ${v ? 'done' : ''}" aria-hidden="true">${v ? '✓' : ''}</span><span class="txt"><b>${FOODS[k][0]}</b></span><span class="num">${q(k, tot[k])}</span></button>`; }).join('')}</div>` : ''; }).join('')}${mine.length ? `<h2>Para vuestros platos</h2><div class="card">${mine.map(m => `<p style="margin:0;padding:8px 0"><b>${esc(m.dish)}:</b> ${esc(m.x || 'sin ingredientes apuntados')}</p>`).join('')}</div>` : ''}<p class="small soft">Cantidades orientativas. No incluye las comidas flexibles.</p>`;
  }
  /* Avisos según la media semanal: semanas cerradas con 2 pesajes o más */
  function advice() {
    const ws = weekly().filter(x => x.n >= 2 && x.k < weekOf(today())), n = ws.length; if (n < 2) return '';
    const a = ws[n - 1], b = ws[n - 2], c = ws[n - 3], cons = (x, y) => diff(x.k, y.k) === 7, en = energy(today(), { type: 'entreno', ex: 2 });
    if (cons(b, a) && b.v - a.v > b.v * 0.01) return 'La última semana has bajado más de un 1 % de tu peso. Es demasiado rápido para entrenar y conservar músculo: come algo más, sobre todo hidratos.';
    if (c && cons(c, b) && cons(b, a) && phase(a.k).k === 'plan' && phase(a.k).def && en && en.cut > 20 && c.v - a.v < 0.5) return 'Dos semanas casi sin cambios. El plan propone añadir 2.000 pasos al día o quitar un puñado de hidrato. Si estás cansado o duermes mal, mejor espera.';
    return '';
  }
  /* Cifras y gráficos: los usan Medidas y Progreso */
  function metrics() {
    const bs = bodies(), b = bio(), ws = weekly(), lw = bs.filter(x => x.w), fat = bs.filter(x => x.w && x.fat), mus = bs.filter(x => x.mus), wa = bs.filter(x => x.waist), dl = (f, l, u) => { const v = l - f; return Math.abs(v) < 0.05 ? 'sin cambios' : `${v > 0 ? '+' : '−'}${fNum(Math.round(Math.abs(v) * 10) / 10)} ${u} desde el inicio`; };
    const stat = (n, v, s) => `<div class="card"><div class="soft small">${n}</div><div class="big num" style="font-size:25px">${v}</div><div class="small soft">${s}</div></div>`, r1 = x => fNum(Math.round(x * 10) / 10), L = a => a[a.length - 1];
    let h = ''; const ad = advice(); if (ad) h += `<div class="note">${ad}</div>`;
    const st = []; if (ws.length) st.push(stat('Peso, media semanal', r1(L(ws).v) + ' kg', dl(ws[0].v, L(ws).v, 'kg'))); if (wa.length) st.push(stat('Cintura', r1(L(wa).waist) + ' cm', dl(wa[0].waist, L(wa).waist, 'cm')));
    const fk = x => x.w * x.fat / 100; if (fat.length) st.push(stat('Grasa', r1(fk(L(fat))) + ' kg', dl(fk(fat[0]), fk(L(fat)), 'kg'))); if (mus.length) st.push(stat('Músculo', r1(L(mus).mus) + ' kg', dl(mus[0].mus, L(mus).mus, 'kg')));
    if (st.length) h += `<div class="two">${st.join('')}</div>`; else h += '<p class="soft">Pésate en ayunas 2 o 3 veces por semana y mide la cintura cada dos semanas. Cuenta la media, no el dato de un día.</p>';
    const chart = (title, series, unit, refs) => { const ys = series.reduce((a, s) => a.concat(s.pts.map(p => p.y)), (refs || []).map(r => r[0])), lo = Math.floor(Math.min(...ys) - 1), hi = Math.ceil(Math.max(...ys) + 1), stp = Math.max(1, Math.ceil((hi - lo) / 5)), tk = []; for (let v = lo; v <= hi; v += stp) tk.push(v); const end = addDays(today(), 7); return `<div class="card"><h3>${title}</h3>${lineChart({ series, from: bs[0].date < START ? bs[0].date : START, to: end < '2027-02-01' ? '2027-02-01' : end, yMin: lo, yMax: hi, ticks: tk, fmt: v => v, refs: refs || [], label: title + ' en ' + unit })}</div>`; };
    if (lw.length) h += chart('Peso (kg)', [{ name: 'Pesajes', color: '#8A96A8', pts: lw.map(x => ({ x: x.date, y: x.w, t: r1(x.w) + ' kg' })) }, { name: 'Media semanal', color: '#0B7F87', pts: ws.map(x => ({ x: addDays(x.k, 3) > today() ? today() : addDays(x.k, 3), y: x.v, t: r1(x.v) + ' kg' })) }], 'kg', b && b.goal && nowW() && !/IMC|18 años/.test((energy(today(), dayInfo(today())) || {}).why || '') ? [[b.goal, 'Meta']] : []);
    const comp = [{ name: 'Grasa', color: '#D9730D', pts: fat.map(x => ({ x: x.date, y: fk(x), t: r1(fk(x)) + ' kg' })) }, { name: 'Músculo', color: '#7A4BD0', pts: mus.map(x => ({ x: x.date, y: x.mus, t: r1(x.mus) + ' kg' })) }].filter(s => s.pts.length);
    if (comp.length) h += chart('Grasa y músculo (kg)', comp, 'kg') + '<p class="small soft">Las básculas de casa estiman la grasa y el músculo, y cambian con el agua y la comida. Mira la tendencia de un mes, siempre con la misma báscula. Los pesos que levantas, en Progreso, son otra buena pista.</p>';
    if (wa.length) h += chart('Cintura (cm)', [{ name: 'Cintura', color: '#0B7F87', pts: wa.map(x => ({ x: x.date, y: x.waist, t: r1(x.waist) + ' cm' })) }], 'cm');
    return h;
  }
  const bodyBtn = `<button class="btn main men" data-act="m-body" style="margin-bottom:14px">Apuntar peso y medidas</button>`;
  /* En Progreso: solo lo tuyo */
  const progress = () => `<h2>Peso y medidas</h2>${metrics()}${bodyBtn}<p class="small soft">Solo lo ves tú. Para corregir un registro, ve a Menú > Medidas.</p>`;
  function viewMedidas() {
    const bs = bodies(), b = bio(), r1 = x => fNum(Math.round(x * 10) / 10);
    let h = bodyBtn + metrics();
    if (bs.length) h += `<h2>Registros</h2><div class="card">${bs.slice().reverse().slice(0, 30).map(x => `<button class="item men" data-act="m-body" data-d="${x.date}"><span class="txt"><b>${cap(fShort(x.date))}</b><span class="sub">${[x.w && r1(x.w) + ' kg', x.waist && 'cintura ' + r1(x.waist) + ' cm', x.fat && 'grasa ' + r1(x.fat) + ' %', x.mus && 'músculo ' + r1(x.mus) + ' kg'].filter(Boolean).join(', ')}</span></span><span class="soft">Editar</span></button>`).join('')}</div>`;
    return h + `<h2>Mis datos</h2><div class="card"><p class="small soft">Sirven para calcular tus raciones. Solo los ves tú: no salen en el enlace que compartes.</p>
      <div class="f"><span class="lab">Sexo (para la fórmula)</span><div class="pick"><button data-act="m-sex" data-v="m" aria-pressed="${!!b && b.sex === 'm'}">Mujer</button><button data-act="m-sex" data-v="h" aria-pressed="${!!b && b.sex === 'h'}">Hombre</button></div></div>
      <div class="row"><div class="f"><label for="b-year">Año de nacimiento</label>${inp('b-year', b && b.year, N)}</div><div class="f"><label for="b-height">Altura (cm)</label>${inp('b-height', b && b.height, N)}</div></div>
      <div class="f"><label for="b-goal">Peso objetivo en kg (en blanco = mantener)</label>${inp('b-goal', b && b.goal ? fNum(b.goal) : '', 'type="text" inputmode="decimal"')}</div><p class="err" id="b-err" role="alert"></p><button class="btn main men" data-act="m-bio">Guardar mis datos</button>
      <p class="small soft" style="margin:12px 0 0">${AVISO}</p></div>`;
  }
  const view = () => { if (!day) day = first(); return `<h1>Menú</h1><div class="seg">${SUBS.map(s => `<button data-act="m-sub" data-v="${s[0]}" aria-pressed="${s[0] === (sub === 'dia' ? 'semana' : sub)}">${s[1]}</button>`).join('')}</div>${{ dia: viewDia, semana: viewSemana, ideas: viewIdeas, compra: viewCompra, medidas: viewMedidas }[sub]()}`; };
  /* Resumen en «Hoy» */
  function todayHtml() { if (today() < START) return ''; const p = plan(today()); return `<h2>Menú de hoy</h2><div class="card"><button class="item men" data-act="m-open"><span class="txt"><b>${TYPES[p.info.type]}</b>${p.meals.filter(m => m.k !== 'ext').map(m => `<span class="sub" style="display:block">${m.k === 'med' ? 'Entre horas' : m.n}: ${esc(m.dish)}</span>`).join('')}</span><span class="soft">Ver</span></button></div>`; }

  function bodySheet(d) {
    const r = it('body:' + d); form = { kind: 'body', orig: r ? d : null };
    const dec = 'type="text" inputmode="decimal"', f = (id, l, v) => `<div class="f"><label for="${id}">${l}</label>${inp(id, v ? fNum(v) : '', dec)}</div>`;
    openSheet('Peso y medidas', `<div class="f"><label for="m-date">Fecha</label>${inp('m-date', d, 'type="date"')}</div>${f('m-w', 'Peso (kg), en ayunas', r && r.w)}${f('m-waist', 'Cintura (cm), cada dos semanas', r && r.waist)}<div class="row">${f('m-fat', 'Grasa (%)', r && r.fat)}${f('m-mus', 'Músculo (kg)', r && r.mus)}</div><p class="small soft">Grasa y músculo, solo si tu báscula los da. Si da el músculo en %, multiplícalo por tu peso y divide entre 100.</p><p class="err" id="m-err" role="alert"></p><button class="btn main men" data-act="m-savebody">Guardar</button>${r ? '<button class="btn danger" data-act="m-delbody">Borrar</button>' : ''}`);
  }
  const dval = id => { const v = val(id).replace(',', '.'); return v === '' ? null : /^\d*\.?\d+$/.test(v) ? +v : NaN; };
  function setDish(d, k, ds) { const o = ds.own && it(ds.own), id = `men:sw:${d}:${k}`; if (o) put(id, { t: o.t, x: o.x }); else if (+ds.v === proposed(d, k)) { if (it(id)) removeItem(id); } else put(id, { v: +ds.v }); }
  let sexPick = null;
  const act = {
    sub(b) { sub = b.dataset.v; render(); }, go(b) { day = addDays(day, +b.dataset.n); if (day < START) day = START; render(); }, day(b) { day = b.dataset.d; sub = 'dia'; render(); scrollTo(0, 0); },
    open() { day = first(); sub = 'semana'; tab = 'menu'; render(); scrollTo(0, 0); },
    type(b) { const a = dayInfo(day).auto; put('bio:type:' + day, b.dataset.v === a ? { deleted: true } : { v: b.dataset.v }); render(); },
    opt(b) { put('men:opt:' + weekOf(day), { v: +b.dataset.v }); softRender(); },
    edit(b) { editSheet(b.dataset.d, b.dataset.k); },
    set(b) { setDish(form.d, form.k, b.dataset); closeSheet(); render(); toast('Plato cambiado'); },
    unset() { removeItem(`men:sw:${form.d}:${form.k}`); closeSheet(); render(); toast('Vuelve la propuesta'); },
    own() { const t = val('d-t'); if (!t) { $('#d-err').textContent = 'Escribe el nombre del plato.'; return; } put(`men:sw:${form.d}:${form.k}`, { t, x: val('d-x') }); closeSheet(); render(); toast('Plato guardado'); },
    reset() { const w = weekOf(day), ks = edits(w); confirmSheet('Deshacer cambios', `Vuelve la propuesta «${STYLES[option(w)][0]}» completa en esta semana, también para la otra persona.`, 'Deshacer', 'm-resetok'); form = { kind: 'reset', ks }; },
    resetok() { form.ks.forEach(removeItem); closeSheet(); render(); toast('Semana restaurada'); },
    put(b) { putting = { k: b.dataset.k, ds: Object.assign({}, b.dataset) }; const w = weekOf(day); openSheet('¿Qué día?', [0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(w, i); return `<button class="btn" data-act="m-putok" data-d="${d}" style="flex-direction:column;gap:2px"><span>${cap(fLong(d))}</span><span class="small soft" style="font-weight:400">Ahora: ${esc(dishOf(d, putting.k).n)}</span></button>`; }).join('')); },
    putok(b) { setDish(b.dataset.d, putting.k, putting.ds); closeSheet(); toast(`Puesto el ${fShort(b.dataset.d)}`); render(); },
    x(b) { buyX = +b.dataset.v; render(); }, buy(b) { const k = `men:buy:${weekOf(day)}:${b.dataset.k}`, c = it(k); put(k, { v: !(c && c.v) }); render(); },
    body(b) { bodySheet(b.dataset.d || today()); },
    savebody() {
      const d = val('m-date'), o = { w: dval('m-w'), waist: dval('m-waist'), fat: dval('m-fat'), mus: dval('m-mus') }, bad = t => { $('#m-err').textContent = t; }, R = { w: [30, 250, 'El peso va de 30 a 250 kg.'], waist: [40, 200, 'La cintura va de 40 a 200 cm.'], fat: [3, 70, 'La grasa va de 3 a 70 %.'], mus: [10, 120, 'El músculo va de 10 a 120 kg.'] };
      if (!isDate(d) || d > today()) return bad('Elige una fecha que no sea futura.');
      for (const k in R) if (o[k] !== null && !(o[k] >= R[k][0] && o[k] <= R[k][1])) return bad(R[k][2]);
      if (o.w === null && o.waist === null) return bad('Apunta al menos el peso o la cintura.');
      if (o.mus !== null && o.w !== null && o.mus >= o.w) return bad('El músculo no puede pesar más que tú. ¿Lo has puesto en %?');
      if (form.orig && form.orig !== d) removeItem('body:' + form.orig); put('body:' + d, o); closeSheet(); render(); toast('Guardado');
    },
    delbody() { removeItem('body:' + form.orig); closeSheet(); render(); toast('Borrado'); },
    sex(b) { sexPick = b.dataset.v; [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); },
    bio() {
      const bad = t => { $('#b-err').textContent = t; }, sx = sexPick || (bio() || {}).sex, y = dval('b-year'), h = dval('b-height'), g = dval('b-goal');
      if (!sx) return bad('Elige mujer u hombre: la fórmula los calcula distinto.'); if (!(y >= 1920 && y <= 2020 && y % 1 === 0)) return bad('Escribe tu año de nacimiento, con 4 cifras.'); if (!(h >= 120 && h <= 230)) return bad('Escribe tu altura en centímetros, por ejemplo 168.'); if (g !== null && !(g >= 30 && g <= 250)) return bad('El peso objetivo va en kg.');
      put('bio:me', { sex: sx, year: y, height: h, goal: g }); sexPick = null; document.activeElement.blur(); render();
      const e = energy(today(), dayInfo(today())); toast(e && /IMC|18 años/.test(e.why) ? e.why : nowW() ? 'Raciones adaptadas a ti' : 'Guardado. Ahora apunta tu peso.');
    }
  };
  return { view, todayHtml, progress, act, cleanItem, plan, energy, dayInfo, phase, reset() { day = null; sub = 'semana'; }, _t: { WEEKS, DISH, STYLES } };
})();
