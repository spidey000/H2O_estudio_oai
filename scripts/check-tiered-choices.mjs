import assert from 'node:assert/strict';
import { SUBJECTS, studyActivity, textItem } from '../public/curriculum.js';
import { ENGLISH_BANK, describeEnglishAnswer } from '../public/english.js';
import { createRound, cleanAttempt, validAttempt } from '../public/model.js';
import { isWrittenPractice } from '../public/written-answers.js';
import { CHOICE_VERSION, choiceSimilarity, mathChoices, tieredItem } from '../public/tiered-choices.js';

let questions = 0;
for (const subject of SUBJECTS) {
  const tiers = [[], [], []];
  for (const lesson of subject.lessons) for (const mode of lesson.modes) {
    for (const card of (studyActivity(mode)?.bank ?? ENGLISH_BANK[mode]).filter(item => item.choices)) {
      const shown = tieredItem(mode, card);
      const labels = shown.choices.map(option => option.label.normalize('NFC').trim());
      assert.equal(labels.length, 3, `${mode}/${card.id}`);
      assert.equal(new Set(labels).size, 3, `${mode}/${card.id}`);
      assert.equal(shown.correct, card.correct);
      assert.equal(tieredItem(mode, card, 0), card);
      const similarities = labels.filter((_, index) => index !== shown.correct)
        .map(label => choiceSimilarity(label, labels[shown.correct]));
      tiers[card.level - 1].push([Math.min(...similarities), Math.max(...similarities)]);
      questions++;
    }
  }
  const average = (tier, index) => tiers[tier].reduce((sum, pair) => sum + pair[index], 0) / tiers[tier].length;
  assert.ok(average(1, 1) > average(0, 1), subject.id);
  assert.ok(average(2, 0) > average(1, 0), subject.id);
  assert.ok(average(2, 1) > average(1, 1), subject.id);
}

for (let table = 1; table <= 10; table++) for (let factor = 1; factor <= 10; factor++) {
  const product = table * factor;
  const distances = [1, 2, 3].map(level => {
    const choices = mathChoices({ table, factor, level }, table, factor);
    assert.equal(new Set(choices).size, 3);
    assert.ok(choices.includes(product));
    return choices.filter(value => value !== product).map(value => Math.abs(value - product)).sort((a, b) => a - b);
  });
  assert.ok(distances[0].every(distance => distance >= 8));
  assert.equal(distances[1][0], 1);
  assert.ok(distances[1][1] >= 8);
  assert.ok(distances[2].every(distance => distance <= 2));
}

const card = textItem('animals-pronunciacion', '7');
const round = createRound(null, 'animals-pronunciacion', { choicePractice: true, count: 3, order: 'ordered' }, [card.id]);
assert.equal(round.choiceVersion, CHOICE_VERSION);
assert.equal(isWrittenPractice(round, card), false);
assert.equal(isWrittenPractice({ ...round, settings: {} }, card), true);
const attempt = {
  id: round.id + ':0', round: round.id, mode: round.mode, subject: 'ingles', lesson: 'animals',
  item: card.id, answer: 2, level: 3, at: Date.now(), ms: 500, choiceVersion: CHOICE_VERSION
};
assert.equal(validAttempt(attempt), true);
assert.equal(validAttempt({ ...attempt, choiceVersion: undefined }), false);
assert.equal(cleanAttempt(attempt).choiceVersion, CHOICE_VERSION);
assert.equal(cleanAttempt(attempt).correct, false);
assert.ok(describeEnglishAnswer(tieredItem(round.mode, card, CHOICE_VERSION), attempt.answer));
console.log(`${questions} preguntas de selección y 300 operaciones con opciones verificadas en los tres niveles.`);
