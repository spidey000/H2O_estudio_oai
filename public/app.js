import { TABLES, SUBJECTS, EXERCISES, exerciseKey, createRound, summarize, dateKey, streak, validAttempt, lessonProgress, LEVELS } from './model.js';
import { ENGLISH_ACTIVITIES, ENGLISH_DEFAULTS, ENGLISH_LESSON, englishItem, validEnglishAnswer, correctEnglishAnswer, describeEnglishAnswer } from './english.js';
import { renderEnglishIntro, renderEnglishQuestion } from './english-view.js';

const icons = {
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 7h7M8.5 11h.01m3.49 0h.01m3.49 0h.01m-7.01 4h.01m3.49 0h.01m3.49 0v3m-7 0h.01m3.49 0h.01"/>',
  chart: '<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V4"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-3-1.6-5.3-3-7-.1 2-1 3-2 3 0-4-2-6.5-4-9 .25 4-1.5 6-3 8s-2 3.5-2 5c0 4 3 7 7 7Z"/><path d="M9 19c0-1.8 1.4-3 3-4.5 1.6 1.5 3 2.7 3 4.5a3 3 0 0 1-6 0Z"/>',
  sliders: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
  play: '<path d="m8 5 12 7-12 7Z" fill="currentColor"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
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
let toastTimer;
let menuOpen = false;
const expanded = new Set();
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
const isEnglishMode = mode => Object.hasOwn(ENGLISH_ACTIVITIES, mode);
const activityFor = mode => Object.hasOwn(EXERCISES, mode) ? EXERCISES[mode] : ENGLISH_ACTIVITIES[mode];
const lessonPath = table => `#/matematicas/tabla-${table}`;
const exercisePath = (table, mode) => {
  if (isEnglishMode(mode)) return `${englishPath}/${mode}`;
  return mode === 'mixed' ? mixedPath : `${lessonPath(table)}/${mode}`;
};
const currentRound = () => route.page === 'exercise' ? rounds[exerciseKey(route.table, route.mode)] : null;
const configFor = (table, mode) => settings[exerciseKey(table, mode)]?.config ?? (isEnglishMode(mode) ? ENGLISH_DEFAULTS : EXERCISES[mode].defaults);
const englishHistory = '#/progreso?asignatura=ingles&leccion=to-be';
const mixedCount = config => config.tables.length ? `${config.tables.length} ${config.tables.length === 1 ? 'tabla' : 'tablas'} · ${Math.max(config.count, config.tables.length)} preguntas` : 'Elige al menos una tabla';
const recent = () => [...attempts].sort((a, b) => b.at - a.at);
const lessonLink = (table, content, className = '') => `<a class="${className}" href="${lessonPath(table)}">${content}</a>`;
const statusText = () => ({
  loading: 'Conectando', synced: 'En la nube', local: 'Sin conexión',
  pending: 'Guardando…', error: 'Fallo de guardado'
})[syncState];

function mergeAttempts(...lists) {
  return [...new Map(lists.flat().map(attempt => [attempt.id, attempt])).values()];
}

function updateSync(status) {
  syncState = status;
  for (const badge of document.querySelectorAll('[data-sync-label]')) {
    badge.textContent = statusText();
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

async function openCloud() {
  let status = 503;
  try {
    status = await pullProgress(true);
  } catch {
    // The sign-in screen can retry temporary connection failures.
  }
  signedIn = status === 200;
  document.body.classList.toggle('locked', !signedIn);
  updateSync(signedIn ? 'synced' : status === 401 ? 'loading' : 'error');
  authMessage = status === 401 || signedIn ? '' : 'La nube no está disponible. Vuelve a intentarlo en unos instantes.';
  navigate();
  if (signedIn && tokenPattern.test(readLegacy('token', ''))) {
    showToast('Puedes importar tu historial anterior desde el perfil');
  }
}

function renderSignIn() {
  selectors.view.innerHTML = `<section class="hero sign-in"><div class="hero-art" aria-hidden="true"></div>
    <div class="hero-content"><h1>Laboratorio <span>Stark</span></h1>
    <p>Entra con el código de Hugo para continuar tus misiones en cualquier dispositivo.</p>
    <form id="login-form"><label>Código de acceso<input name="code" type="password" autocomplete="current-password" maxlength="256" required></label>
    <button class="button primary" type="submit">${icon('key', 18)} Entrar al laboratorio</button>
    <p class="form-error" id="login-error" role="alert">${authMessage}</p></form></div></section>`;
}

async function login(form) {
  const submit = form.querySelector('button');
  const error = form.querySelector('#login-error');
  submit.disabled = true;
  try {
    const response = await requestProgress({ body: { action: 'login', code: String(new FormData(form).get('code')).trim() } });
    if (!response.ok) {
      error.textContent = (await response.json()).error;
      return;
    }
    await openCloud();
  } catch {
    error.textContent = 'No se pudo conectar. Inténtalo otra vez.';
  } finally {
    submit.disabled = false;
  }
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

function renderSidebar() {
  const active = name => route.page === name ? ' active' : '';
  const current = name => route.page === name ? ' aria-current="page"' : '';
  const nearEnglish = route.subject === 'ingles';
  selectors.sidebar.innerHTML = `
    <div class="brand-row">
      <a class="brand" href="#/" aria-label="H2O Estudio, inicio"><img src="/mark.svg" alt="" width="42" height="42"><span><strong>H2O<span class="gold">.</span> ESTUDIO</strong><small>LABORATORIO STARK</small></span></a>
      <button class="icon-btn mobile-only" id="close-menu" type="button" aria-label="Cerrar menú">${icon('cross')}</button>
    </div>
    <nav class="navigation">

      <a class="nav-item${active('home')}" href="#/"${current('home')}>${icon('home', 19)}<span>Inicio</span></a>
      ${SUBJECTS.map(subject => `
        <button class="nav-item subject${route.subject === subject.id ? ' subject-active' : ''}" type="button" data-action="toggle-subject" data-subject="${subject.id}" aria-expanded="${expanded.has(subject.id)}" aria-controls="subject-${subject.id}">${icon(subject.icon, 19)}<span>${subject.label}</span>${icon(expanded.has(subject.id) ? 'down' : 'chevron', 15)}</button>
        <div class="nav-lessons" id="subject-${subject.id}" ${expanded.has(subject.id) ? '' : 'hidden'}>
          ${subject.id === 'ingles' ? subject.lessons.map(lesson => `<a class="nav-lesson section-link${nearEnglish ? ' active' : ''}" href="#/ingles/${lesson.id}"${current('english')}>${lesson.label}</a>`).join('') : `
            <a class="nav-lesson section-link${route.mode === 'mixed' ? ' active' : active('math')}" href="${mathPath}"${current('math')}>Tablas de multiplicar</a>
            ${subject.lessons.map(table => `<a class="nav-lesson${route.subject === 'matematicas' && route.table === table ? ' active' : ''}" href="${lessonPath(table)}"${route.subject === 'matematicas' && route.table === table ? ' aria-current="page"' : ''}><span class="nav-times">×</span> Tabla del ${table}</a>`).join('')}`}
        </div>`).join('')}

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
    english: ['Inglés'],
    exercise: route.subject === 'ingles' ? ['Inglés'] : route.mode === 'mixed' ? ['Matemáticas'] : ['Matemáticas', `Tabla del ${route.table}`],
    stats: ['Mi progreso']
  }[route.page];
  if (route.page === 'exercise') segments.push(activityFor(route.mode).label);
  selectors.topbar.innerHTML = `
    <div class="breadcrumbs">
      <button class="icon-btn mobile-only" type="button" id="open-menu" aria-label="Abrir menú" aria-expanded="${menuOpen}" aria-controls="sidebar">${icon('menu')}</button>
      ${segments.map((label, index) => {
        if (index === segments.length - 1) return `<span class="crumb-current">${label}</span>`;
        const path = route.subject === 'ingles' ? englishPath : index === 0 ? mathPath : lessonPath(route.table);
        return `<a class="crumb-parent" href="${path}">${label}</a><span class="crumb-chevron">${icon('chevron', 13)}</span>`;
      }).join('')}
    </div>
    <button class="sync-pill" type="button" data-action="profile" data-sync="${syncState}" title="Estado del guardado">${icon('cloud', 16)} <span data-sync-label>${statusText()}</span></button>`;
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
  const visited = new Set(attempts.filter(entry => TABLES.includes(entry.table)).map(entry => entry.table)).size;
  return `
    <section class="hero">
      <div class="hero-art" aria-hidden="true"></div>
      <div class="hero-content">
        <p class="eyebrow"><span class="signal-line"></span> LABORATORIO STARK</p>
        <h1>¡HOLA, <span>HUGO!</span></h1>
        <p>JARVIS tiene dos misiones para ti. ¿Por cuál empezamos?</p>
        <a class="button primary" href="${resumed ? exercisePath(resumed.table, resumed.mode) : '#/matematicas'}"${resumed ? ' data-exercise-link' : ''}>${icon(resumed ? 'play' : 'bolt', 19)} ${resumed ? 'Continuar misión' : 'Empezar misión'}</a>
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
      <a class="subject-tile subject-math" href="${mathPath}">${icon('calculator', 20)}<div><strong>Matemáticas</strong><span>10 tablas · robots de Stark</span></div></a>
      <a class="subject-tile subject-english" href="${englishPath}">${icon('language', 20)}<div><strong>Inglés</strong><span><i lang="en">To be</i> · 4 actividades</span></div></a>
    </section>
    <section class="section-block" aria-labelledby="tables-title">
      <div class="section-heading">
        <div class="section-title"><span class="section-icon">${icon('grid', 19)}</span><div><h2 id="tables-title">TABLAS DE MULTIPLICAR</h2></div></div>
        <div class="section-meta"><a class="text-link" href="${mathPath}">Combinar tablas</a><span class="sub-label">${visited} de 10 practicadas</span></div>
      </div>
      ${tableGrid()}
    </section>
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
      <button class="icon-btn" type="button" data-action="settings" data-mode="mixed" aria-label="Ajustes de Práctica combinada">${icon('sliders', 19)}</button>
    </div>
    <p class="mixed-caption">Elige las tablas que quieras mezclar en una ronda.</p>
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
    const questions = inProgress ? `${round.attempts.length}/${round.questions.length} respondidas` : `${config.count} preguntas`;
    return `<article class="exercise-card" data-activity="${mode}">
      <div class="exercise-card-top"><span class="section-icon">${icon(info.icon, 24)}</span><button class="icon-btn" type="button" data-action="settings" data-mode="${mode}" aria-label="Ajustes de ${info.label}" title="Ajustes">${icon('sliders', 19)}</button></div>
      ${info.skill ? `<p class="exercise-skill">${info.skill}</p>` : ''}
      <h3>${info.label}</h3><p>${info.description}</p>
      <div class="exercise-card-bottom"><span class="sub-label">${questions}</span><a class="button primary compact" href="${exercisePath(table, mode)}" data-exercise-link>${icon('play', 16)} ${inProgress ? 'Continuar' : 'Practicar'}</a></div>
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
    <p>${finished ? 'Has completado todos los hitos de esta lección.' : `Hito: ${Math.min(progress.distinct, progress.target)}/${progress.target} ${english ? 'preguntas' : 'factores'} distintos acertados · ${Math.min(progress.rounds, 2)}/2 rondas completas con aciertos`}</p>
  </section>`;
}

function renderLevelOverview(subject, table) {
  const lessons = [
    ...(subject !== 'matematicas' && ['all', ENGLISH_LESSON.id].includes(table) ? [{ id: ENGLISH_LESSON.id, label: ENGLISH_LESSON.label, path: englishPath }] : []),
    ...(subject !== 'ingles' ? TABLES.filter(value => table === 'all' || Number(table) === value).map(value => ({ id: value, label: `Tabla del ${value}`, path: lessonPath(value) })) : [])
  ];
  return `<section class="section-block level-overview"><h2>Niveles por lección</h2><ul>${lessons.map(lesson => {
    const progress = lessonProgress(attempts, lesson.id);
    return `<li><a href="${lesson.path}">${lesson.label}<strong data-level="${progress.level}">${progress.label}${progress.stages.every(stage => stage.passed) ? ' ✓' : ''}</strong></a></li>`;
  }).join('')}</ul></section>`;
}

function renderEnglishLesson() {
  const progress = lessonProgress(attempts, ENGLISH_LESSON.id);
  return `${renderEnglishIntro()}
    ${renderLevels(progress, true)}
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
    const item = english ? englishItem(entry.mode, entry.item) : null;
    const [left, right] = entry.flipped ? [entry.factor, entry.table] : [entry.table, entry.factor];
    const solution = english ? item.solution : `${left} × ${right} = ${entry.table * entry.factor}`;
    const lesson = english ? ENGLISH_LESSON.label : `Tabla del ${entry.table}`;
    const answer = english ? describeEnglishAnswer(item, entry.answer) : entry.answer;
    return `<article class="history-row${english ? ' language-history' : ''}">
      <span class="result-icon ${entry.correct ? 'correct' : 'wrong'}" aria-label="${entry.correct ? 'Acierto' : 'Error'}">${icon(entry.correct ? 'check' : 'cross', 17)}</span>
      <div class="history-equation"><strong${english ? ' lang="en"' : ''}>${solution}</strong><small>${lesson} · ${LEVELS[(entry.level ?? 1) - 1]} · ${activityFor(entry.mode).label}</small></div>
      <span class="history-answer ${entry.correct ? 'correct' : 'wrong'}">${entry.correct ? 'Acierto' : `Respuesta: ${answer}`}</span>
      <span class="history-time">${icon('clock', 15)} ${seconds(entry.ms)}</span>
      <time datetime="${new Date(entry.at).toISOString()}">${fullDate.format(entry.at)}</time>
    </article>`;
  }).join('')}</div>`;
}

let chartOffset = 0;
const tableOptions = selected => TABLES.map(table => `<option value="${table}" ${String(table) === selected ? 'selected' : ''}>Tabla del ${table}</option>`).join('');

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
  const scale = filters.metric === 'accuracy' ? 100 : Math.max(1, ...series.map(point => filters.metric === 'time' ? point.average ?? 0 : point.total));
  const formatter = monthly ? shortMonths : labels;
  const earliest = [...buckets.keys()].sort()[0];
  const older = earliest && earliest < dateKey(series[0].date, filters.period);
  const lastActive = series.findLastIndex(point => point.total);
  const active = lastActive === -1 ? series.length - 1 : lastActive;
  const describe = point => point.total
    ? `${point.correct} aciertos · ${point.wrong} errores · ${point.accuracy}% · ${seconds(point.average)} de media`
    : 'Sin respuestas';
  return `<div class="chart-toolbar">
      <div class="segments" aria-label="Agrupación">${[['day','Días'], ['month','Meses']].map(([value,label]) => `<button type="button" class="${filters.period === value ? 'chosen' : ''}" aria-pressed="${filters.period === value}" data-action="period" data-value="${value}">${label}</button>`).join('')}</div>
      <label class="sr-only" for="metric">Métrica</label><select id="metric" data-filter="metric">
        ${[['results','Aciertos y errores'], ['accuracy','Precisión'], ['time','Tiempo medio']].map(([value,label]) => `<option value="${value}" ${filters.metric === value ? 'selected' : ''}>${label}</option>`).join('')}
      </select>
    </div>
    <div class="chart" role="group" aria-label="Gráfica de ${monthly ? 'meses' : 'días'}">${series.map((point, index) => {
      const label = formatter.format(point.date);
      const note = describe(point);
      const bars = filters.metric === 'results'
        ? `<span class="bar good" style="--height:${point.correct * 100 / scale}%"></span><span class="bar bad" style="--height:${point.wrong * 100 / scale}%"></span>`
        : `<span class="bar gold-bar" style="--height:${(filters.metric === 'accuracy' ? point.accuracy ?? 0 : point.average ?? 0) * 100 / scale}%"></span>`;
      return `<button class="chart-column" type="button" aria-pressed="${index === active}" aria-label="${label}, ${note}" data-action="chart-point" data-label="${label}" data-note="${note}"><span class="bar-space">${bars}</span><span class="chart-day">${label}</span></button>`;
    }).join('')}</div>
    <p class="chart-detail" id="chart-detail" aria-live="polite"><strong>${formatter.format(series[active].date)}</strong><span>${describe(series[active])}</span></p>
    <div class="chart-footer"><div class="legend">${filters.metric === 'results' ? '<span class="legend-good">Aciertos</span><span class="legend-bad">Errores</span>' : `<span class="legend-gold">${filters.metric === 'accuracy' ? 'Porcentaje de aciertos' : 'Tiempo medio por respuesta'}</span>`}</div>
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
  const errors = new Map();
  for (const entry of entries.filter(entry => !entry.correct && TABLES.includes(entry.table))) {
    const key = `${entry.table} × ${entry.factor}`;
    errors.set(key, (errors.get(key) ?? 0) + 1);
  }
  const drills = [...errors].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const math = filters.subject !== 'ingles';
  const english = filters.subject !== 'matematicas';
  const activityOptions = [...(math ? Object.entries(EXERCISES) : []), ...(english ? Object.entries(ENGLISH_ACTIVITIES) : [])];
  return `<section class="page-intro lesson-intro stats-art"><p class="eyebrow">REGISTRO DE JARVIS</p><h1>MI <span>PROGRESO</span></h1><p>Consulta tus resultados por asignatura, lección o ejercicio.</p></section>
  <div class="filters">
  <label>Asignatura<select data-filter="subject"><option value="all">Todas</option>${SUBJECTS.map(subject => `<option value="${subject.id}" ${filters.subject === subject.id ? 'selected' : ''}>${subject.label}</option>`).join('')}</select></label>
  <label>Lección<select data-filter="table"><option value="all">Todas las lecciones</option>${math ? tableOptions(filters.table) : ''}${english ? `<option value="${ENGLISH_LESSON.id}" ${filters.table === ENGLISH_LESSON.id ? 'selected' : ''}>${ENGLISH_LESSON.label}</option>` : ''}</select></label>
  <label>Ejercicio<select data-filter="mode"><option value="all">Todos los ejercicios</option>${activityOptions.map(([value, info]) => `<option value="${value}" ${filters.mode === value ? 'selected' : ''}>${info.label}</option>`).join('')}</select></label>
  <label>Nivel<select data-filter="level"><option value="all">Todos los niveles</option>${LEVELS.map((label, index) => `<option value="${index + 1}" ${filters.level === String(index + 1) ? 'selected' : ''}>${label}</option>`).join('')}</select></label></div>
  <section class="stat-grid" aria-label="Resumen del historial">
    ${statCard('target', 'Precisión', totals.accuracy === null ? '—' : `${totals.accuracy}%`)}
    ${statCard('check', 'Aciertos', totals.correct, 'accent-green')}
    ${statCard('cross', 'Errores', totals.wrong, 'accent-red')}
    ${statCard('clock', 'Tiempo medio', seconds(totals.average))}
  </section>
  ${renderLevelOverview(filters.subject, filters.table)}
  <section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('chart')}</span><h2>EVOLUCIÓN</h2></div><span class="sub-label">${totals.rounds} ${totals.rounds === 1 ? 'ronda' : 'rondas'}</span></div><div class="chart-card">${chartWindow(entries)}</div></section>
  ${drills.length ? `<section class="section-block"><div class="section-heading"><div class="section-title"><span class="section-icon">${icon('target')}</span><h2>PARA REPASAR</h2></div></div><div class="drill-grid">${drills.map(([formula, misses]) => lessonLink(Number(formula.split(' ')[0]), `<strong>${formula}</strong><span>${misses} ${misses === 1 ? 'error' : 'errores'}</span>`, 'drill-tile')).join('')}</div></section>` : ''}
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
  return Math.min(3600000, round.elapsed + (pauseSince === null ? 0 : Math.max(0, performance.now() - pauseSince)));
}

function pauseRound() {
  const round = currentRound();
  if (round?.status === 'question' && pauseSince !== null) {
    round.elapsed = activeTime(round);
    saveRound(round);
  }
  pauseSince = null;
}

function resumeRound() {
  if (currentRound()?.status === 'question' && !document.hidden && !selectors.dialog.open && !menuOpen && pauseSince === null) {
    pauseSince = performance.now();
  }
}

function ensureRound() {
  const key = exerciseKey(route.table, route.mode);
  if (!rounds[key]) saveRound(createRound(route.table, route.mode, configFor(route.table, route.mode), undefined, attempts));
  const round = rounds[key];
  if (round.status === 'correct' && round.advanceAt && Date.now() >= round.advanceAt) nextQuestion(false);
  return currentRound();
}

function renderExercise() {
  const round = currentRound();
  const mode = activityFor(round.mode);
  const totals = summarize(round.attempts);
  const english = isEnglishMode(round.mode);
  const mixed = round.mode === 'mixed';
  const roundLabel = english ? 'INGLÉS · VERBO TO BE' : mixed && round.tables.length > 1 ? `TABLAS ${tableList.format(round.tables.map(String)).toUpperCase()}` : `TABLA DEL ${mixed ? round.tables[0] : round.table}`;
  const backPath = english ? englishPath : mixed ? mathPath : lessonPath(round.table);
  const backLabel = mixed ? 'Elegir tablas' : 'Volver a la lección';
  const historyPath = english ? `${englishHistory}&ejercicio=${round.mode}` : `#/progreso?ejercicio=${round.mode}${mixed ? '' : `&tabla=${round.table}`}`;
  const header = `<div class="game-heading"><div><p class="eyebrow">${roundLabel}${mixed ? '' : ` · ${LEVELS[(round.level ?? 1) - 1]}`}</p><h1>${mode.label}</h1></div><button class="icon-btn" data-action="settings" data-mode="${route.mode}" type="button" aria-label="Ajustes de ${mode.label}">${icon('sliders')}</button></div>`;
  if (round.status === 'complete') {
    const nextLevel = mixed ? 0 : lessonProgress(attempts, english ? ENGLISH_LESSON.id : round.table).level;
    return `<section class="game-layout">${header}<div class="round-complete"><span class="medal">${icon('trophy', 39)}</span><h2>¡RONDA COMPLETADA!</h2><p>${totals.correct === totals.total ? '¡Pleno de aciertos, Hugo!' : '¡Bien entrenado, Hugo! Sigue practicando a tu ritmo.'}</p>
      <div class="round-summary">${statCard('check','Aciertos',totals.correct,'accent-green')}${statCard('cross','Errores',totals.wrong,'accent-red')}${statCard('clock','Tiempo medio',seconds(totals.average))}</div>
      ${nextLevel > (round.level ?? 1) && !round.review ? `<p class="level-unlock">¡Has desbloqueado el nivel ${LEVELS[nextLevel - 1]}!</p>` : ''}
      ${round.mode === 'dialogue' ? '<p class="english-wrap-up">Envía un mensaje de voz imaginario a JARVIS. Usa <b lang="en">Hi, I’m …</b> y <b lang="en">I am …</b> para decir tu nombre y cómo estás.</p>' : ''}
      <div class="complete-actions">
        ${english && totals.wrong ? `<button class="button primary" type="button" data-action="english-review">${icon('target', 18)} Repasar errores</button>` : ''}
        <button class="button ${english && totals.wrong ? 'secondary' : 'primary'}" type="button" data-action="restart">${icon('refresh', 18)} Nueva ronda</button><a class="button secondary" href="${backPath}">${backLabel}</a>
      </div>
      <a class="text-link" href="${historyPath}">Ver historial del ejercicio</a>
    </div></section>`;
  }
  if (english) {
    return `<section class="game-layout english-layout">${header}
      <div id="game-progress" class="game-progress"></div>
      <div id="game-panel" class="game-panel english-panel"></div>
      <a class="text-link return-link" href="${backPath}">${backLabel}</a>
    </section>`;
  }
  return `<section class="game-layout">${header}
    <div id="game-progress" class="game-progress"></div>
    <div id="game-panel" class="game-panel math-panel">
      <div class="game-deco" aria-hidden="true"></div>
      <p class="eyebrow game-eyebrow">ENCARGO DEL TALLER</p>
      <p class="math-scenario" id="math-scenario"></p>
      <div class="equation" id="equation"></div>
      <form class="answer-form" id="answer-form" autocomplete="off">
        <label class="sr-only" for="answer">Tu respuesta</label>
        <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="done" maxlength="3" id="answer" name="answer" placeholder="?" aria-describedby="answer-help" spellcheck="false">
        <div class="game-action" id="game-action"><button type="submit" class="button primary">${icon('check', 19)} Comprobar</button></div>
        <p id="answer-help" class="answer-help">${icon('keyboard', 16)} Usa el teclado numérico o pulsa Intro</p>
      </form>
      <div id="feedback" class="feedback" role="status" aria-live="polite"></div>
      <button class="button primary next-button" type="button" data-action="next" hidden>Siguiente</button>
    </div>
    <a class="text-link return-link" href="${backPath}">${backLabel}</a>
  </section>`;
}

function drawQuestion({ focus = false } = {}) {
  const round = currentRound();
  const panel = document.querySelector('#game-panel');
  if (!panel || !round || round.status === 'complete') return;
  const isQuestion = round.status === 'question';
  panel.dataset.feedback = isQuestion ? '' : round.status;
  document.querySelector('#game-progress').innerHTML = `<div><span>Pregunta <strong>${round.index + 1} de ${round.questions.length}</strong></span>${round.settings.timer ? `<span class="game-timer">${icon('clock', 17)} <strong id="elapsed">${duration(activeTime(round))}</strong></span>` : ''}</div><div class="progress-track"><span style="width:${round.attempts.length * 100 / round.questions.length}%"></span></div>`;
  if (isEnglishMode(round.mode)) {
    const item = englishItem(round.mode, round.questions[round.index]);
    const transcriptOpen = panel.dataset.item === item.id && panel.querySelector('.english-transcript')?.open;
    panel.innerHTML = renderEnglishQuestion(item, round, icon);
    panel.dataset.item = item.id;
    if (transcriptOpen) panel.querySelector('.english-transcript').open = true;
    if (focus) panel.querySelector(isQuestion ? '#english-prompt' : '[data-action="next"]')?.focus({ preventScroll: true });
    return;
  }
  const { factor, flipped, table = round.table } = round.questions[round.index];
  const [left, right] = flipped ? [factor, table] : [table, factor];
  const level = round.questions[round.index].level ?? round.level ?? 1;
  const [speaker, noun, group] = mathMission(table, factor, round.index);
  document.querySelector('#math-scenario').textContent = level === 3
    ? `${speaker} tiene ${left} ${left === 1 ? group[0] : group[1]} con ${right === 1 ? noun[0] : `${right} ${noun[1]}`} en cada una. ¿Cuántas piezas hay en total?`
    : `${speaker} necesita contar ${noun[1]} antes de probar la armadura.`;
  const equation = document.querySelector('#equation');
  equation.hidden = level === 3 && isQuestion;
  equation.innerHTML = `${left} <span>×</span> ${right}`;
  const input = document.querySelector('#answer');
  input.value = round.draft;
  input.setAttribute('aria-disabled', String(!isQuestion));
  const action = document.querySelector('#game-action');
  action.hidden = !isQuestion;
  action.querySelector('button').disabled = !isQuestion;
  document.querySelector('#answer-help').hidden = !isQuestion;
  const feedback = document.querySelector('#feedback');
  feedback.innerHTML = isQuestion ? '' : round.status === 'correct'
    ? `${icon('check', 24)} <span>¡Correcto, Hugo!</span>`
    : `${icon('cross', 24)} <span>El resultado correcto es <strong>${table * factor}</strong></span>`;
  const next = panel.querySelector('[data-action="next"]');
  next.hidden = round.status !== 'wrong';
  if (round.status === 'wrong' && focus) next.focus({ preventScroll: true });
  else if (isQuestion && focus) input.focus({ preventScroll: true });
  clearTimeout(advanceTimer);
  if (round.status === 'correct') {
    advanceTimer = setTimeout(() => nextQuestion(document.activeElement === input), Math.max(0, round.advanceAt - Date.now()));
  }
}

function nextQuestion(focus = true) {
  const round = currentRound();
  if (!round || !['correct', 'wrong'].includes(round.status)) return;
  clearTimeout(advanceTimer);
  englishAudio.pause();
  round.index++;
  round.draft = isEnglishMode(round.mode) ? null : '';
  round.elapsed = 0;
  delete round.advanceAt;
  round.status = round.index === round.questions.length ? 'complete' : 'question';
  saveRound(round);
  if (round.status === 'complete') {
    renderView();
    if (focus) document.querySelector('.complete-actions button')?.focus({ preventScroll: true });
  } else {
    resumeRound();
    drawQuestion({ focus });
  }
}

function submitAnswer(input) {
  const round = currentRound();
  if (round?.status !== 'question') return;
  const value = input.value.replace(/\D/g, '').slice(0, 3);
  if (!value) {
    input.focus({ preventScroll: true });
    return;
  }
  const { factor, flipped, table = round.table } = round.questions[round.index];
  const answer = Number(value);
  round.draft = value;
  const correct = answer === table * factor;
  saveAttempt(round, { table, factor, flipped, level: round.questions[round.index].level ?? round.level ?? 1, answer, correct });
  if (correct && document.activeElement !== input && matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
  drawQuestion({ focus: !correct });
}

function saveAttempt(round, result) {
  const attempt = {
    id: `${round.id}:${round.index}`, round: round.id, mode: round.mode,
    roundSize: round.questions.length, ms: Math.round(activeTime(round)), at: Date.now(), ...result
  };
  pauseSince = null;
  round.elapsed = attempt.ms;
  round.attempts.push(attempt);
  round.status = attempt.correct ? 'correct' : 'wrong';
  if (attempt.correct && !isEnglishMode(round.mode)) round.advanceAt = Date.now() + 1000;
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
  const item = englishItem(round.mode, id);
  if (!validEnglishAnswer(item, round.draft)) return;
  saveAttempt(round, {
    subject: 'ingles', lesson: ENGLISH_LESSON.id, item: id, level: item.level,
    answer: round.draft, correct: correctEnglishAnswer(item, round.draft)
  });
  drawQuestion({ focus: true });
}

function playEnglishAudio(clip) {
  englishAudio.src = `/assets/english/${clip}.mp3`;
  englishAudio.play().catch(error => {
    if (error.name === 'AbortError') return;
    const transcript = document.querySelector('.english-transcript');
    if (transcript) transcript.open = true;
    showToast('No se pudo reproducir el audio');
  });
}

function renderView() {
  const renderer = { home: renderHome, math: renderMath, lesson: renderLesson, english: renderEnglishLesson, exercise: renderExercise, stats: renderStats }[route.page];
  selectors.view.innerHTML = renderer();
  if (route.page === 'exercise') {
    resumeRound();
    drawQuestion();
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
  const englishMode = hash.startsWith(`${englishPath}/`) ? hash.slice(englishPath.length + 1) : '';
  const match = /^\/matematicas\/tabla-(10|[1-9])(?:\/(practice|rapid))?$/.exec(pathname);
  if (hash === englishPath || pathname === '/ingles') {
    route = { page: 'english', subject: 'ingles' };
  } else if (isEnglishMode(englishMode)) {
    route = { page: 'exercise', subject: 'ingles', table: null, mode: englishMode };
  } else if (hash === mixedPath) {
    if (!rounds[exerciseKey(null, 'mixed')] && !configFor(null, 'mixed').tables.length) {
      location.replace(mathPath);
      return;
    }
    route = { page: 'exercise', subject: 'matematicas', table: null, mode: 'mixed' };
  } else if (match) {
    route = { page: match[2] ? 'exercise' : 'lesson', subject: 'matematicas', table: Number(match[1]), mode: match[2] ?? 'practice' };
  } else if (pathname === '/progreso') {
    route = { page: 'stats' };
    const params = new URLSearchParams(query);
    const mode = params.get('ejercicio');
    const historyEnglish = params.get('asignatura') === 'ingles' || params.get('leccion') === ENGLISH_LESSON.id || isEnglishMode(mode);
    filters.subject = historyEnglish ? 'ingles' : 'all';
    filters.table = historyEnglish ? ENGLISH_LESSON.id : TABLES.includes(Number(params.get('tabla'))) ? params.get('tabla') : 'all';
    filters.mode = isEnglishMode(mode) || Object.hasOwn(EXERCISES, mode) ? mode : 'all';
    filters.level = 'all';
    filters.historyPage = 0;
    chartOffset = 0;
  } else if (hash === mathPath) {
    route = { page: 'math', subject: 'matematicas' };
  } else {
    route = { page: 'home' };
  }
  if (route.subject && !expanded.has(route.subject)) {
    expanded.clear();
    expanded.add(route.subject);
  }
  if (route.page === 'exercise') ensureRound();
  if (selectors.dialog.open) selectors.dialog.close();
  setMenu(false);
  renderSidebar();
  renderTopbar();
  renderView();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelector('#answer[aria-disabled="false"]')?.focus();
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
  dialog.showModal();
}

function showSettings(mode) {
  const mixed = mode === 'mixed';
  const english = isEnglishMode(mode);
  const table = mixed || english ? null : route.table;
  const config = configFor(table, mode);
  const active = rounds[exerciseKey(table, mode)];
  const canRestart = active && active.status !== 'complete' && route.page !== 'math';
  const opts = (list, current) => list.map(number => `<option value="${number}" ${current === number ? 'selected' : ''}>${number}</option>`).join('');
  const label = activityFor(mode).label;
  const context = english ? `${ENGLISH_LESSON.label} · ${label}` : mixed ? label : `Tabla del ${table} · ${label}`;
  openDialog('Ajustes del ejercicio', `<p class="dialog-caption">${context}</p>
    <form id="settings-form" data-mode="${mode}">
      <div class="form-grid">
        <label>Número de preguntas<select name="count">${opts(english ? [4, 6, 8] : [5, 10, 15, 20, 25, 30], config.count)}</select></label>
        <label>Orden de preguntas<select name="order"><option value="random" ${config.order === 'random' ? 'selected' : ''}>Al azar</option><option value="ordered" ${config.order === 'ordered' ? 'selected' : ''}>En orden</option></select></label>
        ${english ? '' : `<label>Desde el factor<select name="min">${opts(TABLES, config.min)}</select></label>
        <label>Hasta el factor<select name="max">${opts(TABLES, config.max)}</select></label>`}
      </div>
      ${english ? '' : `<label class="switch-label"><span>Alternar el orden de los factores</span><input type="checkbox" name="swap" ${config.swap ? 'checked' : ''}></label>`}
      <label class="switch-label"><span>Mostrar el cronómetro</span><input type="checkbox" name="timer" ${config.timer ? 'checked' : ''}></label>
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
    <p class="dialog-caption">Usa el mismo código de acceso en tus dispositivos. JARVIS guarda tus aciertos, ajustes y rondas en curso en un único perfil.</p>
    <div class="dialog-actions">
      <button class="button primary compact" type="button" data-action="sync-now">Sincronizar ahora</button>
      <button class="button secondary compact" type="button" data-action="logout">Cerrar sesión</button>
    </div>
    <details class="english-guide"><summary>Importar progreso de la web anterior</summary>
      <form id="recovery-form" class="recovery-form">
        <label>Código de recuperación anterior<input type="password" name="token" autocomplete="off" spellcheck="false" placeholder="${legacy ? 'Usar el historial de este dispositivo' : 'Código de 64 caracteres'}" maxlength="64" ${legacy ? '' : 'required'}></label>
        <p class="form-error" id="recovery-error" role="alert"></p>
        <button class="button secondary compact" type="submit">Importar progreso</button>
      </form>
    </details>`);
}

async function restoreProfile(form) {
  const old = readLegacy('token', '');
  const code = String(new FormData(form).get('token')).trim().toLowerCase() || old;
  const error = form.querySelector('#recovery-error');
  if (!tokenPattern.test(code)) {
    error.textContent = 'El código anterior debe tener 64 caracteres hexadecimales.';
    return;
  }
  const submit = form.querySelector('button');
  submit.disabled = true;
  try {
    const localEntries = code === old ? mergeAttempts(readLegacy(`history:${old}`, []), Object.values(readLegacy(`outbox:${old}`, {}))).filter(validAttempt) : [];
    const oldRounds = code === old ? Object.fromEntries(Object.entries(readLegacy('rounds', {})).filter(([key, round]) =>
      Number.isSafeInteger(round.updated) && (!rounds[key] || rounds[key].updated < round.updated))) : {};
    const oldSettings = code === old ? Object.fromEntries(Object.entries(readLegacy('settings', {})).filter(([key]) => !settings[key]).map(([key, config]) => [key, { config, updated: 1 }])) : {};
    const response = await requestProgress({ body: { legacyCode: code, rounds: oldRounds, settings: oldSettings } });
    if (!response.ok) throw new Error('restore');
    applyState(await response.json(), true);
    for (const entry of localEntries) pending.entries[entry.id] = entry;
    if (!await syncHistory({ pull: true })) throw new Error('restore');
    if (code === old) {
      try {
        for (const key of ['token', 'settings', 'rounds', `history:${old}`, `outbox:${old}`, `cursor:v3:${old}`]) localStorage.removeItem(prefix + key);
      } catch {
        // The cloud copy is already confirmed.
      }
    }
    selectors.dialog.close();
    showToast('Historial incorporado al perfil de Hugo');
    location.hash = '#/progreso';
  } catch {
    error.textContent = 'No se pudo completar la importación. Inténtalo más tarde.';
  } finally {
    submit.disabled = false;
  }
}

function newRound(mode = route.mode, reviewItems) {
  pauseRound();
  englishAudio.pause();
  const table = mode === 'mixed' || isEnglishMode(mode) ? null : route.table;
  const config = configFor(table, mode);
  if (mode === 'mixed' && !config.tables.length) {
    location.hash = mathPath;
    return;
  }
  saveRound(createRound(table, mode, config, reviewItems, attempts));
  if (route.page !== 'exercise' || mode !== route.mode) {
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
    document.querySelector('#open-menu')?.focus();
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
  if (action === 'profile') showProfile();
  if (action === 'settings') showSettings(mode);
  if (action === 'close-dialog') selectors.dialog.close();
  if (action === 'mixed-all' || action === 'mixed-clear') {
    const form = control.form;
    for (const input of form.querySelectorAll('input[name="tables"]')) input.checked = action === 'mixed-all';
    updateMixedSelection(form);
  }
  if (action === 'restart') newRound();
  if (action === 'next') nextQuestion();
  if (action === 'english-choice' || action === 'english-word' || action === 'english-remove') updateEnglishAnswer(action, value);
  if (action === 'english-check') submitEnglishAnswer();
  if (action === 'english-audio') playEnglishAudio(value);
  if (action === 'english-review') {
    const round = currentRound();
    const missed = [...new Set(round.attempts.filter(attempt => !attempt.correct).map(attempt => attempt.item))];
    newRound(round.mode, missed);
  }
  if (action === 'sync-now') await syncHistory({ pull: true });
  if (action === 'logout') {
    pauseRound();
    if (hasPending() && !await syncHistory()) {
      showToast('Espera a que se guarde el progreso antes de cerrar sesión');
      return;
    }
    try {
      const response = await requestProgress({ body: { action: 'logout' } });
      if (!response.ok) throw new Error('logout');
      location.reload();
    } catch {
      showToast('No se pudo cerrar la sesión');
    }
  }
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
  if (form.id === 'login-form') login(form);
  if (form.id === 'answer-form') submitAnswer(form.elements.answer);
  if (form.id === 'recovery-form') restoreProfile(form);
  if (form.id === 'mixed-form') {
    updateMixedSelection(form);
    newRound('mixed');
  }
  if (form.id !== 'settings-form') return;
  const { mode } = form.dataset;
  const english = isEnglishMode(mode);
  const table = mode === 'mixed' || english ? null : route.table;
  const values = new FormData(form);
  const config = {
    ...configFor(table, mode),
    count: Number(values.get('count')), order: values.get('order'), timer: values.has('timer')
  };
  if (!english) {
    Object.assign(config, { min: Number(values.get('min')), max: Number(values.get('max')), swap: values.has('swap') });
    if (config.min > config.max) {
      document.querySelector('#settings-error').textContent = 'El primer factor debe ser menor o igual que el último.';
      return;
    }
  }
  saveSettings(table, mode, config);
  selectors.dialog.close();
  if (event.submitter?.name === 'restart') newRound(mode);
  else if (route.page !== 'exercise') renderView();
  showToast('Ajustes guardados');
});

document.addEventListener('beforeinput', event => {
  if (event.target.id !== 'answer') return;
  if (currentRound()?.status !== 'question' || (event.data && /[^0-9]/.test(event.data) && event.inputType === 'insertText')) event.preventDefault();
});
document.addEventListener('input', event => {
  if (event.target.id !== 'answer') return;
  const round = currentRound();
  if (round?.status !== 'question') return;
  event.target.value = event.target.value.replace(/\D/g, '').slice(0, 3);
  round.draft = event.target.value;
  saveRound(round);
});
document.addEventListener('change', event => {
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
  document.querySelector('#open-menu')?.focus();
});
selectors.dialog.addEventListener('close', resumeRound);
selectors.dialog.addEventListener('click', event => {
  if (event.target === selectors.dialog) selectors.dialog.close();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen && !selectors.dialog.open) {
    setMenu(false);
    resumeRound();
    document.querySelector('#open-menu')?.focus();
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
    if (Date.now() - lastPull > 45000 || hasPending()) syncHistory({ pull: true });
  }
});
setInterval(() => {
  const round = currentRound();
  const elapsed = document.querySelector('#elapsed');
  if (elapsed && round?.status === 'question') elapsed.textContent = duration(activeTime(round));
}, 250);
openCloud();
