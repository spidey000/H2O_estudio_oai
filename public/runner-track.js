import { battlePower, battleStrength, gateTimeLimit, portalResult, runnerRoad } from './runner-model.js';
import { gatePod, RECRUIT_DISTANCE } from './runner-formation.js';
import { roadImpact, roadMembers, propX } from './runner-road.js';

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
export function phaseTravel(phase,gate,object,wave) {
  if (phase==='road' && object?.kind==='fork') return 34;
  if (phase==='road' && object?.kind==='gap') return 21;
  if (phase==='road' && gate?.compact) return 14;
  if (gate?.modern && phase==='feedback') return 11;
  if (gate?.modern && phase==='rally') return 5;
  if (phase==='battle' && gate?.attacks) return wave<gate.attacks.length ? 17 : gate.gradual ? TRAVEL.battle : 10;
  if (phase==='feedback' && gate?.template) return 26;
  return TRAVEL[phase];
}
export const runnerSpeed = gate => SPEED * (gate?.speed ?? 1);
export const portalDistance = gate => gate?.template
  ? gateTimeLimit(gate)*runnerSpeed(gate)*gate.approachRate : MOVING_APPROACH;
export const answerTravel = (gate,event) => event?.early
  ? portalDistance(gate)*event.ms/gateTimeLimit(gate) : portalDistance(gate)+WAIT_AT_CROSSING;

export const portalLabels = gate => gate.expressions?.map(({table,factor})=>`${table} × ${factor}`) ?? gate.answers;
const crossingAt = (at, gate) => ({ at, pods:gate.shieldLayers ? 0 : gate.table,
  answers:gate.written ? null : portalLabels(gate), unlockedAt:null });
const roadAhead = (road, at, phase, gate) => road.map(prop=>({...prop,at:at+=phaseTravel(phase,gate,prop)}));
const pendingFork = (gate, state) => gate.routes && state.branch===undefined;

export function newTrack() {
  return { distance: 0, passed: [], batches: [], portal: null, coreAt: null };
}

export function recordTravel(track, state, gate, event, final = false, nextState) {
  const phase = state.phase;
  const object=event.type==='drive' ? runnerRoad(gate,state)[state.road] : null;
  if (event.type==='end') return track;
  const length = event.type === 'answer' ? answerTravel(gate,event) :
    event.type==='contact' && phase==='battle' ? 0 : phaseTravel(phase,gate,object,state.wave);
  const distance = track.distance + length;
  const passed = track.passed.filter(prop => distance - prop.at <= BEHIND_CAMERA);
  const batches = track.batches.filter(batch => distance - batch.at < RECRUIT_DISTANCE);
  let portal = track.portal;
  let coreAt = track.coreAt;
  if (event.type === 'drive') {
    const road = runnerRoad(gate, state);
    const hit=roadImpact(object,event.value,state.troops);
    const collected=hit?.kind==='pod';
    passed.push({ ...object, at: distance, collected, ...(object.kind==='supplies' && collected ? {collectedLane:hit.lane} : {}) });
    if (collected) {
      batches.push({ at: distance, before: state.troops, amount: hit.amount,
        pods: [{ at: distance, x: propX(hit) }] });
    }
    if (phase === 'road' && object.kind!=='fork' && state.road === road.length - 1) {
      portal = crossingAt(distance + portalDistance(gate), gate);
    }
  } else if (event.type === 'answer') {
    const {reward,loss}=portalResult(gate,state.troops,event.value);
    if (event.early) portal={...portal,at:distance,answers:null};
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
  } else if (final && ['fight','contact'].includes(event.type)) {
    const waves=event.type==='fight' ? gate.attacks : null;
    coreAt = distance + (waves ? waves.length*phaseTravel('battle',gate,null,0)+phaseTravel('battle',gate,null,waves.length) : TRAVEL.battle)+CORE_FINISH_GAP;
  }
  return { distance, passed, batches, portal, coreAt };
}

export function roadFrame(track, state, gate, distance, nextGate) {
  const phase = state?.phase;
  const isRoad = phase === 'road' || phase === 'detour';
  const next = isRoad ? runnerRoad(gate, state).slice(state.road) : [];
  const oncoming=roadAhead(next,track.distance,phase,gate);
  const step = phaseTravel(phase,gate,null,state.wave);
  const ahead = phase === 'road' && !pendingFork(gate,state)
    ? crossingAt((oncoming.at(-1)?.at ?? track.distance) + portalDistance(gate), gate)
    : null;
  const current = ahead ?? track.portal;
  let nextStart;
  if (nextGate && (phase === 'feedback' && !gate.drones || phase === 'battle' && state.troops > 0 && (!gate.attacks || state.wave>=gate.attacks.length))) {
    nextStart = track.distance + step;
  } else if (nextGate?.compact && current && !gate.drones && (phase === 'gate' || ahead)) {
    nextStart = current.at+WAIT_AT_CROSSING+phaseTravel('feedback',gate);
  }
  const nextRoad=nextStart===undefined ? [] : roadAhead(nextGate.road,nextStart,'road',nextGate);
  const following = nextStart !== undefined && nextGate.compact && !nextGate.routes
    ? crossingAt((nextRoad.at(-1)?.at ?? nextStart) + portalDistance(nextGate), nextGate)
    : null;
  const landmarks = [
    ...track.passed,
    ...oncoming,
    ...nextRoad
  ].map(prop => ({ ...prop, z: distance - prop.at })).filter(prop => prop.z <= BEHIND_CAMERA);
  const objects=landmarks.flatMap(prop=>{
    if (prop.kind==='fork') return [];
    return roadMembers(prop).map(item=>({...prop,...item,x:propX(item,prop.z),
      collected:prop.kind==='supplies' ? prop.collectedLane===item.lane : prop.collected}));
  });
  const previous = track.portal && distance - track.portal.at <= BEHIND_CAMERA ? track.portal : null;
  const portal = previous ?? ahead;
  const upcoming = portal !== current ? current : following;
  const supplyPortal = track.portal && distance - track.portal.at <= BEHIND_CAMERA + 10 ? track.portal : ahead;
  const supply = supplyPortal ? Array.from({ length: supplyPortal.pods }, (_, index) => {
    const pod = gatePod(index, supplyPortal.pods, supplyPortal.at);
    return { x: pod.x, z: distance - pod.at, age: supplyPortal.unlockedAt === null ? -1 : distance - supplyPortal.unlockedAt };
  }) : [];
  const visibleCrossing = crossing => crossing && { z: distance - crossing.at, pods: crossing.pods, answers: crossing.answers };
  const core = track.coreAt === null || gate && !gate.boss && gate.modern ? null : { z: distance - track.coreAt, shutDown: phase === 'complete',
    ...(state?.protection ? {shield:state.shield} : {}) };
  const gaps=landmarks.filter(prop=>prop.kind==='gap');
  return { objects, supply, gaps, portal: visibleCrossing(portal), upcoming: visibleCrossing(upcoming), core,
    fork:landmarks.find(prop=>prop.kind==='fork'), gap:gaps.find(prop=>prop.z<2) ?? gaps.at(-1) };
}
