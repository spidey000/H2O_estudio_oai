import { ENGLISH_ACTIVITIES, ENGLISH_BANK, ENGLISH_LESSON, validEnglishAnswer, correctEnglishAnswer } from './english.js';
import { SUBJECTS as TEXT_SUBJECTS, LESSONS, studyActivity, textItem } from './curriculum.js';
import { validRunnerQuestion, runnerQuestionResult } from './runner-challenges.js';
import { gradeWrittenAnswer, isWrittenQuestion, numericReviewScore, validWrittenAnswer } from './written-answers.js';
import { CHOICE_VERSION, tieredItem, validChoiceVersion } from './tiered-choices.js';

export const DEFAULT_MATH_SECONDS = 7;
export const MAX_MATH_SECONDS = 120;
export const ANSWER_REVIEW_MS = 10_000;

export function validMathSeconds(seconds) {
  return Number.isInteger(seconds) && seconds >= 1 && seconds <= MAX_MATH_SECONDS;
}

export function mathTimeLimit(settings) {
  return settings.timer ? (settings.timeoutSeconds ?? DEFAULT_MATH_SECONDS) * 1000 : null;
}
export const TABLES = Array.from({ length: 10 }, (_, index) => index + 1);

export const MATH_SUBJECT = {
  id: 'matematicas', label: 'Matemáticas', icon: 'calculator',
  lessons: TABLES.map(table => ({
    id: `tabla-${table}`, subject: 'matematicas', table, label: `Tabla del ${table}`, modes: ['practice', 'rapid'],
    mission: `Shuri prepara 3 cajas con ${table === 1 ? 'una batería' : `${table} baterías`} en cada una. ¿Cuántas baterías hay en total? Cuéntale a JARVIS qué multiplicación has usado.`
  }))
};

export const SUBJECTS = [MATH_SUBJECT, ...TEXT_SUBJECTS];

export const EXERCISES = {
  practice: {
    label: 'Práctica de multiplicar',
    description: 'Resuelve multiplicaciones a tu ritmo.',
    icon: 'target',
    defaults: { count: 10, order: 'random', min: 1, max: 10, swap: false, timer: true }
  },
  rapid: {
    label: 'Repaso rápido',
    description: 'Ponte a prueba con una ronda corta.',
    icon: 'bolt',
    defaults: { count: 5, order: 'random', min: 1, max: 10, swap: true, timer: true }
  },
  mixed: {
    label: 'Práctica combinada',
    icon: 'grid',
    defaults: { count: 10, order: 'random', min: 1, max: 10, swap: false, timer: true, tables: [] }
  }
};

export function exerciseKey(table, mode) {
  const lesson = Object.hasOwn(ENGLISH_ACTIVITIES, mode) ? ENGLISH_LESSON.id : studyActivity(mode)?.lesson ?? table ?? 'mixed';
  return `${lesson}:${mode}`;
}

function questionGroup(values, random, previous) {
  const group = [...values];
  if (!random) return group;
  for (let index = group.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [group[index], group[other]] = [group[other], group[index]];
  }
  if (group.length > 1 && group[0] === previous) {
    [group[0], group[1]] = [group[1], group[0]];
  }
  return group;
}

export function createRound(table, mode, settings, reviewItems, history = [], { preview = false, medals } = {}) {
  const english = Object.hasOwn(ENGLISH_ACTIVITIES, mode);
  const activity = studyActivity(mode);
  const lesson = english ? ENGLISH_LESSON.id : activity?.lesson;
  const unlocked = activity?.exam ? activity.level : mode === 'mixed' ? 1 : exerciseProgress(history, lesson ?? table, mode, medals).level;
  const configuredLevel = Number(settings.difficulty);
  const selectedLevel = configuredLevel >= 1 && configuredLevel <= LEVELS.length && Number.isInteger(configuredLevel);
  const level = activity?.exam || !selectedLevel ? unlocked : Math.min(preview ? LEVELS.length : unlocked, configuredLevel);
  const round = {
    id: crypto.randomUUID(), table, mode, level, review: Boolean(reviewItems), settings: { ...settings },
    index: 0, status: 'question', elapsed: 0, draft: '', attempts: []
  };
  if (lesson) {
    const pool = (activity?.bank ?? ENGLISH_BANK[mode]).filter(item => item.level === level).map(item => item.id);
    const lastSeen = new Map();
    for (const attempt of history) {
      if (attempt.mode === mode) lastSeen.set(attempt.item, Math.max(attempt.at, lastSeen.get(attempt.item) ?? 0));
    }
    const items = questionGroup(pool, settings.order === 'random')
      .sort((a, b) => (lastSeen.get(a) ?? 0) - (lastSeen.get(b) ?? 0));
    const due = english || activity?.subject === 'ingles' ? englishReview(history, mode).due.filter(id => pool.includes(id)) : [];
    const questions = reviewItems ?? [...due, ...items.filter(id => !due.includes(id))].slice(0, settings.count);
    return { ...round, lesson, level: reviewItems ? textItem(mode, questions[0])?.level ?? level : level, questions, draft: null,
      ...(!activity?.exam ? { choiceVersion: CHOICE_VERSION } : {}) };
  }
  const mixed = mode === 'mixed';
  const tables = mixed ? TABLES.filter(value => settings.tables.includes(value)) : [table];
  if (!tables.length) throw new RangeError('Elige al menos una tabla.');
  const count = Math.max(settings.count, tables.length);
  const factors = TABLES.filter(value => value >= settings.min && value <= settings.max);
  const adjustment = medals?.[exerciseKey(table, mode)];
  const cutoff = adjustment?.level != null ? adjustment.updated : 0;
  const mastered = new Set(mixed ? [] : history
    .filter(entry => (!cutoff || entry.at > cutoff) && entry.correct && entry.table === table && entry.mode === mode && (entry.level ?? 1) === level)
    .map(entry => entry.factor));
  const tableOrder = [];
  while (tableOrder.length < count) {
    tableOrder.push(...questionGroup(tables, true, tableOrder.at(-1)));
  }
  const decks = new Map(tables.map(value => [value, {
    factors: [], previous: undefined, level: mixed && !(preview && selectedLevel) ? lessonProgress(history, value, medals).level : level
  }]));
  const questions = tableOrder.slice(0, count).map(value => {
    const deck = decks.get(value);
    if (!deck.factors.length) {
      deck.factors = questionGroup(factors, true, deck.previous);
      if (!mixed && mastered.size < MEDAL_QUESTIONS) {
        deck.factors.sort((a, b) => Number(mastered.has(a)) - Number(mastered.has(b)));
      }
    }
    const factor = deck.factors.shift();
    deck.previous = factor;
    return { table: value, factor, level: deck.level, flipped: (settings.swap || deck.level > 1) && Math.random() < 0.5 };
  });
  return { ...round, questions, ...(mixed ? { tables } : {}) };
}

const reviewIntervals = [1, 3, 7, 14];
const dayInMs = 86400000;

export function englishReview(history, mode, now = Date.now()) {
  const schedule = new Map();
  const answered = history.filter(entry => entry.subject === 'ingles' && entry.mode === mode && textItem(mode, entry.item))
    .sort((a, b) => a.at - b.at);
  for (const entry of answered) {
    const previous = schedule.get(entry.item);
    if (!entry.correct || !previous || entry.at >= previous.due) {
      const interval = entry.correct && previous ? Math.min(previous.interval + 1, reviewIntervals.length - 1) : 0;
      schedule.set(entry.item, { id: entry.item, interval, due: entry.at + reviewIntervals[interval] * dayInMs });
    }
  }
  const ordered = [...schedule.values()].sort((a, b) => a.due - b.due);
  return { due: ordered.filter(item => item.due <= now).map(item => item.id), next: ordered.find(item => item.due > now)?.due };
}

export function summarize(attempts) {
  const total = attempts.length;
  const correct = attempts.filter(attempt => attempt.correct);
  const times = attempts.map(attempt => attempt.ms).sort((a, b) => a - b);
  const middle = Math.floor(total / 2);
  return {
    total, correct: correct.length, wrong: total - correct.length,
    accuracy: total ? Math.round(correct.length * 100 / total) : null,
    average: total ? times.reduce((sum, ms) => sum + ms, 0) / total : null,
    median: total ? (times[middle] + times[Math.floor((total - 1) / 2)]) / 2 : null,
    fastest: correct.reduce((fastest, attempt) => fastest === null ? attempt.ms : Math.min(fastest, attempt.ms), null),
    totalTime: times.reduce((sum, ms) => sum + ms, 0),
    points: attempts.reduce((sum, attempt) => sum + earnedPoints(attempt), 0),
    days: new Set(attempts.map(attempt => dateKey(new Date(attempt.at)))).size,
    rounds: new Set(attempts.map(attempt => attempt.round)).size
  };
}

export function dateKey(date, mode = 'day') {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return mode === 'month' ? `${year}-${month}` : `${year}-${month}-${day}`;
}

export function streak(attempts, now = new Date()) {
  const days = new Set(attempts.map(attempt => dateKey(new Date(attempt.at))));
  const day = new Date(now);
  if (!days.has(dateKey(day))) day.setDate(day.getDate() - 1);
  let count = 0;
  while (days.has(dateKey(day))) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

export function validAttempt(attempt) {
  const validCommon = attempt &&
    /^[a-f0-9-]{36}:\d{1,9}$/.test(attempt.id) &&
    /^[a-f0-9-]{36}$/.test(attempt.round) &&
    attempt.id.startsWith(`${attempt.round}:`) &&
    (Number(attempt.id.split(':')[1]) < 30 || attempt.mode==='runner' && attempt.roundSize===undefined) &&
    typeof attempt.mode === 'string' &&
    (attempt.level === undefined || [1, 2, 3].includes(attempt.level)) &&
    (attempt.roundSize === undefined || (Number.isInteger(attempt.roundSize) && attempt.roundSize > Number(attempt.id.split(':')[1]) && attempt.roundSize <= 30)) &&
    Number.isInteger(attempt.ms) && attempt.ms >= 0 && attempt.ms <= 3600000 &&
    Number.isSafeInteger(attempt.at) && attempt.at > 0 && attempt.at <= 8640000000000000;
  if (!validCommon) return false;
  const item = textItem(attempt.mode, attempt.item);
  const validTextAnswer = () => {
    if (attempt.choiceVersion !== undefined && (!validChoiceVersion(attempt.choiceVersion) ||
        !item?.choices || !Number.isInteger(attempt.answer) || attempt.mode.startsWith('exam-'))) return false;
    return typeof attempt.answer === 'string'
      ? isWrittenQuestion(attempt.mode, item) && validWrittenAnswer(attempt.answer)
      : validEnglishAnswer(tieredItem(attempt.mode, item, attempt.choiceVersion ?? 0), attempt.answer);
  };
  if (Object.hasOwn(ENGLISH_ACTIVITIES, attempt.mode)) {
    return attempt.subject === 'ingles' && attempt.lesson === ENGLISH_LESSON.id && Object.hasOwn(ENGLISH_ACTIVITIES, attempt.mode) &&
      validTextAnswer();
  }
  const activity = studyActivity(attempt.mode);
  if (activity) return attempt.subject === activity.subject && attempt.lesson === activity.lesson &&
    validTextAnswer();
  return attempt.subject === undefined &&
    TABLES.includes(attempt.table) && (Object.hasOwn(EXERCISES, attempt.mode) || attempt.mode === 'runner') &&
    TABLES.includes(attempt.factor) && typeof attempt.flipped === 'boolean' &&
    (attempt.challenge === undefined || attempt.mode === 'runner' && validRunnerQuestion(attempt.challenge) &&
      [0,1].includes(attempt.hintsUsed) &&
      (!attempt.challenge.other || attempt.table*attempt.factor>attempt.challenge.other.table*attempt.challenge.other.factor)) &&
    (attempt.answer === null ? attempt.mode !== 'runner' && validMathSeconds(attempt.ms / 1000) :
      Number.isInteger(attempt.answer) && attempt.answer >= 0 && attempt.answer <= 999);
}

export function cleanAttempt(attempt) {
  if (attempt.subject === 'ingles' || studyActivity(attempt.mode)) {
    const { id, round, subject, lesson, mode, item, answer, ms, at, roundSize, choiceVersion } = attempt;
    const question = textItem(mode, item);
    const grade = typeof answer === 'string' ? gradeWrittenAnswer(mode, question, answer) : { correct: correctEnglishAnswer(question, answer) };
    return { id, round, subject, lesson, mode, item, answer, ms, at, level: question.level,
      ...(roundSize ? { roundSize } : {}), ...(validChoiceVersion(choiceVersion) ? { choiceVersion } : {}), ...grade };
  }
  const { id, round, table, mode, factor, flipped, answer, ms, at, level, roundSize, challenge, hintsUsed } = attempt;
  const prompt = challenge && {type:challenge.type,
    ...(challenge.missing!==undefined ? {missing:challenge.missing} : {}),
    ...(challenge.other ? {other:{table:challenge.other.table,factor:challenge.other.factor}} : {}) };
  const correct = answer === runnerQuestionResult(attempt);
  return { id, round, table, mode, factor, flipped, answer, ms, at, level: level ?? 1, ...(roundSize ? { roundSize } : {}),
    ...(prompt ? {challenge:prompt,hintsUsed} : {}), correct,
    ...(level === 3 && mode !== 'runner' ? { score: numericReviewScore(correct) } : {}) };
}

export const LEVELS = ['Inicial', 'Avanzado', 'Experto'];
export const MEDAL_QUESTIONS = 6;
export const MEDAL_ROUNDS = 2;

function lessonAttempts(attempts, lesson) {
  return attempts.filter(entry => typeof lesson === 'number' ? entry.table === lesson : entry.lesson === lesson);
}

function activeStage(stages) {
  return { ...(stages.find(stage => !stage.passed) ?? stages.at(-1)), stages, finished: stages.every(stage => stage.passed) };
}

function progressForExercise(attempts, mode, adjustment) {
  const manual = adjustment?.level != null;
  if (manual) attempts = attempts.filter(entry => entry.at > adjustment.updated);
  const activity = studyActivity(mode);
  const bank = activity?.bank ?? ENGLISH_BANK[mode];
  const legacyRoundSize = bank ? activity ? 3 : 4 : 5;
  const rounds = new Map();
  for (const entry of attempts) {
    const group = rounds.get(entry.round) ?? { answers: new Set(), size: undefined };
    group.answers.add(entry.id);
    group.size ??= entry.roundSize;
    rounds.set(entry.round, group);
  }

  const stages = LEVELS.map((label, index) => {
    const level = index + 1;
    const target = MEDAL_QUESTIONS;
    const correct = attempts.filter(entry => entry.correct && (entry.level ?? 1) === level);
    const distinct = new Set(correct.map(entry => entry.item ?? entry.factor)).size;
    const completedRounds = new Set(correct.filter(entry => {
      const { answers, size } = rounds.get(entry.round);
      return answers.size >= (size ?? legacyRoundSize);
    }).map(entry => entry.round)).size;
    const awarded = manual && level <= adjustment.level;
    return { label, level, distinct, rounds: completedRounds, target, awarded,
      passed: awarded || distinct >= target && completedRounds >= MEDAL_ROUNDS };
  });
  return activeStage(stages);
}

export function exerciseProgress(attempts, lesson, mode, medals = {}) {
  return progressForExercise(lessonAttempts(attempts, lesson).filter(entry => entry.mode === mode), mode, medals[exerciseKey(lesson, mode)]);
}

export function lessonProgress(attempts, lesson, medals = {}) {
  const relevant = lessonAttempts(attempts, lesson);
  const modes = typeof lesson === 'number' ? MATH_SUBJECT.lessons[lesson - 1].modes
    : lesson === ENGLISH_LESSON.id ? Object.keys(ENGLISH_ACTIVITIES) : LESSONS[lesson].modes;
  const exercises = Object.fromEntries(modes.map(mode => [mode,
    progressForExercise(relevant.filter(entry => entry.mode === mode), mode, medals[exerciseKey(lesson, mode)])]));
  const stages = LEVELS.map((label, index) => {
    const completed = modes.filter(mode => exercises[mode].stages[index].passed).length;
    return { label, level: index + 1, completed, target: modes.length, passed: completed === modes.length };
  });
  return { ...activeStage(stages), exercises };
}

export function earnedPoints(attempt) {
  return attempt.correct ? (attempt.level ?? 1) * 5 + 5 : 0;
}

export function career(attempts) {
  const points = attempts.reduce((sum, attempt) => sum + earnedPoints(attempt), 0);
  const level = Math.floor((1 + Math.sqrt(1 + points * 8 / 100)) / 2);
  const floor = 50 * (level - 1) * level;
  const next = 50 * level * (level + 1);
  return { points, level, floor, next };
}
