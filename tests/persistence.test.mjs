import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgressHandler, HUGO_PATH } from '../api/progress.js';
import { SimulatedBlob } from '../lib/progress-storage.js';
import { budgetPolicy, DAY, estimate, MINUTE, retryDelay } from '../public/sync-budget.js';
import { sameProgress } from '../public/sync-conflicts.js';
import { batchOperations, operation } from '../public/sync-queue.js';
import { createRound, exerciseProgress, lessonProgress, SUBJECTS } from '../public/model.js';

const fixture = { entries: [], rounds: {}, settings: {} };
const answer = (id = crypto.randomUUID(), index = 0, at = Date.now()) => ({
  id: `${id}:${index}`, round: id, table: 2, mode: 'practice', factor: 4, flipped: false, answer: 8, correct: true, ms: 500, at
});
const config = { count: 10, order: 'random', min: 1, max: 10, swap: false, timer: false, timeoutSeconds: 7 };

function system({ production = false, limits } = {}) {
  const blob = new SimulatedBlob();
  let time = Date.now();
  const handler = createProgressHandler({ storage: blob, code: 'test-secret', adminCode: 'prueba-medallas', production, limits, now: () => time });
  async function invoke(method, payload, cookie, sync = true, extraQuery = {}) {
    const headers = {};
    let status;
    let data;
    const res = {
      setHeader(key, value) { headers[key] = value; },
      status(value) { status = value; return this; },
      json(value) { data = value; }
    };
    await handler({ method, body: payload, headers: { cookie }, query: { sync: sync ? '1' : '', ...extraQuery } }, res);
    return { status, data, headers, cookie: headers['Set-Cookie']?.split(';')[0] };
  }
  return {
    blob, get: () => invoke('GET'), session: () => invoke('HEAD'), clock: () => time, advance: ms => { time += ms; },
    post: (changes, cookie, sync) => invoke('POST', { schema: 1, batch: crypto.randomUUID(), ...changes }, cookie, sync),
    medals: (key, level, code = 'prueba-medallas') => invoke('POST', { key, level, code }, '', true, { admin: 'medals' })
  };
}

test('canonical values and consolidated pending operations', () => {
  assert(sameProgress({ updated: 1, a: 2, b: [3] }, { b: [3], a: 2, updated: 2 }));
  assert(!sameProgress({ a: [2, 3] }, { a: [3, 2] }));
  const first = operation({ settings: { '2:practice': { updated: 1, config } } });
  const second = operation({ settings: { '2:practice': { updated: 2, config: { ...config, timer: true } } } });
  const batch = batchOperations([first, second]);
  assert.equal(batch.body.settings['2:practice'].config.timer, true);
  assert.equal(batch.selected.length, 2);
  assert.notEqual(first.id, second.id);
});

test('administrator edits are signed, cover every subject and sync without fabricating attempts', async () => {
  const env = system();
  assert.equal((await env.medals('2:practice', 1, 'incorrecto')).status, 403);
  assert.equal((await env.medals('unknown', 1)).status, 400);
  for (const subject of SUBJECTS) {
    const result = await env.medals('subject:' + subject.id, 3);
    assert.equal(result.status, 200);
    assert.equal(Object.keys(result.data.medals).length, subject.lessons.reduce((sum, lesson) => sum + lesson.modes.length, 0));
    for (const lesson of subject.lessons) assert.equal(lessonProgress([], lesson.table ?? lesson.id, result.data.medals).finished, true);
  }
  assert.equal(env.blob.count.advanced, 0);
  assert.equal(env.blob.count.simple, 0);
  const { cookie } = await env.get();
  const granted = await env.medals('lesson:tabla-2', 1);
  const medals = granted.data.medals;
  assert.equal(lessonProgress([], 2, medals).level, 2);
  assert.equal(createRound(2, 'practice', config, undefined, [], { medals }).level, 2);
  const key = '2:practice';
  const forged = { [key]: { ...medals[key], level: 3 } };
  assert.equal((await env.post({ medals: forged }, cookie)).status, 400);
  const saved = await env.post({ medals }, cookie);
  assert.equal(saved.status, 200);
  assert.equal(saved.data.medals[key].level, 1);
  assert.deepEqual(saved.data.entries, []);

  const reset = (await env.medals(key, 0)).data.medals;
  const restored = (await env.medals(key, null)).data.medals;
  const historical = [crypto.randomUUID(), crypto.randomUUID()].flatMap((id, group) =>
    [1, 2, 3].map((factor, index) => ({ ...answer(id, index, 1), factor: factor + group * 3, roundSize: 3 })));
  assert.equal(exerciseProgress(historical, 2, 'practice', reset).stages[0].passed, false);
  assert.equal(exerciseProgress(historical, 2, 'practice', restored).stages[0].passed, true);
  const batch = batchOperations([operation({ medals: restored }), operation({ medals: reset })]);
  assert.equal(batch.body.medals[key].level, null);
});

test('budget levels, rolling period, persistent-backoff calculation and Retry-After', () => {
  assert.deepEqual([0, 600, 800, 950, 1100].map(value => budgetPolicy(value).interval / MINUTE), [10, 15, 20, 30, 30]);
  assert(budgetPolicy(1100).blocked);
  assert.equal(budgetPolicy(0).priority, 5 * MINUTE);
  assert.equal(estimate({ 3: { advanced: 5 }, 4: { advanced: 7 } }, 34 * DAY).advanced, 7);
  assert.equal(retryDelay(1, '120', 'error', 0, () => 0), 120_000);
  assert.equal(retryDelay(1, 'Thu, 01 Jan 1970 00:03:00 GMT', 'error', 0, () => 0), 180_000);
  assert.equal(retryDelay(2, null, 'suspended', 0, () => 0), 12 * 60 * MINUTE);
});

test('production route preserves legacy history and refuses missing or malformed original data', async () => {
  const env = system({ production: true });
  const entry = answer();
  const absent = await env.get();
  assert.equal(absent.status, 503);
  assert.equal((await env.post({ entries: [entry] }, absent.cookie)).status, 503);
  assert.equal(env.blob.count.advanced, 0);
  env.blob.seed(HUGO_PATH, { entries: {} });
  assert.equal((await env.get()).status, 503);
  env.blob.seed(HUGO_PATH, [entry]);
  const remote = await env.get();
  assert.equal(remote.data.entries[0].id, entry.id);
  assert.equal((await env.post({ entries: [answer()] }, remote.cookie, false)).status, 409);
  const next = await env.post({ entries: [answer()] }, remote.cookie);
  assert.equal(next.data.entries.length, 2);
  assert.deepEqual([...env.blob.files.keys()], [HUGO_PATH]);
});

test('session renewal through HEAD touches no stored profile', async () => {
  const env = system({ production: true });
  const renewed = await env.session();
  assert.equal(renewed.status, 200);
  assert(renewed.cookie);
  assert.deepEqual(env.blob.count, { simple: 0, advanced: 0, bytes: 0 });
});

test('mock isolation, timeout retry and idempotent writes after an acknowledgment is lost', async () => {
  const env = system();
  env.blob.seed(HUGO_PATH, [answer()]);
  const { cookie } = await env.get();
  const entry = answer();
  const first = await env.post({ entries: [entry] }, cookie);
  const replay = await env.post({ entries: [entry] }, cookie);
  assert.equal(first.status, 200);
  assert.equal(replay.status, 200);
  assert.equal(replay.data.entries.length, 1);
  assert.equal(replay.data.entries[0].id, entry.id);
  assert.equal(replay.headers['X-H2O-Blob-Advanced'], 0);
  assert.equal(env.blob.count.advanced, 1);
  assert.equal(env.blob.count.simple, 3);
  assert.deepEqual(JSON.parse(env.blob.files.get(HUGO_PATH).body).length, 1);
});

test('two devices collide on ETag, then reconcile without losing attempts or replacing newer settings', async () => {
  const env = system();
  const { cookie } = await env.get();
  const earlier = { config, updated: Date.now() - 10_000 };
  const later = { config: { ...config, count: 15 }, updated: Date.now() };
  const first = { entries: [answer()], settings: { '2:practice': earlier } };
  const second = { entries: [answer()], settings: { '2:practice': later } };
  let release;
  const barrier = new Promise(resolve => { release = resolve; });
  let waiting = 0;
  env.blob.beforePut = () => { if (++waiting === 2) release(); return barrier; };
  const responses = await Promise.all([env.post(first, cookie), env.post(second, cookie)]);
  const loser = responses.findIndex(item => item.status === 409);
  assert(loser >= 0);
  assert.equal(responses[loser].headers['X-H2O-Blob-Advanced'], 1);
  env.advance(5 * MINUTE);
  const merged = await env.post([first, second][loser], cookie);
  assert.equal(merged.status, 200);
  assert.equal(merged.data.entries.length, 2);
  assert.equal(merged.data.settings['2:practice'].config.count, 15);
  assert.equal(env.blob.count.advanced, 3);
  assert.equal(merged.data.budget.advanced, 2);
});

test('403, 429 and 503 preserve the queue contract and shared budget stops writes', async () => {
  const env = system({ limits: { target: 1, preventive: 1, critical: 1, limit: 1 } });
  const { cookie } = await env.get();
  const entries = [answer()];
  for (const status of [403, 429, 503]) {
    env.blob.failure = Object.assign(new Error('Provider response'), { status, retryAfter: 80 });
    const result = await env.post({ entries }, cookie);
    assert(result.status >= 400);
    assert.equal(result.headers['Retry-After'] >= 80, true);
    assert.equal(result.data.ack, undefined);
  }
  env.blob.failure = null;
  assert.equal((await env.post({ entries }, cookie)).status, 200);
  const limited = await env.post({ entries: [answer()] }, cookie);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers['X-H2O-Sync'], 'budget');
  assert.equal(env.blob.count.advanced, 1);
  env.advance(32 * DAY);
  assert.equal((await env.post({ entries: [answer()] }, cookie)).status, 200);
});

test('measured one-hour and three-hour replay with hundreds of answers and multi-day backlog', async () => {
  for (const hours of [1, 3]) {
    const old = system();
    const next = system();
    const oldCookie = (await old.get()).cookie;
    const nextCookie = (await next.get()).cookie;
    const totals = hours * 120;
    let queue = [];
    // The old comparison uses one upload per answer. Each answer is ten seconds or more apart.
    for (let index = 0; index < totals; index++) {
      const entry = answer();
      old.advance(5 * MINUTE); // Isolate old writes from the new API's shared guard.
      await old.post({ entries: [entry] }, oldCookie, false);
      next.advance(30_000);
      queue.push(operation({ entries: [entry] }));
      if (queue.length < 10) continue;
      const { body } = batchOperations(queue);
      const response = await next.post(body, nextCookie);
      assert.equal(response.status, 200);
      queue = [];
    }
    const saved = await next.get();
    assert.equal(saved.data.entries.length, totals);
    assert.equal(next.blob.count.advanced, totals / 10);
    assert.equal(old.blob.count.advanced, totals);
    assert.equal(next.blob.count.simple, totals / 10 + 2);
    console.log(`${hours} h, ${totals} answers: ${old.blob.count.advanced} → ${next.blob.count.advanced} advanced operations`);
  }
  const backlog = system();
  const { cookie } = await backlog.get();
  backlog.advance(4 * DAY);
  const operations = Array.from({ length: 720 }, () => operation({ entries: [answer()] }));
  const first = batchOperations(operations);
  assert.equal(first.selected.length, 500);
  assert.equal((await backlog.post(first.body, cookie)).status, 200);
  backlog.advance(5 * MINUTE);
  const rest = batchOperations(operations.slice(500));
  assert.equal((await backlog.post(rest.body, cookie)).data.entries.length, 720);
});

test('overlapping reads share one request and the next read sees another device', async () => {
  const env = system({ production: true });
  env.blob.seed(HUGO_PATH, fixture);
  const responses = await Promise.all(Array.from({ length: 10 }, () => env.get()));
  assert(responses.every(r => r.status === 200));
  assert.equal(env.blob.count.simple, 1);
  env.blob.seed(HUGO_PATH, [answer()]);
  assert.equal((await env.get()).data.entries.length, 1);
});

test('suspension suppresses reads and writes until recovery, then preserves both attempts', async () => {
  const env = system({ production: true });
  const old = answer(), fresh = answer();
  env.blob.seed(HUGO_PATH, [old]);
  env.blob.failure = new Error('Failed to fetch blob: 403 Forbidden');
  const first = await env.get();
  assert.equal(first.headers['X-H2O-Sync'], 'suspended');
  env.blob.failure = null;
  env.advance(60 * MINUTE);
  assert.equal((await env.get()).headers['Retry-After'], 18000);
  const pending = await env.post({ entries: [fresh] }, first.cookie);
  assert.equal(pending.status, 503);
  assert.equal(pending.data.ack, undefined);
  assert.equal(env.blob.count.simple, 1);
  env.advance(300 * MINUTE);
  for (let i = 0; i < 2; i++) {
    const saved = await env.post({ entries: [fresh] }, first.cookie);
    assert.deepEqual(saved.data.entries.map(e => e.id), [old.id, fresh.id]);
  }
  assert.equal(env.blob.count.advanced, 1);
});
