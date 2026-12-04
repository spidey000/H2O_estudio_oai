import { runnerRoad } from './runner-model.js';

export const SPEED = 20 / 2550;
export const ROAD_STEP = 20;
export const APPROACH = 8;
const GATE_GAP = 8;
const WAIT_AT_CROSSING = 2.8;
const CROSSING_LENGTH = GATE_GAP + WAIT_AT_CROSSING;
// Camera is 9.3 m behind the squad. This also covers the largest prop and the gates.
const BEHIND_CAMERA = 18;

export const TRAVEL = {
  road: ROAD_STEP, detour: ROAD_STEP, gate: APPROACH, crossing: CROSSING_LENGTH,
  feedback: 15, rally: 10, battle: 15, retreat: 8
};

export function newTrack() {
  return { distance: 0, passed: [], portal: null };
}

export function recordTravel(track, state, gate, event) {
  const phase = state.phase;
  const length = event.type === 'answer' ? APPROACH + CROSSING_LENGTH : TRAVEL[phase];
  const distance = track.distance + length;
  const passed = track.passed.filter(prop => distance - prop.at <= BEHIND_CAMERA);
  let portal = track.portal;
  if (event.type === 'drive') {
    const road = runnerRoad(gate, state);
    const object = road[state.road];
    passed.push({ ...object, at: distance, collected: object.kind === 'pod' && object.lane === event.value });
    if (phase === 'road' && state.road === road.length - 1) {
      portal = { at: distance + APPROACH + GATE_GAP, pods: 0 };
    }
  } else if (event.type === 'answer') {
    portal = { ...portal, pods: event.value === gate.product ? gate.table : 0 };
  }
  return { distance, passed, portal };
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
  ].map(prop => ({ ...prop, z: distance - prop.at })).filter(prop => prop.z <= BEHIND_CAMERA);
  const closeToGate = state?.phase === 'road' && next.length === 1;
  const portal = closeToGate ? { at: track.distance + ROAD_STEP + APPROACH + GATE_GAP, pods: 0 } : track.portal;
  const z = portal ? distance - portal.at : Infinity;
  return { objects: props, portal: z <= BEHIND_CAMERA ? { z, pods: portal.pods } : null };
}
