import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture.js';
import { runnerAsset, wreckPiece } from './runner-assets.js';

// One strip per side. Each facade is also painted into its corresponding reflected bay.
export function avenue(scene) {
  const props=runnerAsset(scene,'avenue');
  scene.onDisposeObservable.addOnce(()=>props.dispose());
  const atlas=new DynamicTexture('Interiores de la avenida',{width:512,height:2048},scene,true);
  const ctx=atlas.getContext();
  ctx.fillStyle='#152636';ctx.fillRect(0,0,512,2048);
  const plans=[];
  function bay(piece,side,index,j,z,height,depth,wall,steel,cement,light,variant){
    const x=side*wall;
    const base=variant%3===0 ? cement : steel;
    const inset=side*(wall-.32);
    piece(base,inset,2.52,z,.98,.14,depth+.2);
    piece(light,side*(wall-.8),2.45,z,.04,.034,depth*.76);
    for(let n=0;n<=4;n++){
      const dz=z+depth*(n/4-.5);
      piece(base,x,1.22,dz,.52,2.44,.14);
      if(variant%2===0 || n%2===0) piece(base,x,height/2,dz,.18,height,.095);
    }
    for(let k=3;k<height;k+=variant%3+2) piece(base,x,k,z,.24,.085,depth);
    piece(steel,inset,1.1,z,.1,2.2,1.38);
    for(const dir of [-1,1]) piece(light,inset-side*.06,1.21,z+dir*.59,.06,1.83,.038);
    return (side>0?256:0);
  }
  function record(texture,x,index,z,h,d) {
    ctx.save();
    ctx.translate(x,2048*((index+.5)/10-z/190));
    ctx.rotate(Math.PI/2);
    ctx.scale(1,-1);
    ctx.drawImage(texture.getContext().canvas,-d*1024/190,0,d*2048/190,h*256/24);
    ctx.restore();
  }
  function sidewalk(anchor,piece,side,index,steel,cement){
    for(let i=-9;i<=9;i++) piece(steel,side*7.01,.066,i,1.54,.014,.026);
    for(const z of [-6.5,6.5]){
      piece(steel,side*6.53,.39,z,.14,.72,.14);
      piece(cement,side*6.53,.71,z,.16,.065,.16);
    }
    plans.push({anchor,side,index});
  }
  let ready=false;
  function place(){
    if(ready || !props.container)return;
    for(const {anchor,side,index} of plans){
      wreckPiece(props,'AveTree',anchor,side*7.19,.08,-4.55,0,.92+index%3*.09);
      wreckPiece(props,'AveBench',anchor,side*7.25,.08,4.87,side<0?Math.PI:0);
    }
    ready=true;
  }
  return {atlas,sidewalk,bay,record,place};
}
