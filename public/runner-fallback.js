import { ROAD_HALF, LANE_WIDTH, laneX, GAP_NEAR, GAP_FAR, flightHeight, potholeRim } from './runner-road.js';
import { defaultRunnerCamera, runnerCameraElevation, formationSlot, podOpening, UNIT_SCALE, followCamera } from './runner-formation.js';

const asset = name => Object.assign(new Image(), { src: `/assets/runner/${name}.webp` });

function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function bar(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, '#0000');
  bar(ctx, gradient, x - radius, y - radius, radius * 2, radius * 2);
}

function armor(ctx, x, y, size, enemy, step) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size*UNIT_SCALE,size*UNIT_SCALE);
  ctx.fillStyle = '#070b1199';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
  const plating = enemy ? '#7785a8' : '#e73354';
  const trim = enemy ? '#b6c8e8' : '#ffd34f';
  bar(ctx, plating, -5, -12, 4, 11 - step);
  bar(ctx, plating, 1, -12, 4, 11 + step);
  polygon(ctx, '#24212c', [[-8,-22],[8,-22],[6,-10],[0,-8],[-6,-10]]);
  polygon(ctx, plating, [[-7,-23],[7,-23],[6,-13],[-5,-12]]);
  polygon(ctx, trim, [[-6,-30],[3,-31],[6,-28],[5,-23],[-4,-23],[-6,-26]]);
  bar(ctx, plating, -10, -20, 3, 9);
  bar(ctx, plating, 7, -21, 3, 9);
  bar(ctx, enemy ? '#ff7465' : '#6cfaff', -3, -27, 6, 2);
  bar(ctx, enemy ? '#ff7465' : '#6cfaff', -1.5, -19, 3, 4);
  ctx.restore();
}

function pod(ctx, x, y, size, opening = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
  glow(ctx, 0, -14, 33, opening>.65 ? '#247a7655' : '#26ffeb65');
  polygon(ctx, '#293d49', [[-17,-5],[-13,-28],[13,-28],[17,-5],[13,2],[-13,2]]);
  polygon(ctx, '#173d49', [[-9,-25],[9,-25],[11,-6],[-11,-6]]);
  const slide = opening * 12;
  for (const sign of [-1,1]) {
    const shift = sign * slide;
    polygon(ctx, '#36e5df',[[shift,-25],[sign*9+shift,-25],[sign*11+shift,-6],[shift,-6]]);
    bar(ctx,'#9bfff2',shift + (sign < 0 ? -7 : 3),-23,1.3,15);
  }
  bar(ctx, '#344a55', -12, -30, 24, 5);
  bar(ctx, '#354b50', -15, -7, 30, 8);
  bar(ctx, '#aafff4', -6, -4, 12, 2);
  ctx.restore();
}

const wreckPaint = ['#355267','#b08332','#586a53','#813545','#88827b'];

function wreck(ctx, x, y, size, variant, tilt = -.08) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  ctx.rotate(tilt);
  const cab=variant >= 3 ? 6 : 0;
  polygon(ctx,'#262938',[[-35,-3],[31,-3],[36,-11],[13,-20],[-37,-12]]);
  polygon(ctx,wreckPaint[variant],[[-34,-14],[-30,-33],[-14,-35],[12,-28],[34,-20],[28,-11]]);
  polygon(ctx,wreckPaint[variant],[[-19,-33],[-14,-43-cab],[8,-44-cab],[16,-30],[3,-25]]);
  polygon(ctx,'#30424d',[[-11,-42-cab],[6,-41-cab],[12,-34],[4,-33],[-2,-37],[-5,-33],[-13,-34]]);
  polygon(ctx,'#7f482d',[[-33,-20],[-12,-17],[-17,-14],[-25,-14],[-31,-11]]);
  polygon(ctx,'#a56037',[[6,-24],[19,-24],[22,-18],[12,-17],[8,-20]]);
  bar(ctx,'#aaa184',25,-20,7,3);
  for (const wheel of [-23,16]) {
    ctx.fillStyle='#131b28';
    ctx.beginPath(); ctx.arc(wheel,-8+Number(wheel>0)*2,7.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#817368';
    ctx.beginPath(); ctx.arc(wheel,-9,2.6,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

const drawSprite = (ctx, image, x, y, width, height) => {
  if (image.complete && image.naturalWidth) ctx.drawImage(image, x, y, width, height);
};

export function runnerFallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => ({ portals: [] });
  const images = ['tower-a', 'tower-b'].map(asset);
  const avenue = asset('avenue');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let cameraScale=1;
  return ({ cameraSettings=defaultRunnerCamera, distance, teamX, moving, troops, teamSize=troops, drones, objects, supply, recruitment, enemyZ, enemyX=0, impacts, core, portal, fork, gap, gaps=[], attack, dt=16 }) => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return { portals: [] };
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const roadFit=.92;
    const near=roadFit*100/cameraSettings.zoom;
    cameraScale=followCamera(cameraScale,teamSize,dt,reduce.matches,near,Math.max(1.095,near+.14));
    const magnification=1/cameraScale;
    const follow=(teamX/ROAD_HALF)*Math.max(0,cameraScale-roadFit)*.62;
    const center = width / 2;
    const horizon = height * Math.max(.07,.32-(runnerCameraElevation(cameraSettings.angle)-defaultRunnerCamera.angle)*.006);
    const point = (side, depth) => [center+(side-follow)*width*(.065+depth*.49)*magnification, horizon+depth*(height*.8)];
    if (avenue.complete && avenue.naturalWidth) {
      const shift = reduce.matches ? 0 : Math.sin(distance*.06)*.012;
      const sourceWidth = avenue.width*Math.min(1,.84*cameraScale);
      const sourceLeft = (avenue.width-sourceWidth)/2+avenue.width*(shift+follow*.2);
      const split = Math.round(avenue.height*.46);
      ctx.drawImage(avenue,sourceLeft,0,sourceWidth,split,0,0,width,horizon+1);
      ctx.drawImage(avenue,sourceLeft,split,sourceWidth,avenue.height-split,0,horizon,width,height-horizon);
      ctx.save();
      ctx.globalCompositeOperation='color';
      bar(ctx,'#526bb180',0,0,width,height);
      ctx.restore();
      for (const sign of [-1,1]) {
        const depth = (.25 + (distance*.015)% .58) ** 2;
        const [x,y] = point(sign*1.63, depth);
        const size = width*(.10+depth*.46);
        ctx.globalAlpha = .63;
        drawSprite(ctx,images[sign === -1 ? 0 : 1],x-size/2,y-size,size,size);
        ctx.globalAlpha = 1;
      }
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, height * .65);
      sky.addColorStop(0, '#164587'); sky.addColorStop(.55, '#577de4'); sky.addColorStop(1, '#b878db');
      bar(ctx, sky, 0, 0, width, height);
      glow(ctx, center, horizon * .74, width * .65, '#ef9d614d');
      for (let i = 0; i < 29; i++) {
        const x = i * width / 27 - 8;
        const roof = horizon * (.34 + ((i * 13 + 19) % 21) / 37);
        bar(ctx, i % 2 ? '#202835' : '#2a303d', x, roof, width / 30, horizon - roof + 12);
        if (i % 3 === 0) bar(ctx, '#d49558', x + 3, roof + 14, 1.5, 3);
      }
      polygon(ctx, '#31333b', [point(-1.6,0),point(1.6,0),point(1.6,1),point(-1.6,1)]);
      const asphalt = ctx.createLinearGradient(0,horizon,0,height);
      asphalt.addColorStop(0,'#53505b'); asphalt.addColorStop(.25,'#333541'); asphalt.addColorStop(1,'#151921');
      polygon(ctx, asphalt, [point(-1,0),point(1,0),point(1,1),point(-1,1)]);
      for (const sign of [-1,1]) {
        polygon(ctx, '#76615b', [point(sign,0),point(sign*1.03,0),point(sign*1.03,1),point(sign,1)]);
        for (let i = 7; i >= 0; i--) {
          const depth = ((i / 8 + (distance / 78) % 1) % 1) ** 2;
          const [x,y] = point(sign * 1.6, depth);
          const size = width * (.085 + depth * .58);
          polygon(ctx,'#262631',[[x-size*.25,y],[x+size*.25,y],[x+size*.18,y-size*.7],[x-size*.2,y-size*.73]]);
          ctx.save();
          ctx.globalAlpha = .68 + depth * .25;
          drawSprite(ctx, images[(i+(sign>0 ? 1 : 0))%2], x-size/2, y-size, size, size);
          ctx.restore();
        }
      }
    }
    for (let i = 0; i < 10; i++) {
      const z = ((i/10 + (distance/42)%1)%1) ** 2;
      for (const side of [-2/3,-1/3,0,1/3,2/3]) {
        polygon(ctx,'#b09a795f',[point(side-.009,z),point(side+.009,z),point(side+.009,z+.025),point(side-.009,z+.025)]);
      }
    }
    const depth = z => Math.max(.04,.79+z*.037);
    const marked=attack ? attack.map(lane=>({lane,z:-6,length:24})) : objects.filter(item=>item.z<2 && item.z>-35 && (item.kind==='trap' || item.from!==undefined))
      .map(item=>({lane:item.lane,z:item.z,length:5}));
    for (const {lane,z,length} of marked) {
      const left=(laneX(lane)-LANE_WIDTH*.46)/ROAD_HALF,right=(laneX(lane)+LANE_WIDTH*.46)/ROAD_HALF;
      const far=depth(z-length/2), near=depth(z+length/2);
      polygon(ctx,'#ffbe5570',[point(left,far),point(right,far),point(right,near),point(left,near)]);
    }
    if (fork && fork.z>-38) {
      const start=depth(fork.z-5), end=depth(fork.z+6);
      polygon(ctx,'#605434',[point(-.035,start),point(.035,start),point(.035,end),point(-.035,end)]);
      for (let i=0;i<5;i++) {
        const d=start+(end-start)*i/5;
        polygon(ctx,'#ffd079',[point(-.025,d),point(.025,d),point(.025,d+.035),point(-.025,d+.035)]);
      }
    }
    for (const gap of gaps.filter(item=>item.z>-40)) {
      const rim=edge=>[-1,-.8,-.4,-.17,.23,.46,.69,1].map((x,i)=>point(x,depth(gap.z+edge+(i%3)*.51)));
      const far=rim(GAP_FAR), near=rim(GAP_NEAR);
      polygon(ctx,'#151326',[...far,...near.toReversed()]);
      polygon(ctx,'#463354',[...far,...rim(GAP_FAR+1.6).toReversed()]);
      polygon(ctx,'#59435c',[...rim(GAP_NEAR-1).reverse(),...near]);
      for (const side of [-.54,.54]) {
        const [px,py]=point(side,depth(gap.z+GAP_NEAR+1.5));
        glow(ctx,px,py,22,'#43e4ffb4');
      }
    }
    for (let i = objects.length - 1; i >= 0; i--) {
      const { kind, x: position, z, collected, lane, at } = objects[i];
      if (z < -25) continue;
      const dep = Math.max(.02, .79 + z*.031);
      const [x,y] = point(position/ROAD_HALF, dep);
      const size = (.3 + dep*.88)*Math.min(1.5,width/370);
      if (kind === 'pod') pod(ctx,x,y,size,collected ? podOpening(z) : 0);
      if (kind === 'car') {
        glow(ctx,x,y-10,32*size,'#fa96665a');
        wreck(ctx,x,y,size,Math.abs(Math.round(at*17)+lane*7)%wreckPaint.length);
      }
      if (kind === 'pothole') {
        const outline=scale=>potholeRim.map(([lateral,along])=>point((position+lateral*scale)/ROAD_HALF,dep+along*.039*scale));
        polygon(ctx,'#9b789e',outline(1.13));
        polygon(ctx,'#5b426b',outline(1));
        polygon(ctx,'#141225',outline(.79));
      }
      if (kind === 'worksite') {
        for (const sign of [-1,1]) {
          const [sx,sy]=point((position+sign*.73)/ROAD_HALF,dep+.035);
          polygon(ctx,'#ff912a',[[sx-5*size,sy],[sx,sy-16*size],[sx+5*size,sy]]);
          bar(ctx,'#fff0c7',sx-2.8*size,sy-8*size,5.6*size,2.4*size);
        }
        for (const side of [-.79,.79]) {
          const [post]=point((position+side)/ROAD_HALF,dep);
          bar(ctx,'#ff912a',post-2*size,y-26*size,4*size,27*size);
          bar(ctx,'#fff0c7',post-3*size,y-29*size,6*size,3.8*size);
        }
        const [left]=point((position-.96)/ROAD_HALF,dep);
        const [right]=point((position+.96)/ROAD_HALF,dep);
        for (const row of [10,23]) {
          const top=y-row*size,bottom=top+6*size;
          bar(ctx,'#ff912a',left,top,right-left,6*size);
          for (let stripe=1;stripe<6;stripe++) {
            const start=left+(right-left)*stripe/7;
            polygon(ctx,'#fff0c7',[[start,top],[start+4*size,top],[start+1.5*size,bottom],[start-2.5*size,bottom]]);
          }
        }
      }
      if (kind === 'rubble') {
        for (let j = -2; j < 3; j++) {
          const s = x+j*10*size;
          polygon(ctx,j%2?'#73625e':'#504c50',[[s-11*size,y],[s+15*size,y],[s+7*size,y-(12+Math.abs(j)*6)*size],[s-4*size,y-13*size]]);
        }
      }
      if (kind === 'trap') {
        glow(ctx,x,y,40*size,'#ffbd536b');
        polygon(ctx,'#956e30aa',[[x-26*size,y+3],[x+26*size,y+3],[x+18*size,y-20*size],[x-18*size,y-20*size]]);
        for (let j=-2;j<=2;j++) bar(ctx,'#ffe09a',x+j*8*size,y-15*size,3*size,14*size);
      }
    }
    if (core?.shield && !core.shutDown && core.z > -22) {
      const [x,y]=point(0,depth(core.z));
      for (let layer=0;layer<core.shield;layer++) glow(ctx,x,y-18-layer*7,21+layer*11,'#cc60ff80');
    }
    for (const { x,z,gain,life } of impacts) {
      if (reduce.matches) break;
      const [px,py] = point(x/ROAD_HALF,depth(z));
      ctx.globalAlpha=1-life;
      glow(ctx,px,py,12+life*30,gain ? '#49ebc294' : '#ffb85abd');
      ctx.globalAlpha=1;
    }
    if (drones) {
      for (let i = drones-1; i >= 0; i--) {
        const pose=formationSlot(i,enemyX,enemyZ,true);
        const d=depth(pose.z);
        const [px,py]=point(pose.x/ROAD_HALF,d);
        const step = reduce.matches ? 0 : Math.sin(distance*1.6+i*2)*2.1;
        armor(ctx,px,py,Math.min(width/330,1.55)*(.42+d*.83)*magnification,true,step);
      }
    }
    for (let i = supply.length - 1; i >= 0; i--) {
      const capsule = supply[i];
      if (capsule.z < -25 || capsule.z >= 18) continue;
      const depth = Math.max(.02,.79+capsule.z*.031);
      const [x,y] = point(capsule.x / ROAD_HALF,depth);
      pod(ctx,x,y,(.3 + depth*.72)*Math.min(1.35,width/345),podOpening(capsule.age,i));
    }
    const actors = [];
    for (let i=0;i<troops;i++) {
      const pose = recruitment.slots.has(i) ? recruitment.slots.get(i) : formationSlot(i,teamX);
      if (pose) actors.push(pose);
    }
    actors.sort((a,b) => a.z-b.z);
    actors.forEach(({ x,z,scale = 1 },index) => {
      const depth = Math.max(.04,.79+z*.037);
      const [px,py] = point(x / ROAD_HALF,depth);
      const lift=gaps.reduce((peak,gap)=>Math.max(peak,flightHeight(gap.z-z)),0)*height*.055;
      const step = lift || reduce.matches || !moving ? 0 : Math.sin(distance*1.8+index*2)*2.1;
      if (lift>0) for (const side of [-1,1]) {
        const focus=px+side*2.7;
        glow(ctx,focus,py-lift+4,10,'#51e9ffd9');
        polygon(ctx,'#9bfcff',[[focus-1.6,py-lift],[focus+1.6,py-lift],[focus,py-lift+9]]);
      }
      armor(ctx,px,py-lift+step*.36,Math.min(width/330,1.55)*(.42+depth*.83)*scale*magnification,false,step);
    });
    const vignette = ctx.createRadialGradient(center, height*.48, width*.21, center, height*.48, Math.max(height,width)*.68);
    vignette.addColorStop(0,'#0000'); vignette.addColorStop(1,'#060a12c3');
    bar(ctx,vignette,0,0,width,height);
    const label=(side,z) => {
      const [px,py]=point(side,depth(z));
      return { x:px/width*100, y:(py-40*UNIT_SCALE*magnification)/height*100 };
    };
    const portals=portal && portal.z>-70 ? [-.5,.5].map(side=>label(side,Math.min(-3,portal.z))) : [];
    const team=label(teamX/ROAD_HALF,0);
    if (gap) team.y-=flightHeight(gap.z)*5.5;
    const podLabels=objects.filter(item=>item.kind==='pod' && !item.collected && item.z<=2 && item.z>=-25)
      .map(item=>({at:label(item.x/ROAD_HALF,item.z),amount:item.amount,lane:item.lane+1}));
    return { portals, team,podLabels,enemy: drones ? label(enemyX,enemyZ) : null };
  };
}
