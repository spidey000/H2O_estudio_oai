import { ENGLISH_ACTIVITIES, ENGLISH_BANK, ENGLISH_LESSON, englishItem, validEnglishAnswer, correctEnglishAnswer } from './english.js';
import { LESSONS, studyActivity, textItem } from './curriculum.js';

export const TABLES = Array.from({ length: 10 }, (_, index) => index + 1);

export { SUBJECTS } from './curriculum.js';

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

export function createRound(table, mode, settings, reviewItems, history = []) {
  const english = Object.hasOwn(ENGLISH_ACTIVITIES, mode);
  const activity = studyActivity(mode);
  const lesson = english ? ENGLISH_LESSON.id : activity?.lesson;
  const unlocked = mode === 'mixed' ? 1 : lessonProgress(history, lesson ?? table).level;
  const level = settings.difficulty === 'auto' || !settings.difficulty ? unlocked : Math.min(unlocked, Number(settings.difficulty));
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
    const questions = reviewItems ?? items.slice(0, settings.count);
    return { ...round, lesson, level: reviewItems ? textItem(mode, questions[0])?.level ?? level : level, questions, draft: null };
  }
  const mixed = mode === 'mixed';
  const tables = mixed ? TABLES.filter(value => settings.tables.includes(value)) : [table];
  if (!tables.length) throw new RangeError('Elige al menos una tabla.');
  const count = Math.max(settings.count, tables.length);
  const random = settings.order === 'random';
  const factors = TABLES.filter(value => value >= settings.min && value <= settings.max);
  const tableOrder = [];
  while (tableOrder.length < count) {
    tableOrder.push(...questionGroup(tables, random, tableOrder.at(-1)));
  }
  const decks = new Map(tables.map(value => {
    const seen = new Map();
    for (const entry of history) {
      if (entry.table === value) seen.set(entry.factor, Math.max(entry.at, seen.get(entry.factor) ?? 0));
    }
    return [value, { factors: [], previous: undefined, seen, level: mixed ? lessonProgress(history, value).level : level }];
  }));
  const questions = tableOrder.slice(0, count).map(value => {
    const deck = decks.get(value);
    if (!deck.factors.length) {
      deck.factors = questionGroup(factors, random, deck.previous)
        .sort((a, b) => (deck.seen.get(a) ?? 0) - (deck.seen.get(b) ?? 0));
    }
    const factor = deck.factors.shift();
    deck.previous = factor;
    return { table: value, factor, level: deck.level, flipped: (settings.swap || deck.level > 1) && Math.random() < 0.5 };
  });
  return { ...round, questions, ...(mixed ? { tables } : {}) };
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
    /^[a-f0-9-]{36}:\d{1,2}$/.test(attempt.id) &&
    /^[a-f0-9-]{36}$/.test(attempt.round) &&
    attempt.id.startsWith(`${attempt.round}:`) &&
    Number(attempt.id.split(':')[1]) < 30 &&
    typeof attempt.mode === 'string' &&
    (attempt.level === undefined || [1, 2, 3].includes(attempt.level)) &&
    (attempt.roundSize === undefined || (Number.isInteger(attempt.roundSize) && attempt.roundSize > Number(attempt.id.split(':')[1]) && attempt.roundSize <= 30)) &&
    Number.isInteger(attempt.ms) && attempt.ms >= 0 && attempt.ms <= 3600000 &&
    Number.isSafeInteger(attempt.at) && attempt.at > 0 && attempt.at <= 8640000000000000;
  if (!validCommon) return false;
  if (attempt.subject === 'ingles') {
    return attempt.lesson === ENGLISH_LESSON.id && Object.hasOwn(ENGLISH_ACTIVITIES, attempt.mode) &&
      validEnglishAnswer(englishItem(attempt.mode, attempt.item), attempt.answer);
  }
  const activity = studyActivity(attempt.mode);
  if (activity) return attempt.subject === activity.subject && attempt.lesson === activity.lesson &&
    validEnglishAnswer(textItem(attempt.mode, attempt.item), attempt.answer);
  return attempt.subject === undefined &&
    TABLES.includes(attempt.table) && Object.hasOwn(EXERCISES, attempt.mode) &&
    TABLES.includes(attempt.factor) && typeof attempt.flipped === 'boolean' &&
    Number.isInteger(attempt.answer) && attempt.answer >= 0 && attempt.answer <= 999;
}

export function cleanAttempt(attempt) {
  if (attempt.subject === 'ingles' || studyActivity(attempt.mode)) {
    const { id, round, subject, lesson, mode, item, answer, ms, at, roundSize } = attempt;
    const question = textItem(mode, item);
    return { id, round, subject, lesson, mode, item, answer, ms, at, level: question.level, ...(roundSize ? { roundSize } : {}), correct: correctEnglishAnswer(question, answer) };
  }
  const { id, round, table, mode, factor, flipped, answer, ms, at, level, roundSize } = attempt;
  return { id, round, table, mode, factor, flipped, answer, ms, at, level: level ?? 1, ...(roundSize ? { roundSize } : {}), correct: answer === table * factor };
}

export const LEVELS = ['Inicial', 'Avanzado', 'Experto'];

export function lessonProgress(attempts, lesson) {
  const relevant = attempts.filter(entry => typeof lesson === 'string' ? entry.lesson === lesson : entry.table === lesson);
  const target = level => LESSONS[lesson] ? 6 : lesson === ENGLISH_LESSON.id || level === 1 ? 8 : 10;
  const complete = new Map();
  for (const entry of attempts) {
    const group = complete.get(entry.round) ?? { count: 0, target: entry.roundSize ?? (entry.subject === 'ingles' ? 4 : 5) };
    group.count++;
    complete.set(entry.round, group);
  }
  const stages = LEVELS.map((label, index) => {
    const level = index + 1;
    const correct = relevant.filter(entry => entry.correct && (entry.level ?? 1) === level);
    const distinct = new Set(correct.map(entry => entry.item ? `${entry.mode}:${entry.item}` : entry.factor)).size;
    const rounds = new Set(correct.filter(entry => {
      const group = complete.get(entry.round);
      return group.count >= group.target;
    }).map(entry => entry.round)).size;
    return { label, level, distinct, rounds, target: target(level), passed: distinct >= target(level) && rounds >= 2 };
  });
  const active = stages.find(stage => !stage.passed) ?? stages.at(-1);
  return { ...active, stages };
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
