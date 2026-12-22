import { runnerAttempts, runnerCourse } from './runner-model.js';
import { validAttempt } from './model.js';
import { openSyncStore } from './indexeddb-store.js';
import { mergeAttempts, newerRound, sameProgress } from './sync-conflicts.js';
import { batchOperations, operation, PROFILE, SCHEMA } from './sync-queue.js';
import { mergeMedalEdits } from './medal-edits.js';
import { budgetPolicy, DAY, DEFAULT_BUDGET, estimate, HISTORY_REFRESH, HOBBY, MINUTE, recentDays, retryDelay } from './sync-budget.js';

const LOCK = 'h2o-progress-sync';
const LEASE = MINUTE;

export class SyncManager {
  constructor({ onState, onStatus, canSync = () => true, endpoint = '/api/progress?sync=1' }) {
    this.onState = onState;
    this.onStatus = onStatus;
    this.canSync = canSync;
    this.endpoint = endpoint;
    this.meta = {};
    this.pending = [];
    this.device = {};
    this.channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(LOCK) : null;
    if (this.channel) this.channel.onmessage = () => this.updateFromDisk().catch(() => this.storageError());
    else window.addEventListener('storage', event => {
      if (event.key === LOCK) this.updateFromDisk().catch(() => this.storageError());
    });
  }

  async init() {
    this.store = await openSyncStore();
    await this.updateFromDisk();
  }

  notify() {
    if (this.channel) this.channel.postMessage('progress');
    else {
      try { localStorage.setItem(LOCK, crypto.randomUUID()); } catch { /* The IndexedDB lease still coordinates requests. */ }
    }
  }

  async load(publish = true) {
    if (!this.store) return;
    const records = await this.store.read(['device', 'meta', 'queue'], ({ device, meta, queue }) => ({
      profile: meta.get('profile'), meta: meta.get('sync'), device: device.get('rounds'), pending: queue.getAll()
    }));
    this.profile = records.profile.result;
    this.meta = records.meta.result ?? {};
    this.device = records.device.result ?? {};
    this.pending = records.pending.result.sort((a, b) => a.created - b.created || a.id.localeCompare(b.id));
    if (publish) this.publish();
  }

  async updateFromDisk() {
    await this.load();
    this.schedule();
  }

  publish() {
    const rounds = { ...this.profile?.rounds };
    const settings = { ...this.profile?.settings };
    let medals = this.profile?.medals ?? {};
    let entries = this.profile?.entries ?? [];
    const completedRuns = [];
    const overlayRound = (key, round) => {
      if (round.id === rounds[key]?.id ? newerRound(rounds[key], round) : !rounds[key] || round.updated > rounds[key].updated) rounds[key] = round;
    };
    for (const { data } of this.pending) {
      entries = mergeAttempts(data.entries ?? [], entries);
      if (data.medals) medals = mergeMedalEdits(medals, data.medals);
      for (const [key, round] of Object.entries(data.rounds ?? {})) overlayRound(key, round);
      for (const [key, value] of Object.entries(data.settings ?? {})) {
        if (!(settings[key]?.updated >= value.updated)) settings[key] = value;
      }
      const run = data.runnerResults ?? data.runnerCheckpoints;
      if (run) entries = mergeAttempts(runnerAttempts(run, runnerCourse(run), run.updated).filter(validAttempt), entries);
      if (data.runnerResults) completedRuns.push(data.runnerResults);
    }
    for (const [key, round] of Object.entries(this.device)) overlayRound(key, round);
    this.onState({ rounds, settings, entries, medals, runnerRecords: this.profile?.runnerRecords ?? [], completedRuns }, Boolean(this.profile));
    this.report();
  }

  get usage() { return estimate(this.meta.days); }
  get advanced() {
    const shared = this.meta.budget?.at > Date.now() - 31 * DAY ? this.meta.budget.advanced : 0;
    return Math.max(shared ?? 0, this.usage.advanced);
  }
  get limits() { return this.meta.budget?.limits ?? DEFAULT_BUDGET; }

  report() {
    const now = Date.now();
    const status = this.storageFailed ? 'storage-error' : this.active ? 'syncing' : !navigator.onLine ? 'offline' :
      this.meta.next > now && this.meta.status !== 'available' ? this.meta.status :
      this.pending.length && budgetPolicy(this.advanced, this.limits).blocked ? 'budget' :
      this.pending.length ? 'pending' : !this.profile || this.localOnly() ? 'local' : 'synced';
    this.onStatus({
      status, pending: this.pending.length, last: this.meta.last ?? 0,
      next: this.next ?? 0, advanced: this.advanced, usage: this.usage, limits: this.limits,
      available: navigator.onLine && ['available', 'pending', 'budget'].includes(this.meta.status),
      known: Boolean(this.profile)
    });
  }

  localOnly() {
    return Object.entries(this.device).some(([key, round]) =>
      round.updated > (this.profile?.rounds[key]?.updated ?? 0) && !sameProgress(this.profile?.rounds[key], round));
  }

  storageError() {
    this.storageFailed = true;
    this.report();
  }

  async saveMedalEdit(key, level, code) {
    const endpoint = new URL(this.endpoint, location.href);
    endpoint.searchParams.set('admin', 'medals');
    const response = await fetch(endpoint, { method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, level, code }) }).catch(() => null);
    const result = await response?.json().catch(() => null);
    if (!response?.ok || !result?.medals) {
      throw new Error(result?.error ?? 'No se pudo autorizar el cambio. Comprueba la conexión e inténtalo otra vez.');
    }
    await this.enqueue({ medals: result.medals }, { priority: true });
    await this.load();
  }

  async enqueue(data, { deviceRounds = {}, priority = false } = {}) {
    const op = Object.keys(data).length ? operation(data, { priority }) : null;
    if (!this.store) throw new Error('Guardado local no disponible');
    const ink = structuredClone(deviceRounds);
    await this.store.write(['queue', 'device'], ({ queue, device }) => {
      if (op && data.runnerCheckpoints) {
        const key = 'runner:' + data.runnerCheckpoints.id;
        const previous = queue.get(key);
        previous.onsuccess = () => {
          const retained = previous.result;
          if (!retained || retained.data.runnerCheckpoints.events.length <= data.runnerCheckpoints.events.length) {
            queue.put({ ...op, key, created: retained?.created ?? op.created }, key);
          }
        };
      } else if (op) queue.add(op, op.id);
      if (Object.keys(ink).length) {
        const previous = device.get('rounds');
        previous.onsuccess = () => {
          const rounds = previous.result ?? {};
          for (const [key, next] of Object.entries(ink)) {
            if (!rounds[key] || next.updated >= rounds[key].updated) rounds[key] = next;
          }
          device.put(rounds, 'rounds');
        };
      }
    });
    this.storageFailed = false;
    await this.load(false);
    this.notify();
    this.schedule();
    return op?.id;
  }

  get recovering() {
    return this.meta.status === 'suspended' && Boolean(this.meta.next);
  }

  schedule() {
    clearTimeout(this.timer);
    this.next = 0;
    if (!this.store || !this.canSync() || this.active || document.hidden || !navigator.onLine) return this.report();
    const now = Date.now();
    const policy = budgetPolicy(this.advanced, this.limits);
    if (!this.pending.length && this.profile && !this.recovering) return this.report();
    const since = this.pending[0]?.created ?? now;
    const important = this.pending.some(op => op.priority);
    const due = !this.profile || this.recovering ? now : important ? since + 5000 : since + policy.interval;
    const gap = important ? policy.priority : policy.interval;
    this.next = Math.max(due, this.recovering ? 0 : (this.meta.lastWrite ?? 0) + gap, this.meta.next ?? 0, this.waitLock ?? 0,
      policy.blocked ? (this.meta.recheck ?? 0) : 0);
    this.timer = setTimeout(() => this.run().catch(() => this.storageError()), Math.min(2 ** 31 - 1, Math.max(100, this.next - now)));
    this.report();
  }

  budgetRecheck(now) {
    if (this.meta.recheck > now) return this.meta.recheck;
    return Math.floor(now / DAY) * DAY + DAY;
  }

  async run({ manual = false, refresh = false } = {}) {
    if (!this.store || !this.canSync() || this.active || document.hidden || !navigator.onLine) return false;
    this.active = true;
    clearTimeout(this.timer);
    this.report();
    const sync = async lock => {
      if (!lock) {
        this.waitLock = Date.now() + 5000;
        return false;
      }
      this.waitLock = 0;
      return this.send(manual, refresh);
    };
    try {
      if (navigator.locks?.request) return await navigator.locks.request(LOCK, { ifAvailable: true }, sync);
      const owner = crypto.randomUUID();
      let acquired = false;
      await this.store.write(['meta'], ({ meta }) => {
        const lease = meta.get('lease');
        lease.onsuccess = () => {
          if (lease.result?.until > Date.now()) return;
          acquired = true;
          meta.put({ owner, until: Date.now() + LEASE }, 'lease');
        };
      });
      if (!acquired) return await sync(null);
      try {
        return await sync(true);
      } finally {
        await this.store.write(['meta'], ({ meta }) => {
          const lease = meta.get('lease');
          lease.onsuccess = () => { if (lease.result?.owner === owner) meta.delete('lease'); };
        });
      }
    } finally {
      this.active = false;
      this.schedule();
    }
  }

  async send(manual, refresh) {
    await this.load(false);
    const now = Date.now();
    if (this.meta.next > now || !this.canSync()) return false;
    const policy = budgetPolicy(this.advanced, this.limits);
    const important = manual || this.pending.some(op => op.priority);
    const gap = important ? policy.priority : policy.interval;
    const usage = this.usage;
    if (usage.simple >= 7500 || usage.bytes >= HOBBY.bytes * 0.75) {
      await this.finish({ status: 'budget', next: this.budgetRecheck(now) });
      return false;
    }
    const writable = !policy.blocked && now >= (this.meta.lastWrite ?? 0) + gap;
    const due = this.pending.length && (manual || now >= this.pending[0].created + (important ? 5000 : policy.interval));
    const { body, selected } = writable && due ? batchOperations(this.pending) : { selected: [] };
    const upload = Boolean(this.profile && selected.length);
    // Cold start/recovery checks still run with an exhausted write budget.
    const recheck = policy.blocked && now >= (this.meta.recheck ?? 0);
    const refreshInterval = manual ? 15 * MINUTE : HISTORY_REFRESH;
    const freshProfile = !this.profile || this.recovering || recheck || refresh && now >= (this.meta.last ?? 0) + refreshInterval;
    if (!upload && !freshProfile) {
      if (writable && due && !selected.length) await this.finish({ status: 'error', next: now + DAY });
      return false;
    }
    let response;
    const cost = { simple: 1 + Number(upload && Boolean(body.legacyCode)), advanced: Number(upload), bytes: 0 };
    try {
      if (upload) body.batch = crypto.randomUUID();
      const request = { cache: 'no-store', signal: AbortSignal.timeout(20_000) };
      const send = () => fetch(this.endpoint, upload ? {
        ...request, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      } : request);
      response = await send();
      if (upload && response.status === 401) {
        // A browser crash or session expiry can leave IndexedDB intact but lose the cookie.
        const session = await fetch(this.endpoint, { ...request, method: 'HEAD' });
        response = session.ok ? await send() : session;
      }
      const simple = response.headers.get('X-H2O-Blob-Simple');
      const advanced = response.headers.get('X-H2O-Blob-Advanced');
      const bytes = response.headers.get('X-H2O-Blob-Bytes');
      if (simple !== null) cost.simple = Number(simple);
      if (advanced !== null) cost.advanced = Number(advanced);
      cost.bytes = Number(bytes ?? 0);
      if (!response.ok) throw new Error('Cloud ' + response.status);
      const result = await response.json();
      if (!Array.isArray(result.entries) || !result.rounds || !result.settings || upload && result.ack !== body.batch) throw new Error('Confirmación incompleta');
      await this.finish({ status: 'available', next: 0, failures: 0, last: Date.now(),
        ...(cost.advanced ? { lastWrite: now } : {}),
        budget: { ...result.budget, at: now },
        ...(policy.blocked ? { recheck: this.budgetRecheck(now) } : {}) }, cost, result, upload ? selected : []);
      return upload || !this.pending.length;
    } catch (error) {
      if (response?.ok && !(error instanceof SyntaxError) && error.name !== 'Error') throw error;
      const code = response?.headers.get('X-H2O-Sync');
      const status = code === 'budget' ? 'budget' : code === 'suspended' || response?.status === 403 ? 'suspended' :
        ['cooldown', 'conflict'].includes(code) ? 'pending' : navigator.onLine ? 'error' : 'offline';
      const failures = (this.meta.failures ?? 0) + 1;
      const next = now + retryDelay(failures, response?.headers.get('Retry-After'), status, now);
      await this.finish({ status, next, failures,
        ...(cost.advanced ? { lastWrite: now } : {}) }, cost, null, [], upload ? selected : []);
      return false;
    }
  }

  async finish(changes, cost = {}, profile, acknowledged = [], failed = []) {
    const now = Date.now();
    const day = Math.floor(now / DAY);
    const days = recentDays(this.meta.days, now);
    const previous = days[day] ?? {};
    days[day] = Object.fromEntries(['simple', 'advanced', 'bytes'].map(key => [key, (previous[key] ?? 0) + (cost[key] ?? 0)]));
    await this.store.write(['queue', 'confirmed', 'meta'], ({ queue, confirmed, meta }) => {
      if (profile) meta.put(profile, 'profile');
      meta.put({ ...this.meta, ...changes, days }, 'sync');
      for (const op of acknowledged) {
        confirmed.put({ at: now, schema: SCHEMA }, op.id);
        const key = op.key ?? op.id;
        const current = queue.get(key);
        current.onsuccess = () => {
          if (current.result?.id === op.id) queue.delete(key);
        };
      }
      for (const op of failed) {
        const key = op.key ?? op.id;
        const current = queue.get(key);
        current.onsuccess = () => {
          if (current.result?.id === op.id) queue.put({ ...op, retries: op.retries + 1 }, key);
        };
      }
      // Acknowledgments are diagnostic; semantic IDs in the cloud survive this retention window.
      const scan = confirmed.openCursor();
      scan.onsuccess = () => {
        const cursor = scan.result;
        if (!cursor) return;
        if (cursor.value.at < now - 31 * DAY) cursor.delete();
        cursor.continue();
      };
    });
    await this.load();
    this.notify();
  }

  async backup() {
    await this.load(false);
    return { schema: SCHEMA, profileId: PROFILE, exported: new Date().toISOString(), operations: this.pending, rounds: this.device };
  }
}
