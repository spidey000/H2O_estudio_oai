import { choicePrompts, englishDistractors, reviewedDistractors } from './choice-distractors.js';

export const CHOICE_VERSION = 1;

const relatedTerms = [
  ['bed', 'desk', 'rug', 'clock', 'speaker', 'guitar', 'chair', 'lamp', 'hammock', 'cupboard'],
  ['beds', 'desks', 'rugs', 'clocks', 'speakers', 'guitars', 'chairs', 'lamps', 'cushions', 'photos', 'lights'],
  ['frog', 'toad', 'lizard', 'worm', 'snake', 'parrot', 'dolphin', 'butterfly', 'scorpion', 'dog'],
  ['frogs', 'toads', 'lizards', 'worms', 'snakes', 'parrots', 'dolphins', 'butterflies', 'scorpions', 'dogs'],
  ['sapo', 'lagarto', 'gusano', 'loro', 'delfín', 'escorpión', 'perro'],
  ['sapos', 'lagartos', 'gusanos', 'loros', 'delfines', 'escorpiones', 'perros'],
  ['rana', 'serpiente', 'mariposa', 'abeja'], ['ranas', 'serpientes', 'mariposas', 'abejas'],
  ['cama', 'alfombra', 'guitarra', 'ventana', 'puerta', 'mesa', 'silla', 'lámpara', 'caja', 'pared'],
  ['despertador', 'altavoz', 'escritorio', 'armario', 'banco', 'puente'],
  ['camas', 'alfombras', 'guitarras', 'ventanas', 'puertas', 'mesas', 'sillas', 'lámparas', 'luces', 'fotos'],
  ['despertadores', 'altavoces', 'escritorios', 'cojines'],
  ['rojo', 'verde', 'azul', 'negro', 'blanco', 'amarillo'],
  ['roja', 'verde', 'azul', 'negra', 'blanca', 'amarilla'],
  ['red', 'green', 'blue', 'black', 'white', 'yellow'],
  ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
  ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'],
  ['encima de', 'debajo de', 'dentro de', 'detrás de', 'delante de', 'al lado de'],
  ['above', 'below', 'behind', 'under', 'next to', 'in front of'],
  ['small', 'big', 'short', 'long', 'quiet', 'noisy', 'colourful'],
  ['peligroso', 'amistoso', 'ruidoso', 'silencioso'],
  ['pequeñas', 'grandes'],
  ['corta', 'larga', 'recta'], ['corto', 'largo', 'recto'],
  ['viscoso', 'seco', 'húmedo'], ['silenciosas', 'ruidosas', 'inquietas'], ['silenciosos', 'ruidosos', 'inquietos'],
  ['de muchos colores', 'de un solo color'],
  ['mi', 'tu', 'su'], ['mis', 'tus', 'sus'], ['nuestro', 'vuestro', 'su'], ['nuestras', 'vuestras', 'sus'],
  ['Pepper', 'Shuri', 'Tony', 'JARVIS', 'Peter'],
  ['mañana', 'noche', 'tarde'],
  ['techo', 'suelo'],
  ['recoge', 'deja', 'esconde'], ['saltan', 'duermen', 'nadan'],
  ['sube', 'baja'], ['abre', 'cierra'],
  ['before', 'after'], ['antes', 'después'],
  ['germinación', 'polinización', 'fructificación']
];

const pronounces = (mode, choice) => mode.endsWith('-pronunciacion') && choice.lang === 'es';
const letters = text => Array.from(text.toLocaleLowerCase().replace(/[^\p{L}\p{N}¿?¡!.,]/gu, ''));
const choiceKey = text => text.trim().normalize('NFC');
const normalize = text => choiceKey(text).toLocaleLowerCase();

export function choiceSimilarity(left, right) {
  const a = letters(left);
  const b = letters(right);
  let cost = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (const [index, letter] of a.entries()) {
    const next = [index + 1];
    for (let j = 0; j < b.length; j++) {
      next.push(Math.min(next[j] + 1, cost[j + 1] + 1, cost[j] + Number(letter !== b[j])));
    }
    cost = next;
  }
  return 1 - cost.at(-1) / Math.max(1, a.length, b.length);
}

function semanticNeighbors(label, choices) {
  return relatedTerms.flatMap(group => group.flatMap(word => {
    const match = new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, 'iu').exec(label);
    if (!match) return [];
    return group.filter(other => other !== word &&
      !new RegExp(`(?<![\\p{L}\\p{N}])${other}(?![\\p{L}\\p{N}])`, 'iu').test(label) &&
      choices.every(choice => normalize(choice.label) !== normalize(other)))
      .map(other => label.slice(0, match.index) +
        (match[0][0] === match[0][0].toLocaleUpperCase() ? other[0].toLocaleUpperCase() + other.slice(1) : other) +
        label.slice(match.index + match[0].length));
  }));
}

const tinyAffirmatives = {
  'yes, i have.': ['Yes, I has.', 'No, I haven’t.'],
  'no, i haven’t.': ['No, I hasn’t.', 'Yes, I have.'],
  'yes, there is.': ['Yes, there are.', 'No, there isn’t.'],
  'no, there isn’t.': ['No, there aren’t.', 'Yes, there is.'],
  'yes, it is.': ['Yes, it are.', 'No, it isn’t.'],
  'no, it isn’t.': ['No, it aren’t.', 'Yes, it is.'],
  'yes, they are.': ['Yes, they is.', 'No, they aren’t.'],
  'no, they aren’t.': ['No, they isn’t.', 'Yes, they are.'],
  'yes, i am.': ['Yes, I is.', 'No, I’m not.'],
  'no, i’m not.': ['No, I isn’t.', 'Yes, I am.']
};

const scienceFrames = {
  'agua-identificar:7': ['Condensación: de vapor a líquido', 'Evaporación: de líquido a vapor', 'Fusión: de sólido a líquido'],
  'agua-identificar:8': ['Gotas pequeñas de agua líquida', 'Gotas pequeñas de agua congelada', 'Gotas pequeñas que se vuelven vapor'],
  'agua-identificar:9': ['Evaporación: de líquido a vapor', 'Condensación: de vapor a líquido', 'Congelación: de líquido a sólido'],
  'agua-identificar:16': ['Evaporación: de líquido a vapor', 'Condensación: de vapor a líquido', 'Precipitación: el agua cae en gotas'],
  'agua-identificar:17': ['Precipitación: las gotas caen de la nube', 'Condensación: las gotas se forman en la nube', 'Evaporación: las gotas se convierten en vapor'],
  'agua-identificar:18': ['Fusión: el hielo del tejado se convierte en agua líquida', 'Congelación: el agua líquida del tejado se convierte en hielo', 'Evaporación: el agua líquida del tejado se convierte en vapor'],
  'materiales-identificar:7': ['Elasticidad: recupera la forma', 'Plasticidad: conserva la forma estirada', 'Rigidez: se resiste a cambiar de forma'],
  'materiales-aplicar:17': ['Un mango de madera', 'Un mango de cobre', 'Un mango de aluminio']
};

function distinctChoices(choices, correct) {
  const unique = new Map([[choiceKey(correct.label), correct]]);
  for (const choice of choices) {
    if (!unique.has(choiceKey(choice.label))) unique.set(choiceKey(choice.label), choice);
  }
  return [...unique.values()].slice(1);
}

export function tieredItem(mode, item, version = CHOICE_VERSION) {
  if (version !== CHOICE_VERSION || !item?.choices || mode.startsWith('exam-')) return item;
  const cached = cache.get(item);
  if (cached) return cached;
  const result = buildChoices(mode, item);
  cache.set(item, result);
  return result;
}

const cache = new WeakMap();

function buildChoices(mode, item) {
  const level = item.level ?? 1;
  const id = `${mode}:${item.id}`;
  const base = item.choices[item.correct];
  const seed = item.choices.filter((_, index) => index !== item.correct);
  const language = base.lang;
  const make = label => ({ label, ...(language ? { lang: language } : {}) });
  const curated = (reviewedDistractors[mode]?.[item.id] ?? englishDistractors[id] ?? []).map(make);
  const frame = scienceFrames[id];
  let correct = base;
  let wrong;

  if (frame) {
    correct = make(frame[0]);
    wrong = frame.slice(1).map(make);
  } else if (pronounces(mode, base)) {
    wrong = [...seed, make(level < 3 ? 'Una consonante final' : 'Como cat /æ/')];
  } else if (level === 1 && mode === 'complete') {
    wrong = [make('because'), make('ready')];
  } else if (mode === 'where-we-sleep-practica') {
    const yes = normalize(base.label).startsWith('true');
    const confirmed = level === 3 ? 'According to the text, this is true.' : 'True. The text confirms it.';
    const contradicted = level === 3 ? 'According to the text, this is false.' : 'False. The text says something different.';
    correct = level === 1 ? base : make(yes ? confirmed : contradicted);
    wrong = [level === 1 ? seed[0] : make(yes ? contradicted : confirmed),
      make(level === 3 ? 'According to the text, we cannot tell.' : 'The text does not tell us.')];
  } else {
    const listening = mode.endsWith('-escucha') || mode === 'listen';
    const englishVocabulary = ['animals-practica', 'bedroom-practica'].includes(mode);
    const semantic = listening || englishVocabulary
      ? semanticNeighbors(base.label, item.choices).map(make) : [];
    const peers = (tinyAffirmatives[normalize(base.label)] ?? []).map(make);
    const candidates = distinctChoices([...seed, ...semantic, ...peers], base);
    const ranked = candidates.sort((a, b) => choiceSimilarity(base.label, b.label) - choiceSimilarity(base.label, a.label));
    if (level === 1) wrong = ranked.slice(-2);
    else if (level === 2) {
      const close = curated[0] ?? ranked[0];
      const distant = curated[1] ?? [...ranked].reverse().find(choice => choiceKey(choice.label) !== choiceKey(close?.label));
      wrong = [close, distant].filter(Boolean);
    } else {
      wrong = distinctChoices([...curated, ...peers, ...ranked], base).slice(0, 2);
    }
    if (level > 1 && listening && wrong.some(choice => !choice.symbol)) {
      correct = make(correct.label);
      wrong = wrong.map(choice => make(choice.label));
    }
  }

  wrong = distinctChoices([...wrong, ...seed], correct).slice(0, 2);
  if (wrong.length !== 2) return item;
  // Keep the correct index for existing grading; version the wrong labels in saved attempts.
  const choices = wrong.slice();
  choices.splice(item.correct, 0, correct);
  return { ...item, prompt: choicePrompts[id] ?? item.prompt, choices };
}

export function mathChoices(question, defaultTable, seed = 0) {
  const { table = defaultTable, factor, level = 1 } = question;
  const answer = table * factor;
  const near = answer > 1 ? answer - 1 : answer + 1;
  const distance = Math.max(8, Math.ceil(answer / 2));
  const values = level === 3 ? [answer, near, answer + (answer === 1 ? 2 : 1)]
    : level === 2 ? [answer, near, answer + distance]
    : [answer, answer + distance, answer > distance ? answer - distance : answer + 2 * distance];
  const offset = Math.abs(seed) % 3 || 0;
  return values.map((_, index) => values[(index + offset) % 3]);
}
