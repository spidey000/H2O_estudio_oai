import { finishing } from './runner-post.js';
import { lighting } from './runner-lighting.js';
import { reflections } from './runner-reflections.js';
import { ImageProcessingConfiguration } from '@babylonjs/core/Materials/imageProcessingConfiguration.js';
import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { SpotLight } from '@babylonjs/core/Lights/spotLight.js';
import { GlowLayer } from '@babylonjs/core/Layers/glowLayer.js';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import { CubeTexture } from '@babylonjs/core/Materials/Textures/cubeTexture.js';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem.js';
import { BoundingBox } from '@babylonjs/core/Culling/boundingBox.js';
import '@babylonjs/loaders/glTF/2.0/glTFLoader.js';
import '@babylonjs/loaders/glTF/glTFFileLoader.js';
import { block, city, color, gates, groundStamps, hoop, material, metal, pod, reactorHousing, propSet, roadFork, sinkhole, squad, streetSurface } from './runner-world.js';
import { defaultRunnerCamera, podOpening, UNIT_SCALE, followCamera, runnerCameraElevation } from './runner-formation.js';
import { ROAD_HALF, LANE_WIDTH, laneX, roadBounds, flightHeight } from './runner-road.js';
import { runnerAsset } from './runner-assets.js';

const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const sky='#486f8e';
const cameraHeight=17.8;
const cameraBack=18.6;
const cameraLookAhead=-15.6;
const cameraAimHeight=.37;
const cameraOrbit=Math.hypot(cameraHeight-cameraAimHeight,cameraBack-cameraLookAhead);
const cameraDefaultHorizontal=(cameraBack-cameraLookAhead)/cameraOrbit;
const portalDepthLimit=-123;

function sparkTexture(scene) {
  const texture=new DynamicTexture('Partícula Stark',32,scene,false);
  const ctx=texture.getContext(), gradient=ctx.createRadialGradient(16,16,1,16,16,15);
  gradient.addColorStop(0,'#fff'); gradient.addColorStop(.24,'#fff'); gradient.addColorStop(.56,'#fff9'); gradient.addColorStop(1,'#fff0');
  ctx.fillStyle=gradient; ctx.fillRect(0,0,32,32); texture.hasAlpha=true; texture.update(false);
  return texture;
}

function blast(scene,texture,hex,palette) {
  const tint=color(hex);
  const bursts=Array.from({ length:3 }, (_,index)=>{
    const system=new ParticleSystem(`Pulso ${index}`,110,scene);
    system.particleTexture=texture;
    system.emitter=new Vector3(0,.22,0);
    system.minEmitBox=new Vector3(-.25,0,-.25); system.maxEmitBox=new Vector3(.25,.24,.25);
    system.color1=new Color4(tint.r,tint.g,tint.b,1);
    system.color2=new Color4(1,.86,.54,.88);
    system.colorDead=new Color4(tint.r,tint.g,tint.b,0);
    system.minSize=.09; system.maxSize=.27;
    system.minLifeTime=.18; system.maxLifeTime=.46;
    system.minEmitPower=1.5; system.maxEmitPower=4.2;
    system.direction1=new Vector3(-.85,.30,-.85); system.direction2=new Vector3(.85,1.3,.85);
    system.gravity=new Vector3(0,-2.1,0);
    system.blendMode=ParticleSystem.BLENDMODE_ADD;
    system.emitRate=0;
    system.updateSpeed=.011;
    const ring=hoop(scene,null,palette,1);
    ring.setEnabled(false);
    system.start();
    return {system,ring,previous:Infinity};
  });
  return (list,paused) => bursts.forEach(({system,ring},index)=>{
    const impact=list[index], entry=bursts[index];
    ring.setEnabled(Boolean(impact));
    if (!impact) { entry.previous=Infinity; return; }
    const radius=.5+impact.life*4.2;
    ring.position.set(impact.x,.025,impact.z);
    ring.scaling.set(radius,Math.max(.09,1-impact.life),radius);
    system.emitter.set(impact.x,.25,impact.z);
      if (!paused && (entry.previous===Infinity || impact.life<entry.previous-.2)) system.manualEmitCount=24;
    entry.previous=impact.life;
  });
}

function collisionProbe() {
  const squadBox=new BoundingBox(new Vector3(-1,0,-.58),new Vector3(1,1.25,.58));
  const hazardBox=new BoundingBox(new Vector3(-1,0,-1),new Vector3(1,1.1,1));
  const min=new Vector3(),max=new Vector3();
  return (object,x,troops) => {
    const { center, radius, width }=roadBounds(object,x,troops,object.z);
    const squadZ=Math.min(5.5,Math.max(0,-object.z));
    squadBox.reConstruct(min.set(x-radius,0,-squadZ-.57),max.set(x+radius,1.30,-squadZ+.57));
    hazardBox.reConstruct(min.set(center-width,0,object.z-.90),max.set(center+width,1.12,object.z+.90));
    return BoundingBox.Intersects(squadBox,hazardBox);
  };
}

import { profiles, defaults, update } from './runner-quality.js';
import { diagnostics } from './runner-diagnostics.js';

export function runnerScene(canvas) {
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if (!context) throw new Error('WebGL 2 unavailable');
  const engine=new Engine(context,true,{doNotHandleContextLost:true,doNotHandleTouchAction:true,stencil:true});
  const scene=new Scene(engine);
  scene.useRightHandedSystem=true;
  scene.skipPointerMovePicking=true;
  scene.clearColor=Color4.FromHexString('#2c587eff');
  scene.fogMode=Scene.FOGMODE_LINEAR;
  scene.fogStart=26;
  scene.fogEnd=94;
  scene.fogColor=color(sky);
  scene.environmentTexture=CubeTexture.CreateFromPrefilteredData('/assets/runner/stark-studio.env',scene);
  scene.environmentTexture.onLoadObservable.addOnce(texture=>{canvas.dataset.reflections=String(texture.isReady());});
  scene.environmentIntensity=.84;
  const grade=scene.imageProcessingConfiguration;
  grade.toneMappingType=ImageProcessingConfiguration.TONEMAPPING_ACES;
  grade.toneMappingEnabled=true;
  grade.exposure=1.08;
  grade.contrast=1.08;
  const camera=new FreeCamera('Cámara de persecución',new Vector3(0,cameraHeight,cameraBack),scene);
  camera.minZ=.08; camera.maxZ=175;
  camera.setTarget(new Vector3(0,cameraAimHeight,cameraLookAhead));
  scene.activeCamera=camera;
  const skyLight=new HemisphericLight('Cielo de la ciudad',Vector3.Up(),scene);
  skyLight.diffuse=color('#82bcdc'); skyLight.groundColor=color('#425770');
  skyLight.specular=color('#9dbbd7');
  const sun=new DirectionalLight('Última luz del cielo',new Vector3(.47,-.75,-.53),scene);
  sun.intensity=1.14; sun.diffuse=color('#91c8ff'); sun.specular=color('#e0ecff');
  const lamps=[-1,1].map(side=>{
    const lamp=new SpotLight('Foco de obra',Vector3.Zero(),new Vector3(-side*.32,-.94,.085),1.48,2,scene);
    lamp.range=6.9;
    lamp.diffuse=color('#ffb46b');
    lamp.specular=color('#FFE0AE');
    return lamp;
  });
  const glow=new GlowLayer('Reactor, pods y portales',scene,{mainTextureRatio:.32,blurKernelSize:12});
  glow.intensity=.48;
  glow.customEmissiveColorSelector=(_mesh,_sub,mat,result)=>{
    const scale=mat.metadata?.halo ?? (mat.name==='Arc light' ? .74 : mat.name==='MI_Props_Batch2' ? .65 : 0);
    const emission=mat.emissiveColor;
    if (scale && emission) result.set(emission.r*scale,emission.g*scale,emission.b*scale,mat.alpha);
    else result.set(0,0,0,0);
  };
  const surfaces={
    asphalt:streetSurface(scene,'asphalt-010','#536b82',{normal:.43,u:3,v:4,reflection:.46}),
    damaged:streetSurface(scene,'asphalt-012','#8795A8',{normal:.44,u:3,v:4,reflection:.19}),
    concrete:streetSurface(scene,'concrete-034','#58697c',{normal:.30,u:1,v:3,reflection:.22}),
    rusted:streetSurface(scene,'metal-plate-02','#ADA49A',{normal:.36,u:1,v:1,reflection:.4})
  };
  const palette={
    surfaces,
    cyan:material(scene,'#1ad9f5',{glow:.95,halo:1,unlit:true}),
    energyCore:material(scene,'#c7fcff',{glow:1.02,unlit:true}),
    glass:material(scene,'#2294b1',{glow:.26,alpha:.14}),
    red:material(scene,'#ff3153',{glow:.82,halo:.9}), amber:material(scene,'#ffaf45',{glow:.8}),
    gold:material(scene,'#ffc844',{glow:.10}), steel:material(scene,'#354370'), gravel:material(scene,'#6b6990'),
    plate:metal(scene,'#32445b',.71,.39), edge:metal(scene,'#a5bac6',.81,.28),
    contact:groundStamps(scene,'Sombras de contacto','5,9,20',.69),
    energySpill:groundStamps(scene,'Reflejo de energía','24,190,235',.58),
    gain:material(scene,'#5bffab',{glow:.92,alpha:.59}), damage:material(scene,'#ffbd68',{glow:.8,alpha:.65})
  };
  const wrecks=runnerAsset(scene,'wrecks');
  const supplyAsset=runnerAsset(scene,'sci-pod');
  const floor=city(scene,wrecks,lamps,surfaces,glow);
  const entrance=gates(scene,palette);
  const nextEntrance=gates(scene,palette);
  const forkSigns=roadFork(scene,palette);
  const pits=Array.from({length:6},()=>sinkhole(scene,palette));
  const warningMaterial=material(scene,'#ffc460',{glow:.30,alpha:.34});
  const warnings=Array.from({length:8},()=>block(scene,null,warningMaterial,0,.019,0,LANE_WIDTH-.13,.022,1));
  const props=propSet(scene,palette,wrecks,supplyAsset);
  const pods=Array.from({length:10},()=>pod(scene,palette,null,supplyAsset));
  let crowdGeometry;
  fetch('/assets/runner/crowd-lod.json').then(response=>{
    if (response.ok) return response.json();
  }).then(data=>{crowdGeometry=data;}).catch(()=>{});
  const allies=squad(scene,palette,false,glow,()=>crowdGeometry);
  const hostiles=squad(scene,palette,true,glow,()=>crowdGeometry);
  const coreMesh=reactorHousing(scene,palette);
  const iris=hoop(scene,coreMesh,palette.red,2.27);
  iris.rotation.x=Math.PI/2; iris.position.z=1.28;
  const coreLight=block(scene,coreMesh,palette.amber,0,0,1.32,1.02,1.02,.12);
  coreLight.rotation.z=Math.PI/4;
  const shieldColor=material(scene,'#c26aff',{glow:.9,alpha:.58});
  const shieldRings=Array.from({length:3},(_,i) => {
    const ring=hoop(scene,coreMesh,shieldColor,4.7+i*.48);
    ring.position.y=(i-1)*.86;
    return ring;
  });
  const texture=sparkTexture(scene);
  const gains=blast(scene,texture,'#8cffcd',palette.gain);
  const losses=blast(scene,texture,'#ffba61',palette.damage);
  const canHit=collisionProbe();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let width=0,height=0;
  let cameraScale=1;
  let crowded=false;
  let profile, resolution, scaleFactor, samples, elapsed;
  const settings={};
  scene.art=settings;
  let mode,limit='';
  const post=finishing(scene,camera,texture,settings);
  const illuminate=lighting(scene,sun,lamps,settings);
  const reflect=reflections(scene,settings);
  const debug=diagnostics(canvas,scene,engine,settings,configure);
  function configure(input) {
    update(settings,input);
    if (debug) settings.study=!!input.study;
    glow.isEnabled=settings.bloom>0;
    glow.intensity=settings.bloom;
    grade.exposure=settings.exposure;
    grade.contrast=settings.contrast;
    grade.toneMappingEnabled=!!settings.aces;
    scene.environmentIntensity=settings.environment;
    sun.intensity=settings.moon;
    scene.fogEnabled=settings.fog>0;
    scene.fogEnd=26+68/Math.max(.01,settings.fog);
    post.apply();
    illuminate();
    reflect();
    debug?.sync();
  }
  function setQuality(name) {
    mode=name;
    profile=profiles[name] ?? profiles.medium;
    resolution=1;
    samples=elapsed=0;
    configure(defaults(profile));
  }
  setQuality('medium');

  function fitResolution(interval) {
    // A sustained load can reduce the 3D buffer, never the DOM or simulation tick.
    if (!profile.fixed && interval>0 && interval<250) {
      elapsed+=interval;
      if (++samples>=45) {
        const budget=profile.frame*samples;
        if (elapsed>budget*1.18) resolution=Math.max(.68,resolution-.08);
        else if (elapsed<budget*1.045) resolution=Math.min(1,resolution+.04);
        samples=elapsed=0;
      }
    }
    const maxSize=engine.getCaps().maxTextureSize;
    const cap=Math.min(maxSize/Math.max(1,canvas.clientWidth,canvas.clientHeight),Math.sqrt(4000000/Math.max(1,canvas.clientWidth*canvas.clientHeight)));
    const ratio=Math.min(settings.dpr,profile.pixels,cap);
    limit=ratio<settings.dpr ? 'Límite de perfil, textura o 4 MP' : '';
    if (canvas.dataset.limit!==limit) canvas.dataset.limit=limit;
    const scale=1/Math.min(cap,profile.fixed ? ratio : Math.max(profile.minimum,ratio*resolution*(crowded ? .88 : 1)));
    if (scaleFactor!==scale) {
      scaleFactor=scale;
      engine.setHardwareScalingLevel(scale);
    }
  }
  const framePosition=new Vector3(), aim=new Vector3();
  const viewPoint = (x,y,z) => {
    framePosition.set(x,y,z);
    const target=Vector3.Project(framePosition,Matrix.IdentityReadOnly,scene.getTransformMatrix(),camera.viewport.toGlobal(100,100));
    return {x:target.x,y:target.y};
  };
  const portalLabels = z => [-1,1].map(side=>viewPoint(side*ROAD_HALF/2,1.47,z+.50));

  function draw({ interval, cameraSettings=defaultRunnerCamera, phase, choosing, distance, teamX, moving, troops, teamSize=troops, drones, objects, supply, portal, upcoming, fork, gap, gaps=[], recruitment, battleTime, enemyZ, enemyX=0, impacts, core, dt=16 }) {
    if (!canvas.clientWidth || !canvas.clientHeight || context.isContextLost()) return {portals:[], previews:[]};
    crowded=troops+drones >= profile.dense*(crowded ? .72 : 1);
    fitResolution(moving ? interval : 0);
    if (canvas.clientWidth!==width || canvas.clientHeight!==height) {
      width=canvas.clientWidth; height=canvas.clientHeight;
      engine.resize();

    }
    camera.fov=clamp(2*Math.atan(.335*height/width),.87,1.48)*settings.fov;
    const viewAngle=runnerCameraElevation(cameraSettings.angle+settings.tilt*Math.max(0,1-Math.abs(cameraSettings.angle-27)/12))*Math.PI/180;
    const vertical=Math.sin(viewAngle), horizontal=Math.cos(viewAngle);
    const elevation=cameraAimHeight+cameraOrbit*vertical;
    const back=cameraLookAhead+cameraOrbit*horizontal;
    const cameraDepth=elevation*vertical+back*horizontal;
    const horizontalTangent=Math.tan(camera.fov/2)*width/height;
    // Frame the road at the rear row before applying the player's initial zoom.
    const fitted=((ROAD_HALF+.1)/horizontalTangent+.7*horizontal)/cameraDepth;
    const nearScale=fitted*100/cameraSettings.zoom;
    const farScale=Math.max(1.095,fitted+.14,nearScale+.14);
    cameraScale=followCamera(cameraScale,teamSize,dt,reduce.matches,nearScale,farScale);
    const lift=gap ? flightHeight(gap.z) : 0;
    const air=reduce.matches ? 0 : lift/2.7;
    const scale=cameraScale*(1+.14*air)/settings.zoom;
    const sideFollow=Math.max(air*.72,clamp((cameraScale-nearScale)/(farScale-nearScale),0,1));
    camera.position.set(teamX*.29*sideFollow,
      elevation*scale+(reduce.matches?0:Math.sin(distance*.44)*.065),
      back*scale);
    camera.upVector.set(0,horizontal,-vertical);
    const aimX=camera.position.x-teamX*.05*sideFollow*horizontal/cameraDefaultHorizontal;
    camera.setTarget(aim.set(aimX,cameraAimHeight*scale,cameraLookAhead*scale));
    if (debug && settings.study) {
      camera.position.set(.13,1.18,2.8);
      camera.setTarget(new Vector3(0,.61,0));
    }
    skyLight.intensity=settings.ambient*(.31+.05*Math.exp(-distance/24));
    settings.movingTime=reduce.matches?0:distance*.12;
    floor(distance,gaps);
    forkSigns.setEnabled(Boolean(fork));
    if (fork) forkSigns.position.z=fork.z;
    const visibleGaps=gaps.filter(item=>item.z>-110);
    pits.forEach((pit,index)=>{
      pit.setEnabled(Boolean(visibleGaps[index]));
      if (visibleGaps[index]) pit.position.z=visibleGaps[index].z;
    });
    const visible=Boolean(portal && portal.z>portalDepthLimit);
    entrance.root.setEnabled(visible);
    if (visible) entrance.root.position.z=portal.z;
    const previewVisible=Boolean(upcoming && upcoming.z>portalDepthLimit);
    nextEntrance.root.setEnabled(previewVisible);
    if (previewVisible) nextEntrance.root.position.z=upcoming.z;
    const threat=objects.find(item=>item.z<=0 && canHit(item,teamX,troops));
    props.draw(objects,distance,threat);
    const marked=objects.filter(item=>item.z<2 && item.z>-48 && (item.kind==='trap' || item.from!==undefined))
      .map(item=>({lane:item.lane,z:item.z,length:item.from===undefined ? 4.8 : 6.5}));
    warnings.forEach((warning,index)=>{
      const mark=marked[index];
      warning.setEnabled(Boolean(mark));
      if (mark) {
        warning.position.set(laneX(mark.lane),.019,mark.z);
        warning.scaling.z=mark.length;
      }
    });
    pods.forEach((unit,index)=>{
      const capsule=supply[index];
      unit.root.setEnabled(Boolean(capsule));
      if (!capsule) return;
      unit.root.position.set(capsule.x,0,capsule.z);
      unit.pose(podOpening(capsule.age,index));
    });
    const combat=phase==='battle';
    coreMesh.setEnabled(Boolean(core));
    shieldRings.forEach((ring,index) => {
      ring.setEnabled(index<(core?.shield ?? 0) && !core.shutDown);
      ring.rotation.x=(index-1)*.20;
      ring.rotation.z=reduce.matches ? .12 : Math.sin(distance*.26+index)*.24;
    });
    if (core) {
      coreMesh.position.z=core.z;
      iris.material=core.shutDown ? palette.gravel : palette.red;
      iris.rotation.z=distance*.21;
      coreLight.material=core.shutDown ? palette.steel : palette.amber;
      coreLight.scaling.setAll(combat && !reduce.matches ? 1+.16*Math.sin(distance*2) : 1);
    }
    allies.draw(troops,teamX,0,distance,moving && !reduce.matches,recruitment,combat?battleTime:0,gaps,crowded ? profile.detail : Infinity);
    hostiles.draw(drones,enemyX,enemyZ,distance,combat && !reduce.matches,null,battleTime,null,crowded ? profile.detail : Infinity);
    gains(reduce.matches?[]:impacts.filter(impact=>impact.gain),!moving);
    losses(reduce.matches?[]:impacts.filter(impact=>!impact.gain),!moving);
    post.tick(distance,moving);
    if(debug) engine._drawCalls?.fetchNewFrame();
    scene.render();
    debug?.tick(mode,limit);
    const previews=[];
    for (const candidate of [portal,upcoming]) {
      if (!candidate?.answers || candidate.z <= portalDepthLimit || candidate.z > -5 || choosing) continue;
      const scale=clamp(48/(30-candidate.z),.43,1);
      portalLabels(candidate.z).forEach((at,index)=>previews.push({at,value:candidate.answers[index],scale}));
    }
    const podLabels=objects.filter(item=>item.kind==='pod' && !item.collected && item.z<=2 && item.z>=-32)
      .map(item=>({at:viewPoint(item.x,1.65,item.z),amount:item.amount,lane:item.lane+1}));
    return {portals:visible && phase==='gate' && portal.z < 5 ? portalLabels(portal.z) : [], previews,podLabels,
      team:viewPoint(combat ? clamp(teamX,-2.5,2.5) : teamX,2.24*settings.size*UNIT_SCALE+lift,0),
      enemy:drones ? viewPoint(clamp(enemyX,-2.5,2.5),2.24*settings.size*UNIT_SCALE,enemyZ-.65*Math.floor((drones-1)/Math.max(10,Math.min(15,Math.ceil(drones/10))))) : null,
      threat:threat?.kind,
      models:allies.loaded && hostiles.loaded && Boolean(wrecks.container && supplyAsset.container)};
  }
  return {draw,setQuality,configure,get frameTime(){return profile.frame;},dispose(){ allies.dispose(); hostiles.dispose(); wrecks.dispose(); supplyAsset.dispose(); scene.dispose(); engine.dispose(); }};
}
