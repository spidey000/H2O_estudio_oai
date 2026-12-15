import { reactor } from './stark-ui.js';

export const lessonArtwork = {
  agua: 'rain', plantas: 'plant', materiales: 'materials', cuerpo: 'runner',
  ortografia: 'spelling', tildes: 'accents', lectura: 'book', frases: 'sentence-kit', sustantivos: 'noun-scanner',
  'to-be': 'radio', animals: 'frog', 'animal-descriptions': 'animal-pair',
  'animal-rhythm': 'animal-drum', 'animals-that-help': 'rescue-dog',
  'animal-questions': 'animal-question', 'animal-speaking': 'animal-headset',
  'animal-review': 'tracks-tablet', 'animal-project': 'robot-owl',
  bedroom: 'bed', 'bedroom-possessions': 'dresser', 'where-we-sleep': 'sleeping-places',
  'bedroom-positions': 'room-position', 'bedroom-questions': 'room-question',
  'preposiciones-de-lugar': 'position-crate'
};

const tableArtwork = [
  'lens', 'battery', 'bolt', 'toolbox', 'cable', 'claw',
  'microchip', 'wheels', 'sensor', 'gearbox'
];

export function workshopArtwork(table) {
  return tableArtwork[table - 1] ?? 'reactor-model';
}

export function activityArtwork(mode, lesson, table) {
  if (!lesson) return workshopArtwork(table);
  if (lessonArtwork[lesson] === 'position-crate') return lessonArtwork[lesson];
  if (mode.endsWith('-escucha') || mode === 'listen') return 'listening-station';
  if (mode.endsWith('-ordena') || mode === 'order') return 'sentence-kit';
  return lessonArtwork[lesson];
}

export const bedroomVocabulary = [
  ['bed', 'bed'], ['rug', 'rug'], ['alarm clock', 'alarm'], ['guitar', 'guitar'],
  ['photos', 'photos'], ['speaker', 'speaker'], ['cushions', 'cushions'], ['lights', 'lights']
];

export function artwork(name, className = '') {
  return `<img class="mission-art ${className}" src="/assets/stark/${name}.webp" width="160" height="160" alt="" aria-hidden="true">`;
}

export function backLink(path, label, icon) {
  return `<a class="mission-back" href="${path}">${icon('chevron', 17)}${label}</a>`;
}

export function briefing(content, label = 'JARVIS') {
  return `<section class="armor briefing"><span class="stark-plate">${label}</span>${content}</section>`;
}

export function segments(count, stateAt, label) {
  return `<ol class="stark-segments" aria-label="${label}">${Array.from({ length: count }, (_, index) => {
    const { state, description } = stateAt(index);
    return `<li data-state="${state}" aria-label="${description}"${state === 'current' ? ' aria-current="step"' : ''}></li>`;
  }).join('')}</ol>`;
}

export function roundSegments(round) {
  return segments(round.questions.length, index => {
    const attempt = round.attempts[index];
    const state = attempt ? (attempt.correct ? 'correct' : 'wrong') : index === round.index ? 'current' : 'future';
    const label = { correct: 'acierto', wrong: 'error', current: 'actual', future: 'pendiente' }[state];
    return { state, description: `Pregunta ${index + 1}: ${label}` };
  }, 'Progreso de la ronda');
}

export function reactorStack() {
  return `<span class="reactor-stack" aria-hidden="true">${reactor()}${reactor(true)}</span>`;
}
