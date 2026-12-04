import { runnerRoad } from './runner-model.js';
import { gatePod, RECRUIT_DISTANCE } from './runner-formation.js';
import { hitsProp, propX } from './runner-road.js';

export const SPEED = 20 / 1830;
export const ROAD_STEP = 20;
// A pickup at the end of the road has time to join before the next question.
export const APPROACH = 15;
const GATE_GAP = 8;
const WAIT_AT_CROSSING = 2.8;
const CROSSING_LENGTH = GATE_GAP + WAIT_AT_CROSSING;
// Clear the largest props only after they have gone past the chase camera.
const BEHIND_CAMERA = 23;

export const TRAVEL = {
  road: ROAD_STEP, detour: ROAD_STEP, gate: APPROACH, crossing: CROSSING_LENGTH,
  feedback: 15, rally: 10, battle: 24, retreat: 8
};

export function newTrack() {
  return { distance: 0, passed: [], batches: [], portal: null };
}

export function recordTravel(track, state, gate, event) {
  const phase = state.phase;
  const length = event.type === 'answer' ? APPROACH + CROSSING_LENGTH : TRAVEL[phase];
  const distance = track.distance + length;
  const passed = track.passed.filter(prop => distance - prop.at <= BEHIND_CAMERA);
  const batches = track.batches.filter(batch => distance - batch.at < RECRUIT_DISTANCE);
  let portal = track.portal;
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
      portal = { at: distance + APPROACH + GATE_GAP, pods: gate.table, answers: gate.answers, unlockedAt: null };
    }
  } else if (event.type === 'answer') {
    if (event.value === gate.product) {
      portal = { ...portal, unlockedAt: distance };
      batches.push({ at: distance, before: state.troops, amount: gate.product,
        pods: Array.from({ length: portal.pods }, (_, index) => gatePod(index, portal.pods, portal.at)) });
    }
  }
  return { distance, passed, batches, portal };
}

export function roadFrame(track, state, gate, distance, nextGate) {
  const isRoad = state && (state.phase === 'road' || state.phase === 'detour');
  const next = isRoad ? runnerRoad(gate, state).slice(state.road) : [];
  const previewNext = nextGate && (state?.phase === 'feedback' && !gate.drones ||
    state?.phase === 'battle' && state.troops > 0);
  const props = [
    ...track.passed,
    ...next.map((prop, index) => ({ ...prop, at: track.distance + (index + 1) * ROAD_STEP })),
    ...(previewNext ? nextGate.road.map((prop,index) => ({
      ...prop, at: track.distance + TRAVEL[state.phase] + (index + 1) * ROAD_STEP
    })) : [])
  ].map(prop => ({ ...prop, z: distance - prop.at })).filter(prop => prop.z <= BEHIND_CAMERA)
    .map(prop => ({ ...prop, x: propX(prop,prop.z) }));
  const ahead = state?.phase === 'road' && next.length
    ? { at: track.distance + next.length*ROAD_STEP + APPROACH + GATE_GAP, pods: gate.table, answers: gate.answers, unlockedAt: null }
    : null;
  const portal = track.portal ?? ahead;
  const z = portal ? distance - portal.at : Infinity;
  const supply = portal && z <= BEHIND_CAMERA + 10 ? Array.from({ length: portal.pods }, (_, index) => {
    const pod = gatePod(index, portal.pods, portal.at);
    return { x: pod.x, z: distance - pod.at, age: portal.unlockedAt === null ? -1 : distance - portal.unlockedAt };
  }) : [];
  return { objects: props, supply, portal: z <= BEHIND_CAMERA ? { z, pods: portal.pods, answers: portal.answers } : null,
    upcoming: ahead && ahead !== portal ? { z: distance-ahead.at, answers: gate.answers } : null };
}
