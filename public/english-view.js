import { validEnglishAnswer } from './english.js';

export function renderEnglishIntro() {
  return `<section class="hero english-hero">
    <div class="hero-art" aria-hidden="true"></div>
    <div class="hero-content">
      <p class="eyebrow"><span class="signal-line"></span> INGLÉS · TORRE STARK</p>
      <h1>VERBO <span lang="en">TO BE</span></h1>
      <p>Usa <strong lang="en">am, is</strong> y <strong lang="en">are</strong> para decir quién eres, cómo estás y enviar informes y hablar con los Vengadores.</p>
    </div>
    <div class="hero-corners" aria-hidden="true"></div>
  </section>
  <details class="english-guide">
    <summary>Guía rápida de <span lang="en">am, is</span> y <span lang="en">are</span></summary>
    <div class="english-guide-body">
      <div class="english-forms" lang="en">
        <p><span>I</span><strong>am</strong></p>
        <p><span>He / She / It</span><strong>is</strong></p>
        <p><span>You / We / They</span><strong>are</strong></p>
      </div>
      <ul class="english-examples">
        <li>Con <strong lang="en">not</strong> dices que no. <b lang="en">She is not tired.</b></li>
        <li>Para preguntar, pon el verbo primero. <b lang="en">Is she tired?</b></li>
        <li>En una respuesta corta, puedes decir <b lang="en">Yes, she is.</b> o <b lang="en">No, she isn’t.</b></li>
      </ul>
    </div>
  </details>`;
}

function choiceControls(item, draft, status) {
  return `<div class="english-choices${item.choices[0].symbol ? ' picture-choices' : ''}">${item.choices.map(({ label, symbol }, index) => {
    const feedback = status !== 'question' && index === item.correct ? ' right-choice' : status === 'wrong' && draft === index ? ' wrong-choice' : '';
    return `<button class="english-choice${label.length > 22 && symbol ? ' long-choice' : ''}${feedback}" type="button" data-action="english-choice" data-value="${index}" aria-pressed="${draft === index}" ${status === 'question' ? '' : 'disabled'}>
      ${symbol ? `<span class="english-picture" aria-hidden="true">${symbol}</span>` : ''}<span lang="${symbol ? 'es' : 'en'}">${label}</span>
    </button>`;
  }).join('')}</div>`;
}

function wordControls(item, draft, status) {
  const picked = Array.isArray(draft) ? draft : [];
  const locked = status !== 'question';
  return `<div class="word-answer" aria-label="Tu pregunta" lang="en">
      ${item.words.map((_, position) => picked[position] === undefined
        ? '<span class="word-slot" aria-hidden="true"></span>'
        : `<button class="word-token placed" type="button" data-action="english-remove" data-value="${picked[position]}" ${locked ? 'disabled' : ''}>${item.words[picked[position]]}</button>`).join('')}
      <span class="word-mark" aria-hidden="true">?</span>
    </div>
    <div class="word-bank" aria-label="Palabras para ordenar" lang="en">
      ${item.words.map((word, index) => `<button class="word-token" type="button" data-action="english-word" data-value="${index}" ${locked || picked.includes(index) ? 'disabled' : ''}>${word}</button>`).join('')}
    </div>`;
}

export function renderEnglishQuestion(item, round, icon) {
  const { mode, status, draft } = round;
  const listening = mode === 'listen';
  const dialogue = mode === 'dialogue';
  const checkable = validEnglishAnswer(item, draft);
  const title = {
    listen: '¿Qué has oído?',
    complete: 'Completa el mensaje',
    order: 'Construye la pregunta',
    dialogue: 'Contesta por radio'
  }[mode];
  const audio = item.audio ? `<button type="button" class="button secondary english-audio" data-action="english-audio" data-value="${item.audio}">${icon('volume', 19)} ${listening ? 'Escuchar mensaje' : 'Escuchar pregunta'}</button>` : '';
  return `<div class="game-deco" aria-hidden="true"></div>
    <p class="mission-speaker">${item.speaker} · ${item.scene ?? 'Canal del laboratorio'}</p>
    <h2 class="english-prompt-title" id="english-prompt" tabindex="-1">${title}</h2>
    ${item.clue ? `<div class="english-clue">${item.symbol ? `<span aria-hidden="true">${item.symbol}</span>` : ''}<p>${item.clue}</p></div>` : ''}
    ${item.prompt && !listening ? `<p class="english-sentence" lang="en">${item.prompt.replace('___', '<span class="english-blank">___</span>')}</p>` : ''}
    ${audio}
    ${listening ? `<details class="english-transcript"><summary>Leer la transcripción en inglés</summary><p lang="en">${item.prompt}</p></details>` : ''}
    ${item.words ? wordControls(item, draft, status) : choiceControls(item, draft, status)}
    ${status === 'question' ? `<button type="button" class="button primary english-check" data-action="english-check" ${checkable ? '' : 'disabled'}>${icon('check', 18)} Comprobar</button>` : `
      <div class="english-feedback" role="status">
        <strong class="${status === 'correct' ? 'correct' : 'wrong'}">${status === 'correct' ? '¡Correcto, Hugo!' : 'Prueba esta respuesta'}</strong>
        <p class="english-solution" lang="en">${item.solution}</p>
        ${item.translation ? `<p>En español: ${item.translation}</p>` : ''}
        ${item.tip ? `<p>${item.tip}</p>` : ''}
        <button class="button secondary compact" type="button" data-action="english-audio" data-value="${listening ? item.audio : item.reply}">${icon('volume', 17)} ${listening ? 'Volver a escuchar el mensaje' : 'Escuchar respuesta'}</button>
        ${dialogue ? '<p class="english-say">Ahora responde en voz alta como si hablaras por radio.</p>' : ''}
      </div>
      <button class="button primary english-check" type="button" data-action="next">Siguiente</button>`}
  `;
}
