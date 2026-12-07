import { examPath, examProgress } from './exams.js';
import { describeEnglishAnswer } from './english.js';
import { artwork, backLink, segments } from './mission-ui.js';
import { reactor } from './stark-ui.js';

const formatDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeZone: 'Europe/Madrid' });

function examDate(exam) {
  return `<time datetime="${exam.date}">${formatDate.format(new Date(exam.date + 'T12:00:00Z'))}</time>`;
}

export function renderExamCard(exam, attempts, rounds, icon, full = false) {
  const progress = examProgress(exam, attempts, rounds);
  const count = progress.filter(stage => stage.passed).length;
  if (!full) return `<a class="exam-card section-block" href="${examPath(exam)}">
    <span class="exam-card-icon">${artwork('exam-trophy')}</span>
    <div><h2>${exam.title}</h2><p>${examDate(exam)}</p><p>${count}/${progress.length} etapas superadas</p></div>
    ${icon('chevron', 18)}
  </a>`;
  return `<article class="exam-deck-card armor">
    <header><span class="exam-card-icon">${artwork('exam-trophy')}</span><p class="eyebrow">${exam.subject}</p></header>
    <h2>${exam.title}</h2><p class="exam-date-row">${icon('calendar',22)} ${examDate(exam)}</p>
    <img class="exam-banner" src="/assets/stark/exam-clock.webp" alt="" width="420" height="135">
    <strong>${count} de ${progress.length} etapas superadas</strong>
    ${segments(progress.length, index => ({ state: progress[index].passed ? 'correct' : 'future', description: progress[index].label }), 'Etapas del examen')}
    <div class="exam-skills">${[['book','Gramática'],['headphones','Escucha'],['layers','Construcción de frases']].map(([symbol,label]) => `<span class="blue-panel">${icon(symbol,21)} ${label}</span>`).join('')}</div>
    <a class="button primary" href="${examPath(exam)}">${icon('play',22)} Preparar examen</a>
  </article>`;
}

export function renderExamPath(exam, attempts, rounds, icon, reviewing = false) {
  const progress = examProgress(exam, attempts, rounds, { unlockAll: reviewing });
  const completed = progress.filter(stage => stage.passed).length;
  const current = progress.find(stage => stage.unlocked && !stage.passed);
  return `<section class="mission-heading exam-heading">
    ${backLink('#/examenes', 'Exámenes', icon)}
    <p class="eyebrow mission-rule">${exam.subject}</p><h1>${exam.title}</h1>
    <p class="exam-date-row">${icon('calendar',18)} ${examDate(exam)}</p>
    <p>${exam.description}</p>
  </section>
  <div class="exam-progress armor"><strong>${completed} de ${progress.length} etapas superadas</strong>
    ${segments(progress.length, index => {
      const stage = progress[index];
      return { state: stage.passed ? 'correct' : stage === current ? 'current' : 'future', description: stage.label };
    }, 'Etapas superadas')}
    ${current ? '' : '<span>¡Recorrido completado, Hugo! Puedes volver a practicar cualquier etapa.</span>'}
  </div>
  <details class="english-guide exam-guide">
    <summary>${artwork('study-checklist')} Guía rápida de la lección ${icon('down',18)}</summary>
    <div class="english-guide-body">
      <ul class="english-examples">
        <li><b lang="en">This is</b> señala una cosa. <b lang="en">These are</b> señala varias.</li>
        <li><b lang="en">My</b> es «mi» o «mis». <b lang="en">Our</b> es «nuestro» o «nuestros».</li>
        <li><b lang="en">This is my alarm clock.</b> Este es mi despertador.</li>
        <li><b lang="en">These are our mission photos.</b> Estas son nuestras fotos de la misión.</li>
      </ul>
    </div>
  </details>
  <ol class="exam-track" aria-label="Recorrido de preparación">
    ${progress.map((stage, index) => {
      const round = rounds[`${exam.lesson}:${stage.mode}`];
      const active = round && round.status !== 'complete';
      const action = active ? 'Continuar' : stage.passed ? 'Volver a practicar' : stage.best !== null ? 'Reintentar' : 'Empezar';
      return `<li class="exam-stage" data-state="${stage.passed ? 'passed' : stage.unlocked ? 'ready' : 'locked'}" ${stage === current ? 'aria-current="step"' : ''}>
        <span class="exam-node">${index + 1}${stage.passed ? icon('check',15) : stage.unlocked ? '' : icon('lock',14)}</span>
        <article class="exam-stage-card ${stage === current ? 'armor' : 'blue-panel'}">${stage === current ? `${reactor()}${artwork(stage.id === 'escucha' ? 'listening-station' : 'exam-console', 'exam-stage-art')}` : ''}<h2>${stage.label}</h2><p>${({ 'singular-plural': 'this is · these are', posesivos: 'my · our', escucha: 'Escucha a JARVIS', frases: 'Ordena las palabras', simulacro: `${stage.count} preguntas` })[stage.id] ?? stage.detail}</p>
          <p class="exam-target">${stage.best === null ? '' : `Mejor marca ${stage.best}/${stage.count} · `}Objetivo ${stage.goal}/${stage.count} aciertos</p>
          ${stage.unlocked ? `<button class="button ${stage === current ? 'primary' : 'secondary'} compact" type="button" data-action="exam-stage" data-mode="${stage.mode}" aria-label="${action}: ${stage.label}">${action}</button>`
            : `<span class="exam-lock">${icon('lock',14)} Bloqueada</span>`}
        </article>
      </li>`;
    }).join('')}
  </ol>
  <p class="mission-module-note">${reviewing ? 'Puedes revisar todas las etapas.' : 'Supera una etapa para abrir la siguiente.'}</p>`;
}

export function renderSimulationAnswers(round, itemFor, icon) {
  return `<section class="exam-corrections section-block"><h3>Corrección del simulacro</h3><ol>
    ${round.attempts.map(attempt => {
      const item = itemFor(round.mode, attempt.item);
      const lang = item.listening ? 'es' : 'en';
      return `<li><strong class="${attempt.correct ? 'correct' : 'wrong'}">${attempt.correct ? 'Acierto' : 'Para repasar'}</strong>
        <p>Tu respuesta <span lang="${lang}">${describeEnglishAnswer(item, attempt.answer)}</span></p>
        <p>Modelo <b lang="en-GB">${item.solution}</b></p>
        <button class="button secondary compact" type="button" data-action="english-audio" data-value="${item.reply}">${icon('volume', 17)} Escuchar respuesta</button>
        ${item.translation ? `<p>${item.translation}</p>` : ''}
        ${!attempt.correct && item.tip ? `<p>${item.tip}</p>` : ''}
      </li>`;
    }).join('')}
  </ol></section>`;
}
