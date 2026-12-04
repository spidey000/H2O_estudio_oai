import {
  ACESFilmicToneMapping, CanvasTexture, DirectionalLight, FogExp2, HemisphereLight,
  InstancedMesh, Object3D, PerspectiveCamera, Scene, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer
} from './vendor/three-runner.js';
import {
  box, destroyWorld, GATE_LANE, luminous, makeCity, makeCore, makeGates, makeGateSupply, makeProps, makeSquad
} from './runner-world.js';

import { LANE_WIDTH, podOpening } from './runner-formation.js';

const clamp = (value,min,max) => Math.min(max,Math.max(min,value));

function dusk() {
  const sky = Object.assign(document.createElement('canvas'),{ width:128,height:256 });
  const ctx=sky.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,0,256);
  gradient.addColorStop(0,'#1b223b');
  gradient.addColorStop(.24,'#514563');
  gradient.addColorStop(.46,'#a46777');
  gradient.addColorStop(.59,'#e1a481');
  gradient.addColorStop(1,'#b88270');
  ctx.fillStyle=gradient; ctx.fillRect(0,0,128,256);
  const light=ctx.createRadialGradient(64,103,0,64,103,49);
  light.addColorStop(0,'#ffecb5'); light.addColorStop(.18,'#ffce94ed'); light.addColorStop(1,'#f9a08000');
  ctx.fillStyle=light; ctx.fillRect(0,0,128,256);
  const texture=new CanvasTexture(sky);
  texture.colorSpace=SRGBColorSpace;
  return texture;
}

function sparks(scene) {
  const mesh = new InstancedMesh(box,luminous(0xffc777,.8),30);
  const point = new Object3D();
  scene.add(mesh);
  mesh.frustumCulled=false;
  return progress => {
    mesh.visible = progress>.20 && progress<.96;
    if (!mesh.visible) return;
    mesh.count = 30;
    for (let i=0;i<30;i++) {
      const t=(progress*4+i*.713)%1;
      const direction=i*2.39;
      point.position.set(Math.sin(direction)*t*(1+i%3),.2+Math.sin(t*Math.PI)*(1.8+i%4*.11),-5.7+Math.cos(direction)*t*2.4);
      point.rotation.set(t*9,direction,0);
      const size=.07*(1.12-t);
      point.scale.set(size,size,size*2.8);
      point.updateMatrix();
      mesh.setMatrixAt(i,point.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
}

function impactField(scene, gain) {
  const color = gain ? 0x79f9d5 : 0xff7c66;
  const dust = new InstancedMesh(box,luminous(color,.79),42);
  const rings = new InstancedMesh(new TorusGeometry(1,.024,4,22),luminous(color,.55),3);
  const particle = new Object3D();
  for (const mesh of [dust,rings]) {
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  return impacts => {
    let count = 0, ringCount = 0;
    for (const { x,z,life } of impacts) {
      const fade = 1-life;
      const radius = .22+2.55*life;
      particle.position.set(x,.04,z);
      particle.rotation.set(-Math.PI/2,0,0);
      particle.scale.set(radius,radius,Math.max(.06,fade));
      particle.updateMatrix();
      rings.setMatrixAt(ringCount++,particle.matrix);
      for (let i=0;i<14;i++) {
        const angle = i*2.39;
        const speed = .65+(i%5)*.15;
        particle.position.set(x+Math.cos(angle)*radius*speed,.13+Math.sin(life*Math.PI)*(.65+i%4*.21),z+Math.sin(angle)*radius*speed);
        particle.rotation.set(life*5,angle,0);
        const size = .11*fade;
        particle.scale.set(size,size,size*(gain ? 1 : 2.8));
        particle.updateMatrix();
        dust.setMatrixAt(count++,particle.matrix);
      }
    }
    rings.count=ringCount;
    dust.count=count;
    rings.instanceMatrix.needsUpdate=true;
    dust.instanceMatrix.needsUpdate=true;
  };
}

export function runnerScene(canvas) {
  const context = canvas.getContext('webgl2',{ alpha:false,antialias:true,powerPreference:'high-performance' });
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.6));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  const scene = new Scene();
  const background = dusk();
  scene.background = background;
  scene.fog = new FogExp2(0x9c7980,.019);
  scene.add(new HemisphereLight(0xffddbe,0x405e8d,2.1));
  const sun = new DirectionalLight(0xffb16f,2.65);
  sun.position.set(-5,12,-16);
  const fill = new DirectionalLight(0x96cfff,1.55);
  fill.position.set(6,5,11);
  scene.add(sun,fill);

  const camera = new PerspectiveCamera(65,1,.1,176);
  const gates = makeGates(scene);
  const props = makeProps(scene);
  const supply = makeGateSupply(scene);
  const city = makeCity(scene);
  const allies = makeSquad(scene);
  const hostiles = makeSquad(scene,true);
  const core = makeCore(scene);
  const encounter = sparks(scene);
  const gained = impactField(scene,true);
  const damaged = impactField(scene,false);
  const projected = new Vector3();
  const project = (x,y,z) => {
    projected.set(x,y,z).project(camera);
    return { x:(projected.x+1)*50, y:(1-projected.y)*50 };
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lastWidth=0, lastHeight=0, lastCity=NaN;

  function draw({ phase, distance, lane, moving, troops, drones, objects, supply: pods, portal, recruitment, battleTime, enemyZ, impacts, final }) {
    const width=canvas.clientWidth, height=canvas.clientHeight;
    if (!width || !height || context.isContextLost()) return { portals: [] };
    if (lastWidth!==width || lastHeight!==height) {
      lastWidth=width; lastHeight=height;
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      // Preserve road width in portrait and a more restrained field of view on wide screens.
      camera.fov=clamp(58/camera.aspect,51,81);
      camera.updateProjectionMatrix();
    }
    const battling=phase==='battle';
    const sway = reduced.matches ? 0 : Math.sin(distance*.32)*.035;
    const tracking = lane*.48;
    camera.position.set(tracking,7.2+sway,9.8);
    camera.lookAt(tracking*.5,.72,-10.3);
    camera.updateMatrixWorld();

    if (!Number.isFinite(lastCity) || Math.abs(lastCity-distance)>.1) {
      city(distance);
      lastCity=distance;
    }
    const coordinates = [];
    gates.forEach((gate,index) => {
      gate.visible=Boolean(portal);
      if (!portal) return;
      gate.position.z=portal.z;
      // Only project the numbers while the gate is still in front of the camera.
      if (phase!=='gate' || portal.z>5) return;
      coordinates.push(project(index ? GATE_LANE : -GATE_LANE,1.95,portal.z+.39));
    });
    props.forEach(({ anchor,parts,openPod },index) => {
      const item=objects[index];
      anchor.visible=Boolean(item);
      if (!item) return;
      anchor.position.set((item.lane-1)*LANE_WIDTH,0,item.z);
      for (const [type,part] of Object.entries(parts)) part.visible=type===item.kind;
      openPod(item.collected ? podOpening(item.z) : 0);
    });
    supply(pods);
    const fighting = Boolean(drones || battling);
    if (fighting) {
      core.visible=final;
      core.position.set(0,0,enemyZ-4);
    } else if (phase!=='complete') {
      core.visible=false;
    }
    const teamX = lane*LANE_WIDTH;
    allies(troops,teamX,0,distance,moving,reduced.matches,recruitment,phase==='lobby');
    hostiles(drones,0,enemyZ,distance,battling,reduced.matches,null,!fighting);
    encounter(battling && !reduced.matches ? battleTime : 0);
    gained(reduced.matches ? [] : impacts.filter(impact => impact.gain));
    damaged(reduced.matches ? [] : impacts.filter(impact => !impact.gain));
    renderer.render(scene,camera);
    return { portals: coordinates, team: project(teamX,2.38,.1),
      enemy: drones ? project(0,2.46,enemyZ-.2) : null };
  }

  return {
    draw,
    dispose() {
      destroyWorld(scene);
      background.dispose();
      renderer.dispose();
      if (!context.isContextLost()) renderer.forceContextLoss();
    }
  };
}
