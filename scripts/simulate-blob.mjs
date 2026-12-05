import { parseArgs } from 'node:util';
import { budgetPolicy, DAY, DEFAULT_BUDGET, HOBBY, MINUTE } from '../public/sync-budget.js';

const { values } = parseArgs({ options: Object.fromEntries([
  'minutes', 'days', 'games', 'answers', 'devices', 'interval', 'priorities', 'error-rate', 'retries', 'profile-bytes', 'game-events'
].map(name => [name, { type: 'string' }])) });

const number = (name, fallback) => {
  const value = Number(values[name] ?? fallback);
  if (!Number.isFinite(value) || value < 0) throw new RangeError(name);
  return value;
};

function model(minutes) {
  const days = Math.floor(number('days', 30));
  const devices = Math.max(1, Math.floor(number('devices', 2)));
  const games = Math.floor(number('games', Math.max(1, minutes / 20)));
  const answers = Math.floor(number('answers', minutes * 2));
  const priorities = Math.floor(number('priorities', minutes / 15));
  const interval = Math.max(1, number('interval', 5));
  const errorRate = Math.min(1, number('error-rate', 0.02));
  const retries = Math.floor(number('retries', 1));
  const profileBytes = number('profile-bytes', 143 * 1024);
  const gameEvents = number('game-events', 50);
  const before = { simple: 0, advanced: 0, bytes: 0 };
  const after = { simple: 0, advanced: 0, bytes: 0 };
  let acknowledged = 0;
  let previous = -DAY;
  let dirty = false;
  let first = 0;
  let retryUntil = 0;
  let sequence = 0;
  let remainingRetries = 0;
  for (let day = 0; day < days; day++) {
    // All devices share the profile budget. Distribute daily activity consecutively across them.
    const reads = Math.min(devices, Math.max(1, minutes));
    const oldWrites = answers + games * gameEvents + priorities;
    before.simple += reads + oldWrites * (1 + errorRate * retries);
    before.advanced += oldWrites * (1 + errorRate * retries);
    after.simple += reads;
    for (let minute = 0; minute <= minutes; minute++) {
      const now = day * DAY + minute * MINUTE;
      const isActivity = Math.floor(minute * Math.max(1, answers + games) / (minutes || 1)) !==
        Math.floor((minute - 1) * Math.max(1, answers + games) / (minutes || 1));
      const urgent = priorities > 0 && minute > 0 && Math.floor(minute * priorities / (minutes || 1)) !== Math.floor((minute - 1) * priorities / (minutes || 1));
      if ((isActivity || urgent) && !dirty) {
        dirty = true;
        first = now;
      }
      const policy = budgetPolicy(acknowledged, DEFAULT_BUDGET);
      const delay = urgent ? policy.priority : Math.max(interval * MINUTE, policy.interval);
      if (!dirty || policy.blocked || now < retryUntil || now - previous < delay || !urgent && now - first < delay) continue;
      after.simple++;
      after.advanced++;
      previous = now;
      sequence++;
      const failure = Math.floor(sequence * errorRate) > Math.floor((sequence - 1) * errorRate);
      if (failure && remainingRetries < retries) {
        remainingRetries++;
        retryUntil = now + Math.min(60, 2 ** remainingRetries) * MINUTE;
      } else {
        acknowledged++;
        remainingRetries = 0;
        dirty = false;
      }
    }
  }
  before.bytes = before.simple * profileBytes;
  after.bytes = after.simple * profileBytes;
  return { before, after };
}

const minutes = values.minutes === undefined ? [30, 60, 120, 180] : values.minutes.split(',').map(Number);
if (minutes.some(value => !Number.isInteger(value) || value < 1 || value > 1440)) throw new RangeError('minutes');
const row = (minutes, version, { simple, advanced, bytes }) =>
  '| ' + [minutes, version, Math.round(simple), (simple / HOBBY.simple * 100).toFixed(1) + '%', Math.round(advanced),
    (advanced / HOBBY.advanced * 100).toFixed(1) + '%', (bytes / 1e6).toFixed(1), (bytes / HOBBY.bytes * 100).toFixed(2) + '%'].join(' | ') + ' |';
console.log('| Min/día | Versión | Simples | Cuota simple | Avanzadas | Cuota avanzada | MB Blob | Cuota transferencia |');
console.log('|---:|---|---:|---:|---:|---:|---:|---:|');
for (const duration of minutes) {
  const { before, after } = model(duration);
  console.log(row(duration, 'Anterior', before));
  console.log(row(duration, 'Nueva', after));
}
