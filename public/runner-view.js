import { DEFAULT_RUNNER_SPEED, RUNNER_NAME, RUNNER_KEY, RUNNER_PATH, RUNNER_VERSION, RUNNER_LAYOUT, continuousSteering, timedRunner, runnerCourse, runnerEvent, restoreRunner, runnerAttempt, runnerRoad, neededReinforcements, runnerGate, gateTimeLimit, rightChoice, battlePower, defaultRunnerTimes, runnerFinished, runnerGuest, runnerPlayer } from './runner-model.js';
import { compareRecords, recordRunnerBattle, runnerRecord, runnerRules } from './runner-family.js';
import { challengeLabels, emptyRunnerLearning, runnerDifficulty } from './runner-challenges.js';
import { runnerFallback } from './runner-fallback.js';
import { runnerOverlays } from './runner-overlays.js';
import { renderKeypad } from './practice-view.js';
import { ANSWER_REVIEW_MS } from './model.js';
import { reactor } from './stark-ui.js';
import { defaultRunnerAudio, makeRunnerAudio, promptEffect, runnerTransitionAudio } from './runner-audio.js';
import { defaultRunnerCamera, recruitmentFrame } from './runner-formation.js';
import { driveX, flightHeight, LEGACY_LANE_WIDTH, MAX_STEER, ROAD_HALF, steerCm } from './runner-road.js';
import { APPROACH, SPEED, phaseTravel, newTrack, recordTravel, roadFrame, runnerSpeed, portalDistance, answerTravel, portalLabels } from './runner-track.js';

const difficulty = ['Inicial', 'Avanzado', 'Experto'];
const numberList = new Intl.ListFormat('es', { type: 'conjunction' });
const pointsFormat = new Intl.NumberFormat('es-ES');
const laneNames = ['izquierda', 'centro', 'derecha'];
const gateSide = ROAD_HALF/2;
const lateralSpeed = 14;
const driveInstruction = 'Desliza sobre la calle o mantén pulsadas las flechas.';
const roadNames = { car: 'Vehículo siniestrado', rubble: 'Escombros', trap: 'Trampa de Ultrón', pod: 'Pod de refuerzos',
  pothole:'Socavón', worksite:'Obras' };
const approachDuration = APPROACH / SPEED;
const crossingSpeed = SPEED * 1.65;
const gateEquation = ({table,factor,flipped}) => (flipped ? [factor,table] : [table,factor]).join(' × ');
const gateSolution = gate => gate.solution ?? `${gateEquation(gate)} = ${gate.product}`;
const battleProgress = (time,gate,wave) => Math.min(1,time*runnerSpeed(gate)/phaseTravel('battle',gate,null,wave));
const lossesAt = (total,progress,approach=.34) => Math.floor(total*Math.max(0,(progress-approach)/(1-approach)));
function battleFrame(state,gate,time) {
  const progress=battleProgress(time,gate,state.wave);
  if (state.contactStart!==undefined) {
    return {progress:.48+progress*.52, allies:state.contactStart-lossesAt(state.contactStart-state.troops,progress,.04),
      enemies:state.drones-lossesAt(state.dronesBeaten,progress,.04)};
  }
  return {progress,allies:state.before-lossesAt(state.before-state.troops,progress),
    enemies:state.drones-lossesAt(state.dronesBeaten,progress)};
}
const defeated = state => state?.phase === 'defeat' || state?.phase === 'retreat' && state.detour;
const finished = state => runnerFinished(state) || defeated(state);
const escapeText = text => String(text).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const portalAt = x => Math.abs(x) < .24 ? null : x < 0 ? 0 : 1;
const battleOutcome = { active:'En combate', won:'Victoria', lost:'Derrota', ended:'Interrumpido' };
export { RUNNER_NAME, RUNNER_KEY, RUNNER_PATH };

export function runnerLink(icon, table) {
  return `<a class="runner-link blue-panel" href="${RUNNER_PATH}${table ? '?tabla=' + table : ''}">
    <img src="/assets/runner/tower-a.webp" alt="" width="50" height="52"><span><strong>${RUNNER_NAME}</strong><small>Multiplica para sumar soldados</small></span>${icon('chevron',20)}
  </a>`;
}

export function mountRunner(root, { tables, learning = () => ({learning:emptyRunnerLearning,inverse:false}), saved, save, paused, records=()=>[],
  audioSettings = () => defaultRunnerAudio, times = () => defaultRunnerTimes, cameraSettings = () => defaultRunnerCamera, speedSetting = () => DEFAULT_RUNNER_SPEED, icon }) {
  root.innerHTML = `<section class="runner" aria-labelledby="runner-title">
    <div class="runner-heading"><a href="#/matematicas">‹ Tablas</a><h1 id="runner-title">${RUNNER_NAME}</h1></div>
    <div class="runner-hud" hidden>
      <div class="runner-score" hidden>
        <div class="runner-score-dial">
          <div class="runner-score-face"><strong data-runner-score></strong><span>Puntos</span></div>
          <div class="runner-score-effects" aria-hidden="true"></div>
        </div>
        <span class="sr-only" role="status" data-runner-award></span>
      </div>
      <div class="runner-route-hud">
        <div class="runner-route-heading"><strong data-runner-progress></strong><small data-runner-goal></small></div>
        <div class="runner-route-meter"><progress aria-label="Cruces resueltos"></progress><i aria-hidden="true"></i></div>
        <span class="runner-briefing" data-runner-briefing></span>
        <p class="runner-metrics" data-runner-metrics hidden><span data-runner-player></span>
          <span class="runner-next-patrol" hidden>Próxima batalla <strong data-runner-next-drones></strong> drones</span>
        </p>
      </div>
    </div>
    <div class="runner-stage">
      <canvas aria-hidden="true"></canvas>
      <div class="runner-field" hidden>
        <div class="runner-forecasts" aria-hidden="true"></div>
        <div class="runner-pod-labels"></div>
        <div class="runner-team"><span class="sr-only">Soldados de Hugo</span><b data-runner-troops></b><small data-runner-joining hidden></small></div>
        <div class="runner-enemies" hidden><span class="sr-only">Drones de Ultrón</span><b data-runner-drones></b></div>
      </div>
      <div class="runner-stage-panel"></div><p class="runner-scene-status" role="status">Cargando la ciudad…</p>
    </div>
    <div class="runner-controls"></div>
    <button class="button secondary runner-end" type="button" data-runner="end" hidden>Terminar y guardar puntuación</button>
    <details class="runner-family runner-battle-log" hidden>
      <summary>Registro de combates</summary>
      <ol></ol>
    </details>
    <dialog class="runner-review" aria-labelledby="runner-review-title" aria-describedby="runner-review-solution">
      <div class="runner-review-card">
        ${reactor(true)}
        <h2 id="runner-review-title" tabindex="-1" autofocus>Respuesta incorrecta</h2>
        <div id="runner-review-solution">
          <p>La respuesta correcta es <strong data-correct-answer></strong></p>
          <div class="runner-review-equations"></div>
        </div>
        <div class="runner-review-timer" aria-hidden="true"><i></i></div>
        <p>La carrera sigue en <span data-review-seconds></span> s</p>
      </div>
    </dialog>
  </section>`;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const view = root.querySelector('.runner');
  const stage = root.querySelector('.runner-stage');
  const sceneStatus = root.querySelector('.runner-scene-status');
  let canvas = stage.querySelector('canvas');
  let scene;
  let paint = () => ({ portals: [] });
  const panel = root.querySelector('.runner-stage-panel');
  const controls = root.querySelector('.runner-controls');
  const review = root.querySelector('.runner-review');
  const reviewSeconds = review.querySelector('[data-review-seconds]');
  const reviewTimer = review.querySelector('.runner-review-timer i');
  const hud = root.querySelector('.runner-hud');
  const routeMeter = hud.querySelector('.runner-route-meter');
  const progressBar = hud.querySelector('progress');
  const score = hud.querySelector('.runner-score');
  const scoreDial = score.querySelector('.runner-score-dial');
  const scoreValue = score.querySelector('[data-runner-score]');
  const scoreEffects = score.querySelector('.runner-score-effects');
  const award = score.querySelector('[data-runner-award]');
  const routeTitle = hud.querySelector('[data-runner-progress]');
  const goal = hud.querySelector('[data-runner-goal]');
  const briefing = hud.querySelector('[data-runner-briefing]');
  const metrics = hud.querySelector('[data-runner-metrics]');
  const playerName = metrics.querySelector('[data-runner-player]');
  const patrolNotice = metrics.querySelector('.runner-next-patrol');
  const patrolCount = metrics.querySelector('[data-runner-next-drones]');
  const overlays = runnerOverlays(root.querySelector('.runner-field'));
  const audio = makeRunnerAudio({ settings:audioSettings, paused:() => paused() || document.hidden });
  const battleHistory = root.querySelector('.runner-battle-log');
  const battles = [];
  let battleLogChanged = true;
  let run;
  let course;
  let state;
  let track;
  function restoreCheckpoint(checkpoint) {
    run = checkpoint;
    course = run && runnerCourse(run);
    track = newTrack();
    battles.length = 0;
    battleLogChanged = true;
    state = run && restoreRunner(run, course, (previous, gate, event, next) => {
      track = recordTravel(track, previous, gate, event, previous.index === course.length - 1, next);
      recordRunnerBattle(battles, previous, gate, event, next, gate.boss ?? previous.index === course.length - 1);
    });
  }
  restoreCheckpoint(saved);
  let lobby = true;
  let visibleRecords=[];
  let targetRecord;
  let targetX = 0;
  let teamX = 0;
  const keys = new Set();
  let drag = null;
  let crossing = null;
  let phaseTime = 0;
  let reviewRemaining = 0;
  let distance = 0;
  let gateTime = 0;
  let gateSince = null;
  let previous = performance.now();
  let frame;
  let wasPaused = false;
  const impacts = ['clash', 'armor-hit', 'armor-ring'];
  let impactIndex = 0;
  let reportedLosses = 0;
  let reportedEnemyLosses = 0;
  let lastBattleSignal = 0;
  let lastPaint = -Infinity;
  const requested=new URLSearchParams(location.hash.split('?')[1]).get('quality') ?? new URLSearchParams(location.search).get('quality');
  let quality=['low','medium','high','ultra'].includes(requested) ? requested : 'medium';
  let announcedGate = -1;
  let previousIncoming = 0;
  let airborne = false;
  let lastJoin = -Infinity;
  let equationPanel;
  let portalFloor = 0;
  const equationLayout = new ResizeObserver(measureEquation);
  equationLayout.observe(stage);
  function measureEquation() {
    portalFloor=equationPanel && canvas.clientHeight
      ? (equationPanel.offsetTop+equationPanel.offsetHeight+33)*100/canvas.clientHeight : 0;
  }
  const active = () => !lobby && Boolean(state);
  const driving = () => active() && ['road','detour'].includes(state.phase);
  const atObstacle = gate => driving() ? runnerRoad(gate,state)[state.road] : null;
  const atGate = () => active() && state.phase === 'gate';
  const currentGate = () => runnerGate(course,state);
  const movingGate = () => atGate() && course[state.index].moving;
  const writtenGate = () => atGate() && course[state.index].written;
  const deciding = () => atGate() && (movingGate() || phaseTime >= approachDuration);
  const steering = () => !review.open && (driving() || atGate() && (movingGate() ? !crossing : !deciding()) ||
    active() && ['feedback','rally','battle'].includes(state.phase));
  const gateElapsed = () => gateTime + (gateSince === null ? 0 : Math.max(0, performance.now() - gateSince));
  const gateClockLabel = () => {
    const remaining = movingGate() ? gateTimeLimit(currentGate()) - phaseTime : run.limit * 1000 - gateElapsed();
    return `${Math.max(0, Math.ceil(remaining / 1000))} s`;
  };

  review.addEventListener('cancel', event => event.preventDefault(),options);

  function showWrongAnswer(gate,event) {
    if (event?.type!=='answer' || event.value===null || rightChoice(gate,event.value)) return;
    review.querySelector('[data-correct-answer]').textContent=gate.correct ?? gate.product;
    const equations=gateSolution(gate).split(' · ');
    review.querySelector('.runner-review-equations').replaceChildren(...equations.map(solution=>{
      const line=document.createElement('p');
      line.textContent=solution;
      return line;
    }));
    reviewRemaining=ANSWER_REVIEW_MS;
    reviewSeconds.textContent=ANSWER_REVIEW_MS/1000;
    reviewTimer.style.transform='scaleX(1)';
    keys.clear();
    drag=null;
    review.showModal();
    previous=performance.now();
  }

  function freezeGateClock() {
    gateTime = gateElapsed();
    gateSince = null;
  }

  function fallback() {
    const previousScene = scene;
    scene = null;
    previousScene?.dispose();
    const replacement = canvas.cloneNode();
    canvas.replaceWith(replacement);
    canvas = replacement;
    const fallbackPaint = runnerFallback(canvas);
    paint = fallbackPaint;
    view.dataset.renderer = '2d';
    delete view.dataset.engine;
    sceneStatus.textContent = 'Vista simplificada · WebGL 2 no disponible';
    sceneStatus.hidden = false;
  }

  import('./vendor/babylon-runner.js').then(({ runnerScene }) => {
    if (controller.signal.aborted) return;
    scene = runnerScene(canvas);
    scene.setQuality(quality);
    paint = scene.draw;
    view.dataset.renderer = '3d';
    view.dataset.engine = 'babylon';
    sceneStatus.hidden = true;
  }).catch(() => {
    if (!controller.signal.aborted) fallback();
  });

  // Route changes release their canvas and its GPU resources.
  stage.addEventListener('webglcontextlost', event => {
    if (!controller.signal.aborted && event.target === canvas && scene) fallback();
  }, { ...options, capture: true });

  const heading = (text, detail = '') => `<div class="runner-message" role="status"><h2 tabindex="-1">${text}</h2>${detail ? `<p>${detail}</p>` : ''}</div>`;
  const action = (id, label, style = 'primary') => `<button type="button" class="button ${style}" data-runner="${id}">${label}</button>`;

  function configuredRound() {
    const form=controls.querySelector('.runner-config');
    const fields=new FormData(form);
    const level=Number(fields.get('level'));
    return {tables,level,limit:times()[level-1],version:RUNNER_VERSION,layout:RUNNER_LAYOUT,
      mode:fields.get('race-mode'),guest:runnerGuest(fields.get('guest')),speedPercent:speedSetting()};
  }

  function refreshRecords() {
    if (!lobby) return;
    const details=controls.querySelector('.runner-family');
    const config=configuredRound();
    const renderGroup=(groupConfig,list)=>{
      const rules=runnerRules(groupConfig);
      const group=records().filter(record=>runnerRules(record)===rules).sort(compareRecords);
      const offset=visibleRecords.length;
      visibleRecords.push(...group);
      const content=group.map((record,index)=>`<li><strong>${escapeText(runnerPlayer(record))}</strong>${record.guest ? ' <small>Invitado</small>' : ''}
      <span>${record.points} puntos · tramo ${record.stage}</span>
      <button class="button secondary" type="button" data-replay="${offset+index}">Intentar batir este récord</button></li>`).join('');
      if (list.innerHTML!==content) list.innerHTML=content;
      return group.length;
    };
    visibleRecords=[];
    const current=renderGroup(config,details.querySelector('[data-current-records]'));
    const previous=details.querySelector('[data-previous-records]');
    const previousRecords=records().filter(record=>record.layout!==config.layout &&
      runnerRules({...record,layout:config.layout})===runnerRules(config));
    const legacy = previous.querySelector('ol');
    const start=visibleRecords.length;
    visibleRecords.push(...previousRecords.sort(compareRecords));
    const legacyContent=previousRecords.map((record,index)=>`<li><strong>${escapeText(runnerPlayer(record))}</strong>
      <span>${record.points} puntos · tramo ${record.stage}</span>
      <button class="button secondary" type="button" data-replay="${start+index}">Jugar esta semilla</button></li>`).join('');
    if (legacy.innerHTML!==legacyContent) legacy.innerHTML=legacyContent;
    previous.hidden=!previousRecords.length;
    details.querySelector('p').hidden=current>0;
  }

  function recordToBeat(round) {
    const group=runnerRules(round);
    return records().filter(record=>record.id!==round.id && runnerRules(record)===group).sort(compareRecords)[0];
  }

  function renderSteering(note) {
    if (!controls.querySelector('.runner-steering')) {
      controls.innerHTML = `<label class="runner-steering"><span>‹</span>
        <input type="range" min="-${limitX()*100}" max="${limitX()*100}" value="${Math.round(targetX*100)}" aria-label="Posición del escuadrón"><span>›</span></label>
        <p class="runner-instruction"></p>`;
    }
    controls.querySelector('.runner-instruction').textContent = note;
  }

  const limitX = () => continuousSteering(run?.version) ? MAX_STEER/100 : LEGACY_LANE_WIDTH;
  const setSteering = value => {
    targetX = Math.max(-limitX(),Math.min(limitX(),value));
    const slider = controls.querySelector('.runner-steering input');
    if (slider) slider.value = Math.round(targetX*100);
  };

  function showLevelDescription() {
    const level=Number(controls.querySelector('[name="level"]').value);
    const seconds=times()[level-1];
    controls.querySelector('[data-moving-help]').textContent = level===2
      ? `Carrera continua · ${seconds} s para escribir cada respuesta`
      : `Carrera continua · ${seconds} s por cruce`;
  }

  const automaticHint = gate => run.level===1 && ['stark_pods','ultron_shield'].includes(gate.type);
  const shieldStatus = gate => `Escudo ${state.shield ?? gate.shieldLayers}/${gate.shieldLayers} · ${(state.shield ?? gate.shieldLayers)*gate.shieldPercent}% de protección`;

  function challengeHint(gate) {
    if (gate.type==='stark_pods') {
      const groups=`${gate.table} cápsulas · ${gate.factor} armaduras por cápsula`;
      const counters=gate.type==='stark_pods' && run.level===1 ? `<div class="runner-pod-guide" aria-hidden="true">${Array.from({length:gate.table},()=>`<span>${'<i></i>'.repeat(gate.factor)}</span>`).join('')}</div>` : '';
      return `<p>${groups}</p>${counters}`;
    }
    if (automaticHint(gate)) return `<p>Cuenta ${gate.table} grupos de ${gate.factor}.</p>`;
    if (!gate.shieldLayers || run.level===2 && (gate.written || gate.duration===runnerDifficulty[1].time)) return '';
    const factor=gate.missing===0 ? gate.factor : gate.table;
    return run.hint ? `<p>Cuenta de ${factor} en ${factor}.</p>`
      : '<button type="button" class="runner-hint" data-runner="hint">Ver pista</button>';
  }

  function updateWrittenAnswer() {
    const locked=run.submitted!==undefined || Boolean(crossing);
    controls.querySelector('#runner-answer').value=run.draft ?? '';
    const submit=controls.querySelector('[data-runner="submit-answer"]');
    submit.disabled=locked || !run.draft;
    submit.textContent=locked && run.draft ? 'Enviada' : 'Enviar';
    controls.querySelectorAll('.stark-key').forEach(button=>{ button.disabled=locked; });
  }

  function writeAnswer(key) {
    if (!writtenGate() || paused() || document.hidden || crossing || run.submitted!==undefined) return;
    if (phaseTime+Math.max(0,performance.now()-previous)>=gateTimeLimit(currentGate())) return;
    const draft=run.draft ?? '';
    if (key==='Enter' && !draft) return;
    if (key==='Enter' && currentGate().modern) {
      confirmNow(Number(draft));
      return;
    }
    run=key==='Enter' ? {...run,submitted:Math.floor(phaseTime)} :
      {...run,draft:key==='Backspace' ? draft.slice(0,-1) : (draft+key).slice(0,3)};
    flush(false,true);
    updateWrittenAnswer();
  }

  function renderHud(endless,stageLength,player) {
    const modern=run.version===RUNNER_VERSION;
    const done=finished(state);
    const total=endless ? stageLength : course.length;
    const crossing=endless ? state.index%stageLength : Math.min(state.index,total-1);
    const answered=done ? run.events.filter(event=>event.type==='answer').length -
      (endless ? (state.stage-1)*stageLength : 0) :
      crossing+Number(['feedback','rally','detour','battle'].includes(state.phase));
    const remaining=total-answered;
    progressBar.max=total;
    progressBar.value=answered;
    progressBar.style.setProperty('--route-segment',`${100/total}%`);
    routeMeter.style.setProperty('--route-position',`${(crossing+.5)*100/total}%`);
    routeMeter.toggleAttribute('data-finished',done);
    routeTitle.textContent=done ? endless ? `Tramo ${state.stage}` : 'Misión' : endless
      ? `Tramo ${state.stage} · Cruce ${crossing+1}/${total}` : `Cruce ${crossing+1} de ${total}`;
    briefing.textContent=state.phase==='complete' ? 'Meta alcanzada' : defeated(state) ? 'Escuadrón caído' :
      done ? 'Carrera finalizada' : remaining===0 ? 'Ultrón · Combate final' :
      remaining===1 ? 'Queda el último cruce' :
      `Quedan ${remaining} cruces ${endless ? 'hasta el jefe' : 'para la meta'}`;

    score.hidden=!modern;
    goal.textContent=modern && targetRecord ? `Récord ${pointsFormat.format(targetRecord.points)}` : '';
    let nextDrones=0;
    if (!done && state.phase!=='battle') {
      for (let index=state.index;index<=state.index+stageLength;index++) {
        const upcoming=runnerGate(course,state,index);
        if (!upcoming) break;
        if (upcoming.drones) {
          nextDrones=index===state.index ? state.drones ?? upcoming.drones : upcoming.drones;
          break;
        }
      }
    }
    metrics.hidden=!modern && !nextDrones;
    playerName.hidden=!modern;
    playerName.textContent=player;
    patrolNotice.hidden=!nextDrones;
    patrolCount.textContent=nextDrones || '';
    if (!modern) return;
    scoreValue.textContent=pointsFormat.format(state.points);
    scoreValue.toggleAttribute('data-wide',scoreValue.textContent.length>5);
    scoreDial.style.setProperty('--score-fill',targetRecord?.points > 0
      ? `${Math.min(1,state.points/targetRecord.points)*100}%` : '0%');
  }

  function celebratePoints(points,label,finale) {
    const gain=document.createElement('div');
    gain.className='runner-score-gain';
    gain.toggleAttribute('data-finale',finale);
    const value=document.createElement('b');
    value.textContent=`+${pointsFormat.format(points)}`;
    gain.append(value);
    scoreEffects.replaceChildren(gain);
    award.textContent=`${label}. Más ${points} puntos. Total: ${pointsFormat.format(state.points)} puntos.`;
  }

  function renderBattleLog() {
    battleHistory.hidden=!active() || !battles.length;
    if (battleHistory.hidden || !battleLogChanged) return;
    battleLogChanged=false;
    const stageLength=runnerDifficulty[run.level-1].count;
    battleHistory.querySelector('ol').innerHTML=battles.toReversed().map(battle=>{
      const location=run.mode==='endless' ? `Tramo ${battle.stage}, cruce ${battle.index%stageLength+1}` : `Cruce ${battle.index+1}`;
      const resolved=battle.outcome==='won' || battle.outcome==='lost';
      return `<li><strong>${battle.boss ? 'Ultrón' : 'Patrulla'} · ${location}</strong>
        <b data-battle-outcome="${battle.outcome}">${battleOutcome[battle.outcome]}</b>
        <span>Entrada · ${battle.allies} aliados frente a ${battle.drones} drones</span>
        ${battle.protection ? `<span>Escudo al ${battle.protection}% · Mínimo al contacto: ${battle.contactCost+1} aliados</span>` : ''}
        ${battle.attackLosses ? `<span>Disparos de Ultrón · ${battle.attackLosses} bajas, ${battle.allies-battle.attackLosses} aliados en pie</span>` : ''}
        ${resolved ? `<span>Bajas en el choque · ${battle.allies-battle.alliesRemaining-battle.attackLosses} aliados y ${battle.drones-battle.dronesRemaining} drones</span>
          <span>Supervivientes · ${battle.alliesRemaining} aliados y ${battle.dronesRemaining} drones</span>` : ''}</li>`;
    }).join('');
  }

  function render(focus = false) {
    hud.hidden = !active();
    renderBattleLog();
    if (!battleHistory.hidden && focus && finished(state)) battleHistory.open=true;
    view.querySelector('.runner-end').hidden=!active() || run.mode!=='endless' || finished(state);
    view.dataset.phase = lobby ? 'lobby' : defeated(state) ? 'defeat' : atGate() && !deciding() ? 'approach' : state.phase;
    view.toggleAttribute('data-family-result',active() && run.version===RUNNER_VERSION && finished(state));
    view.toggleAttribute('data-moving-gate', Boolean(movingGate()));
    view.toggleAttribute('data-written-run', active() && timedRunner(run.version) && run.level===2 && !finished(state));
    view.toggleAttribute('data-written-gate', Boolean(writtenGate()));
    if (lobby) {
      panel.innerHTML = heading('Alerta en la torre Stark', 'Reúne tu escuadrón y detén a los drones de Ultrón.');
      controls.innerHTML = `<form class="runner-config">
        ${state ? action('resume', finished(state) ? 'Ver último resultado' : 'Continuar partida') : ''}
        <p><strong>Tablas</strong> ${tables.length ? numberList.format(tables.map(String)) : 'Elige al menos una en Matemáticas.'}</p>
        <div class="runner-fields"><label>Nivel<select name="level">${difficulty.map((name,i) => `<option value="${i+1}" ${i+1===run?.level ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
        <label>Modalidad<select name="race-mode"><option value="mission">Misión</option><option value="endless" ${run?.mode==='endless' ? 'selected' : ''}>Sin fin</option></select></label></div>
        <label class="runner-quality">Calidad 3D<select name="graphics">
          <option value="low">Baja · 30 FPS</option>
          <option value="medium">Media · Equilibrada</option>
          <option value="high">Alta · 60 FPS</option>
          <option value="ultra">ULTRA · Cine</option>
        </select></label>
        <label class="runner-guest">Nombre para esta partida <input name="guest" maxlength="24" autocomplete="off" placeholder="Hugo (si lo dejas vacío)"></label>
        <p data-moving-help></p>
        <button type="submit" class="button ${state ? 'secondary' : 'primary'}" ${tables.length ? '' : 'disabled'}>Iniciar nueva partida</button>
      </form><details class="runner-family" open><summary>Clasificación familiar</summary>
      <p>Todavía no hay resultados para estas tablas, nivel, tiempo y velocidad.</p><ol data-current-records></ol>
      <details data-previous-records hidden><summary>Récords del recorrido anterior</summary><ol></ol></details>
      </details><details class="runner-credits"><summary>Créditos</summary>
      <p>Modelo articulado de Iron Man aportado al proyecto. Vehículos del <a href="https://kenney.nl/assets/car-kit">Car Kit de Kenney</a>. Pods, drones y animaciones de <a href="https://quaternius.com/">Quaternius</a> (CC0).</p></details>`;
      controls.querySelector('[name="graphics"]').value=quality;
      showLevelDescription();
      refreshRecords();
      return;
    }
    const gate = currentGate();
    const boss = gate?.boss ?? state.index===course.length-1;
    const endless=run.mode==='endless';
    const stageLength=runnerDifficulty[run.level-1].count;
    const player=runnerPlayer(run);
    view.querySelector('.runner-team .sr-only').textContent=`Soldados de ${player}`;
    renderHud(endless,stageLength,player);
    if (equationPanel) {
      equationLayout.unobserve(equationPanel);
      equationPanel=null;
      portalFloor=0;
    }
    panel.innerHTML = '';
    if (driving()) {
      const object = atObstacle(gate);
      const delta = state.delta ? ` · ${state.delta > 0 ? '+' : '−'}${Math.abs(state.delta)} soldados` : '';
      if (object.kind==='fork') {
        panel.innerHTML=`<div class="runner-fork" data-road-index="${state.road}">
          <h2>Elige tu ruta</h2><div class="runner-routes">${gate.routes.map(({challenge,jump},side)=>
            `<button type="button" data-route="${side}" aria-pressed="false"><strong>${challenge.table} × ${challenge.factor}</strong>
            <small>${side===0 ? 'Izquierda' : 'Derecha'}${jump ? ' · Salto y obstáculos' : gate.routes[1].jump ? ' · Calle lateral' : ''}</small></button>`).join('')}</div></div>`;
        renderSteering('Toca una ruta o conduce hacia su lado.');
      } else {
        const detail=object.kind==='supplies' ? `Pod seguro +${object.safe} a la izquierda · Pod +${object.risky} ${object.works ? (object.landing ? 'entre barreras' : 'entre un socavón y obras') : 'entre coches'}` :
          object.kind==='convoy' ? `Convoy desde la izquierda · Cruza hacia el carril ${object.lane+1}` :
          object.kind==='gap' ? object.blocked ? `Salto con propulsores · Cerrados al aterrizar: ${numberList.format(object.blocked.map(lane=>String(lane+1)))}` : 'Rotura delante · Salto con propulsores' : object.tail!==undefined
          ? `${object.kind==='car' ? 'Dos coches' : object.kind==='pothole' ? 'Socavones' : roadNames[object.kind]} · carriles ${object.lane+1} y ${object.tail+1}`
          : `${roadNames[object.kind]} · ${object.continuous ? `carril ${object.lane+1} de 6` : laneNames[object.lane]}`;
        panel.innerHTML = `<p class="runner-road-alert" data-road-index="${state.road}"${object.kind==='gap' ? ' data-gap' : ''} role="status">${detail}${delta}</p>`;
        renderSteering(object.kind==='gap' ? 'El escuadrón encenderá los propulsores al llegar al borde.' : driveInstruction);
      }
    } else if (atGate() && !deciding()) {
      panel.innerHTML = '<p class="runner-road-alert" role="status">Portales a la vista</p>';
      renderSteering('El escuadrón se aproxima al cruce.');
    } else if (deciding()) {
      if (announcedGate !== state.index) {
        announcedGate = state.index;
        audio.effect(promptEffect(gate.type));
      }
      const writtenComparison=gate.written && gate.expressions;
      panel.innerHTML = `<div class="runner-equation">
        ${gate.template && gate.type!=='result_gate' ? `<span class="runner-challenge-label">${gate.shieldLayers ? shieldStatus(gate) : challengeLabels[gate.type]}</span>` : ''}
        <h2 tabindex="-1"${gate.expressions || gate.type==='stark_pods' ? ' class="runner-verbal"' : ''}>${writtenComparison
          ? '¿Cuánto da el mayor refuerzo?' : gate.prompt ?? `${gateEquation(gate)} = ?`}</h2>
        ${writtenComparison ? `<p>${portalLabels(gate).join(' o ')}</p>` : ''}
        ${gate.template ? challengeHint(gate) : run.level===1 && !run.limit ? `<p>${gate.table} pods · ${gate.factor} por pod</p>` : ''}
        ${run.limit || gate.moving ? `<small class="runner-clock" role="timer" aria-label="Tiempo restante">${gateClockLabel()}</small>` : ''}</div>
        ${gate.written ? '' : `<div class="runner-portals${gate.expressions ? ' runner-compare' : ''}" aria-label="Elige el portal correcto">${portalLabels(gate).map((label,index) => `<button type="button" data-answer="${index}"><span>${label}</span></button>`).join('')}</div>`}`;
      if (gate.moving && !gate.written) {
        equationPanel=panel.querySelector('.runner-equation');
        equationLayout.observe(equationPanel);
        measureEquation();
      }
      if (gate.written) {
        controls.innerHTML=`<div class="runner-entry"><label for="runner-answer">Tu respuesta</label>
          <input id="runner-answer" type="text" inputmode="none" readonly autocomplete="off" placeholder="?">
          ${action('submit-answer','Enviar')}</div>${renderKeypad(icon,'runner')}`;
        updateWrittenAnswer();
      } else if (gate.moving) renderSteering('Toca un resultado o guía al escuadrón hacia su portal.');
      else {
        controls.innerHTML = '<p class="runner-instruction">Toca un resultado o desliza de lado.</p>';
        gateSince ??= performance.now();
      }
    } else if (state.phase === 'feedback') {
      const correct = rightChoice(gate,state.choice);
      const emptyCrossing = gate.moving && !gate.written ? 'Cruce sin portal' : 'Tiempo agotado';
      const title=state.choice===null ? emptyCrossing : gate.shieldLayers ? correct ? 'Capa desactivada' : 'Escudo activo'
        : correct ? '¡Pods desbloqueados!' : state.reward ? 'Refuerzo menor' : gate.written ? 'Respuesta incorrecta' : 'El portal no se abrió';
      const change=state.reward ? ` · +${state.reward} soldados` : state.penalty ? ` · −${state.penalty} soldados` : '';
      panel.innerHTML = heading(title,`${gateSolution(gate)}${change}${gate.shieldLayers ? `<br>${shieldStatus(gate)}` : ''}`);
      renderSteering('El escuadrón sigue avanzando.');
    } else if (state.phase === 'rally') {
      const rescue = needsRescue();
      panel.innerHTML = heading(rescue ? 'Desvío de rescate' : boss ? 'Núcleo de Ultrón' : 'Preparando el combate',
        rescue ? `Hay un pod con +${neededReinforcements(state.troops,battlePower(state))} soldados por delante.` :
          state.protection ? shieldBattleMinimum() : '');
      renderSteering(rescue ? 'Sigue al escuadrón por el desvío.' : 'El escuadrón entra en combate.');
    } else if (state.phase === 'battle') {
      panel.innerHTML = heading('Batalla de armaduras', `<b data-battle-count></b>${state.protection ? `<br>${shieldBattleMinimum()}` : ''}`);
      renderSteering('Las formaciones se enfrentan cuerpo a cuerpo.');
    } else if (state.phase === 'retreat' && !defeated(state)) {
      panel.innerHTML = heading('Escuadrón replegado', 'J.A.R.V.I.S. ha puesto a salvo las armaduras.');
      controls.innerHTML = '<p class="runner-instruction">El escuadrón sigue hacia el punto de rescate.</p>';
    } else {
      const lost = defeated(state);
      const result=runnerRecord(run,state);
      const beaten=result && (!targetRecord || compareRecords(result,targetRecord)<0);
      panel.innerHTML = endless ? heading(state.phase==='ended' ? 'Puntuación final' : 'Fin de la carrera', beaten ? '¡Nuevo récord familiar!' : 'Puntuación registrada') :
        lost ? heading('Misión fallida', `El escuadrón se quedó sin armaduras en el cruce ${state.index+1}.`) : heading('¡Misión cumplida!', 'Núcleo desactivado');
      const scorecard=result ? `<dl class="runner-results"><div><dt>Jugador</dt><dd>${escapeText(player)}${run.guest ? ' <small>(invitado)</small>' : ''}</dd></div>
        <div><dt>Puntos</dt><dd>${state.points}</dd></div><div><dt>Tramo alcanzado</dt><dd>${state.stage}</dd></div>
        <div><dt>Aciertos</dt><dd>${state.correct}</dd></div></dl>` : '';
      const secondary=`${!result ? `<div><dt>Cruces acertados</dt><dd>${state.correct}/${course.length}</dd></div>` : ''}
        <div><dt>Supervivientes</dt><dd>${state.troops}</dd></div><div><dt>Refuerzos de portal</dt><dd>${state.recruited}</dd></div>
        <div><dt>Rescatados en la calle</dt><dd>${state.rescued}</dd></div><div><dt>Bajas de armaduras</dt><dd>${state.lost}</dd></div>
        ${state.expired ? `<div><dt>Tiempo agotado</dt><dd>${state.expired}</dd></div>` : ''}
        ${state.missed ? `<div><dt>Cruces sin portal</dt><dd>${state.missed}</dd></div>` : ''}`;
      const again=action('lobby',lost && !endless ? 'Reintentar misión' : 'Jugar otra partida');
      controls.innerHTML=result ? `${scorecard}<p>${beaten ? 'Récord familiar batido' : `Récord familiar · ${targetRecord.points} puntos`}</p>
        ${again}<details class="runner-family"><summary>Detalles de la partida</summary><dl class="runner-results">${secondary}</dl></details>` :
        `<dl class="runner-results">${secondary}</dl>${again}`;
    }
    if (focus && (deciding() || finished(state))) {
      panel.querySelector('h2')?.focus({ preventScroll: true });
    }
  }

  const shieldBattleMinimum = () => `Escudo al ${state.protection}% · Mínimo al contacto: ${battlePower(state)+1} aliados`;
  const needsRescue = () => !state.detour && state.troops <= battlePower(state);
  const announceRoad = () => {
    const {kind}=atObstacle(currentGate());
    audio.effect(['gap','pothole'].includes(kind) ? 'trap-ahead' : kind==='worksite' ? 'rubble-ahead' :
      kind==='supplies' ? 'pod-ahead' : `${kind}-ahead`);
  };

  function commit(event) {
    const next = runnerEvent(run, course, state, event);
    if (!next) return;
    const phaseChanged = state.phase !== next.state.phase;
    const gate = currentGate();
    const boss=gate?.boss ?? state.index===course.length-1;
    const points=(next.state.points ?? 0)-(state.points ?? 0);
    audio.transition(runnerTransitionAudio(state,next.state,event,gate,boss));
    const delta = next.state.troops - state.troops;
    track = recordTravel(track,state,gate,event,boss,next.state);
    if (recordRunnerBattle(battles,state,gate,event,next.state,boss)) battleLogChanged=true;
    distance = track.distance;
    if (['drive','answer'].includes(event.type)) overlays.change(delta,distance,teamX);
    if (state.phase === 'battle' && event.type==='continue')
      battleLosses((state.contactStart ?? state.before)-state.troops,state.dronesBeaten,true);
    const attempt=runnerAttempt(next.run,course,state,gate,event,Date.now());
    ({ run, state } = next);
    if (driving()) announceRoad();
    if (continuousSteering(run.version)) run = { ...run, position: steerCm(teamX) };
    phaseTime = 0;
    if (phaseChanged) {
      gateTime = 0;
      gateSince = null;
      crossing = null;
      if (drag?.portal || !steering()) drag = null;
    }
    if (state.phase === 'battle') {
      reportedLosses = 0;
      reportedEnemyLosses = 0;
      lastBattleSignal = 0;
    }
    save(run,attempt,finished(state) ? runnerRecord(run,state) : null);
    render(phaseChanged);
    showWrongAnswer(gate,event);
    if (points>0) celebratePoints(points,event.type==='answer' ? 'Acierto' : event.type==='drive'
      ? delta>0 ? 'Pod recogido' : 'Obstáculo esquivado' : boss ? 'Ultrón derrotado' : 'Patrulla vencida',
      boss && event.type==='continue');
    if (event.type==='answer' && gate.modern) panel.querySelector('.runner-message')?.classList.add('runner-correction');
  }

  function answerEvent(value,ms,early=false) {
    const gate=currentGate();
    return {type:'answer',value,ms,...(gate.modern ? {at:Date.now()} : {}),...(early ? {early:true} : {}),
      ...(gate.template && (run.hint || automaticHint(gate)) ? {hint:true} : {})};
  }

  function confirmNow(value) {
    const ms=Math.floor(phaseTime+Math.max(0,performance.now()-previous));
    if (ms>=gateTimeLimit(currentGate())) return;
    audio.effect('portal-cross');
    commit(answerEvent(value,ms,true));
  }

  function choose(index) {
    if (!deciding() || paused() || document.hidden || crossing) return;
    if (movingGate()) {
      setSteering((index === 0 ? -1 : 1)*gateSide);
      if (currentGate().modern) confirmNow(currentGate().answers[index]);
      return;
    }
    freezeGateClock();
    const ms = Math.min(3600000, Math.floor(gateTime));
    const timedOut = run.limit && gateTime >= run.limit * 1000;
    setSteering(timedOut ? 0 : (index === 0 ? -1 : 1)*gateSide);
    crossPortal(timedOut ? null : currentGate().answers[index], timedOut ? run.limit * 1000 : ms);
  }

  function crossPortal(value, ms) {
    const gate = currentGate();
    if (value !== null) audio.effect('portal-cross');
    const event=answerEvent(value,ms);
    if (gate.modern) {
      commit(event);
      return;
    }
    crossing = { event, elapsed: 0, start: gate.moving ? portalDistance(gate) : APPROACH,
    speed:gate.moving ? runnerSpeed(gate) : crossingSpeed, finish:answerTravel(gate) };
    panel.querySelectorAll('[data-answer]').forEach((button,side) => {
      button.disabled = true;
      button.dataset.entering = String(value === gate.answers[side]);
    });
    if (gate.written) updateWrittenAnswer();
  }

  function flush(finishCrossing = false, forceSave = false) {
    drag = null;
    if (!active()) return;
    if (finishCrossing && crossing) {
      commit(crossing.event);
      return;
    }
    freezeGateClock();
    const elapsed = Math.min(3600000, Math.floor(gateTime));
    if (continuousSteering(run.version)) {
      const position = steerCm(teamX);
      const travel = Math.floor(phaseTime);
      if (forceSave || run.position !== position || run.travel !== travel || deciding() && elapsed > run.elapsed) {
        run = { ...run, position, travel, elapsed: deciding() ? elapsed : run.elapsed };
        save(run, undefined, undefined, false);
      }
    } else if (deciding() && elapsed > run.elapsed) {
      run = { ...run, elapsed };
      save(run, undefined, undefined, false);
    }
  }

  function move(step) {
    if (crossing) {
      crossing.elapsed += step;
      const length = crossing.finish-crossing.start;
      const advance = Math.min(length, crossing.elapsed * crossing.speed);
      distance = track.distance + crossing.start + advance;
      if (advance === length) commit(crossing.event);
      return;
    }
    if (movingGate()) {
      const gate=currentGate();
      const available=gateTimeLimit(gate);
      phaseTime = Math.min(phaseTime + step, available);
      distance = track.distance+portalDistance(gate)*phaseTime/available;
      if (phaseTime === available) {
        setSteering(teamX);
        const index=portalAt(teamX);
        const value=gate.written ? run.draft ? Number(run.draft) : null : index===null ? null : gate.answers[index];
        crossPortal(value,run.submitted ?? available);
      }
      return;
    }
    if (deciding()) {
      gateSince ??= performance.now();
      if (run.limit && gateElapsed() >= run.limit * 1000) choose(0);
      return;
    }
    const phase = state.phase;
    const gate = currentGate();
    const speed = runnerSpeed(gate);
    const length = phaseTravel(phase,gate,atObstacle(gate),state.wave);
    if (!length || phase === 'retreat' && state.detour) return;
    phaseTime = Math.min(phaseTime + step, length/speed);
    distance = track.distance + Math.min(length, phaseTime*speed);
    if (phaseTime < length/speed) return;
    if (phase === 'gate') render(true);
    else if (driving()) commit({ type: 'drive', value: continuousSteering(run.version) ? steerCm(teamX) : Math.round(teamX/LEGACY_LANE_WIDTH)+1 });
    else if (phase === 'rally') commit({ type: needsRescue() ? 'detour' : gate.attacks ? 'contact' : 'fight' });
    else if (phase === 'retreat') commit({ type: 'rescue' });
    else commit({ type: 'continue' });
  }

  function battleLosses(total,enemyTotal,end = false) {
    if (total <= reportedLosses && enemyTotal <= reportedEnemyLosses || !end && phaseTime-lastBattleSignal < 320) return;
    overlays.change(reportedLosses-total,distance,teamX,false,-1.2);
    overlays.change(reportedEnemyLosses-enemyTotal,distance,0,true);
    audio.effect(impacts[impactIndex++ % impacts.length]);
    reportedLosses = total;
    reportedEnemyLosses = enemyTotal;
    lastBattleSignal = phaseTime;
  }

  function tick(now) {
    const dt = document.hidden ? 0 : Math.max(0, now-previous);
    previous = now;
    const blocked = paused() || document.hidden;
    if (review.open) {
      if (!blocked) {
        reviewRemaining=Math.max(0,reviewRemaining-dt);
        const seconds=String(Math.ceil(reviewRemaining/1000));
        if (reviewSeconds.textContent!==seconds) reviewSeconds.textContent=seconds;
        reviewTimer.style.transform=`scaleX(${reviewRemaining/ANSWER_REVIEW_MS})`;
        if (!reviewRemaining) review.close();
      }
      frame=requestAnimationFrame(tick);
      return;
    }
    // The animation loop may freeze a local checkpoint on pause. Logical events use commit().
    if (blocked && !wasPaused) {
      audio.stop();
      flush();
    }
    wasPaused = blocked;
    if (!blocked) {
      overlays.advance(dt);
      if (active()) {
        if (steering() && !crossing && keys.size) setSteering(targetX + (Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*lateralSpeed*Math.min(dt,120)/1000);
        const diff = targetX-teamX;
        teamX += Math.sign(diff)*Math.min(Math.abs(diff),lateralSpeed*Math.min(dt,120)/1000);
        move(movingGate() && !crossing && timedRunner(run.version) ? dt : Math.min(dt,120));
      }
    }
    const phase = active() ? state.phase : 'lobby';
    const gate = active() ? currentGate() : null;
    const clock = panel.querySelector('.runner-clock');
    if (clock) {
      const label = gateClockLabel();
      if (clock.textContent !== label) clock.textContent = label;
    }
    const moving = active() && !blocked && (!deciding() || movingGate() || Boolean(crossing)) && !finished(state);
    const battle = phase==='battle' ? battleFrame(state,gate,phaseTime) : null;
    const battleTime = battle?.progress ?? 0;
    const troops = battle?.allies ?? (active() ? state.troops : 12);
    const recruitment = recruitmentFrame(active() ? track.batches : [], distance, teamX,troops);
    const formed = Math.max(0, troops - recruitment.incoming);
    const count = panel.querySelector('[data-battle-count]');
    if (count && battle) {
      battleLosses((state.contactStart ?? state.before)-battle.allies,state.drones-battle.enemies);
      const text = `${formed} soldados · ${battle.enemies} drones`;
      if (count.textContent !== text) count.textContent = text;
    }
    const interval=now-lastPaint;
    if (interval < (scene?.frameTime ?? 33)-1) {
      frame = requestAnimationFrame(tick);
      return;
    }
    lastPaint = now;
    const world = active() ? roadFrame(track,state,gate,distance,runnerGate(course,state,state.index+1))
      : { objects: [], supply: [], portal: null };
    const lift=world.gap ? flightHeight(world.gap.z) : 0;
    if (lift>0 && !airborne && !blocked) {
      audio.effect('boost');
      const notice=panel.querySelector('[data-gap]');
      if (notice) notice.textContent=atObstacle(gate)?.blocked ?
        `Propulsores encendidos · Carriles cerrados: ${numberList.format(atObstacle(gate).blocked.map(lane=>String(lane+1)))}` : 'Propulsores encendidos';
      const instruction=controls.querySelector('.runner-instruction');
      if (notice && instruction) instruction.textContent='Elige un carril libre antes de aterrizar.';
    }
    airborne=lift>0;
    view.toggleAttribute('data-airborne',airborne);
    panel.querySelectorAll('[data-route]').forEach((button,index)=>{
      const selected=Number(teamX>0)===index;
      if (button.getAttribute('aria-pressed')!==String(selected)) button.setAttribute('aria-pressed',String(selected));
    });
    if (!blocked && recruitment.incoming < previousIncoming && now-lastJoin > 450) {
      audio.effect('join');
      lastJoin = now;
    }
    previousIncoming = recruitment.incoming;
    const enemyZ = -10.6 + 10.1*Math.min(1,battleTime/.34);
    const drones = battle?.enemies ?? 0;
    const points = paint({ interval, cameraSettings:cameraSettings(), phase, choosing: deciding(), distance, teamX, moving, ...world,
      troops, teamSize:formed, recruitment, drones, battleTime, enemyZ, enemyX:teamX*Math.min(.96,battleTime*2.85), dt:blocked ? 0 : Math.min(dt,66),
      impacts: overlays.impacts(distance) });
    overlays.render(points,formed,drones,recruitment.incoming,active());
    if (points.models) view.dataset.models = 'ready';
    if (phase === 'gate') {
      const [left,right] = points.portals;
      const separation=gate.expressions ? 124 : 78;
      const edgeMargin=(gate.expressions ? 56 : 44)*100/canvas.clientWidth;
      const offset = movingGate() && left && right
        ? Math.max(0, (separation*100 / canvas.clientWidth - (right.x-left.x)) / 2) : 0;
      panel.querySelectorAll('[data-answer]').forEach((button,index) => {
        if (movingGate() && !crossing) button.dataset.aimed = String(portalAt(teamX) === index);
        const point = points.portals[index];
        if (!point) return;
        const x=Math.max(edgeMargin,Math.min(100-edgeMargin,point.x+(index===0 ? -offset : offset)));
        button.style.setProperty('--gate-x', `${x.toFixed(2)}%`);
        button.style.setProperty('--gate-y', `${Math.max(portalFloor,point.y).toFixed(2)}%`);
      });
    }
    frame = requestAnimationFrame(tick);
  }

  function startRound(replay) {
    const config=configuredRound();
    if (!config.tables.length || ![1,2,3].includes(config.level)) return;
    const id=crypto.randomUUID();
    const priorLearning=replay ? {learning:replay.learning,inverse:replay.inverse} : config.guest ? {learning:emptyRunnerLearning,inverse:false} : learning();
    run = { ...config,...(replay ? {tables:replay.tables,level:replay.level,limit:replay.limit,mode:replay.mode,speedPercent:replay.speedPercent} : {}),
      id,seed:replay?.seed ?? id,elapsed:0,events:[],position:0,travel:0,...priorLearning };
    targetRecord=recordToBeat(run);
    run.goal=targetRecord ? {points:targetRecord.points,stage:targetRecord.stage} : null;
    course = runnerCourse(run);
    state = restoreRunner(run, course);
    track = newTrack();
    battles.length=0;
    battleHistory.open=false;
    overlays.clear();
    scoreEffects.replaceChildren();
    award.textContent='';
    lobby = false;
    targetX = teamX = 0;
    crossing = null;
    phaseTime = distance = gateTime = 0;
    gateSince = null;
    announcedGate = -1;
    previousIncoming = 0;
    lastJoin = -Infinity;
    audio.unlock();
    audio.effect('start');
    audio.say('ready');
    announceRoad();
    save(run);
    render(true);
  }
  root.addEventListener('submit', event => {
    if (!event.target.matches('.runner-config')) return;
    event.preventDefault();
    if (lobby && !paused()) startRound();
  },options);

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || paused() || review.open) return;
    if (button.hasAttribute('data-answer')) choose(Number(button.dataset.answer));
    if (button.hasAttribute('data-route') && atObstacle(currentGate())?.kind==='fork') setSteering(button.dataset.route==='0' ? -gateSide : gateSide);
    if (lobby && button.hasAttribute('data-replay')) {
      const replay=visibleRecords[Number(button.dataset.replay)];
      if (replay) startRound(replay);
      return;
    }
    const actionId = button.dataset.runner;
    if (actionId==='end' && active() && !finished(state) && run.mode==='endless') commit({type:'end'});
    if (actionId==='submit-answer') writeAnswer('Enter');
    if (button.dataset.action==='runner-digit') writeAnswer(button.dataset.value);
    if (button.dataset.action==='runner-delete') writeAnswer('Backspace');
    if (actionId === 'resume' && lobby && run && state) {
      lobby = false;
      targetRecord=run.goal===undefined ? recordToBeat(run) : run.goal;
      const continuous = continuousSteering(run.version);
      const gate = currentGate();
      targetX = teamX = continuous ? driveX(run.position ?? 0,true) : driveX(run.events.findLast(event => event.type === 'drive')?.value ?? 1,false);
      if (state.phase==='battle' && state.wave<gate.attacks?.length) {
        audio.unlock();
        commit({type:'contact'});
        return;
      }
      const travelDuration = movingGate() ? gateTimeLimit(gate) : (phaseTravel(state.phase,gate,atObstacle(gate),state.wave) ?? 0)/runnerSpeed(gate);
      phaseTime = continuous ? Math.min(run.travel ?? 0,travelDuration) : state.phase === 'gate' ? approachDuration : 0;
      if (state.phase === 'gate' && !movingGate() && (run.elapsed || phaseTime >= approachDuration-1)) phaseTime = approachDuration;
      gateTime = run.elapsed;
      gateSince = null;
      distance = track.distance + phaseTime * (movingGate() ? portalDistance(gate)/gateTimeLimit(gate) : runnerSpeed(gate));
      if (state.phase === 'battle') {
        const battle=battleFrame(state,gate,phaseTime);
        reportedLosses=(state.contactStart ?? state.before)-battle.allies;
        reportedEnemyLosses=state.drones-battle.enemies;
        lastBattleSignal = phaseTime;
      }
      if (!finished(state)) {
        audio.unlock();
        audio.effect('resume');
      }
      announcedGate = deciding() ? state.index : -1;
      previousIncoming = 0;
      render(true);
      if (state.phase==='feedback' && phaseTime===0) showWrongAnswer(gate,run.events.at(-1));
    } else if (actionId==='hint' && deciding() && !crossing) {
      audio.effect('hint');
      run={...run,hint:true};
      flush();
      render(true);
    } else if (actionId === 'lobby') {
      audio.stop();
      lobby = true;
      overlays.clear();
      render();
      controls.querySelector('select')?.focus({ preventScroll: true });
    }
  },options);

  root.addEventListener('change', event => {
    if (event.target.matches('.runner-config [name="graphics"]')) {
      quality=event.target.value;
      scene?.setQuality(quality);
      return;
    }
    if (event.target.matches('.runner-config [name="level"]')) showLevelDescription();
    if (lobby && event.target.matches('.runner-config select')) refreshRecords();
  },options);
  root.addEventListener('input', event => {
    if (steering() && !paused() && event.target.matches('.runner-steering input')) setSteering(Number(event.target.value)/100);
  },options);
  root.addEventListener('pointerdown', () => {
    if (active() && !paused() && !finished(state)) audio.unlock();
  },options);
  stage.addEventListener('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0 || event.target !== canvas || (!steering() && !deciding()) || paused() || crossing) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: targetX, portal: deciding() && !movingGate() };
    stage.setPointerCapture(event.pointerId);
  },options);
  stage.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId && !drag.portal && steering() && !paused())
      setSteering(drag.start + (event.clientX-drag.x)*2.65*limitX()/canvas.clientWidth);
  },options);
  stage.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX-drag.x;
    const dy = event.clientY-drag.y;
    const wasPortal = drag.portal;
    drag = null;
    if (wasPortal && Math.abs(dx) >= 26 && Math.abs(dx) > Math.abs(dy)) choose(dx < 0 ? 0 : 1);
    else if (!wasPortal && steering() && !paused() && Math.hypot(dx,dy) < 7)
      setSteering(((event.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth-.5)*2*limitX());
  },options);
  stage.addEventListener('pointercancel', () => { drag = null; },options);
  stage.addEventListener('lostpointercapture', () => { drag = null; },options);
  document.addEventListener('keydown', event => {
    if (writtenGate() && !paused() && !event.defaultPrevented && !event.isComposing &&
        !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
        (controls.contains(event.target) || panel.contains(event.target) || event.target===document.body) &&
        (/^[0-9]$/.test(event.key) || event.key==='Backspace' || event.key==='Enter' && !event.target.closest('button'))) {
      event.preventDefault();
      if (event.key!=='Enter' || !event.repeat) writeAnswer(event.key);
      return;
    }
    if (!active() || paused() || crossing || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest('a,select,input,textarea') || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    if ((!steering() && !deciding())) return;
    event.preventDefault();
    if (steering()) keys.add(event.key);
    else panel.querySelector(`[data-answer="${event.key === 'ArrowLeft' ? 0 : 1}"]`)?.focus({ preventScroll: true });
  },options);
  document.addEventListener('keyup', event => keys.delete(event.key),options);
  window.addEventListener('blur', () => keys.clear(),options);
  document.addEventListener('visibilitychange', () => { previous = performance.now(); drag = null; keys.clear(); },options);
  render();
  frame = requestAnimationFrame(tick);
  return {
    refreshRecords,
    acceptCheckpoint(checkpoint) {
      if (!lobby || !checkpoint || run && run.updated >= checkpoint.updated) return;
      restoreCheckpoint(checkpoint);
      render();
    },
    unlockAudio() {
      audio.unlock();
      if (lobby) {showLevelDescription();refreshRecords();}
    },
    pause() {
      audio.stop();
      flush();
    },
    flush() {
      audio.stop();
      flush(true);
    },
    destroy() {
      if (review.open) review.close();
      audio.dispose();
      flush(true);
      controller.abort();
      equationLayout.disconnect();
      cancelAnimationFrame(frame);
      scene?.dispose();
    }
  };
}
