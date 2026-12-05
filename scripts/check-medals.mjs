import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { LESSONS, STUDY_DEFAULTS, studyActivity } from '../public/curriculum.js';
import { ENGLISH_BANK, correctEnglishAnswer } from '../public/english.js';
import { UNIT_AUDIO } from '../public/english-units.js';
import { createRound, exerciseProgress, EXERCISES, lessonProgress, LEVELS, MEDAL_QUESTIONS, SUBJECTS, TABLES } from '../public/model.js';

function historyRound(itemIds, fields, { roundSize = itemIds.length, legacy = false } = {}) {
  const round = crypto.randomUUID();
  return itemIds.map((item, index) => ({
    id: `${round}:${index}`, round, item, correct: true, at: index + 1,
    ...(!legacy ? { roundSize } : {}), ...fields
  }));
}

const [identify, apply] = LESSONS.agua.modes;
const scienceRound = (mode, level, options, start = 0) => historyRound(
  studyActivity(mode).bank.filter(item => item.level === level).slice(start, start + 3).map(item => item.id),
  { lesson: 'agua', subject: 'ciencias', mode, level },
  options
);
const firstRound = scienceRound(identify, 1, { legacy: true });
assert.equal(exerciseProgress([...firstRound, ...firstRound], 'agua', identify).rounds, 1);
const partial = [...firstRound, ...scienceRound(identify, 1, { roundSize: 4 })];
assert.equal(exerciseProgress(partial, 'agua', identify).passed, false);

assert.equal(exerciseProgress([...firstRound, ...scienceRound(identify, 1)], 'agua', identify).passed, false);
const oneExercise = [...firstRound, ...scienceRound(identify, 1, {}, 3)];
assert.deepEqual(exerciseProgress(oneExercise, 'agua', identify).stages.map(stage => stage.passed), [true, false, false]);
assert.equal(createRound(null, identify, STUDY_DEFAULTS, undefined, oneExercise).level, 2);
assert.equal(createRound(null, apply, STUDY_DEFAULTS, undefined, oneExercise).level, 1);
assert.equal(lessonProgress(oneExercise, 'agua').stages[0].completed, 1);
assert.equal(lessonProgress(oneExercise, 'agua').stages[0].passed, false);

const bothExercises = [...oneExercise, ...scienceRound(apply, 1), ...scienceRound(apply, 1, {}, 3)];
assert.deepEqual(lessonProgress(bothExercises, 'agua').stages.map(stage => stage.passed), [true, false, false]);
const finished = [...bothExercises];
for (const mode of LESSONS.agua.modes) {
  for (const level of [2, 3]) finished.push(...scienceRound(mode, level), ...scienceRound(mode, level, {}, 3));
}
assert.equal(lessonProgress(finished, 'agua').finished, true);

const mathRound = (mode, level = 1) => historyRound(TABLES, { table: 6, mode, level })
  .map(({ item, ...entry }) => ({ ...entry, factor: item }));
const math = ['practice', 'practice', 'mixed', 'mixed', 'runner', 'runner'].flatMap(mode => mathRound(mode));
assert.equal(exerciseProgress(math, 6, 'practice').stages[0].passed, true);
assert.equal(exerciseProgress(math, 6, 'rapid').stages[0].distinct, 0);
assert.equal(lessonProgress(math, 6).stages[0].passed, false);
assert.equal(createRound(6, 'practice', EXERCISES.practice.defaults, undefined, math).level, 2);
assert.equal(createRound(6, 'rapid', EXERCISES.rapid.defaults, undefined, math).level, 1);
const finishedTable = ['practice', 'rapid'].flatMap(mode =>
  [1, 2, 3].flatMap(level => [...mathRound(mode, level), ...mathRound(mode, level)]));
assert.equal(lessonProgress(finishedTable, 6).finished, true);

for (const lesson of SUBJECTS.flatMap(subject => subject.lessons).filter(lesson => !lesson.table)) {
  for (const mode of lesson.modes) {
    const bank = studyActivity(mode)?.bank ?? ENGLISH_BANK[mode];
    assert.equal(new Set(bank.map(card => card.id)).size, bank.length, mode);
    for (const [index, label] of LEVELS.entries()) {
      const cards = bank.filter(card => card.level === index + 1);
      const prompts = new Set(cards.map(card => JSON.stringify([card.clue, card.passage, card.prompt ?? card.solution])));
      assert.ok(prompts.size >= MEDAL_QUESTIONS, `${mode} · ${label}`);
      assert.ok(cards.every(card => correctEnglishAnswer(card, card.correct)), mode);
    }
  }
}
for (const clip of UNIT_AUDIO) {
  assert.ok(existsSync(new URL(`../public/assets/english/${clip.name}.mp3`, import.meta.url)), clip.name);
}
console.log('Seis preguntas diferentes por nivel, audios, rondas históricas y medallas verificadas.');
