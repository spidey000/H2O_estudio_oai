import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator.js';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';

export function lighting(scene,sun,lamps,settings){
  let shadows;
  sun.position.set(-11,18,8);
  sun.shadowMinZ=1;
  sun.shadowMaxZ=55;
  sun.shadowFrustumSize=32;
  const bulbs=scene.getMaterialByName('#ffd397');
  const warm=Color3.FromHexString('#ffb86e');
  const white=Color3.FromHexString('#ffe1bd');
  return ()=>{
    const shade=Color3.Lerp(warm,white,(settings.warmth-2700)/2300);
    for(const light of lamps) light.diffuse.copyFrom(shade);
    bulbs.emissiveColor.copyFrom(shade.toLinearSpace()).scaleInPlace(2.5*settings.lamps);
    bulbs.diffuseColor.set(0,0,0);
    const size=Math.min(2**settings.map,scene.getEngine().getCaps().maxTextureSize);
    if(shadows && (!settings.shadows || shadows.getShadowMap().getSize().width!==size)){
      shadows.dispose();shadows=null;
    }
    if(!settings.shadows || shadows)return;
    shadows=new ShadowGenerator(size,sun);
    shadows.bias=.00032;
    shadows.normalBias=.018;
    shadows.setDarkness(.35);
    shadows.usePercentageCloserFiltering=true;
    shadows.filteringQuality=ShadowGenerator.QUALITY_LOW;
    const map=shadows.getShadowMap();
    // The squad pool grows lazily as reinforcements arrive.
    map.renderListPredicate=mesh=>{
      if(!mesh.isEnabled() || !mesh.isVisible || !mesh.getTotalVertices() || mesh.material?.disableDepthWrite)return false;
      for(let node=mesh;node;node=node.parent){
        if(node.name==='Objeto de calle'||node.name==='Iron Man'||node.name==='Dron de patrulla'||node.name==='Cápsula Stark'||node.name==='Formación animada')return true;
      }
      return false;
    };
  };
}
