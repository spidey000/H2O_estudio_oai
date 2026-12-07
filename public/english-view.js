import { renderExpertFeedback } from './expert-feedback.js';
import { validEnglishAnswer } from './english.js';
import { activityArtwork, artwork, briefing, lessonArtwork } from './mission-ui.js';
import { escapeText, reactor } from './stark-ui.js';
import { isAiExpertSubject, isWrittenPractice, validWrittenAnswer, writtenAnswerSpec, WRITTEN_LIMIT, WRITTEN_PASS } from './written-answers.js';
import { tieredItem } from './tiered-choices.js';

const objects = {
  '🛏': 'bed', '⏰': 'alarm', '🎸': 'guitar', '🔊': 'speaker', '🖼': 'photos',
  '🟧': 'cushions', '🟪': 'rug', '💡': 'lights', '📝': 'desk',
  '🐸': 'frog', '🦜': 'parrot', '🐬': 'dolphin', '🦂': 'scorpion', '🐍': 'snake',
  '🦎': 'lizard', '🦋': 'butterfly', '🪱': 'worm', '🐕': 'dog'
};

export function renderEnglishIntro(levelClass, status) {
  return `<section class="hero english-hero ${levelClass}">
    ${artwork(lessonArtwork['to-be'], 'english-intro-art')}
    <div class="hero-content">
      <p class="eyebrow"><span class="signal-line"></span> INGLÉS · TORRE STARK</p>
      <h1>VERBO <span lang="en">TO BE</span></h1>
      <p>Usa <strong lang="en">am, is</strong> y <strong lang="en">are</strong> para decir quién eres, cómo estás y enviar informes y hablar con los Vengadores.</p>
      ${status}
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

export function renderPositionGuide(lesson) {
  return `<div class="position-guide">
    <h2>Las 10 posiciones</h2>
    <p>Pregunta <strong lang="en">Where is the ball?</strong> para saber dónde está la pelota.</p>
    <ul class="position-list">${lesson.positions.map(([key, word, meaning, example, description]) => `<li class="blue-panel">
      <span class="position-scene" data-position="${key}" aria-hidden="true"><span class="position-box"></span><span class="position-ball"></span></span>
      <div><h3><span lang="en">${word}</span> <small>· ${meaning}</small></h3>
      <p lang="en">${example}</p><p class="position-description">${description}</p></div>
    </li>`).join('')}</ul>
    <h2>Compara las posiciones</h2>
    ${lesson.contrasts.map(([title, explanation, example, translation]) => `<article class="position-note blue-panel">
      <h3 lang="en">${title.replace(' y ', ' &amp; ')}</h3>
      <p>${explanation}</p><p><strong lang="en">${example}</strong> ${translation}</p>
    </article>`).join('')}
  </div>`;
}

function choiceControls(item, draft, status, language, round) {
  const count = item.choices.length;
  const offset = round.settings?.shuffleChoices === false ? 0 : (parseInt(round.id.slice(0, 6), 16) + round.index) % count;
  const order = item.choices.map((_, index) => (index + offset) % count);
  return `<div class="english-choices${item.choices[0].symbol ? ' picture-choices' : ''}">${order.map(index => {
    const { label, symbol, lang } = item.choices[index];
    const feedback = status !== 'question' && index === item.correct ? ' right-choice' : status === 'wrong' && draft === index ? ' wrong-choice' : '';
    const art = symbol && objects[symbol.replaceAll('\ufe0f', '')];
    return `<button class="english-choice${label.length > 22 && symbol ? ' long-choice' : ''}${feedback}" type="button" data-action="english-choice" data-value="${index}" aria-pressed="${draft === index}" ${status === 'question' ? '' : 'disabled'}>
      ${symbol ? `<span class="english-picture" aria-hidden="true">${art ? artwork(art) : symbol}</span>` : ''}<span lang="${lang ?? (symbol ? 'es' : language)}">${label}</span><span class="choice-ring" aria-hidden="true"></span>
    </button>`;
  }).join('')}</div>`;
}

function wordControls(item, draft, status) {
  const picked = Array.isArray(draft) ? draft : [];
  const locked = status !== 'question';
  return `<div class="word-answer" aria-label="Tu frase" lang="en">
      ${item.words.map((_, position) => picked[position] === undefined
        ? '<span class="word-slot" aria-hidden="true"></span>'
        : `<button class="word-token placed" type="button" data-action="english-remove" data-value="${picked[position]}" ${locked ? 'disabled' : ''}>${item.words[picked[position]]}</button>`).join('')}
      <span class="word-mark" aria-hidden="true">${item.punctuation ?? '?'}</span>
    </div>
    <div class="word-bank" aria-label="Palabras para ordenar" lang="en">
      ${item.words.map((word, index) => `<button class="word-token" type="button" data-action="english-word" data-value="${index}" ${locked || picked.includes(index) ? 'disabled' : ''}>${word}</button>`).join('')}
    </div>`;
}

export function renderEnglishQuestion(question, round, icon, lesson, activity) {
  const { mode, status, draft, settings } = round;
  const written = isWrittenPractice(round, question)
    ? writtenAnswerSpec(mode, question, lesson?.subject === 'ingles' || !lesson ? 'en' : 'es') : null;
  const item = written ? question : tieredItem(mode, question, round.choiceVersion ?? 0);
  const language = lesson && lesson.subject !== 'ingles' ? 'es' : 'en';
  const listening = mode === 'listen' || activity?.kind === 'listen' || item.listening;
  const fillBlank = language === 'en' && !listening && !item.words && item.prompt?.includes('___');
  const simulation = activity?.kind === 'simulation';
  const say = mode === 'dialogue' || item.say;
  const { score, aiGrade } = round.attempts.at(-1) ?? {};
  const checkable = written ? validWrittenAnswer(draft) : validEnglishAnswer(item, draft);
  const workedAudio = !written && activity?.kind === 'order' && item.reply
    ? `<button class="button secondary compact" type="button" data-action="english-audio" data-value="${item.reply}">${icon('volume', 17)} Escuchar el modelo</button>` : '';
  const title = fillBlank ? 'Rellena el espacio' : written ? item.words ? 'Escribe la frase' : 'Responde a JARVIS' : {
    listen: '¿Qué has oído?',
    complete: 'Completa el mensaje',
    order: 'Construye la pregunta',
    dialogue: 'Contesta por radio'
  }[mode] ?? (activity?.exam ? listening ? 'Escucha y elige' : item.words ? 'Ordena la frase' : 'Elige la respuesta' :
    activity?.label ?? 'Resuelve la misión');
  const audio = item.audio ? `<button type="button" class="mission-audio" data-action="english-audio" data-value="${item.audio}"><span>${icon('volume', listening ? 46 : 24)}</span>${listening ? 'Escuchar mensaje' : 'Escuchar pregunta'}</button>` : '';
  const art = listening ? 'listening-station' : simulation ? 'exam-console'
    : lesson?.id === 'agua' && /hielo|congel/.test(item.prompt) ? 'ice'
    : activityArtwork(mode, lesson?.id ?? 'to-be');
  const answer = fillBlank ? item.choices[status === 'question' ? draft : item.correct]?.label : null;
  const sentence = fillBlank ? item.prompt.replace('___', () => answer
    ? `<span class="english-blank" data-filled>${answer}</span>`
    : '<span class="english-blank"><span class="sr-only" lang="es">espacio en blanco</span></span>')
    : written?.prompt ?? item.prompt;
  const prompt = `${reactor()}<h2 class="english-prompt-title" id="english-prompt" tabindex="-1">${listening ? written ? 'Escucha y escribe el mensaje' : lesson?.id === 'bedroom' ? 'Escucha y elige el objeto.' : title : language === 'es' ? written?.prompt ?? item.prompt : title}</h2>
    ${art ? artwork(art, 'question-art') : ''}
    ${item.clue && !listening ? `<div class="english-clue">${item.symbol ? `<span aria-hidden="true">${item.symbol}</span>` : ''}<p>${item.clue}</p></div>` : ''}
    ${!written && activity?.instructions && lesson?.id !== 'bedroom' ? `<p class="english-instructions">${activity.instructions}</p>` : ''}
    ${item.passage ? `<blockquote class="english-passage" lang="es">${item.passage}</blockquote>` : ''}
    ${sentence && !listening && language !== 'es' ? `<p class="english-sentence" lang="${item.promptLang ?? language}">${sentence}</p>` : ''}
    ${audio}
    ${listening && !simulation && (!written || status !== 'question') ? `<details class="english-transcript"><summary>${icon('list',21)} Leer la transcripción en inglés ${icon('down',18)}</summary><p lang="en-GB">${item.prompt}</p></details>` : ''}
    ${status === 'question' && settings?.hints !== false && !listening && !simulation ? `<details class="english-transcript study-hint"><summary>${icon('bulb',19)} Ver ayuda</summary><p>${lesson?.guide[0] ?? (mode === 'order' ? 'En las preguntas de sí o no, coloca am, is o are delante del sujeto.' : 'Con I usa am. Con he, she o it, usa is. Con you, we o they, usa are.')}</p>${workedAudio}</details>` : ''}`;
  return `${briefing(`<div class="mission-prompt${listening ? ' listening-prompt' : ''}${fillBlank ? ' fill-blank-prompt' : ''}">${prompt}</div>`)}
    ${written ? status === 'question' ? `<div class="written-answer">
      <label for="written-answer">${written.instruction}</label>
      <textarea id="written-answer" rows="2" maxlength="${WRITTEN_LIMIT}" autocomplete="off" autocorrect="off" spellcheck="false"
        lang="${language === 'en' ? 'en-GB' : language}" aria-describedby="written-target">${escapeText(typeof draft === 'string' ? draft : '')}</textarea>
      <small id="written-target">Necesitas ${WRITTEN_PASS} de 100 para aprobar esta pregunta.</small>
      ${isAiExpertSubject(lesson?.subject ?? 'ingles') ? '<small>Prueba de IA. Usa una respuesta de ejemplo sin datos personales.</small>' : ''}
      <span class="sr-only" id="expert-wait" role="status"></span>
    </div>` : '' : item.words ? wordControls(item, draft, status) : choiceControls(item, draft, status, language, round)}
    ${status === 'question' ? `<button type="button" class="button primary english-check" data-action="english-check" ${checkable ? '' : 'disabled'}>${icon('check', 18)} ${simulation ? 'Guardar respuesta' : 'Comprobar'}</button>` : `
      <div class="english-feedback" role="status" tabindex="-1">
        <strong class="${status === 'correct' ? 'correct' : 'wrong'}">${written && score !== undefined
          ? `${score}/100 · ${status === 'correct' ? 'Pregunta aprobada' : 'Revisa tu respuesta'}`
          : status === 'correct' ? '¡Correcto, Hugo!' : 'Revisa este modelo'}</strong>
        ${written && typeof draft === 'string' ? `<p>Tu respuesta: <span class="written-submitted">${escapeText(draft)}</span></p>` : ''}
        ${written && isAiExpertSubject(lesson?.subject ?? 'ingles') && score !== undefined
          ? `<p>${aiGrade ? 'Corrección de JARVIS · IA' : 'Corrección local'}</p>` : ''}
        ${aiGrade ? renderExpertFeedback(aiGrade) : ''}
        <p class="english-solution">${written ? 'Respuesta modelo: ' : ''}<span lang="${language === 'en' ? 'en-GB' : language}">${item.solution}</span></p>
        ${item.translation ? `<p>En español: ${item.translation}</p>` : ''}
        ${settings?.explanations !== false && item.tip ? `<p>${item.tip}</p>` : ''}
        ${item.reply ? `<button class="button secondary compact" type="button" data-action="english-audio" data-value="${listening ? item.audio : item.reply}">${icon('volume', 17)} ${listening ? 'Volver a escuchar el mensaje' : 'Escuchar respuesta'}</button>` : ''}
        ${say ? '<p class="english-say">Repite la frase en voz alta como si hablaras por radio.</p>' : ''}
      </div>
      <div class="english-next-bar">
        <button class="button primary english-check" type="button" data-action="next"><span>Siguiente</span></button>
      </div>`}
  `;
}
