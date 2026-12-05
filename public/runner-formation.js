import { ROAD_HALF } from './runner-road.js';
export const MAX_ALLIES = 42;
export const UNIT_SCALE = .5;
export const RECRUIT_DISTANCE = 13.8;
const POD_OPEN_DISTANCE = 3.2;

const clamp = value => Math.max(0, Math.min(1, value));
const ease = t => t * t * (3 - 2 * t);
const mix = (start, end, t) => start + (end - start) * t;
const fileOrder = [0,-1,1,-2,2,-3,3];
const enemyOrder = [-.5,.5,-1.5,1.5,-2.5,2.5];

export function followCamera(current,troops,dt,reducedMotion,near=.8,far=1.095) {
  if (!troops) return current;
  const spread=ease(clamp((troops-9)/(MAX_ALLIES-9)));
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

export function recruitmentFrame(batches, distance, teamX) {
  const slots = new Map(), overflow = [];
  let incoming = 0;
  for (const batch of batches) {
    const age = distance - batch.at;
    if (age < 0 || age >= RECRUIT_DISTANCE) continue;
    const first = Math.min(batch.before, MAX_ALLIES);
    const free = Math.min(batch.amount, MAX_ALLIES - first);
    const actors = Math.max(free, Math.min(batch.amount, batch.pods.length * 2 + 2));
    for (let i = 0; i < actors; i++) {
      const progress = actors > 1 ? i / (actors - 1) : 0;
      const podIndex = Math.floor(i * batch.pods.length / actors);
      const pod = batch.pods[podIndex];
      const start = 2.25 + podIndex * .13 + progress * 2.4;
      const finish = 7.1 + progress * (RECRUIT_DISTANCE - 7.1);
      if (age >= finish) continue;
      incoming += Math.floor((i + 1) * batch.amount / actors) - Math.floor(i * batch.amount / actors);
      const hasSlot = i < free;
      const slot = first + i;
      const ready = age > start;
      if (!ready) {
        if (hasSlot) slots.set(slot, null);
        continue;
      }
      const t = clamp((age - start) / (finish - start));
      const target = formationSlot(hasSlot ? slot : MAX_ALLIES + i % fileOrder.length, teamX);
      const offset = (i % 3 - 1) * .14;
      const originX = pod.x + offset;
      const blend = ease(t);
      const scale = mix(.76, 1, ease(clamp(t * 3))) *
        (hasSlot ? 1 : 1 - ease(clamp((t - .76) / .24)));
      const pose = {
        x: mix(originX, target.x, blend),
        z: mix(distance - pod.at + .23, target.z, blend),
        yaw: Math.atan2(originX - target.x, 4) * Math.sin(Math.PI * t),
        scale
      };
      if (hasSlot) slots.set(slot, pose);
      else overflow.push(pose);
    }
  }
  return { incoming, slots, overflow };
}
