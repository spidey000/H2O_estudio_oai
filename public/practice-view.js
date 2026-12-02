function reactor(emblem = false) {
  return `<svg class="${emblem ? 'stark-emblem' : 'stark-reactor'}" viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <g stroke="currentColor">
      <circle cx="100" cy="100" r="95" opacity=".24"/>
      <circle cx="100" cy="100" r="84" stroke-width="${emblem ? 15 : 5}" stroke-dasharray="53 13" opacity=".9"/>
      <circle cx="100" cy="100" r="69" opacity=".6"/>
      <circle cx="100" cy="100" r="57" opacity=".8"/>
      <circle cx="100" cy="100" r="97" stroke-width="2" stroke-dasharray="1 9" opacity=".6"/>
      <path d="M100 18v22m0 120v22M18 100h22m120 0h22M42 42l15 15m86 86 15 15m0-116-15 15m-86 86-15 15" opacity=".63"/>
      <path d="M100 151 52 68h96z" stroke-width="${emblem ? 5 : 2}" opacity=".95"/>
      <path d="M100 138 64 76h72z" stroke-width="1.5" opacity=".7"/>
    </g>
    <path d="M100 122 78 84h44z" fill="currentColor" opacity="${emblem ? .85 : .22}"/>
  </svg>`;
}

export function renderPracticeHeader(mode, menuOpen, syncState, syncLabel, icon) {
  return `<div class="stark-header-inner">
    <button class="icon-btn stark-header-button mobile-only" type="button" id="open-menu" aria-label="Abrir menú" aria-expanded="${menuOpen}" aria-controls="sidebar">${icon('menu', 23)}</button>
    <div class="stark-identity">${reactor(true)}<span>Hugo</span></div>
    <button class="sync-pill stark-sync" type="button" data-action="profile" data-sync="${syncState}" title="Estado del guardado">
      ${icon('cloud', 19)}<span data-sync-label="practice" aria-live="polite">${syncLabel}</span>
    </button>
    <button class="icon-btn stark-header-button" type="button" data-action="settings" data-mode="${mode}" aria-label="Ajustes del ejercicio">${icon('gear', 22)}</button>
  </div>`;
}

function renderPracticeProgress() {
  return `<div id="game-progress" class="stark-progress">
    <div class="stark-progress-row"><span>Pregunta <strong id="stark-question"></strong></span>
      <span class="math-countdown" id="math-countdown" role="timer" aria-label="Tiempo restante" hidden></span>
    </div>
    <ol class="stark-segments" id="stark-segments" aria-label="Progreso de la ronda"></ol>
  </div>`;
}

function renderPracticeCard() {
  return `<div id="game-panel" class="stark-board">
    <div class="stark-board-surface">
      <span class="stark-plate">J.A.R.V.I.S.</span>
      <p class="stark-prompt" id="math-scenario"></p>
      <div class="stark-equation-wrap">${reactor()}<p class="stark-equation" id="equation"></p></div>
      <div class="stark-response">
        <label for="answer">Tu respuesta</label>
        <input id="answer" type="text" inputmode="none" readonly autocomplete="off" placeholder="?" aria-describedby="stark-keypad-help">
      </div>
      <div id="feedback" class="stark-feedback"></div>
      <span id="stark-announcement" class="sr-only" role="status" aria-atomic="true"></span>
    </div>
  </div>`;
}

function renderKeypad(icon) {
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  return `<div class="stark-keypad" role="group" aria-label="Teclado numérico">
    ${digits.map(digit => `<button class="stark-key${digit === '0' ? ' stark-zero' : ''}" type="button" data-action="math-digit" data-value="${digit}">${digit}</button>`).join('')}
    <button class="stark-key" type="button" data-action="math-delete" aria-label="Borrar última cifra">${icon('backspace', 25)}</button>
  </div>`;
}

function renderPracticeAction(icon) {
  return `<button class="button stark-action" id="stark-action" type="button" data-action="math-commit" disabled>${icon('check', 23)} <span>Comprobar</span></button>`;
}

export function renderMathPractice({ title, tables, backPath, backLabel }, icon) {
  return `<section class="stark-console" id="math-console" aria-labelledby="stark-title">
    <header class="stark-title">
      <h1 id="stark-title">${title}</h1>
      <p>${tables}</p>
    </header>
    ${renderPracticeProgress()}
    ${renderPracticeCard()}
    <p id="stark-keypad-help" class="sr-only">Usa el teclado de la pantalla o escribe con el teclado físico. Pulsa Intro para comprobar o avanzar.</p>
    ${renderKeypad(icon)}
    ${renderPracticeAction(icon)}
    <a class="text-link stark-return" href="${backPath}">${backLabel}</a>
  </section>`;
}

export function updateMathProgress(round, icon) {
  document.querySelector('#stark-question').textContent = `${round.index + 1} de ${round.questions.length}`;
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
  const action = document.querySelector('#stark-action');
  action.disabled = round.status === 'correct' || (round.status === 'question' && round.draft === '');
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
  const solution = `${left} × ${right} = ${product}`;
  document.querySelector('#feedback').innerHTML = current ? '' : round.status === 'correct'
    ? `${icon('check', 20)} <div><strong>¡Correcto!</strong><span>${solution}</span></div>`
    : `${icon('cross', 20)} <div><strong>${timedOut ? 'Tiempo agotado. ' : ''}La respuesta correcta es ${product}</strong><span>${solution}</span></div>`;
  const action = document.querySelector('#stark-action');
  const wrong = round.status === 'wrong';
  action.innerHTML = `${icon(wrong ? 'chevron' : 'check', 24)} <span>${wrong ? 'Siguiente' : 'Comprobar'}</span>`;
  updateMathEntry(round);
  document.querySelector('#stark-announcement').textContent = current ? `Pregunta ${round.index + 1} de ${round.questions.length}. ${left} por ${right}.`
    : round.status === 'correct' ? `¡Correcto! ${solution}.`
    : `${timedOut ? 'Tiempo agotado. ' : ''}La respuesta correcta es ${product}. Pulsa Siguiente.`;
}
