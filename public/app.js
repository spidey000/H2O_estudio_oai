import { DEFAULT_MATH_SECONDS, MAX_MATH_SECONDS, mathTimeLimit, validMathSeconds, TABLES, SUBJECTS, MATH_SUBJECT, EXERCISES, exerciseKey, createRound, summarize, dateKey, streak, validAttempt, lessonProgress, LEVELS, earnedPoints, career, englishReview } from './model.js';
import { ENGLISH_ACTIVITIES, ENGLISH_DEFAULTS, ENGLISH_LESSON, validEnglishAnswer, correctEnglishAnswer, describeEnglishAnswer } from './english.js';
import { LESSONS, STUDY_DEFAULTS, studyActivity, textItem } from './curriculum.js';
import { renderEnglishIntro, renderEnglishQuestion } from './english-view.js';
import { EXAMS, examPath, examProgress } from './exams.js';
import { renderExamCard, renderExamPath, renderSimulationAnswers } from './exam-view.js';
import { renderMathPractice, updateMathProgress, updateMathCard, updateMathEntry } from './practice-view.js';
import { renderSettingsButton, renderStarkHeader } from './stark-ui.js';

const icons = {
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 7h7M8.5 11h.01m3.49 0h.01m3.49 0h.01m-7.01 4h.01m3.49 0h.01m3.49 0v3m-7 0h.01m3.49 0h.01"/>',
  chart: '<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V4"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-3-1.6-5.3-3-7-.1 2-1 3-2 3 0-4-2-6.5-4-9 .25 4-1.5 6-3 8s-2 3.5-2 5c0 4 3 7 7 7Z"/><path d="M9 19c0-1.8 1.4-3 3-4.5 1.6 1.5 3 2.7 3 4.5a3 3 0 0 1-6 0Z"/>',
  sliders: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
  play: '<path d="m8 5 12 7-12 7Z" fill="currentColor"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  gear: '<path d="M10 3h4l.5 2.4 2 .9 2.1-1.3 2.8 2.8-1.3 2.1.9 2 2.4.5v4l-2.4.5-.9 2 1.3 2.1-2.8 2.8-2.1-1.3-2 .9-.5 2.4h-4l-.5-2.4-2-.9-2.1 1.3-2.8-2.8 1.3-2.1-.9-2L1 16.4v-4l2.4-.5.9-2L3 7.8 5.8 5l2.1 1.3 2-.9z" transform="translate(2 0) scale(.83)"/><circle cx="12" cy="12" r="3"/>',
  backspace: '<path d="M8 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-6-7zM11 9l6 6m0-6-6 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  cloud: '<path d="M7.5 18H17a4 4 0 0 0 0-8h-.5a6 6 0 0 0-11.6 1.8A3.5 3.5 0 0 0 7.5 18Z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 2 2-2 2 1 1-2 2-1-1-4 4"/>',
  trophy: '<path d="M8 21h8m-4-4v4M7 4h10v7a5 5 0 0 1-10 0V4ZM7 6H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',
  book: '<path d="M12 7c-3-2.5-6-3-10-2v14c4-1 7-.5 10 2 3-2.5 6-3 10-2V5c-4-1-7-.5-10 2Zm0 0v14"/>',
  refresh: '<path d="M20 6v5h-5m5 0a8 8 0 1 0-1 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  keyboard: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6 9h.01m4 0h.01m4 0h.01m4 0h.01M6 13h.01m4 0h.01m4 0h.01m4 0h.01M8 16h8"/>',
  language: '<path d="M3 5h12m-6-2v2m-4 3c1.7 3.6 4.1 6 8 8m.5-11C12 11 8 15 3 17m11 4 4-10 4 10m-7-3h6"/>',
  headphones: '<path d="M3 13v-2a9 9 0 0 1 18 0v2m0 0h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-5ZM3 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z"/>',
  edit: '<path d="m13.5 6.5 4 4M4 20l4.8-1 10.4-10.4a2.8 2.8 0 0 0-4-4L4.8 15 4 20Z"/>',
  list: '<rect x="3" y="4" width="5" height="5" rx="1"/><rect x="3" y="14" width="5" height="5" rx="1"/><path d="M12 6.5h8M12 16.5h8"/>',
  messages: '<path d="M4 5h12v8H9l-3 3v-3H4V5Zm14 4h3v8h-2v3l-3-3h-5v-2"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3V9Zm13 0a4 4 0 0 1 0 6m2.5-8a7 7 0 0 1 0 10"/>'
};
const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? ''}</svg>`;

const selectors = {
  sidebar: document.querySelector('#sidebar'), topbar: document.querySelector('#topbar'),
  view: document.querySelector('#view'), dialog: document.querySelector('#dialog'),
  overlay: document.querySelector('#overlay'), toast: document.querySelector('#toast')
};
const prefix = 'h2o:v1:';
const tokenPattern = /^[a-f0-9]{64}$/;

function readLegacy(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

let signedIn = false;
let settings = {};
let rounds = {};
let attempts = [];
let cursor = null;
const pending = { entries: {}, rounds: {}, settings: {} };
const hasPending = () => Object.values(pending).some(field => Object.keys(field).length);
let authMessage = '';
let lastUpdated = 0;
const timestamp = () => (lastUpdated = Math.max(lastUpdated + 1, Date.now()));
let route = { page: 'home', table: 1, mode: 'practice' };
let filters = { period: 'day', subject: 'all', table: 'all', mode: 'all', metric: 'results', level: 'all', historyPage: 0 };
let syncState = 'loading';
let syncTimer;
let syncing = false;
let syncAgain = false;
let lastPull = 0;
let pauseSince = null;
let advanceTimer;
let deadlineTimer;
let countdownTicker;
let toastTimer;
let menuOpen = false;
const expanded = new Set();
const expandedLessons = new Set();
const expandedUnits = new Set();
const expandedExercises = new Set();
const englishAudio = new Audio();
const seconds = ms => ms === null ? '—' : `${(ms / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 })} s`;
const duration = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const labels = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
const shortMonths = new Intl.DateTimeFormat('es-ES', { month: 'short', year: '2-digit' });
const fullDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
const tableList = new Intl.ListFormat('es-ES');
const mathPath = '#/matematicas';
const mixedPath = `${mathPath}/combinadas`;
const englishPath = `#/ingles/${ENGLISH_LESSON.id}`;
const isCoreEnglishMode = mode => Object.hasOwn(ENGLISH_ACTIVITIES, mode);
const isEnglishMode = mode => isCoreEnglishMode(mode) || studyActivity(mode)?.subject === 'ingles';
const isTextMode = mode => isEnglishMode(mode) || Boolean(studyActivity(mode));
const activityFor = mode => studyActivity(mode) ?? (isEnglishMode(mode) ? ENGLISH_ACTIVITIES[mode] : EXERCISES[mode]);
const subjectFor = id => SUBJECTS.find(subject => subject.id === id);
const topicPath = lesson => `#/${lesson.subject}/${lesson.id}`;
const lessonFilterValue = lesson => lesson.table ? String(lesson.table) : lesson.id;
const sidebarExerciseId = (table, mode) => table ? `${table}-${mode}` : mode;
const isCurrentExercise = (table, mode) => route.page === 'exercise' && route.mode === mode && (route.table ?? null) === (table ?? null);
const lessonPath = table => `#/matematicas/tabla-${table}`;
const exercisePath = (table, mode) => {
  if (isCoreEnglishMode(mode)) return `${englishPath}/${mode}`;
  const activity = studyActivity(mode);
  if (activity?.exam) return examPath({ id: activity.exam }, activity);
  if (activity) return `${topicPath(LESSONS[activity.lesson])}/${mode}`;
  return mode === 'mixed' ? mixedPath : `${lessonPath(table)}/${mode}`;
};
const currentRound = () => route.page === 'exercise' ? rounds[exerciseKey(route.table, route.mode)] : null;
const mathPractice = () => {
  const round = currentRound();
  return round && !isTextMode(round.mode) && round.status !== 'complete';
};
const maxAnswerDigits = String(TABLES.at(-1) ** 2).length;
const configFor = (table, mode) => {
  const saved = settings[exerciseKey(table, mode)]?.config;
  if (saved) return saved;
  const activity = studyActivity(mode);
  if (activity?.exam) return { ...STUDY_DEFAULTS, count: activity.count, hints: activity.kind !== 'simulation' };
  return isCoreEnglishMode(mode) ? { ...STUDY_DEFAULTS, ...ENGLISH_DEFAULTS } : activity ? STUDY_DEFAULTS : EXERCISES[mode].defaults;
};
const englishHistory = '#/progreso?asignatura=ingles&leccion=to-be';
const mixedCount = config => config.tables.length ? `${config.tables.length} ${config.tables.length === 1 ? 'tabla' : 'tablas'} · ${Math.max(config.count, config.tables.length)} preguntas` : 'Elige al menos una tabla';
const recent = () => [...attempts].sort((a, b) => b.at - a.at);
const lessonLink = (table, content, className = '') => `<a class="${className}" href="${lessonPath(table)}">${content}</a>`;
const statusText = (banner = false) => ({
  loading: 'Conectando', synced: banner ? 'Guardado' : 'En la nube', local: 'Sin conexión',
  pending: 'Guardando…', error: 'Fallo de guardado'
})[syncState];

function mergeAttempts(...lists) {
  return [...new Map(lists.flat().map(attempt => [attempt.id, attempt])).values()];
}

function updateSync(status) {
  syncState = status;
  for (const badge of document.querySelectorAll('[data-sync-label]')) {
    badge.textContent = statusText(badge.dataset.syncLabel === 'banner');
    badge.parentElement.dataset.sync = status;
  }
}

function scheduleSync(delay = 1200) {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncHistory(), delay);
}

async function requestProgress({ after, page = false, body, keepalive } = {}) {
  const params = new URLSearchParams();
  if (after) params.set('after', after);
  if (page) params.set('page', '1');
  return fetch(`/api/progress${params.size ? `?${params}` : ''}`, {
    ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive } : {}),
    signal: AbortSignal.timeout(15000)
  });
}

function applyState(state, initial = false) {
  const activeKey = !initial && route.page === 'exercise' ? exerciseKey(route.table, route.mode) : null;
  for (const [key, round] of Object.entries(state.rounds ?? {})) {
    if (key !== activeKey && !pending.rounds[key]) rounds[key] = round;
  }
  for (const [key, value] of Object.entries(state.settings ?? {})) {
    if (!pending.settings[key]) settings[key] = value;
  }
}

async function pullProgress(initial = false) {
  let after = cursor;
  let page = false;
  do {
    const response = await requestProgress({ after, page });
    if (!response.ok) return response.status;
    const result = await response.json();
    applyState(result, initial);
    attempts = mergeAttempts(attempts, result.entries.filter(validAttempt));
    cursor = result.entries.at(-1)?.id ?? cursor;
    after = result.next;
    page = true;
  } while (after);
  lastPull = Date.now();
  return 200;
}

function changes() {
  return { entries: Object.values(pending.entries).slice(0, 100), rounds: { ...pending.rounds }, settings: { ...pending.settings } };
}

async function syncHistory({ pull = false, closing = false } = {}) {
  if (!signedIn) return false;
  if (!navigator.onLine) {
    updateSync('local');
    return false;
  }
  if (closing) {
    if (hasPending()) requestProgress({ body: changes(), keepalive: true }).catch(() => {});
    return false;
  }
  if (syncing) {
    syncAgain = true;
    return false;
  }
  const previousTotal = attempts.length;
  syncing = true;
  try {
    while (hasPending()) {
      const body = changes();
      const result = await requestProgress({ body });
      if (!result.ok) throw new Error('upload');
      const saved = await result.json();
      for (const entry of body.entries) delete pending.entries[entry.id];
      for (const field of ['rounds', 'settings']) {
        for (const [key, value] of Object.entries(body[field])) {
          if (pending[field][key]?.updated === value.updated) delete pending[field][key];
        }
      }
      applyState(saved);
    }
    if (pull && await pullProgress() !== 200) throw new Error('download');
    updateSync('synced');
    if ((pull || previousTotal !== attempts.length) && route.page !== 'exercise' && !document.querySelector('#mixed-form :focus')) renderView();
    return true;
  } catch {
    updateSync('error');
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syncHistory({ pull: true }), 15000);
    return false;
  } finally {
    syncing = false;
    if (syncAgain) {
      syncAgain = false;
      if (syncState !== 'error') syncHistory({ pull: true });
    }
  }
}

function record(attempt) {
  attempts = mergeAttempts(attempts, [attempt]);
  pending.entries[attempt.id] = attempt;
  updateSync('pending');
  scheduleSync(2200);
}

let openingCloud = false;

async function openCloud() {
  if (openingCloud) return;
  openingCloud = true;
  if (location.hash.startsWith('#vincular=')) history.replaceState(null, '', location.pathname + location.search);
  let status = 503;
  try {
    status = await pullProgress(true);
  } catch {
    // The connection can be retried from the landing page.
  } finally {
    openingCloud = false;
  }
  signedIn = status === 200;
  document.body.classList.toggle('locked', !signedIn);
  updateSync(signedIn ? 'synced' : 'error');
  authMessage = signedIn ? '' : 'La nube no está disponible. Vuelve a intentarlo en unos instantes.';
  navigate();
}

function renderSignIn() {
  selectors.view.innerHTML = `<section class="hero sign-in"><div class="hero-art" aria-hidden="true"></div>
    <div class="hero-content"><h1>Laboratorio <span>Stark</span></h1>
    <p role="status">${authMessage || 'JARVIS está cargando tus misiones…'}</p>
    ${authMessage ? '<button class="button secondary" type="button" data-action="retry-cloud">Volver a intentar</button>' : ''}
    </div></section>`;
}
function showToast(message) {
  clearTimeout(toastTimer);
  selectors.toast.textContent = message;
  selectors.toast.hidden = false;
  toastTimer = setTimeout(() => { selectors.toast.hidden = true; }, 2800);
}

function setMenu(open) {
  menuOpen = open;
  selectors.sidebar.classList.toggle('open', open);
  selectors.overlay.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  document.querySelector('#open-menu')?.setAttribute('aria-expanded', String(open));
  if (open) document.querySelector('#close-menu')?.focus();
}

function lessonsByUnit(subject) {
  const groups = new Map();
  for (const lesson of subject.lessons) {
    const unit = lesson.unit ?? '';
    if (!groups.has(unit)) groups.set(unit, []);
    groups.get(unit).push(lesson);
  }
  return groups;
}

function renderSidebar() {
  const active = name => route.page === name ? ' active' : '';
  const current = name => route.page === name ? ' aria-current="page"' : '';
  selectors.sidebar.innerHTML = `
    <div class="brand-row">
      <a class="brand" href="#/" aria-label="H2O Estudio, inicio"><img src="/mark.svg" alt="" width="42" height="42"><span><strong>H2O<span class="gold">.</span> ESTUDIO</strong><small>LABORATORIO STARK</small></span></a>
      <button class="stark-control mobile-only" id="close-menu" type="button" aria-label="Cerrar menú">${icon('cross')}</button>
    </div>
    <nav class="navigation">

      <a class="nav-item${active('home')}" href="#/"${current('home')}>${icon('home', 19)}<span>Inicio</span></a>
      ${SUBJECTS.map(subject => `
        <button class="nav-item subject${route.subject === subject.id ? ' subject-active' : ''}" type="button" data-action="toggle-subject" data-subject="${subject.id}" aria-expanded="${expanded.has(subject.id)}" aria-controls="subject-${subject.id}">${icon(subject.icon, 19)}<span>${subject.label}</span>${icon(expanded.has(subject.id) ? 'down' : 'chevron', 15)}</button>
        <div class="nav-lessons" id="subject-${subject.id}" ${expanded.has(subject.id) ? '' : 'hidden'}>
          <a class="nav-lesson section-link" href="#/${subject.id}">${subject.id === MATH_SUBJECT.id ? 'Elegir tablas para practicar' : 'Ver asignatura'}</a>
          ${[...lessonsByUnit(subject)].map(([unit, lessons]) => {
            const unitId = unit.toLowerCase();
            return `${unit ? `<button type="button" class="nav-lesson lesson-toggle nav-unit" data-action="toggle-unit" data-value="${unit}" aria-expanded="${expandedUnits.has(unit)}" aria-controls="unit-${unitId}">
              <span lang="en">${unit}</span>${icon(expandedUnits.has(unit) ? 'down' : 'chevron', 15)}
            </button><div class="nav-unit-lessons" id="unit-${unitId}" ${expandedUnits.has(unit) ? '' : 'hidden'}>` : ''}
            ${lessons.map(lesson => `<div class="nav-lesson-group">
            <button type="button" class="nav-lesson lesson-toggle" data-action="toggle-lesson" data-value="${lesson.id}" aria-expanded="${expandedLessons.has(lesson.id)}" aria-controls="exercises-${lesson.id}">
              <span>${lesson.label}</span>${icon(expandedLessons.has(lesson.id) ? 'down' : 'chevron', 15)}
            </button>
            <div class="nav-exercises" id="exercises-${lesson.id}" ${expandedLessons.has(lesson.id) ? '' : 'hidden'}>
              <a class="nav-lesson section-link" href="${topicPath(lesson)}">Ver lección</a>
              ${lesson.modes.map(mode => {
                const exerciseId = sidebarExerciseId(lesson.table, mode);
                const currentExercise = isCurrentExercise(lesson.table, mode);
                return `<div class="nav-exercise">
                  <button class="nav-lesson lesson-toggle${currentExercise ? ' active' : ''}" type="button" data-action="toggle-exercise" data-value="${exerciseId}" aria-expanded="${expandedExercises.has(exerciseId)}" aria-controls="exercise-${exerciseId}">
                    <span>${activityFor(mode).label}</span>${icon(expandedExercises.has(exerciseId) ? 'down' : 'chevron', 14)}
                  </button>
                  <div class="nav-exercise-actions" id="exercise-${exerciseId}" ${expandedExercises.has(exerciseId) ? '' : 'hidden'}>
                    <a class="nav-lesson" href="${exercisePath(lesson.table ?? null, mode)}" data-exercise-link ${currentExercise ? 'aria-current="page"' : ''}>Practicar</a>
                    ${renderSettingsButton({ mode, table: lesson.table, label: `Ajustes de ${activityFor(mode).label}`, text: 'Ajustes' }, icon)}
                  </div></div>`;
              }).join('')}
            </div></div>`).join('')}${unit ? '</div>' : ''}`;
          }).join('')}
        </div>`).join('')}

      <a class="nav-item${['exams', 'exam'].includes(route.page) || route.exam ? ' active' : ''}" href="#/examenes"${current('exams')}>${icon('trophy', 19)}<span>Exámenes</span></a>
      <a class="nav-item${active('stats')}" href="#/progreso"${current('stats')}>${icon('chart', 19)}<span>Mi progreso</span></a>
    </nav>
    <div class="sidebar-bottom">
      <button class="profile-button" data-action="profile" type="button">
        <span class="avatar">H</span><span class="profile-details"><strong>Hugo</strong><small>Perfil de estudio</small></span>${icon('sliders', 16)}
      </button>
    </div>`;
}

function renderTopbar() {
  const segments = {
    home: ['Panel de control'],
    math: ['Matemáticas'],
    lesson: ['Matemáticas', `Tabla del ${route.table}`],
    english: ['Inglés', ENGLISH_LESSON.label],
    subject: [subjectFor(route.subject)?.label],
    topic: [subjectFor(route.subject)?.label, route.lesson?.label],
    exams: ['Exámenes'],
    exam: ['Exámenes', route.exam?.title],
    exercise: route.exam ? ['Exámenes', route.exam.title] : route.lesson ? [subjectFor(route.subject).label, route.lesson.label] : route.subject === 'ingles' ? ['Inglés'] : route.mode === 'mixed' ? ['Matemáticas'] : ['Matemáticas', `Tabla del ${route.table}`],
    stats: ['Mi progreso']
  }[route.page];
  if (route.page === 'exercise') segments.push(activityFor(route.mode).label);
  const breadcrumbs = segments.map((label, index) => {
    if (index === segments.length - 1) return `<span aria-current="page">${label}</span>`;
    const path = route.exam ? (index === 0 ? '#/examenes' : examPath(route.exam))
      : index === 0 ? `#/${route.subject}` : topicPath(route.lesson);
    return `<a href="${path}">${label}</a>${icon('chevron', 13)}`;
  }).join('');
  const mode = route.page === 'exercise' ? route.mode : undefined;
  selectors.topbar.innerHTML = renderStarkHeader({ mode, menuOpen, syncState, syncLabel: statusText(true), breadcrumbs }, icon);
}

function statCard(symbol, label, value, style = '') {
  return `<div class="stat-card ${style}"><span class="stat-icon">${icon(symbol, 20)}</span><div><span class="stat-label">${label}</span><strong>${value}</strong></div></div>`;
}

function tableGrid() {
  const countByTable = new Map(TABLES.map(table => [table, summarize(attempts.filter(attempt => attempt.table === table))]));
  return `<div class="table-grid">${TABLES.map(table => {
    const { total, accuracy } = countByTable.get(table);
    return lessonLink(table, `<span class="table-number"><small>×</small>${table}</span><span class="table-label">Tabla del ${table}</span><span class="table-line"><span style="width:${accuracy ?? 0}%"></span></span>`, `table-tile${total ? ' attempted' : ''}`);
  }).join('')}</div>`;
}

function renderHome() {
  const totals = summarize(attempts);
  const resumed = Object.values(rounds).filter(round => round.status !== 'complete').sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0))[0];
  return `
    <section class="hero">
      <div class="hero-art" aria-hidden="true"></div>
      <div class="hero-content">
        <p class="eyebrow"><span class="signal-line"></span> LABORATORIO STARK</p>
        <h1>¡HOLA, <span>HUGO!</span></h1>
        <p>Elige tu próxima misión en el laboratorio.</p>
        <a class="button primary" href="${resumed ? exercisePath(resumed.table, resumed.mode) : '#/ciencias'}"${resumed ? ' data-exercise-link' : ''}>${icon(resumed ? 'play' : 'bolt', 19)} ${resumed ? 'Continuar misión' : 'Empezar misión'}</a>
      </div>
      <div class="hero-corners" aria-hidden="true"></div>
    </section>
    <section class="stat-grid" aria-label="Resumen de progreso">
      ${statCard('target', 'Precisión', totals.accuracy === null ? '—' : `${totals.accuracy}%`)}
      ${statCard('check', 'Aciertos', totals.correct, 'accent-green')}
      ${statCard('clock', 'Tiempo medio', seconds(totals.average))}
      ${statCard('flame', 'Racha de estudio', `${streak(attempts)} d`, 'accent-red')}
    </section>
    <section class="subject-deck" aria-label="Asignaturas">
      ${SUBJECTS.map(subject => `<a class="subject-tile subject-${subject.id}" href="#/${subject.id}">${icon(subject.icon, 20)}<div><strong>${subject.label}</strong><span>${subject.lessons.length} ${subject.id === MATH_SUBJECT.id ? 'tablas' : subject.lessons.length === 1 ? 'lección' : 'lecciones'}</span></div></a>`).join('')}
    </section>
    ${renderCareer()}
    ${EXAMS.length ? renderExamCard(EXAMS.find(exam => exam.date >= dateKey(new Date())) ?? EXAMS.at(-1), attempts, rounds, icon) : ''}
    <section class="section-block home-history">
      <div class="section-heading"><div class="section-title"><span class="section-icon">${icon('chart', 20)}</span><h2>ACTIVIDAD RECIENTE</h2></div><a class="text-link" href="#/progreso">Ver mi progreso</a></div>
      ${attempts.length ? renderHistory(recent().slice(0, 4)) : emptyState('clock', 'Todavía no hay actividad', 'Tu primera ronda aparecerá aquí.')}
    </section>`;
}

function renderMath() {
  const config = configFor(null, 'mixed');
  const round = rounds[exerciseKey(null, 'mixed')];
  const active = round && round.status !== 'complete';
  return `<section class="page-intro lesson-intro math-art"><p class="eyebrow">TALLER DE ROBÓTICA</p><h1>TABLAS DE <span>MULTIPLICAR</span></h1></section>
  <section class="section-block mixed-card" aria-labelledby="mixed-title">
    <div class="section-heading">
      <div class="section-title"><span class="section-icon">${icon('grid')}</span><h2 id="mixed-title">PRÁCTICA COMBINADA</h2></div>
      ${renderSettingsButton({ mode: 'mixed', label: 'Ajustes de Práctica combinada' }, icon)}
    </div>
    <p class="mixed-caption">Elige las tablas para la ronda. ${config.timer ? `${config.timeoutSeconds ?? DEFAULT_MATH_SECONDS} s por pregunta.` : 'Sin límite de tiempo.'}</p>
    <form id="mixed-form">
      <fieldset class="mixed-tables">
        <legend class="sr-only">Tablas para practicar</legend>
        ${TABLES.map(table => `<label class="table-choice">
          <input type="checkbox" name="tables" value="${table}" aria-label="Tabla del ${table}" ${config.tables.includes(table) ? 'checked' : ''}>
          <span aria-hidden="true"><small>×</small>${table}</span>
        </label>`).join('')}
      </fieldset>
      <div class="mixed-tools">
        <button class="button secondary compact" type="button" data-action="mixed-all">Todas</button>
        <button class="button secondary compact" type="button" data-action="mixed-clear">Limpiar</button>
        <span class="mixed-count" aria-live="polite">${mixedCount(config)}</span>
      </div>
      <div class="mixed-actions">
        <button class="button primary" type="submit" ${config.tables.length ? '' : 'disabled'}>${icon('play', 16)} ${active ? 'Empezar ronda nueva' : 'Empezar ronda'}</button>
        ${active ? `<a class="button secondary" href="${mixedPath}" data-exercise-link>Continuar ronda</a>` : ''}
      </div>
    </form>
  </section>
  <section class="section-block" aria-labelledby="math-lessons"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('book')}</span><h2 id="math-lessons">PRACTICAR UNA TABLA</h2></div></div>${tableGrid()}</section>`;
}

function renderActivityCards(table, activities) {
  return `<div class="exercise-grid">${activities.map(([mode, info]) => {
    const config = configFor(table, mode);
    const round = rounds[exerciseKey(table, mode)];
    const inProgress = round && round.status !== 'complete';
    const english = isEnglishMode(mode);
    const review = english && !inProgress ? englishReview(attempts, mode) : null;
    const completeRounds = new Map();
    for (const entry of attempts) {
      if (english && entry.mode === mode) {
        const round = completeRounds.get(entry.round) ?? { count: 0, target: entry.roundSize ?? 4 };
        round.count++;
        completeRounds.set(entry.round, round);
      }
    }
    const completed = [...completeRounds.values()].some(round => round.count >= round.target);
    const questions = inProgress ? `${round.attempts.length}/${round.questions.length} respondidas` : `${config.count} preguntas`;
    return `<article class="exercise-card" data-activity="${mode}">
      <div class="exercise-card-top"><span class="section-icon">${icon(info.icon, 24)}</span>${renderSettingsButton({ mode, table: route.table, label: `Ajustes de ${info.label}` }, icon)}</div>
      ${info.skill ? `<p class="exercise-skill">${info.skill}</p>` : ''}
      <h3>${info.label}</h3><p>${info.description}</p>
      ${english ? `<span class="activity-progress">${completed ? 'Ronda completada' : 'Primera ronda pendiente'}</span>` : ''}
      <div class="exercise-card-bottom"><span class="sub-label">${questions}</span><a class="button primary compact" href="${exercisePath(table, mode)}" data-exercise-link>${icon('play', 16)} ${inProgress ? 'Continuar' : 'Practicar'}</a></div>
      ${review?.due.length ? `<button class="button secondary compact spaced-review" type="button" data-action="spaced-review" data-mode="${mode}">${icon('refresh', 16)} Repasar ahora · ${review.due.length}</button>`
        : review?.next ? `<p class="review-date">Próximo repaso el ${labels.format(review.next)}</p>` : ''}
    </article>`;
  }).join('')}</div>`;
}

const mathMissions = [
  ['Tony Stark', ['un sensor', 'sensores'], ['bandeja', 'bandejas']],
  ['Shuri', ['una batería', 'baterías'], ['caja', 'cajas']],
  ['JARVIS', ['un tornillo', 'tornillos'], ['bandeja', 'bandejas']],
  ['Pepper', ['una lente', 'lentes'], ['caja', 'cajas']],
  ['Peter Parker', ['un chip', 'chips'], ['caja', 'cajas']],
  ['Rhodey', ['una rueda', 'ruedas'], ['bandeja', 'bandejas']],
  ['Hulk', ['una arandela', 'arandelas'], ['caja', 'cajas']],
  ['Kamala', ['un cable', 'cables'], ['bandeja', 'bandejas']]
];
const mathMission = (table, factor, index) => mathMissions[(table + factor + index) % mathMissions.length];

function renderLevels(progress, english = false) {
  const finished = progress.stages.every(stage => stage.passed);
  return `<section class="level-strip" aria-label="Niveles de la lección">
    <ol>${progress.stages.map(stage => `<li data-current="${stage.level === progress.level}" ${stage.level === progress.level ? 'aria-current="step"' : ''}>
      ${icon(stage.passed ? 'check' : 'target', 15)} ${stage.label}</li>`).join('')}</ol>
    <p>${finished ? 'Has completado todos los hitos de esta lección.' : `Hito: ${Math.min(progress.distinct, progress.target)}/${progress.target} ${english ? 'preguntas distintas acertadas' : 'factores distintos acertados'} · ${Math.min(progress.rounds, 2)}/2 rondas completas con aciertos`}</p>
  </section>`;
}

function renderLevelOverview(subject, table) {
  const lessons = SUBJECTS.filter(info => subject === 'all' || info.id === subject).flatMap(info => info.lessons)
    .filter(lesson => table === 'all' || lessonFilterValue(lesson) === table);
  if (!lessons.length) return '';
  return `<section class="section-block level-overview"><h2>Niveles por lección</h2><ul>${lessons.map(lesson => {
    const progress = lessonProgress(attempts, lesson.table ?? lesson.id);
    return `<li><a href="${topicPath(lesson)}">${lesson.label}<strong data-level="${progress.level}">${progress.label}${progress.stages.every(stage => stage.passed) ? ' ✓' : ''}</strong></a></li>`;
  }).join('')}</ul></section>`;
}

function renderCareer() {
  const { level, points, floor, next } = career(attempts);
  return `<section class="career-card" aria-label="Nivel global">
    <strong>${icon('trophy', 20)} Nivel global ${level}</strong>
    <span>${points.toLocaleString('es-ES')} puntos · Faltan ${(next - points).toLocaleString('es-ES')} para subir</span>
    <progress value="${points - floor}" max="${next - floor}" aria-label="Progreso hasta el nivel ${level + 1}"></progress>
  </section>`;
}

function renderExams() {
  return `<section class="page-intro lesson-intro stats-art"><h1>Exámenes</h1><p>Prepara cada examen con misiones cortas y un simulacro.</p></section>
  ${EXAMS.map(exam => renderExamCard(exam, attempts, rounds, icon)).join('')}`;
}

function renderSubject() {
  const subject = subjectFor(route.subject);
  return `<section class="page-intro lesson-intro subject-tile subject-${subject.id}"><h1>${subject.label}</h1></section>
  ${[...lessonsByUnit(subject)].map(([unit, lessons]) => `<section class="section-block"${unit ? ` aria-label="${unit}"` : ''}>
    ${unit ? `<h2 class="unit-heading" lang="en">${unit}</h2>` : ''}
    <div class="topic-grid">${lessons.map(lesson => {
      const progress = lessonProgress(attempts, lesson.id);
      return `<a class="topic-card subject-tile subject-${subject.id}${unit ? ` unit-${unit.toLowerCase()}` : ''}" href="${topicPath(lesson)}">
        <strong>${lesson.label}</strong><span>${progress.label} · ${lesson.modes.length} ejercicios</span>
        ${lesson.scene ? `<p>${lesson.scene}</p>` : ''}
      </a>`;
    }).join('')}</div>
  </section>`).join('')}`;
}

function renderTopic() {
  const lesson = route.lesson;
  const exams = EXAMS.filter(exam => exam.lesson === lesson.id);
  return `<section class="page-intro lesson-intro subject-tile subject-${lesson.subject}${lesson.unit ? ` unit-${lesson.unit.toLowerCase()}` : ''}">
      <p class="eyebrow">${lesson.unit ?? subjectFor(lesson.subject).label}</p><h1>${lesson.label}</h1><p>${lesson.scene}</p>
    </section>
    <section class="lesson-guide section-block"><h2>Aprende con JARVIS</h2><p>${lesson.guide[0]}</p><h3>Ejemplo</h3><p${lesson.subject === 'ingles' ? ' lang="en"' : ''}>${lesson.guide[1]}</p>
    ${lesson.reading ? `<h3>${lesson.reading.title}</h3><div lang="en">${lesson.reading.text.map(line => `<p>${line}</p>`).join('')}</div>
      <button type="button" class="button secondary compact unit-play" data-action="english-audio" data-value="${lesson.reading.audio}">${icon('volume', 18)} Escuchar</button>` : ''}
    <h3>Tu misión</h3><p>${lesson.mission}</p></section>
    ${exams.map(exam => renderExamCard(exam, attempts, rounds, icon)).join('')}
    ${renderLevels(lessonProgress(attempts, lesson.id), true)}
    ${lesson.unit ? '<p class="unit-guidance">Empieza con el ejemplo, prueba dos ejercicios diferentes y termina diciendo una frase en inglés.</p>' : ''}
    <section class="section-block"><div class="section-heading"><h2>Ejercicios</h2><a class="text-link" href="#/progreso?asignatura=${lesson.subject}&leccion=${lesson.id}">Ver progreso</a></div>
    ${renderActivityCards(null, lesson.modes.map(mode => [mode, activityFor(mode)]))}</section>`;
}

function renderEnglishLesson() {
  const progress = lessonProgress(attempts, ENGLISH_LESSON.id);
  return `${renderEnglishIntro()}
    ${renderLevels(progress, true)}
    <section class="lesson-guide section-block"><h2>Tu misión</h2><p>Escucha el informe, practica cómo preguntar y responde por radio. Al final, di en voz alta un mensaje para JARVIS en el que cuentes quién eres y cómo estás.</p></section>
    <section class="section-block">
      <div class="section-heading"><div class="section-title"><span class="section-icon">${icon('target')}</span><h2>ACTIVIDADES</h2></div><a class="text-link" href="${englishHistory}">Ver progreso</a></div>
      ${renderActivityCards(null, Object.entries(ENGLISH_ACTIVITIES))}
    </section>`;
}

function renderLesson() {
  const { table } = route;
  const totals = summarize(attempts.filter(attempt => attempt.table === table));
  return `
    <section class="page-intro lesson-intro math-art">
      <div><p class="eyebrow">LECCIÓN · MATEMÁTICAS</p><h1>TABLA DEL <span>${table}</span></h1><p>Ayuda a los robots de Stark a organizar las piezas del taller.</p></div>
      <div class="lesson-watermark" aria-hidden="true">×${table}</div>
    </section>
    ${renderLevels(lessonProgress(attempts, table))}
    <section class="section-block">
      <div class="section-heading"><div class="section-title"><span class="section-icon">${icon('target')}</span><h2>EJERCICIOS</h2></div></div>
      ${renderActivityCards(table, Object.entries(EXERCISES).filter(([mode]) => mode !== 'mixed'))}
    </section>
    <section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('book')}</span><h2>TABLA DE REFERENCIA</h2></div></div>
      <div class="reference-grid">${TABLES.map(factor => `<div><span>${table} × ${factor}</span><strong>${table * factor}</strong></div>`).join('')}</div>
    </section>
    <section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('chart')}</span><h2>PROGRESO DE ESTA TABLA</h2></div><a class="text-link" href="#/progreso?tabla=${table}">Ver historial</a></div>
      <div class="stat-grid mini">${statCard('check', 'Aciertos', totals.correct, 'accent-green')}${statCard('cross', 'Errores', totals.wrong, 'accent-red')}${statCard('target', 'Precisión', totals.accuracy === null ? '—' : `${totals.accuracy}%`)}${statCard('clock', 'Tiempo medio', seconds(totals.average))}</div>
    </section>`;
}

function emptyState(symbol, title, description) {
  return `<div class="empty-state"><span class="section-icon">${icon(symbol, 22)}</span><div><strong>${title}</strong><p>${description}</p></div></div>`;
}

function renderHistory(entries) {
  return `<div class="history-list">${entries.map(entry => {
    const english = entry.subject === 'ingles';
    const item = entry.item ? textItem(entry.mode, entry.item) : null;
    const [left, right] = entry.flipped ? [entry.factor, entry.table] : [entry.table, entry.factor];
    const solution = item ? item.solution : `${left} × ${right} = ${entry.table * entry.factor}`;
    const lesson = LESSONS[entry.lesson]?.label ?? (english ? ENGLISH_LESSON.label : `Tabla del ${entry.table}`);
    const answer = item ? describeEnglishAnswer(item, entry.answer) : entry.answer;
    return `<article class="history-row${english ? ' language-history' : ''}">
      <span class="result-icon ${entry.correct ? 'correct' : 'wrong'}" aria-label="${entry.correct ? 'Acierto' : 'Error'}">${icon(entry.correct ? 'check' : 'cross', 17)}</span>
      <div class="history-equation"><strong${english ? ' lang="en"' : ''}>${solution}</strong><small>${lesson} · ${LEVELS[(entry.level ?? 1) - 1]} · ${activityFor(entry.mode).label}</small></div>
      <span class="history-answer ${entry.correct ? 'correct' : 'wrong'}">${entry.correct ? 'Acierto' : entry.answer === null ? 'Tiempo agotado' : `Respuesta: ${answer}`}</span>
      <span class="history-time">${icon('clock', 15)} ${seconds(entry.ms)} · +${earnedPoints(entry)} pts</span>
      <time datetime="${new Date(entry.at).toISOString()}">${fullDate.format(entry.at)}</time>
    </article>`;
  }).join('')}</div>`;
}

let chartOffset = 0;

function chartWindow(entries) {
  const monthly = filters.period === 'month';
  const size = monthly ? 6 : 7;
  const now = new Date();
  const buckets = new Map();
  entries.forEach(entry => {
    const key = dateKey(new Date(entry.at), filters.period);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(entry);
  });
  const series = Array.from({ length: size }, (_, index) => {
    const distance = chartOffset * size + size - 1 - index;
    const date = monthly ? new Date(now.getFullYear(), now.getMonth() - distance, 1) : new Date(now.getFullYear(), now.getMonth(), now.getDate() - distance);
    return { date, ...summarize(buckets.get(dateKey(date, filters.period)) ?? []) };
  });
  const metrics = {
    results: ['Aciertos y errores', 'total'], accuracy: ['Precisión', 'accuracy'],
    time: ['Tiempo medio', 'average'], median: ['Mediana de respuesta', 'median'],
    fastest: ['Acierto más rápido', 'fastest'], points: ['Puntos', 'points']
  };
  const [metricLabel, metricKey] = metrics[filters.metric] ?? metrics.results;
  const scale = metricKey === 'accuracy' ? 100 : Math.max(1, ...series.map(point => point[metricKey] ?? 0));
  const formatter = monthly ? shortMonths : labels;
  const earliest = [...buckets.keys()].sort()[0];
  const older = earliest && earliest < dateKey(series[0].date, filters.period);
  const lastActive = series.findLastIndex(point => point.total);
  const active = lastActive === -1 ? series.length - 1 : lastActive;
  const describe = point => point.total
    ? `${point.correct} aciertos · ${point.wrong} errores · ${point.accuracy}% · ${seconds(point.average)} de media · ${seconds(point.median)} de mediana · ${seconds(point.fastest)} mejor acierto · +${point.points} pts`
    : 'Sin respuestas';
  return `<div class="chart-toolbar">
      <div class="segments" aria-label="Agrupación">${[['day','Días'], ['month','Meses']].map(([value,label]) => `<button type="button" class="${filters.period === value ? 'chosen' : ''}" aria-pressed="${filters.period === value}" data-action="period" data-value="${value}">${label}</button>`).join('')}</div>
      <label class="sr-only" for="metric">Métrica</label><select id="metric" data-filter="metric">
        ${Object.entries(metrics).map(([value, [label]]) => `<option value="${value}" ${filters.metric === value ? 'selected' : ''}>${label}</option>`).join('')}
      </select>
    </div>
    <div class="chart" role="group" aria-label="Gráfica de ${monthly ? 'meses' : 'días'}">${series.map((point, index) => {
      const label = formatter.format(point.date);
      const note = describe(point);
      const bars = filters.metric === 'results'
        ? `<span class="bar good" style="--height:${point.correct * 100 / scale}%"></span><span class="bar bad" style="--height:${point.wrong * 100 / scale}%"></span>`
        : `<span class="bar gold-bar" style="--height:${(point[metricKey] ?? 0) * 100 / scale}%"></span>`;
      return `<button class="chart-column" type="button" aria-pressed="${index === active}" aria-label="${label}, ${note}" data-action="chart-point" data-label="${label}" data-note="${note}"><span class="bar-space">${bars}</span><span class="chart-day">${label}</span></button>`;
    }).join('')}</div>
    <p class="chart-detail" id="chart-detail" aria-live="polite"><strong>${formatter.format(series[active].date)}</strong><span>${describe(series[active])}</span></p>
    <div class="chart-footer"><div class="legend">${filters.metric === 'results' ? '<span class="legend-good">Aciertos</span><span class="legend-bad">Errores</span>' : `<span class="legend-gold">${metricLabel}</span>`}</div>
    <div class="chart-nav"><button class="icon-btn previous-icon" type="button" data-action="chart-older" aria-label="Período anterior" ${older ? '' : 'disabled'}>${icon('chevron', 17)}</button><button class="icon-btn" type="button" data-action="chart-newer" aria-label="Período siguiente" ${chartOffset ? '' : 'disabled'}>${icon('chevron', 17)}</button></div></div>`;
}

function renderStats() {
  const entries = recent().filter(entry =>
    (filters.subject === 'all' || (entry.subject ?? 'matematicas') === filters.subject) &&
    (filters.table === 'all' || (entry.lesson ?? String(entry.table)) === filters.table) &&
    (filters.mode === 'all' || entry.mode === filters.mode) &&
    (filters.level === 'all' || String(entry.level ?? 1) === filters.level));
  const totals = summarize(entries);
  const perPage = 12;
  const lastPage = Math.max(0, Math.ceil(entries.length / perPage) - 1);
  filters.historyPage = Math.min(filters.historyPage, lastPage);
  const availableLessons = SUBJECTS.filter(info => filters.subject === 'all' || info.id === filters.subject).flatMap(info => info.lessons);
  const topicOptions = availableLessons.filter(lesson => filters.table === 'all' || filters.table === lessonFilterValue(lesson));
  const activityModes = new Set(topicOptions.flatMap(lesson => lesson.modes));
  if (topicOptions.some(lesson => lesson.subject === MATH_SUBJECT.id)) activityModes.add('mixed');
  for (const exam of EXAMS) {
    if (topicOptions.some(lesson => lesson.id === exam.lesson)) exam.stages.forEach(stage => activityModes.add(stage.mode));
  }
  const activityOptions = [...activityModes].map(mode => [mode, activityFor(mode)]);
  const drills = new Map();
  for (const entry of entries.filter(entry => !entry.correct)) {
    const item = entry.item ? textItem(entry.mode, entry.item) : null;
    const label = item?.solution ?? `${entry.table} × ${entry.factor}`;
    const path = exercisePath(entry.table, entry.mode);
    const key = `${path}:${entry.item ?? entry.factor}`;
    const result = drills.get(key) ?? { label, path, misses: 0 };
    result.misses++;
    drills.set(key, result);
  }
  const missed = [...drills.values()].sort((a, b) => b.misses - a.misses).slice(0, 5);
  return `<section class="page-intro lesson-intro stats-art"><p class="eyebrow">REGISTRO DE JARVIS</p><h1>MI <span>PROGRESO</span></h1><p>Consulta tus resultados por asignatura, lección o ejercicio.</p></section>
  <div class="filters">
  <label>Asignatura<select data-filter="subject"><option value="all">Todas</option>${SUBJECTS.map(subject => `<option value="${subject.id}" ${filters.subject === subject.id ? 'selected' : ''}>${subject.label}</option>`).join('')}</select></label>
  <label>Lección<select data-filter="table"><option value="all">Todas las lecciones</option>${availableLessons.map(lesson => `<option value="${lessonFilterValue(lesson)}" ${filters.table === lessonFilterValue(lesson) ? 'selected' : ''}>${lesson.label}</option>`).join('')}</select></label>
  <label>Ejercicio<select data-filter="mode"><option value="all">Todos los ejercicios</option>${activityOptions.map(([value, info]) => `<option value="${value}" ${filters.mode === value ? 'selected' : ''}>${info.label}</option>`).join('')}</select></label>
  <label>Nivel<select data-filter="level"><option value="all">Todos los niveles</option>${LEVELS.map((label, index) => `<option value="${index + 1}" ${filters.level === String(index + 1) ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
  <section class="stat-grid" aria-label="Resumen del historial">
    ${statCard('target', 'Precisión', totals.accuracy === null ? '—' : `${totals.accuracy}%`)}
    ${statCard('check', 'Aciertos', totals.correct, 'accent-green')}
    ${statCard('cross', 'Errores', totals.wrong, 'accent-red')}
    ${statCard('clock', 'Tiempo medio', seconds(totals.average))}
    ${statCard('clock', 'Mediana', seconds(totals.median))}
    ${statCard('bolt', 'Acierto más rápido', seconds(totals.fastest))}
    ${statCard('clock', 'Tiempo activo', totals.total ? seconds(totals.totalTime) : '—')}
    ${statCard('flame', 'Días de práctica', totals.days)}
    ${statCard('target', 'Respuestas', totals.total)}
    ${statCard('check', 'Rondas con respuestas', totals.rounds)}
    ${statCard('trophy', 'Puntos del filtro', career(entries).points)}
    ${statCard('flame', 'Racha del filtro', `${streak(entries)} d`)}
  </section>
  ${renderCareer()}
  ${renderLevelOverview(filters.subject, filters.table)}
  <section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('chart')}</span><h2>EVOLUCIÓN</h2></div><span class="sub-label">${totals.rounds} ${totals.rounds === 1 ? 'ronda' : 'rondas'}</span></div><div class="chart-card">${chartWindow(entries)}</div></section>
  ${missed.length ? `<section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('target')}</span><h2>PARA REPASAR</h2></div></div><div class="drill-grid">${missed.map(({ label, path, misses }) => `<a class="drill-tile" href="${path}"><strong>${label}</strong><span>${misses} ${misses === 1 ? 'error' : 'errores'}</span></a>`).join('')}</div></section>` : ''}
  <section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('clock')}</span><h2>HISTORIAL</h2></div><span class="sub-label">${totals.total} ${totals.total === 1 ? 'respuesta' : 'respuestas'}</span></div>
  ${entries.length ? renderHistory(entries.slice(filters.historyPage * perPage, (filters.historyPage + 1) * perPage)) : emptyState('book', 'Sin resultados', 'Tus respuestas aparecerán aquí.')}
  ${lastPage ? `<div class="pagination"><button class="button secondary compact" data-action="history-back" type="button" ${filters.historyPage === 0 ? 'disabled' : ''}>Anteriores</button><span>${filters.historyPage + 1} de ${lastPage + 1}</span><button class="button secondary compact" data-action="history-next" type="button" ${filters.historyPage === lastPage ? 'disabled' : ''}>Siguientes</button></div>` : ''}</section>`;
}

function saveRound(round) {
  const key = exerciseKey(round.table, round.mode);
  round.updated = timestamp();
  rounds[key] = round;
  pending.rounds[key] = structuredClone(round);
  updateSync('pending');
  scheduleSync();
}

function activeTime(round) {
  const max = (isTextMode(round.mode) ? null : mathTimeLimit(round.settings)) ?? 3600000;
  return Math.min(max, round.elapsed + (pauseSince === null ? 0 : Math.max(0, performance.now() - pauseSince)));
}

function paintMathCountdown(round) {
  const timer = document.querySelector('#math-countdown');
  if (!timer || timer.hidden) return;
  const remaining = mathTimeLimit(round.settings) - activeTime(round);
  const tenths = Math.ceil(remaining / 100);
  if (timer.dataset.tenths === String(tenths)) return;
  const beat = String(Math.ceil(remaining / 1000));
  const animateBeat = timer.dataset.beat !== beat && Number(beat) > 0 &&
    round.status === 'question' && pauseSince !== null && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  timer.dataset.tenths = tenths;
  timer.dataset.beat = beat;
  timer.dataset.urgent = String(tenths <= 20);
  timer.querySelector('.countdown-seconds').textContent = Math.floor(tenths / 10);
  timer.querySelector('.countdown-decimal').textContent = ',' + tenths % 10;
  if (animateBeat) {
    timer.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.35 }, { transform: 'scale(1)' }],
      { duration: 300, easing: 'ease-out' });
  }
}

function focusMathAnswer() {
  const input = document.querySelector('#answer[aria-disabled="false"]');
  if (!input || menuOpen || selectors.dialog.open || document.hidden) return false;
  input.focus({ preventScroll: true });
  return true;
}

function pauseRound() {
  clearTimeout(deadlineTimer);
  clearInterval(countdownTicker);
  const round = currentRound();
  if (round?.status === 'question' && pauseSince !== null) {
    round.elapsed = activeTime(round);
    saveRound(round);
  }
  pauseSince = null;
}

function checkMathDeadline(round) {
  if (currentRound() !== round || round.status !== 'question' || pauseSince === null) return;
  const remaining = mathTimeLimit(round.settings) - activeTime(round);
  if (remaining > 0) {
    deadlineTimer = setTimeout(() => checkMathDeadline(round), remaining);
  } else {
    gradeMathAnswer(round, round.draft);
  }
}

function resumeRound() {
  const round = currentRound();
  if (round?.status !== 'question' || document.hidden || selectors.dialog.open || menuOpen || pauseSince !== null) return;
  pauseSince = performance.now();
  const limit = isTextMode(round.mode) ? null : mathTimeLimit(round.settings);
  if (limit !== null) {
    deadlineTimer = setTimeout(() => checkMathDeadline(round), limit - activeTime(round));
    countdownTicker = setInterval(() => paintMathCountdown(round), 50);
  }
}

function ensureRound() {
  const key = exerciseKey(route.table, route.mode);
  if (!rounds[key]) saveRound(createRound(route.table, route.mode, configFor(route.table, route.mode), undefined, attempts));
  const round = rounds[key];
  if (round.status === 'correct' && round.advanceAt && Date.now() >= round.advanceAt) advanceRound(round);
  return currentRound();
}

function renderExercise() {
  const round = currentRound();
  const mode = activityFor(round.mode);
  const exam = route.exam;
  const simulation = exam && mode.kind === 'simulation';
  const totals = summarize(round.attempts);
  const english = isEnglishMode(round.mode);
  const text = isTextMode(round.mode);
  const lesson = LESSONS[round.lesson];
  const mixed = round.mode === 'mixed';
  const roundLabel = exam ? exam.title : lesson ? lesson.label : english ? 'INGLÉS · VERBO TO BE' : mixed && round.tables.length > 1 ? `TABLAS ${tableList.format(round.tables.map(String)).toUpperCase()}` : `TABLA DEL ${mixed ? round.tables[0] : round.table}`;
  const backPath = exam ? examPath(exam) : lesson ? topicPath(lesson) : english ? englishPath : mixed ? mathPath : lessonPath(round.table);
  const backLabel = exam ? 'Volver al recorrido' : mixed ? 'Elegir tablas' : 'Volver a la lección';
  const historyPath = lesson ? `#/progreso?asignatura=${lesson.subject}&leccion=${lesson.id}&ejercicio=${round.mode}` : english ? `${englishHistory}&ejercicio=${round.mode}` : `#/progreso?asignatura=matematicas&ejercicio=${round.mode}${mixed ? '' : `&tabla=${round.table}`}`;
  const header = `<div class="game-heading"><div><p class="eyebrow">${roundLabel}${mixed ? '' : round.review ? ' · Repaso' : ` · ${LEVELS[(round.level ?? 1) - 1]}`}</p><h1>${mode.label}</h1></div></div>`;
  if (round.status === 'complete') {
    const nextLevel = mixed || exam ? 0 : lessonProgress(attempts, round.lesson ?? round.table).level;
    const examStages = exam ? examProgress(exam, attempts, rounds) : [];
    const nextStage = examStages.find(stage => stage.unlocked && !stage.passed);
    const passed = exam && totals.correct >= mode.goal;
    return `<section class="game-layout">${header}<div class="round-complete"><span class="medal">${icon('trophy', 39)}</span><h2>${exam ? passed ? '¡ETAPA SUPERADA!' : '¡RONDA TERMINADA!' : '¡RONDA COMPLETADA!'}</h2>
      <p>${exam ? `${totals.correct}/${mode.count} aciertos · Objetivo ${mode.goal}/${mode.count}` : totals.correct === totals.total ? '¡Pleno de aciertos, Hugo!' : '¡Bien entrenado, Hugo! Sigue practicando a tu ritmo.'}</p>
      <div class="round-summary">${statCard('check','Aciertos',totals.correct,'accent-green')}${statCard('cross','Errores',totals.wrong,'accent-red')}${statCard('clock','Tiempo medio',seconds(totals.average))}</div>
      <p class="level-unlock">+${career(round.attempts).points} puntos · Nivel global ${career(attempts).level}</p>
      ${nextLevel > (round.level ?? 1) && !round.review ? `<p class="level-unlock">¡Has desbloqueado el nivel ${LEVELS[nextLevel - 1]}!</p>` : ''}
      ${round.mode === 'dialogue' ? '<p class="english-wrap-up">Envía un mensaje de voz imaginario a JARVIS. Usa <b lang="en">Hi, I’m …</b> y <b lang="en">I am …</b> para decir tu nombre y cómo estás.</p>' : ''}
      <div class="complete-actions">
        ${!exam && text && totals.wrong ? `<button class="button primary" type="button" data-action="english-review">${icon('target', 18)} Repasar errores</button>` : ''}
        ${passed && nextStage && nextStage.mode !== round.mode ? `<button class="button primary" type="button" data-action="exam-stage" data-mode="${nextStage.mode}">Siguiente etapa</button>` : ''}
        <button class="button ${passed && nextStage || !exam && text && totals.wrong ? 'secondary' : 'primary'}" type="button" data-action="restart">${icon('refresh', 18)} ${exam ? 'Entrenar otra vez' : 'Nueva ronda'}</button><a class="button secondary" href="${backPath}">${backLabel}</a>
      </div>
      <a class="text-link" href="${historyPath}">Ver historial del ejercicio</a>
    </div>${simulation ? renderSimulationAnswers(round, textItem) : ''}</section>`;
  }
  if (text) {
    return `<section class="game-layout english-layout">${header}
      <div id="game-progress" class="game-progress"></div>
      <div id="game-panel" class="game-panel english-panel"></div>
      <a class="text-link return-link" href="${backPath}">${backLabel}</a>
    </section>`;
  }
  return renderMathPractice({ title: mode.label, tables: roundLabel, backPath, backLabel }, icon);
}

function drawQuestion({ focus = false } = {}) {
  const round = currentRound();
  if (!round || round.status === 'complete') return;
  if (isTextMode(round.mode)) {
    const panel = document.querySelector('#game-panel');
    if (!panel) return;
    const isQuestion = round.status === 'question';
    panel.dataset.feedback = isQuestion ? '' : round.status;
    const clock = round.settings.timer ? `<span class="game-timer" role="timer" aria-label="Tiempo transcurrido">${icon('clock', 17)} <strong id="elapsed">${duration(activeTime(round))}</strong></span>` : '';
    document.querySelector('#game-progress').innerHTML = `<div><span>Pregunta <strong>${round.index + 1} de ${round.questions.length}</strong></span>${clock}</div><div class="progress-track"><span style="width:${round.attempts.length * 100 / round.questions.length}%"></span></div>`;
    const item = textItem(round.mode, round.questions[round.index]);
    const transcriptOpen = panel.dataset.item === item.id && panel.querySelector('.english-transcript')?.open;
    panel.innerHTML = renderEnglishQuestion(item, round, icon, LESSONS[round.lesson], studyActivity(round.mode));
    panel.dataset.item = item.id;
    const transcript = panel.querySelector('.english-transcript');
    if (transcriptOpen && transcript) transcript.open = true;
    if (focus) panel.querySelector(isQuestion ? '#english-prompt' : '[data-action="next"]')?.focus({ preventScroll: true });
    return;
  }
  if (!document.querySelector('#math-console')) return;
  const { factor, flipped, table = round.table, level = round.level } = round.questions[round.index];
  const [left, right] = flipped ? [factor, table] : [table, factor];
  const [speaker, noun, group] = mathMission(table, factor, round.index);
  const prompt = level === 3
    ? `${speaker} tiene ${left} ${left === 1 ? group[0] : group[1]} con ${right === 1 ? noun[0] : `${right} ${noun[1]}`} en cada una. ¿Cuántas piezas hay?`
    : '¡Carguemos el reactor!';
  updateMathProgress(round, icon);
  paintMathCountdown(round);
  updateMathCard({ round, prompt, left, right, timedOut: round.elapsed === mathTimeLimit(round.settings) }, icon);
  if (focus) {
    if (round.status === 'wrong' && !menuOpen && !selectors.dialog.open && !document.hidden) {
      document.querySelector('#stark-action').focus({ preventScroll: true });
    } else {
      focusMathAnswer();
    }
  }
  clearTimeout(advanceTimer);
  if (round.status === 'correct') {
    const index = round.index;
    advanceTimer = setTimeout(() => {
      if (currentRound() === round && round.index === index) nextQuestion();
    }, Math.max(0, round.advanceAt - Date.now()));
  }
}

function advanceRound(round) {
  clearTimeout(advanceTimer);
  round.index++;
  round.draft = isTextMode(round.mode) ? null : '';
  round.elapsed = 0;
  delete round.advanceAt;
  round.status = round.index === round.questions.length ? 'complete' : 'question';
  saveRound(round);
}

function nextQuestion(focus = true) {
  const round = currentRound();
  if (!round || !['correct', 'wrong'].includes(round.status)) return;
  englishAudio.pause();
  advanceRound(round);
  if (round.status === 'complete') {
    renderView();
    if (focus) document.querySelector('.complete-actions button')?.focus({ preventScroll: true });
  } else {
    resumeRound();
    drawQuestion({ focus });
  }
}

function updateMathDraft(key) {
  if (!mathPractice() || selectors.dialog.open || menuOpen) return;
  const round = currentRound();
  if (round.status !== 'question') return;
  const limit = mathTimeLimit(round.settings);
  if (limit !== null && activeTime(round) >= limit) {
    gradeMathAnswer(round, round.draft);
    return;
  }
  const draft = key === 'Backspace' ? round.draft.slice(0, -1) : (round.draft + key).slice(0, maxAnswerDigits);
  if (draft === round.draft) return;
  round.draft = draft;
  updateMathEntry(round);
  saveRound(round);
}

function commitMathAnswer() {
  if (!mathPractice() || selectors.dialog.open || menuOpen) return;
  const round = currentRound();
  if (round.status === 'wrong') {
    // Comprobar and Siguiente share a button. A rapid second tap must not dismiss the correction.
    if (Date.now() - round.attempts.at(-1)?.at >= 240) nextQuestion();
  } else if (round.status === 'question') {
    const limit = mathTimeLimit(round.settings);
    if (round.draft !== '' || (limit !== null && activeTime(round) >= limit)) gradeMathAnswer(round, round.draft);
  }
}

function gradeMathAnswer(round, value) {
  const question = round.questions[round.index];
  const { table = round.table, factor, flipped } = question;
  const answer = value === '' ? null : Number(value);
  const correct = answer === table * factor;
  round.draft = value;
  saveAttempt(round, { table, factor, flipped, level: question.level ?? round.level ?? 1, answer, correct });
  drawQuestion({ focus: !correct });
}

function saveAttempt(round, result) {
  clearTimeout(deadlineTimer);
  clearInterval(countdownTicker);
  const elapsed = activeTime(round);
  const ms = isTextMode(round.mode) ? Math.round(elapsed) : Math.floor(elapsed);
  const attempt = {
    id: `${round.id}:${round.index}`, round: round.id, mode: round.mode,
    roundSize: round.questions.length, ms, at: Date.now(), ...result
  };
  pauseSince = null;
  round.elapsed = attempt.ms;
  round.attempts.push(attempt);
  round.status = attempt.correct ? 'correct' : 'wrong';
  if (attempt.correct && !isTextMode(round.mode)) round.advanceAt = Date.now() + 1000;
  saveRound(round);
  record(attempt);
}

function updateEnglishAnswer(action, value) {
  const round = currentRound();
  if (round?.status !== 'question') return;
  const index = Number(value);
  const picked = Array.isArray(round.draft) ? round.draft : [];
  if (action === 'english-choice') round.draft = index;
  if (action === 'english-word') round.draft = [...picked, index];
  if (action === 'english-remove') round.draft = picked.filter(word => word !== index);
  saveRound(round);
  drawQuestion();
  const focus = action === 'english-choice' ? `[data-action="english-choice"][data-value="${index}"]` :
    '[data-action="english-word"]:enabled, [data-action="english-check"]:enabled';
  document.querySelector(focus)?.focus({ preventScroll: true });
}

function submitEnglishAnswer() {
  const round = currentRound();
  if (round?.status !== 'question') return;
  const id = round.questions[round.index];
  const item = textItem(round.mode, id);
  if (!validEnglishAnswer(item, round.draft)) return;
  saveAttempt(round, {
    subject: studyActivity(round.mode)?.subject ?? 'ingles', lesson: round.lesson, item: id, level: item.level,
    answer: round.draft, correct: correctEnglishAnswer(item, round.draft)
  });
  if (studyActivity(round.mode)?.kind === 'simulation') nextQuestion();
  else drawQuestion({ focus: true });
}

function playEnglishAudio(clip) {
  englishAudio.src = `/assets/english/${clip}.mp3`;
  englishAudio.playbackRate = currentRound()?.settings.audioRate ?? 1;
  englishAudio.play().catch(error => {
    if (error.name === 'AbortError') return;
    const transcript = document.querySelector('.english-transcript');
    if (transcript) transcript.open = true;
    showToast('No se pudo reproducir el audio');
  });
}

function renderView() {
  const renderer = { home: renderHome, math: renderMath, lesson: renderLesson, english: renderEnglishLesson, subject: renderSubject, topic: renderTopic, exams: renderExams, exam: () => renderExamPath(route.exam, attempts, rounds, icon), exercise: renderExercise, stats: renderStats }[route.page];
  document.body.classList.toggle('math-training', Boolean(mathPractice()));
  selectors.view.innerHTML = renderer();
  if (route.page === 'exercise') {
    resumeRound();
    drawQuestion({ focus: !isTextMode(currentRound().mode) });
  }
}

function navigate() {
  if (!signedIn) {
    renderSignIn();
    return;
  }
  pauseRound();
  englishAudio.pause();
  clearTimeout(advanceTimer);
  const [pathname, query] = (location.hash.slice(1) || '/').split('?');
  const hash = `#${pathname}`;
  const [, subjectId, lessonId, activityId] = pathname.split('/');
  const subject = subjectFor(subjectId);
  const curriculumLesson = subject?.lessons.find(lesson => lesson.id === lessonId);
  const match = /^\/matematicas\/tabla-(10|[1-9])(?:\/(practice|rapid))?$/.exec(pathname);
  if (subjectId === 'examenes') {
    const exam = EXAMS.find(entry => entry.id === lessonId);
    const stage = exam && examProgress(exam, attempts, rounds).find(entry => entry.id === activityId && entry.unlocked);
    if (!exam) route = { page: 'exams' };
    else if (stage) route = { page: 'exercise', subject: 'ingles', exam, lesson: LESSONS[exam.lesson], table: null, mode: stage.mode };
    else {
      route = { page: 'exam', exam };
      if (activityId) history.replaceState(null, '', examPath(exam));
    }
  } else if (hash === mathPath) {
    route = { page: 'math', subject: MATH_SUBJECT.id };
  } else if (hash === mixedPath) {
    if (!rounds[exerciseKey(null, 'mixed')] && !configFor(null, 'mixed').tables.length) {
      location.replace(mathPath);
      return;
    }
    route = { page: 'exercise', subject: MATH_SUBJECT.id, table: null, mode: 'mixed' };
  } else if (match) {
    route = { page: match[2] ? 'exercise' : 'lesson', subject: MATH_SUBJECT.id, lesson: curriculumLesson, table: Number(match[1]), mode: match[2] ?? 'practice' };
  } else if (subject && !lessonId) {
    route = { page: 'subject', subject: subject.id };
  } else if (curriculumLesson?.modes.includes(activityId)) {
    route = { page: 'exercise', subject: subject.id, lesson: curriculumLesson, table: null, mode: activityId };
  } else if (curriculumLesson && !activityId) {
    route = { page: curriculumLesson.id === ENGLISH_LESSON.id ? 'english' : 'topic', subject: subject.id, lesson: curriculumLesson };
  } else if (pathname === '/progreso') {
    route = { page: 'stats' };
    const params = new URLSearchParams(query);
    const mode = params.get('ejercicio');
    const selectedLesson = params.get('leccion');
    const selectedSubject = params.get('asignatura');
    const selectedTable = params.get('tabla');
    filters.subject = subjectFor(selectedSubject)?.id ?? studyActivity(mode)?.subject ??
      (selectedLesson === ENGLISH_LESSON.id || isEnglishMode(mode) ? 'ingles' : TABLES.includes(Number(selectedTable)) || Object.hasOwn(EXERCISES, mode) ? MATH_SUBJECT.id : 'all');
    const historyLesson = SUBJECTS.flatMap(info => info.lessons).find(lesson => lesson.id === selectedLesson);
    filters.table = historyLesson ? lessonFilterValue(historyLesson) :
      TABLES.includes(Number(selectedTable)) ? selectedTable : studyActivity(mode)?.lesson ?? 'all';
    filters.mode = isTextMode(mode) || Object.hasOwn(EXERCISES, mode) ? mode : 'all';
    filters.level = 'all';
    filters.historyPage = 0;
    chartOffset = 0;
  } else {
    route = { page: 'home' };
  }
  if (route.subject && !expanded.has(route.subject)) {
    expanded.clear();
    expanded.add(route.subject);
  }
  if (route.lesson) expandedLessons.add(route.lesson.id);
  if (route.lesson?.unit) expandedUnits.add(route.lesson.unit);
  if (route.page === 'exercise') {
    expandedExercises.add(sidebarExerciseId(route.table, route.mode));
    ensureRound();
  }
  if (selectors.dialog.open) selectors.dialog.close();
  setMenu(false);
  renderSidebar();
  renderTopbar();
  renderView();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function enterExercise(hash) {
  // Mobile browsers need focus during the tap or keypress that opens the exercise.
  history.pushState(null, '', hash);
  navigate();
}

function openDialog(title, body) {
  pauseRound();
  const dialog = selectors.dialog;
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  dialog.innerHTML = `<div class="dialog-inner"><div class="dialog-heading"><h2 id="dialog-title">${title}</h2><button class="icon-btn" data-action="close-dialog" type="button" aria-label="Cerrar">${icon('cross')}</button></div>${body}</div>`;
  if (dialog.open) dialog.querySelector('.dialog-heading button').focus();
  else dialog.showModal();
}

function chooseSettings() {
  const subject = subjectFor(route.subject);
  const subjects = route.exam || route.page === 'exams' ? [] : subject ? [subject] : SUBJECTS;
  const groups = subjects.map(({ id, label, lessons }) => {
    const visibleLessons = route.lesson ? [route.lesson] : lessons;
    const options = visibleLessons.flatMap(lesson => lesson.modes.map(mode =>
      `<option value="${lesson.table ?? ''}:${mode}">${lesson.label} · ${activityFor(mode).label}</option>`));
    if (id === MATH_SUBJECT.id && !route.lesson) options.unshift('<option value=":mixed">Práctica combinada</option>');
    return `<optgroup label="${label}">${options.join('')}</optgroup>`;
  });
  const exams = route.exam ? [route.exam] : EXAMS;
  if (!subject || route.exam) {
    for (const exam of exams) {
      const options = exam.stages.map(({ mode }) => `<option value=":${mode}">${activityFor(mode).label}</option>`);
      groups.push(`<optgroup label="Examen · ${exam.title}">${options.join('')}</optgroup>`);
    }
  }
  openDialog('Ajustes de ejercicios', `<form id="choose-settings-form">
    <label for="settings-exercise">Ejercicio</label>
    <select id="settings-exercise" name="exercise" autofocus>${groups.join('')}</select>
    <div class="dialog-actions"><button class="button primary" type="submit">Abrir ajustes</button></div>
  </form>`);
}

function showSettings(mode, selectedTable) {
  const mixed = mode === 'mixed';
  const english = isTextMode(mode);
  const table = mixed || english ? null : selectedTable ?? route.table;
  const config = configFor(table, mode);
  const active = rounds[exerciseKey(table, mode)];
  const examActivity = studyActivity(mode)?.exam ? studyActivity(mode) : null;
  const simulation = examActivity?.kind === 'simulation';
  const canRestart = active && active.status !== 'complete' && (english || route.page !== 'math');
  const opts = (list, current) => list.map(number => `<option value="${number}" ${current === number ? 'selected' : ''}>${number}</option>`).join('');
  const label = activityFor(mode).label;
  const context = english ? `${LESSONS[studyActivity(mode)?.lesson]?.label ?? ENGLISH_LESSON.label} · ${label}` : mixed ? label : `Tabla del ${table} · ${label}`;
  openDialog('Ajustes del ejercicio', `<p class="dialog-caption">${context}</p>
    <form id="settings-form" data-mode="${mode}" ${table ? `data-table="${table}"` : ''}>
      <div class="form-grid">
        <label>Número de preguntas<select name="count">${opts(examActivity ? [examActivity.count] : english ? (isCoreEnglishMode(mode) ? [4, 6, 8] : [2, 3]) : [5, 10, 15, 20, 25, 30], config.count)}</select></label>
        ${english ? `<label>Orden de preguntas<select name="order"><option value="random" ${config.order === 'random' ? 'selected' : ''}>Al azar</option><option value="ordered" ${config.order === 'ordered' ? 'selected' : ''}>En orden</option></select></label>` : ''}
        ${isEnglishMode(mode) ? `<label>Velocidad del audio<select name="audioRate">
          ${[[.75, 'Lenta'], [1, 'Normal'], [1.15, 'Rápida']].map(([value, name]) => `<option value="${value}" ${(config.audioRate ?? 1) === value ? 'selected' : ''}>${name}</option>`).join('')}
        </select></label>` : ''}
        ${examActivity ? '' : english ? `<label>Dificultad<select name="difficulty"><option value="auto" ${!config.difficulty || config.difficulty === 'auto' ? 'selected' : ''}>Según tu progreso</option>${LEVELS.map((label, index) => {
          const value = String(index + 1);
          const unlocked = lessonProgress(attempts, studyActivity(mode)?.lesson ?? ENGLISH_LESSON.id).level;
          return `<option value="${value}" ${config.difficulty === value ? 'selected' : ''} ${index + 1 > unlocked ? 'disabled' : ''}>${label}</option>`;
        }).join('')}</select></label>` : `<label>Desde el factor<select name="min">${opts(TABLES, config.min)}</select></label>
        <label>Hasta el factor<select name="max">${opts(TABLES, config.max)}</select></label>`}
      </div>
      ${english ? '' : `<label class="switch-label"><span>Alternar el orden de los factores</span><input type="checkbox" name="swap" ${config.swap ? 'checked' : ''}></label>`}
      ${english && !simulation ? `<label class="switch-label"><span>Ofrecer ayudas</span><input type="checkbox" name="hints" ${config.hints !== false ? 'checked' : ''}></label>
      <label class="switch-label"><span>Mezclar las opciones</span><input type="checkbox" name="shuffleChoices" ${config.shuffleChoices !== false ? 'checked' : ''}></label>
      <label class="switch-label"><span>Explicar la respuesta</span><input type="checkbox" name="explanations" ${config.explanations !== false ? 'checked' : ''}></label>` : ''}
      ${english ? `<label class="switch-label"><span>Mostrar el cronómetro</span><input type="checkbox" name="timer" ${config.timer ? 'checked' : ''}></label>` :
        `<label class="switch-label"><span>Activar temporizador</span><input type="checkbox" name="timer" ${config.timer ? 'checked' : ''}></label>
        <label class="switch-label math-time-setting"><span>Segundos por pregunta</span><input type="number" inputmode="numeric" name="timeoutSeconds" min="1" max="${MAX_MATH_SECONDS}" step="1" required value="${config.timeoutSeconds ?? DEFAULT_MATH_SECONDS}" ${config.timer ? '' : 'disabled'}></label>`}
      ${mixed ? '<p class="form-note">Cada tabla elegida aparece al menos una vez por ronda.</p>' : ''}
      ${active && active.status !== 'complete' ? '<p class="form-note">Estos ajustes se aplicarán al comenzar una ronda nueva.</p>' : ''}
      <p class="form-error" id="settings-error" role="alert"></p>
      <div class="dialog-actions"><button class="button primary" type="submit">Guardar ajustes</button>${canRestart ? '<button class="button secondary" type="submit" name="restart" value="true">Guardar y empezar otra ronda</button>' : ''}</div>
    </form>`);
}

function showProfile() {
  const legacy = tokenPattern.test(readLegacy('token', ''));
  openDialog('Perfil de Hugo', `
    <div class="profile-status"><span class="section-icon">${icon('cloud')}</span><div><strong>Progreso en Vercel</strong><p data-sync-label>${statusText()}</p></div></div>
    <p class="dialog-caption">JARVIS guarda tus aciertos, ajustes y rondas en curso en un único perfil.</p>
    <div class="dialog-actions">
      <button class="button primary compact" type="button" data-action="sync-now">Sincronizar ahora</button>
    </div>
    ${legacy ? '<button class="button secondary compact" type="button" data-action="import-progress">Importar progreso de este dispositivo</button>' : ''}`);
}

async function restoreProfile(button) {
  const old = readLegacy('token', '');
  if (!tokenPattern.test(old)) return;
  button.disabled = true;
  try {
    const localEntries = mergeAttempts(readLegacy(`history:${old}`, []), Object.values(readLegacy(`outbox:${old}`, {}))).filter(validAttempt);
    const oldRounds = Object.fromEntries(Object.entries(readLegacy('rounds', {})).filter(([key, round]) =>
      Number.isSafeInteger(round.updated) && (!rounds[key] || rounds[key].updated < round.updated)));
    const oldSettings = Object.fromEntries(Object.entries(readLegacy('settings', {})).filter(([key]) => !settings[key]).map(([key, config]) => [key, { config, updated: 1 }]));
    const response = await requestProgress({ body: { legacyCode: old, rounds: oldRounds, settings: oldSettings } });
    if (!response.ok) throw new Error('restore');
    applyState(await response.json(), true);
    for (const entry of localEntries) pending.entries[entry.id] = entry;
    if (!await syncHistory({ pull: true })) throw new Error('restore');
    try {
      for (const key of ['token', 'settings', 'rounds', `history:${old}`, `outbox:${old}`, `cursor:v3:${old}`]) localStorage.removeItem(prefix + key);
    } catch {
      // The cloud copy is already confirmed.
    }
    selectors.dialog.close();
    showToast('Historial incorporado al perfil de Hugo');
    location.hash = '#/progreso';
  } catch {
    showToast('No se pudo completar la importación. Inténtalo más tarde.');
  } finally {
    button.disabled = false;
  }
}

function newRound(mode = route.mode, reviewItems, selectedTable = route.table) {
  pauseRound();
  englishAudio.pause();
  const table = mode === 'mixed' || isTextMode(mode) ? null : selectedTable;
  const config = configFor(table, mode);
  if (mode === 'mixed' && !config.tables.length) {
    location.hash = mathPath;
    return;
  }
  saveRound(createRound(table, mode, config, reviewItems, attempts));
  if (!isCurrentExercise(table, mode)) {
    enterExercise(exercisePath(table, mode));
  } else {
    renderView();
    document.querySelector('#answer, #english-prompt')?.focus({ preventScroll: true });
  }
}

function saveSettings(table, mode, config) {
  const key = exerciseKey(table, mode);
  settings[key] = pending.settings[key] = { config, updated: timestamp() };
  updateSync('pending');
  scheduleSync();
}

function updateMixedSelection(form) {
  const tables = new FormData(form).getAll('tables').map(Number);
  const config = { ...configFor(null, 'mixed'), tables };
  saveSettings(null, 'mixed', config);
  form.querySelector('.mixed-count').textContent = mixedCount(config);
  form.querySelector('[type="submit"]').disabled = !tables.length;
}

document.addEventListener('click', async event => {
  const control = event.target.closest('button');
  if (!control) {
    const link = event.target.closest('a');
    if (link?.hasAttribute('data-exercise-link') && !event.defaultPrevented &&
        event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      enterExercise(link.hash);
    } else if (menuOpen && link) {
      setMenu(false);
      resumeRound();
    }
    return;
  }
  const { action, mode, value } = control.dataset;
  if (control.id === 'open-menu') {
    pauseRound();
    setMenu(true);
  }
  if (control.id === 'close-menu') {
    setMenu(false);
    resumeRound();
    if (!focusMathAnswer()) document.querySelector('#open-menu')?.focus();
  }
  if (action === 'toggle-subject') {
    const { subject } = control.dataset;
    if (expanded.has(subject)) expanded.delete(subject);
    else {
      expanded.clear();
      expanded.add(subject);
    }
    renderSidebar();
    document.querySelector(`[data-action="toggle-subject"][data-subject="${subject}"]`)?.focus({ preventScroll: true });
  }
  if (['toggle-unit', 'toggle-lesson', 'toggle-exercise'].includes(action)) {
    const group = action === 'toggle-unit' ? expandedUnits : action === 'toggle-lesson' ? expandedLessons : expandedExercises;
    if (group.has(value)) group.delete(value);
    else group.add(value);
    renderSidebar();
    document.querySelector(`[data-action="${action}"][data-value="${value}"]`)?.focus({ preventScroll: true });
  }
  if (action === 'profile') showProfile();
  if (action === 'choose-settings') chooseSettings();
  if (action === 'settings') showSettings(mode, control.dataset.table ? Number(control.dataset.table) : undefined);
  if (action === 'close-dialog') selectors.dialog.close();
  if (action === 'mixed-all' || action === 'mixed-clear') {
    const form = control.form;
    for (const input of form.querySelectorAll('input[name="tables"]')) input.checked = action === 'mixed-all';
    updateMixedSelection(form);
  }
  if (action === 'exam-stage') {
    const activity = studyActivity(mode);
    const exam = EXAMS.find(entry => entry.id === activity?.exam);
    if (exam && examProgress(exam, attempts, rounds).some(stage => stage.mode === mode && stage.unlocked)) {
      const current = rounds[exerciseKey(null, mode)];
      if (current?.status === 'complete') newRound(mode);
      else enterExercise(exercisePath(null, mode));
    }
  }
  if (action === 'restart') newRound();
  if (action === 'next') nextQuestion();
  if (action === 'math-digit' || action === 'math-delete') {
    updateMathDraft(action === 'math-delete' ? 'Backspace' : value);
    if (event.detail > 0) focusMathAnswer();
  }
  if (action === 'math-commit') commitMathAnswer();
  if (action === 'english-choice' || action === 'english-word' || action === 'english-remove') updateEnglishAnswer(action, value);
  if (action === 'english-check') submitEnglishAnswer();
  if (action === 'english-audio') playEnglishAudio(value);
  if (action === 'spaced-review') {
    const round = rounds[exerciseKey(null, mode)];
    if (!round || round.status === 'complete') {
      const due = englishReview(attempts, mode).due.slice(0, configFor(null, mode).count);
      if (due.length) newRound(mode, due);
    }
  }
  if (action === 'english-review') {
    const round = currentRound();
    const missed = [...new Set(round.attempts.filter(attempt => !attempt.correct).map(attempt => attempt.item))];
    newRound(round.mode, missed);
  }
  if (action === 'sync-now') await syncHistory({ pull: true });
  if (action === 'retry-cloud') await openCloud();
  if (action === 'import-progress') await restoreProfile(control);
  if (action === 'period') {
    filters.period = value;
    chartOffset = 0;
    renderView();
    document.querySelector(`[data-action="period"][data-value="${value}"]`)?.focus({ preventScroll: true });
  }
  if (action === 'chart-older' || action === 'chart-newer') {
    chartOffset = Math.max(0, chartOffset + (action === 'chart-older' ? 1 : -1));
    renderView();
    document.querySelector(`[data-action="${action}"]:not(:disabled)`)?.focus({ preventScroll: true });
  }
  if (action === 'chart-point') {
    document.querySelector('.chart-column[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    control.setAttribute('aria-pressed', 'true');
    const detail = document.querySelector('#chart-detail');
    detail.querySelector('strong').textContent = control.dataset.label;
    detail.querySelector('span').textContent = control.dataset.note;
  }
  if (action === 'history-back' || action === 'history-next') {
    filters.historyPage = Math.max(0, filters.historyPage + (action === 'history-next' ? 1 : -1));
    renderView();
    document.querySelector(`[data-action="${action}"]:not(:disabled)`)?.focus({ preventScroll: true });
  }
});

document.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'mixed-form') {
    updateMixedSelection(form);
    newRound('mixed');
  }
  if (form.id === 'choose-settings-form') {
    const [table, mode] = form.elements.exercise.value.split(':');
    showSettings(mode, table ? Number(table) : undefined);
    return;
  }
  if (form.id !== 'settings-form') return;
  const { mode } = form.dataset;
  const english = isTextMode(mode);
  const table = mode === 'mixed' || english ? null : Number(form.dataset.table);
  const values = new FormData(form);
  const config = {
    ...configFor(table, mode),
    count: Number(values.get('count')), order: english ? values.get('order') : 'random', timer: values.has('timer')
  };
  if (english) Object.assign(config, {
    hints: values.has('hints'), explanations: values.has('explanations'), difficulty: values.get('difficulty') ?? 'auto',
    shuffleChoices: values.has('shuffleChoices'), ...(isEnglishMode(mode) ? { audioRate: Number(values.get('audioRate')) } : {})
  });
  if (!english) {
    const seconds = Number(form.elements.timeoutSeconds.value);
    if (config.timer && !validMathSeconds(seconds)) {
      document.querySelector('#settings-error').textContent = `Escribe un número entero entre 1 y ${MAX_MATH_SECONDS} segundos.`;
      return;
    }
    Object.assign(config, { min: Number(values.get('min')), max: Number(values.get('max')), swap: values.has('swap'),
      timeoutSeconds: validMathSeconds(seconds) ? seconds : config.timeoutSeconds ?? DEFAULT_MATH_SECONDS });
    if (config.min > config.max) {
      document.querySelector('#settings-error').textContent = 'El primer factor debe ser menor o igual que el último.';
      return;
    }
  }
  saveSettings(table, mode, config);
  selectors.dialog.close();
  if (event.submitter?.name === 'restart') newRound(mode, undefined, table);
  else if (route.page !== 'exercise') renderView();
  showToast('Ajustes guardados');
});

document.addEventListener('change', event => {
  const { form, name, checked } = event.target;
  const seconds = form?.id === 'settings-form' && form.elements.timeoutSeconds;
  if (name === 'timer' && seconds) seconds.disabled = !checked;
  if (event.target.form?.id === 'mixed-form') {
    updateMixedSelection(event.target.form);
    return;
  }
  const { filter } = event.target.dataset;
  if (!filter) return;
  filters[filter] = event.target.value;
  if (filter === 'subject') {
    filters.table = 'all';
    filters.mode = 'all';
  }
  if (filter === 'table') filters.mode = 'all';
  if (filter !== 'metric') {
    filters.historyPage = 0;
    chartOffset = 0;
  }
  renderView();
  document.querySelector(`[data-filter="${filter}"]`)?.focus({ preventScroll: true });
});

selectors.overlay.addEventListener('click', () => {
  setMenu(false);
  resumeRound();
  if (!focusMathAnswer()) document.querySelector('#open-menu')?.focus();
});
selectors.dialog.addEventListener('close', () => {
  resumeRound();
  focusMathAnswer();
});
selectors.dialog.addEventListener('click', event => {
  if (event.target === selectors.dialog) selectors.dialog.close();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen && !selectors.dialog.open) {
    setMenu(false);
    resumeRound();
    if (!focusMathAnswer()) document.querySelector('#open-menu')?.focus();
    return;
  }
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      selectors.dialog.open || menuOpen || !mathPractice()) return;
  const target = event.target;
  if (!(target instanceof Element)) return;
  const inside = target.closest('#math-console');
  if (!inside && target !== document.body && target !== document.documentElement) return;
  if (target.closest('textarea, select, [contenteditable], input:not(#answer)')) return;
  if (event.key === 'Enter' && !target.closest('button, a')) {
    event.preventDefault();
    if (!event.repeat) commitMathAnswer();
  } else if (/^[0-9]$/.test(event.key) || event.key === 'Backspace') {
    event.preventDefault();
    updateMathDraft(event.key);
  }
});
window.addEventListener('hashchange', navigate);
window.addEventListener('online', () => syncHistory({ pull: true }));
window.addEventListener('offline', () => updateSync('local'));
window.addEventListener('pagehide', () => {
  pauseRound();
  if (hasPending()) syncHistory({ closing: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseRound();
    if (hasPending()) syncHistory({ closing: true });
  } else {
    resumeRound();
    focusMathAnswer();
    if (Date.now() - lastPull > 45000 || hasPending()) syncHistory({ pull: true });
  }
});
setInterval(() => {
  const round = currentRound();
  const elapsed = document.querySelector('#elapsed');
  if (elapsed && round?.status === 'question') elapsed.textContent = duration(activeTime(round));
}, 250);
renderSignIn();
openCloud();
