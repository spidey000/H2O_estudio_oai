import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { get, put, BlobError, BlobPreconditionFailedError } from '@vercel/blob';
import { cleanAttempt, validAttempt, exerciseKey, TABLES } from '../public/model.js';
import { ENGLISH_ACTIVITIES, englishItem, validEnglishAnswer } from '../public/english.js';

const pageSize = 1000;
const legacyPattern = /^[a-f0-9]{64}$/;
const digest = value => createHash('sha256').update(value).digest('hex');
const cookieName = 'h2o_session';
const sessionAge = 60 * 60 * 24 * 90;
const linkAge = 60 * 15;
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

function linkSignature(code, expires) {
  return createHmac('sha256', code).update(`h2o:profile:device:v1:${expires}`).digest('hex');
}

function validDeviceLink(code, link) {
  if (typeof link !== 'string' || !/^\d{10}\.[a-f0-9]{64}$/.test(link)) return false;
  const [expires, signature] = link.split('.');
  const now = Math.floor(Date.now() / 1000);
  return Number(expires) > now && Number(expires) <= now + linkAge &&
    equalSecret(signature, linkSignature(code, expires));
}

function setCookie(req, res, session, age) {
  const secure = process.env.VERCEL || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${cookieName}=${session}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure}`);
}

function exerciseFor(key) {
  const [lesson, mode, extra] = key.split(':');
  if (extra !== undefined) return null;
  if (lesson === 'to-be' && Object.hasOwn(ENGLISH_ACTIVITIES, mode)) return { mode, table: null, english: true };
  if (lesson === 'mixed' && mode === 'mixed') return { mode, table: null };
  const table = Number(lesson);
  return TABLES.includes(table) && String(table) === lesson && ['practice', 'rapid'].includes(mode) ? { table, mode } : null;
}

function cleanConfig(value, exercise) {
  if (!value || !exercise || !['ordered', 'random'].includes(value.order) || typeof value.timer !== 'boolean') return null;
  const { count, order, timer } = value;
  if (exercise.english) return [4, 6, 8].includes(count) ? { count, order, timer } : null;
  const { min, max, swap, tables } = value;
  if (![5, 10, 15, 20, 25, 30].includes(count) || !TABLES.includes(min) || !TABLES.includes(max) || min > max || typeof swap !== 'boolean') return null;
  if (exercise.mode === 'mixed' && (!Array.isArray(tables) || tables.length > 10 || !tables.every(table => TABLES.includes(table)))) return null;
  return { count, order, timer, min, max, swap, ...(exercise.mode === 'mixed' ? { tables: [...new Set(tables)] } : {}) };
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
  if (exercise.english) {
    if (!value.questions.every(item => englishItem(mode, item))) return null;
    const item = englishItem(mode, value.questions[index]);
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
    ...(exercise.english ? { lesson: 'to-be' } : {}),
    ...(mode === 'mixed' ? { tables: config.tables } : {}),
    ...(Number.isSafeInteger(advanceAt) ? { advanceAt } : {}) };
}

function patches(input, field) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length > 25) return null;
  const result = {};
  for (const [key, value] of Object.entries(input)) {
    const exercise = exerciseFor(key);
    const updated = value?.updated;
    if (!Number.isSafeInteger(updated) || updated < 0 || updated > Date.now() + 300000) return null;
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

async function saveProfile(pathname, updates) {
  for (let retry = 0; retry < 6; retry++) {
    const { state, etag } = await readProfile(pathname);
    const entries = new Map(state.entries.map(entry => [entry.id, entry]));
    let changed = false;
    for (const entry of updates.entries) {
      if (entries.has(entry.id)) continue;
      entries.set(entry.id, cleanAttempt(entry));
      changed = true;
    }
    for (const [key, round] of Object.entries(updates.rounds)) {
      if (!newerRound(state.rounds[key], round)) continue;
      round.attempts = round.attempts.map(entry => entries.get(entry.id) ?? entry);
      if (round.status === 'correct' || round.status === 'wrong') {
        const accepted = entries.get(`${round.id}:${round.index}`);
        if (accepted) {
          round.status = accepted.correct ? 'correct' : 'wrong';
          round.draft = typeof round.draft === 'string' ? String(accepted.answer) : accepted.answer;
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
    if (body.action === 'login') {
      if (typeof body.code !== 'string' || body.code.length > 256 || !equalSecret(body.code, code)) return reply(res, 401, { error: 'El código de Hugo no coincide.' });
      setCookie(req, res, session, sessionAge);
      return reply(res, 200, { signedIn: true });
    }
    if (body.action === 'link-device') {
      if (!validDeviceLink(code, body.link)) return reply(res, 401, { error: 'El enlace de acceso ya no es válido.' });
      setCookie(req, res, session, sessionAge);
      return reply(res, 200, { signedIn: true });
    }
    if (!cookie || !equalSecret(cookie, session)) return reply(res, 401, { error: 'Abre el perfil de Hugo.' });
    if (body.action === 'create-device-link') {
      const expires = Math.floor(Date.now() / 1000) + linkAge;
      return reply(res, 200, { link: `${expires}.${linkSignature(code, expires)}` });
    }
    if (body.action === 'logout') {
      setCookie(req, res, '', 0);
      return reply(res, 200, { signedOut: true });
    }
    if (req.method === 'GET') {
      const after = String(req.query?.after ?? '');
      if (after && !/^[a-f0-9-]{36}:\d{1,2}$/.test(after)) return reply(res, 400, { error: 'Cursor inválido.' });
      const { state } = await readProfile(pathname);
      if (!req.query?.page) setCookie(req, res, session, sessionAge);
      const start = after ? state.entries.findIndex(entry => entry.id === after) + 1 : 0;
      const entries = state.entries.slice(start, start + pageSize);
      const next = start + entries.length < state.entries.length ? entries.at(-1).id : null;
      return reply(res, 200, { entries, next, ...(!req.query?.page ? { rounds: state.rounds, settings: state.settings } : {}) });
    }
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST');
      return reply(res, 405, { error: 'Método no admitido.' });
    }
    const { entries = [], legacyCode } = body;
    const rounds = patches(body.rounds ?? {}, 'rounds');
    const settings = patches(body.settings ?? {}, 'settings');
    if (!Array.isArray(entries) || entries.length > 100 || !entries.every(validAttempt) || !rounds || !settings ||
      (legacyCode !== undefined && (typeof legacyCode !== 'string' || !legacyPattern.test(legacyCode)))) {
      return reply(res, 400, { error: 'Progreso inválido.' });
    }
    const legacy = legacyCode ? (await readProfile(`progress/v1/${digest(legacyCode)}.json`)).state.entries.filter(validAttempt) : [];
    const result = await saveProfile(pathname, { entries: [...legacy, ...entries], rounds, settings });
    if (!result) return reply(res, 409, { error: 'Guardado ocupado. Se volverá a intentar.' });
    return reply(res, 200, { saved: true, rounds: result.rounds, settings: result.settings });
  } catch (error) {
    if (error instanceof SyntaxError) return reply(res, 400, { error: 'Formato inválido.' });
    console.error('Progress storage request failed:', error.name);
    return reply(res, 503, { error: 'Guardado en la nube temporalmente no disponible.' });
  }
}
