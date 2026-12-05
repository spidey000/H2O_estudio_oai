import { battlePower, battleStrength, gateTimeLimit, portalResult, runnerRoad } from './runner-model.js';
import { gatePod, RECRUIT_DISTANCE } from './runner-formation.js';
import { hitsProp, propX } from './runner-road.js';

export const SPEED = 20 / 1830;
export const ROAD_STEP = 20;
// A pickup at the end of the road has time to join before the next question.
export const APPROACH = 15;
const GATE_GAP = 8;
export const MOVING_APPROACH = APPROACH + GATE_GAP;
const WAIT_AT_CROSSING = 2.8;
const CROSSING_LENGTH = GATE_GAP + WAIT_AT_CROSSING;
const CORE_FINISH_GAP = 11;
// Clear the largest props only after they have gone past the chase camera.
const BEHIND_CAMERA = 27;

export const TRAVEL = {
  road: ROAD_STEP, detour: ROAD_STEP, gate: APPROACH, crossing: CROSSING_LENGTH,
  feedback: 15, rally: 10, battle: 24, retreat: 8
};
export function phaseTravel(phase,gate) {
  if (phase==='road' && gate?.compact) return 14;
  if (phase==='feedback' && gate?.template) return 26;
  return TRAVEL[phase];
}
export const runnerSpeed = gate => SPEED * (gate?.speed ?? 1);
export const portalDistance = gate => gate?.template
  ? gateTimeLimit(gate)*runnerSpeed(gate)*gate.approachRate : MOVING_APPROACH;
export const answerTravel = gate => portalDistance(gate)+WAIT_AT_CROSSING;

export const portalLabels = gate => gate.expressions?.map(({table,factor})=>`${table} × ${factor}`) ?? gate.answers;
const crossingAt = (at, gate) => ({ at, pods:gate.shieldLayers ? 0 : gate.table,
  answers:gate.written ? null : portalLabels(gate), unlockedAt:null });
const roadAhead = (road, at, step) => road.map((prop, index) => ({ ...prop, at: at + (index + 1) * step }));

export function newTrack() {
  return { distance: 0, passed: [], batches: [], portal: null, coreAt: null };
}

export function recordTravel(track, state, gate, event, final = false, nextState) {
  const phase = state.phase;
  const length = event.type === 'answer' ? answerTravel(gate) : phaseTravel(phase, gate);
  const distance = track.distance + length;
  const passed = track.passed.filter(prop => distance - prop.at <= BEHIND_CAMERA);
  const batches = track.batches.filter(batch => distance - batch.at < RECRUIT_DISTANCE);
  let portal = track.portal;
  let coreAt = track.coreAt;
  if (event.type === 'drive') {
    const road = runnerRoad(gate, state);
    const object = road[state.road];
    const collected = object.kind === 'pod' && hitsProp(object,event.value,state.troops);
    passed.push({ ...object, at: distance, collected });
    if (collected) {
      batches.push({ at: distance, before: state.troops, amount: object.amount,
        pods: [{ at: distance, x: propX(object) }] });
    }
    if (phase === 'road' && state.road === road.length - 1) {
      portal = crossingAt(distance + portalDistance(gate), gate);
    }
  } else if (event.type === 'answer') {
    const {reward,loss}=portalResult(gate,state.troops,event.value);
    if (reward) {
      const groups=gate.expressions?.find(({table,factor})=>table*factor===event.value)?.table;
      portal = { ...portal, pods: groups ?? portal.pods, unlockedAt: distance };
      batches.push({ at: distance, before: state.troops, amount:reward,
        pods: Array.from({ length: portal.pods }, (_, index) => gatePod(index, portal.pods, portal.at)) });
    }
    if (final) {
      const reinforced = state.troops+reward-loss;
      const enemy = nextState ? battlePower(nextState) : battleStrength(gate,reinforced);
      const rescue = reinforced <= enemy ? gate.detour.length * TRAVEL.detour + TRAVEL.rally : 0;
      coreAt = distance + phaseTravel('feedback',gate) + TRAVEL.rally + rescue + TRAVEL.battle + CORE_FINISH_GAP;
    }
  } else if (final && event.type === 'fight') {
    coreAt = distance + TRAVEL.battle + CORE_FINISH_GAP;
  }
  return { distance, passed, batches, portal, coreAt };
}

export function roadFrame(track, state, gate, distance, nextGate) {
  const phase = state?.phase;
  const isRoad = phase === 'road' || phase === 'detour';
  const next = isRoad ? runnerRoad(gate, state).slice(state.road) : [];
  const step = phaseTravel(phase, gate);
  const ahead = phase === 'road'
    ? crossingAt(track.distance + next.length * step + portalDistance(gate), gate)
    : null;
  const current = ahead ?? track.portal;
  let nextStart;
  if (nextGate && (phase === 'feedback' && !gate.drones || phase === 'battle' && state.troops > 0)) {
    nextStart = track.distance + step;
  } else if (nextGate?.compact && !gate.drones && (phase === 'road' || phase === 'gate')) {
    nextStart = current.at+WAIT_AT_CROSSING+phaseTravel('feedback',gate);
  }
  const nextStep = phaseTravel('road', nextGate);
  const following = nextStart !== undefined && nextGate.compact
    ? crossingAt(nextStart + nextGate.road.length * nextStep + portalDistance(nextGate), nextGate)
    : null;
  const props = [
    ...track.passed,
    ...roadAhead(next, track.distance, step),
    ...(nextStart === undefined ? [] : roadAhead(nextGate.road, nextStart, nextStep))
  ].map(prop => ({ ...prop, z: distance - prop.at })).filter(prop => prop.z <= BEHIND_CAMERA)
    .map(prop => ({ ...prop, x: propX(prop,prop.z) }));
  const previous = track.portal && distance - track.portal.at <= BEHIND_CAMERA ? track.portal : null;
  const portal = previous ?? ahead;
  const upcoming = portal !== current ? current : following;
  const supplyPortal = track.portal && distance - track.portal.at <= BEHIND_CAMERA + 10 ? track.portal : ahead;
  const supply = supplyPortal ? Array.from({ length: supplyPortal.pods }, (_, index) => {
    const pod = gatePod(index, supplyPortal.pods, supplyPortal.at);
    return { x: pod.x, z: distance - pod.at, age: supplyPortal.unlockedAt === null ? -1 : distance - supplyPortal.unlockedAt };
  }) : [];
  const visibleCrossing = crossing => crossing && { z: distance - crossing.at, pods: crossing.pods, answers: crossing.answers };
  const core = track.coreAt === null ? null : { z: distance - track.coreAt, shutDown: phase === 'complete',
    ...(state?.protection ? {shield:state.shield} : {}) };
  return { objects: props, supply, portal: visibleCrossing(portal), upcoming: visibleCrossing(upcoming), core };
}
