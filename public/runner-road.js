export const LANES = 6;
export const LANE_WIDTH = 2.15;
export const ROAD_HALF = LANES * LANE_WIDTH / 2;
export const MAX_STEER = 565;
export const LEGACY_LANE_WIDTH = 2.85;
export const GAP_NEAR = 13;
export const GAP_FAR = 2;
const sizes = { car: 1.16, rubble: .93, trap: .82, pod: .67 };

export const laneX = lane => (lane - (LANES-1)/2) * LANE_WIDTH;
export const driveX = (value, continuous) => continuous ? value/100 : (value-1)*LEGACY_LANE_WIDTH;
export const steerCm = x => Math.max(-MAX_STEER,Math.min(MAX_STEER,Math.round(x*100)));
export const propX = (prop, z = 0) => prop.continuous
  ? laneX(prop.lane) + (prop.kind === 'trap' ? 1.18*Math.sin(z*.425 + prop.lane*.91) : 0)
  : (prop.lane-1)*LEGACY_LANE_WIDTH;

export function roadBounds(prop, x, troops, z = 0) {
  const radius = Math.max(.39,Math.min(.46+Math.sqrt(troops)*.19,ROAD_HALF-Math.abs(x)));
  return { center: propX(prop,z), radius, width: sizes[prop.kind] };
}

export function hitsProp(prop, value, troops) {
  if (!prop.continuous) return prop.lane === value;
  const x = driveX(value,true);
  const { center, radius, width } = roadBounds(prop,x,troops);
  return Math.abs(x-center) <= radius+width;
}

export function flightHeight(progress) {
  const t=(progress+15)/16;
  return t>0 && t<1 ? 2.7*Math.sin(t*Math.PI)**.86 : 0;
}
