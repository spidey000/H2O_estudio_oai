import assert from 'node:assert/strict';
import { SUBJECTS, studyActivity, textItem } from '../public/curriculum.js';
import { ENGLISH_BANK } from '../public/english.js';
import { cleanAttempt, validAttempt } from '../public/model.js';
import { gradeWrittenAnswer, isWrittenQuestion, numericReviewScore, writtenAnswerSpec } from '../public/written-answers.js';

let questions = 0;
for (const lesson of SUBJECTS.flatMap(subject => subject.lessons)) {
  for (const mode of lesson.modes) {
    for (const card of studyActivity(mode)?.bank ?? ENGLISH_BANK[mode]) {
      if (card.level !== 3) {
        assert.equal(isWrittenQuestion(mode, card), false);
        continue;
      }
      questions++;
      const { model, alternatives, listening } = writtenAnswerSpec(mode, card);
      const context = `${mode}/${card.id}`;
      assert.equal(isWrittenQuestion(mode, card), true, context);
      for (const answer of [model, ...(alternatives?.answers ?? [])]) {
        assert.equal(gradeWrittenAnswer(mode, card, answer).score, 100, `${context}: ${answer}`);
      }
      if (!listening) for (const [index, choice] of (card.choices ?? []).entries()) {
        if (index !== card.correct) assert.equal(gradeWrittenAnswer(mode, card, choice.label).correct, false, context);
      }
    }
  }
}

const condensation = textItem('agua-identificar', '7');
assert.deepEqual(gradeWrittenAnswer('agua-identificar', condensation, '  condensasion  '), { score: 88, correct: true });
assert.equal(gradeWrittenAnswer('agua-identificar', condensation, 'evaporación').correct, false);
const item = { solution: 'Small worms hide below.' };
assert.deepEqual(gradeWrittenAnswer('animal-rhythm-ordena', item, 'Smal worms hide belwo'), { score: 75, correct: true });
assert.equal(gradeWrittenAnswer('animal-rhythm-ordena', item, 'Small worms do not hide below').correct, false);
assert.equal(gradeWrittenAnswer('tildes-aplicar', textItem('tildes-aplicar', '7'), 'laser').correct, false);
assert.equal(gradeWrittenAnswer('frases-aplicar', textItem('frases-aplicar', '8'), 'El taller está abierto Entramos').correct, false);
assert.equal(isWrittenQuestion('exam-bedroom-leccion-2-2026-12-09-simulacro', { level: 3 }), false);
assert.equal(numericReviewScore(true), 100);
assert.equal(numericReviewScore(false), 1);

const round = crypto.randomUUID();
const attempt = {
  id: round + ':0', round, mode: 'agua-identificar', subject: 'ciencias', lesson: 'agua',
  item: '7', answer: 'Condensasion', level: 3, at: Date.now(), ms: 500, score: 1, correct: false
};
assert.equal(validAttempt(attempt), true);
assert.equal(cleanAttempt(attempt).score, 88);
assert.equal(cleanAttempt(attempt).correct, true);
assert.equal(validAttempt({ ...attempt, item: '1' }), false);
assert.equal(validAttempt({ ...attempt, answer: 'x'.repeat(281) }), false);
const previous = { ...attempt, answer: condensation.correct };
assert.equal(validAttempt(previous), true);
assert.equal(cleanAttempt(previous).correct, true);
assert.equal(cleanAttempt(previous).score, undefined);
console.log(`${questions} preguntas de Experto verificadas, con rúbricas, distractores e historial anterior.`);
