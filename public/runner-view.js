import { RUNNER_NAME, RUNNER_KEY, RUNNER_PATH, runnerCourse, runnerEvent, restoreRunner, runnerAttempts, runnerRoad, neededReinforcements } from './runner-model.js';
import { runnerScene } from './runner-scene.js';

const difficulty = ['Inicial', 'Avanzado', 'Experto'];
const numberList = new Intl.ListFormat('es', { type: 'conjunction' });
const laneNames = ['izquierda', 'centro', 'derecha'];
const roadNames = { car: 'Coche atravesado', rubble: 'Escombros', trap: 'Trampa de Ultrón', pod: 'Pod de refuerzos' };
const roadDuration = 2550;
export { RUNNER_NAME, RUNNER_KEY, RUNNER_PATH };

export function runnerLink(icon, table) {
  return `<a class="runner-link blue-panel" href="${RUNNER_PATH}${table ? '?tabla=' + table : ''}">
    <img src="/assets/runner/tower-a.webp" alt="" width="50" height="52"><span><strong>${RUNNER_NAME}</strong><small>Multiplica para sumar soldados</small></span>${icon('chevron',20)}
  </a>`;
}

export function mountRunner(root, { tables, maxLevel, saved, save, paused }) {
  root.innerHTML = `<section class="runner" aria-labelledby="runner-title">
    <div class="runner-heading"><a href="#/matematicas">‹ Tablas</a><h1 id="runner-title">${RUNNER_NAME}</h1></div>
    <div class="runner-hud" hidden><span><b data-runner-troops></b> soldados</span><strong data-runner-progress></strong></div>
    <div class="runner-stage"><canvas aria-hidden="true"></canvas><div class="runner-stage-panel"></div></div>
    <div class="runner-controls"></div>
  </section>`;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const canvas = root.querySelector('canvas');
  const paint = runnerScene(canvas);
  const panel = root.querySelector('.runner-stage-panel');
  const controls = root.querySelector('.runner-controls');
  const hud = root.querySelector('.runner-hud');
  let run = saved;
  let course = run && runnerCourse(run);
  let state = run && restoreRunner(run, course);
  let lobby = true;
  let lane = 1;
  let visualLane = 0;
  let focusChoice = 0;
  let drag = null;
  let phaseTime = 0;
  let distance = 0;
  let gateTime = 0;
  let previous = performance.now();
  let frame;
  let wasPaused = false;
  let lastPaint = -Infinity;
  let isPaused = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = () => !lobby && Boolean(state);
  const driving = () => active() && ['road','detour'].includes(state.phase);
  const deciding = () => active() && state.phase === 'gate';
  const heading = (text, detail = '') => `<div class="runner-message"><h2 tabindex="-1">${text}</h2>${detail ? `<p>${detail}</p>` : ''}</div>`;
  const action = (id, label, style = 'primary') => `<button type="button" class="button ${style}" data-runner="${id}">${label}</button>`;

  function render(focus = false) {
    hud.hidden = !active();
    root.querySelector('.runner').dataset.phase = lobby ? 'lobby' : state.phase;
    if (lobby) {
      panel.innerHTML = heading('Alerta en la torre Stark', 'Reúne tu escuadrón y detén a los drones de Ultrón.');
      controls.innerHTML = `<form class="runner-config">
        ${state && (state.phase !== 'retreat' || !state.detour) ? action('resume', state.phase === 'complete' ? 'Ver último resultado' : 'Continuar partida') : ''}
        <p><strong>Tablas</strong> ${tables.length ? numberList.format(tables.map(String)) : 'Elige al menos una en Matemáticas.'}</p>
        <div class="runner-fields"><label>Nivel<select name="level">${difficulty.map((name,i) => `<option value="${i+1}" ${i+1>maxLevel ? 'disabled' : ''} ${i+1===maxLevel ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
        <label>Tiempo por cruce<select name="limit"><option value="0">Sin límite</option><option value="7">7 segundos</option><option value="10">10 segundos</option><option value="15">15 segundos</option><option value="20">20 segundos</option></select></label></div>
        <button type="submit" class="button ${state ? 'secondary' : 'primary'}" ${tables.length ? '' : 'disabled'}>Iniciar nueva partida</button>
      </form>`;
      return;
    }
    const gate = course[state.index];
    const boss = state.index === course.length - 1;
    root.querySelector('[data-runner-troops]').textContent = state.troops;
    root.querySelector('[data-runner-progress]').textContent = state.phase === 'complete' ? 'Misión finalizada' : `Cruce ${state.index+1} de ${course.length}`;
    panel.innerHTML = '';
    if (driving()) {
      const road = runnerRoad(gate, state);
      const object = road[state.road];
      const delta = state.delta ? ` · ${state.delta > 0 ? '+' : '−'}${Math.abs(state.delta)} soldados` : '';
      panel.innerHTML = `<p class="runner-road-alert" role="status">${roadNames[object.kind]} · ${laneNames[object.lane]}${delta}</p>`;
      if (!controls.querySelector('.runner-lanes')) {
        controls.innerHTML = `<div class="runner-lanes" aria-label="Cambiar de carril">${laneNames.map((name,index) => `<button type="button" data-lane="${index}" aria-pressed="${index===lane}">${name}</button>`).join('')}</div>
          <div class="runner-foot"><span>Desliza o toca un carril.</span>${action('pause','Pausa','secondary')}</div>`;
      }
      if (focus) controls.querySelector(`[data-lane="${lane}"]`)?.focus({ preventScroll: true });
    } else if (state.phase === 'gate') {
      const factors = gate.flipped ? [gate.factor,gate.table] : [gate.table,gate.factor];
      panel.innerHTML = `<div class="runner-equation"><h2 tabindex="-1">${factors.join(' × ')} = ?</h2>
        ${run.level === 1 && !run.limit ? `<p>${gate.table} pods · ${gate.factor} por pod</p>` : ''}
        ${run.limit ? '<small class="runner-clock" aria-label="Tiempo restante"></small>' : ''}</div>
        <div class="runner-portals" aria-label="Elige el portal correcto">${gate.answers.map((answer,index) => `<button type="button" data-answer="${index}"><span>${answer}</span></button>`).join('')}</div>`;
      controls.innerHTML = `<div class="runner-foot"><span>Elige el portal correcto.</span>${action('pause','Pausa','secondary')}</div>`;
    } else if (state.phase === 'feedback') {
      const correct = state.choice === gate.product;
      panel.innerHTML = heading(correct ? '¡Pods desbloqueados!' : state.choice === null ? 'Tiempo agotado' : 'El portal no se abrió',
        `${gate.table} × ${gate.factor} = ${gate.product}${correct ? ` · +${gate.product} soldados` : ''}`)
        + (correct ? `<div class="runner-pod-visual" aria-hidden="true">${Array.from({ length: gate.table }, () =>
          `<span>×${gate.factor}</span>`).join('')}</div>` : '');
      controls.innerHTML = `<p role="status">${correct ? `${gate.table} pods con ${gate.factor} armaduras cada uno refuerzan el escuadrón.` : 'El escuadrón sigue contigo. Guarda esta cuenta para el próximo cruce.'}</p>
        ${gate.drones ? `<p>Próxima batalla: <b>${gate.drones} drones</b>.</p>` : ''}
        ${action('continue',gate.drones ? 'Ir hacia la batalla' : 'Siguiente cruce')}`;
    } else if (state.phase === 'rally') {
      const rescue = !state.detour && state.troops <= gate.drones;
      panel.innerHTML = heading(boss ? 'Núcleo de Ultrón' : 'Patrulla de Ultrón', `${state.troops} soldados frente a ${gate.drones} drones`);
      controls.innerHTML = `${rescue ? `<p>Faltan soldados para el paso directo. Hay un pod con +${neededReinforcements(state.troops, gate.drones)} en el desvío.</p>${action('detour','Tomar el desvío')}` : ''}
        ${action('fight','Entrar en batalla',rescue ? 'secondary' : 'primary')}`;
    } else if (state.phase === 'battle') {
      panel.innerHTML = heading('Batalla de armaduras', '<b data-battle-count></b>');
      controls.innerHTML = action('continue', state.troops ? boss ? 'Ver resultados' : 'Continuar misión' : 'Replegar escuadrón');
      controls.querySelector('button').disabled = !reduced.matches && phaseTime < 1450;
    } else if (state.phase === 'retreat') {
      panel.innerHTML = heading('Escuadrón replegado', 'J.A.R.V.I.S. ha puesto a salvo las armaduras.');
      controls.innerHTML = `${!state.detour ? action('rescue','Reintentar desde el desvío') : '<p>Se agotaron los refuerzos de este tramo.</p>'}
        ${action('lobby','Volver al inicio del juego','secondary')}`;
    } else {
      panel.innerHTML = heading('¡Misión cumplida!', 'Núcleo desactivado');
      controls.innerHTML = `<dl class="runner-results"><div><dt>Cruces acertados</dt><dd>${state.correct}/${course.length}</dd></div>
        <div><dt>Supervivientes</dt><dd>${state.troops}</dd></div><div><dt>Refuerzos de portal</dt><dd>${state.recruited}</dd></div>
        <div><dt>Rescatados en la calle</dt><dd>${state.rescued}</dd></div><div><dt>Bajas de armaduras</dt><dd>${state.lost}</dd></div>
        ${state.expired ? `<div><dt>Tiempo agotado</dt><dd>${state.expired}</dd></div>` : ''}</dl>${action('lobby','Jugar otra partida')}`;
    }
    if (focus && !driving()) panel.querySelector('h2')?.focus({ preventScroll: true });
  }

  function commit(event) {
    const next = runnerEvent(run, course, state, event);
    if (!next) return;
    const phaseChanged = state.phase !== next.state.phase;
    ({ run, state } = next);
    phaseTime = 0;
    if (phaseChanged) {
      gateTime = 0;
      focusChoice = lane === 2 ? 1 : 0;
      drag = null;
    }
    const attempt = event.type === 'answer' && event.value !== null
      ? runnerAttempts(run, course, Date.now()).at(-1) : null;
    save(run, attempt);
    render(phaseChanged);
  }

  function choose(index) {
    if (!deciding() || paused() || isPaused) return;
    const ms = Math.min(3600000, Math.round(gateTime));
    if (run.limit && ms >= run.limit * 1000) commit({ type: 'answer', value: null, ms: run.limit * 1000 });
    else {
      setLane(index === 0 ? 0 : 2);
      commit({ type: 'answer', value: course[state.index].answers[index], ms });
    }
  }

  function setLane(value) {
    lane = Math.max(0, Math.min(2, value));
    controls.querySelectorAll('[data-lane]').forEach((button,index) => button.setAttribute('aria-pressed', String(index === lane)));
  }

  function flush() {
    drag = null;
    const elapsed = Math.min(3600000, Math.floor(gateTime));
    if (deciding() && elapsed > run.elapsed) {
      run = { ...run, elapsed };
      save(run);
    }
  }

  function tick(now) {
    const dt = document.hidden ? 0 : Math.max(0, now-previous);
    previous = now;
    const blocked = paused() || document.hidden || isPaused;
    if (blocked && !wasPaused) flush();
    wasPaused = blocked;
    if (active() && !blocked) {
      phaseTime += driving() ? Math.min(dt,120) : dt;
      if (driving()) {
        distance += Math.min(dt,120)/950;
        if (phaseTime >= roadDuration) commit({ type: 'drive', value: lane });
      }
      if (deciding()) {
        gateTime += dt;
        if (run.limit && gateTime >= run.limit*1000) choose(0);
      }
    }
    const phase = active() ? state.phase : 'lobby';
    const gate = active() ? course[state.index] : null;
    const clock = panel.querySelector('.runner-clock');
    if (clock) {
      const label = `${Math.max(0, Math.ceil(run.limit-gateTime/1000))} s`;
      if (clock.textContent !== label) clock.textContent = label;
    }
    const battleTime = reduced.matches ? 1 : Math.min(1,phaseTime/1320);
    const lost = phase === 'battle' ? Math.floor(Math.min(state.before,gate.drones)*battleTime) : 0;
    const count = panel.querySelector('[data-battle-count]');
    if (count) {
      const text = `${state.before-lost} soldados · ${gate.drones-lost} drones`;
      if (count.textContent !== text) count.textContent = text;
      if (battleTime >= 1) controls.querySelector('button').disabled = false;
    }
    if (now-lastPaint < 25) {
      frame = requestAnimationFrame(tick);
      return;
    }
    lastPaint = now;
    visualLane += (lane-1-visualLane) * .34;
    const travel = phaseTime/roadDuration;
    const objects = driving() ? runnerRoad(gate, state).slice(state.road) : [];
    paint({ phase, distance: reduced.matches ? 0 : distance, lane: visualLane, travel,
      troops: phase === 'battle' ? state.before-lost : active() ? state.troops : 12,
      drones: gate ? gate.drones-lost : 0, objects });
    frame = requestAnimationFrame(tick);
  }

  root.addEventListener('submit', event => {
    if (!event.target.matches('.runner-config')) return;
    event.preventDefault();
    const settings = new FormData(event.target);
    if (!tables.length || ![1,2,3].includes(Number(settings.get('level'))) || Number(settings.get('level')) > maxLevel) return;
    run = { id: crypto.randomUUID(), tables, level: Number(settings.get('level')), limit: Number(settings.get('limit')), elapsed: 0, events: [] };
    course = runnerCourse(run);
    state = restoreRunner(run, course);
    lobby = false;
    lane = 1;
    phaseTime = distance = gateTime = 0;
    save(run);
    render(true);
  },options);

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || paused()) return;
    if (button.hasAttribute('data-lane') && driving() && !isPaused) setLane(Number(button.dataset.lane));
    if (button.hasAttribute('data-answer')) choose(Number(button.dataset.answer));
    const actionId = button.dataset.runner;
    if (actionId === 'resume' && lobby && run && state) {
      lobby = false;
      phaseTime = 0;
      gateTime = run.elapsed;
      render(true);
    } else if (actionId === 'lobby') {
      lobby = true;
      render();
      controls.querySelector('select')?.focus({ preventScroll: true });
    } else if (actionId === 'pause') {
      isPaused = !isPaused;
      button.textContent = isPaused ? 'Reanudar' : 'Pausa';
      root.querySelector('.runner').classList.toggle('runner-paused', isPaused);
      if (isPaused) flush();
    } else if (active() && !isPaused && ['continue','detour','fight','rescue'].includes(actionId)) {
      commit({ type: actionId });
    }
  },options);

  canvas.addEventListener('pointerdown', event => {
    if ((!driving() && !deciding()) || isPaused || paused()) return;
    drag = { id: event.pointerId, x: event.clientX, lane, portal: deciding() };
    canvas.setPointerCapture(event.pointerId);
  },options);
  canvas.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId && !drag.portal) setLane(drag.lane+Math.round((event.clientX-drag.x)/(canvas.clientWidth*.19)));
  },options);
  canvas.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const movement = event.clientX-drag.x;
    const wasPortal = drag.portal;
    drag = null;
    if (wasPortal && Math.abs(movement) >= 26) choose(movement < 0 ? 0 : 1);
    if (!wasPortal && Math.abs(movement) < 8) setLane(Math.floor((event.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth*3));
  },options);
  canvas.addEventListener('pointercancel', () => { drag = null; },options);
  document.addEventListener('keydown', event => {
    if (!active() || paused() || isPaused || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest('a,select,input,textarea') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    if (!driving() && !deciding()) return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    if (driving()) setLane(lane+step);
    else {
      focusChoice = step === -1 ? 0 : 1;
      panel.querySelector(`[data-answer="${focusChoice}"]`).focus({ preventScroll: true });
    }
  },options);
  document.addEventListener('visibilitychange', () => { previous = performance.now(); drag = null; },options);
  render();
  frame = requestAnimationFrame(tick);
  return { flush, destroy() { flush(); controller.abort(); cancelAnimationFrame(frame); } };
}
