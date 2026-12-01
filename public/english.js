export const ENGLISH_LESSON = {
  id: 'to-be',
  label: 'Verbo to be'
};

export const ENGLISH_ACTIVITIES = {
  listen: {
    label: 'Escucha y elige',
    icon: 'headphones',
    skill: 'Comprensión oral',
    description: 'Escucha a la tripulación y elige la imagen que encaja.'
  },
  complete: {
    label: 'Completa el mensaje',
    icon: 'edit',
    skill: 'Gramática en contexto',
    description: 'Usa am, is o are para enviar mensajes sobre tu equipo.'
  },
  order: {
    label: 'Ordena la pregunta',
    icon: 'list',
    skill: 'Construcción de preguntas',
    description: 'Coloca las palabras en su sitio para hacer una pregunta.'
  },
  dialogue: {
    label: 'Habla con tu equipo',
    icon: 'messages',
    skill: 'Diálogo guiado',
    description: 'Mira la ficha, contesta al robot y di tu respuesta en voz alta.'
  }
};

export const ENGLISH_DEFAULTS = { count: 6, order: 'ordered', timer: false };

const pictures = {
  happy: { symbol: '😄', label: 'Alegre' },
  sad: { symbol: '😢', label: 'Triste' },
  tired: { symbol: '😴', label: 'Cansancio' },
  ready: { symbol: '🚀', label: 'Listos para salir' },
  hungry: { symbol: '🍎', label: 'Hambre' },
  cold: { symbol: '🥶', label: 'Frío' },
  scared: { symbol: '😨', label: 'Miedo' },
  calm: { symbol: '😌', label: 'Sin miedo' },
  blue: { symbol: '🔵', label: 'Azul' },
  red: { symbol: '🔴', label: 'Rojo' },
  green: { symbol: '🟢', label: 'Verde' }
};

const listen = [
  ['happy', 'I am happy.', ['tired', 'happy', 'sad'], 'happy', 'I am happy significa «Estoy alegre».'],
  ['tired', 'She is tired.', ['tired', 'hungry', 'cold'], 'tired', 'She is tired significa «Ella está cansada».'],
  ['ready', 'We are ready.', ['scared', 'tired', 'ready'], 'ready', 'We are ready significa «Estamos listos».'],
  ['sad', 'He is sad.', ['happy', 'sad', 'hungry'], 'sad', 'He is sad significa «Él está triste».'],
  ['hungry', 'They are hungry.', ['hungry', 'ready', 'tired'], 'hungry', 'They are hungry significa «Tienen hambre».'],
  ['calm', 'I am not scared.', ['scared', 'sad', 'calm'], 'calm', 'Not le da la vuelta al mensaje. I am not scared significa «No tengo miedo».'],
  ['cold', 'You are cold.', ['happy', 'cold', 'hungry'], 'cold', 'You are cold significa «Tienes frío».'],
  ['green', 'It is green.', ['green', 'red', 'blue'], 'green', 'It is green significa «Es verde».']
].map(([id, prompt, choices, answer, tip]) => ({
  id, prompt, choices: choices.map(choice => pictures[choice]), correct: choices.indexOf(answer),
  solution: prompt, tip, audio: `listen-${id}`
}));

const forms = ['am', 'is', 'are'];

const complete = [
  ['happy', 'I ___ happy.', 'Cuentas cómo te sientes.', 'am', 'Con I usamos am. I am se puede acortar a I’m.'],
  ['tired', 'She ___ tired.', 'Mia acaba de entrenar.', 'is', 'Con she usamos is. She is se puede acortar a she’s.'],
  ['ready', 'We ___ ready.', 'Tu equipo está listo para salir.', 'are', 'Con we usamos are para hablar de nosotros.'],
  ['red', 'It ___ red.', 'Describe el botón de emergencia.', 'is', 'Usamos it is para describir una cosa.'],
  ['here', 'They ___ here.', 'Dos compañeros han llegado.', 'are', 'Con they usamos are para hablar de varias personas.'],
  ['scared', 'He ___ not scared.', 'Leo no tiene miedo.', 'is', 'Con he usamos is. Ponemos not después de is para decir que no.'],
  ['pilot', 'You ___ a pilot.', 'Le hablas a una piloto del equipo.', 'are', 'Con you usamos are. You are se puede acortar a you’re.'],
  ['hungry', 'I ___ not hungry.', 'Dices que no tienes hambre.', 'am', 'I am not expresa una negación. También puedes decir I’m not.']
].map(([id, prompt, clue, answer, tip]) => ({
  id, prompt, clue, choices: forms.map(label => ({ label })), correct: forms.indexOf(answer),
  solution: prompt.replace('___', answer), tip
}));

const order = [
  ['ready', 'Pregunta a tu compañera si está lista.', ['ready', 'you', 'Are'], [2, 1, 0], 'Empieza con Are, sigue con you y termina con ready.'],
  ['red', 'Pregunta si el botón es rojo.', ['it', 'red', 'Is'], [2, 0, 1], 'Con it, ponemos Is al principio de la pregunta.'],
  ['here', 'Pregunta si tus compañeros están aquí.', ['here', 'Are', 'they'], [1, 2, 0], 'Are va antes de they en la pregunta.'],
  ['happy', 'Pregunta si Mia está alegre.', ['she', 'Is', 'happy'], [1, 0, 2], 'Is va antes de she en la pregunta.'],
  ['late', 'Pregunta si vais tarde.', ['late', 'we', 'Are'], [2, 1, 0], 'Are va antes de we en la pregunta.'],
  ['next', 'Pregunta si es tu turno.', ['I', 'next', 'Am'], [2, 0, 1], 'Usa Am delante de I para hacer una pregunta sobre ti.'],
  ['tired', 'Pregunta si Leo está cansado.', ['tired', 'Is', 'he'], [1, 2, 0], 'Usa Is delante de he.'],
  ['friends', 'Pregunta si son amigos.', ['they', 'friends', 'Are'], [2, 0, 1], 'Empieza con Are y después pon they.']
].map(([id, clue, words, correct, tip]) => ({
  id, clue, words, correct, solution: `${correct.map(index => words[index]).join(' ')}?`, tip
}));

const dialogue = [
  ['ready', 'Are you ready?', '🚀', 'Ya estás a punto de salir.', ['Yes, I am.', 'Yes, you are.', 'No, I’m not.'], 0,
    'Te preguntan a ti con you. Para responder sobre ti, cambia a I am.'],
  ['tired', 'Are you tired?', '⚡', 'Has descansado. Tienes mucha energía.', ['Yes, I am.', 'No, I’m not.', 'No, she isn’t.'], 1,
    'Habla de ti con I. En la respuesta negativa puedes decir I’m not.'],
  ['pilot', 'Is she a pilot?', '✈️', 'Mia pilota la nave.', ['No, she isn’t.', 'Yes, I am.', 'Yes, she is.'], 2,
    'La pregunta habla de Mia con she. En la respuesta mantén she is.'],
  ['red', 'Is it red?', '🔵', 'El botón es azul.', ['No, it isn’t.', 'Yes, it is.', 'No, I’m not.'], 0,
    'Para responder sobre el botón, usa it. Como es azul, puedes decir it isn’t.'],
  ['here', 'Are they here?', '👋', 'Mia y Leo ya están a tu lado.', ['Yes, we are.', 'Yes, they are.', 'No, they aren’t.'], 1,
    'La pregunta habla de dos personas con they. La respuesta usa they are.'],
  ['late', 'Are we late?', '⏰', 'Tu equipo ha llegado antes de la hora.', ['Yes, we are.', 'No, I’m not.', 'No, we aren’t.'], 2,
    'Estás en el equipo, así que responde con we. Como habéis llegado pronto, usa we aren’t.'],
  ['hungry', 'Is he hungry?', '🍎', 'Leo quiere comer. Tiene hambre.', ['Yes, he is.', 'No, he isn’t.', 'Yes, they are.'], 0,
    'Habla de Leo con he. Para decir que sí, usa Yes, he is.'],
  ['cold', 'Are they cold?', '🧣', 'Mia y Leo están calentitos.', ['Yes, they are.', 'No, they aren’t.', 'No, it isn’t.'], 1,
    'Mantén they para hablar de los dos. They aren’t es la forma corta de they are not.']
].map(([id, prompt, symbol, clue, choices, correct, tip]) => ({
  id, prompt, symbol, clue, choices: choices.map(label => ({ label })), correct, solution: choices[correct],
  tip, audio: `dialogue-${id}`
}));

export const ENGLISH_BANK = { listen, complete, order, dialogue };

export function englishItem(mode, id) {
  return ENGLISH_BANK[mode]?.find(item => item.id === id);
}

export function validEnglishAnswer(item, answer) {
  if (!item) return false;
  if (item.words) {
    return Array.isArray(answer) && answer.length === item.words.length && new Set(answer).size === item.words.length &&
      answer.every(index => Number.isInteger(index) && index >= 0 && index < item.words.length);
  }
  return Number.isInteger(answer) && answer >= 0 && answer < item.choices.length;
}

export function correctEnglishAnswer(item, answer) {
  if (!validEnglishAnswer(item, answer)) return false;
  return item.words ? item.correct.every((index, position) => item.words[index] === item.words[answer[position]]) : item.correct === answer;
}

export function describeEnglishAnswer(item, answer) {
  if (!validEnglishAnswer(item, answer)) return '';
  return item.words ? `${answer.map(index => item.words[index]).join(' ')}?` : item.choices[answer].label;
}
