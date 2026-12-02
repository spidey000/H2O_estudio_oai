import { examPath, examProgress } from './exams.js';
import { describeEnglishAnswer } from './english.js';

const formatDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeZone: 'Europe/Madrid' });

function examDate(exam) {
  return `<time datetime="${exam.date}">${formatDate.format(new Date(exam.date + 'T12:00:00Z'))}</time>`;
}

export function renderExamCard(exam, attempts, rounds, icon) {
  const count = examProgress(exam, attempts, rounds).filter(stage => stage.passed).length;
  return `<a class="exam-card section-block" href="${examPath(exam)}">
    <span class="exam-card-icon">${icon('trophy', 24)}</span>
    <div><h2>${exam.title}</h2><p>${examDate(exam)} · ${count}/${exam.stages.length} etapas superadas</p></div>
    ${icon('chevron', 18)}
  </a>`;
}

export function renderExamPath(exam, attempts, rounds, icon) {
  const progress = examProgress(exam, attempts, rounds);
  const completed = progress.filter(stage => stage.passed).length;
  const current = progress.find(stage => stage.unlocked && !stage.passed);
  return `<section class="page-intro lesson-intro subject-tile subject-ingles unit-bedroom exam-heading">
    <a class="text-link" href="#/examenes">Todos los exámenes</a>
    <h1>${exam.title}</h1>
    <p>${exam.subject} · ${examDate(exam)}</p>
    <p>${exam.description}</p>
  </section>
  <div class="career-card exam-progress"><strong>${completed} de ${progress.length} etapas superadas</strong>
    <progress max="${progress.length}" value="${completed}" aria-label="Etapas superadas"></progress>
    ${current ? '' : '<span>¡Recorrido completado, Hugo! Puedes volver a practicar cualquier etapa.</span>'}
  </div>
  <details class="english-guide exam-guide">
    <summary>Guía rápida de la lección</summary>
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
    ${progress.map(stage => {
      const round = rounds[`${exam.lesson}:${stage.mode}`];
      const active = round && round.status !== 'complete';
      const action = active ? 'Continuar' : stage.passed ? 'Volver a practicar' : stage.best !== null ? 'Reintentar' : 'Empezar';
      return `<li class="exam-stage" data-state="${stage.passed ? 'passed' : stage.unlocked ? 'ready' : 'locked'}" ${stage === current ? 'aria-current="step"' : ''}>
        <span class="exam-node">${icon(stage.passed ? 'check' : stage.unlocked ? stage.icon : 'lock', 22)}</span>
        <article class="exam-stage-card"><h2>${stage.label}</h2><p>${stage.detail}</p>
          <p class="exam-target">${stage.best === null ? '' : `Mejor marca ${stage.best}/${stage.count} · `}Objetivo ${stage.goal}/${stage.count} aciertos</p>
          ${stage.unlocked ? `<button class="button ${stage === current ? 'primary' : 'secondary'} compact" type="button" data-action="exam-stage" data-mode="${stage.mode}" aria-label="${action}: ${stage.label}">${action}</button>`
            : '<span class="exam-target">Supera la etapa anterior para abrirla.</span>'}
        </article>
      </li>`;
    }).join('')}
  </ol>`;
}

export function renderSimulationAnswers(round, itemFor) {
  return `<section class="exam-corrections section-block"><h3>Corrección del simulacro</h3><ol>
    ${round.attempts.map(attempt => {
      const item = itemFor(round.mode, attempt.item);
      const lang = item.listening ? 'es' : 'en';
      return `<li><strong class="${attempt.correct ? 'correct' : 'wrong'}">${attempt.correct ? 'Acierto' : 'Para repasar'}</strong>
        <p>Tu respuesta <span lang="${lang}">${describeEnglishAnswer(item, attempt.answer)}</span></p>
        <p>Modelo <b lang="en">${item.solution}</b></p>
        ${item.translation ? `<p>${item.translation}</p>` : ''}
        ${!attempt.correct && item.tip ? `<p>${item.tip}</p>` : ''}
      </li>`;
    }).join('')}
  </ol></section>`;
}
