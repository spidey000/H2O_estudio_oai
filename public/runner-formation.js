import { ROAD_HALF } from './runner-road.js';
const CAMERA_FULL_SQUAD = 42;
export const UNIT_SCALE = .5;
export const RECRUIT_DISTANCE = 13.8;
export const defaultRunnerCamera = Object.freeze({ angle: 27, zoom: 100 });
export const runnerCameraRange = Object.freeze({ zoom: Object.freeze({ min: 80, max: 120 }) });
export const validRunnerCamera = config => config && Number.isFinite(config.angle) &&
  Number.isInteger(config.zoom) && config.zoom>=runnerCameraRange.zoom.min && config.zoom<=runnerCameraRange.zoom.max;

export function runnerCameraElevation(angle) {
  // Fold a full rotation into the above-road view so steering stays oriented forward.
  const halfTurn=Math.abs(angle % 180);
  return Math.min(halfTurn,180-halfTurn);
}

const POD_OPEN_DISTANCE = 3.2;

const clamp = value => Math.max(0, Math.min(1, value));
const ease = t => t * t * (3 - 2 * t);
const mix = (start, end, t) => start + (end - start) * t;
const fileOrder = [0,-1,1,-2,2,-3,3];
const enemyOrder = [-.5,.5,-1.5,1.5,-2.5,2.5];

export function followCamera(current,troops,dt,reducedMotion,near=.8,far=1.095) {
  if (!troops) return current;
  const spread=ease(clamp((troops-9)/(CAMERA_FULL_SQUAD-9)));
  const target=mix(near,far,spread);
  return reducedMotion ? target : mix(current,target,1-Math.exp(-dt/240));
}

export function formationSlot(index, x, z = 0, enemy = false) {
  const order = enemy ? enemyOrder : fileOrder;
  const row = Math.floor(index / order.length);
  const spacing = Math.min(.52,(ROAD_HALF-.12-Math.abs(x))/3);
  return {
    x: x + order[index % order.length] * spacing + Math.sin(index * 12) * .075,
    z: z + (enemy ? -1 : 1) * row * .62
  };
}

export function gatePod(index, count, portalAt) {
  const columns = Math.min(4, count);
  const row = Math.floor(index / columns);
  const length = Math.min(columns, count - row * columns);
  return { x: (index % columns - (length - 1) / 2) * 1.17, at: portalAt + 5.45 + row * 1.6 };
}

export function podOpening(travel, index = 0) {
  return ease(clamp((travel - index * .13) / POD_OPEN_DISTANCE));
}

export function recruitmentFrame(batches, distance, teamX, troops=Infinity) {
  const slots = new Map();
  for (const batch of batches) {
    const age = distance - batch.at;
    if (age < 0 || age >= RECRUIT_DISTANCE) continue;
    const actors = Math.min(batch.amount, Math.max(0, troops-batch.before));
    for (let i=0;i<actors;i++) {
      const slot = batch.before+i;
      const progress = batch.amount>1 ? i/(batch.amount-1) : 0;
      const podIndex = Math.floor(i*batch.pods.length/batch.amount);
      const pod = batch.pods[podIndex];
      const start = 2.25 + podIndex*.13 + progress*2.4;
      const finish = 7.1 + progress*(RECRUIT_DISTANCE-7.1);
      if (age >= finish) {
        slots.delete(slot);
        continue;
      }
      if (age <= start) {
        slots.set(slot,null);
        continue;
      }
      const t=clamp((age-start)/(finish-start));
      const target=formationSlot(slot,teamX);
      const originX=pod.x+(i%3-1)*.14;
      const blend=ease(t);
      slots.set(slot,{
        x:mix(originX,target.x,blend),
        z:mix(distance-pod.at+.23,target.z,blend),
        yaw:Math.atan2(originX-target.x,4)*Math.sin(Math.PI*t),
        scale:mix(.76,1,ease(clamp(t*3)))
      });
    }
  }
  return {incoming:slots.size,slots};
}
