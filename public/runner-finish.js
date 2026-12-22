import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';

// World-space mapping keeps puddles fixed while the street meshes recycle and split.
export class RainFilm extends MaterialPluginBase {
  constructor(material, noise) {
    super(material,'RainFilm',180,{},true,true);
    this.noise=noise;
    this.offset=0;
  }
  getUniforms() {
    return {ubo:[{name:'streetOffset',size:1,type:'float'}],fragment:'uniform float streetOffset;'};
  }
  getSamplers(list) { list.push('rainMap'); }
  bindForSubMesh(buffer) {
    buffer.updateFloat('streetOffset',this.offset);
    buffer.setTexture('rainMap',this.noise);
  }
  getCustomCode(stage) {
    if (stage!=='fragment') return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
        uniform sampler2D rainMap;
        float film;
      `,
      CUSTOM_FRAGMENT_BEFORE_LIGHTS: `
        vec2 street=vec2(vPositionW.x,vPositionW.z-streetOffset);
        vec3 weather=texture2D(rainMap,street*vec2(.071,.044)).rgb;
        float runoff=texture2D(rainMap,street.yx*vec2(.013,.133)).r;
        film=smoothstep(.22,.74,weather.r*.72+runoff*.28);
        surfaceAlbedo*=mix(1.0,.45,film);
      `,
      CUSTOM_FRAGMENT_UPDATE_METALLICROUGHNESS: `
        metallicRoughness=vec2(0.,mix(clamp(metallicRoughness.g,.56,.85),.15,film));
      `,
      CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `
        // Project the rows of streetlights onto the rough water film.
        float d=abs(street.x)+.48*(weather.g-.5);
        float along=mod(street.y-2.4+9.5,19.)-9.5;
        float band=exp(-1.6*abs(d-5.46)-.078*along*along);
        float glints=smoothstep(.17,.95,weather.g);
        float nearRoad=1.-smoothstep(26.,90.,abs(vPositionW.z));
        finalColor.rgb+=nearRoad*(.22+.78*film)*(.21+.94*glints)*
          (vec3(1.,.51,.155)*band+vec3(.05,.17,.22)*film);
      `
    };
  }
}

export function rainTexture(scene) {
  const noise=new Texture('/assets/runner/surfaces/rain.webp',scene);
  noise.gammaSpace=false;
  return noise;
}

// Object-space brushing follows the original skinned surfaces through each pose.
export class BrushedPlate extends MaterialPluginBase {
  constructor(material, drone) {
    super(material,drone ? 'DroneFinish' : 'SuitFinish',190,{},true,true);
    this.drone=drone;
  }
  getCustomCode(stage) {
    if (stage==='vertex') return {
      CUSTOM_VERTEX_DEFINITIONS:'varying vec2 plateUV;',
      CUSTOM_VERTEX_MAIN_BEGIN:'plateUV=vec2(position.x+.31*position.z,position.y);'
    };
    return {
      CUSTOM_FRAGMENT_DEFINITIONS:'varying vec2 plateUV; float sensor;',
      CUSTOM_FRAGMENT_BEFORE_LIGHTS:this.drone ? `
        sensor=smoothstep(.15,.43,surfaceAlbedo.r-surfaceAlbedo.b);
        surfaceAlbedo=mix(surfaceAlbedo,vec3(.16,.008,.003),sensor);
      ` : 'sensor=0.;',
      CUSTOM_FRAGMENT_UPDATE_METALLICROUGHNESS:`
        float brush=plateUV.y*870.+plateUV.x*13.;
        float detail=1.-smoothstep(.15,1.,fwidth(brush));
        metallicRoughness.g+=detail*(.016*sin(brush)+.052*smoothstep(.965,1.,sin(brush*.31)));
      `,
      CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR:`
        float edge=1.-clamp(dot(normalW,viewDirectionW),0.,1.);
        finalColor.rgb+=edge*edge*edge*vec3(.085,.18,.24)+sensor*vec3(.96,.042,.012);
      `
    };
  }
}
