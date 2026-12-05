export const LANES = 6;
export const LANE_WIDTH = 2.15;
export const ROAD_HALF = LANES * LANE_WIDTH / 2;
export const MAX_STEER = 565;
export const LEGACY_LANE_WIDTH = 2.85;
export const GAP_NEAR = 13;
export const GAP_FAR = 2;
const sizes = { car: 1.16, rubble: .93, trap: .82, pod: .67, pothole:.88, worksite:.93 };
export const potholeRim = [[-.86,-.57],[-.52,-1.37],[.10,-1.15],[.67,-1.32],[.91,-.44],
  [.74,.26],[.93,.79],[.34,1.22],[-.24,.97],[-.84,1.16],[-.72,.32]];

export const laneX = lane => (lane - (LANES-1)/2) * LANE_WIDTH;
export const driveX = (value, continuous) => continuous ? value/100 : (value-1)*LEGACY_LANE_WIDTH;
export const steerCm = x => Math.max(-MAX_STEER,Math.min(MAX_STEER,Math.round(x*100)));
export const propX = (prop, z = 0) => prop.continuous
  ? laneX(prop.lane) + (prop.kind === 'trap' && !prop.fixed ? 1.18*Math.sin(z*.425 + prop.lane*.91) : 0) +
    (prop.from===undefined ? 0 : (prop.from-prop.lane)*LANE_WIDTH*(1-Math.max(0,Math.min(1,(z+22)/17))))
  : (prop.lane-1)*LEGACY_LANE_WIDTH;

export function roadBounds(prop, x, troops, z = 0) {
  const formation = Math.max(.39,Math.min(.46+Math.sqrt(troops)*.19,ROAD_HALF-Math.abs(x)));
  const radius = prop.marked ? 0 : ['pothole','worksite'].includes(prop.kind) ? Math.min(1,formation) : formation;
  return { center: propX(prop,z), radius, width: prop.marked ? .91 : sizes[prop.kind] };
}

export function hitsProp(prop, value, troops) {
  if (!prop.continuous) return prop.lane === value;
  const x = driveX(value,true);
  const { center, radius, width } = roadBounds(prop,x,troops);
  return Math.abs(x-center) <= radius+width;
}

export function roadMembers(prop) {
  if (prop.kind==='supplies') return [
    {kind:'pod',lane:1,amount:prop.safe,continuous:true,marked:true},
    {kind:prop.landing ? 'worksite' : prop.works ? 'pothole' : 'car',lane:3,amount:prop.amount,continuous:true,marked:true},
    {kind:'pod',lane:4,amount:prop.risky,continuous:true,marked:true},
    {kind:prop.works ? 'worksite' : 'car',lane:5,amount:prop.amount,continuous:true,marked:true}
  ];
  if (prop.kind==='gap') return (prop.blocked ?? []).map(lane=>({kind:'worksite',lane,amount:prop.amount,continuous:true,marked:true}));
  if (prop.kind==='convoy') return [
    {...prop,kind:'car'}, {...prop,kind:'car',lane:prop.lane+1,from:prop.from+1}
  ];
  return prop.tail===undefined ? [prop] : [prop,{...prop,lane:prop.tail}];
}

export function roadImpact(prop,value,troops) {
  if (prop.kind==='fork') return null;
  const members=roadMembers(prop);
  const hit=member=>prop.kind==='gap' ? Math.abs(value/100-laneX(member.lane))<=LANE_WIDTH/2 : hitsProp(member,value,troops);
  return members.find(member=>member.kind!=='pod' && hit(member)) ?? members.find(hit) ?? null;
}

export function flightHeight(progress) {
  const t=(progress+15)/16;
  return t>0 && t<1 ? 2.7*Math.sin(t*Math.PI)**.86 : 0;
}
