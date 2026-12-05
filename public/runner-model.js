import { laneX, LANES, MAX_STEER, roadImpact } from './runner-road.js';
import { materializeChallenge, resultChallenge, runnerChallengeTemplates, runnerDifficulty, validRunnerLearning } from './runner-challenges.js';

export const RUNNER_NAME = 'Carrera de refuerzos';
export const RUNNER_PATH = '#/matematicas/escudron';
export const RUNNER_KEY = 'mixed:runner';
export const RUNNER_VERSION = 8;
export const RUNNER_LAYOUT = 'jumps-contact';
const previousJumpLayout = 'jumps';
export const DEFAULT_RUNNER_SPEED = 100;
export const RUNNER_SPEED_RANGE = Object.freeze({ min: 75, max: 125 });
export const validRunnerSpeed = percent => Number.isInteger(percent) &&
  percent>=RUNNER_SPEED_RANGE.min && percent<=RUNNER_SPEED_RANGE.max;
export const MOVING_GATE_MS = 5000;
export const DEFAULT_RUNNER_SECONDS = MOVING_GATE_MS/1000;
export const MAX_RUNNER_SECONDS = 30;
export const defaultRunnerTimes = Object.freeze([DEFAULT_RUNNER_SECONDS,DEFAULT_RUNNER_SECONDS,DEFAULT_RUNNER_SECONDS]);
export const continuousSteering = version => [2,3,4,5,6,7,RUNNER_VERSION].includes(version);
export const timedRunner = version => [6,7,RUNNER_VERSION].includes(version);
export const runnerFinished = state => ['complete','defeat','ended'].includes(state?.phase);
export const runnerPlayer = run => run?.guest || 'Hugo';
export const runnerGuest = name => typeof name==='string' ? name.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim().replace(/\s+/gu,' ').slice(0,24).trim() : '';

const tableNumbers = Array.from({ length: 10 }, (_, index) => index + 1);
const startTroops = 12;
const maxEvents = 180;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const isInteger = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const validRunnerSeconds = value => isInteger(value,1,MAX_RUNNER_SECONDS);
export const validRunnerTimes = times => Array.isArray(times) && times.length===3 &&
  [0,1,2].every(index=>validRunnerSeconds(times[index]));
const hasTemplates = version => version===5 || timedRunner(version);
const endlessCourses = new WeakMap();
const score = { answer:100, pod:25, dodge:10, patrol:100, boss:250 };

function routesAt(template, road, index, level, random, works) {
  const jump = index===2;
  const left = jump && template.question.factor===10 ? {...template.question,factor:7} : template.question;
  const right = {...left,factor:jump ? Math.max(left.factor+1,8) : (left.factor+random(9))%10+1};
  const choices = [left,right].map(question=>resultChallenge(template,question));
  const obstacle = (kind,lane,tail) => ({kind,lane,continuous:true,amount:2+Number(level>1),...(tail===undefined ? {} : {tail})});
  const safe = [obstacle(works ? 'worksite' : 'car',4),{kind:'pod',lane:2,continuous:true,amount:3},
    obstacle(works ? 'pothole' : 'car',1),obstacle(works ? 'rubble' : 'car',3)];
  const risky = works ? [
    obstacle('worksite',1,2),{kind:'gap',lane:2,continuous:true},obstacle('pothole',3,4),obstacle('rubble',0,1),obstacle('car',5),
    ...(level>1 ? [obstacle('worksite',2,3)] : [])
  ] : [obstacle('car',1,2),{kind:'gap',lane:2,continuous:true},obstacle('car',3,4),obstacle('car',0,1),obstacle('car',4,5),
    ...(level>1 ? [obstacle('car',2,3)] : [])];
  return { road:[...road.slice(0,2),{kind:'fork',lane:2,continuous:true}],
    routes:choices.map((challenge,side)=>({challenge,jump:jump && side===1,
      road:jump ? side===0 ? safe : risky : [...road.slice(2),obstacle(works ? 'pothole' : 'car',side===0 ? 1 : 4),
        obstacle(works ? 'worksite' : 'car',side===0 ? 4 : 1)]})) };
}

function randomFor(seed) {
  let value = 2166136261;
  for (const char of seed) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  return limit => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return Math.floor(value / 4294967296 * limit);
  };
}

function missionCourse(run, random, stage=1) {
  const { level, version } = run;
  const timed = timedRunner(version);
  const expanded = version>=7;
  const modern = version===RUNNER_VERSION;
  const jumping = modern && [RUNNER_LAYOUT,previousJumpLayout].includes(run.layout);
  const works = jumping || modern && run.layout==='works';
  const rule = runnerDifficulty[level-1];
  const templates = runnerChallengeTemplates(run,random,timed ? (run.limit ?? DEFAULT_RUNNER_SECONDS)*1000 : undefined);
  let troops = startTroops;
  return templates.map((local,index) => {
    const template=stage===1 ? local : {...local,index:(stage-1)*rule.count+index};
    const shield = template.type === 'ultron_shield';
    const last = index === templates.length-1;
    const reserve = 6-level;
    const road = [];
    const add = (kind, amount) => {
      const previous = road.at(-1)?.lane ?? random(LANES);
      road.push({kind,amount,continuous:true,lane:(previous+1+random(LANES-1))%LANES});
    };
    const rotation=(index+stage-1)%3;
    add(works ? rotation===1 ? 'pothole' : 'worksite' : 'car',2+Number(level>1));
    if (!shield || index === templates.length-rule.layers) {
      add('pod',2+random(3));
      add(works ? ['pothole','worksite','rubble'][rotation] : 'car',2+Number(level>1));
      if (level > 1 || index % 2 === 0) add('trap',level+1);
      if (level === 3 && index%2) add('rubble',3);
    }
    if (expanded) {
      add(works ? ['rubble','pothole','worksite'][rotation] : 'car',2+Number(level>1));
      add('rubble',2);
      if (!shield) add(works ? ['worksite','car','pothole'][rotation] : 'car',2+Number(level>1));
      if (level>1) add('trap',level+1);
    }
    if (modern) {
      const combo=run.mode!=='endless' || stage>1;
      if (combo && !shield && index%2===0) road.splice(1,0,{kind:'supplies',lane:1,safe:3,risky:10,amount:level+2,continuous:true,...(works ? {works:true} : {})});
      if (combo && !shield && index%2===1) road.splice(0,2,
        {kind:works ? 'worksite' : 'rubble',lane:4,continuous:true,amount:2},
        {kind:'convoy',lane:3,from:0,continuous:true,amount:level+2},
        {kind:'trap',lane:2,fixed:true,continuous:true,amount:level+2});
      if (!combo) road.splice(3);
    }
    const fork=expanded && !shield && (index===0 || index===2 && (run.mode!=='endless' || stage>1) || level>1 && index===4)
      ? routesAt(template,road,index,level,random,works) : null;
    if (!shield) troops += template.initial.product;
    const drones = rule.patrols.includes(index) || last ? Math.max(1,troops-reserve) : 0;
    if (drones) troops -= drones;
    const lane = drones ? random(LANES) : 0;
    const attacks=modern && last && run.layout!==RUNNER_LAYOUT ? Array.from({length:Math.min(4,1+Math.ceil(stage/2))},(_,wave)=>{
      const first=(index+stage+wave*3)%LANES;
      return Array.from({length:stage>=4 ? 3 : 2},(_,offset)=>(first+offset)%LANES);
    }) : null;
    const prepare = objects => jumping ? objects.map(object => {
      if (object.kind==='supplies') return {...object,landing:true};
      if (!['pothole','gap'].includes(object.kind)) return object;
      return {...object,kind:'gap',amount:object.amount ?? level+1,
        blocked:[object.lane,object.tail ?? (object.lane+1)%LANES]};
    }) : objects;
    const route = fork && { road:prepare(fork.road), routes:fork.routes.map(branch=>({...branch,road:prepare(branch.road)})) };
    const speed = modern ? Math.min(1.48,rule.speed+.07*(stage-1)+(jumping ? .22*index/(templates.length-1) : 0)) : rule.speed;
    return { ...template.initial, template, road:prepare(road), ...route, compact:true, moving:true,
      speed:speed*((run.speedPercent ?? DEFAULT_RUNNER_SPEED)/100), written:timed && level===2,
      ...(modern ? {modern,stage,boss:last,attacks,...(jumping ? {gradual:true} : {})} : {}),
      approachRate:level === 1 ? .75 : !timed && level === 2 && template.duration > rule.time ? .88 : 1,
      shieldLayers:shield ? rule.layers : 0, shieldPercent:shield ? rule.shield : 0, drones:drones && modern ? drones+(stage-1)*(level+2) : drones, reserve,
      ...(drones ? { detour:[{kind:'pod',lane,continuous:true},{kind:'trap',lane,amount:4,continuous:true}] } : {}) };
  });
}

export function runnerCourse(run) {
  const { id, tables, level, version } = run;
  const random = randomFor(run.seed ?? id);
  if (hasTemplates(version)) {
    const course=missionCourse(run,random);
    if (run.mode==='endless') endlessCourses.set(course,run);
    return course;
  }
  const continuous = continuousSteering(version);
  const enhanced = version === 4;
  const compact = enhanced || version === 3;
  const lanes = continuous ? LANES : 3;
  const gates = [];
  const count = enhanced ? 6 + level : compact ? 5 + level : level === 3 ? 5 : 4;
  const pool = tables.flatMap(table => tableNumbers.map(factor => ({ table, factor })));
  const firstTable = tables[random(tables.length)];
  for (let index = 0; index < count; index++) {
    const preferred = pool.filter(question => question.table === tables[(tables.indexOf(firstTable) + index) % tables.length]);
    const question = preferred[random(preferred.length)];
    pool.splice(pool.indexOf(question), 1);
    const { table, factor } = question;
    const product = table * factor;
    const neighbour = factor === 1 ? 2 : factor === 10 ? 9 : factor + (random(2) ? 1 : -1);
    const answers = [product, table * neighbour];
    if (random(2)) answers.reverse();
    const road = [
      { kind: index % 2 ? 'rubble' : 'car', lane: random(lanes), amount: 2 + Number(level > 1) },
      { kind: 'pod', lane: random(lanes), amount: 2 + random(3) },
      ...(compact || level > 1 || continuous && index > 0 ? [{ kind: 'trap', lane: random(lanes), amount: level + 1 }] : [])
    ];
    if (compact && (level === 3 || level === 2 && index > 0)) {
      const lane = (road.at(-1).lane + 1 + random(lanes - 1)) % lanes;
      road.push({ kind: 'trap', lane, amount: level + 1 });
    }
    gates.push({ ...question, product, answers, road: continuous ? road.map(prop => ({ ...prop, continuous })) : road,
      ...(compact ? { compact } : {}), ...(enhanced && level === 2 ? { moving: true } : {}),
      flipped: level === 3 && random(2) === 1, drones: 0 });
  }
  if (enhanced) {
    let troops = startTroops;
    for (let index = 0; index < count; index++) {
      const gate = gates[index];
      troops += gate.product;
      if (index % 2 && index < count - 2 || index === count - 1) {
        gate.reserve = 6 - level;
        gate.drones = Math.max(1, troops - gate.reserve);
        troops -= gate.drones;
      }
      if (index % 2) {
        const lane = (gate.road[0].lane + 2 + random(lanes - 3)) % lanes;
        gate.road.splice(1,0,{ kind: 'rubble', lane, amount: 2 + Number(level > 1), continuous });
      }
    }
  } else {
    gates[1].drones = startTroops + gates[0].product + Math.floor((gates[1].product - 1) / 2);
    const remaining = gates.reduce((total, gate) => total + gate.product, startTroops - gates[1].drones);
    gates.at(-1).drones = Math.max(1, remaining - Math.max(1, Math.ceil(gates.at(-1).product / 2)));
  }
  for (const gate of gates) {
    if (!gate.drones) continue;
    const lane = random(lanes);
    gate.detour = [{ kind: 'pod', lane, continuous }, { kind: 'trap', lane, amount: 4, continuous }];
  }
  return gates;
}

function gateAt(course,index) {
  const run=endlessCourses.get(course);
  while (run && course.length<=index) {
    const stage=course.length/runnerDifficulty[run.level-1].count+1;
    course.push(...missionCourse(run,randomFor(`${run.seed ?? run.id}:${stage}`),stage));
  }
  return course[index];
}

export function runnerGate(course,state,index=state.index) {
  const gate=gateAt(course,index);
  if (gate?.routes && index===state.index && state.branch!==undefined) return {...gate,...gate.routes[state.branch].challenge};
  const challenge=gate?.template ? {...gate,...materializeChallenge(gate.template,state)} : gate;
  return index===state.index && state.contactOnly ? {...challenge,attacks:null} : challenge;
}

export const rightChoice = (gate,value) => value === (gate.correct ?? gate.product);
export const gateTimeLimit = gate => gate.duration ?? MOVING_GATE_MS;
export const battlePower = state => Math.ceil(state.drones * 100 / (100-(state.protection ?? 0)));
export const runnerAttackLoss = (state, gate, position) =>
  gate.attacks[state.wave].some(lane=>Math.abs(position/100-laneX(lane))<1.075)
    ? Math.min(state.troops,3+gate.stage) : 0;

export function portalResult(gate, troops, value) {
  const correct=rightChoice(gate,value);
  if (!gate.template) return {correct,reward:correct ? gate.product : 0,loss:0};
  const reward=gate.type === 'ultron_shield' ? 0 : correct ? gate.product :
    gate.type === 'numerical_superiority' && gate.answers.includes(value) ? value : 0;
  const loss=!correct && value !== null && !reward && gate.type !== 'ultron_shield' ? Math.ceil(troops*gate.penalty/100) : 0;
  return {correct,reward,loss};
}

function scheduleReview(state,gate,course) {
  const start=gate.template.retryOffset;
  const offset=[start,2,3,4].find(distance => {
    const index=state.index+distance;
    return course[index]?.template && !course[index].routes && !state.reviews[index] &&
      !(gate.type==='ultron_shield' && course[index].shieldLayers);
  });
  return offset ? {...state.reviews,[state.index+offset]:{table:gate.table,factor:gate.factor,type:gate.type}} : state.reviews;
}

function advance({contactStart,contactOnly,...state}, course) {
  const index = state.index + 1;
  const gate=gateAt(course,index);
  return { ...state, index, road: 0, branch:undefined, phase: gate ? 'road' : 'complete', detour: false, drones: null,
    ...(gate?.modern && gate.stage!==state.stage ? {stage:gate.stage,shield:null,reviews:{},protection:0} : {}),
    resultWins:state.resultWins+Number(Boolean(state.resultWin)),resultWin:false };
}

export function runnerRoad(gate, state) {
  if (state.phase==='detour') return gate.detour.map(object=>object.kind==='pod' ? {...object,amount:state.rescueAmount} : object);
  return gate.routes && state.branch!==undefined ? [...gate.road,...gate.routes[state.branch].road] : gate.road;
}

export const neededReinforcements = (troops, drones) => Math.max(2, drones-troops+3);
export const battleStrength = (gate,troops,protection=0) => !gate.drones || gate.modern ? gate.drones : gate.drones +
  (gate.reserve ? Math.floor(Math.max(0,troops-gate.drones-gate.reserve)*.7*(100-protection)/100) : 0);

function transition(state, event, course, { limit, version },gate=runnerGate(course,state)) {
  const { type, value } = event;
  if (type==='end' && endlessCourses.has(course) && !runnerFinished(state)) return {...state,phase:'ended'};
  if (state.phase === 'road' || state.phase === 'detour') {
    const road = runnerRoad(gate,state);
    const object = road[state.road];
    const edge = object.continuous ? MAX_STEER : 2;
    if (type !== 'drive' || !isInteger(value, object.continuous ? -edge : 0, edge)) return null;
    if (object.kind==='fork') return {...state,road:state.road+1,branch:Number(value>0),delta:0};
    const hit=roadImpact(object,value,state.troops);
    const delta=hit ? hit.kind==='pod' ? hit.amount : -Math.min(state.troops,hit.amount) : 0;
    const points=hit?.kind==='pod' ? state.phase==='road' ? score.pod : 0 :
      !hit && !['pod','gap'].includes(object.kind) ? score.dodge : 0;
    const index = state.road + 1;
    return { ...state, road: index, troops: state.troops + delta, delta,
      ...(gate.modern ? {points:state.points+points} : {}),
      rescued: state.rescued + Math.max(0, delta), lost: state.lost - Math.min(0, delta),
      phase: gate.modern && state.troops+delta===0 ? 'defeat' : index === road.length ? (state.phase === 'road' ? 'gate' : 'rally') : state.phase };
  }
  if (state.phase === 'gate' && type === 'answer') {
    const validValue = value === null || (gate.written ? isInteger(value,0,999) : gate.answers.includes(value));
    const validTime = (gate.modern || gate.written) && value !== null ? isInteger(event.ms,0,gateTimeLimit(gate)) :
      gate.moving ? event.ms === gateTimeLimit(gate) :
      isInteger(event.ms, 0, 3600000) &&
      (value === null ? limit && event.ms === limit * 1000 : !limit || event.ms < limit * 1000);
    if (!validValue || !validTime) return null;
    if (event.early!==undefined && (!gate.modern || event.early!==true || value===null)) return null;
    if (event.hint!==undefined && (!gate.template || event.hint!==true)) return null;
    const {correct,reward,loss}=portalResult(gate,state.troops,value);
    const troops = state.troops+reward-loss;
    const shield = gate.shieldLayers ? Math.max(0,(state.shield ?? gate.shieldLayers)-Number(correct)) : state.shield;
    const protection=gate.shieldLayers ? shield*gate.shieldPercent : 0;
    return { ...state, phase: gate.modern && !troops ? 'defeat' : 'feedback', choice: value, troops, drones:battleStrength(gate,troops,protection),
      ...(gate.modern ? {points:state.points+(correct ? score.answer : 0)} : {}),
      correct: state.correct + Number(correct), recruited: state.recruited+reward,lost:state.lost+loss,reward,penalty:loss,
      resultWin:correct && gate.type==='result_gate',
      reviews:gate.template && value!==null && !correct ? scheduleReview(state,gate,course) : state.reviews,
      shield,protection,
      expired: state.expired + Number(value === null && (!gate.moving || Boolean(gate.written))),
      missed: state.missed + Number(value === null && gate.moving && !gate.written), delta: 0 };
  }
  if (state.phase === 'feedback' && type === 'continue') {
    return gate.drones ? { ...state, phase: 'rally' } : advance(state, course);
  }
  if (state.phase === 'rally' && type === 'detour' && !state.detour && state.troops <= battlePower(state)) {
    return { ...state, phase: 'detour', road: 0, detour: true, rescueAmount: neededReinforcements(state.troops,battlePower(state)) };
  }
  // Saved rounds can still contain the original fight and evade events.
  const legacyContact=type==='contact' && gate?.attacks &&
    (state.phase==='rally' || state.phase==='battle' && state.wave<gate.attacks.length);
  if (legacyContact || state.phase==='rally' && type==='fight') {
    if (!legacyContact && gate.attacks) return {...state,phase:'battle',wave:0,before:state.troops,dronesBeaten:0};
    const loss=Math.min(state.troops,battlePower(state));
    const dronesBeaten=Math.min(state.drones,Math.floor(loss*(100-state.protection)/100));
    return { ...state, phase: 'battle', before: state.troops, troops:state.troops-loss, dronesBeaten,
      ...(legacyContact ? {contactOnly:true} : {}),
      lost:state.lost+loss };
  }
  if (state.phase==='battle' && gate.attacks && type==='evade') {
    if (!isInteger(value,-MAX_STEER,MAX_STEER) || state.wave>=gate.attacks.length) return null;
    const damage=runnerAttackLoss(state,gate,value);
    const last=state.wave===gate.attacks.length-1;
    const contact=last ? Math.min(state.troops-damage,battlePower(state)) : 0;
    if (gate.gradual && last && state.troops>damage) {
      return {...state,wave:state.wave+1,contactStart:state.troops-damage,troops:state.troops-damage-contact,
        lost:state.lost+damage+contact,dronesBeaten:Math.min(state.drones,Math.floor(contact*(100-state.protection)/100))};
    }
    return {...state,wave:state.wave+1,troops:state.troops-damage-contact,lost:state.lost+damage+contact,
      dronesBeaten:Math.min(state.drones,Math.floor(contact*(100-state.protection)/100)),
      phase:state.troops===damage+contact ? 'defeat' : 'battle'};
  }
  if (state.phase === 'battle' && type === 'continue') {
    if (gate.attacks && state.wave<gate.attacks.length) return null;
    if (state.troops > 0) return advance(gate.modern ? {...state,points:state.points+(gate.boss ? score.boss : score.patrol)} : state,course);
    return { ...state, phase: version >= 4 ? 'defeat' : 'retreat' };
  }
  if (state.phase === 'retreat' && type === 'rescue' && !state.detour) {
    return { ...state, phase: 'detour', road: 0, troops: state.before, lost: state.lost - state.before, detour: true, rescueAmount: neededReinforcements(state.before, state.drones) };
  }
  return null;
}

export function restoreRunner(run, course, onEvent) {
  let state = { phase: 'road', index: 0, road: 0, troops: startTroops, rescued: 0,
    lost: 0, correct: 0, recruited: 0, expired: 0, missed: 0, delta: 0, detour: false, drones: null,
    resultWins:0, reviews:{}, shield:null, protection:0,
    ...(run.version===RUNNER_VERSION ? {points:0,stage:1} : {}) };
  for (const event of run.events) {
    const gate=runnerGate(course,state);
    const next = transition(state, event, course, run,gate);
    if (!next) return null;
    onEvent?.(state,gate,event,next);
    state = next;
  }
  return state;
}

export function runnerEvent(run, course, state, event) {
  if (run.mode!=='endless' && run.events.length >= maxEvents) return null;
  const next = transition(state, event, course, run);
  if (!next) return null;
  const { draft, submitted, ...rest } = run;
  return { state: next, run: { ...rest, events: [...run.events, event], elapsed: 0,
    ...(continuousSteering(run.version) ? { travel: 0 } : {}), ...(run.hint ? {hint:false} : {}) } };
}

export function cleanRunner(value) {
  if (!value || !uuid.test(value.id) || !Array.isArray(value.tables) ||
      !isInteger(value.tables.length, 1, 10) || new Set(value.tables).size !== value.tables.length ||
      !value.tables.every(table => tableNumbers.includes(table)) || !isInteger(value.level, 1, 3) ||
      !isInteger(value.limit, 0, 120) || !isInteger(value.elapsed, 0, 3600000) ||
      !Array.isArray(value.events) || value.mode!=='endless' && value.events.length > maxEvents ||
      !value.events.every(event => event && typeof event.type === 'string')) return null;
  const { id, tables, level, limit, elapsed, updated, version, position, travel, learning, inverse, hint, draft, submitted } = value;
  const modern=version===RUNNER_VERSION;
  const {seed=id,guest='',mode='mission',goal,layout,speedPercent}=value;
  if (modern ? !uuid.test(seed) || !['mission','endless'].includes(mode) || runnerGuest(guest)!==guest :
    value.mode!==undefined || value.guest!==undefined || value.seed!==undefined || goal!==undefined) return null;
  if (goal!=null && (!isInteger(goal.points,0,Number.MAX_SAFE_INTEGER) || !isInteger(goal.stage,1,1000000000))) return null;
  if (speedPercent!==undefined && (!modern || !validRunnerSpeed(speedPercent))) return null;
  if (layout!==undefined && (!modern || !['works',previousJumpLayout,RUNNER_LAYOUT].includes(layout))) return null;
  const continuous = continuousSteering(version);
  if (version !== undefined && !continuous || continuous &&
      (!isInteger(position ?? 0, -MAX_STEER, MAX_STEER) || !isInteger(travel ?? 0, 0, timedRunner(version) ? MAX_RUNNER_SECONDS*1000 : 15000))) return null;
  if (hasTemplates(version) && ((version===5 ? limit!==0 : !validRunnerSeconds(limit)) ||
      !validRunnerLearning(learning) || typeof inverse!=='boolean')) return null;
  if (value.events.some(event => event.hint !== undefined && (event.hint !== true || event.type!=='answer' || !hasTemplates(version)))) return null;
  if (draft!==undefined && (typeof draft!=='string' || !/^\d{0,3}$/.test(draft)) ||
      submitted!==undefined && (!draft || !isInteger(submitted,0,Math.min(travel ?? 0,limit*1000)))) return null;
  if (modern && value.events.some(event=>event.type==='answer' && event.at!==undefined && !isInteger(event.at,1,Date.now()+300000))) return null;
  const events = value.events.map(({ type, value, ms, hint, early, at }) => ({
    type, ...(['drive', 'answer','evade'].includes(type) ? { value } : {}),
    ...(type === 'answer' ? { ms, ...(hint ? {hint} : {}), ...(modern && early ? {early:true} : {}), ...(modern && at ? {at} : {}) } : {})
  }));
  const run = { id, tables, level, limit, elapsed, events, updated,
    ...(continuous ? { version, position: position ?? 0, travel: travel ?? 0 } : {}),
    ...(hasTemplates(version) ? {learning,inverse,...(hint===true ? {hint} : {})} : {}),
    ...(modern ? {seed,guest,mode,...(goal===undefined ? {} : {goal:goal ? {points:goal.points,stage:goal.stage} : null}),
      ...(layout===undefined ? {} : {layout}),...(speedPercent===undefined ? {} : {speedPercent})} : {}) };
  const state=restoreRunner(run, runnerCourse(run));
  if (!state || draft!==undefined && (!timedRunner(version) || level!==2 || state.phase!=='gate')) return null;
  return draft===undefined ? run : {...run,draft,...(submitted!==undefined ? {submitted} : {})};
}

export function runnerAttempts(run, course, at) {
  if (run.guest) return [];
  const attempts=[];
  restoreRunner(run,course,(state,gate,event) => {
    const attempt=runnerAttempt(run,course,state,gate,event,at);
    if (attempt) attempts.push(attempt);
  });
  return attempts;
}

export function runnerAttempt(run,course,state,gate,event,at) {
  if (run.guest || event.type!=='answer' || event.value===null) return null;
  return {id:`${run.id}:${state.index}`,round:run.id,mode:'runner',level:run.level,
    ...(run.mode==='endless' ? {} : {roundSize:course.length}),table:gate.table,factor:gate.factor,flipped:gate.flipped,
    answer:event.value,correct:rightChoice(gate,event.value),ms:event.ms,at:event.at ?? at,
    ...(gate.template ? {challenge:{type:gate.type,...(gate.missing!==undefined ? {missing:gate.missing} : {}),
      ...(gate.other ? {other:gate.other} : {})},hintsUsed:Number(event.hint===true)} : {})};
}
