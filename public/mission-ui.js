import { reactor } from './stark-ui.js';

export const lessonArtwork = {
  agua: 'rain', plantas: 'plant', materiales: 'materials', cuerpo: 'runner',
  ortografia: 'B/V/H', tildes: 'Á', lectura: 'book', frases: 'list'
};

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

export function briefing(content, label = 'J.A.R.V.I.S.') {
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
