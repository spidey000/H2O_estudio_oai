import { MirrorTexture } from '@babylonjs/core/Materials/Textures/mirrorTexture.js';
import { Plane } from '@babylonjs/core/Maths/math.plane.js';

export function reflections(scene,settings) {
  let target;
  function release(){
    if(!target)return;
    const i=scene.customRenderTargets.indexOf(target);
    if(i>=0)scene.customRenderTargets.splice(i,1);
    target.dispose();
    target=scene.roadMirror=null;
  }
  return ()=>{
    const size=Math.min(settings.mirrorSize,scene.getEngine().getCaps().maxTextureSize);
    if(!settings.planar || !settings.reflection || target?.getSize().width!==size)release();
    if(!settings.planar || !settings.reflection)return;
    if(!target){
      target=new MirrorTexture('Avenida',size,scene,false);
      target.mirrorPlane=new Plane(0,-1,0,.022);
      target.renderList=scene.meshes.filter(m=>m.metadata?.reflect);
      scene.customRenderTargets.push(target);
      scene.roadMirror=target;
    }
    target.refreshRate=settings.rate;
  };
}
