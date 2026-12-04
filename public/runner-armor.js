import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape } from './vendor/three-runner.js';

function plate(points, bevel=.065) {
  const shape = new Shape();
  shape.moveTo(...points[0]);
  for (const point of points.slice(1)) shape.lineTo(...point);
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth:.55, bevelEnabled:true, bevelThickness:bevel, bevelSize:bevel, bevelSegments:1
  });
  return geometry.center();
}

const box = new BoxGeometry();
const joint = new CylinderGeometry(.48,.48,1,7);
const helmet = plate([[-.30,-.44],[.30,-.44],[.46,-.20],[.42,.26],[.22,.44],[-.22,.44],[-.42,.26],[-.46,-.20]]);
const face = plate([[-.20,-.41],[.20,-.41],[.42,-.07],[.30,.42],[.12,.31],[-.12,.31],[-.30,.42],[-.42,-.07]],.027);
const chest = plate([[-.18,-.43],[.18,-.43],[.43,.04],[.38,.29],[.19,.43],[-.19,.43],[-.38,.29],[-.43,.04]]);
const vambrace = plate([[-.27,-.41],[.27,-.41],[.42,.31],[.22,.44],[-.22,.44],[-.42,.31]],.047);
const crystal = plate([[0,-.48],[.46,.06],[.30,.45],[-.30,.45],[-.46,.06]],.012);
const ridge = plate([[-.27,-.44],[.27,-.44],[.40,.07],[.14,.47],[-.18,.39]],.037);

export const armorGeometry = [box,joint,helmet,face,chest,vambrace,crystal,ridge];

export function armorParts(enemy) {
  const common = [
    [chest,'plate',0,1.115,0,.83,.49,.69],
    [joint,'joint',0,.841,0,.48,.235,.40],
    [helmet,'crown',0,1.52,0,.484,.35,.59],
    [enemy ? ridge : face,'trim',0,1.505,-.187,.45,.315,.17],
    [crystal,'reactor',0,1.145,-.232,.177,.176,.027],
    [chest,'accent',0,1.15,.202,.562,.29,.17],
    [crystal,'reactor',0,1.133,.263,.173,.155,.029]
  ];
  for (const side of [-1,1]) {
    const arm = side === -1 ? 1 : -1;
    const leg = -arm;
    common.push(
      [box,'visor',side*.10,1.541,-.253,.138,.043,.039,0,side*(enemy ? .24 : .095)],
      [enemy ? ridge : chest,'trim',side*.395,1.24,0,.32,.27,.39,arm*.35,side*(enemy ? .30 : .14)],
      [vambrace,'plate',side*.453,.965,0,.233,.324,.33,arm*.75,side*.11],
      [vambrace,'accent',side*.46,.762,0,.252,.293,.37,arm,side*.070],
      [box,'joint',side*.45,.614,-.01,.165,.14,.17,arm],
      [chest,'plate',side*.167,.648,0,.249,.34,.36,leg*.58],
      [vambrace,'trim',side*.171,.365,-.035,.243,.34,.37,leg],
      [helmet,'plate',side*.169,.172,-.071,.252,.181,.49,leg],
      [box,'reactor',side*.17,.157,.077,.137,.041,.027,leg]
    );
    if (enemy) common.push(
      [ridge,'crown',side*.205,1.67,.029,.139,.256,.205,0,-side*.37],
      [ridge,'accent',side*.368,1.32,-.01,.23,.26,.24,arm*.25,side*.40]
    );
  }
  return common;
}
