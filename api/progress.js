import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { BlobStoreSuspendedError, BlobError, BlobPreconditionFailedError } from '@vercel/blob';
import { blobStorage, SimulatedBlob } from '../lib/progress-storage.js';
import { sameProgress, newerRound } from '../public/sync-conflicts.js';
import { budgetPolicy, DAY, DEFAULT_BUDGET, estimate, recentDays } from '../public/sync-budget.js';
import { cleanAttempt, validAttempt, exerciseKey, TABLES, DEFAULT_MATH_SECONDS, validMathSeconds } from '../public/model.js';
import { RUNNER_KEY, RUNNER_VERSION, cleanRunner, continuousSteering, runnerCourse, runnerAttempts, validRunnerTimes, validRunnerSpeed, DEFAULT_RUNNER_SPEED } from '../public/runner-model.js';
import { validRunnerCamera } from '../public/runner-formation.js';
import { mergeRunnerRecords, runnerRecord } from '../public/runner-family.js';
import { ENGLISH_ACTIVITIES, validEnglishAnswer } from '../public/english.js';
import { STUDY_ACTIVITIES, studyActivity, textItem } from '../public/curriculum.js';
import { isWrittenQuestion, validWrittenDraft } from '../public/written-answers.js';
import { tieredItem, validChoiceVersion } from '../public/tiered-choices.js';
import { preserveExpertGrade, previewDeepSeekKey } from '../lib/expert-evaluation.js';
import { cleanMedalEdits, issueMedalEdits, validAdminCode } from '../lib/admin-medals.js';
import { mergeMedalEdits } from '../public/medal-edits.js';

const pageSize = 1000;
const maxExercises = TABLES.length * 2 + 2 + Object.keys(ENGLISH_ACTIVITIES).length + Object.keys(STUDY_ACTIVITIES).length;
const legacyPattern = /^[a-f0-9]{64}$/;
const digest = value => createHash('sha256').update(value).digest('hex');
const cookieName = 'h2o_session';
const sessionAge = 60 * 60 * 24 * 90;
const emptyState = () => ({ entries: [], rounds: {}, settings: {} });

export const HUGO_PATH = 'progress/v2/hugo.json';
const simulationPath = 'progress/test/fixture.json';
const uuid = /^[a-f0-9-]{36}$/;
const cleanStudyAttempt = attempt => preserveExpertGrade(attempt, cleanAttempt(attempt), previewDeepSeekKey(process.env));

function responseError(status, code, message, retry = 0) {
  return Object.assign(new Error(message), { status, code, retry });
}

async function readProfile(storage, pathname, meter, required = false) {
  meter.simple++;
  const result = await storage.get(pathname, {
    access: 'private', useCache: false, abortSignal: AbortSignal.timeout(7000), headers: { 'accept-encoding': 'identity' }
  });
  if (!result && required) throw responseError(503, 'unavailable', 'El historial original todavía no está disponible.', 3600);
  if (!result) return { state: emptyState(), etag: null };
  let data;
  try {
    const text = await new Response(result.stream).text();
    meter.bytes += Buffer.byteLength(text);
    data = JSON.parse(text);
  } catch {
    throw responseError(503, 'unavailable', 'No se pudo validar el historial original.', 3600);
  }
  const state = Array.isArray(data) ? { ...emptyState(), entries: data } : data;
  const isMap = value => value && typeof value === 'object' && !Array.isArray(value);
  if (!Array.isArray(state?.entries) || !state.entries.every(entry => entry && typeof entry.id === 'string') ||
      !isMap(state.rounds) || !isMap(state.settings) || state.medals && !isMap(state.medals) || state.runnerRecords && !Array.isArray(state.runnerRecords) ||
      state.runnerFinishes && !isMap(state.runnerFinishes) || state.runnerCheckpoints && !isMap(state.runnerCheckpoints)) {
    throw responseError(503, 'unavailable', 'No se pudo validar el historial original.', 3600);
  }
  return { state, etag: result.blob.etag.replace(/^W\//, '') };
}

function limitsFromEnv() {
  const values = Object.fromEntries(Object.entries(DEFAULT_BUDGET).map(([key, fallback]) => [
    key, Number(process.env['H2O_BLOB_' + key.toUpperCase()] ?? fallback)
  ]));
  const { target, preventive, critical, limit } = values;
  if (![target, preventive, critical, limit].every(Number.isSafeInteger) ||
      !(target > 0 && target <= preventive && preventive <= critical && critical <= limit && limit <= 1500)) return DEFAULT_BUDGET;
  return values;
}

function sharedBudget(state, limits, now) {
  return { advanced: estimate(state.syncBudget?.days, now).advanced, limits };
}

function consolidated(state, limits, now) {
  return { entries: state.entries, rounds: state.rounds, settings: state.settings,
    ...(state.medals ? { medals: state.medals } : {}),
    runnerRecords: state.runnerRecords ?? [], budget: sharedBudget(state, limits, now) };
}

function reply(res, status, value) {
  return res.status(status).json(value);
}

function equalSecret(actual, expected) {
  return timingSafeEqual(Buffer.from(digest(actual), 'hex'), Buffer.from(digest(expected), 'hex'));
}

function setCookie(req, res, session, age) {
  const secure = process.env.VERCEL || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${cookieName}=${session}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure}`);
}

function exerciseFor(key) {
  const [lesson, mode, extra] = key.split(':');
  if (extra !== undefined) return null;
  if (lesson === 'to-be' && Object.hasOwn(ENGLISH_ACTIVITIES, mode)) return { mode, table: null, lesson, english: true };
  const activity = studyActivity(mode);
  if (activity?.lesson === lesson) return { mode, table: null, lesson, english: activity.subject === 'ingles', unit: true, examCount: activity.exam ? activity.count : null };
  if (lesson === 'mixed' && mode === 'mixed') return { mode, table: null };
  const table = Number(lesson);
  return TABLES.includes(table) && String(table) === lesson && ['practice', 'rapid'].includes(mode) ? { table, mode } : null;
}

function cleanConfig(value, exercise) {
  if (!value || !exercise || !['ordered', 'random'].includes(value.order) || typeof value.timer !== 'boolean') return null;
  const { count, order, timer } = value;
  if (value.choicePractice !== undefined && typeof value.choicePractice !== 'boolean') return null;
  const choiceSettings = value.choicePractice && !exercise.examCount ? { choicePractice: true } : {};
  if (exercise.lesson) {
    const { hints = true, explanations = true, difficulty = 'auto', shuffleChoices = true, audioRate = 1 } = value;
    const counts = exercise.examCount ? [exercise.examCount] : exercise.english && !exercise.unit ? [4, 6, 8] : [2, 3];
    return counts.includes(count) && typeof hints === 'boolean' && typeof explanations === 'boolean' &&
      ['auto', '1', '2', '3'].includes(difficulty) && typeof shuffleChoices === 'boolean' &&
      (!exercise.english || [0.75, 1, 1.15].includes(audioRate))
      ? { count, order, timer, hints, explanations, difficulty, shuffleChoices, ...choiceSettings, ...(exercise.english ? { audioRate } : {}) } : null;
  }
  const { min, max, swap, tables, timeoutSeconds = DEFAULT_MATH_SECONDS } = value;
  if (![5, 10, 15, 20, 25, 30].includes(count) || !TABLES.includes(min) || !TABLES.includes(max) || min > max || !validMathSeconds(timeoutSeconds) || typeof swap !== 'boolean') return null;
  if (exercise.mode === 'mixed' && (!Array.isArray(tables) || tables.length > 10 || !tables.every(table => TABLES.includes(table)))) return null;
  return { count, order, timer, timeoutSeconds, min, max, swap, ...choiceSettings, ...(exercise.mode === 'mixed' ? { tables: [...new Set(tables)] } : {}) };
}

function cleanRound(value, exercise, key) {
  const config = cleanConfig(value?.settings, exercise);
  if (!config || !/^[a-f0-9-]{36}$/.test(value.id) || exerciseKey(value.table, value.mode) !== key ||
      value.table !== exercise.table || value.mode !== exercise.mode ||
      !['question', 'correct', 'wrong', 'complete'].includes(value.status) ||
      !Array.isArray(value.questions) || !value.questions.length || value.questions.length > 30 ||
      !Number.isInteger(value.index) || value.index < 0 || value.index > value.questions.length ||
      (value.index === value.questions.length) !== (value.status === 'complete') ||
      !Array.isArray(value.attempts) || value.attempts.length > value.questions.length ||
      !value.attempts.every(attempt => validAttempt(attempt) && attempt.round === value.id && attempt.mode === exercise.mode) ||
      typeof value.elapsed !== 'number' || value.elapsed < 0 || value.elapsed > 3600000) return null;
  const { id, table, mode, index, status, elapsed, draft, updated, advanceAt, choiceVersion } = value;
  if (choiceVersion !== undefined && (!exercise.lesson || exercise.examCount || !validChoiceVersion(choiceVersion))) return null;
  const level = [1, 2, 3].includes(value.level) ? value.level : 1;
  let questions;
  if (exercise.lesson) {
    if (!value.questions.every(item => textItem(mode, item))) return null;
    if (exercise.examCount && (value.questions.length !== exercise.examCount || new Set(value.questions).size !== exercise.examCount)) return null;
    const item = tieredItem(mode, textItem(mode, value.questions[index]), choiceVersion ?? 0);
    if (draft !== null && !(isWrittenQuestion(mode, item) && validWrittenDraft(draft)) && !validEnglishAnswer(item, draft) && !(item?.words && Array.isArray(draft) &&
      draft.length < item.words.length && new Set(draft).size === draft.length &&
      draft.every(position => Number.isInteger(position) && position >= 0 && position < item.words.length))) return null;
    questions = value.questions;
  } else {
    if (!value.questions.every(q => q && TABLES.includes(q.factor) && (mode === 'mixed' ? config.tables.includes(q.table) : q.table === undefined || q.table === table) && typeof q.flipped === 'boolean') ||
        typeof draft !== 'string' || !/^\d{0,3}$/.test(draft)) return null;
    questions = value.questions.map(q => ({ table: q.table ?? table, factor: q.factor, flipped: q.flipped, level: [1, 2, 3].includes(q.level) ? q.level : level }));
  }
  return { id, table, mode, index, status, elapsed, draft, updated, level, questions, settings: config,
    attempts: value.attempts.map(cleanStudyAttempt), review: value.review === true,
    ...(validChoiceVersion(choiceVersion) ? { choiceVersion } : {}),
    ...(exercise.lesson ? { lesson: exercise.lesson } : {}),
    ...(mode === 'mixed' ? { tables: config.tables } : {}),
    ...(Number.isSafeInteger(advanceAt) ? { advanceAt } : {}) };
}

function patches(input, field) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length > maxExercises) return null;
  const result = {};
  for (const [key, value] of Object.entries(input)) {
    const exercise = exerciseFor(key);
    const updated = value?.updated;
    if (!Number.isSafeInteger(updated) || updated < 0 || updated > Date.now() + 300000) return null;
    if (key === RUNNER_KEY) {
      if (field === 'rounds') {
        const runner = cleanRunner(value);
        if (!runner) return null;
        result[key] = runner;
      } else {
        const { effects,voices,times,camera,speedPercent } = value.config ?? {};
        if (speedPercent!==undefined && !validRunnerSpeed(speedPercent)) return null;
        if (typeof effects !== 'boolean' || typeof voices !== 'boolean' || times!==undefined && !validRunnerTimes(times) || camera!==undefined && !validRunnerCamera(camera)) return null;
        result[key] = { updated, config:{effects,voices,...(times ? {times} : {}),...(camera ? {camera:{angle:camera.angle,zoom:camera.zoom}} : {}),...(speedPercent===undefined ? {} : {speedPercent})} };
      }
      continue;
    }
    const clean = field === 'rounds' ? cleanRound(value, exercise, key) : cleanConfig(value?.config, exercise);
    if (!clean) return null;
    result[key] = field === 'rounds' ? clean : { updated, config: clean };
  }
  return result;
}

function newerRunner(previous, next) {
  if (previous?.id !== next.id) return !previous || next.updated > previous.updated;
  if (previous.version !== next.version || previous.limit !== next.limit || previous.learning !== next.learning || previous.inverse !== next.inverse ||
    previous.guest!==next.guest || previous.mode!==next.mode || previous.seed!==next.seed || previous.level!==next.level || previous.layout!==next.layout ||
    (previous.speedPercent ?? DEFAULT_RUNNER_SPEED)!==(next.speedPercent ?? DEFAULT_RUNNER_SPEED) ||
    previous.goal?.points!==next.goal?.points || previous.goal?.stage!==next.goal?.stage ||
    previous.tables.join(',')!==next.tables.join(',') ||
    previous.events.length > next.events.length || previous.events.some((event, index) =>
    JSON.stringify(event) !== JSON.stringify(next.events[index]))) return false;
  if (next.events.length > previous.events.length) return true;
  if (!continuousSteering(next.version)) return next.elapsed > previous.elapsed;
  if (previous.submitted!==undefined && (previous.submitted!==next.submitted || previous.draft!==next.draft)) return false;
  if (next.submitted!==undefined && previous.submitted===undefined) return next.updated>=previous.updated;
  if (next.elapsed !== previous.elapsed) return next.elapsed > previous.elapsed;
  if (next.travel !== previous.travel) return next.travel > previous.travel;
  return (next.position!==previous.position || next.draft!==previous.draft) && next.updated>previous.updated;
}

function mergeProfile(state, updates) {
  const entries = new Map(state.entries.map(entry => [entry.id, entry]));
  let changed = false;
  const finishes = state.runnerFinishes ??= {};
  const checkpoints = state.runnerCheckpoints ??= {};
  const records = [];
  const runnerChoices = new Map();
  const previous = state.rounds[RUNNER_KEY];
  const runs = [previous, ...updates.runnerCheckpoints, updates.rounds[RUNNER_KEY], ...updates.runnerResults].filter(Boolean);
  for (const run of runs) {
    const prior = checkpoints[run.id];
    const accepted = (!prior || newerRunner(prior, run)) ? run : prior;
    const record = runnerRecord(accepted);
    for (const attempt of runnerAttempts(accepted, runnerCourse(accepted), accepted.updated)) runnerChoices.set(attempt.id, attempt);
    if (run.version === RUNNER_VERSION || record) {
      for (const attempt of runnerChoices.values()) {
        if (entries.has(attempt.id) || !validAttempt(attempt)) continue;
        entries.set(attempt.id, attempt);
        changed = true;
      }
    }
    if (!record && !finishes[run.id] && accepted === run && run !== previous && !sameProgress(prior, run)) {
      checkpoints[run.id] = run;
      changed = true;
    }
    if (record && !finishes[run.id]) {
      finishes[run.id] = true;
      delete checkpoints[run.id];
      records.push(record);
      changed = true;
    }
    if (run !== previous && newerRunner(state.rounds[RUNNER_KEY], accepted) && !sameProgress(state.rounds[RUNNER_KEY], accepted)) {
      state.rounds[RUNNER_KEY] = accepted;
      changed = true;
    }
  }
  if (records.length) state.runnerRecords = mergeRunnerRecords(state.runnerRecords ?? [], records);
  for (const entry of updates.entries) {
    if (entries.has(entry.id)) continue;
    if (entry.mode === 'runner') {
      const accepted = runnerChoices.get(entry.id);
      if (!accepted || accepted.answer !== entry.answer) {
        if (updates.requireAcknowledgment) throw responseError(409, 'conflict', 'La respuesta necesita su punto de partida de la carrera.');
        continue;
      }
      entries.set(entry.id, { ...accepted, at: entry.at });
    } else {
      entries.set(entry.id, cleanStudyAttempt(entry));
    }
    changed = true;
  }
  for (const [key, round] of Object.entries(updates.rounds)) {
    if (key === RUNNER_KEY) continue;
    if (!newerRound(state.rounds[key], round) || sameProgress(state.rounds[key], round)) continue;
    round.attempts = round.attempts.map(entry => entries.get(entry.id) ?? entry);
    if (round.status === 'correct' || round.status === 'wrong') {
      const accepted = entries.get(`${round.id}:${round.index}`);
      if (accepted) {
        round.status = accepted.correct ? 'correct' : 'wrong';
        const numeric = !round.lesson;
        round.draft = numeric ? String(accepted.answer ?? '') : accepted.answer;
        if (accepted.correct && numeric && accepted.level !== 3) round.advanceAt = accepted.at + 1000;
        else delete round.advanceAt;
      }
    }
    state.rounds[key] = round;
    changed = true;
  }
  for (const [key, value] of Object.entries(updates.settings)) {
    if (state.settings[key]?.updated >= value.updated || sameProgress(state.settings[key], value)) continue;
    state.settings[key] = value;
    changed = true;
  }
  if (Object.keys(updates.medals).length) {
    const medals = mergeMedalEdits(state.medals, updates.medals);
    if (!sameProgress(state.medals, medals)) {
      state.medals = medals;
      changed = true;
    }
  }
  if (changed) state.entries = [...entries.values()];
  return changed;
}

async function saveProfile(storage, pathname, updates, meter, required, limits, now) {
  const { state, etag } = await readProfile(storage, pathname, meter, required);
  if (!mergeProfile(state, updates)) return state;
  const { advanced } = sharedBudget(state, limits, now);
  const policy = budgetPolicy(advanced, limits);
  if (policy.blocked) throw responseError(429, 'budget', 'Presupuesto compartido alcanzado.', Math.ceil((DAY - now % DAY) / 1000));
  const sinceWrite = now - (state.syncBudget?.lastWrite ?? 0);
  if (sinceWrite < policy.priority) throw responseError(429, 'cooldown', 'Agrupando cambios de varios dispositivos.', Math.ceil((policy.priority - sinceWrite) / 1000));
  const days = recentDays(state.syncBudget?.days, now);
  const day = Math.floor(now / DAY);
  days[day] = { advanced: (days[day]?.advanced ?? 0) + 1 };
  state.syncBudget = { lastWrite: now, days };
  try {
    meter.advanced++;
    await storage.put(pathname, JSON.stringify(state), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false, abortSignal: AbortSignal.timeout(8000),
      allowOverwrite: Boolean(etag), ...(etag ? { ifMatch: etag } : {})
    });
    return state;
  } catch (error) {
    if (error.code === 'ETAG_CONFLICT' || error instanceof BlobPreconditionFailedError ||
        (error instanceof BlobError && /already exists|overwrite/i.test(error.message))) {
      throw responseError(409, 'conflict', 'El perfil ha cambiado. Se volverá a fusionar.', 30);
    }
    throw error;
  }
}

export function createProgressHandler({ storage, code, adminCode = productionAdminCode(code), production = false, limits = DEFAULT_BUDGET, now = Date.now }) {
  const session = createHmac('sha256', code).update('h2o:profile:session:v1').digest('hex');
  const medalSecret = createHmac('sha256', code).update('h2o:admin-medals:authority:v1').digest('hex');
  const pathname = production ? HUGO_PATH : simulationPath;
  let blockedUntil = 0;
  let failures = 0;
  let windowEnd = 0;
  let lastMedalEdit = 0;
  // Share only overlapping reads in this instance. Never merge a POST against a cached profile.
  let reading;
  let suspendedUntil = 0;
  function checkStore() {
    if (suspendedUntil > now()) {
      throw responseError(503, 'suspended', 'Almacén temporalmente suspendido.', Math.ceil((suspendedUntil - now()) / 1000));
    }
  }
  function loadProfile(meter) {
    checkStore();
    if (!reading) {
      const current = readProfile(storage, pathname, meter, production).finally(() => {
        if (reading === current) reading = null;
      });
      reading = current;
    }
    return reading;
  }
  return async function handler(req, res) {
    const meter = { simple: 0, advanced: 0, bytes: 0 };
    const respond = (status, data) => {
      res.setHeader('X-H2O-Blob-Simple', meter.simple);
      res.setHeader('X-H2O-Blob-Advanced', meter.advanced);
      res.setHeader('X-H2O-Blob-Bytes', meter.bytes);
      return reply(res, status, data);
    };
    res.setHeader('Cache-Control', 'no-store');
    const sync = req.query?.sync === '1';
    const cookie = (req.headers.cookie ?? '').split(';').map(value => value.trim()).find(value => value.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
    try {
      if (req.query?.admin === 'medals') {
        if (req.method !== 'POST') return respond(405, { error: 'Método no admitido.' });
        const time = Date.now();
        if (time < blockedUntil) {
          res.setHeader('Retry-After', Math.ceil((blockedUntil - time) / 1000));
          return respond(429, { error: 'Espera un minuto antes de volver a intentarlo.' });
        }
        if (time >= windowEnd) {
          windowEnd = time + 60_000;
          failures = 0;
        }
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        if (!validAdminCode(body?.code, adminCode)) {
          if (++failures >= 5) blockedUntil = time + 60_000;
          return respond(403, { error: 'El código de administrador no es correcto.' });
        }
        lastMedalEdit = Math.max(time, lastMedalEdit + 1);
        const medals = issueMedalEdits(body.key, body.level, medalSecret, lastMedalEdit);
        return medals ? respond(200, { medals }) : respond(400, { error: 'Elige un ejercicio, lección o asignatura del catálogo.' });
      }
      if (req.method === 'HEAD' && sync) {
        setCookie(req, res, session, sessionAge);
        return respond(200, {});
      }
      if (req.method === 'GET') {
        const after = String(req.query?.after ?? '');
        if (after && !/^[a-f0-9-]{36}:\d{1,9}$/.test(after)) return respond(400, { error: 'Cursor inválido.' });
        if (!req.query?.page) setCookie(req, res, session, sessionAge);
        const { state } = await loadProfile(meter);
        if (sync) return respond(200, consolidated(state, limits, now()));
        const start = after ? state.entries.findIndex(entry => entry.id === after) + 1 : 0;
        const entries = state.entries.slice(start, start + pageSize);
        const next = start + entries.length < state.entries.length ? entries.at(-1).id : null;
        return respond(200, { entries, next, ...(!req.query?.page ? { rounds: state.rounds, settings: state.settings, runnerRecords:state.runnerRecords ?? [] } : {}) });
      }
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'GET, HEAD, POST');
        return respond(405, { error: 'Método no admitido.' });
      }
      if (!cookie || !equalSecret(cookie, session)) return respond(401, { error: 'Abre el perfil de Hugo.' });
      if (production && !sync) return respond(409, { error: 'Actualiza H2O Studio para sincronizar.' });
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {};
      const { entries = [], legacyCode, runnerResults = [], runnerCheckpoints = [], batch, schema } = body;
      const rounds = patches(body.rounds ?? {}, 'rounds');
      const settings = patches(body.settings ?? {}, 'settings');
      const medals = cleanMedalEdits(body.medals ?? {}, medalSecret, Date.now());
      if (sync && (schema !== 1 || typeof batch !== 'string' || !uuid.test(batch)) ||
          !Array.isArray(entries) || entries.length > 500 || !entries.every(validAttempt) || !rounds || !settings || !medals ||
          !Array.isArray(runnerResults) || runnerResults.length > 20 || !Array.isArray(runnerCheckpoints) || runnerCheckpoints.length > 20 ||
          legacyCode !== undefined && (typeof legacyCode !== 'string' || !legacyPattern.test(legacyCode))) {
        return respond(400, { error: 'Progreso inválido.' });
      }
      const cleanRuns = field => field.map(value => {
        if (!Number.isSafeInteger(value?.updated) || value.updated < 0 || value.updated > now() + 300000) return null;
        return cleanRunner(value);
      });
      const results = cleanRuns(runnerResults);
      const checkpoints = cleanRuns(runnerCheckpoints);
      if (results.some(run => !run || !runnerRecord(run)) || checkpoints.some(run => !run)) return respond(400, { error: 'Partida inválida.' });
      checkStore();
      const legacy = legacyCode && production
        ? (await readProfile(storage, `progress/v1/${digest(legacyCode)}.json`, meter)).state.entries.filter(validAttempt) : [];
      const result = await saveProfile(storage, pathname, { entries: [...legacy, ...entries], rounds, settings, medals,
        runnerResults: results, runnerCheckpoints: checkpoints, requireAcknowledgment: sync }, meter, production, limits, now());
      reading = null;
      if (sync) return respond(200, { ...consolidated(result, limits, now()), ack: batch });
      return respond(200, { saved: true, rounds: result.rounds, settings: result.settings, runnerRecords: result.runnerRecords ?? [] });
    } catch (error) {
      if (error instanceof SyntaxError) return respond(400, { error: 'Formato inválido.' });
      const suspended = error instanceof BlobStoreSuspendedError || /store suspended|limits.exceeded|suspension|failed to fetch blob: 403/i.test(error.message) || error.status === 403;
      const retry = Math.max(error.retry ?? error.retryAfter ?? 0, suspended ? 21600 : 0);
      if (production && suspended) suspendedUntil = now() + retry * 1000;
      if (retry) res.setHeader('Retry-After', retry);
      if (suspended || typeof error.code === 'string') res.setHeader('X-H2O-Sync', suspended ? 'suspended' : error.code);
      if (!error.status && production) console.error('Progress storage request failed:', error.constructor.name);
      return respond(suspended ? 503 : error.status ?? (error.retryAfter !== undefined ? 429 : 503),
        { error: error.status ? error.message : 'Guardado en la nube temporalmente no disponible.' });
    }
  };
}

function productionAdminCode(code) {
  return process.env.H2O_ADMIN_CODE || code;
}

const simulation = createProgressHandler({ storage: new SimulatedBlob(), code: 'local-fixture', adminCode: 'prueba-medallas',
  limits: { target: 20, preventive: 30, critical: 40, limit: 50 } });

let productionHandler;

export default function handler(req, res) {
  if (process.env.VERCEL_ENV !== 'production') return simulation(req, res);
  const code = process.env.HUGO_ACCESS_CODE;
  if (!code || (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN)) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '3600');
    return reply(res, 503, { error: 'El perfil en la nube está pendiente de configuración.' });
  }
  productionHandler ??= createProgressHandler({ storage: blobStorage, code, production: true, limits: limitsFromEnv() });
  return productionHandler(req, res);
}
