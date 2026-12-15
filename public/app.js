import { SyncManager } from './sync-manager.js';
import { mergeAttempts, sameProgress } from './sync-conflicts.js';
import { DEFAULT_MATH_SECONDS, MAX_MATH_SECONDS, ANSWER_REVIEW_MS, mathTimeLimit, validMathSeconds, TABLES, SUBJECTS, MATH_SUBJECT, EXERCISES, exerciseKey, createRound, summarize, dateKey, streak, validAttempt, exerciseProgress, lessonProgress, LEVELS, MEDAL_ROUNDS, earnedPoints, career, englishReview } from './model.js';
import { ENGLISH_ACTIVITIES, ENGLISH_BANK, ENGLISH_DEFAULTS, ENGLISH_LESSON, validEnglishAnswer, correctEnglishAnswer, describeEnglishAnswer } from './english.js';
import { LESSONS, STUDY_DEFAULTS, studyActivity, textItem } from './curriculum.js';
import { renderEnglishIntro, renderEnglishQuestion, renderPositionGuide } from './english-view.js';
import { EXAMS, examPath, examProgress } from './exams.js';
import { renderExamCard, renderExamPath, renderSimulationAnswers } from './exam-view.js';
import { renderMathPractice, updateMathProgress, updateMathCard, updateMathEntry } from './practice-view.js';
import { mountRunner, runnerLink, RUNNER_KEY, RUNNER_NAME, RUNNER_PATH } from './runner-view.js';
import { defaultRunnerAudio } from './runner-audio.js';
import { cleanRunner, defaultRunnerTimes, MAX_RUNNER_SECONDS, validRunnerTimes, DEFAULT_RUNNER_SPEED, RUNNER_SPEED_RANGE, validRunnerSpeed } from './runner-model.js';
import { defaultRunnerCamera, runnerCameraRange, validRunnerCamera } from './runner-formation.js';
import { mergeRunnerRecords, runnerRecord } from './runner-family.js';
import { challengeLabels, runnerLearning, runnerQuestionSolution } from './runner-challenges.js';
import { escapeText, reactor, renderStarkHeader } from './stark-ui.js';
import { gradeWrittenAnswer, isAiExpertSubject, isWrittenPractice, numericReviewScore, validWrittenAnswer, validWrittenDraft, WRITTEN_PASS } from './written-answers.js';
import { validExpertFeedback } from './expert-feedback.js';
import { tieredItem, mathChoices } from './tiered-choices.js';
import { activityArtwork, artwork, backLink, bedroomVocabulary, briefing, lessonArtwork, reactorStack, roundSegments, workshopArtwork } from './mission-ui.js';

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
  layers: '<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h.01m4 0h.01m4 0h.01m-8 3h.01m4 0h.01"/>',
  antenna: '<circle cx="12" cy="8" r="2"/><path d="m12 10-4 11m4-11 4 11M9 17h6M5 3a8 8 0 0 0 0 10m14-10a8 8 0 0 1 0 10M8 5a4 4 0 0 0 0 6m8-6a4 4 0 0 1 0 6"/>',
  paw: '<ellipse cx="5" cy="10" rx="2" ry="3"/><ellipse cx="10" cy="6" rx="2" ry="3"/><ellipse cx="15" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="10" rx="2" ry="3"/><path d="M5 19c0-3 5-7 7-7s7 4 7 7c0 3-4 2-7 1-3 1-7 2-7-1Z"/>',
  bed: '<path d="M3 20V7m18 13v-8M3 17h18M3 12h16a2 2 0 0 1 2 2v3M5 12V9h5v3"/>',
  flask: '<path d="M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10m-5 3h.01"/>',
  bulb: '<path d="M9 19h6m-5 3h4m-5-6a6 6 0 1 1 6 0v1H9zM3 9H1m22 0h-2M5 3 3 1m16 2 2-2"/>',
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
  overlay: document.querySelector('#overlay'), toast: document.querySelector('#toast'),
  temporaryNotice: document.querySelector('#temporary-practice')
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

let ready = false;
let historyKnown = false;
const student = { settings: {}, rounds: {}, attempts: [], medals: {}, runnerRecords:[] };
const practiceProfile = () => ({ rounds: {}, settings: structuredClone(student.settings), attempts: [], medals: {}, runnerRecords: [] });
let study = student;
let reviewOrigin;
const isReview = () => study !== student;
const studyLessonProgress = lesson => lessonProgress(study.attempts, lesson, study.medals);
const studyExerciseProgress = (lesson, mode, attempts = study.attempts) =>
  exerciseProgress(attempts, lesson, mode, study.medals);
const isCurrentPracticeRound = (key, round) => {
  const edit = study.medals[key];
  const previous = studyActivity(round.mode)?.previousBank;
  const retired = previous?.some(item => round.questions.includes(item.id));
  return !retired && (edit?.level == null || !round.updated || round.updated > edit.updated);
};
const runnerOutboxKey = 'h2o-runner-outbox-v1';
let lastUpdated = 0;
const timestamp = () => (lastUpdated = Math.max(lastUpdated + 1, Date.now()));
let route = { page: 'home', table: 1, mode: 'practice' };
let filters = { period: 'day', subject: 'all', table: 'all', mode: 'all', metric: 'results', level: 'all', historyPage: 0 };
let syncState = 'loading';
let syncDetails;
let storageReady = false;
let pauseSince = null;
let correction;
let pendingExpert;
let expertAvailable = false;

let advanceTimer;
let deadlineTimer;
let countdownTicker;
let toastTimer;
let menuOpen = false;
let runner;
let statsTab = 'resumen';
let mathTab = 'tabla';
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
const activityFor = mode => mode === 'runner' ? { label: RUNNER_NAME } : studyActivity(mode) ?? (isEnglishMode(mode) ? ENGLISH_ACTIVITIES[mode] : EXERCISES[mode]);
const subjectFor = id => SUBJECTS.find(subject => subject.id === id);
const topicPath = lesson => `#/${lesson.subject}/${lesson.id}`;
const lessonFilterValue = lesson => lesson.table ? String(lesson.table) : lesson.id;
const sidebarExerciseId = (table, mode) => table ? `${table}-${mode}` : mode;
const isCurrentExercise = (table, mode) => route.page === 'exercise' && route.mode === mode && (route.table ?? null) === (table ?? null);
const lessonPath = table => `#/matematicas/tabla-${table}`;
const exercisePath = (table, mode) => {
  if (mode === 'runner') return RUNNER_PATH;
  if (isCoreEnglishMode(mode)) return `${englishPath}/${mode}`;
  const activity = studyActivity(mode);
  if (activity?.exam) return examPath({ id: activity.exam }, activity);
  if (activity) return `${topicPath(LESSONS[activity.lesson])}/${mode}`;
  return mode === 'mixed' ? mixedPath : `${lessonPath(table)}/${mode}`;
};
const currentRound = () => route.page === 'exercise' ? study.rounds[exerciseKey(route.table, route.mode)] : null;
const mathPractice = () => {
  const round = currentRound();
  return round && !isTextMode(round.mode) && round.status !== 'complete';
};
const maxAnswerDigits = String(TABLES.at(-1) ** 2).length;
const configFor = (table, mode) => {
  const saved = study.settings[exerciseKey(table, mode)]?.config;
  if (saved) return saved;
  if (mode === 'runner') return defaultRunnerAudio;
  const activity = studyActivity(mode);
  if (activity?.exam) return { ...STUDY_DEFAULTS, count: activity.count, hints: activity.kind !== 'simulation' };
  return isCoreEnglishMode(mode) ? { ...STUDY_DEFAULTS, ...ENGLISH_DEFAULTS } : activity ? STUDY_DEFAULTS : EXERCISES[mode].defaults;
};
const englishHistory = '#/progreso?asignatura=ingles&leccion=to-be';
const recent = () => [...student.attempts].sort((a, b) => b.at - a.at);
const lessonLink = (table, content, className = '') => `<a class="${className}" href="${lessonPath(table)}">${content}</a>`;
const statusText = (banner = false) => ({
  loading: 'Conectando', synced: 'Sincronizado', local: banner ? 'En este dispositivo' : 'Guardado en este dispositivo',
  pending: 'Cambios pendientes', syncing: 'Sincronizando', offline: 'Sin conexión',
  suspended: 'Nube en pausa', budget: 'Límite de guardado', error: 'Nube no disponible',
  'storage-error': 'Fallo de guardado local'
})[syncState];

function updateSync(details) {
  syncDetails = details;
  syncState = details.status;
  for (const badge of document.querySelectorAll('[data-sync-label]')) {
    badge.textContent = statusText(badge.dataset.syncLabel === 'banner');
    const indicator = badge.closest('.stark-sync, .profile-status');
    if (indicator) indicator.dataset.sync = syncState;
  }
  for (const [key, value] of Object.entries(cloudDetails())) {
    const field = selectors.dialog.querySelector(`[data-cloud-field="${key}"]`);
    if (field) field.textContent = value;
  }
  const offline = !historyKnown || ['offline', 'suspended', 'error', 'storage-error', 'budget'].includes(syncState);
  selectors.temporaryNotice.hidden = !ready || !offline;
  selectors.temporaryNotice.textContent = syncState === 'storage-error' ? 'El navegador no pudo guardar los cambios. Mantén esta pestaña abierta.' : !historyKnown ?
    'Todavía no podemos mostrar tu historial de Hugo. Tu práctica se guarda en este dispositivo.' :
    'Puedes seguir practicando. Tu progreso se guarda en este dispositivo.';
}

function applyState(state, known) {
  historyKnown = known;
  const activeKey = !isReview() && ready && route.page === 'exercise' && currentRound()?.updated
    ? exerciseKey(route.table, route.mode) : null;
  let refreshExercise = false;
  const changed = !sameProgress({ entries: student.attempts }, { entries: state.entries }) ||
    !sameProgress(student.runnerRecords, state.runnerRecords) ||
    !sameProgress(student.settings, state.settings) || !sameProgress(student.rounds, state.rounds) ||
    !sameProgress(student.medals, state.medals);
  student.attempts = mergeAttempts(student.attempts, state.entries);
  Object.assign(student.settings, state.settings);
  student.medals = state.medals ?? {};
  for (const [key, value] of Object.entries(state.rounds)) {
    if (key !== activeKey) {
      if (ready && !isReview() && route.page === 'exercise' && key === exerciseKey(route.table, route.mode) &&
          student.rounds[key]?.id !== value.id) refreshExercise = true;
      student.rounds[key] = value;
    }
    lastUpdated = Math.max(lastUpdated, value.updated ?? 0);
  }
  student.runnerRecords = mergeRunnerRecords(state.runnerRecords, [...student.runnerRecords,
    ...state.completedRuns.map(run => runnerRecord(run)).filter(Boolean)]);
  if (!isReview()) {
    runner?.acceptCheckpoint(state.rounds[RUNNER_KEY]);
    runner?.refreshRecords();
  }
  if (refreshExercise) {
    pauseSince = null;
    renderView();
  }
  if (changed && ready && !isReview() && !['exercise', 'runner'].includes(route.page) &&
    !document.querySelector('#mixed-form :focus')) renderView();
}

const sync = new SyncManager({ onStatus: updateSync, onState: applyState, canSync: () => !isReview() });

function persist(data, options) {
  if (isReview()) return Promise.resolve();
  return sync.enqueue(data, options).catch(() => {
    sync.storageError();
    showToast('El navegador no pudo guardar estos cambios.');
  });
}

async function openCloud() {
  if (location.hash.startsWith('#vincular=')) history.replaceState(null, '', location.pathname + location.search);
  try {
    await sync.init();
    storageReady = true;
    const cached = JSON.parse(localStorage.getItem(runnerOutboxKey) ?? '{}');
    const run = cleanRunner(cached.run);
    const results = Object.values(cached.results ?? {}).map(cleanRunner).filter(result => result && runnerRecord(result));
    for (const result of results) await sync.enqueue({ runnerResults: result }, { priority: true });
    if (run) await sync.enqueue({ runnerCheckpoints: run }, { deviceRounds: { [RUNNER_KEY]: run } });
    localStorage.removeItem(runnerOutboxKey);
    await sync.load();
  } catch {
    if (!storageReady) sync.storageError();
  }
  ready = true;
  document.body.classList.remove('locked');
  sync.report();
  navigate();
  if (storageReady) sync.run({ refresh: true }).catch(() => sync.storageError());
  if (!storageReady) updateSync({ status: 'storage-error' });
}

function renderSignIn() {
  selectors.view.innerHTML = `<section class="hero sign-in"><div class="hero-art" aria-hidden="true"></div>${artwork('ai-orb', 'connection-art')}
    <div class="hero-content"><h1>Laboratorio <span>Stark</span></h1>
    <p role="status">JARVIS está cargando tus misiones…</p>
    </div></section>`;
}
function showToast(message) {
  clearTimeout(toastTimer);
  selectors.toast.textContent = message;
  selectors.toast.hidden = false;
  toastTimer = setTimeout(() => { selectors.toast.hidden = true; }, 2800);
}

function setMenu(open) {
  if (open) runner?.pause();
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
            ${lessons.map(lesson => {
              const progress = expanded.has(subject.id) && expandedLessons.has(lesson.id)
                ? studyLessonProgress(lesson.table ?? lesson.id) : null;
              return `<div class="nav-lesson-group">
            <button type="button" class="nav-lesson lesson-toggle" data-action="toggle-lesson" data-value="${lesson.id}" aria-expanded="${expandedLessons.has(lesson.id)}" aria-controls="exercises-${lesson.id}">
              <span>${lesson.label}</span>${icon(expandedLessons.has(lesson.id) ? 'down' : 'chevron', 15)}
            </button>
            <div class="nav-exercises" id="exercises-${lesson.id}" ${expandedLessons.has(lesson.id) ? '' : 'hidden'}>
              <a class="nav-lesson section-link" href="${topicPath(lesson)}">${progress?.finished ? 'Ver medallas' : 'Ver lección'}</a>
              ${lesson.modes.map(mode => {
                if (progress?.exercises[mode].finished) {
                  return `<span class="nav-lesson study-completed">${icon('check', 14)} ${activityFor(mode).label}<span class="sr-only">Completado</span></span>`;
                }
                const exerciseId = sidebarExerciseId(lesson.table, mode);
                const currentExercise = isCurrentExercise(lesson.table, mode);
                return `<div class="nav-exercise">
                  <button class="nav-lesson lesson-toggle${currentExercise ? ' active' : ''}" type="button" data-action="toggle-exercise" data-value="${exerciseId}" aria-expanded="${expandedExercises.has(exerciseId)}" aria-controls="exercise-${exerciseId}">
                    <span>${activityFor(mode).label}</span>${icon(expandedExercises.has(exerciseId) ? 'down' : 'chevron', 14)}
                  </button>
                  <div class="nav-exercise-actions" id="exercise-${exerciseId}" ${expandedExercises.has(exerciseId) ? '' : 'hidden'}>
                    <a class="nav-lesson" href="${exercisePath(lesson.table ?? null, mode)}" data-exercise-link ${currentExercise ? 'aria-current="page"' : ''}>Practicar</a>
                  </div></div>`;
              }).join('')}
            </div></div>`;
            }).join('')}${unit ? '</div>' : ''}`;
          }).join('')}
        </div>`).join('')}

      <a class="nav-item${['exams', 'exam'].includes(route.page) || route.exam ? ' active' : ''}" href="#/examenes"${current('exams')}>${icon('trophy', 19)}<span>Exámenes</span></a>
      <a class="nav-item${active('stats')}" href="#/progreso"${current('stats')}>${icon('chart', 19)}<span>Mi progreso</span></a>
    </nav>
    <div class="sidebar-bottom">
      <button class="nav-item" data-action="settings" type="button" aria-haspopup="dialog">${icon('gear', 19)}<span>Ajustes</span></button>
      <button class="profile-button" data-action="profile" type="button">
        <span class="avatar">H</span><span class="profile-details"><strong>Hugo</strong><small>Perfil de estudio</small></span>${icon('cloud', 16)}
      </button>
    </div>`;
}

function renderTopbar() {
  const segments = {
    home: ['Panel de control'],
    math: ['Matemáticas'],
    runner: [RUNNER_NAME],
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
  selectors.topbar.innerHTML = renderStarkHeader({ menuOpen, syncState, syncLabel: statusText(true), breadcrumbs, reviewing: isReview() }, icon);
}

function statCard(symbol, label, value, style = '') {
  return `<div class="stat-card ${style}"><span class="stat-icon">${icon(symbol, 20)}</span><div><span class="stat-label">${label}</span><strong>${value}</strong></div></div>`;
}

function tableGrid() {
  return `<div class="table-grid">${TABLES.map(table => {
    const progress = studyLessonProgress(table);
    return lessonLink(table, `${artwork(workshopArtwork(table), 'table-tile-art')}<span class="table-number"><small>×</small>${table}</span><span class="table-label">Tabla del ${table}</span>
      <span class="table-level">${progress.finished ? `${icon('check', 12)} Completada` : `<span class="sr-only">Nivel </span>${progress.label}`}</span>
      <span class="table-medals">${lessonMedalCount(progress)}</span>`, `table-tile ${lessonLevelClass(progress)}`);
  }).join('')}</div>`;
}

function renderHome() {
  const totals = summarize(student.attempts);
  const subjects = SUBJECTS.map(subject => ({
    ...subject, pending: subject.lessons.filter(lesson => !studyLessonProgress(lesson.table ?? lesson.id).finished)
  }));
  const nextLesson = (subjects.find(subject => subject.id === 'ciencias' && subject.pending.length)
    ?? subjects.find(subject => subject.pending.length))?.pending[0];
  const resumed = Object.entries(study.rounds).filter(([key, round]) => key !== RUNNER_KEY && isCurrentPracticeRound(key, round) && round.mode && round.status !== 'complete' &&
    (round.mode === 'mixed' || studyActivity(round.mode)?.exam ||
      !studyExerciseProgress(round.lesson ?? round.table, round.mode).finished))
    .map(([,round])=>round).sort((a,b)=>(b.updated ?? 0)-(a.updated ?? 0))[0];
  return `
    <section class="hero armor mission-home">
      ${artwork('reactor-model', 'home-art')}
      <div class="hero-content">
        <p class="eyebrow"><span class="signal-line"></span> LABORATORIO STARK</p>
        <h1>¡Hola, <span>Hugo!</span></h1>
        <p>${resumed ? activityFor(resumed.mode).label : nextLesson ? nextLesson.label : '¡Has completado todas las lecciones!'}</p>
        ${resumed || nextLesson ? `<a class="button primary" href="${resumed ? exercisePath(resumed.table, resumed.mode) : topicPath(nextLesson)}"${resumed ? ' data-exercise-link' : ''}>${icon('play', 19)} ${resumed ? 'Seguir la ronda' : 'Ir a la próxima lección'}</a>` : ''}
      </div>
      <div class="hero-corners" aria-hidden="true"></div>
    </section>
    <section class="stat-grid" aria-label="Resumen de progreso">
      ${statCard('target', 'Precisión', totals.accuracy === null ? '—' : `${totals.accuracy}%`)}
      ${statCard('check', 'Aciertos', totals.correct, 'accent-green')}
      ${statCard('clock', 'Tiempo medio', seconds(totals.average))}
      ${statCard('flame', 'Racha de estudio', `${streak(student.attempts)} ${streak(student.attempts) === 1 ? 'día' : 'días'}`, 'accent-red')}
    </section>
    <h2 class="mission-label home-subject-label"><span>Tus asignaturas</span></h2>
    <section class="subject-deck" aria-label="Asignaturas">
      ${subjects.map(subject => `<a class="subject-tile subject-${subject.id}" href="#/${subject.id}">${artwork({ matematicas: 'workshop-bot', ciencias: 'atom', lengua: 'book', ingles: 'globe' }[subject.id])}${icon(subject.id === 'ciencias' ? 'flask' : subject.icon, 24)}<div><strong>${subject.label}</strong><span>${subject.pending.length ? `${subject.pending.length} por terminar` : 'Completada'}</span></div></a>`).join('')}
    </section>
    ${renderCareer()}
    ${EXAMS.length ? renderExamCard(EXAMS.find(exam => exam.date >= dateKey(new Date())) ?? EXAMS.at(-1), study.attempts, study.rounds, icon) : ''}
    <div class="home-history-wrap">
      <a class="text-link home-history-link" href="#/progreso">Ver mi progreso ${icon('chevron',14)}</a>
      <details class="section-block home-history">
      <summary class="section-heading"><span class="section-title"><span class="section-icon">${icon('chart', 20)}</span><strong>ACTIVIDAD RECIENTE</strong></span>${icon('down',18)}</summary>
      ${student.attempts.length ? renderHistory(recent().slice(0, 4)) : emptyState('clock', historyKnown ? 'Todavía no hay actividad' : 'Historial por recuperar',
        historyKnown ? 'Tu primera ronda aparecerá aquí.' : 'Aquí aparecerán tus respuestas guardadas en este dispositivo.')}
    </details></div>`;
}

function mixedMetrics(config) {
  const size = config.tables.length;
  return `<span>${icon('layers')} ${size} ${size === 1 ? 'tabla' : 'tablas'}</span>
    <span>${icon('target')} ${Math.max(config.count, size)} preguntas</span>
    <span>${icon('clock')} ${config.timer ? `${config.timeoutSeconds ?? DEFAULT_MATH_SECONDS} s por pregunta` : 'Sin límite'} </span>`;
}

function renderMath() {
  const config = configFor(null, 'mixed');
  const round = study.rounds[exerciseKey(null, 'mixed')];
  const active = round && round.status !== 'complete';
  return `<section class="mission-heading math-picker-heading">
    ${backLink('#/', 'Matemáticas', icon)}
    ${artwork('reactor-model', 'math-picker-art')}<div><p class="eyebrow">Taller de robótica</p><h1>Tablas de multiplicar</h1></div>
  </section>
  ${runnerLink(icon)}
  <div class="mission-tabs math-tabs" role="group" aria-label="Modo de práctica">
    <button type="button" aria-pressed="${mathTab === 'tabla'}" data-action="math-tab" data-value="tabla">${icon('book')} Una tabla</button>
    <button type="button" aria-pressed="${mathTab === 'combinada'}" data-action="math-tab" data-value="combinada">${icon('grid')} Combinada</button>
  </div>
  ${mathTab === 'combinada' ? `<section class="section-block mixed-card armor" aria-labelledby="mixed-title">
    <div class="section-heading">
      <div class="section-title"><h2 id="mixed-title">Práctica combinada</h2></div>
    </div>
    <p class="mixed-caption">Elige tus tablas</p>
    <form id="mixed-form">
      <fieldset class="mixed-tables">
        <legend class="sr-only">Tablas para practicar</legend>
        ${TABLES.map(table => `<label class="table-choice">
          <input type="checkbox" name="tables" value="${table}" aria-label="Tabla del ${table}" ${config.tables.includes(table) ? 'checked' : ''}>
          <span aria-hidden="true"><small>×</small>${table}${icon('check', 15)}</span>
        </label>`).join('')}
      </fieldset>
      <div class="mixed-tools">
        <button class="button secondary compact" type="button" data-action="mixed-all">Todas</button>
        <button class="button secondary compact" type="button" data-action="mixed-clear">Limpiar</button>

      </div>
      <div class="mixed-count" aria-live="polite">${mixedMetrics(config)}</div>
      <div class="mixed-actions">
        ${active ? `<a class="button primary" href="${mixedPath}" data-exercise-link>${icon('play', 19)} Continuar ronda</a>` : ''}
        <button class="button ${active ? 'secondary' : 'primary'}" type="submit" ${config.tables.length ? '' : 'disabled'}>${icon(active ? 'refresh' : 'play', 19)} ${active ? 'Empezar ronda nueva' : 'Empezar ronda'}</button>
      </div>
      <p class="mixed-selection" ${config.tables.length ? '' : 'hidden'}>${reactor(true)} <span>Tablas ${tableList.format(config.tables.map(String))}</span></p>
    </form>
  </section>` : `<section class="section-block" aria-labelledby="math-lessons"><h2 id="math-lessons">Misiones de las tablas</h2>${tableGrid()}</section>`}`;
}

function renderActivityCards(table, modes, progress) {
  return `<div class="exercise-grid">${modes.map(mode => {
    const info = activityFor(mode);
    const config = configFor(table, mode);
    const key = exerciseKey(table, mode);
    const round = study.rounds[key];
    const inProgress = round && isCurrentPracticeRound(key, round) && round.status !== 'complete';
    const english = isEnglishMode(mode);
    const exercise = progress.exercises[mode];
    const review = english && !inProgress && !exercise.finished ? englishReview(study.attempts, mode) : null;
    const selectedLevel = exerciseRoundLevel(config, exercise);
    const pool = (studyActivity(mode)?.bank ?? ENGLISH_BANK[mode])?.filter(item => item.level === selectedLevel);
    const questions = inProgress ? `${round.attempts.length} de ${round.questions.length} respondidas`
      : `${Math.min(config.count, pool?.length ?? config.count)} preguntas por ronda`;
    return `<article class="exercise-card${exercise.finished ? ' exercise-finished' : ''}" data-activity="${mode}">
      <div class="exercise-card-top"><span class="section-icon">${artwork(activityArtwork(mode, route.lesson?.table ? null : route.lesson?.id, table))}</span>
        <div>${info.skill ? `<p class="exercise-skill">${info.skill}</p>` : ''}<h3>${info.label}</h3><p>${info.description}</p></div>
      </div>
      ${renderExerciseMedals(exercise, table)}
      ${exercise.finished ? '' : `<div class="exercise-card-bottom"><span class="sub-label">${questions}</span>${renderPracticeLink(table, mode, exercise)}</div>`}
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

function exerciseRoundLevel(config, progress) {
  const selected = Number(config.difficulty);
  return LEVELS[selected - 1] ? Math.min(selected, isReview() ? LEVELS.length : progress.level) : progress.level;
}

function renderPracticeLink(table, mode, progress) {
  const key = exerciseKey(table, mode);
  const saved = study.rounds[key];
  const ongoing = saved && isCurrentPracticeRound(key, saved) && saved.status !== 'complete';
  const level = LEVELS[(ongoing ? saved.level ?? 1 : exerciseRoundLevel(configFor(table, mode), progress)) - 1];
  const label = ongoing ? `Seguir en ${level}` : `Jugar ${level}`;
  return `<a class="button primary compact" href="${exercisePath(table, mode)}" data-exercise-link
    ${saved?.status === 'complete' ? `data-new-round="${mode}"` : ''}>${icon('play', 16)} ${label}</a>`;
}

function lessonLevelClass(progress) {
  return progress.finished ? 'lesson-finished' : `lesson-level-${progress.level}`;
}

function lessonMedalCount(progress) {
  return `${progress.stages.filter(stage => stage.passed).length} de ${LEVELS.length} medallas`;
}

function renderLessonMission(instructions) {
  return `<section class="lesson-guide lesson-mission section-block" aria-labelledby="lesson-mission-title">
    <h2 id="lesson-mission-title">Tu misión</h2><p>${instructions}</p>
  </section>`;
}

function renderLessonExercises(table, modes, progress, statsPath) {
  return `<section class="section-block lesson-exercises" aria-labelledby="lesson-exercises-title">
    <div class="section-heading"><h2 id="lesson-exercises-title">Ejercicios</h2><a class="text-link" href="${statsPath}">Ver progreso</a></div>
    ${renderActivityCards(table, modes, progress)}
  </section>`;
}

function renderLessonStatus(progress) {
  if (progress.finished) return renderLessonComplete();
  return `<p class="lesson-rank">${icon('target', 15)} Nivel ${progress.label}</p>`;
}

function renderLessonProgress(progress, table = null) {
  const title = progress.finished ? 'Medallas de la lección' : `Tu meta es la medalla ${progress.label}`;
  const missing = progress.target - progress.completed;
  const mode = Object.keys(progress.exercises).find(mode => !progress.exercises[mode].stages[progress.level - 1].passed);
  return `<section class="lesson-progress blue-panel ${lessonLevelClass(progress)}" aria-labelledby="lesson-progress-title">
    <h2 id="lesson-progress-title">${title}</h2>
    <p>${progress.finished ? '¡Has conseguido las tres medallas!' :
      `Gana la medalla ${progress.label} en todos los ejercicios. ${missing === 1 ? 'Te queda 1 ejercicio.' : `Te quedan ${missing} ejercicios.`}`}</p>
    ${renderMedals(progress, true)}
    ${mode ? `<div class="lesson-next"><span><small>Siguiente paso</small><strong>${activityFor(mode).label}</strong></span>${renderPracticeLink(table, mode, progress.exercises[mode])}</div>` : ''}
  </section>`;
}

function renderMedals(progress, global = false) {
  return `<ol class="level-medals" role="list" aria-label="${global ? 'Medallas de la lección' : 'Medallas del ejercicio'}">${progress.stages.map(stage => {
    const current = !progress.finished && stage.level === progress.level;
    return `<li data-earned="${stage.passed}" class="lesson-level-${stage.level}" ${current ? 'aria-current="step"' : ''}>
      <span class="level-medal">${artwork('study-medal')}${stage.passed ? icon('check', 13) : current ? '' : icon('lock', 12)}</span>
      <strong>${stage.label}</strong>
      ${current ? '' : `<span class="sr-only">${stage.awarded ? 'Otorgada por administrador' : stage.passed ? 'Ganada' : 'Bloqueada'}</span>`}
      ${global ? `<span class="medal-count">${stage.completed}/${stage.target} ejercicios</span>` : ''}
    </li>`;
  }).join('')}</ol>`;
}

function renderMedalRequirement(label, value, total) {
  const count = Math.min(value, total);
  return `<div class="medal-requirement" data-met="${count === total}">
    <span>${label}</span><b>${count} de ${total}</b>
    <progress value="${count}" max="${total}" aria-label="${label}"></progress>
  </div>`;
}

function renderExerciseMedals(progress, table) {
  const questionsLeft = Math.max(0, progress.target - progress.distinct);
  const roundsLeft = Math.max(0, MEDAL_ROUNDS - progress.rounds);
  const missingRound = roundsLeft === 1 ? 'Termina 1 ronda más.' : `Termina ${roundsLeft} rondas.`;
  const questionType = table ? 'multiplicación' : 'pregunta';
  const missingAnswer = questionsLeft === 1 ? `Te falta acertar 1 ${questionType} diferente.` :
    `Te falta acertar ${questionsLeft} ${table ? 'multiplicaciones' : 'preguntas'} diferentes.`;
  return `${renderMedals(progress)}
    ${progress.finished ? `<p class="lesson-complete">${icon('check', 16)} Ejercicio completado</p>`
      : `<div class="medal-goal lesson-level-${progress.level}">
        <strong>Para ganar ${progress.label}</strong>
        ${renderMedalRequirement(table ? 'Multiplicaciones distintas' : 'Preguntas distintas', progress.distinct, progress.target)}
        ${renderMedalRequirement('Rondas con aciertos', progress.rounds, MEDAL_ROUNDS)}
        <p>${questionsLeft ? missingAnswer : ''} ${roundsLeft ? missingRound : ''}</p>
        ${roundsLeft ? '<p>Una ronda cuenta si aciertas al menos una pregunta.</p>' : ''}
      </div>`}`;
}

function renderLevelOverview(subject, table, compact = false) {
  const history = compact ? student.attempts : study.attempts;
  const lessons = SUBJECTS.filter(info => subject === 'all' || info.id === subject).flatMap(info => info.lessons)
    .filter(lesson => table === 'all' || lessonFilterValue(lesson) === table);
  if (!lessons.length) return '';
  const row = lesson => {
    const progress = lessonProgress(history, lesson.table ?? lesson.id, compact ? student.medals : study.medals);
    return `<li><a href="${topicPath(lesson)}" class="${lessonLevelClass(progress)}"><span>${lesson.label}</span><strong>${progress.finished ? 'Completada' : progress.label}</strong>${icon('chevron',16)}</a></li>`;
  };
  const relevant = compact ? [...lessons].sort((a,b) => Number(history.some(entry => (entry.lesson ?? String(entry.table)) === lessonFilterValue(b))) - Number(history.some(entry => (entry.lesson ?? String(entry.table)) === lessonFilterValue(a)))) : lessons;
  return `<section class="section-block level-overview"><h2>${icon('layers')} Niveles por lección</h2><ul>${relevant.slice(0, compact ? 2 : undefined).map(row).join('')}</ul>
    ${compact && relevant.length > 2 ? `<details class="mission-details"><summary>Ver todas las lecciones ${icon('down',18)}</summary><ul>${relevant.slice(2).map(row).join('')}</ul></details>` : ''}</section>`;
}

function renderReviewRow({ label, path, misses }) {
  return `<div class="review-row blue-panel"><strong>${label}</strong><span>${misses} ${misses === 1 ? 'error' : 'errores'}</span><a class="button primary compact" href="${path}" data-exercise-link>${icon('play',15)} Repasar<span class="sr-only">: ${label}</span></a></div>`;
}

function renderCareer() {
  const { level, points, floor, next } = career(student.attempts);
  return `<section class="career-card armor" aria-label="Nivel global">
    <span class="career-icon">${icon('trophy', 24)}</span><div><strong>Nivel global ${level}</strong>
    <span>${points.toLocaleString('es-ES')} puntos · Faltan ${(next - points).toLocaleString('es-ES')} para subir</span>
    <progress class="sr-only" value="${points - floor}" max="${next - floor}" aria-label="Progreso hasta el nivel ${level + 1}"></progress></div>
    ${reactorStack()}
  </section>`;
}

function renderExams() {
  return `<section class="mission-heading centered"><p class="eyebrow mission-rule">Centro de entrenamiento</p><h1>Exámenes</h1><p>Prepárate con misiones cortas y un simulacro.</p></section>
  ${EXAMS.map(exam => renderExamCard(exam, study.attempts, study.rounds, icon, true)).join('')}
  ${briefing(`<div class="exam-brief">${reactor(true)}<p>Practica paso a paso. El simulacro llega al final.</p></div>`)}
  ${backLink('#/', 'Volver al inicio', icon)}`;
}

function renderSubject() {
  const subject = subjectFor(route.subject);
  const english = subject.id === 'ingles';
  const language = subject.id === 'lengua';
  const groups = [...lessonsByUnit(subject)];
  const progressByLesson = new Map(subject.lessons.map(lesson => [lesson.id, studyLessonProgress(lesson.id)]));
  const pending = subject.lessons.filter(lesson => !progressByLesson.get(lesson.id).finished).length;
  const openModules = [...document.querySelectorAll('.mission-module')];
  return `<section class="mission-heading subject-heading subject-${subject.id}">
    ${language ? '<p class="eyebrow mission-rule">Archivo de J.A.R.V.I.S.</p>' : english ? '<p class="eyebrow mission-rule">Comunicaciones Stark</p>' : ''}
    <h1>${subject.label}</h1>
    <p>${pending === 0 ? '¡Has completado todas las lecciones!' : pending === 1 ? 'Te queda 1 lección.' : `Te quedan ${pending} lecciones.`}</p>
    ${artwork(english ? 'antenna' : language ? 'book' : 'microscope')}
  </section>
  ${groups.map(([unit, lessons], groupIndex) => {
    const ranked = [...lessons].sort((a, b) => Number(progressByLesson.get(a.id).finished) - Number(progressByLesson.get(b.id).finished));
    const cards = ranked.map(lesson => {
      const progress = progressByLesson.get(lesson.id);
      const art = lessonArtwork[lesson.id];
      return `<a class="mission-topic ${english ? 'blue-panel' : 'armor'} ${lessonLevelClass(progress)}" href="${topicPath(lesson)}">
        <span class="topic-emblem">${artwork(art)}</span>
        <div><strong>${lesson.label}</strong>${!english ? `<p>${lesson.scene}</p>` : ''}
          <span class="topic-meta">${progress.finished ? `${icon('check', 14)} Completada` : `Nivel ${progress.label}`}</span>
          <span class="topic-medal-count">${lessonMedalCount(progress)}</span>
        </div>${icon('chevron', 20)}
      </a>`;
    }).join('');
    if (!english) return `<section class="subject-missions" aria-label="Lecciones">${cards}</section>`;
    const module = unit || 'Verbo to be';
    const emblem = unit === 'Bedroom' ? 'bed' : unit === 'Animals' ? 'frog' : unit ? lessonArtwork[lessons[0].id] : 'radio';
    const remaining = ranked.filter(lesson => !progressByLesson.get(lesson.id).finished).length;
    const moduleOpen = openModules.length ? openModules.some(element => element.open && element.dataset.module === module) : groupIndex === 0;
    return `<details class="mission-module armor" data-module="${module}" ${moduleOpen ? 'open' : ''}><summary><span class="module-emblem">${artwork(emblem)}</span>
      <span><strong>${module}</strong><small>${remaining ? `${remaining} por terminar` : 'Completado'}</small></span>${icon('down', 22)}</summary>
      <div class="subject-missions">${cards}</div></details>`;
  }).join('')}
  `;
}

function renderTopic() {
  const lesson = route.lesson;
  const progress = studyLessonProgress(lesson.id);
  const selectedTab = document.querySelector(`[data-lesson-tabs=${lesson.id}] [aria-pressed=true]`)?.dataset.value ?? 'learn';
  const exams = EXAMS.filter(exam => exam.lesson === lesson.id);
  const bedroom = lesson.id === 'bedroom';
  const english = lesson.subject === 'ingles';
  const title = bedroom ? 'Bedroom' : lesson.label;
  const topicFacts = lesson.id === 'agua' ? [
    ['materials','Estados del agua','El agua puede estar en estado sólido (hielo), líquido o gaseoso (vapor).'],
    ['steam','Evaporación','El calor favorece que el agua líquida se evapore.'],
    ['rain','Condensación y lluvia','Al enfriarse, el vapor puede condensarse en gotas. Si las gotas crecen, caen como lluvia. Parte del agua vuelve a ríos y mares.']
  ] : [];
  const statsPath = `#/progreso?asignatura=${lesson.subject}&leccion=${lesson.id}`;
  const example = `<div class="lesson-example blue-panel"><span class="eyebrow">Ejemplo</span><p ${english ? 'lang="en"' : ''}>${lesson.guide[1]}</p>${bedroom ? '<div lang="en">Yes, I have.<br>No, I haven’t.</div>' : ''}</div>`;
  const guide = bedroom ? `<h2>8 palabras del dormitorio</h2><ul class="vocabulary-grid">${bedroomVocabulary.map(([word, art]) => `<li class="blue-panel" lang="en">${artwork(art)}<strong>${word}</strong></li>`).join('')}</ul>`
    : `<h2>Aprende con JARVIS</h2>${topicFacts.length ? `<div class="topic-facts">${topicFacts.map(([art, label, description]) => `<article class="blue-panel"><span>${artwork(art)}</span><div><h3>${label}</h3><p>${description}</p></div></article>`).join('')}</div>` : `<p>${lesson.guide[0]}</p>`}
    ${lesson.reading ? `<h3>${lesson.reading.title}</h3><div lang="es">${lesson.reading.text.map(line => `<p>${line}</p>`).join('')}</div>
      <button type="button" class="button secondary compact unit-play" data-action="english-audio" data-value="${lesson.reading.audio}">${icon('volume', 18)} Escuchar en castellano</button>` : ''}`;
  return `<section class="mission-heading topic-heading${bedroom ? ' centered' : ''} ${lessonLevelClass(progress)}">
    ${backLink(`#/${lesson.subject}`, subjectFor(lesson.subject).label, icon)}
    <h1>${title}</h1>${bedroom ? '<p class="eyebrow mission-rule">Vocabulario</p>' : `<p>${lesson.scene}</p>`}
    ${renderLessonStatus(progress)}
    ${artwork(lessonArtwork[lesson.id], 'topic-heading-art')}
  </section>
  ${renderLessonProgress(progress)}
  ${renderLessonMission(lesson.mission)}
  ${lesson.positions ? `<details class="english-guide">
    <summary>Aprende las posiciones</summary>
    <div class="english-guide-body">${renderPositionGuide(lesson)}</div>
  </details>` : `<div class="lesson-tabs" data-lesson-tabs="${lesson.id}">
    <div class="mission-tabs" role="group" aria-label="Contenido de la lección">
      ${[['learn','Aprende'],['example','Ejemplo']].map(([id,label]) => `<button type="button" data-action="lesson-tab" data-value="${id}" aria-pressed="${id === selectedTab}">${label}</button>`).join('')}
    </div>
    <div data-lesson-panel="learn" ${selectedTab === 'learn' ? '' : 'hidden'}>${briefing(guide)}</div>
    <div data-lesson-panel="example" ${selectedTab === 'example' ? '' : 'hidden'}>${briefing(example)}</div>
  </div>`}
  ${renderLessonExercises(null, lesson.modes, progress, statsPath)}
  ${exams.map(exam => renderExamCard(exam, study.attempts, study.rounds, icon)).join('')}`;
}

function renderLessonComplete() {
  return `<p class="lesson-complete">${icon('check', 16)} Lección completada</p>`;
}

function renderEnglishLesson() {
  const progress = studyLessonProgress(ENGLISH_LESSON.id);
  return `${renderEnglishIntro(lessonLevelClass(progress), renderLessonStatus(progress))}
    ${renderLessonProgress(progress)}
    ${renderLessonMission('Escucha el informe, practica cómo preguntar y responde por radio. Al final, di en voz alta un mensaje para JARVIS en el que cuentes quién eres y cómo estás.')}
    ${renderLessonExercises(null, Object.keys(ENGLISH_ACTIVITIES), progress, englishHistory)}`;
}

function renderLesson() {
  const { table, lesson } = route;
  const progress = studyLessonProgress(table);
  const totals = summarize(student.attempts.filter(attempt => attempt.table === table));
  return `
    <section class="mission-heading table-heading ${lessonLevelClass(progress)}">
      ${backLink(mathPath, 'Matemáticas', icon)}
      <h1>Tabla del <span>${table}</span></h1><p>Ayuda a los robots de Stark a organizar las piezas del taller.</p>
      ${renderLessonStatus(progress)}
      <div class="table-hologram" aria-hidden="true">${artwork(workshopArtwork(table))}<span>${table}</span></div>
    </section>
    ${renderLessonProgress(progress, table)}
    ${renderLessonMission(lesson.mission)}
    ${renderLessonExercises(table, lesson.modes, progress, `#/progreso?tabla=${table}`)}
    ${runnerLink(icon, table)}
    <details class="reference-panel armor"><summary>${icon('book', 23)} <span><strong>Tabla de referencia</strong><small>Ver las 10 multiplicaciones</small></span>${icon('down', 19)}</summary>
      <div class="reference-grid">${TABLES.map(factor => `<div><span>${table} × ${factor}</span><strong>${table * factor}</strong></div>`).join('')}</div>
    </details>
    <section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('chart')}</span><h2>PROGRESO DE ESTA TABLA</h2></div><a class="text-link" href="#/progreso?tabla=${table}&vista=historial">Ver historial</a></div>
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
    const solution = item ? item.solution : entry.challenge ? runnerQuestionSolution(entry) : `${left} × ${right} = ${entry.table * entry.factor}`;
    const lesson = LESSONS[entry.lesson]?.label ?? (english ? ENGLISH_LESSON.label : `Tabla del ${entry.table}`);
    const answer = typeof entry.answer === 'string' ? escapeText(entry.answer)
      : item ? describeEnglishAnswer(tieredItem(entry.mode, item, entry.choiceVersion ?? 0), entry.answer) : entry.answer;
    const mark = Number.isInteger(entry.score) ? `${entry.score}/100 · ` : '';
    return `<article class="history-row${english ? ' language-history' : ''}">
      <span class="result-icon ${entry.correct ? 'correct' : 'wrong'}" aria-label="${entry.correct ? 'Acierto' : 'Error'}">${icon(entry.correct ? 'check' : 'cross', 17)}</span>
      <div class="history-equation"><strong${english ? ' lang="en"' : ''}>${solution}</strong><small>${lesson} · ${LEVELS[(entry.level ?? 1) - 1]} · ${activityFor(entry.mode).label}${entry.challenge ? ` · ${challengeLabels[entry.challenge.type]}` : entry.mode === 'runner' ? ' · Selección' : ''}</small></div>
      <span class="history-answer ${entry.correct ? 'correct' : 'wrong'}">${mark}${entry.correct ? 'Acierto' : entry.answer === null ? 'Tiempo agotado' : `Respuesta: ${answer}`}</span>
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
  if (topicOptions.some(lesson => lesson.subject === MATH_SUBJECT.id)) {
    activityModes.add('mixed');
    activityModes.add('runner');
  }
  for (const exam of EXAMS) {
    if (topicOptions.some(lesson => lesson.id === exam.lesson)) exam.stages.forEach(stage => activityModes.add(stage.mode));
  }
  const activityOptions = [...activityModes].map(mode => [mode, activityFor(mode)]);
  const drills = new Map();
  for (const entry of entries.filter(entry => !entry.correct)) {
    const item = entry.item ? textItem(entry.mode, entry.item) : null;
    const label = item?.solution ?? `${entry.table} × ${entry.factor}`;
    const path = exercisePath(entry.table, entry.mode === 'mixed' ? 'practice' : entry.mode);
    const key = `${path}:${entry.item ?? `${entry.table}:${entry.factor}`}`;
    const result = drills.get(key) ?? { label, path, misses: 0 };
    result.misses++;
    drills.set(key, result);
  }
  const missed = [...drills.values()].sort((a, b) => b.misses - a.misses);
  const subjectOptions = SUBJECTS.map(subject => `<option value="${subject.id}" ${filters.subject === subject.id ? 'selected' : ''}>${subject.label}</option>`).join('');
  return `<section class="mission-heading centered"><p class="eyebrow mission-rule">Registro de JARVIS</p><h1>Mi progreso</h1>${artwork('progress-terminal', 'progress-hero-art')}</section>
  <div class="stats-toolbar">
    <select aria-label="Asignatura" data-filter="subject"><option value="all">Todas las asignaturas</option>${subjectOptions}</select>
    <details class="stat-filters"${document.querySelector('.stat-filters')?.open ? ' open' : ''}><summary>${icon('sliders', 18)} Filtros</summary>
      <div class="filters blue-panel">
        <label>Lección<select data-filter="table"><option value="all">Todas las lecciones</option>${availableLessons.map(lesson => `<option value="${lessonFilterValue(lesson)}" ${filters.table === lessonFilterValue(lesson) ? 'selected' : ''}>${lesson.label}</option>`).join('')}</select></label>
        <label>Ejercicio<select data-filter="mode"><option value="all">Todos los ejercicios</option>${activityOptions.map(([value, info]) => `<option value="${value}" ${filters.mode === value ? 'selected' : ''}>${info.label}</option>`).join('')}</select></label>
        <label>Nivel<select data-filter="level"><option value="all">Todos los niveles</option>${LEVELS.map((label, index) => `<option value="${index + 1}" ${filters.level === String(index + 1) ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      </div>
    </details>
  </div>
  <div class="mission-tabs stats-tabs" role="group" aria-label="Vistas de progreso">${[['resumen','Resumen'],['evolucion','Evolución'],['historial','Historial']].map(([value,label]) =>
    `<button type="button" data-action="stats-tab" data-value="${value}" aria-pressed="${statsTab === value}">${label}</button>`).join('')}</div>
  ${statsTab === 'resumen' ? `
    <section class="stat-grid" aria-label="Resumen del historial">
      ${statCard('target', 'Precisión', totals.accuracy === null ? '—' : `${totals.accuracy}%`)}
      ${statCard('check', 'Aciertos', totals.correct, 'accent-green')}
      ${statCard('cross', 'Errores', totals.wrong, 'accent-red')}
      ${statCard('clock', 'Tiempo medio', seconds(totals.average))}
    </section>
    <div class="stats-totals blue-panel">${[['messages',totals.total,'respuestas'],['layers',totals.rounds,'rondas'],['trophy',career(entries).points,'puntos']].map(([symbol,value,label]) => `<div>${icon(symbol,18)} <b>${value}</b> ${label}</div>`).join('')}</div>
    <details class="mission-details"><summary>Ver más métricas ${icon('down',18)}</summary>
      <div class="stat-grid">
        ${statCard('clock', 'Mediana', seconds(totals.median))}
        ${statCard('bolt', 'Acierto más rápido', seconds(totals.fastest))}
        ${statCard('clock', 'Tiempo activo', totals.total ? seconds(totals.totalTime) : '—')}
        ${statCard('flame', 'Días de práctica', totals.days)}
        ${statCard('flame', 'Racha del filtro', `${streak(entries)} d`)}
      </div>
    </details>
    ${renderCareer()}
    <section class="section-block stats-review"><h2>${icon('target')} Para repasar</h2>
      ${missed.length ? `<div class="review-rows">${missed.slice(0,3).map(drill => renderReviewRow(drill)).join('')}</div>
        ${missed.length > 3 ? `<details class="mission-details"><summary>Ver más ${icon('down',18)}</summary><div class="review-rows">${missed.slice(3).map(drill => renderReviewRow(drill)).join('')}</div></details>` : ''}`
        : emptyState('target', 'Sin errores en este filtro', 'Los ejercicios que necesiten repaso aparecerán aquí.')}
    </section>
    ${renderLevelOverview(filters.subject, filters.table, true)}`
    : statsTab === 'evolucion' ? `<section class="section-block"><div class="section-heading"><h2>Evolución</h2><span class="sub-label">${totals.rounds} ${totals.rounds === 1 ? 'ronda' : 'rondas'}</span></div><div class="chart-card">${chartWindow(entries)}</div></section>`
      : `<section class="section-block"><div class="section-heading"><h2>Historial</h2><span class="sub-label">${totals.total} ${totals.total === 1 ? 'respuesta' : 'respuestas'}</span></div>
        ${entries.length ? renderHistory(entries.slice(filters.historyPage * perPage, (filters.historyPage + 1) * perPage)) : emptyState('book', historyKnown ? 'Sin resultados' : 'Historial por recuperar',
          'Aquí aparecerán las respuestas disponibles para este filtro.')}
        ${lastPage ? `<div class="pagination"><button class="button secondary compact" type="button" data-action="history-back" ${filters.historyPage ? '' : 'disabled'}>Anteriores</button><span>${filters.historyPage + 1} de ${lastPage + 1}</span><button class="button secondary compact" type="button" data-action="history-next" ${filters.historyPage === lastPage ? 'disabled' : ''}>Siguientes</button></div>` : ''}</section>`}`;

}

function saveRound(round, key = exerciseKey(round.table, round.mode), { cloud = true, attempt, result } = {}) {
  const previous = sync.device[key];
  if (!cloud && sameProgress(previous, round)) return;
  round.updated = timestamp();
  study.rounds[key] = round;
  if (attempt) study.attempts = mergeAttempts(study.attempts, [attempt]);
  if (result) study.runnerRecords = mergeRunnerRecords(study.runnerRecords, [result]);
  const data = {};
  if (cloud && key === RUNNER_KEY) data[result ? 'runnerResults' : 'runnerCheckpoints'] = round;
  if (cloud && key !== RUNNER_KEY) data.rounds = { [key]: round };
  if (attempt && key !== RUNNER_KEY) data.entries = [attempt];
  const medal = attempt && key !== RUNNER_KEY &&
    studyExerciseProgress(round.lesson ?? round.table, round.mode, study.attempts.filter(entry => entry.id !== attempt.id)).level !==
    studyExerciseProgress(round.lesson ?? round.table, round.mode).level;
  persist(data, { deviceRounds: { [key]: round }, priority: Boolean(result || medal || round.status === 'complete') });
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
  const input = document.querySelector('#math-choices button:enabled') ??
    document.querySelector('.stark-response:not([hidden]) #answer[aria-disabled="false"]');
  if (!input || menuOpen || selectors.dialog.open || document.hidden) return false;
  input.focus({ preventScroll: true });
  return true;
}

function pauseRound() {
  clearTimeout(deadlineTimer);
  clearInterval(countdownTicker);
  if (correction?.since != null) {
    correction.remaining = Math.max(0, correction.remaining - (performance.now() - correction.since));
    correction.since = null;
  }
  const round = currentRound();
  if (round?.status === 'question' && pauseSince !== null) {
    round.elapsed = activeTime(round);
    saveRound(round, undefined, { cloud: false });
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

function needsAnswerReview(round) {
  if (round?.status === 'wrong') return true;
  const score = round?.attempts.at(-1)?.score;
  return round?.status === 'correct' && Number.isInteger(score) && score < 100;
}

function resumeRound() {
  const round = currentRound();
  if (!round || document.hidden || selectors.dialog.open || menuOpen || pendingExpert?.round === round) return;
  if (needsAnswerReview(round)) {
    const id = round.attempts.at(-1)?.id;
    if (!correction || correction.id !== id) correction = { id, remaining: ANSWER_REVIEW_MS, since: null };
    correction.since ??= performance.now();
    return;
  }
  if (round.status !== 'question' || pauseSince !== null) return;
  pauseSince = performance.now();
  const limit = isTextMode(round.mode) ? null : mathTimeLimit(round.settings);
  if (limit !== null) {
    deadlineTimer = setTimeout(() => checkMathDeadline(round), limit - activeTime(round));
    countdownTicker = setInterval(() => paintMathCountdown(round), 50);
  }
}

function correctionTime(round) {
  if (!needsAnswerReview(round)) return 0;
  if (!correction || correction.id !== round.attempts.at(-1)?.id) return ANSWER_REVIEW_MS;
  const elapsed = correction.since === null ? 0 : performance.now() - correction.since;
  return Math.max(0, correction.remaining - elapsed);
}

function paintCorrection(round) {
  const button = selectors.view.querySelector('[data-action="next"], #stark-action');
  if (!button) return;
  const remaining = Math.ceil(correctionTime(round) / 1000);
  const label = remaining ? `Siguiente en ${remaining} s` : 'Siguiente';
  const text = button.querySelector('span');
  if (text.textContent !== label) text.textContent = label;
  button.disabled = Boolean(remaining);
}

function ensureRound() {
  const key = exerciseKey(route.table, route.mode);
  if (!study.rounds[key] || !isCurrentPracticeRound(key, study.rounds[key])) {
    // A route may be opened directly. Only an action or answer makes it a cloud change.
    study.rounds[key] = createRound(route.table, route.mode, configFor(route.table, route.mode), undefined, study.attempts, { preview: isReview(), medals: study.medals });
  }
  const round = study.rounds[key];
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
  const levelLabel = round.review ? 'Repaso' : LEVELS[(round.level ?? 1) - 1];
  const header = `<div class="game-heading"><div><p class="eyebrow">${roundLabel}${mixed ? '' : ` · ${levelLabel}`}</p><h1>${mode.label}</h1></div></div>`;
  if (round.status === 'complete') {
    const lessonKey = round.lesson ?? round.table;
    const progress = mixed || exam ? null : studyExerciseProgress(lessonKey, round.mode);
    const previous = progress && studyExerciseProgress(lessonKey, round.mode, study.attempts.filter(entry => entry.round !== round.id));
    const earned = progress?.stages.filter((stage, index) => stage.passed && !previous.stages[index].passed) ?? [];
    const lessonMedals = earned.length ? studyLessonProgress(lessonKey) : null;
    const examStages = exam ? examProgress(exam, study.attempts, study.rounds, { unlockAll: isReview() }) : [];
    const nextStage = examStages.find(stage => stage.unlocked && !stage.passed);
    const passed = exam && totals.correct >= mode.goal;
    const nextLevel = progress && LEVELS[exerciseRoundLevel(configFor(round.table, round.mode), progress) - 1];
    const anotherRound = !progress?.finished;
    const roundMark = progress && !earned.length ? `<span class="medal round-check">${icon('check', 36)}</span>` : `<span class="medal">${artwork('study-medal')}</span>`;
    return `<section class="game-layout">${header}<div class="round-complete">${roundMark}<h2>${exam ? passed ? '¡ETAPA SUPERADA!' : '¡RONDA TERMINADA!' : '¡RONDA COMPLETADA!'}</h2>
      <p>${exam ? `${totals.correct}/${mode.count} aciertos · Objetivo ${mode.goal}/${mode.count}` : totals.correct === totals.total ? '¡Pleno de aciertos, Hugo!' : '¡Bien entrenado, Hugo! Sigue practicando a tu ritmo.'}</p>
      <div class="round-summary">${statCard('check','Aciertos',totals.correct,'accent-green')}${statCard('cross','Errores',totals.wrong,'accent-red')}${statCard('clock','Tiempo medio',seconds(totals.average))}</div>
      <p class="level-unlock">+${career(round.attempts).points} puntos${isReview() ? ' de prueba' : ` · Nivel global ${career(student.attempts).level}`}</p>
      ${earned.map(stage => `<p class="lesson-complete">${icon('check', 16)} ¡Has ganado la medalla ${stage.label}!</p>`).join('')}
      ${earned.filter(stage => lessonMedals.stages[stage.level - 1].passed).map(stage =>
        `<p class="lesson-complete">${icon('check', 16)} ¡Medalla ${stage.label} de la lección conseguida!</p>`).join('')}
      ${lessonMedals?.finished ? renderLessonComplete() : ''}
      ${earned.length && progress.level > previous.level ? `<p class="level-unlock">¡Ya puedes jugar en ${progress.label}!</p>` : ''}
      ${progress ? `<div class="round-medals">${renderExerciseMedals(progress, round.table)}</div>` : ''}
      ${round.mode === 'dialogue' ? '<p class="english-wrap-up">Envía un mensaje de voz imaginario a JARVIS. Usa <b lang="en">Hi, I’m …</b> y <b lang="en">I am …</b> para decir tu nombre y cómo estás.</p>' : ''}
      <div class="complete-actions">
        ${anotherRound && !exam && text && totals.wrong ? `<button class="button primary" type="button" data-action="english-review">${icon('target', 18)} Repasar errores</button>` : ''}
        ${passed && nextStage && nextStage.mode !== round.mode ? `<button class="button primary" type="button" data-action="exam-stage" data-mode="${nextStage.mode}">Siguiente etapa</button>` : ''}
        ${anotherRound ? `<button class="button ${passed && nextStage || !exam && text && totals.wrong ? 'secondary' : 'primary'}" type="button" data-action="restart">${icon('refresh', 18)} ${exam ? 'Entrenar otra vez' : nextLevel ? `Jugar ${nextLevel}` : 'Nueva ronda'}</button>` : ''}
        <a class="button ${anotherRound ? 'secondary' : 'primary'}" href="${backPath}">${backLabel}</a>
      </div>
      <a class="text-link" href="${historyPath}">Ver historial del ejercicio</a>
    </div>${simulation ? renderSimulationAnswers(round, textItem, icon) : ''}</section>`;
  }
  if (text) {
    return `<section class="game-layout english-layout mission-training${lesson && lesson.subject !== 'ingles' ? ' science-training' : ''}">
      <h1 class="sr-only">${mode.label}</h1>
      <div id="game-progress" class="stark-progress"></div>
      <div id="game-panel" class="mission-question"></div>
      <a class="text-link stark-return" href="${backPath}">${backLabel}</a>
    </section>`;
  }
  return renderMathPractice({ title: mode.label, tables: mixed ? roundLabel : `${roundLabel} · ${levelLabel}`, backPath, backLabel, art: workshopArtwork(round.table),
    choicePractice: round.settings.choicePractice }, icon);
}

function drawQuestion({ focus = false } = {}) {
  const round = currentRound();
  if (!round || round.status === 'complete') return;
  const reviewingAnswer = needsAnswerReview(round);
  if (reviewingAnswer) resumeRound();
  if (isTextMode(round.mode)) {
    const panel = document.querySelector('#game-panel');
    if (!panel) return;
    const isQuestion = round.status === 'question';
    panel.dataset.feedback = isQuestion ? '' : round.status;
    const clock = round.settings.timer ? `<span class="game-timer" role="timer" aria-label="Tiempo transcurrido">${icon('clock', 17)} <strong id="elapsed">${duration(activeTime(round))}</strong></span>` : '';
    const level = round.review ? 'Repaso' : LEVELS[(round.level ?? 1) - 1];
    document.querySelector('#game-progress').innerHTML = `<div class="stark-progress-row"><span>Pregunta <strong>${round.index + 1} de ${round.questions.length}</strong>${route.exam ? '' : ` · ${level}`}</span>${clock}</div>${roundSegments(round)}`;
    const item = textItem(round.mode, round.questions[round.index]);
    const transcriptOpen = panel.dataset.item === item.id && panel.querySelector('.english-transcript')?.open;
    panel.innerHTML = renderEnglishQuestion(item, round, icon, LESSONS[round.lesson], studyActivity(round.mode));
    if (pendingExpert?.round === round) lockExpertAnswer();
    panel.dataset.item = item.id;
    const transcript = panel.querySelector('.english-transcript');
    if (transcriptOpen && transcript) transcript.open = true;
    if (reviewingAnswer) paintCorrection(round);
    if (focus) {
      if (!isQuestion) panel.querySelector('.english-feedback').scrollIntoView({ block: 'nearest', behavior: 'instant' });
      panel.querySelector(isQuestion ? '#english-prompt' : reviewingAnswer ? '.english-feedback' : '[data-action="next"]')?.focus({ preventScroll: true });
    }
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
  if (pendingExpert?.round === round) lockExpertAnswer();
  if (reviewingAnswer) paintCorrection(round);
  if (focus) {
    if ((round.status === 'wrong' || round.status === 'correct' && !round.advanceAt) && !menuOpen && !selectors.dialog.open && !document.hidden) {
      const feedback = document.querySelector('#feedback');
      feedback.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      feedback.focus({ preventScroll: true });
    } else {
      focusMathAnswer();
    }
  }
  clearTimeout(advanceTimer);
  if (round.status === 'correct' && round.advanceAt) {
    const index = round.index;
    advanceTimer = setTimeout(() => {
      if (currentRound() === round && round.index === index) nextQuestion();
    }, Math.max(0, round.advanceAt - Date.now()));
  }
}

function advanceRound(round) {
  clearTimeout(advanceTimer);
  correction = null;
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
  if (needsAnswerReview(round) && (document.hidden || menuOpen || selectors.dialog.open || correctionTime(round) > 0)) return;
  englishAudio.pause();
  advanceRound(round);
  if (isTextMode(round.mode)) window.scrollTo({ top: 0, behavior: 'instant' });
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
  if (round.status !== 'question' || round.settings.choicePractice || pendingExpert?.round === round) return;
  const limit = mathTimeLimit(round.settings);
  if (limit !== null && activeTime(round) >= limit) {
    gradeMathAnswer(round, round.draft);
    return;
  }
  const draft = key === 'Backspace' ? round.draft.slice(0, -1) : (round.draft + key).slice(0, maxAnswerDigits);
  if (draft === round.draft) return;
  round.draft = draft;
  updateMathEntry(round);
  saveRound(round, undefined, { cloud: false });
}

function pickMathChoice(value) {
  const round = currentRound();
  if (!mathPractice() || !round.settings.choicePractice || round.status !== 'question' || selectors.dialog.open || menuOpen) return;
  const question = round.questions[round.index];
  if (!mathChoices(question, round.table).includes(Number(value))) return;
  const limit = mathTimeLimit(round.settings);
  if (limit !== null && activeTime(round) >= limit) {
    gradeMathAnswer(round, round.draft);
    return;
  }
  round.draft = value;
  updateMathEntry(round);
  saveRound(round, undefined, { cloud: false });
}

function commitMathAnswer() {
  if (!mathPractice() || selectors.dialog.open || menuOpen) return;
  const round = currentRound();
  if (pendingExpert?.round === round) return;
  if (round.status === 'wrong' || round.status === 'correct' && !round.advanceAt) {
    nextQuestion();
  } else if (round.status === 'question') {
    const limit = mathTimeLimit(round.settings);
    if (round.draft !== '' || (limit !== null && activeTime(round) >= limit)) gradeMathAnswer(round, round.draft);
  }
}

async function gradeMathAnswer(round, value) {
  const question = round.questions[round.index];
  const { table = round.table, factor, flipped } = question;
  const answer = value === '' ? null : Number(value);
  const correct = answer === table * factor;
  const level = question.level ?? round.level ?? 1;
  round.draft = value;
  const result = { table, factor, flipped, level, answer, correct };
  if (level === 3) {
    result.score = numericReviewScore(correct);
    if (expertAvailable && !round.settings.choicePractice && !correct && answer !== null) {
      const index = round.index;
      const controller = new AbortController();
      const aiGrade = await requestExpertGrade(round, { table, factor, flipped, level, answer }, controller);
      if (controller.signal.aborted || currentRound() !== round || round.index !== index) return;
      if (aiGrade?.score === result.score) result.aiGrade = aiGrade;
    }
  }
  saveAttempt(round, result);
  drawQuestion({ focus: !correct || level === 3 });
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
  if (attempt.correct && !isTextMode(round.mode) && attempt.level !== 3) round.advanceAt = Date.now() + 1000;
  saveRound(round, undefined, { attempt });
}

function updateEnglishAnswer(action, value) {
  const round = currentRound();
  if (round?.status !== 'question') return;
  if (isWrittenPractice(round, textItem(round.mode, round.questions[round.index]))) return;
  const index = Number(value);
  const picked = Array.isArray(round.draft) ? round.draft : [];
  if (action === 'english-choice') round.draft = index;
  if (action === 'english-word') round.draft = [...picked, index];
  if (action === 'english-remove') round.draft = picked.filter(word => word !== index);
  saveRound(round, undefined, { cloud: false });
  drawQuestion();
  const focus = action === 'english-choice' ? `[data-action="english-choice"][data-value="${index}"]` :
    '[data-action="english-word"]:enabled, [data-action="english-check"]:enabled';
  document.querySelector(focus)?.focus({ preventScroll: true });
}

function lockExpertAnswer() {
  if (mathPractice()) {
    const console = selectors.view.querySelector('#math-console');
    for (const button of console.querySelectorAll('.stark-key, #stark-action')) button.disabled = true;
    console.querySelector('#stark-action span').textContent = 'Evaluando…';
    console.querySelector('#stark-announcement').textContent = 'JARVIS está revisando tu respuesta.';
    return;
  }
  const field = selectors.view.querySelector('#written-answer');
  const button = selectors.view.querySelector('[data-action="english-check"]');
  field.readOnly = true;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.textContent = 'Evaluando…';
  selectors.view.querySelector('#expert-wait').textContent = 'JARVIS está revisando tu respuesta.';
}

function cancelExpertEvaluation() {
  pendingExpert?.controller.abort();
  pendingExpert = undefined;
}


async function refreshExpertAvailability() {
  try {
    const response = await fetch('/api/evaluate-expert', { signal: AbortSignal.timeout(3000) });
    expertAvailable = response.ok && (await response.json()).enabled === true;
  } catch {
    expertAvailable = false;
  }
}
async function requestExpertGrade(round, submission, controller) {
  pauseRound();
  pendingExpert = { round, controller };
  lockExpertAnswer();
  try {
    const response = await fetch('/api/evaluate-expert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: `${round.id}:${round.index}`, mode: round.mode, ...submission }),
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8500)])
    });
    if (!response.ok) return null;
    const grade = await response.json();
    if (!validExpertFeedback(grade) || typeof grade.receipt !== 'string' || !/^[a-f0-9]{64}$/.test(grade.receipt)) return null;
    return grade;
  } catch {
    return null;
  } finally {
    if (pendingExpert?.controller === controller) pendingExpert = undefined;
  }
}

async function submitEnglishAnswer() {
  const round = currentRound();
  if (round?.status !== 'question' || pendingExpert?.round === round) return;
  const id = round.questions[round.index];
  const item = textItem(round.mode, id);
  const written = isWrittenPractice(round, item);
  const presented = written ? item : tieredItem(round.mode, item, round.choiceVersion ?? 0);
  const answer = round.draft;
  if (written ? !validWrittenAnswer(answer) : !validEnglishAnswer(presented, answer)) return;
  englishAudio.pause();
  const subject = studyActivity(round.mode)?.subject ?? 'ingles';
  let grade = written ? gradeWrittenAnswer(round.mode, item, answer) : { correct: correctEnglishAnswer(presented, answer) };
  if (expertAvailable && written && isAiExpertSubject(subject)) {
    const index = round.index;
    const controller = new AbortController();
    const aiGrade = await requestExpertGrade(round, { item: id, answer }, controller);
    if (controller.signal.aborted || currentRound() !== round || round.index !== index ||
        round.status !== 'question' || round.draft !== answer) return;
    if (aiGrade) grade = { aiGrade, score: aiGrade.score, correct: aiGrade.score >= WRITTEN_PASS };
  }
  saveAttempt(round, { subject, lesson: round.lesson, item: id, level: item.level, answer, ...grade,
    ...(!written && item.choices && round.choiceVersion ? { choiceVersion: round.choiceVersion } : {}) });
  if (round.status === 'correct' && studyActivity(round.mode)?.kind === 'simulation') nextQuestion();
  else drawQuestion({ focus: true });
}

function playEnglishAudio(clip) {
  englishAudio.src = `/assets/english/${clip}.mp3?v=british-slow-1`;
  englishAudio.playbackRate = currentRound()?.settings.audioRate ?? 1;
  englishAudio.play().catch(error => {
    if (error.name === 'AbortError') return;
    const transcript = document.querySelector('.english-transcript');
    if (transcript) transcript.open = true;
    showToast('No se pudo reproducir el audio');
  });
}

function renderView() {
  runner?.destroy();
  runner = null;
  if (route.page === 'runner') {
    document.body.classList.remove('math-training');
    selectors.view.dataset.page = route.page;
    const tables = route.table ? [route.table] : configFor(null, 'mixed').tables;
    runner = mountRunner(selectors.view, {
      tables, learning: () => runnerLearning(study.attempts,tables,Date.now()),
      saved: study.rounds[RUNNER_KEY], paused: () => menuOpen || selectors.dialog.open,
      audioSettings: () => configFor(null,'runner'),
      times: () => configFor(null,'runner').times ?? defaultRunnerTimes,
      cameraSettings: () => configFor(null,'runner').camera ?? defaultRunnerCamera,
      speedSetting: () => configFor(null,'runner').speedPercent ?? DEFAULT_RUNNER_SPEED,
      records: () => study.runnerRecords,
      icon,
      save(run, attempt, result, checkpoint = true) {
        saveRound(run, RUNNER_KEY, { cloud: checkpoint, attempt, result });
      }
    });
    return;
  }
  const renderer = { home: renderHome, math: renderMath, lesson: renderLesson, english: renderEnglishLesson, subject: renderSubject, topic: renderTopic, exams: renderExams, exam: () => renderExamPath(route.exam, study.attempts, study.rounds, icon, isReview()), exercise: renderExercise, stats: renderStats }[route.page];
  document.body.classList.toggle('math-training', Boolean(mathPractice()));
  selectors.view.dataset.page = route.page;
  selectors.view.innerHTML = renderer();
  if (route.page === 'exercise') {
    resumeRound();
    drawQuestion({ focus: !isTextMode(currentRound().mode) });
  }
}

function navigate() {
  cancelExpertEvaluation();
  runner?.destroy();
  runner = null;
  if (!ready) {
    renderSignIn();
    return;
  }
  if (reviewOrigin || history.state?.reviewOrigin) {
    history.replaceState(reviewOrigin ? { reviewOrigin } : null, '');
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
    const stage = exam && examProgress(exam, study.attempts, study.rounds, { unlockAll: isReview() }).find(entry => entry.id === activityId && entry.unlocked);
    if (!exam) route = { page: 'exams' };
    else if (stage) route = { page: 'exercise', subject: 'ingles', exam, lesson: LESSONS[exam.lesson], table: null, mode: stage.mode };
    else {
      route = { page: 'exam', exam };
      if (activityId) history.replaceState(null, '', examPath(exam));
    }
  } else if (hash === mathPath) {
    route = { page: 'math', subject: MATH_SUBJECT.id };
  } else if (hash === RUNNER_PATH) {
    const table = Number(new URLSearchParams(query).get('tabla'));
    route = { page: 'runner', subject: MATH_SUBJECT.id, table: TABLES.includes(table) ? table : null };
  } else if (hash === mixedPath) {
    mathTab = 'combinada';
    if (!study.rounds[exerciseKey(null, 'mixed')] && !configFor(null, 'mixed').tables.length) {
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
    statsTab = params.has('ejercicio') || params.get('vista') === 'historial' ? 'historial' : 'resumen';
    const mode = params.get('ejercicio');
    const selectedLesson = params.get('leccion');
    const selectedSubject = params.get('asignatura');
    const selectedTable = params.get('tabla');
    filters.subject = subjectFor(selectedSubject)?.id ?? studyActivity(mode)?.subject ??
      (selectedLesson === ENGLISH_LESSON.id || isEnglishMode(mode) ? 'ingles' : TABLES.includes(Number(selectedTable)) || Object.hasOwn(EXERCISES, mode) ? MATH_SUBJECT.id : 'all');
    const historyLesson = SUBJECTS.flatMap(info => info.lessons).find(lesson => lesson.id === selectedLesson);
    filters.table = historyLesson ? lessonFilterValue(historyLesson) :
      TABLES.includes(Number(selectedTable)) ? selectedTable : studyActivity(mode)?.lesson ?? 'all';
    filters.mode = isTextMode(mode) || Object.hasOwn(EXERCISES, mode) || mode === 'runner' ? mode : 'all';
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

function openDialog(title, body, { style = '', art } = {}) {
  runner?.pause();
  pauseRound();
  const dialog = selectors.dialog;
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  dialog.dataset.style = style;
  dialog.innerHTML = `<div class="dialog-inner armor"><div class="dialog-heading">${art ? artwork(art, 'dialog-art') : ''}<h2 id="dialog-title">${title}</h2><button class="stark-control" data-action="close-dialog" type="button" aria-label="Cerrar diálogo">${icon('cross')}</button></div>${body}</div>`;
  if (dialog.open) dialog.querySelector('.dialog-heading button').focus();
  else dialog.showModal();
}

function toggleReview() {
  runner?.destroy();
  runner = null;
  pauseRound();
  clearTimeout(advanceTimer);
  if (isReview()) {
    study = student;
    history.replaceState(null, '', reviewOrigin);
    reviewOrigin = undefined;
    document.body.classList.remove('review-mode');
    navigate();
    sync.schedule();
    showToast('Modo de estudio restaurado');
    return;
  }
  reviewOrigin = location.hash || '#/';
  study = practiceProfile();
  document.body.classList.add('review-mode');
  history.replaceState(null, '', '#/');
  navigate();
  showToast('Administrador activo · rondas de prueba');
}

function settingsSwitch(name, label, checked, description = '') {
  const id = `switch-${name}`;
  return `<label class="switch-label">
    <span><span id="${id}-label">${label}</span>${description ? `<small id="${id}-description">${description}</small>` : ''}</span>
    <span class="settings-switch">
      <input type="checkbox" role="switch" name="${name}" aria-labelledby="${id}-label" ${description ? `aria-describedby="${id}-description"` : ''} ${checked ? 'checked' : ''}>
      <span class="switch-track" aria-hidden="true"></span>
      <span class="switch-status" aria-hidden="true"><span>Desactivado</span><span>Activado</span></span>
    </span>
  </label>`;
}

function medalEditorTargets(subject) {
  return `<option value="">Elige qué quieres editar</option>
    <option value="subject:${subject.id}">Toda la asignatura</option>
    ${subject.lessons.map(lesson => `<optgroup label="${lesson.label}">
      <option value="lesson:${lesson.id}">Lección: ${lesson.label}</option>
      ${lesson.modes.map(mode => `<option value="${exerciseKey(lesson.table, mode)}">${activityFor(mode).label}</option>`).join('')}
    </optgroup>`).join('')}`;
}

function updateMedalEditorSummary(form) {
  const { medalSubject, medalTarget } = form.elements;
  const summary = form.querySelector('#admin-medals-current');
  const subject = subjectFor(medalSubject.value);
  const key = medalTarget.value;
  const exercises = subject.lessons.flatMap(lesson => lesson.modes
    .filter(mode => key === 'subject:' + subject.id || key === 'lesson:' + lesson.id || key === exerciseKey(lesson.table, mode))
    .map(mode => exerciseProgress(student.attempts, lesson.table ?? lesson.id, mode, student.medals)));
  if (exercises.length === 1) {
    const earned = exercises[0].stages.filter(stage => stage.passed);
    summary.textContent = `Medallas actuales: ${earned.length} de 3${earned.length ? ' · ' + earned.map(stage => stage.label).join(', ') : ''}.`;
  } else if (exercises.length) {
    const totals = LEVELS.map((label, index) => `${label}: ${exercises.filter(exercise => exercise.stages[index].passed).length}/${exercises.length}`);
    summary.textContent = `Medallas por ejercicio · ${totals.join(' · ')}.`;
  } else summary.textContent = '';
}

function showMedalEditor() {
  if (!isReview()) return;
  const subject = subjectFor(route.subject) ?? SUBJECTS[0];
  openDialog('Editar progreso de Hugo', `<form id="admin-medals-form">
    <p class="dialog-caption">Otorga o ajusta medallas de estudio. Las respuestas y los puntos del historial se conservan.</p>
    <label>Asignatura<select name="medalSubject">${SUBJECTS.map(item =>
      `<option value="${item.id}" ${item.id === subject.id ? 'selected' : ''}>${item.label}</option>`).join('')}</select></label>
    <label>Qué quieres editar<select name="medalTarget" required>${medalEditorTargets(subject)}</select></label>
    <p class="dialog-caption" id="admin-medals-current" aria-live="polite"></p>
    <label>Medallas otorgadas<select name="medalLevel" required>
      <option value="">Elige el avance</option><option value="0">Sin medallas</option>
      ${LEVELS.map((label, index) => `<option value="${index + 1}">Hasta ${label} · ${index + 1} de 3</option>`).join('')}
      <option value="history">Usar el historial de respuestas</option>
    </select></label>
    <p class="dialog-caption">Las próximas rondas contarán desde el avance que guardes. Puedes volver a calcularlo con el historial.</p>
    <label>Código de administrador<input name="medalCode" type="password" maxlength="512" autocomplete="off" required></label>
    <p class="dialog-caption" id="admin-medals-status" role="status"></p>
    <div class="dialog-actions"><button class="button primary" type="submit">${icon('check',22)} Guardar progreso</button>
      <button class="button secondary" type="button" data-action="settings">Volver a Ajustes</button></div>
  </form>`, { style: 'settings' });
}

async function submitMedalEditor(form) {
  if (!isReview()) return;
  const button = form.querySelector('[type="submit"]');
  if (button.disabled) return;
  const { medalLevel, medalTarget, medalCode } = form.elements;
  const status = form.querySelector('#admin-medals-status');
  status.textContent = 'Guardando…';
  button.disabled = true;
  try {
    await sync.saveMedalEdit(medalTarget.value, medalLevel.value === 'history' ? null : Number(medalLevel.value), medalCode.value);
    medalCode.value = '';
    updateMedalEditorSummary(form);
    status.textContent = 'Progreso guardado en este dispositivo. Se sincronizará al salir del modo Administrador.';
  } catch (error) {
    status.textContent = error.message || 'No se pudo guardar el progreso. Inténtalo otra vez.';
  } finally {
    button.disabled = false;
  }
}

function showSettings() {
  const subject = subjectFor(route.subject);
  const exam = route.exam ?? (route.page === 'exams' ? EXAMS[0] : null);
  const mode = route.page === 'runner' ? 'runner' : route.page === 'exercise' ? route.mode : exam?.stages[0]?.mode
    ?? route.lesson?.modes[0] ?? (route.page === 'math' ? 'mixed' : subject?.lessons[0]?.modes[0]) ?? 'mixed';
  const table = isTextMode(mode) || ['mixed','runner'].includes(mode) ? null : route.table ?? route.lesson?.table ?? 1;
  const selected = `${table ?? ''}:${mode}`;
  const option = (value, label) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${label}</option>`;
  const groups = SUBJECTS.map(({ id, label, lessons }) => {
    const options = lessons.flatMap(lesson => lesson.modes.map(mode =>
      option(`${lesson.table ?? ''}:${mode}`, `${lesson.label} · ${activityFor(mode).label}`)));
    if (id === MATH_SUBJECT.id) options.unshift(option(':mixed', 'Práctica combinada'),option(':runner', RUNNER_NAME));
    return `<optgroup label="${label}">${options.join('')}</optgroup>`;
  });
  for (const entry of EXAMS) {
    const options = entry.stages.map(stage => option(`:${stage.mode}`, stage.label));
    groups.push(`<optgroup label="Examen · ${entry.title}">${options.join('')}</optgroup>`);
  }
  openDialog('Ajustes', `<section class="review-setting blue-panel">
      ${settingsSwitch('administrator', 'Modo Administrador', isReview(), 'Las rondas de prueba se quedan en esta pestaña.')}
      ${isReview() ? `<button class="button secondary compact" type="button" data-action="admin-medals">${icon('trophy',18)} Editar progreso de Hugo</button>` : ''}
    </section>
    <div class="settings-picker">
      <label for="settings-exercise">Ejercicio</label>
      <select id="settings-exercise" name="exercise">${groups.join('')}</select>
    </div>
    <div id="exercise-settings">${renderExerciseSettings(mode, table)}</div>`, { style: 'settings' });
}

function renderExerciseSettings(mode, table) {
  if (mode === 'runner') {
    const config = configFor(null,mode);
    const times = config.times ?? defaultRunnerTimes;
    const camera = config.camera ?? defaultRunnerCamera;
    return `<form id="settings-form" data-mode="runner">
      <h3>Segundos por cruce</h3>
      <div class="runner-time-settings">${LEVELS.map((label,index)=>`<label>${label}<input type="number" name="runner-seconds"
        value="${times[index]}" min="1" max="${MAX_RUNNER_SECONDS}" step="1" inputmode="numeric" required></label>`).join('')}</div>
      <p class="runner-time-note">Se aplica al iniciar una nueva partida.</p>
      <h3>Audio de la carrera</h3>
      ${settingsSwitch('effects', 'Efectos de sonido', config.effects, 'Portales, pods, obstáculos y combates.')}
      ${settingsSwitch('voices', 'Voces de la carrera', config.voices, 'Avisos de batalla y celebraciones de los aciertos.')}
      <h3>Cámara y velocidad</h3>
      <div class="runner-time-settings runner-camera-settings">
        <label>Inclinación (°)<input type="number" name="camera-angle" step="any" value="${camera.angle}" required></label>
        <label>Zoom inicial (%)<input type="number" name="camera-zoom" inputmode="numeric" min="${runnerCameraRange.zoom.min}" max="${runnerCameraRange.zoom.max}" step="1" value="${camera.zoom}" required></label>
        <label>Velocidad (%)<input type="number" name="runner-speed" inputmode="numeric" min="${RUNNER_SPEED_RANGE.min}" max="${RUNNER_SPEED_RANGE.max}" step="1" value="${config.speedPercent ?? DEFAULT_RUNNER_SPEED}" required></label>
      </div>
      <p class="runner-time-note">Guarda tus valores para las próximas carreras. La velocidad se aplica al iniciar una partida.</p>
      <div class="dialog-actions"><button class="button primary" type="submit">${icon('check',22)} Guardar ajustes</button></div>
    </form>`;
  }
  const mixed = mode === 'mixed';
  const english = isTextMode(mode);
  const config = configFor(table, mode);
  const active = study.rounds[exerciseKey(table, mode)];
  const examActivity = studyActivity(mode)?.exam ? studyActivity(mode) : null;
  const simulation = examActivity?.kind === 'simulation';
  const unlocked = isReview() ? LEVELS.length : english && !examActivity
    ? studyExerciseProgress(studyActivity(mode)?.lesson ?? ENGLISH_LESSON.id, mode).level : 1;
  const difficulty = examActivity || (!english && !isReview()) ? '' : `<label>Dificultad<select name="difficulty"><option value="auto" ${!config.difficulty || config.difficulty === 'auto' ? 'selected' : ''}>Según tu progreso</option>${LEVELS.map((label, index) => {
    const value = String(index + 1);
    return `<option value="${value}" ${config.difficulty === value ? 'selected' : ''} ${index + 1 > unlocked ? 'disabled' : ''}>${label}</option>`;
  }).join('')}</select></label>`;
  const canRestart = active && active.status !== 'complete' && (english || route.page !== 'math');
  const opts = (list, current) => list.map(number => `<option value="${number}" ${current === number ? 'selected' : ''}>${number}</option>`).join('');
  return `<form id="settings-form" data-mode="${mode}" ${table ? `data-table="${table}"` : ''}>
      <h3>La ronda</h3>
      <div class="form-grid">
        <label class="settings-count">Número de preguntas<select name="count">${opts(examActivity ? [examActivity.count] : english ? (isCoreEnglishMode(mode) ? [4, 6, 8] : [2, 3]) : [5, 10, 15, 20, 25, 30], config.count)}</select></label>
        ${english ? `<label>Orden de preguntas<select name="order"><option value="random" ${config.order === 'random' ? 'selected' : ''}>Al azar</option><option value="ordered" ${config.order === 'ordered' ? 'selected' : ''}>En orden</option></select></label>` : ''}
        ${isEnglishMode(mode) ? `<label>Velocidad del audio<select name="audioRate">
          ${[[.75, 'Muy lenta'], [1, 'Lenta'], [1.15, 'Un poco más rápida']].map(([value, name]) => `<option value="${value}" ${(config.audioRate ?? 1) === value ? 'selected' : ''}>${name}</option>`).join('')}
        </select></label>` : ''}
        ${difficulty}
        ${english ? '' : `<label>Desde<select name="min">${opts(TABLES, config.min)}</select></label>
        <label>Hasta<select name="max">${opts(TABLES, config.max)}</select></label>`}
      </div>
      ${examActivity ? '' : settingsSwitch('choicePractice', english ? 'Tres opciones en Experto' : 'Elegir entre tres resultados',
        config.choicePractice === true, english ? 'Para ejercicios de selección. Puedes volver a escribir en una ronda nueva.' : 'Las opciones se acercan al resultado al subir de nivel.')}
      ${english ? '' : settingsSwitch('swap', 'Alternar el orden de los factores', config.swap)}
      ${english && !simulation ? `<h3>Ayudas</h3>
        ${settingsSwitch('hints', 'Ofrecer ayudas', config.hints !== false)}
        ${settingsSwitch('shuffleChoices', 'Mezclar las opciones', config.shuffleChoices !== false)}
        ${settingsSwitch('explanations', 'Explicar la respuesta', config.explanations !== false)}` : ''}
      <h3>Tiempo</h3>
      ${settingsSwitch('timer', english ? 'Mostrar el cronómetro' : 'Activar temporizador', config.timer)}
      ${english ? '' : `<label class="math-time-setting"><span>Segundos por pregunta</span><input type="number" inputmode="numeric" name="timeoutSeconds" min="1" max="${MAX_MATH_SECONDS}" step="1" required value="${config.timeoutSeconds ?? DEFAULT_MATH_SECONDS}" ${config.timer ? '' : 'disabled'}></label>`}
      ${mixed || (active && active.status !== 'complete') ? `<div class="settings-note blue-panel">${icon('target',22)}<div>
        ${mixed ? '<p>Cada tabla elegida aparece al menos una vez por ronda.</p>' : ''}
        ${active && active.status !== 'complete' ? '<p>Estos ajustes se aplicarán al comenzar una ronda nueva.</p>' : ''}</div></div>` : ''}
      <p class="form-error" id="settings-error" role="alert"></p>
      <div class="dialog-actions"><button class="button primary" type="submit">${icon('check',22)} Guardar ajustes</button>${canRestart ? '<button class="button secondary" type="submit" name="restart" value="true">Guardar y empezar otra ronda</button>' : ''}</div>
    </form>`;
}

function cloudDetails() {
  const { last, next, pending = 0, available, advanced = 0, limits = { limit: 1500 }, usage } = syncDetails ?? {};
  return {
    last: last ? fullDate.format(last) : 'Aún no sincronizado',
    next: next ? fullDate.format(next) : 'Sin intento programado',
    pending: String(pending),
    available: ({ offline: 'Sin conexión', suspended: 'En pausa', budget: 'Escrituras en pausa', error: 'Temporalmente no disponible' })[syncState] ??
      (available ? 'Disponible' : 'Por comprobar'),
    budget: `${advanced} de ${limits.limit} operaciones avanzadas estimadas`,
    usage: `${usage?.simple ?? 0} lecturas y ${((usage?.bytes ?? 0) / 1e6).toFixed(2)} MB de este navegador`
  };
}

function showProfile() {
  const legacy = tokenPattern.test(readLegacy('token', ''));
  openDialog('Perfil de Hugo', `
    <div class="profile-identity"><span class="profile-medal">${artwork('identity-badge')}<b>H</b>${reactor(true)}</span><div><strong>Hugo</strong><p>Perfil de estudio</p></div></div>
    <div class="profile-status blue-panel" data-sync="${syncState}">${icon('cloud',35)}<div><strong>Progreso en la nube</strong><p data-sync-label aria-live="polite">${statusText()}</p></div></div>
    <p class="dialog-caption">${historyKnown ? 'Tu práctica se guarda aquí y se sincroniza cuando la nube está disponible.' :
      'Todavía no podemos mostrar tu historial de Hugo. Puedes practicar y guardar aquí tus resultados.'}</p>
    <dl class="cloud-details blue-panel">
      ${Object.entries({ last: 'Última sincronización', pending: 'Cambios pendientes', next: 'Próximo intento', available: 'Nube' })
        .map(([key, label]) => `<div><dt>${label}</dt><dd data-cloud-field="${key}">${cloudDetails()[key]}</dd></div>`).join('')}
    </dl>
    <details class="dialog-caption"><summary>Consumo estimado</summary>
      <p data-cloud-field="budget">${cloudDetails().budget}</p><p data-cloud-field="usage">${cloudDetails().usage}</p>
    </details>
    <div class="dialog-actions">
      <button class="button primary" type="button" data-action="sync-now">${icon('refresh',23)} Sincronizar ahora</button>
      <button class="button secondary" type="button" data-action="export-progress">Exportar cambios pendientes</button>
    </div>
    ${legacy ? '<button class="button secondary compact" type="button" data-action="import-progress">Importar progreso de este dispositivo</button>' : ''}
    <button class="profile-close text-link" type="button" data-action="close-dialog">Cerrar</button>`, { style: 'profile', art: 'identity-badge' });
}

async function restoreProfile(button) {
  if (isReview()) return;
  const old = readLegacy('token', '');
  if (!tokenPattern.test(old)) return;
  button.disabled = true;
  try {
    const localEntries = mergeAttempts(readLegacy(`history:${old}`, []), Object.values(readLegacy(`outbox:${old}`, {}))).filter(validAttempt);
    const oldRounds = Object.fromEntries(Object.entries(readLegacy('rounds', {})).filter(([key, round]) =>
      Number.isSafeInteger(round.updated) && (!student.rounds[key] || student.rounds[key].updated < round.updated)));
    const oldSettings = Object.fromEntries(Object.entries(readLegacy('settings', {})).filter(([key]) => !student.settings[key]).map(([key, config]) => [key, { config, updated: 1 }]));
    for (let start = 0; start < localEntries.length; start += 100) {
      await sync.enqueue({ entries: localEntries.slice(start, start + 100) });
    }
    await sync.enqueue({ legacyCode: old, rounds: oldRounds, settings: oldSettings }, { priority: true });
    if (await sync.run({ manual: true, refresh: true })) {
      for (const key of ['token', 'settings', 'rounds', `history:${old}`, `outbox:${old}`, `cursor:v3:${old}`]) localStorage.removeItem(prefix + key);
    }
    selectors.dialog.close();
    showToast('Historial preparado para sincronizar');
    location.hash = '#/progreso';
  } catch {
    showToast('No se pudo completar la importación. Inténtalo más tarde.');
  } finally {
    button.disabled = false;
  }
}

function newRound(mode = route.mode, reviewItems, selectedTable = route.table) {
  cancelExpertEvaluation();
  pauseRound();
  englishAudio.pause();
  const table = mode === 'mixed' || isTextMode(mode) ? null : selectedTable;
  const config = configFor(table, mode);
  if (mode === 'mixed' && !config.tables.length) {
    location.hash = mathPath;
    return;
  }
  saveRound(createRound(table, mode, config, reviewItems, study.attempts, { preview: isReview(), medals: study.medals }));
  if (!isCurrentExercise(table, mode)) {
    enterExercise(exercisePath(table, mode));
  } else {
    renderView();
    document.querySelector('#answer, #english-prompt')?.focus({ preventScroll: true });
  }
}

function saveSettings(table, mode, config) {
  const key = exerciseKey(table, mode);
  if (sameProgress(study.settings[key]?.config, config)) return;
  study.settings[key] = { config, updated: timestamp() };
  persist({ settings: { [key]: study.settings[key] } }, { priority: true });
}

function updateMixedSelection(form) {
  const tables = new FormData(form).getAll('tables').map(Number);
  const config = { ...configFor(null, 'mixed'), tables };
  saveSettings(null, 'mixed', config);
  form.querySelector('.mixed-count').innerHTML = mixedMetrics(config);
  const selection = form.querySelector('.mixed-selection');
  selection.hidden = !config.tables.length;
  selection.querySelector('span').textContent = `Tablas ${tableList.format(config.tables.map(String))}`;
  form.querySelector('[type="submit"]').disabled = !tables.length;
}

document.addEventListener('pointerdown', () => {
  document.documentElement.setAttribute('data-pointer-focus', '');
}, { capture: true, passive: true });
document.addEventListener('keydown', () => {
  document.documentElement.removeAttribute('data-pointer-focus');
}, { capture: true });

document.addEventListener('click', async event => {
  const control = event.target.closest('button');
  if (!control) {
    const link = event.target.closest('a');
    if (link?.hasAttribute('data-exercise-link') && !event.defaultPrevented &&
        event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      if (link.dataset.newRound) newRound(link.dataset.newRound);
      else enterExercise(link.hash);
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
  if (action === 'settings') showSettings();
  if (action === 'admin-medals') showMedalEditor();
  if (action === 'close-dialog') selectors.dialog.close();
  if (action === 'stats-tab') {
    statsTab = value;
    renderView();
    document.querySelector(`[data-action="stats-tab"][data-value="${value}"]`)?.focus({ preventScroll: true });
  }
  if (action === 'math-tab') {
    mathTab = value;
    renderView();
    document.querySelector(`[data-action="math-tab"][data-value="${value}"]`)?.focus();
  }
  if (action === 'lesson-tab') {
    if (value !== 'learn') englishAudio.pause();
    const tabs = document.querySelector('[data-lesson-tabs]');
    for (const button of tabs.querySelectorAll('[data-action="lesson-tab"]')) button.setAttribute('aria-pressed', String(button.dataset.value === value));
    for (const panel of tabs.querySelectorAll('[data-lesson-panel]')) panel.hidden = panel.dataset.lessonPanel !== value;
  }
  if (action === 'mixed-all' || action === 'mixed-clear') {
    const form = control.form;
    for (const input of form.querySelectorAll('input[name="tables"]')) input.checked = action === 'mixed-all';
    updateMixedSelection(form);
  }
  if (action === 'exam-stage') {
    const activity = studyActivity(mode);
    const exam = EXAMS.find(entry => entry.id === activity?.exam);
    if (exam && examProgress(exam, study.attempts, study.rounds, { unlockAll: isReview() }).some(stage => stage.mode === mode && stage.unlocked)) {
      const current = study.rounds[exerciseKey(null, mode)];
      if (current?.status === 'complete') newRound(mode);
      else enterExercise(exercisePath(null, mode));
    }
  }
  if (action === 'restart') newRound();
  if (action === 'next') nextQuestion();
  if (action === 'math-choice') pickMathChoice(value);
  if (action === 'math-digit' || action === 'math-delete') {
    updateMathDraft(action === 'math-delete' ? 'Backspace' : value);
    if (event.detail > 0) focusMathAnswer();
  }
  if (action === 'math-commit') commitMathAnswer();
  if (action === 'english-choice' || action === 'english-word' || action === 'english-remove') updateEnglishAnswer(action, value);
  if (action === 'english-check') await submitEnglishAnswer();
  if (action === 'english-audio') playEnglishAudio(value);
  if (action === 'spaced-review') {
    const round = study.rounds[exerciseKey(null, mode)];
    if (!round || round.status === 'complete') {
      const due = englishReview(study.attempts, mode).due.slice(0, configFor(null, mode).count);
      if (due.length) newRound(mode, due);
    }
  }
  if (action === 'english-review') {
    const round = currentRound();
    const missed = [...new Set(round.attempts.filter(attempt => !attempt.correct).map(attempt => attempt.item))];
    newRound(round.mode, missed);
  }
  if (action === 'sync-now') await sync.run({ manual: true, refresh: true }).catch(() => sync.storageError());
  if (action === 'export-progress') {
    try {
      const file = new Blob([JSON.stringify(await sync.backup(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      Object.assign(document.createElement('a'), { href: url, download: 'h2o-progreso-pendiente.json' }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { showToast('No se pudo exportar la copia local.'); }
  }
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

document.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'admin-medals-form') {
    await submitMedalEditor(form);
    return;
  }
  if (form.id === 'mixed-form') {
    updateMixedSelection(form);
    newRound('mixed');
  }
  if (form.id !== 'settings-form') return;
  const { mode } = form.dataset;
  if (mode === 'runner') {
    const values = new FormData(form);
    const times = values.getAll('runner-seconds').map(Number);
    const camera = { angle:form.elements['camera-angle'].valueAsNumber, zoom:Number(values.get('camera-zoom')) };
    const speedPercent = Number(values.get('runner-speed'));
    if (!validRunnerTimes(times) || !validRunnerCamera(camera) || !validRunnerSpeed(speedPercent)) return;
    saveSettings(null,mode,{ effects:values.has('effects'), voices:values.has('voices'), times, camera, speedPercent });
    runner?.unlockAudio();
    selectors.dialog.close();
    showToast(isReview() ? 'Ajustes de prueba aplicados' : 'Ajustes guardados');
    return;
  }
  const english = isTextMode(mode);
  const table = mode === 'mixed' || english ? null : Number(form.dataset.table);
  const values = new FormData(form);
  const config = {
    ...configFor(table, mode),
    count: Number(values.get('count')), order: english ? values.get('order') : 'random', timer: values.has('timer')
  };
  if (values.has('choicePractice')) config.choicePractice = true;
  else delete config.choicePractice;
  if (english) Object.assign(config, {
    ...(form.elements.hints ? {
      hints: values.has('hints'), explanations: values.has('explanations'), shuffleChoices: values.has('shuffleChoices')
    } : {}),
    difficulty: values.get('difficulty') ?? 'auto',
    ...(isEnglishMode(mode) ? { audioRate: Number(values.get('audioRate')) } : {})
  });
  if (!english) {
    const seconds = Number(form.elements.timeoutSeconds.value);
    if (config.timer && !validMathSeconds(seconds)) {
      document.querySelector('#settings-error').textContent = `Escribe un número entero entre 1 y ${MAX_MATH_SECONDS} segundos.`;
      return;
    }
    Object.assign(config, { min: Number(values.get('min')), max: Number(values.get('max')), swap: values.has('swap'),
      timeoutSeconds: validMathSeconds(seconds) ? seconds : config.timeoutSeconds ?? DEFAULT_MATH_SECONDS });
    if (isReview()) config.difficulty = values.get('difficulty') ?? 'auto';
    if (config.min > config.max) {
      document.querySelector('#settings-error').textContent = 'El primer factor debe ser menor o igual que el último.';
      return;
    }
  }
  saveSettings(table, mode, config);
  selectors.dialog.close();
  if (event.submitter?.name === 'restart') newRound(mode, undefined, table);
  else if (route.page !== 'exercise') renderView();
  showToast(isReview() ? 'Ajustes de prueba aplicados' : 'Ajustes guardados');
});

document.addEventListener('input', event => {
  if (event.target.id !== 'written-answer') return;
  const round = currentRound();
  const value = event.target.value;
  if (round?.status !== 'question' || pendingExpert?.round === round || !validWrittenDraft(value) || round.draft === value) return;
  round.draft = value;
  selectors.view.querySelector('[data-action="english-check"]').disabled = !validWrittenAnswer(value);
  saveRound(round, undefined, { cloud: false });
});

document.addEventListener('change', event => {
  const { form, name, checked } = event.target;
  if (name === 'medalSubject' && form?.id === 'admin-medals-form') {
    form.elements.medalTarget.innerHTML = medalEditorTargets(subjectFor(event.target.value));
    updateMedalEditorSummary(form);
    form.querySelector('#admin-medals-status').textContent = '';
    return;
  }
  if (name === 'medalTarget' && form?.id === 'admin-medals-form') {
    updateMedalEditorSummary(form);
    form.querySelector('#admin-medals-status').textContent = '';
    return;
  }
  if (name === 'administrator' && event.target.closest('.review-setting')) {
    toggleReview();
    return;
  }
  if (event.target.id === 'settings-exercise') {
    const [table, mode] = event.target.value.split(':');
    document.querySelector('#exercise-settings').innerHTML = renderExerciseSettings(mode, table ? Number(table) : null);
    return;
  }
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
window.addEventListener('online', () => {
  refreshExpertAvailability();
  sync.run({ refresh: true }).catch(() => sync.storageError()).finally(() => sync.schedule());
});
window.addEventListener('offline', () => sync.schedule());
window.addEventListener('pagehide', () => {
  runner?.flush();
  pauseRound();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    runner?.flush();
    pauseRound();
  } else {
    resumeRound();
    focusMathAnswer();
  }
  sync.schedule();
});
setInterval(() => {
  const round = currentRound();
  const elapsed = document.querySelector('#elapsed');
  if (elapsed && round?.status === 'question') elapsed.textContent = duration(activeTime(round));
  if (needsAnswerReview(round)) paintCorrection(round);
}, 250);
// Reloading a review route must never create a live round for Hugo.
const previousReviewOrigin = history.state?.reviewOrigin;
if (typeof previousReviewOrigin === 'string' && previousReviewOrigin.startsWith('#')) {
  history.replaceState(null, '', previousReviewOrigin);
}
renderSignIn();
openCloud();
refreshExpertAvailability();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => { /* The study session still runs with locally saved progress. */ });
}
