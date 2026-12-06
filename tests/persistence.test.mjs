import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgressHandler, HUGO_PATH } from '../api/progress.js';
import { SimulatedBlob } from '../lib/progress-storage.js';
import { budgetPolicy, DAY, estimate, MINUTE, retryDelay } from '../public/sync-budget.js';
import { sameProgress } from '../public/sync-conflicts.js';
import { batchOperations, operation } from '../public/sync-queue.js';

const fixture = { entries: [], rounds: {}, settings: {} };
const answer = (id = crypto.randomUUID(), index = 0, at = Date.now()) => ({
  id: `${id}:${index}`, round: id, table: 2, mode: 'practice', factor: 4, flipped: false, answer: 8, correct: true, ms: 500, at
});
const config = { count: 10, order: 'random', min: 1, max: 10, swap: false, timer: false, timeoutSeconds: 7 };

function system({ production = false, limits } = {}) {
  const blob = new SimulatedBlob();
  let time = Date.now();
  const handler = createProgressHandler({ storage: blob, code: 'test-secret', production, limits, now: () => time });
  async function invoke(method, payload, cookie, sync = true) {
    const headers = {};
    let status;
    let data;
    const res = {
      setHeader(key, value) { headers[key] = value; },
      status(value) { status = value; return this; },
      json(value) { data = value; }
    };
    await handler({ method, body: payload, headers: { cookie }, query: { sync: sync ? '1' : '' } }, res);
    return { status, data, headers, cookie: headers['Set-Cookie']?.split(';')[0] };
  }
  return {
    blob, get: () => invoke('GET'), session: () => invoke('HEAD'), clock: () => time, advance: ms => { time += ms; },
    post: (changes, cookie, sync) => invoke('POST', { schema: 1, batch: crypto.randomUUID(), ...changes }, cookie, sync)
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

test('budget levels, rolling period, persistent-backoff calculation and Retry-After', () => {
  assert.deepEqual([0, 1000, 1200, 1400, 1500].map(value => budgetPolicy(value).interval / MINUTE), [5, 10, 15, 30, 30]);
  assert(budgetPolicy(1500).blocked);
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
