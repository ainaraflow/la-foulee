/* La Foulée — datos de los planes (copiados de los PDF).
   Aquí NO se guarda nada de lo que registráis: eso vive en localStorage.
   No cambiéis los "id": son la unión entre cada sesión y vuestros resultados.
   Marcas de texto: **negrita**, *cursiva*, [[sim|…]] [[tcf|…]] [[liv|…]] = enlaces. */
const LINKS = {
  tcf: 'https://apprendre.tv5monde.com/fr/tcf',
  sim: 'https://apprendre.tv5monde.com/fr/tcf/simulation-du-tcf',
  liv: 'https://apprendre.tv5monde.com/fr/article/les-livrets-dentrainement-au-tcf-r-avec-tv5monde'
};

const PLAN_START = '2027-01-01';
const EXAM_DATE = '2027-02-27';
const RACE_DATE = '2027-03-07';

const TCF_WEEKS = [
  { n: 1, label: 'Semana 1', range: '4 – 10 de enero', from: '2027-01-04', phase: 'Fase 1: Diagnóstico' },
  { n: 2, label: 'Semana 2', range: '11 – 17 de enero', from: '2027-01-11', phase: 'Fase 1: Base y Formato' },
  { n: 3, label: 'Semana 3', range: '18 – 24 de enero', from: '2027-01-18', phase: 'Fase 2: Intensificación' },
  { n: 4, label: 'Semana 4', range: '25 – 31 de enero', from: '2027-01-25', phase: 'Fase 2: Intensificación' },
  { n: 5, label: 'Semana 5', range: '1 – 7 de febrero', from: '2027-02-01', phase: 'Fase 2: Precisión C1' },
  { n: 6, label: 'Semana 6', range: '8 – 14 de febrero', from: '2027-02-08', phase: 'Fase 3: Simulación Real' },
  { n: 7, label: 'Semana 7', range: '15 – 21 de febrero', from: '2027-02-15', phase: 'Fase 3: Simulación Real' },
  { n: 8, label: 'Semana 8', range: '22 – 27 de febrero', from: '2027-02-22', phase: 'Semana del Examen' }
];

const TCF_SESSIONS = [
  ['2027-01-04', 1, 1, 'Simulacro', 90, 'Diagnóstico inicial completo', 'Realiza el test oficial cronometrado (sin pausas ni diccionario) en el [[sim|Simulador TCF TV5Monde (90 min)]] para detectar vuestro nivel de partida en CO, EL y CE.'],
  ['2027-01-06', 1, 2, 'EL', 45, 'Revisión + Serie n.º 1 (Estructura)', "Anota tus 3 fallos principales del diagnóstico. Después haz *Structure de la langue* de la **Série d'entraînement n°1** en [[tcf|TV5Monde TCF]]."],
  ['2027-01-08', 1, 3, 'CO + CE', 45, 'Serie n.º 1 (Audio y Lectura)', 'Completa *Compréhension orale* y *Compréhension écrite* de la **Série n°1** en [[tcf|TV5Monde TCF]] (o descarga el [[liv|Livret PDF / MP3 N°1]]).'],
  ['2027-01-11', 2, 1, 'CO', 45, 'Series n.º 2 y n.º 3 (Audio)', 'Haz *Compréhension orale* de las **Séries n°2 y n°3** en [[tcf|TV5Monde TCF]]. Reescucha solo los audios fallados para detectar el distractor.'],
  ['2027-01-13', 2, 2, 'EL', 45, 'Series n.º 2 y n.º 3 (Estructura)', 'Haz *Structure de la langue* de las **Séries n°2 y n°3** en [[tcf|TV5Monde TCF]]. Repasa conectores lógicos (*bien que, quoique, malgré*).'],
  ['2027-01-15', 2, 3, 'CE', 50, 'Series n.º 2 y n.º 3 (Lectura)', 'Haz *Compréhension écrite* de las **Séries n°2 y n°3** en [[tcf|TV5Monde TCF]]. Practica leer primero la pregunta y buscar reformulaciones en el texto.'],
  ['2027-01-18', 3, 1, 'CO', 50, 'Series n.º 4 y n.º 5 (Audio)', 'Completa *Compréhension orale* de las **Séries n°4 y n°5** en [[tcf|TV5Monde TCF]] (o usa el [[liv|MP3 N°4 y N°5]]). Fíjate en el tono (ironía, duda).'],
  ['2027-01-20', 3, 2, 'EL', 45, 'Series n.º 4 y n.º 5 (Estructura)', 'Haz *Structure de la langue* de las **Séries n°4 y n°5** en [[tcf|TV5Monde TCF]]. Anota fallos de subjuntivo y frases condicionales.'],
  ['2027-01-22', 3, 3, 'CE', 50, 'Series n.º 4 y n.º 5 (Lectura)', 'Haz *Compréhension écrite* de las **Séries n°4 y n°5** en [[tcf|TV5Monde TCF]]. En cada texto largo, identifica la tesis del autor.'],
  ['2027-01-25', 4, 1, 'Simulacro', 60, 'Series n.º 6 y n.º 7 (CO + EL)', 'Haz del tirón y con cronómetro *Compréhension orale* y *Structure de la langue* de las **Séries n°6 y n°7** en [[tcf|TV5Monde TCF]].'],
  ['2027-01-27', 4, 2, 'Corrección', 45, 'Auditoría de fallos (N°6 y N°7)', 'Comparad juntos cada error y clasificadlo en la tabla inferior (vocabulario, distractor, tiempo o gramática). Repasad las 2 reglas más falladas.'],
  ['2027-01-29', 4, 3, 'CE + Kobo', 50, 'Series n.º 6 y n.º 7 (Lectura)', 'Haz *Compréhension écrite* de las **Séries n°6 y n°7** en [[tcf|TV5Monde TCF]] + 10 min de repaso de *Mes mots* en Kobo.'],
  ['2027-02-01', 5, 1, 'CO', 50, 'Series n.º 8 y n.º 9 (Audio)', 'Haz *Compréhension orale* de las **Séries n°8 y n°9** en [[tcf|TV5Monde TCF]]. Atentos a negaciones matizadas (*ne... guère, ne... que*).'],
  ['2027-02-03', 5, 2, 'EL', 45, 'Series n.º 8 y n.º 9 (Estructura)', 'Haz *Structure de la langue* de las **Séries n°8 y n°9** en [[tcf|TV5Monde TCF]]. Foco en pronombres (*dont, auquel, duquel*).'],
  ['2027-02-05', 5, 3, 'CE', 50, 'Series n.º 8 y n.º 9 (Lectura)', 'Haz *Compréhension écrite* de las **Séries n°8 y n°9** en [[tcf|TV5Monde TCF]]. Descartad opciones con absolutos (*toujours, aucun*).'],
  ['2027-02-08', 6, 1, 'CO + EL', 55, 'Series n.º 10, 11 y 12 (CO + EL)', 'Bloques rápidos de *Compréhension orale* y *Structure de la langue* en [[tcf|TV5Monde TCF]] (o [[liv|Livrets N°10–12]]).'],
  ['2027-02-10', 6, 2, 'CE', 50, 'Series n.º 10, 11 y 12 (Lectura)', 'Haz *Compréhension écrite* de las **Séries n°10, n°11 y n°12** en [[tcf|TV5Monde TCF]] respetando el cronómetro estricto.'],
  ['2027-02-12', 6, 3, 'Repaso', 45, 'Limpieza de puntos ciegos', 'Releed juntos vuestro cuaderno de errores acumulado desde enero. Repetid los ejercicios fallados de las **Séries n°1 a n°6** en [[tcf|TV5Monde TCF]].'],
  ['2027-02-15', 7, 1, 'Simulacro', 90, 'Simulacro completo oficial (3 secciones)', 'Realizad el test completo sin interrupciones en el [[sim|Simulador TCF TV5Monde (90 min)]] y anotad la puntuación en la tabla.'],
  ['2027-02-17', 7, 2, 'CO + EL + CE', 50, 'Series n.º 13 y n.º 14', 'Elegid las pruebas donde bajasteis puntos en el simulacro y completadlas en [[tcf|TV5Monde TCF]].'],
  ['2027-02-19', 7, 3, 'CO + Vocab', 45, 'Series n.º 15 y n.º 16 (Audio)', 'Escucha de mantenimiento en [[tcf|TV5Monde TCF]] + repaso ligero de *Mes mots* en Kobo.'],
  ['2027-02-22', 8, 1, 'CO + EL', 35, 'Série n.º 17 (Puesta a punto)', 'Última serie completa (*Compréhension orale* y *Structure*) en [[tcf|TV5Monde TCF]] para activar el oído sin cansarse.'],
  ['2027-02-24', 8, 2, 'CE + Notas', 30, 'Série n.º 17 (Lectura) y repaso', '*Compréhension écrite* en [[tcf|TV5Monde TCF]] + vistazo final a la hoja de conectores y errores.'],
  ['2027-02-26', 8, 3, 'Logística', 15, 'Descanso y preparación', 'Prepara documento de identidad, convocatoria, bolígrafos y horarios de traslado. Duerme bien; al día siguiente es el examen (**Sáb 27 feb**).']
].map(([date, week, day, focus, min, title, task]) =>
  ({ id: `tcf-s${week}-d${day}`, plan: 'tcf', date, week, day, focus, min, title, task }));

/* Sesiones en las que interesa el cuaderno de errores o que corresponden a una fila del «Registro de Simulacros» */
const TCF_TEST_TYPES = ['Diagnóstico (Sem. 1)', 'Simulacro parcial (Sem. 4)', 'Simulacro completo (Sem. 7)', 'Prueba extra opcional', 'Serie de práctica', 'Examen oficial'];
const TCF_TEST_OF = { 'tcf-s1-d1': 0, 'tcf-s4-d1': 1, 'tcf-s7-d1': 2, 'tcf-examen': 5 };
const TCF_NOTEBOOK = ['tcf-s1-d2', 'tcf-s4-d2', 'tcf-s6-d3', 'tcf-s8-d2'];
const ERROR_CAUSES = ['Distractor', 'Vocabulario', 'Gramática', 'Tiempo'];

const EXAM_SESSION = { id: 'tcf-examen', plan: 'tcf', date: EXAM_DATE, week: 8, focus: 'Examen', title: 'Examen TCF', task: 'Pruebas: CO · CE · Estructura.', event: true };

const GOLDEN_RULES = [
  ['No te bloquees en una pregunta difícil', 'En el TCF la dificultad es progresiva. Si dudas entre dos opciones, elige la más razonable y pasa a la siguiente para no perder tiempo en las fáciles o intermedias.'],
  ['Cuidado con los literales', 'En niveles B2 y C1, la respuesta correcta suele usar un *sinónimo o reformulación*, mientras que las respuestas trampa repiten exactamente la misma palabra del texto o audio.'],
  ['Aprovecha el margen antes del audio', 'Lee las cuatro opciones mientras suenan las instrucciones para saber exactamente qué información buscar en cuanto empiece la grabación.']
];

const RUN_F1 = 'Fase 1: Readaptación y base';
const RUN_F2 = 'Fase 2: Ritmo específico 5:06–5:12 y afinamiento';
const RUN_WEEKS = [
  { n: 0, label: 'Arr.', range: '1–3 ene', from: '2026-12-28', phase: RUN_F1 },
  { n: 1, label: 'S1', range: '6–10 ene', from: '2027-01-04', phase: RUN_F1 },
  { n: 2, label: 'S2', range: '13–17 ene', from: '2027-01-11', phase: RUN_F1 },
  { n: 3, label: 'S3', range: '20–24 ene', from: '2027-01-18', phase: RUN_F1 },
  { n: 4, label: 'S4', range: '27–31 ene', from: '2027-01-25', phase: RUN_F1 },
  { n: 5, label: 'S5', range: '3–7 feb', from: '2027-02-01', phase: RUN_F2 },
  { n: 6, label: 'S6', range: '10–14 feb', from: '2027-02-08', phase: RUN_F2 },
  { n: 7, label: 'S7', range: '17–21 feb', from: '2027-02-15', phase: RUN_F2 },
  { n: 8, label: 'S8', range: '24–28 feb', from: '2027-02-22', phase: RUN_F2 },
  { n: 9, label: 'S9', range: '3–7 mar', from: '2027-03-01', phase: RUN_F2 }
];

/* [fecha, semana, día, tipo, ritmo (literal), objetivo [de, a] en s/km o null, dónde se mide, pasos (literales), nota (literal)]
   dónde se mide: 'total' = ritmo medio de toda la sesión · 'series' = ritmo medio de las series o bloques */
const RUN_SESSIONS = [
  ['2027-01-01', 0, 'vie', 'Activación Suave', '6:00 – 6:20 /km', [360, 380], 'total', ["25–30' muy suaves", '4×80m progresivos cómodos.'], ''],
  ['2027-01-02', 0, 'sab', 'Rodaje Base', '5:55 – 6:15 /km', [355, 375], 'total', ["40' continuos en llano."], 'Sin mirar ritmo, prioridad sensaciones.'],
  ['2027-01-06', 1, 'mie', 'Carrera Suave + Técnica', '5:55 – 6:15 /km', [355, 375], 'total', ["35' suaves", "10' técnica (skipping suave / braceo Mikel)."], ''],
  ['2027-01-08', 1, 'vie', 'Cuestas Cortas', 'Esfuerzo Z3 / Z4', null, 'series', ["10' cal.", "6×(45\" cuesta suave / 1'15\" bajada andando)", "10' enfr."], ''],
  ['2027-01-09', 1, 'sab', 'Tirada Larga Base', '5:50 – 6:10 /km', [350, 370], 'total', ["50' continuos cómodos en terreno llano o pista compacta."], ''],
  ['2027-01-13', 2, 'mie', 'Carrera + Core', '5:55 – 6:15 /km', [355, 375], 'total', ["40' suaves", '3×30" planchas y movilidad de tobillo.'], ''],
  ['2027-01-15', 2, 'vie', 'Cuestas Progresivas', 'Esfuerzo Z4', null, 'series', ["10' cal.", "8×(1' cuesta viva / 1' recup. bajada)", "10' enfr."], ''],
  ['2027-01-16', 2, 'sab', 'Tirada Larga Base', '5:45 – 6:05 /km', [345, 365], 'total', ["55' continuos aeróbicos."], 'Cadencia estable y postura relajada.'],
  ['2027-01-20', 3, 'mie', 'Carrera + Progresivos', '5:50 → 5:00 /km', [300, 350], 'total', ["40' suaves", '5×100m progresivos acelerando (rec. 100m).'], ''],
  ['2027-01-22', 3, 'vie', 'Umbral Suave (Bloques)', '5:15 – 5:25 /km', [315, 325], 'series', ["15' cal.", "3×6' a ritmo controlado (rec. 2' trote)", "10' enfr."], ''],
  ['2027-01-23', 3, 'sab', 'Tirada Progresiva', '5:50 → 5:20 /km', [320, 350], 'total', ["60': 45' suaves", "últimos 15' aumentando ritmo."], ''],
  ['2027-01-27', 4, 'mie', 'Carrera Regenerativa', '6:05 – 6:20 /km', [365, 380], 'total', ["35' muy suaves."], 'Descarga articular (masaje suave gemelos).'],
  ['2027-01-29', 4, 'vie', 'Series Cortas 400m', '5:00 – 5:10 /km', [300, 310], 'series', ["10' cal.", "6×400m ágiles (rec. 1'30\" trote)", "10' enfr."], ''],
  ['2027-01-30', 4, 'sab', 'Rodaje Descarga', '5:55 – 6:10 /km', [355, 370], 'total', ["45' suaves en llano."], 'Cierre de fase de readaptación.'],
  ['2027-02-03', 5, 'mie', 'Carrera Suave + Core', '5:50 – 6:05 /km', [350, 365], 'total', ["45' suaves", "10' rutina core (planchas y puente de glúteo)."], ''],
  ['2027-02-05', 5, 'vie', 'Tempo Umbral (Bloques)', '5:10 – 5:18 /km', [310, 318], 'series', ["15' cal.", "3×8' a ritmo sostenido (rec. 2' trote)", "10' enfr."], ''],
  ['2027-02-06', 5, 'sab', 'Tirada Larga Mixta', '5:45 → 5:15 /km', [315, 345], 'total', ["65': 45' suaves", "20' progresivos acabando cerca de 5:15."], ''],
  ['2027-02-10', 6, 'mie', 'Series Cortas Chispa', '4:55 – 5:05 /km', [295, 305], 'series', ["15' cal.", "8×400m (rec. 1' trote)", "10' enfr."], ''],
  ['2027-02-12', 6, 'vie', 'Series Medias 1K', '5:05 – 5:12 /km', [305, 312], 'series', ["15' cal.", "4×1.000m a ritmo objetivo (rec. 1'30\")", "10' enfr."], ''],
  ['2027-02-13', 6, 'sab', 'Test Ritmo 5K', '5:10 – 5:15 /km', [310, 315], 'series', ["10' cal.", '5 km sostenidos a ritmo objetivo', "10' enfr."], ''],
  ['2027-02-17', 7, 'mie', 'Carrera + Progresivos', '5:50 /km', [350, 350], 'total', ["40' suaves", '4×100m vivos para mantener soltura.'], ''],
  ['2027-02-19', 7, 'vie', 'Series Específicas 1.5K', '5:06 – 5:12 /km', [306, 312], 'series', ["15' cal.", "3×1.500m a ritmo carrera (rec. 2' trote)", "10' enfr."], ''],
  ['2027-02-20', 7, 'sab', 'Tirada Controlada', '5:40 – 5:55 /km', [340, 355], 'total', ["60' continuos aeróbicos."], 'Control de braceo y postura.'],
  ['2027-02-24', 8, 'mie', 'Carrera Regenerativa', '6:00 – 6:15 /km', [360, 375], 'total', ["35' suaves", 'movilidad activa de cadera y tobillos.'], ''],
  ['2027-02-26', 8, 'vie', 'Series 1K Consolidación', '5:05 – 5:10 /km', [305, 310], 'series', ["15' cal.", "5×1.000m a ritmo carrera (rec. 1'30\")", "10' enfr."], ''],
  ['2027-02-28', 8, 'sab', 'Rodaje Mantenimiento', '5:50 /km', [350, 350], 'total', ["45' suaves", '4 progresivos cortos.'], 'Reduciendo volumen.'],
  ['2027-03-03', 9, 'mie', 'Afinamiento (Tapering)', '5:55 /km', [355, 355], 'total', ["30' suaves", '4×100m progresivos.'], 'Sensación de piernas ligeras.'],
  ['2027-03-05', 9, 'vie', 'Activación Pre-Carrera', '5:10 /km', [306, 312], 'series', ["15' suaves", '3×200m a ritmo carrera (5:06–5:12)', "5' enfr."], ''],
  ['2027-03-07', 9, 'dom', 'DÍA D: CARRERA 10K', '5:06–5:12 /km (51–52\')', [306, 312], 'total', ['Salida prudente a 5:12–5:18 /km; si vais cómodos, acelerar desde el km 6.'], '']
].map(([date, week, dow, title, pace, target, scope, steps, note]) =>
  ({ id: `run-s${week}-${dow}`, plan: 'run', date, week, title, pace, target, scope, steps, note }));

RUN_SESSIONS.find(s => s.id === 'run-s9-dom').event = true;
/* Decisión vuestra: en el PDF este rodaje cae el sáb 27 feb, el día del examen */
Object.assign(RUN_SESSIONS.find(s => s.id === 'run-s8-sab'), {
  pdfDate: '2027-02-27', moveNote: 'En el PDF está el sáb 27 feb. Lo pasamos al domingo porque el sábado es el examen TCF.'
});

/* Domingos opcionales (S1–S7). El 28 feb lo ocupa el rodaje de S8 y el 7 mar es la carrera. */
const SUNDAY_A = "45–75' de monte muy suave o descanso total.";
const SUNDAY_B = 'Priorizad la frescura (paseo suave o piscina ligera por la tarde sin patada forzada).';
const RUN_SUNDAYS = ['2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31', '2027-02-07', '2027-02-14', '2027-02-21'].map((date, i) => ({
  id: `run-s${i + 1}-dom`, plan: 'run', date, week: i + 1, title: 'Domingo opcional', pace: '', target: null, scope: 'none',
  steps: [i < 5 ? SUNDAY_A : SUNDAY_B], note: '', optional: true
}));
const SUNDAY_TYPES = ['Monte', 'Piscina', 'Paseo', 'Descanso'];
const EXTRA_TYPES = ['Carrera', 'Monte', 'Piscina', 'Paseo', 'Otra'];

const RUN_NOTES = [
  ['Pulso orientativo (secundario al reloj y sensaciones)', 'Rodajes suaves / regenerativos en Z2 baja–media (conversación cómoda, sin deriva brusca); bloques de umbral y series de viernes en Z3 alta–Z4 controlada; día D en Z4 alta sostenible. Si el pulso se dispara tras el parón de diciembre, mandan las sensaciones y el margen de recuperación.'],
  ['Pistola de masaje', 'Recordad evitar la pistola de masaje en zonas articulares y usarla solo en gemelos o muslos tras rodar.']
];

/* ───────── FUERZA ───────── (de vuestras tres fichas; indicaciones traducidas al español)
   Ejercicio: [clave, nombre, nombre en la ficha, series, indicación, material, goma de la ficha]
   La misma clave en dos días = mismo ejercicio, para recordar el último peso.
   material: kg = se puede apuntar peso · goma = se puede apuntar goma · '' = nada */
const BANDS = ['Amarilla', 'Naranja', 'Roja', 'Negra'];
const BAND_GUIDE = [['Amarilla', 'ligera', 'laterales, hombro, tríceps'], ['Naranja', 'media', 'bíceps, press, remo'], ['Roja', 'fuerte', 'piernas'], ['Negra', 'muy fuerte', 'cadera, peso muerto rumano, sentadilla']];
const ROUTINES = {
  upper: { title: 'Upper body', sub: 'Tren superior + core', main: [
    ['remo', 'Remo a una mano con mancuerna', 'One-Arm Dumbbell Row', '3×10 por lado', 'Apoya una mano en una silla o sofá y lleva el codo hacia la cadera.', 'kg'],
    ['press-hombro-goma', 'Press de hombro con goma', 'Band Shoulder Press', '3×10', 'Sujeta la goma bajo la silla o los pies. Empuja hacia arriba en vertical. Mantén las costillas abajo.', 'goma', 'Naranja'],
    ['press-pecho-goma', 'Press de pecho con goma (sentado o anclado)', 'Band Chest Press (Seated/Attached)', '3×10–12', 'Empuja desde el pecho; mantén las gomas niveladas.', 'goma', 'Naranja'],
    ['laterales-goma', 'Elevaciones laterales con goma', 'Band Lateral Raises', '3×12–15', 'Sube hasta la altura del hombro con control.', 'goma', 'Amarilla'],
    ['curl-martillo-goma', 'Curl martillo con goma', 'Band Hammer Curls', '3×10–12', 'Mantén los codos cerca del cuerpo.', 'goma', 'Naranja'],
    ['triceps', 'Extensión de tríceps con mancuerna sobre la cabeza', 'Overhead Dumbbell Triceps Extension', '3×10–12', 'Mantén los codos apuntando hacia delante.', 'kg']
  ], core: [
    ['crunch-inverso', 'Crunch inverso con peso (con balón)', 'Weighted Reverse Crunches (with ball)', '3×12', 'Controla el movimiento.', 'kg'],
    ['plancha-hombro', 'Plancha con toque de hombro', 'Shoulder Tap Plank', '3×20 en total', 'Activa el core.', '']
  ] },
  lower: { title: 'Lower body', sub: 'Tren inferior + glúteos', main: [
    ['hip-thrust', 'Hip thrust con mancuerna', 'Dumbbell Hip Thrusts', '3×10–12', 'Usa el borde de un sofá y aprieta fuerte arriba del todo.', 'kg'],
    ['bulgara', 'Sentadilla búlgara', 'Bulgarian Split Squats', '3×8–10 por lado', 'Pie de atrás elevado en una silla o sofá.', 'kg'],
    ['goblet', 'Sentadilla goblet', 'Goblet Squats', '3×10–12', 'Sujeta una mancuerna a la altura del pecho y mantente erguido.', 'kg'],
    ['rumano', 'Peso muerto rumano con mancuernas', 'Dumbbell Romanian Deadlifts', '3×10–12', 'Lleva la cadera hacia atrás y mantén la columna neutra.', 'kg'],
    ['zancada', 'Zancada hacia atrás', 'Reverse Lunges', '3×10 por pierna', 'Da el paso atrás con suavidad y empuja con el pie de delante.', 'kg'],
    ['abduccion', 'Abducción de glúteo con goma', 'Banded Glute Abductions', '3×15–20', 'Mantén la goma siempre en tensión.', 'goma']
  ], core: [
    ['dead-bug', 'Dead bug', 'Dead Bugs', '3×10 por lado', '', ''],
    ['plancha', 'Plancha', 'Plank', '3×30–45 s', '', '']
  ] },
  full: { title: 'Full body', sub: 'Cuerpo entero', main: [
    ['goblet', 'Sentadilla goblet', 'Goblet Squats', '3×10–12', 'Mantente erguido y con la mancuerna cerca del pecho.', 'kg'],
    ['rumano-goma', 'Peso muerto rumano con goma', 'Banded Romanian Deadlifts', '3×10', 'Dobla por la cadera y mantén la goma tensa y cerca de las espinillas.', 'goma'],
    ['remo', 'Remo a una mano con mancuerna', 'One-Arm Dumbbell Rows', '3×10 por lado', 'Mantén el torso estable y tira con la espalda.', 'kg'],
    ['press-hombro-goma', 'Press de hombro con goma', 'Band Shoulder Press', '3×10', 'Empuja por encima de la cabeza contra la goma, con control.', 'goma'],
    ['zancada-aro', 'Zancada hacia atrás (con Bala Ring)', 'Reverse Lunges (with Bala Ring)', 'La ficha no indica series', 'Da el paso atrás con control y sube con fuerza.', ''],
    ['puente', 'Puente de glúteo', 'Glute Bridges', '3×15', 'Haz una pausa y aprieta los glúteos arriba.', ''],
    ['maleta', 'Paseo de maleta o marcha con mancuerna', 'Dumbbell Suitcase Carry or March', '3×30 s por lado', 'Erguido, con una mancuerna a un lado, marcha despacio en el sitio.', 'kg']
  ], core: [], finisher: ['final', 'Final opcional de 5 min', 'Optional 5-min finisher', '3 rondas', '30 s de sentadillas sin peso, 30 s de mountain climbers y 30 s de descanso.', ''] }
};
/* Lunes upper, martes lower, jueves full. Última semana: solo el lunes. */
const STR_SESSIONS = [];
RUN_WEEKS.filter(w => w.n > 0).forEach(w => [[0, 'lun', 'upper'], [1, 'mar', 'lower'], [3, 'jue', 'full']].forEach(([add, dow, routine]) => {
  if (w.n === 9 && add) return;
  const [y, m, d] = w.from.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d + add));
  STR_SESSIONS.push({ id: `str-s${w.n}-${dow}`, plan: 'str', date: t.toISOString().slice(0, 10), week: w.n, routine, min: 30, title: ROUTINES[routine].title,
    moveNote: w.n === 9 ? 'Semana de la carrera: hazla suave y con menos peso. El martes y el jueves no hay fuerza, para llegar con las piernas frescas.' : '' });
}));

const SESSIONS = [...TCF_SESSIONS, EXAM_SESSION, ...RUN_SESSIONS, ...RUN_SUNDAYS, ...STR_SESSIONS];
