import { avenue } from './runner-avenue.js';
import { RainFilm, rainTexture } from './runner-finish.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { CreateGround } from '@babylonjs/core/Meshes/Builders/groundBuilder.js';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import { formationSlot, podOpening, UNIT_SCALE } from './runner-formation.js';
import { ROAD_HALF, LANE_WIDTH, GAP_NEAR, GAP_FAR, flightHeight, potholeRim } from './runner-road.js';
import { animatedModel, crowdInstances, crowdPose, runnerAsset, wreckNames, wreckPiece } from './runner-assets.js';

export const color = hex => Color3.FromHexString(hex);
const podPositions = [-1,1];

export function material(scene, hex, { glow = 0, alpha = 1, texture = null, halo = 0, unlit = false } = {}) {
  const mat = new StandardMaterial(hex,scene);
  mat.diffuseColor = color(hex);
  mat.specularColor = new Color3(.13,.14,.17);
  mat.emissiveColor = color(hex).scale(glow);
  mat.alpha = alpha;
  mat.disableLighting = unlit;
  if (halo) mat.metadata = {halo};
  if (texture) mat.diffuseTexture = texture;
  return mat;
}

export function metal(scene, hex, metallic, roughness) {
  const mat = new PBRMaterial(hex,scene);
  mat.albedoColor=color(hex).toLinearSpace();
  mat.metallic=metallic;
  mat.roughness=roughness;
  return mat;
}

export function groundStamps(scene, name, rgba, strength) {
  const texture=new DynamicTexture(name,64,scene,true);
  const ctx=texture.getContext();
  const gradient=ctx.createRadialGradient(32,32,1,32,32,31);
  for (const [stop,amount] of [[0,1],[.40,.56],[.75,.15],[1,0]]) {
    gradient.addColorStop(stop,`rgba(${rgba},${strength*amount})`);
  }
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,64,64);
  texture.hasAlpha=true;
  texture.update(false);
  const mat=new StandardMaterial(name,scene);
  mat.diffuseTexture=texture;
  mat.useAlphaFromDiffuseTexture=true;
  mat.emissiveColor=Color3.White();
  mat.disableLighting=true;
  mat.disableDepthWrite=true;
  const tile=CreateGround(name,{width:1,height:1},scene);
  tile.material=mat;
  tile.isVisible=false;
  return (parent,x,y,z,width,depth)=>{
    const stamp=tile.createInstance(name);
    stamp.parent=parent;
    stamp.position.set(x,y,z);
    stamp.scaling.set(width,1,depth);
    stamp.isPickable=false;
    return stamp;
  };
}

const node = (scene,name,parent) => {
  const anchor = new TransformNode(name,scene);
  if (parent) anchor.parent = parent;
  return anchor;
};

export function block(scene,parent,mat,x,y,z,w,h,d) {
  const mesh = CreateBox('placa',{ width:w,height:h,depth:d },scene);
  mesh.material = mat;
  mesh.parent = parent;
  mesh.position.set(x,y,z);
  mesh.isPickable = false;
  return mesh;
}

function cylinder(scene,parent,mat,x,y,z,diameter,height,tessellation=10) {
  const mesh=CreateCylinder('disco',{ diameter,height,tessellation },scene);
  mesh.material=mat; mesh.parent=parent; mesh.position.set(x,y,z); mesh.isPickable=false;
  return mesh;
}

export function hoop(scene,parent,mat,diameter=1.2) {
  const mesh=CreateTorus('halo',{ diameter,thickness:.048,tessellation:18 },scene);
  mesh.material=mat; mesh.parent=parent; mesh.isPickable=false;
  return mesh;
}

function randomMaker(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

function facade(scene,seed) {
  const texture=new DynamicTexture('Fachada en ruinas',{width:256,height:512},scene,true);
  const paint=texture.getContext();
  const random=randomMaker(seed);
  const glass=seed%2===0;
  const wall=paint.createLinearGradient(0,0,0,512);
  wall.addColorStop(0,glass?'#46617a':'#686878');
  wall.addColorStop(.68,glass?'#24374e':'#414553');
  wall.addColorStop(1,'#101d2a');
  paint.fillStyle=wall;
  paint.fillRect(0,0,256,512);
  const columns=glass ? 10 : 7;
  const bay=256/columns;
  for (let row=0;row<14;row++) {
    const y=row*36+4;
    const occupied=random()>.54;
    paint.fillStyle='#0a111c99';
    paint.fillRect(0,y-3,256,4);
    paint.fillStyle='#a5bdd354';
    paint.fillRect(0,y+29,256,1);
    for (let col=0;col<columns;col++) {
      const x=col*bay+(glass ? 1 : 5);
      const width=bay-(glass ? 2 : 10);
      const lit=random()<(occupied ? .57 : .145);
      const pane=paint.createLinearGradient(x,y,x+width,y+26);
      pane.addColorStop(0,lit?'#ffe5ac':'#101d2e');
      pane.addColorStop(.28,lit?'#ffbf76':random()>.5?'#344e68':'#192e42');
      pane.addColorStop(1,lit?'#87462e':'#0e1a2a');
      paint.globalAlpha=lit ? .66+random()*.34 : 1;
      paint.fillStyle=pane;
      paint.fillRect(x,y,width,26);
      paint.globalAlpha=1;
      if (lit) {
        paint.fillStyle='#fff4c9';
        paint.fillRect(x+1,y+2,width*.7,1);
        paint.fillStyle='#25182984';
        if(random()>.55) for(let b=0;b<6;b++) paint.fillRect(x,y+2+b*2,width,1);
        paint.fillRect(x+width*.8,y,width*.18,26);
        paint.fillStyle='#321e2375';
        paint.fillRect(x,y+21,width*.63,5);
        paint.fillRect(x+width*.16,y+17,width*.2,4);
      }
      paint.fillStyle='#0b1626a8';
      paint.fillRect(x,y+7,width,1);
      paint.fillRect(x+width*.62,y,1,26);
      if (random()>.54) paint.fillRect(x,y,width,random()*14);
      paint.fillStyle='#9cb6cf99';
      paint.fillRect(x-1,y+26,width+2,1);
    }
  }
  for (let i=0;i<420;i++) {
    paint.fillStyle='#08142516';
    paint.fillRect(random()*256,random()*512,1+random()*4,random()*90);
  }
  // Darken the recessed ground floor under the awning.
  paint.fillStyle='#07121fc9';
  paint.fillRect(0,477,256,35);
  paint.fillStyle='#b8cfdf';
  paint.fillRect(0,477,256,1);
  texture.update(false);
  return texture;
}

export function streetSurface(scene, name, tint, {normal,u,v,reflection}) {
  const surface=metal(scene,tint,1,1);
  const texture=(map,gammaSpace)=>{
    const tex=new Texture(`/assets/runner/surfaces/${name}-${map}.webp`,scene);
    tex.gammaSpace=gammaSpace;
    tex.uScale=u;
    tex.vScale=v;
    return tex;
  };
  surface.albedoTexture=texture('color',true);
  surface.bumpTexture=texture('normal',false);
  surface.bumpTexture.level=normal;
  surface.invertNormalMapY=scene.useRightHandedSystem;
  surface.metallicTexture=texture('orm',false);
  surface.useAmbientOcclusionFromMetallicTextureRed=true;
  surface.useRoughnessFromMetallicTextureGreen=true;
  surface.useRoughnessFromMetallicTextureAlpha=false;
  surface.useMetallnessFromMetallicTextureBlue=true;
  surface.environmentIntensity=reflection;
  return surface;
}

// One shared, mipmapped layer for tyre wear, curb shade and storm drains.
function roadPatina(scene) {
  const texture=new DynamicTexture('Desgaste de la avenida',{width:512,height:1024},scene,true);
  const ctx=texture.getContext();
  const random=randomMaker(532);
  const shade=ctx.createLinearGradient(0,0,512,0);
  for (const [stop,opacity] of [[0,.8],[.08,.27],[.23,0],[.77,0],[.92,.27],[1,.8]]) {
    shade.addColorStop(stop,`rgba(4,13,25,${opacity})`);
  }
  ctx.fillStyle=shade;
  ctx.fillRect(0,0,512,1024);
  for (let lane=0;lane<6;lane++) {
    for (const side of podPositions) {
      const x=(lane+.5)*512/6+side*22;
      const wear=ctx.createLinearGradient(x-11,0,x+11,0);
      wear.addColorStop(0,'#00071300');
      wear.addColorStop(.5,'#00071329');
      wear.addColorStop(1,'#00071300');
      ctx.fillStyle=wear;
      ctx.fillRect(x-11,0,22,1024);
    }
  }
  for (let i=0;i<3600;i++) {
    ctx.fillStyle=random()>.5?'#afc7db10':'#02091830';
    ctx.fillRect(random()*512,random()*1024,random()*3,random()*9);
  }
  for (const x of [1,498]) {
    for (const y of [145,680]) {
      ctx.fillStyle='#647181';
      ctx.fillRect(x,y,13,37);
      ctx.fillStyle='#081420';
      for (let j=2;j<36;j+=4) ctx.fillRect(x+1,y+j,11,3);
    }
  }
  texture.hasAlpha=true;
  texture.update(false);
  const mat=material(scene,'#ffffff',{texture,unlit:true,glow:1});
  mat.useAlphaFromDiffuseTexture=true;
  mat.disableDepthWrite=true;
  return mat;
}

function combine(scene, anchor, list) {
  if (!list.length) return;
  // Babylon batches consecutive submeshes that share a material.
  list.sort((a,b)=>a.material.uniqueId-b.material.uniqueId);
  const mesh=Mesh.MergeMeshes(list,true,true,undefined,false,true);
  if (mesh) { mesh.parent=anchor; mesh.isPickable=false; }
  return mesh;
}

export function city(scene, wrecks, lamps, surfaces, glow) {
  const random = randomMaker(11784);
  const {asphalt:base, concrete:pavement, damaged}=surfaces;
  const steel=material(scene,'#263649');
  const patina=roadPatina(scene);
  const district=avenue(scene);
  const rain=rainTexture(scene);
  const films=[new RainFilm(base,rain,district.atlas),new RainFilm(damaged,rain,district.atlas)];
  const fracture=material(scene,'#141e2e');
  const paint=new DynamicTexture('Pintura erosionada',128,scene,true);
  const brush=paint.getContext();
  const chips=randomMaker(431);
  brush.fillStyle='#bbc8cc';
  brush.fillRect(0,0,128,128);
  brush.fillStyle='#263a4d';
  for (let i=0;i<560;i++) brush.fillRect(chips()*128,chips()*128,2+chips()*18,1+chips()*2);
  paint.update(false);
  const lane=material(scene,'#d7e3ed',{texture:paint,glow:.54});
  lane.emissiveTexture=paint;
  const gold=material(scene,'#d7ad60',{ glow:.39 });
  const light=material(scene,'#ffd397',{ glow:1.15,halo:.9 });
  const sign=material(scene,'#8b7b92',{ glow:.20 });
  const facades=[773,488,255,124,961,642,912,501].map(seed=>{
    const glass=metal(scene,'#9dacbc',.51,seed%2 ? .4 : .22);
    glass.albedoTexture=facade(scene,seed);
    glass.emissiveTexture=glass.albedoTexture;
    glass.emissiveColor=color(seed%3 ? '#ffcb90' : '#c7e4ff').scale(2.55);
    glass.environmentIntensity=.24;
    return glass;
  });
  const spill=groundStamps(scene,'Luz sobre la acera','255,157,63',.96);
  const length=19;
  const chunks=Array.from({ length:10 }, (_,index) => {
    const anchor=node(scene,`manzana ${index}`);
    const meshes=[];
    const piece=(mat,...args)=>{ const mesh=block(scene,anchor,mat,...args); meshes.push(mesh); return mesh; };
    const surface=Array.from({length:3},()=>block(scene,anchor,base,0,-.20,0,ROAD_HALF*2+.38,.35,1));
    for(const slab of surface) slab.receiveShadows=true;
    for (let j=0;j<7;j++) {
      const direction=(random()-.5)*2.1, x=(random()-.5)*(ROAD_HALF*2-1), z=(random()-.5)*16;
      piece(fracture,x,.001,z,.025,.009,.38+random()*.97).rotation.y=direction;
      piece(fracture,x+.12,.002,z+.19,.026,.008,.36+random()*.38).rotation.y=direction+.62;
    }
    for (let i=1;i<6;i++) {
      const x=-ROAD_HALF+i*LANE_WIDTH;
      for (let j=-7.5;j<9;j+=3.8) piece(i===3?gold:lane,x,.007,j,.083,.012,1.66);
    }
    const markings=combine(scene,anchor,meshes.splice(0));
    const wear=CreateGround('Huellas',{width:ROAD_HALF*2,height:length},scene);
    wear.material=patina;
    wear.parent=markings;
    wear.position.y=-.012;
    wear.isPickable=false;
    for (const side of podPositions) {
      piece(pavement,side*(ROAD_HALF+.86),-.08,0,1.64,.28,length+.03);
      piece(steel,side*(ROAD_HALF+.025),.018,0,.085,.075,length);
      piece(lane,side*(ROAD_HALF+.16),.07,0,.13,.21,length+.02);
      district.sidewalk(anchor,piece,side,index,steel,pavement);
      for (let j=0;j<2;j++) {
        const variant=(index*3+j+(side>0?4:0))%8;
        const wall=8.05+(variant%3)*.33;
        const width=6.5+random(), depth=9.36, h=12+random()*11;
        const x=side*(wall+width/2), z=j ? 4.75 : -4.75;
        const skin=facades[variant];
        piece(skin,x,h/2,z,width,h,depth);
        const col=district.bay(piece,side,index,j,z,h,depth,wall,steel,pavement,light,variant);
        district.record(skin.albedoTexture,col,index,z,h,depth);
      }
      for(const lampZ of [2.4,-7.1]) {
        const post=piece(steel,side*7.42,1.52,lampZ,.11,3.8,.12);
        post.rotation.z=side*.035;
        piece(steel,side*7.42,.28,lampZ,.28,.52,.28);
        piece(steel,side*7.02,3.32,lampZ,1.12,.09,.10);
        piece(steel,side*7.05,3.38,lampZ,.51,.28,.32).rotation.z=side*.37;
        piece(light,side*6.69,3.17,lampZ,.58,.09,.38).rotation.z=side*.37;
        spill(anchor,side*6.92,.084,lampZ,3.8,8.4);
        spill(anchor,side*5.96,.008,lampZ,3.6,7.8);
      }
    }
    // Only the lamps need a second pass in the energy halo.
    const fixtures=meshes.filter(mesh=>mesh.material===light);
    const building=combine(scene,anchor,meshes.filter(mesh=>mesh.material!==light));
    building.metadata={reflect:true};
    for (const mesh of anchor.getChildMeshes()) {
      if (mesh.material!==light) glow.addExcludedMesh(mesh);
    }
    combine(scene,anchor,fixtures).metadata={reflect:true};
    return {anchor,surface,markings};
  });
  district.atlas.update(false);
  let segment = null;
  let pilesPlaced = false;
  function stretch(mesh,from,to) {
    mesh.setEnabled(to>from);
    if (to<=from) return;
    mesh.position.z=(from+to)/2;
    mesh.scaling.z=to-from;
  }
  return (distance,gaps) => {
    district.place();
    for (const film of films) film.offset=distance%76000;
    if (wrecks.container && !pilesPlaced) {
      chunks.forEach(({anchor}, index) => {
        if (index % 2 !== 0) return;
        const side = index % 4 === 0 ? 1 : -1;
        const x = side * (ROAD_HALF + 1.54);
        const z = index % 3 - 1;
        wreckPiece(wrecks, wreckNames[index % wreckNames.length], anchor, x, .07, z, -.71 * side, 1.08);
        const top = wreckPiece(wrecks, wreckNames[(index + 2) % wreckNames.length], anchor, x + side * .34, .57, z -.31, .89 * side, .86);
        if (top) top.rotation.z = .29 * side;
        wreckPiece(wrecks, 'LooseDoor', anchor, x - side * .86, .08, z + .86, .66 * side, 1.08);
        wreckPiece(wrecks, 'LooseTire', anchor, x + side * .52, .11, z - 1.32, .41 * side);
      });
      pilesPlaced = true;
    }
    const next=Math.floor(distance/length);
    if (segment===next) { for (const {anchor} of chunks) anchor.position.z+=distance-anchor.metadata; }
    else for (let offset=-2;offset<chunks.length-2;offset++) {
      const index=next+offset;
      const {anchor}=chunks[((index%chunks.length)+chunks.length)%chunks.length];
      anchor.position.z=distance-index*length;
    }
    for (const {anchor,surface,markings} of chunks) {
      anchor.metadata=distance;
      const half=(length+.025)/2;
      const cuts=gaps.map(gap=>gap.z+GAP_FAR-anchor.position.z)
        .filter(start=>start<half && start+GAP_NEAR-GAP_FAR>-half).sort((a,b)=>a-b);
      markings?.setEnabled(!cuts.length);
      let from=-half;
      surface.forEach((mesh,index)=>{
        const finish=cuts.length ? damaged : base;
        if (mesh.material!==finish) mesh.material=finish;
        const to=cuts[index] ?? (index===cuts.length ? half : from);
        stretch(mesh,from,Math.min(half,to));
        from=Math.max(from,to+GAP_NEAR-GAP_FAR);
      });
    }
    // One light per sidewalk. Distant lamps use the shared ground gradient.
    lamps.forEach((lamp,index)=>{
      const side=podPositions[index];
      const z=distance-Math.round((distance+2.4)/9.5)*9.5+2.4;
      lamp.position.set(side*6.69,3.17,z);
      lamp.intensity=scene.art.lamps*42*Math.max(0,1-(Math.abs(z)/4.75)**3);
    });
    segment=next;
  };
}

export function reactorHousing(scene,palette) {
  const root=node(scene,'Núcleo blindado');
  const plates=[];
  const shell=metal(scene,'#39495d',.78,.37);
  const rim=metal(scene,'#aab9ca',.86,.24);
  for (const [radius,depth,z,finish] of [[1.86,2,0,shell],[1.68,.22,1.04,rim],[1.48,.24,1.12,shell]]) {
    const drum=cylinder(scene,root,finish,0,0,z,radius*2,depth,12);
    drum.rotation.x=Math.PI/2;
    plates.push(drum);
  }
  for (const side of podPositions) {
    plates.push(block(scene,root,shell,side*1.63,-.44,0,.85,2.7,2.28));
    for (let i=0;i<5;i++) {
      plates.push(block(scene,root,rim,side*1.77,.35-i*.26,1.15,.42,.09,.08));
    }
  }
  combine(scene,root,plates);
  root.position.y=1.8;
  palette.contact(root,0,-1.79,0,5.6,3.8);
  return root;
}

export function roadFork(scene,palette) {
  const {root,glass}=gates(scene,palette);
  for (const pane of glass) pane.setEnabled(false);
  const blocks=[];
  for (let i=-3;i<5;i++) {
    blocks.push(block(scene,root,palette.steel,0,.22,i*1.65,.43,.45,1.44));
    blocks.push(block(scene,root,palette.gold,0,.48,i*1.65,.35,.08,1.18));
  }
  combine(scene,root,blocks);
  return root;
}

export function sinkhole(scene,palette) {
  const root=node(scene,'Socavón');
  const earth=material(scene,'#2b193e');
  const deep=material(scene,'#0e1225');
  const fragments=[];
  const center=(GAP_NEAR+GAP_FAR)/2;
  fragments.push(block(scene,root,deep,0,-5,center,ROAD_HALF*2,.3,GAP_NEAR-GAP_FAR));
  for (const edge of [GAP_FAR,GAP_NEAR]) {
    fragments.push(block(scene,root,earth,0,-2.61,edge,ROAD_HALF*2,4.7,.28));
    for (let i=-6;i<=6;i++) {
      const slab=block(scene,root,i%2 ? palette.surfaces.damaged : palette.surfaces.concrete,i*.96,-.24-(i%3)*.10,edge,1.2,.7,.84+Math.abs(i%4)*.31);
      slab.rotation.set(i*.27,i*.47,i*.08);
      fragments.push(slab);
    }
  }
  for (const side of podPositions) {
    fragments.push(block(scene,root,earth,side*(ROAD_HALF+.01),-2.6,center,.35,4.7,GAP_NEAR-GAP_FAR));
    for (let row=0;row<3;row++) {
      for (const direction of podPositions) {
        const guide=block(scene,root,palette.cyan,side*3.13+direction*.46,.018,GAP_NEAR+1.25+row*.88,1.02,.022,.10);
        guide.rotation.y=direction*.5;
        fragments.push(guide);
      }
    }
  }
  combine(scene,root,fragments);
  return root;
}

function barBetween(scene,parent,mat,a,b,width,depth) {
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const beam=block(scene,parent,mat,(a[0]+b[0])/2,(a[1]+b[1])/2,0,width,Math.hypot(dx,dy),depth);
  beam.rotation.z=-Math.atan2(dx,dy);
  return beam;
}

export function gates(scene,palette) {
  const root=node(scene,'Cruce doble');
  const glass=[];
  for (const side of podPositions) {
    const frame=node(scene,'Portal',root);
    frame.position.x=side*ROAD_HALF/2;
    const wall=block(scene,frame,palette.glass,0,1.26,.014,ROAD_HALF-.44,2.37,.06);
    glass.push(wall);
    const border=[[-3.04,.08],[-3.04,1.85],[-2.50,2.54],[2.50,2.54],[3.04,1.85],[3.04,.08]];
    for (let i=1;i<border.length;i++) {
      barBetween(scene,frame,palette.plate,border[i-1],border[i],.43,.68);
      barBetween(scene,frame,palette.edge,border[i-1],border[i],.22,.058).position.z=.35;
      barBetween(scene,frame,palette.cyan,border[i-1],border[i],.095,.035).position.z=.395;
      barBetween(scene,frame,palette.energyCore,border[i-1],border[i],.024,.027).position.z=.417;
    }
    block(scene,frame,palette.plate,0,.04,0,ROAD_HALF-.32,.11,.47);
    block(scene,frame,palette.cyan,0,.102,.18,ROAD_HALF-.7,.031,.083);
    block(scene,frame,palette.energyCore,0,.120,.18,ROAD_HALF-.7,.013,.028);
    palette.energySpill(frame,0,.016,.43,ROAD_HALF,2.70);
  }
  return { root, glass };
}

export function pod(scene,palette,parent,asset) {
  const root=node(scene,'Cápsula Stark',parent);
  const fallback=node(scene,'Cápsula de reserva',root);
  const lids=[];
  block(scene,fallback,palette.plate,0,.30,0,1.38,.54,1.10);
  block(scene,fallback,palette.gold,0,.13,0,1.46,.17,1.20);
  block(scene,fallback,palette.cyan,0,.52,0,1.24,.037,.94);
  block(scene,fallback,palette.cyan,0,.33,.567,.54,.11,.035);
  for (const side of podPositions) {
    const hinge=node(scene,'Bisagra',fallback);
    hinge.position.set(side*.69,.61,0);
    block(scene,hinge,palette.steel,-side*.33,.064,0,.68,.18,1.09);
    block(scene,hinge,palette.cyan,-side*.31,.158,.17,.48,.034,.09);
    lids.push(hinge);
  }
  const beacon=hoop(scene,root,palette.cyan,1.36);
  beacon.position.y=.036;
  const core=hoop(scene,beacon,palette.energyCore,1.36);
  core.scaling.y=.60;
  core.position.y=.019;
  palette.contact(root,0,.006,.02,1.88,1.47);
  palette.energySpill(root,0,.015,0,2.44,2.22);
  let model;
  return {
    root,
    pose(open) {
      if (!model && asset.container) {
        model=animatedModel(scene,asset,root,{size:1.04, fitWidth:true, turn:Math.PI});
        fallback.setEnabled(false);
      }
      beacon.scaling.set(1+.36*open,1,1+.36*open);
      if (model) model.pose('open',open);
      else {
        lids[0].rotation.z=open*1.77;
        lids[1].rotation.z=-open*1.77;
      }
    }
  };
}

function rescueTransport(scene,root,palette,tire) {
  const body=node(scene,'Blindaje Stark',root);
  const { red, steel, gold, cyan }=palette;
  const meshes=[];
  const plate=(mat,...dimensions) => {
    const mesh=block(scene,body,mat,...dimensions);
    meshes.push(mesh);
    return mesh;
  };
  plate(tire,0,.32,0,2.24,.25,1.30);
  plate(red,.02,.57,0,2.37,.39,1.24);
  plate(red,-.71,.86,0,.66,.23,1.14);
  plate(steel,-.18,.86,0,.89,.41,1.02).rotation.z=-.20;
  plate(red,-.30,1.09,0,.93,.14,1.08).rotation.z=-.11;
  plate(cyan,.28,.90,0,.07,.17,.87).rotation.z=.39;
  plate(gold,.73,.77,0,.56,.10,.46);
  plate(steel,1.11,.47,0,.22,.35,1.36);
  plate(cyan,1.24,.49,0,.045,.095,1.03);
  for (const side of podPositions) {
    const z=side*.65;
    plate(gold,-.10,.67,z,1.97,.085,.068);
    plate(red,.13,.81,z,.84,.27,.12).rotation.z=-.14;
    for (const x of [-.78,0,.78]) {
      for (const [mat,diameter,depth,offset] of [[tire,.60,.255,0],[steel,.40,.062,.141],[gold,.20,.030,.181]]) {
        const hub=cylinder(scene,body,mat,x,.31,z+side*offset,diameter,depth,12);
        hub.rotation.x=Math.PI/2;
        meshes.push(hub);
      }
    }
    const emblem=[[[.02,.72],[.23,1.01]],[[.23,1.01],[.40,.73]],[[.12,.84],[.34,.84]]];
    for (const [a,b] of emblem) {
      const stroke=barBetween(scene,body,gold,a,b,.042,.032);
      stroke.position.z=side*.73;
      meshes.push(stroke);
    }
  }
  combine(scene,body,meshes);
  root.rotation.y=.49;
}

function lanePothole(scene,root,rim,shadow,floor) {
  const contour=(scale,y)=>potholeRim.flatMap(([x,z])=>[x*scale,y,z*scale]);
  // The bevel sits over the road so the lane markings are covered as well.
  const positions=[...contour(1,.057),...contour(.79,.047),0,.046,0];
  const count=potholeRim.length;
  const indices=[];
  for (let index=0;index<count;index++) {
    const next=(index+1)%count;
    indices.push(index,index+count,next,next,index+count,next+count);
  }
  const bevel=indices.length;
  for (let index=0;index<count;index++) indices.push(index+count,count*2,(index+1)%count+count);
  const normals=[];
  VertexData.ComputeNormals(positions,indices,normals);
  const geometry=new VertexData();
  Object.assign(geometry,{positions,indices,normals});
  const cut=new Mesh('Asfalto hundido',scene);
  geometry.applyToMesh(cut);
  cut.parent=root;
  cut.material=shadow;
  cut.isPickable=false;
  const interior=new Mesh('Fondo del socavón',scene);
  geometry.indices=indices.slice(bevel);
  geometry.applyToMesh(interior);
  interior.parent=root;
  interior.position.y=.003;
  interior.material=floor;
  interior.isPickable=false;
  const chips=potholeRim.filter((_,index)=>index%2===0).map(([x,z],index)=>{
    const piece=block(scene,root,rim,x*.93,.071,z*.94,.20+index%3*.065,.10,.26);
    piece.rotation.set(index*.16,index*.57,.21);
    return piece;
  });
  combine(scene,root,chips);
}

function laneWorksite(scene,root,palette,orange,white) {
  const steel=palette.surfaces.rusted;
  const meshes=[];
  const plate=(mat,...dimensions)=>meshes.push(block(scene,root,mat,...dimensions));
  for (const x of podPositions) {
    plate(steel,x*.79,.09,0,.24,.18,.72);
    plate(orange,x*.79,.49,0,.097,.87,.13);
    plate(white,x*.79,.97,0,.16,.13,.18);
  }
  for (const y of [.36,.68]) {
    plate(orange,0,y,0,1.89,.205,.135);
    for (let stripe=-2;stripe<=2;stripe++) {
      const panel=block(scene,root,white,stripe*.34,y,.072,.15,.15,.025);
      panel.rotation.z=-.42;
      meshes.push(panel);
    }
  }
  for (const x of podPositions) {
    const offset=x*.72;
    plate(steel,offset,.07,1.02,.36,.14,.36);
    const cone=CreateCylinder('Cono de obra',{diameterTop:.045,diameterBottom:.31,height:.47,tessellation:9},scene);
    cone.position.set(offset,.31,1.02);
    cone.material=orange;
    meshes.push(cone);
    meshes.push(cylinder(scene,root,white,offset,.33,1.02,.17,.072,9));
  }
  combine(scene,root,meshes);
}

export function propSet(scene,palette,wrecks,pods) {
  const tire=material(scene,'#171b26');
  const asphalt=material(scene,'#857498');
  const exposed=material(scene,'#504165');
  const pit=material(scene,'#110e23');
  exposed.backFaceCulling=pit.backFaceCulling=false;
  const orange=material(scene,'#ff912a',{glow:.26});
  const reflective=material(scene,'#fff0c7',{glow:.38});
  const random=randomMaker(301);
  const props=Array.from({ length:16 },()=>{
    const root=node(scene,'Objeto de calle');
    const supply=pod(scene,palette,root,pods);
    const car=node(scene,'Vehículo siniestrado',root);
    const spare=node(scene,'Vehículo de reserva',car);
    rescueTransport(scene,spare,palette,tire);
    const pothole=node(scene,'Socavón de carril',root);
    lanePothole(scene,pothole,asphalt,exposed,pit);
    const worksite=node(scene,'Carril en obras',root);
    laneWorksite(scene,worksite,palette,orange,reflective);
    palette.contact(worksite,0,.009,.38,2.9,1.90);
    const rubble=node(scene,'Escombros',root);
    for (let i=0;i<9;i++) {
      const rock=block(scene,rubble,i%2?palette.surfaces.concrete:palette.surfaces.rusted,(random()-.5)*1.6,.18+(i%3)*.10,(random()-.5)*1.16,.22+random()*.69,.22+random()*.31,.35+random()*.52);
      rock.rotation.set(random(),random()*3,random()*.4);
    }
    const trap=node(scene,'Barrera móvil',root);
    const pivot=node(scene,'Brazo',trap); pivot.position.y=.84;
    cylinder(scene,trap,palette.steel,0,.29,0,.60,.56);
    hoop(scene,trap,palette.amber,1.78).position.y=.02;
    block(scene,pivot,palette.steel,0,0,0,1.82,.33,.29);
    for (let i=-2;i<=2;i++) block(scene,pivot,i%2?palette.amber:palette.steel,i*.31,0,.164,.087,.28,.036).rotation.z=-.42;
    const marker=hoop(scene,root,palette.amber,2.1);
    marker.position.y=.028;
    return { root,supply,car,spare,rubble,trap,pivot,pothole,worksite,marker,wreck:null };
  });
  return {
    draw(objects,distance,threat) {
      props.forEach((prop,index)=>{
        const item=objects[index];
        prop.root.setEnabled(Boolean(item) && item.z > -102);
        if (!item || item.z < -102) return;
        prop.root.position.set(item.x,0,item.z);
        prop.car.setEnabled(item.kind==='car'); prop.trap.setEnabled(item.kind==='trap');
        prop.rubble.setEnabled(item.kind==='rubble'); prop.supply.root.setEnabled(item.kind==='pod');
        prop.pothole.setEnabled(item.kind==='pothole'); prop.worksite.setEnabled(item.kind==='worksite');
        prop.marker.setEnabled(threat===item);
        prop.marker.material=item.kind==='pod'?palette.cyan:palette.amber;
        if (item.kind==='car' && wrecks.container && (prop.wreck?.at!==item.at || prop.wreck?.lane!==item.lane)) {
          for (const piece of prop.wreck?.pieces ?? []) piece.dispose();
          const variant=Math.abs(Math.round(item.at*17)+item.lane*7)%wreckNames.length;
          const side=variant%2 ? 1 : -1;
          const hull=wreckPiece(wrecks,wreckNames[variant],prop.car,0,.06,0,side*(.29+variant*.065),.91);
          if (hull) {
            hull.rotation.z=-side*.11;
            const pieces=[hull, wreckPiece(wrecks, variant%2 ? 'LooseBumper' : 'LooseDoor',
              prop.car, side*.68,.075,.68,-side*.54,.76)].filter(Boolean);
            prop.wreck={at:item.at,lane:item.lane,pieces};
            prop.spare.setEnabled(false);
          }
        }
        prop.pivot.rotation.y=distance*.64;
        if (item.kind==='pod') prop.supply.pose(item.collected ? podOpening(item.z) : 0);
      });
    }
  };
}

const stride=[.42,-.42,-.53,.53];

export function squad(scene,palette,hostile,glow,crowdGeometry) {
  const armorName=hostile?'armor-guard':'armor-rig';
  const armor=runnerAsset(scene,armorName);
  const machines=hostile ? [
    {name:'sci-eye',size:1.22,lift:.63},
    {name:'sci-quad',size:1.15},
    {name:'sci-trilobite',size:1.42}
  ].map(variant=>({...variant,asset:runnerAsset(scene,variant.name)}))
  : [];
  const pool=[];
  const batches=new Map();
  const simplified=new WeakMap();
  const simplify=(name,mesh)=>{
    glow.addExcludedMesh(mesh);
    const source=mesh.geometry;
    let indices=simplified.get(source);
    if (!indices) {
      const match=crowdGeometry()?.[name]?.find(([vertices,indexCount])=>
        vertices===mesh.getTotalVertices() && indexCount===mesh.getTotalIndices());
      if (match) {
        const bytes=Uint8Array.from(atob(match[2]),char=>char.charCodeAt(0));
        indices=new Uint16Array(bytes.buffer);
        simplified.set(source,indices);
      }
    }
    // Babylon stores the instance attributes on the geometry. Each pose needs its own buffers.
    mesh.makeGeometryUnique();
    if (indices && indices.length!==mesh.getTotalIndices()) mesh.setIndices(indices);
  };
  // One thin-instance buffer for the contact shadows of the shared poses.
  const shadowRoot=node(scene,'Oclusión de la formación');
  const shadow=CreateGround('Contacto',{width:.60,height:.84},scene);
  shadow.parent=shadowRoot;
  shadow.material=scene.getMaterialByName('Sombras de contacto');
  shadow.isPickable=false;
  const shadows=crowdInstances(shadowRoot,[shadow]);
  let jets;
  const makeJets=root=>combine(scene,root,podPositions.map(side=>{
    const flame=CreateCylinder('Propulsor del pie',{diameterTop:.24,diameterBottom:.025,height:.85,tessellation:6},scene);
    flame.position.set(side*.16,-.45,.025); flame.material=palette.cyan;
    return flame;
  }));
  const body=hostile?palette.steel:palette.red;
  const visor=hostile?palette.amber:palette.cyan;
  const trim=hostile?palette.gravel:palette.gold;
  const make=index=>{
    const root=node(scene,hostile?'Dron de patrulla':'Iron Man');
    const fallback=node(scene,'Armadura de reserva',root);
    block(scene,fallback,body,0,.83,0,.57,.53,.35);
    block(scene,fallback,trim,0,1.26,0,.40,.34,.33);
    block(scene,fallback,visor,0,1.28,hostile?.17:-.17,.23,.062,.032);
    const limbs=podPositions.flatMap(side=>[
      block(scene,fallback,trim,side*.37,.81,0,.14,.51,.19),
      block(scene,fallback,body,side*.15,.35,.005,.19,.68,.21)
    ]);
    const shadow=palette.contact(null,0,.009,0,.53,.73);
    const actor={root,fallback,limbs,shadow,model:null};
    pool[index]=actor;
    return actor;
  };
  function pose(i, point, day, moving, clash, gaps, sharePose) {
    const variant=hostile && i%4!==3 ? machines[i%4] : null;
    const asset=variant?.asset ?? armor;
    const hover=variant?.lift && moving ? Math.sin(day*.8+i)*.13 : 0;
    const lift=gaps?.reduce((height,gap)=>Math.max(height,flightHeight(gap.z-point.z)),0) ?? 0;
    const combat=clash>.33;
    const hit=combat && clash>.54 && i%4===1 && (day*.19+i*.13)%1>.68;
    const clip=lift>0 ? 'idle' : hit ? 'hit' : combat ? 'attack' : moving ? 'run' : 'idle';
    const progress=!moving || lift>0 ? .16 : (day*(combat ? .23 : .155)+i*.173)%1;
    const size=(point.scale ?? 1)*UNIT_SCALE*scene.art.size;
    const pitch=lift>0 ? -.21 : 0;
    const yaw=(point.yaw ?? 0)+(clash ? Math.sin(day*1.8+i)*.23 : 0);
    const z=point.z+clash*Math.sin(day*3+i)*.22;
    const options={size:variant?.size ?? 1.72, turn:hostile ? 0 : Math.PI, lift:variant?.lift ?? 0};

    if (sharePose && asset.container) {
      // Offset each phase group across the animation without changing the number of units.
      const movingPose=moving && lift===0;
      const phase=movingPose ? i%3 : 0;
      const key=`${machines.indexOf(variant)}:${clip}:${phase}`;
      let batch=batches.get(key);
      if (!batch) {
        batch={...crowdPose(scene,asset,options,mesh=>simplify(variant?.name ?? armorName,mesh)),clip,offset:phase/3};
        batches.set(key,batch);
      }
      batch.phase=movingPose ? (day*(combat ? .23 : .155)+batch.offset)%1 : .16;
      batch.add(point.x,lift+hover,z,pitch,yaw,size);
      if (lift<.65) shadows.add(point.x,.01,z-.08,0,yaw,1);
      if (lift>0) {
        if (!jets) {
          const root=node(scene,'Propulsores de la formación');
          jets=crowdInstances(root,[makeJets(root)]);
        }
        jets.add(point.x,lift,z,pitch,yaw,size);
      }
      return;
    }

    const actor=pool[i] ?? make(i);
    if (!actor.model && asset.container) {
      actor.model=animatedModel(scene,asset,actor.root,options);
      actor.fallback.setEnabled(false);
    }
    const swing=moving ? Math.sin(day*1.5+i*.63) : 0;
    actor.root.setEnabled(true);
    if (lift && !actor.jets) actor.jets=makeJets(actor.root);
    actor.jets?.setEnabled(lift>0);
    actor.root.position.set(point.x,lift+(hover || (actor.model ? 0 : Math.abs(swing)*.065)),z);
    actor.root.rotation.x=pitch;
    actor.root.rotation.y=yaw;
    actor.root.scaling.setAll(size);
    actor.shadow.setEnabled(lift<.65);
    actor.shadow.position.set(actor.root.position.x,.010,actor.root.position.z-.08);
    if (actor.model) actor.model.pose(clip,Math.floor(progress*24)/24);
    else actor.limbs.forEach((limb,index)=>{ limb.rotation.x=swing*stride[index]; });
  }
  return {
    get loaded() { return Boolean(armor.container) && machines.every(({asset})=>asset.container); },
    draw(total,x,z,day,moving,recruitment,clash=0,gaps,detailLimit=Infinity) {
      for (const batch of batches.values()) batch.reset();
      jets?.reset();
      shadows.reset();
      const detailed=this.loaded ? Math.min(total,detailLimit) : total;
      pool.forEach((actor,index)=>{
        if (index<Math.min(detailed,total)) return;
        actor.root.setEnabled(false);
        actor.shadow.setEnabled(false);
      });
      let i=0;
      for (let slot=0;slot<total;slot++) {
        const point=recruitment?.slots.has(slot)?recruitment.slots.get(slot):formationSlot(slot,x,z,hostile);
        if (point) {
          // Spread out only in automatic melee. Steering and the road probe use the original slots.
          if (clash>0 && !recruitment?.slots.has(slot)) {
            const columns=Math.min(total,Math.max(hostile ? 10 : 9,Math.min(15,Math.ceil(total/10))));
            const row=Math.floor(slot/columns);
            const spread=Math.min(1,clash*14);
            const bound=Math.min(2.5,ROAD_HALF-.44-(columns-1)*.355);
            const center=Math.min(bound,Math.max(-bound,x));
            point.x+=(center+(slot%columns-(columns-1)/2)*(hostile ? .71 : .63)-point.x)*spread;
            point.z+=(z+(hostile?-1:1)*row*.65-point.z)*spread;
          }
          const sharePose=i>=detailed;
          pose(i++,point,day,moving,clash,gaps,sharePose);
        }
      }
      for (let index=i;index<Math.min(detailed,total);index++) {
        pool[index]?.root.setEnabled(false);
        pool[index]?.shadow.setEnabled(false);
      }
      for (const batch of batches.values()) batch.draw(batch.clip,Math.floor(batch.phase*24)/24);
      shadows.draw();
      jets?.draw();
    },
    dispose() { armor.dispose(); machines.forEach(({asset})=>asset.dispose()); }
  };
}
