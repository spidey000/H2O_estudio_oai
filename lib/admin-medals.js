import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { SUBJECTS, exerciseKey } from '../public/model.js';

const scope = new Map();
for (const subject of SUBJECTS) {
  const subjectKeys = [];
  for (const lesson of subject.lessons) {
    const lessonKeys = lesson.modes.map(mode => exerciseKey(lesson.table ?? null, mode));
    subjectKeys.push(...lessonKeys);
    scope.set('lesson:' + lesson.id, lessonKeys);
    for (const key of lessonKeys) scope.set(key, [key]);
  }
  scope.set('subject:' + subject.id, subjectKeys);
}
const keys = new Set([...scope.keys()].filter(key => scope.get(key)[0] === key));
const validLevel = level => level === null || Number.isInteger(level) && level >= 0 && level <= 3;

const digest = value => createHash('sha256').update(value).digest();
export const validAdminCode = (value, code) => typeof value === 'string' && value.length <= 512 &&
  timingSafeEqual(digest(value), digest(code));
const receipt = (secret, key, level, updated) => createHmac('sha256', secret)
  .update(JSON.stringify(['h2o:admin-medals:v1', key, level, updated])).digest('hex');

export function issueMedalEdits(key, level, secret, updated) {
  const targets = scope.get(key);
  if (!targets || !validLevel(level)) return null;
  return Object.fromEntries(targets.map(target => [target, { level, updated, receipt: receipt(secret, target, level, updated) }]));
}

export function cleanMedalEdits(input, secret, now) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length > keys.size) return null;
  const result = {};
  for (const [key, value] of Object.entries(input)) {
    const { level, updated, receipt: signature } = value ?? {};
    if (!keys.has(key) || !validLevel(level) || !Number.isSafeInteger(updated) || updated <= 0 ||
        updated > now + 300_000 || typeof signature !== 'string' || !/^[a-f0-9]{64}$/.test(signature) ||
        !timingSafeEqual(Buffer.from(signature, 'hex'), Buffer.from(receipt(secret, key, level, updated), 'hex'))) return null;
    result[key] = { level, updated, receipt: signature };
  }
  return result;
}
