import { RawTexture3D } from '@babylonjs/core/Materials/Textures/rawTexture3D.js';
import { SharpenPostProcess } from '@babylonjs/core/PostProcesses/sharpenPostProcess.js';
import { SSAO2RenderingPipeline } from '@babylonjs/core/PostProcesses/RenderPipeline/Pipelines/ssao2RenderingPipeline.js';
import { ParticleSystem } from '@babylonjs/core/Particles/particleSystem.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { Color4 } from '@babylonjs/core/Maths/math.color.js';

// Native 16³ LUT. Input and output are display-referred.
function colorTable(scene){
  const bytes=new Uint8ClampedArray(16**3*4);
  for(let g=0;g<16;g++)for(let b=0;b<16;b++)for(let r=0;r<16;r++){
    const l=(r*.21+g*.72+b*.07)/15;
    const warm=l*l;
    bytes.set([r*17+10*warm,g*17+3-l*6,b*17+5-14*warm,255],4*(256*b+16*g+r));
  }
  const lut=new RawTexture3D(new Uint8Array(bytes.buffer),16,16,16,5,scene,false,false,2);
  lut.wrapR=lut.wrapU=lut.wrapV=0;
  return lut;
}
export function finishing(scene,camera,texture,settings){
  const grade=scene.imageProcessingConfiguration;
  grade.colorGradingTexture=colorTable(scene);
  grade.colorGradingWithGreenDepth=false;
  grade.colorGradingBGR=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let sharpen,ao;
  const haze=[];
  function atmosphere(vapor){
    const p=new ParticleSystem(vapor?'Vapor':'Polvo',18,scene);
    p.particleTexture=texture;
    p.emitter=new Vector3(0,.1,0);
    p.direction1=new Vector3(-.2,.3,.1);
    p.direction2=new Vector3(.2,.8,.2);
    p.minEmitBox=new Vector3(-.2,0,-.1);
    p.maxEmitBox=new Vector3(.2,.2,.1);
    p.minSize=vapor ? .45 : .03;p.maxSize=vapor?1.2:.074;
    p.minLifeTime=.35;p.maxLifeTime=1.3;
    p.color1=p.color2=new Color4(.71,.86,1,vapor ? .048 : .38);
    p.colorDead=new Color4(.55,.78,1,0);
    p.emitRate=8;p.start();
    return p;
  }
  function apply(){
    grade.colorGradingEnabled=!!settings.grade;
    if(settings.sharp){
      sharpen??=new SharpenPostProcess('Detalle',1,camera);
      sharpen.edgeAmount=settings.sharp;
      sharpen.colorAmount=1;
    }else if(sharpen){sharpen.dispose(camera);sharpen=null;}
    if(settings.ao && !ao){
      ao=new SSAO2RenderingPipeline('Contacto',scene,{ssaoRatio:.5,blurRatio:.5},[camera],true);
      ao.radius=.45;ao.totalStrength=.68;ao.samples=8;
    }else if(!settings.ao && ao){ao.dispose(true);ao=null;}
    scene.getEngine().getRenderingCanvas().closest('.runner-stage')?.classList.toggle('no-vignette',!settings.vignette);
  }
  function tick(distance,moving){
    for(let i=0;i<2;i++){
      const on=!reduced.matches && (i?settings.dust:settings.mist);
      if(!on){if(haze[i]){haze[i].dispose(false);haze[i]=null;}continue;}
      const p=haze[i]??=atmosphere(!i);
      p.updateSpeed=moving ? .012 : 0;
      p.emitter.set(i?5.9:-5.9,.13,(distance+9*i)%19-15);
    }
  }
  return {apply,tick};
}
