const lesson = 'bedroom-possessions';
const examId = 'bedroom-leccion-2-2026-12-09';
const demonstratives = [
  ['___ my speaker.', 'Tony señala un altavoz.', 'This is', 'These are', 'This are'],
  ['___ our lights.', 'Pepper señala varias luces.', 'These are', 'This is', 'These is'],
  ['___ my guitar.', 'Shuri señala una guitarra.', 'This is', 'These are', 'These is'],
  ['___ our cushions.', 'Tony señala varios cojines.', 'These are', 'This are', 'This is'],
  ['___ our red rug.', 'Pepper señala una alfombra roja.', 'This is', 'These are', 'This are'],
  ['___ my photos.', 'Shuri señala varias fotos.', 'These are', 'This is', 'These is'],
  ['___ my alarm clock.', 'Tony señala un despertador.', 'This is', 'These are', 'This are'],
  ['___ our blue cushions.', 'Pepper señala varios cojines azules.', 'These are', 'These is', 'This is']
];
const possessives = [
  ['This is ___ guitar.', 'Tony dice que la guitarra es solo suya.', 'my', 'our', 'I'],
  ['These are ___ photos.', 'Pepper habla de unas fotos que comparte con Shuri.', 'our', 'my', 'we'],
  ['This is ___ rug.', 'Shuri dice que la alfombra le pertenece solo a ella.', 'my', 'our', 'we'],
  ['These are ___ lights.', 'Tony habla en nombre de todo el equipo. Las luces son compartidas.', 'our', 'my', 'I'],
  ['This is ___ alarm clock.', 'Pepper dice que el despertador es solo suyo.', 'my', 'our', 'I'],
  ['These are ___ cushions.', 'Shuri y Tony comparten los cojines. Shuri habla por los dos.', 'our', 'my', 'we'],
  ['These are ___ new photos.', 'Tony dice que esas fotos son solo suyas.', 'my', 'our', 'I'],
  ['This is ___ big speaker.', 'Pepper explica que el altavoz es del equipo.', 'our', 'my', 'we']
];
const radio = [
  ['This is my alarm clock.', 'Este es mi despertador.', 'Este es nuestro despertador.', 'Estos son mis despertadores.'],
  ['These are our cushions.', 'Estos son nuestros cojines.', 'Estos son mis cojines.', 'Este es nuestro cojín.'],
  ['This is our guitar.', 'Esta es nuestra guitarra.', 'Esta es mi guitarra.', 'Estas son nuestras guitarras.'],
  ['These are my photos.', 'Estas son mis fotos.', 'Estas son nuestras fotos.', 'Esta es mi foto.'],
  ['These are our lights.', 'Estas son nuestras luces.', 'Estas son mis luces.', 'Esta es nuestra luz.'],
  ['This is my rug.', 'Esta es mi alfombra.', 'Esta es nuestra alfombra.', 'Estas son mis alfombras.'],
  ['This is our speaker.', 'Este es nuestro altavoz.', 'Este es mi altavoz.', 'Estos son nuestros altavoces.'],
  ['These are my cushions.', 'Estos son mis cojines.', 'Estos son nuestros cojines.', 'Este es mi cojín.']
];
const messages = [
  ['This is our new speaker.', 'Este es nuestro altavoz nuevo.'],
  ['These are my red cushions.', 'Estos son mis cojines rojos.'],
  ['This is my old guitar.', 'Esta es mi guitarra vieja.'],
  ['These are our bedroom lights.', 'Estas son nuestras luces del dormitorio.'],
  ['This is our blue rug.', 'Esta es nuestra alfombra azul.'],
  ['These are my mission photos.', 'Estas son mis fotos de la misión.'],
  ['This is my new alarm clock.', 'Este es mi despertador nuevo.'],
  ['These are our green cushions.', 'Estos son nuestros cojines verdes.']
];

const demonstrativeTip = 'Usa This is con una cosa y These are con varias.';
const possessiveTip = 'My significa «mi» o «mis». Our significa «nuestro» o «nuestros». Sirven tanto para una cosa como para varias.';
const labels = ['Reconoce uno y varios', 'Decide de quién es', 'Escucha el inventario', 'Construye el mensaje', 'Simulacro'];

export const EXAM_AUDIO = [];
function choices(labels, lang) {
  return labels.map(label => ({ label, ...(lang ? { lang } : {}) }));
}

function complete(id, [prompt, clue, answer, first, second], tip) {
  return { id, prompt, clue, choices: choices([answer, first, second]), correct: 0, solution: prompt.replace('___', answer), tip };
}

function listen(id, [prompt, translation, ...wrong]) {
  const speaker = Number(id) % 2 ? 'JARVIS' : 'Tony Stark';
  const audio = `exam-bedroom-l2-${id}`;
  EXAM_AUDIO.push({ name: audio, text: prompt, voice: speaker });
  return { id, prompt, translation, audio, reply: audio, speaker, choices: choices([translation, ...wrong], 'es'), correct: 0,
    solution: prompt, tip: demonstrativeTip + ' ' + possessiveTip };
}

function order(id, [solution, clue]) {
  const words = solution.slice(0, -1).split(' ');
  return { id, clue, words: [...words].reverse(), correct: words.map((_, index) => words.length - index - 1), solution, punctuation: '.',
    tip: 'Empieza por This is o These are. Después pon my u our y el objeto.', say: true };
}

const stages = [
  { id: 'singular-plural', label: labels[0], detail: 'Distingue this is y these are en etiquetas del taller.', kind: 'practice', icon: 'target', count: 5, goal: 4, level: 1,
    bank: demonstratives.map((item, index) => complete(String(index + 1), item, demonstrativeTip)) },
  { id: 'posesivos', label: labels[1], detail: 'Usa my para lo propio y our para lo que comparte el equipo.', kind: 'practice', icon: 'edit', count: 5, goal: 4, level: 1,
    bank: possessives.map((item, index) => complete(String(index + 1), item, possessiveTip)) },
  { id: 'escucha', label: labels[2], detail: 'Escucha a JARVIS y a Tony. Fíjate en cuántas cosas hay y de quién son.', kind: 'listen', icon: 'headphones', count: 5, goal: 4, level: 2,
    bank: radio.map((item, index) => listen(String(index + 1), item)) },
  { id: 'frases', label: labels[3], detail: 'Ordena palabras y di por radio a quién pertenecen los objetos.', kind: 'order', icon: 'list', count: 5, goal: 4, level: 2,
    bank: messages.map((item, index) => order(String(index + 1), item)) },
  { id: 'simulacro', label: labels[4], detail: 'Mezcla las cuatro destrezas en diez preguntas. Revisa cada error antes de seguir y consulta todas las respuestas al terminar.', kind: 'simulation', icon: 'trophy', count: 10, goal: 8, level: 3,
    bank: [
      ...[
        ['___ our desk.', 'Shuri señala un escritorio.', 'This is', 'These are', 'This are'],
        ['___ my photos of the lab.', 'Tony señala varias fotos.', 'These are', 'This is', 'These is'],
        ['___ our yellow cushions.', 'Pepper señala varios cojines.', 'These are', 'This are', 'This is']
      ].map((item, index) => complete(`number-${index + 1}`, item, demonstrativeTip)),
      ...[
        ['This is ___ new bed.', 'Pepper dice que la cama nueva es solo suya.', 'my', 'our', 'I'],
        ['These are ___ photos of the tower.', 'Shuri habla de las fotos que comparte con todo el equipo.', 'our', 'my', 'we'],
        ['This is ___ little speaker.', 'Tony dice que el altavoz pequeño solo le pertenece a él.', 'my', 'our', 'we']
      ].map((item, index) => complete(`owners-${index + 1}`, item, possessiveTip)),
      listen('9', ['This is our blue speaker.', 'Este es nuestro altavoz azul.', 'Este es mi altavoz azul.', 'Estos son nuestros altavoces azules.']),
      listen('10', ['These are my new lights.', 'Estas son mis luces nuevas.', 'Estas son nuestras luces nuevas.', 'Esta es mi luz nueva.']),
      order('message-1', ['This is my red alarm clock.', 'Este es mi despertador rojo.']),
      order('message-2', ['These are our new photos.', 'Estas son nuestras fotos nuevas.'])
    ] }
];

export const EXAMS = [{ id: examId, title: 'Bedroom · Lección 2', subject: 'Inglés', lesson, date: '2026-12-09',
  description: 'El inventario del dormitorio de la torre Stark. Practica cómo señalar una cosa o varias y cómo decir de quién son.',
  stages: stages.map(stage => ({ ...stage, mode: `exam-${examId}-${stage.id}` })) }];

export const EXAM_ACTIVITIES = Object.fromEntries(EXAMS.flatMap(exam => exam.stages.map(stage => [stage.mode, {
  ...stage, lesson: exam.lesson, subject: 'ingles', exam: exam.id, description: stage.detail,
  bank: stage.bank.map(card => ({ ...card, level: stage.level, listening: Boolean(card.audio), speaker: card.speaker ?? 'JARVIS' }))
}])));

export const examPath = (exam, stage) => `#/examenes/${exam.id}${stage ? '/' + stage.id : ''}`;

export function examProgress(exam, attempts, rounds, { unlockAll = false } = {}) {
  const grouped = new Map();
  for (const entry of attempts) {
    if (EXAM_ACTIVITIES[entry.mode]?.exam !== exam.id) continue;
    const key = entry.mode + '|' + entry.round;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(entry);
  }
  const scores = new Map();
  for (const entries of grouped.values()) {
    const { mode, round } = entries[0];
    const station = EXAM_ACTIVITIES[mode];
    const saved = rounds[`${exam.lesson}:${mode}`];
    if (entries.length !== station.count || (saved?.id === round && saved.status !== 'complete')) continue;
    const score = entries.filter(entry => entry.correct).length;
    scores.set(mode, Math.max(scores.get(mode) ?? 0, score));
  }
  let unlocked = true;
  return exam.stages.map(stage => {
    const best = scores.get(stage.mode) ?? null;
    const passed = best !== null && best >= stage.goal;
    const progress = { ...stage, passed, best, unlocked: unlockAll || unlocked };
    unlocked &&= passed;
    return progress;
  });
}
