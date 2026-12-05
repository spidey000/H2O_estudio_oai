import { hitsProp, LANES, MAX_STEER } from './runner-road.js';

export const RUNNER_NAME = 'Carrera de refuerzos';
export const RUNNER_PATH = '#/matematicas/escudron';
export const RUNNER_KEY = 'mixed:runner';
export const RUNNER_VERSION = 4;
export const MOVING_GATE_MS = 5000;
export const continuousSteering = version => [2,3,RUNNER_VERSION].includes(version);

const tableNumbers = Array.from({ length: 10 }, (_, index) => index + 1);
const startTroops = 12;
const maxEvents = 96;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const isInteger = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

function randomFor(seed) {
  let value = 2166136261;
  for (const char of seed) value = Math.imul(value ^ char.charCodeAt(0), 16777619) >>> 0;
  return limit => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return Math.floor(value / 4294967296 * limit);
  };
}

export function runnerCourse({ id, tables, level, version }) {
  const random = randomFor(id);
  const continuous = continuousSteering(version);
  const enhanced = version === RUNNER_VERSION;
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

function advance(state, course) {
  const index = state.index + 1;
  return { ...state, index, road: 0, phase: index === course.length ? 'complete' : 'road', detour: false, drones: null };
}

export function runnerRoad(gate, state) {
  return state.phase === 'detour'
    ? gate.detour.map(object => object.kind === 'pod' ? { ...object, amount: state.rescueAmount } : object)
    : gate.road;
}

export const neededReinforcements = (troops, drones) => Math.max(2, drones-troops+3);
export const battleStrength = (gate, troops) => gate.drones +
  (gate.reserve ? Math.floor(Math.max(0,troops - gate.drones - gate.reserve)*.7) : 0);

function transition(state, event, course, { limit, version }) {
  const gate = course[state.index];
  const { type, value } = event;
  if (state.phase === 'road' || state.phase === 'detour') {
    const road = runnerRoad(gate,state);
    const object = road[state.road];
    const edge = object.continuous ? MAX_STEER : 2;
    if (type !== 'drive' || !isInteger(value, object.continuous ? -edge : 0, edge)) return null;
    const hit = hitsProp(object,value,state.troops);
    const delta = hit ? object.kind === 'pod' ? object.amount : -Math.min(state.troops, object.amount) : 0;
    const index = state.road + 1;
    return { ...state, road: index, troops: state.troops + delta, delta,
      rescued: state.rescued + Math.max(0, delta), lost: state.lost - Math.min(0, delta),
      phase: index === road.length ? (state.phase === 'road' ? 'gate' : 'rally') : state.phase };
  }
  if (state.phase === 'gate' && type === 'answer') {
    const validValue = value === null || gate.answers.includes(value);
    const validTime = gate.moving ? event.ms === MOVING_GATE_MS :
      isInteger(event.ms, 0, 3600000) &&
      (value === null ? limit && event.ms === limit * 1000 : !limit || event.ms < limit * 1000);
    if (!validValue || !validTime) return null;
    const correct = value === gate.product;
    const troops = state.troops + (correct ? gate.product : 0);
    return { ...state, phase: 'feedback', choice: value, troops, drones: battleStrength(gate,troops),
      correct: state.correct + Number(correct), recruited: state.recruited + (correct ? gate.product : 0),
      expired: state.expired + Number(value === null && !gate.moving),
      missed: state.missed + Number(value === null && gate.moving), delta: 0 };
  }
  if (state.phase === 'feedback' && type === 'continue') {
    return gate.drones ? { ...state, phase: 'rally' } : advance(state, course);
  }
  if (state.phase === 'rally' && type === 'detour' && !state.detour && state.troops <= state.drones) {
    return { ...state, phase: 'detour', road: 0, detour: true, rescueAmount: neededReinforcements(state.troops, state.drones) };
  }
  if (state.phase === 'rally' && type === 'fight') {
    return { ...state, phase: 'battle', before: state.troops, troops: Math.max(0, state.troops - state.drones),
      lost: state.lost + Math.min(state.troops, state.drones) };
  }
  if (state.phase === 'battle' && type === 'continue') {
    if (state.troops > 0) return advance(state, course);
    return { ...state, phase: version === RUNNER_VERSION ? 'defeat' : 'retreat' };
  }
  if (state.phase === 'retreat' && type === 'rescue' && !state.detour) {
    return { ...state, phase: 'detour', road: 0, troops: state.before, lost: state.lost - state.before, detour: true, rescueAmount: neededReinforcements(state.before, state.drones) };
  }
  return null;
}

export function restoreRunner(run, course, onEvent) {
  let state = { phase: 'road', index: 0, road: 0, troops: startTroops, rescued: 0,
    lost: 0, correct: 0, recruited: 0, expired: 0, missed: 0, delta: 0, detour: false, drones: null };
  for (const event of run.events) {
    const next = transition(state, event, course, run);
    if (!next) return null;
    onEvent?.(state, course[state.index], event);
    state = next;
  }
  return state;
}

export function runnerEvent(run, course, state, event) {
  if (run.events.length >= maxEvents) return null;
  const next = transition(state, event, course, run);
  if (!next) return null;
  return { state: next, run: { ...run, events: [...run.events, event], elapsed: 0,
    ...(continuousSteering(run.version) ? { travel: 0 } : {}) } };
}

export function cleanRunner(value) {
  if (!value || !uuid.test(value.id) || !Array.isArray(value.tables) ||
      !isInteger(value.tables.length, 1, 10) || new Set(value.tables).size !== value.tables.length ||
      !value.tables.every(table => tableNumbers.includes(table)) || !isInteger(value.level, 1, 3) ||
      !isInteger(value.limit, 0, 120) || !isInteger(value.elapsed, 0, 3600000) ||
      !Array.isArray(value.events) || value.events.length > maxEvents ||
      !value.events.every(event => event && typeof event.type === 'string')) return null;
  const { id, tables, level, limit, elapsed, updated, version, position, travel } = value;
  const continuous = continuousSteering(version);
  if (version !== undefined && !continuous || continuous &&
      (!isInteger(position ?? 0, -MAX_STEER, MAX_STEER) || !isInteger(travel ?? 0, 0, 10000))) return null;
  const events = value.events.map(({ type, value, ms }) => ({
    type, ...(['drive', 'answer'].includes(type) ? { value } : {}), ...(type === 'answer' ? { ms } : {})
  }));
  const run = { id, tables, level, limit, elapsed, events, updated,
    ...(continuous ? { version, position: position ?? 0, travel: travel ?? 0 } : {}) };
  return restoreRunner(run, runnerCourse(run)) ? run : null;
}

export function runnerAttempts(run, course, at) {
  let index = 0;
  return run.events.flatMap(event => {
    if (event.type !== 'answer') return [];
    const gate = course[index++];
    if (event.value === null) return [];
    return [{ id: `${run.id}:${index - 1}`, round: run.id, mode: 'runner', level: run.level,
      roundSize: course.length, table: gate.table, factor: gate.factor, flipped: gate.flipped,
      answer: event.value, correct: event.value === gate.product, ms: event.ms, at }];
  });
}
