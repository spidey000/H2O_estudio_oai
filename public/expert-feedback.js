import { escapeText } from './stark-ui.js';

export const EXPERT_TEXT_SUBJECTS = ['lengua', 'ciencias', 'ingles'];
const errorFields = ['error', 'whyWrong', 'correction', 'whyCorrect'];
const boundedText = (value, limit) => typeof value === 'string' && value.length <= limit && Boolean(value.trim());

export function validExpertFeedback(grade) {
  return Number.isInteger(grade?.score) && grade.score >= 1 && grade.score <= 100 &&
    boundedText(grade.feedback, 180) && Array.isArray(grade.errors) &&
    (grade.score === 100 ? grade.errors.length === 0 : grade.errors.length > 0) &&
    grade.errors.length <= 4 && grade.errors.every(error =>
      errorFields.every(field => boundedText(error?.[field], 280)));
}

export function renderExpertFeedback(grade) {
  const details = grade.errors?.length ? `<ul class="expert-errors">${grade.errors.map(error => `<li>
      <p class="expert-error"><b>Error:</b> ${escapeText(error.error)}</p>
      <p><b>Por qué está mal:</b> ${escapeText(error.whyWrong)}</p>
      <p><b>Corrección:</b> ${escapeText(error.correction)}</p>
      <p><b>Por qué funciona:</b> ${escapeText(error.whyCorrect)}</p>
    </li>`).join('')}</ul>` : '';
  return `<p class="written-submitted">${escapeText(grade.feedback)}</p>${details}`;
}
