import { newerRound } from './sync-conflicts.js';
import { mergeMedalEdits } from './medal-edits.js';

export const PROFILE = 'hugo';
export const SCHEMA = 1;
const MAX_BATCH_BYTES = 3_900_000;

export function operation(data, { priority = false, now = Date.now() } = {}) {
  const type = Object.keys(data).join('+');
  return { id: crypto.randomUUID(), profileId: PROFILE, type, created: now, data: structuredClone(data),
    retries: 0, status: 'pending', schema: SCHEMA, priority };
}

// New edits always get a new ID, including edits to keys already in flight.
export function batchOperations(operations) {
  let body = { schema: SCHEMA, entries: [], rounds: {}, settings: {}, runnerCheckpoints: [], runnerResults: [] };
  const selected = [];
  let size = 0;
  for (const op of operations) {
    const data = op.data;
    const next = {
      ...body,
      entries: [...body.entries, ...(data.entries ?? [])],
      rounds: { ...body.rounds },
      settings: { ...body.settings },
      ...(data.medals ? { medals: mergeMedalEdits(body.medals, data.medals) } : {}),
      runnerCheckpoints: [...body.runnerCheckpoints],
      runnerResults: [...body.runnerResults]
    };
    for (const [key, round] of Object.entries(data.rounds ?? {})) {
      if (newerRound(next.rounds[key], round)) next.rounds[key] = round;
    }
    for (const [key, setting] of Object.entries(data.settings ?? {})) {
      if (!(next.settings[key]?.updated >= setting.updated)) next.settings[key] = setting;
    }
    for (const field of ['runnerCheckpoints', 'runnerResults']) {
      const run = data[field];
      if (!run) continue;
      const index = next[field].findIndex(candidate => candidate.id === run.id);
      if (index === -1) next[field].push(run);
      else if (run.events.length >= next[field][index].events.length) next[field][index] = run;
    }
    if (data.legacyCode) next.legacyCode = data.legacyCode;
    if (next.entries.length > 500 || next.runnerResults.length > 20 || next.runnerCheckpoints.length > 20) break;
    // The usual batch is small. Check exact encoded size as it approaches the HTTP limit.
    size += JSON.stringify(data).length * 3;
    if (size > MAX_BATCH_BYTES && new TextEncoder().encode(JSON.stringify(next)).length > MAX_BATCH_BYTES) break;
    body = next;
    selected.push(op);
  }
  return { body, selected };
}
