import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { get, put, BlobError, BlobPreconditionFailedError } from '@vercel/blob';
import { cleanAttempt, validAttempt, exerciseKey, TABLES, DEFAULT_MATH_SECONDS, validMathSeconds } from '../public/model.js';
import { RUNNER_KEY, RUNNER_VERSION, cleanRunner, continuousSteering, runnerCourse, runnerAttempts, validRunnerTimes, validRunnerSpeed, DEFAULT_RUNNER_SPEED } from '../public/runner-model.js';
import { validRunnerCamera } from '../public/runner-formation.js';
import { mergeRunnerRecords, runnerRecord } from '../public/runner-family.js';
import { ENGLISH_ACTIVITIES, validEnglishAnswer } from '../public/english.js';
import { STUDY_ACTIVITIES, studyActivity, textItem } from '../public/curriculum.js';

const pageSize = 1000;
const maxExercises = TABLES.length * 2 + 2 + Object.keys(ENGLISH_ACTIVITIES).length + Object.keys(STUDY_ACTIVITIES).length;
const legacyPattern = /^[a-f0-9]{64}$/;
const digest = value => createHash('sha256').update(value).digest('hex');
const cookieName = 'h2o_session';
const sessionAge = 60 * 60 * 24 * 90;
const emptyState = () => ({ entries: [], rounds: {}, settings: {} });

async function readProfile(pathname) {
  const result = await get(pathname, {
    access: 'private', useCache: false, headers: { 'accept-encoding': 'identity' }
  });
  if (!result) return { state: emptyState(), etag: null };
  const data = await new Response(result.stream).json();
  return { state: Array.isArray(data) ? { ...emptyState(), entries: data } : data, etag: result.blob.etag.replace(/^W\//, '') };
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
  if (exercise.lesson) {
    const { hints = true, explanations = true, difficulty = 'auto', shuffleChoices = true, audioRate = 1 } = value;
    const counts = exercise.examCount ? [exercise.examCount] : exercise.english && !exercise.unit ? [4, 6, 8] : [2, 3];
    return counts.includes(count) && typeof hints === 'boolean' && typeof explanations === 'boolean' &&
      ['auto', '1', '2', '3'].includes(difficulty) && typeof shuffleChoices === 'boolean' &&
      (!exercise.english || [0.75, 1, 1.15].includes(audioRate))
      ? { count, order, timer, hints, explanations, difficulty, shuffleChoices, ...(exercise.english ? { audioRate } : {}) } : null;
  }
  const { min, max, swap, tables, timeoutSeconds = DEFAULT_MATH_SECONDS } = value;
  if (![5, 10, 15, 20, 25, 30].includes(count) || !TABLES.includes(min) || !TABLES.includes(max) || min > max || !validMathSeconds(timeoutSeconds) || typeof swap !== 'boolean') return null;
  if (exercise.mode === 'mixed' && (!Array.isArray(tables) || tables.length > 10 || !tables.every(table => TABLES.includes(table)))) return null;
  return { count, order, timer, timeoutSeconds, min, max, swap, ...(exercise.mode === 'mixed' ? { tables: [...new Set(tables)] } : {}) };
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
  const { id, table, mode, index, status, elapsed, draft, updated, advanceAt } = value;
  const level = [1, 2, 3].includes(value.level) ? value.level : 1;
  let questions;
  if (exercise.lesson) {
    if (!value.questions.every(item => textItem(mode, item))) return null;
    if (exercise.examCount && (value.questions.length !== exercise.examCount || new Set(value.questions).size !== exercise.examCount)) return null;
    const item = textItem(mode, value.questions[index]);
    if (draft !== null && !validEnglishAnswer(item, draft) && !(item?.words && Array.isArray(draft) &&
      draft.length < item.words.length && new Set(draft).size === draft.length &&
      draft.every(position => Number.isInteger(position) && position >= 0 && position < item.words.length))) return null;
    questions = value.questions;
  } else {
    if (!value.questions.every(q => q && TABLES.includes(q.factor) && (mode === 'mixed' ? config.tables.includes(q.table) : q.table === undefined || q.table === table) && typeof q.flipped === 'boolean') ||
        typeof draft !== 'string' || !/^\d{0,3}$/.test(draft)) return null;
    questions = value.questions.map(q => ({ table: q.table ?? table, factor: q.factor, flipped: q.flipped, level: [1, 2, 3].includes(q.level) ? q.level : level }));
  }
  return { id, table, mode, index, status, elapsed, draft, updated, level, questions, settings: config,
    attempts: value.attempts.map(cleanAttempt), review: value.review === true,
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

function newerRound(previous, next) {
  if (previous?.id === next.id) {
    const position = round => round.index * 2 + Number(['correct', 'wrong'].includes(round.status));
    if (position(previous) !== position(next)) return position(next) > position(previous);
  }
  return !previous || next.updated > previous.updated;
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

async function saveProfile(pathname, updates) {
  for (let retry = 0; retry < 6; retry++) {
    const { state, etag } = await readProfile(pathname);
    const entries = new Map(state.entries.map(entry => [entry.id, entry]));
    let changed = false;
    const proposedRun = updates.rounds[RUNNER_KEY];
    const previousRun = state.rounds[RUNNER_KEY];
    if (proposedRun && newerRunner(previousRun, proposedRun)) {
      state.rounds[RUNNER_KEY] = proposedRun;
      changed = true;
    }
    const acceptedRun = state.rounds[RUNNER_KEY];
    const acceptedChoices = acceptedRun && new Map(runnerAttempts(acceptedRun, runnerCourse(acceptedRun), 0).map(entry => [entry.id, entry]));
    const insertRunnerAttempts=attempts=>{
      for (const attempt of attempts) if (validAttempt(attempt) && !entries.has(attempt.id)) {
        entries.set(attempt.id,attempt);
        changed=true;
      }
    };
    if (acceptedRun?.version===RUNNER_VERSION) insertRunnerAttempts(acceptedChoices.values());
    const finishes=state.runnerFinishes ??= {};
    const records=[];
    const activeRecord=acceptedRun && runnerRecord(acceptedRun);
    const completions=activeRecord ? [{run:acceptedRun,record:activeRecord},...updates.runnerResults] : updates.runnerResults;
    for (const completion of completions) {
      const {run,record}=completion;
      if (finishes[run.id]) continue;
      if (acceptedRun?.id===run.id && JSON.stringify(acceptedRun.events)!==JSON.stringify(run.events)) continue;
      finishes[run.id]=true;
      records.push(record);
      insertRunnerAttempts(runnerAttempts(run,runnerCourse(run),0));
      changed=true;
    }
    if (records.length) state.runnerRecords=mergeRunnerRecords(state.runnerRecords ?? [],records);
    for (const entry of updates.entries) {
      if (entries.has(entry.id)) continue;
      if (entry.mode === 'runner') {
        const accepted = acceptedChoices?.get(entry.id);
        if (!accepted || accepted.answer !== entry.answer) continue;
        entries.set(entry.id, { ...accepted, at: entry.at });
      } else {
        entries.set(entry.id, cleanAttempt(entry));
      }
      changed = true;
    }
    for (const [key, round] of Object.entries(updates.rounds)) {
      if (key === RUNNER_KEY) continue;
      if (!newerRound(state.rounds[key], round)) continue;
      round.attempts = round.attempts.map(entry => entries.get(entry.id) ?? entry);
      if (round.status === 'correct' || round.status === 'wrong') {
        const accepted = entries.get(`${round.id}:${round.index}`);
        if (accepted) {
          round.status = accepted.correct ? 'correct' : 'wrong';
          round.draft = typeof round.draft === 'string' ? String(accepted.answer ?? '') : accepted.answer;
          if (accepted.correct && typeof round.draft === 'string') round.advanceAt = accepted.at + 1000;
          else delete round.advanceAt;
        }
      }
      state.rounds[key] = round;
      changed = true;
    }
    for (const [key, value] of Object.entries(updates.settings)) {
      if (state.settings[key]?.updated >= value.updated) continue;
      state.settings[key] = value;
      changed = true;
    }
    if (!changed) return state;
    state.entries = [...entries.values()];
    try {
      await put(pathname, JSON.stringify(state), {
        access: 'private', contentType: 'application/json', addRandomSuffix: false,
        allowOverwrite: Boolean(etag), ...(etag ? { ifMatch: etag } : {})
      });
      return state;
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError || (error instanceof BlobError && /already exists|overwrite/i.test(error.message)))) throw error;
    }
  }
  return null;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const code = process.env.HUGO_ACCESS_CODE;
  if (!code || (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN)) {
    return reply(res, 503, { error: 'El perfil en la nube está pendiente de configuración.' });
  }
  const session = createHmac('sha256', code).update('h2o:profile:session:v1').digest('hex');
  const cookie = (req.headers.cookie ?? '').split(';').map(value => value.trim()).find(value => value.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  const pathname = 'progress/v2/hugo.json';
  try {
    const body = req.method === 'POST' ? (typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {}) : {};
    if (req.method !== 'GET' && (!cookie || !equalSecret(cookie, session))) {
      return reply(res, 401, { error: 'Abre el perfil de Hugo.' });
    }
    if (req.method === 'GET') {
      const after = String(req.query?.after ?? '');
      if (after && !/^[a-f0-9-]{36}:\d{1,9}$/.test(after)) return reply(res, 400, { error: 'Cursor inválido.' });
      const { state } = await readProfile(pathname);
      if (!req.query?.page) setCookie(req, res, session, sessionAge);
      const start = after ? state.entries.findIndex(entry => entry.id === after) + 1 : 0;
      const entries = state.entries.slice(start, start + pageSize);
      const next = start + entries.length < state.entries.length ? entries.at(-1).id : null;
      return reply(res, 200, { entries, next, ...(!req.query?.page ? { rounds: state.rounds, settings: state.settings, runnerRecords:state.runnerRecords ?? [] } : {}) });
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return reply(res, 405, { error: 'Método no admitido.' });
    }
    const { entries = [], legacyCode, runnerResults=[] } = body;
    const rounds = patches(body.rounds ?? {}, 'rounds');
    const settings = patches(body.settings ?? {}, 'settings');
    if (!Array.isArray(entries) || entries.length > 100 || !entries.every(validAttempt) || !rounds || !settings ||
      !Array.isArray(runnerResults) || runnerResults.length>20 ||
      (legacyCode !== undefined && (typeof legacyCode !== 'string' || !legacyPattern.test(legacyCode)))) {
      return reply(res, 400, { error: 'Progreso inválido.' });
    }
    const completions=[];
    for (const value of runnerResults) {
      const run=cleanRunner(value);
      const record=run && runnerRecord(run);
      if (!record) return reply(res,400,{error:'Resultado de carrera inválido.'});
      completions.push({run,record});
    }
    const legacy = legacyCode ? (await readProfile(`progress/v1/${digest(legacyCode)}.json`)).state.entries.filter(validAttempt) : [];
    const result = await saveProfile(pathname, { entries: [...legacy, ...entries], rounds, settings, runnerResults:completions });
    if (!result) return reply(res, 409, { error: 'Guardado ocupado. Se volverá a intentar.' });
    return reply(res, 200, { saved: true, rounds: result.rounds, settings: result.settings, runnerRecords:result.runnerRecords ?? [] });
  } catch (error) {
    if (error instanceof SyntaxError) return reply(res, 400, { error: 'Formato inválido.' });
    const blobStatus = error instanceof BlobError ? /Failed to fetch blob: (\d{3})/.exec(error.message)?.[1] : undefined;
    const cause = error.cause?.code;
    console.error('Progress storage request failed:', {
      error: error.constructor.name,
      blobStatus,
      cause: typeof cause === 'string' && /^[A-Z_0-9]{1,48}$/.test(cause) ? cause : undefined,
      blobStoreConfigured: Boolean(process.env.BLOB_STORE_ID),
      blobTokenConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN)
    });
    return reply(res, 503, { error: 'Guardado en la nube temporalmente no disponible.' });
  }
}
