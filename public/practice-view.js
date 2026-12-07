import { renderExpertFeedback } from './expert-feedback.js';
import { artwork } from './mission-ui.js';
import { reactor } from './stark-ui.js';
import { WRITTEN_PASS } from './written-answers.js';
import { mathChoices } from './tiered-choices.js';

function renderPracticeProgress() {
  return `<div id="game-progress" class="stark-progress">
    <div class="stark-progress-row"><span>Pregunta <strong id="stark-question"></strong></span>
      <span class="math-countdown" id="math-countdown" role="timer" aria-label="Tiempo restante" hidden></span>
    </div>
    <small id="math-expert-target" hidden>Necesitas ${WRITTEN_PASS} de 100 para aprobar esta pregunta.</small>
    <ol class="stark-segments" id="stark-segments" aria-label="Progreso de la ronda"></ol>
  </div>`;
}

function renderPracticeCard(choicePractice) {
  return `<div id="game-panel" class="stark-board">
    <div class="stark-board-surface">
      <span class="stark-plate">J.A.R.V.I.S.</span>
      <p class="stark-prompt" id="math-scenario"></p>
      <div class="stark-equation-wrap">${reactor()}<p class="stark-equation" id="equation"></p></div>
      <div class="stark-response" ${choicePractice ? 'hidden' : ''}>
        <label for="answer">Tu respuesta</label>
        <input id="answer" type="text" inputmode="none" readonly autocomplete="off" placeholder="?" aria-describedby="stark-keypad-help">
      </div>
      <div id="feedback" class="stark-feedback" tabindex="-1"></div>
      <span id="stark-announcement" class="sr-only" role="status" aria-atomic="true"></span>
    </div>
  </div>`;
}

export function renderKeypad(icon, action = 'math') {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  return `<div class="stark-keypad" role="group" aria-label="Teclado numérico">
    ${digits.map(digit => `<button class="stark-key${digit === '0' ? ' stark-zero' : ''}" type="button" data-action="${action}-digit" data-value="${digit}">${digit}</button>`).join('')}
    <button class="stark-key" type="button" data-action="${action}-delete" aria-label="Borrar última cifra">${icon('backspace', 25)}</button>
  </div>`;
}

function renderPracticeAction(icon) {
  return `<button class="button stark-action" id="stark-action" type="button" data-action="math-commit" disabled>${icon('check', 23)} <span>Comprobar</span></button>`;
}

export function renderMathPractice({ title, tables, backPath, backLabel, art, choicePractice }, icon) {
  return `<section class="stark-console" id="math-console" aria-labelledby="stark-title">
    <header class="stark-title">
      <h1 id="stark-title">${title}</h1>
      <p>${tables}</p>
      ${artwork(art, 'practice-title-art')}
    </header>
    ${renderPracticeProgress()}
    ${renderPracticeCard(choicePractice)}
    ${choicePractice ? '<p id="math-choices-label">Elige el resultado.</p><div class="math-choices" id="math-choices" role="group" aria-labelledby="math-choices-label"></div>'
      : `<p id="stark-keypad-help" class="sr-only">Usa el teclado de la pantalla o escribe con el teclado físico. Pulsa Intro para comprobar o avanzar.</p>${renderKeypad(icon)}`}
    ${renderPracticeAction(icon)}
    <a class="text-link stark-return" href="${backPath}">${backLabel}</a>
  </section>`;
}

export function updateMathProgress(round, icon) {
  document.querySelector('#stark-question').textContent = `${round.index + 1} de ${round.questions.length}`;
  document.querySelector('#math-expert-target').hidden = (round.questions[round.index].level ?? round.level) !== 3;
  const timer = document.querySelector('#math-countdown');
  if (round.settings.timer && timer.hidden) {
    timer.innerHTML = `${icon('clock', 17)}<span class="countdown-digits"><strong class="countdown-seconds"></strong><span class="countdown-decimal"></span><span class="countdown-unit"> s</span></span>`;
    timer.hidden = false;
  }
  document.querySelector('#stark-segments').innerHTML = round.questions.map((_, index) => {
    const attempt = round.attempts[index];
    const state = attempt ? (attempt.correct ? 'correct' : 'wrong') : index === round.index ? 'current' : 'future';
    const label = { correct: 'acierto', wrong: 'error', current: 'actual', future: 'pendiente' }[state];
    return `<li data-state="${state}" aria-label="Pregunta ${index + 1}: ${label}" ${index === round.index ? 'aria-current="step"' : ''}></li>`;
  }).join('');
}

export function updateMathEntry(round) {
  const field = document.querySelector('#answer');
  if (field.value !== round.draft) field.value = round.draft;
  for (const option of document.querySelectorAll('#math-choices button')) {
    option.setAttribute('aria-pressed', String(option.dataset.value === round.draft));
  }
  const action = document.querySelector('#stark-action');
  action.disabled = round.status === 'correct' && Boolean(round.advanceAt) || (round.status === 'question' && round.draft === '');
}

export function updateMathCard({ round, prompt, left, right, timedOut }, icon) {
  const console = document.querySelector('#math-console');
  const current = round.status === 'question';
  console.dataset.feedback = current ? '' : round.status;
  document.querySelector('#math-scenario').textContent = prompt;
  document.querySelector('#equation').innerHTML = `${left} <span>×</span> ${right}`;
  document.querySelector('#answer').setAttribute('aria-disabled', String(!current));
  for (const key of console.querySelectorAll('.stark-key')) key.disabled = !current;
  const product = left * right;
  const choices = document.querySelector('#math-choices');
  if (choices) {
    const seed = Number.parseInt(round.id.slice(0, 6), 16) + round.index;
    choices.innerHTML = mathChoices(round.questions[round.index], round.table, seed).map(value =>
      `<button class="button secondary" type="button" data-action="math-choice" data-value="${value}"
        ${current ? '' : 'disabled'} ${!current && value === product ? 'data-correct' : ''}>${value}</button>`).join('');
  }
  const solution = `${left} × ${right} = ${product}`;
  const { score, aiGrade } = round.attempts.at(-1) ?? {};
  const mark = Number.isInteger(score) ? `${score}/100 · ` : '';
  document.querySelector('#feedback').innerHTML = current ? '' : round.status === 'correct'
    ? `${icon('check', 20)} <div><strong>${mark}¡Correcto!</strong><span>${solution}</span></div>`
    : `${icon('cross', 20)} <div><strong>${mark}${timedOut ? 'Tiempo agotado. ' : ''}La respuesta correcta es ${product}</strong><span>${solution}</span>
      ${aiGrade ? `<p>Corrección de JARVIS · IA</p>${renderExpertFeedback(aiGrade)}` : ''}</div>`;
  const action = document.querySelector('#stark-action');
  const next = round.status === 'wrong' || round.status === 'correct' && !round.advanceAt;
  action.innerHTML = `${icon(next ? 'chevron' : 'check', 24)} <span>${next ? 'Siguiente' : 'Comprobar'}</span>`;
  updateMathEntry(round);
  document.querySelector('#stark-announcement').textContent = current ? `Pregunta ${round.index + 1} de ${round.questions.length}. ${left} por ${right}.`
    : round.status === 'correct' ? `${mark}¡Correcto! ${solution}.`
    : `${mark}${timedOut ? 'Tiempo agotado. ' : ''}La respuesta correcta es ${product}. Lee la corrección antes de seguir.`;
}
