export const TABLES = Array.from({ length: 10 }, (_, index) => index + 1);

export const SUBJECTS = [{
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
  }
};

export function exerciseKey(table, mode) {
  return `${table}:${mode}`;
}

export function createRound(table, mode, settings) {
  const values = Array.from({ length: settings.max - settings.min + 1 }, (_, index) => index + settings.min);
  const questions = [];
  while (questions.length < settings.count) {
    const group = [...values];
    if (settings.order === 'random') {
      for (let index = group.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [group[index], group[other]] = [group[other], group[index]];
      }
      if (group.length > 1 && group[0] === questions.at(-1)?.factor) {
        [group[0], group[1]] = [group[1], group[0]];
      }
    }
    for (const factor of group) {
      if (questions.length === settings.count) break;
      questions.push({ factor, flipped: settings.swap && Math.random() < 0.5 });
    }
  }
  return {
    id: crypto.randomUUID(), table, mode, settings: { ...settings }, questions,
    index: 0, status: 'question', elapsed: 0, draft: '', attempts: []
  };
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
  return Boolean(attempt &&
    /^[a-f0-9-]{36}:\d{1,2}$/.test(attempt.id) &&
    /^[a-f0-9-]{36}$/.test(attempt.round) &&
    attempt.id.startsWith(`${attempt.round}:`) &&
    Number(attempt.id.split(':')[1]) < 30 &&
    TABLES.includes(attempt.table) && Object.hasOwn(EXERCISES, attempt.mode) &&
    TABLES.includes(attempt.factor) && typeof attempt.flipped === 'boolean' &&
    Number.isInteger(attempt.answer) && attempt.answer >= 0 && attempt.answer <= 999 &&
    Number.isInteger(attempt.ms) && attempt.ms >= 0 && attempt.ms <= 3600000 &&
    Number.isSafeInteger(attempt.at) && attempt.at > 0 && attempt.at <= 8640000000000000);
}

export function cleanAttempt(attempt) {
  const { id, round, table, mode, factor, flipped, answer, ms, at } = attempt;
  return { id, round, table, mode, factor, flipped, answer, ms, at, correct: answer === table * factor };
}
