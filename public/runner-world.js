import {
  Box3, BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, ExtrudeGeometry,
  GLTFLoader, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D,
  PlaneGeometry, Shape, SRGBColorSpace, TorusGeometry, Vector3
} from './vendor/three-runner.js';

import { formationSlot, LANE_WIDTH, MAX_ALLIES, podOpening } from './runner-formation.js';
export const GATE_LANE = 2.72;

const box = new BoxGeometry(1, 1, 1);
const facets = new CylinderGeometry(.52, .66, 1, 5);
const tube = new CylinderGeometry(1, 1, 1, 10);
const rock = new CylinderGeometry(.2, .7, 1, 5);
const shadow = new CircleGeometry(1, 16);
const modelFolder = '/assets/runner/';
const metal = (color, roughness = .51, metalness = .27) => new MeshStandardMaterial({ color, roughness, metalness });
const luminous = (color, opacity = 1) => new MeshBasicMaterial({
  color, opacity, transparent: opacity !== 1, depthWrite: opacity === 1, toneMapped: false
});
const object = new Object3D();

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function tex(width, height, draw) {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  draw(canvas.getContext('2d'));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function facadeTexture(seed, shades) {
  const next = random(seed);
  return tex(128, 256, ctx => {
    const [wall, grid, dark] = shades;
    ctx.fillStyle = wall; ctx.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 16) {
      ctx.fillStyle = grid; ctx.fillRect(0, y, 128, 2);
      for (let x = 7; x < 128; x += 16) {
        const picked = next();
        ctx.fillStyle = '#181e2a'; ctx.fillRect(x-1, y+4, 10, 10);
        ctx.fillStyle = picked < .11 ? '#e5a56a' : picked < .18 ? '#6aa2b4' : dark;
        ctx.fillRect(x, y+5, 8, 8);
        ctx.fillStyle = '#111a2466'; ctx.fillRect(x+4, y+5, 1, 8);
      }
    }
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = next() < .5 ? '#1d16261f' : '#fcb89820';
      ctx.fillRect(next()*128, next()*256, 1+next()*4, 1+next()*9);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1c1725b0';
    ctx.beginPath(); ctx.moveTo(98,0); ctx.lineTo(82,40); ctx.lineTo(96,65); ctx.lineTo(80,94); ctx.stroke();
  });
}

function roadTexture() {
  const next = random(99);
  return tex(512, 512, ctx => {
    ctx.fillStyle = '#484352'; ctx.fillRect(0,0,512,512);
    for (let i = 0; i < 22000; i++) {
      ctx.fillStyle = next() < .51 ? '#25212a28' : '#d9ac8e23';
      ctx.fillRect(next()*512, next()*512, 1+next()*2, 1+next()*3);
    }
    const marks = [176,336];
    ctx.fillStyle = '#c9b396';
    for (const x of marks) {
      for (let y = 7; y<512; y+=128) {
        ctx.fillRect(x,y,5,50);
        ctx.fillStyle = '#897575'; ctx.fillRect(x+1,y+11,3,7); ctx.fillStyle = '#c9b396';
      }
    }
    ctx.fillStyle = '#b58d69';
    ctx.fillRect(12,0,3,512); ctx.fillRect(497,0,3,512);
    for (let i=0;i<15;i++) {
      const x = next()*512, y = next()*512, step = next()<.5 ? -1 : 1;
      ctx.strokeStyle = '#231e2aad'; ctx.lineWidth = 1+next()*3;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+step*20,y+22); ctx.lineTo(x+step*34,y+19);
      ctx.lineTo(x+step*55,y+53); ctx.lineTo(x+step*(78+next()*33),y+49); ctx.stroke();
    }
  });
}

function place(group, geometry, material, x, y, z, width, height, depth, angle = 0) {
  const mesh = new Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(width,height,depth);
  mesh.rotation.y = angle;
  group.add(mesh);
  return mesh;
}

function instance(mesh, index, x, y, z, sx, sy, sz, angle = 0) {
  object.position.set(x,y,z);
  object.rotation.set(0,angle,0);
  object.scale.set(sx,sy,sz);
  object.updateMatrix();
  mesh.setMatrixAt(index, object.matrix);
}

function model(loader, file, fill, size) {
  const group = new Group();
  group.add(fill);
  loader.load(modelFolder + file, ({ scene }) => {
    if (!group.parent || group.userData.disposed) {
      disposeGroup(scene);
      return;
    }
    const bounds = new Box3().setFromObject(scene);
    const dimensions = bounds.getSize(new Vector3());
    if (!dimensions.x || !dimensions.y || !dimensions.z) return;
    const center = bounds.getCenter(new Vector3());
    const scale = new Vector3(size[0]/dimensions.x,size[1]/dimensions.y,size[2]/dimensions.z);
    const holder = new Group();
    holder.scale.copy(scale);
    scene.position.sub(new Vector3(center.x,bounds.min.y,center.z));
    holder.add(scene);
    fill.visible = false;
    group.add(holder);
  }, undefined, () => { /* Keep solid geometry when a model cannot be fetched. */ });
  return group;
}

function disposeGroup(group, reusable = []) {
  const resources = new Set();
  group.traverse(mesh => {
    if (!mesh.isMesh) return;
    resources.add(mesh.geometry);
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      resources.add(material);
      for (const resource of Object.values(material)) if (resource?.isTexture) resources.add(resource);
    }
    if (mesh.isInstancedMesh) resources.add(mesh);
  });
  for (const resource of resources) if (!reusable.includes(resource)) resource.dispose();
}

export function destroyWorld(scene) {
  // Primitive geometries are shared by all sessions in this module.
  scene.traverse(object => { object.userData.disposed = true; });
  disposeGroup(scene, [box, facets, tube, rock, shadow]);
}

export function makeCity(scene) {
  const scenery = new Group();
  scene.add(scenery);
  const road = new MeshStandardMaterial({ map: roadTexture(), roughness: .99, color: 0xc3b3bd });
  const tileSize = 14;
  const tileTotal = 11;
  const tileGeometry = new PlaneGeometry(LANE_WIDTH*3.23,tileSize);
  const paths = Array.from({ length: tileTotal }, (_, index) =>
    place(scenery,tileGeometry,road,0,-.015,-index*tileSize,1,1,1));
  for (const tile of paths) tile.rotation.x = -Math.PI/2;
  const sidewalk = metal(0x73656e,.94,.04);
  const curb = metal(0x96776c,.86,.04);
  for (const side of [-1,1]) {
    place(scenery,box,sidewalk,side*7.5,-.05,-59,5.9,.13,180);
    place(scenery,box,curb,side*4.68,.04,-59,.22,.21,180);
  }

  const facades = [
    new MeshStandardMaterial({ map: facadeTexture(112,['#575261','#726675','#38414d']), roughness: .91 }),
    new MeshStandardMaterial({ map: facadeTexture(221,['#68606b','#7b6f72','#454351']), roughness: .89 }),
    new MeshStandardMaterial({ map: facadeTexture(337,['#4d5364','#62647a','#333c4b']), roughness: .92 })
  ];
  const roof = metal(0x42404c,.92,.07);
  const glass = metal(0x474455,.81,.21);
  const next = random(704);
  const blockCount = 15, span = blockCount * 8;
  const buildings = facades.map(material => new InstancedMesh(box,material,blockCount*2));
  const tops = new InstancedMesh(box,roof,blockCount*4);
  const slabs = new InstancedMesh(rock,glass,blockCount*10);
  const lamps = new InstancedMesh(box,metal(0x353b47,.7,.5),blockCount*2);
  const lampHeads = new InstancedMesh(box,luminous(0xffc898),blockCount*2);
  const skyline = facades.map(material => new InstancedMesh(box,material,blockCount*2));
  const instances = [...buildings,...skyline,tops,slabs,lamps,lampHeads];
  instances.forEach(mesh => { mesh.frustumCulled = false; scenery.add(mesh); });
  const blocks = Array.from({ length: blockCount*2 }, (_, index) => {
    const side = index < blockCount ? -1 : 1;
    const x = side*(8.7+next()*2.2);
    return { x, side, index, width: 4.3+next()*4.1, height: 8+next()*23, depth: 4+next()*3.5,
      z: -(index%blockCount)*8-next()*2.4, rise: next()*12 };
  });
  const loader = new GLTFLoader();
  const streetModels = ['building-small-a.glb','building-small-d.glb'].map((file,index) => {
    const fill = new Group();
    place(fill,box,roof,0,1.3,0,3.8,2.6,3);
    const building = model(loader,file,fill,[3.8,2.6,3]);
    building.position.x = index ? 7.1 : -7.1;
    scenery.add(building);
    return building;
  });

  function animate(distance) {
    for (let i=0;i<tileTotal;i++) paths[i].position.z = 16 - ((i*tileSize-distance)%(tileSize*tileTotal)+tileSize*tileTotal)%(tileSize*tileTotal);
    const slots = [0,0,0];
    for (const b of blocks) {
      const z = 20-((20-b.z-distance)%span+span)%span;
      const style = b.index%3;
      const slot = slots[style]++;
      instance(buildings[style],slot,b.x,b.height/2,z,b.width,b.height,b.depth);
      instance(skyline[style],slot,b.x*2.1,(b.height+b.rise)*.5,z-5,b.width*1.25,b.height+b.rise,b.depth*1.5);
      instance(tops,b.index*2,b.x,b.height+.12,z,b.width*1.04,.24,b.depth*1.035);
      instance(tops,b.index*2+1,b.x+b.side*.8,b.height+.7,z-.7,b.width*.41,1.4,b.depth*.4);
      instance(slabs,b.index*5+4,b.x-b.side*b.width*.48,.6,z+1.25,b.width*.52,1.7,b.depth*.60,b.side*.28);
      const verge = b.side*5.15;
      instance(lamps,b.index,verge,1.46,z,.09,2.92,.1);
      instance(lampHeads,b.index,verge-b.side*.17,2.9,z,.36,.076,.19);
      for (let j=0;j<4;j++) {
        const side = b.side*(4.83+j*.26);
        instance(slabs,b.index*5+j,side,.15+j*.075,z+j*.44,.65-j*.06,.48+j*.055,.47,j+.12*z);
      }
    }
    for (let i=0;i<buildings.length;i++) {
      buildings[i].count = slots[i];
      skyline[i].count = slots[i];
    }
    for (const mesh of instances) mesh.instanceMatrix.needsUpdate = true;
    streetModels.forEach((building,index) => {
      const z = (distance+index*39)%85;
      building.position.z = z-65;
    });
  }
  return animate;
}

function cutShape(width, height, cut) {
  const shape = new Shape();
  shape.moveTo(-width/2+cut,0); shape.lineTo(width/2-cut,0);
  shape.lineTo(width/2,cut); shape.lineTo(width/2,height-cut); shape.lineTo(width/2-cut,height);
  shape.lineTo(-width/2+cut,height); shape.lineTo(-width/2,height-cut); shape.lineTo(-width/2,cut);
  shape.closePath();
  return shape;
}

export function makeGates(scene) {
  const frame = cutShape(3.9,3.75,.65);
  const opening = cutShape(3.23,3.10,.53);
  opening.curves.forEach(curve => {
    curve.v1.y += .33; curve.v2.y += .33;
  });
  frame.holes.push(opening);
  const shape = new ExtrudeGeometry(frame,{ depth:.48,bevelEnabled:false });
  const inner = new ExtrudeGeometry(opening,{ depth:.035,bevelEnabled:false });
  const frameMetal = metal(0x425968,.34,.72);
  const slab = metal(0x283941,.58,.52);
  const cyan = luminous(0x61ffef);
  const sea = luminous(0x0d807d,.27);
  const teal = luminous(0x49fff2,.36);
  const rim = new TorusGeometry(.9,.032,5,36);
  return [-1,1].map(side => {
    const group = new Group();
    group.position.x = side*GATE_LANE;
    scene.add(group);
    place(group,box,slab,0,.06,0,4.14,.12,2.2);
    place(group,shape,frameMetal,0,.12,-.15,1,1,1);
    place(group,inner,sea,0,.12,-.18,1,1,1);
    const points = [[-1.11,.36],[1.11,.36],[1.65,.91],[1.65,2.80],[1.11,3.35],[-1.11,3.35],[-1.65,2.80],[-1.65,.91]];
    points.forEach(([ax,ay],i) => {
      const [bx,by] = points[(i+1)%points.length];
      const line = place(group,box,cyan,(ax+bx)/2,(ay+by)/2,.36,Math.hypot(ax-bx,ay-by),.065,.055);
      line.rotation.z = Math.atan2(by-ay,bx-ax);
    });
    place(group,rim,teal,0,1.86,.2,1.33,1.18,1);
    place(group,box,cyan,0,.16,.99,3.38,.034,.14);
    return group;
  });
}

function makePod(shell, armour, energy) {
  const group = new Group();
  place(group,box,armour,0,.1,0,1.08,.2,.91);
  place(group,box,shell,0,.75,-.30,.94,1.35,.13);
  place(group,box,armour,0,1.47,0,1.04,.18,.83);
  for (const x of [-.47,.47]) place(group,box,shell,x,.78,-.04,.12,1.29,.69);
  const cabin = place(group,box,energy,0,.79,-.205,.69,1.05,.08);
  const doors = [-1,1].map(side => {
    const pivot = new Group();
    pivot.position.set(side*.44,.2,.37);
    group.add(pivot);
    const x = -side*.22;
    place(pivot,box,shell,x,.11,0,.44,.22,.11);
    place(pivot,box,shell,x,1.12,0,.44,.19,.11);
    place(pivot,box,energy,x,.65,0,.36,.91,.065);
    place(pivot,box,armour,-side*.065,.65,.045,.095,1.05,.065);
    return pivot;
  });
  return { group, open(fraction) {
    doors.forEach((pivot,index) => { pivot.rotation.y = (index ? 1 : -1) * fraction * 1.64; });
    cabin.scale.x = .69 * (1 - fraction * .55);
    cabin.scale.y = 1.05 * (1 - fraction * .72);
  } };
}

export function makeProps(scene) {
  const rubble = metal(0x8c7774,.98,.05);
  const rebar = metal(0x36353d,.63,.64);
  const shell = metal(0x8597a1,.42,.49);
  const podGlow = luminous(0x51f9ed,.62);
  const trapGlow = luminous(0xff554d,.78);
  const loader = new GLTFLoader();
  return Array.from({ length: 4 }, () => {
    const anchor = new Group();
    scene.add(anchor);
    const debris = new Group(), trap = new Group(), carFallback = new Group();
    const pod = makePod(shell,rebar,podGlow);
    for (let i=0;i<8;i++) {
      place(debris,rock,rubble,(i%4-1.5)*.51,.19+(i%3)*.10,(i%3-1)*.52,.38+(i%2)*.49,.31+i*.041,.54,i);
    }
    for (let i=0;i<3;i++) {
      const beam = place(debris,box,rebar,(i-1)*.26,.36,-.09,.035,.92,.035);
      beam.rotation.x = .8; beam.rotation.z = i*.38;
    }
    place(trap,box,rebar,0,.052,0,2.18,.1,2.05);
    for (let i=-3;i<=3;i++) place(trap,box,trapGlow,i*.29,.12,0,.09,.028,1.76);
    place(trap,box,trapGlow,0,.13,-.97,2.06,.04,.055);
    place(trap,box,trapGlow,0,.13,.97,2.06,.04,.055);
    place(carFallback,box,rebar,0,.42,0,2.5,.75,1.63);
    place(carFallback,box,metal(0x8b3c39),.16,.85,.11,1.36,.55,1.52);
    const car = model(loader,'vehicle-truck-red.glb',carFallback,[2.8,1.45,1.66]);
    car.rotation.y = .39;
    anchor.add(car,debris,trap,pod.group);
    const parts = { car, rubble: debris, trap, pod: pod.group };
    return { anchor, parts, openPod: pod.open };
  });
}

export function makeGateSupply(scene) {
  const shell = metal(0x5d7786,.44,.47);
  const armour = metal(0x31424f,.56,.58);
  const energy = luminous(0x63ffe1,.65);
  const pods = Array.from({ length: 10 }, () => {
    const pod = makePod(shell,armour,energy);
    pod.group.scale.setScalar(.91);
    scene.add(pod.group);
    return pod;
  });
  return supply => pods.forEach(({ group,open },index) => {
    const state = supply[index];
    group.visible = Boolean(state && state.z < 18);
    if (!group.visible) return;
    group.position.set(state.x,0,state.z);
    open(podOpening(state.age,index));
  });
}

export function makeCore(scene) {
  const group = new Group();
  scene.add(group);
  const casing = metal(0x3f4554,.4,.6);
  const hot = luminous(0xff705f);
  place(group,tube,casing,0,.3,0,3.55,.6,3.55);
  place(group,facets,casing,0,2,0,2.42,3.5,2.42);
  place(group,tube,hot,0,2.36,0,1.22,1.9,1.22);
  place(group,tube,casing,0,3.6,0,2.15,.35,2.15);
  for (const x of [-2.5,2.5]) place(group,box,casing,x,1.15,0,.31,2.4,.31);
  const coreRing = place(group,new TorusGeometry(1.43,.052,6,36),hot,0,2.29,0,1,1,1);
  coreRing.rotation.x = Math.PI/2;
  return group;
}

const bodyParts = [
  [facets,'plate',0,1.02,0,.75,.49,.59],
  [box,'joint',0,.78,0,.49,.18,.38],
  [facets,'crown',0,1.42,.005,.48,.34,.46],
  [box,'visor',0,1.44,.23,.26,.064,.03],
  [box,'trim',0,1.19,.25,.40,.10,.08],
  [box,'reactor',0,1.02,.315,.16,.17,.035],
  [facets,'trim',-.43,1.17,0,.29,.26,.31],
  [facets,'trim',.43,1.17,0,.29,.26,.31],
  [box,'plate',-.47,.86,0,.22,.39,.24,'left'],
  [box,'plate',.47,.86,0,.22,.39,.24,'right'],
  [box,'plate',-.17,.46,0,.235,.51,.245,'right'],
  [box,'plate',.17,.46,0,.235,.51,.245,'left'],
  [box,'trim',-.17,.18,-.045,.24,.14,.34,'right'],
  [box,'trim',.17,.18,-.045,.24,.14,.34,'left']
];

export function makeSquad(scene, enemies = false) {
  const palette = enemies ? [0x545e73, 0x303743, 0x676875, 0xff5d4d, 0x8794a2, 0xff8066]
    : [0xbb223c, 0x312a39, 0xb32940, 0xffcf77, 0xcd8d37, 0x64ffef];
  const [plate,joint,crown,visor,trim,reactor] = palette;
  const materials = { plate: metal(plate,.38,.54), joint: metal(joint,.72,.26), crown: metal(crown,.31,.48),
    visor: luminous(visor), trim: metal(trim,.34,.55), reactor: luminous(reactor) };
  const limit = enemies ? 30 : MAX_ALLIES;
  const capacity = limit + 24;
  const meshes = bodyParts.map(([geometry,key]) => new InstancedMesh(geometry,materials[key],capacity));
  const shadows = new InstancedMesh(shadow,luminous(0x111422,.29),capacity);
  const instances = [...meshes,shadows];
  const baseScale = enemies ? .91 : .94;
  for (const mesh of instances) { mesh.frustumCulled=false; scene.add(mesh); }
  let previousCount = 0, previousDistance = 0;
  let departing = [];

  function drawActor(index, id, pose, distance, moving, reduceMotion) {
    const { x, z, yaw = enemies ? Math.PI : 0, scale: multiplier = 1 } = pose;
    const scale = baseScale * multiplier;
    const phase = id * 1.36 + distance * 1.42;
    const stride = reduceMotion || !moving ? 0 : Math.sin(phase) * .24;
    const rise = reduceMotion || !moving ? 0 : Math.abs(Math.sin(phase)) * .095;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    object.position.set(x,.022,z);
    object.rotation.set(-Math.PI/2,0,0);
    object.scale.set(scale*.49,scale*.37,1);
    object.updateMatrix();
    shadows.setMatrixAt(index,object.matrix);
    for (let j=0;j<bodyParts.length;j++) {
      const [,, dx,dy,dz,sx,sy,sz,foot] = bodyParts[j];
      const swing = foot === 'left' ? stride : foot === 'right' ? -stride : 0;
      const front = dz + swing;
      instance(meshes[j],index,x+(dx*cos+front*sin)*scale,(dy+rise)*scale,
        z+(front*cos-dx*sin)*scale,sx*scale,sy*scale,sz*scale,yaw);
    }
  }

  return (troops, x, z, distance, moving, reduceMotion, recruitment, reset = false) => {
    const visible = Math.min(limit,troops);
    if (reset || distance < previousDistance) {
      previousCount = visible;
      departing = [];
    }
    for (let i=visible;i<previousCount;i++) {
      const start = formationSlot(i,x,z,enemies);
      departing.push({ id: i, at: distance, ...start });
    }
    departing = departing.filter(actor => distance-actor.at < 3.7);
    previousCount = visible;
    previousDistance = distance;
    let used = 0;
    for (let i=0;i<visible;i++) {
      const pose = recruitment?.slots.has(i) ? recruitment.slots.get(i) : formationSlot(i,x,z,enemies);
      if (pose) drawActor(used++,i,pose,distance,moving,reduceMotion);
    }
    for (const pose of recruitment?.overflow ?? []) {
      if (used >= capacity) break;
      drawActor(used,used,pose,distance,moving,reduceMotion);
      used++;
    }
    for (const actor of departing) {
      if (used >= capacity) break;
      const travel = distance - actor.at;
      const side = actor.id % 2 ? -1 : 1;
      drawActor(used++,actor.id,{ x: actor.x + side*travel*.15, z: actor.z + travel,
        yaw: (enemies ? Math.PI : 0) + side*travel*.22, scale: 1 - travel/3.7 },distance,false,reduceMotion);
    }
    for (const mesh of instances) {
      mesh.count=used;
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

export { luminous, place, box };
