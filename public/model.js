import { ENGLISH_ACTIVITIES, ENGLISH_BANK, ENGLISH_LESSON, englishItem, validEnglishAnswer, correctEnglishAnswer } from './english.js';

export const TABLES = Array.from({ length: 10 }, (_, index) => index + 1);

export const SUBJECTS = [{
  id: 'ingles',
  label: 'Inglés',
  icon: 'language',
  lessons: [ENGLISH_LESSON]
}, {
  id: 'matematicas',
  label: 'Matemáticas',
  icon: 'calculator',
  lessons: TABLES
}];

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
  const lesson = Object.hasOwn(ENGLISH_ACTIVITIES, mode) ? ENGLISH_LESSON.id : table ?? 'mixed';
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

export function createRound(table, mode, settings, reviewItems) {
  const round = {
    id: crypto.randomUUID(), table, mode, settings: { ...settings },
    index: 0, status: 'question', elapsed: 0, draft: '', attempts: []
  };
  if (Object.hasOwn(ENGLISH_ACTIVITIES, mode)) {
    const items = ENGLISH_BANK[mode].map(item => item.id);
    const questions = reviewItems ?? questionGroup(items, settings.order === 'random').slice(0, settings.count);
    return { ...round, lesson: ENGLISH_LESSON.id, questions, draft: null };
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
  const decks = new Map(tables.map(value => [value, { factors: [], previous: undefined }]));
  const questions = tableOrder.slice(0, count).map(value => {
    const deck = decks.get(value);
    if (!deck.factors.length) deck.factors = questionGroup(factors, random, deck.previous);
    const factor = deck.factors.shift();
    deck.previous = factor;
    return { table: value, factor, flipped: settings.swap && Math.random() < 0.5 };
  });
  return { ...round, questions, ...(mixed ? { tables } : {}) };
}

export function summarize(attempts) {
  const total = attempts.length;
  const correct = attempts.filter(attempt => attempt.correct).length;
  return {
    total, correct, wrong: total - correct,
    accuracy: total ? Math.round(correct * 100 / total) : null,
    average: total ? attempts.reduce((sum, attempt) => sum + attempt.ms, 0) / total : null,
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
    Number.isInteger(attempt.ms) && attempt.ms >= 0 && attempt.ms <= 3600000 &&
    Number.isSafeInteger(attempt.at) && attempt.at > 0 && attempt.at <= 8640000000000000;
  if (!validCommon) return false;
  if (attempt.subject === 'ingles') {
    return attempt.lesson === ENGLISH_LESSON.id && Object.hasOwn(ENGLISH_ACTIVITIES, attempt.mode) &&
      validEnglishAnswer(englishItem(attempt.mode, attempt.item), attempt.answer);
  }
  return attempt.subject === undefined &&
    TABLES.includes(attempt.table) && Object.hasOwn(EXERCISES, attempt.mode) &&
    TABLES.includes(attempt.factor) && typeof attempt.flipped === 'boolean' &&
    Number.isInteger(attempt.answer) && attempt.answer >= 0 && attempt.answer <= 999;
}

export function cleanAttempt(attempt) {
  if (attempt.subject === 'ingles') {
    const { id, round, subject, lesson, mode, item, answer, ms, at } = attempt;
    return { id, round, subject, lesson, mode, item, answer, ms, at, correct: correctEnglishAnswer(englishItem(mode, item), answer) };
  }
  const { id, round, table, mode, factor, flipped, answer, ms, at } = attempt;
  return { id, round, table, mode, factor, flipped, answer, ms, at, correct: answer === table * factor };
}
