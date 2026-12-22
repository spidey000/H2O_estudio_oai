import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';

// World-space mapping keeps puddles fixed while the street meshes recycle and split.
export class RainFilm extends MaterialPluginBase {
  constructor(material, noise, atlas) {
    super(material,'RainFilm',180,{},true,true);
    this.noise=noise;
    this.atlas=atlas;
    this.city=material.getScene();
    material.indexOfRefraction=1.33;
    this.offset=0;
  }
  getUniforms() {
    return {ubo:[{name:'streetOffset',size:1,type:'float'},{name:'weatherMix',size:4,type:'vec4'},{name:'filmSize',size:4,type:'vec4'}],
      fragment:'uniform float streetOffset; uniform vec4 weatherMix; uniform vec4 filmSize;'};
  }
  getSamplers(list) { list.push('rainMap','townMap'); }
  bindForSubMesh(buffer) {
    buffer.updateFloat('streetOffset',this.offset);
    const {art,roadMirror}=this.city;
    const engine=this.city.getEngine();
    buffer.updateFloat4('weatherMix',art.wet,art.rough,art.reflection,roadMirror?1:0);
    buffer.updateFloat4('filmSize',engine.getRenderWidth(),engine.getRenderHeight(),art.ripples,art.movingTime??0);
    buffer.setTexture('townMap',roadMirror??this.atlas);
    buffer.setTexture('rainMap',this.noise);
  }
  getCustomCode(stage) {
    if (stage!=='fragment') return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
        uniform sampler2D rainMap; uniform sampler2D townMap;
        float film;
      `,
      CUSTOM_FRAGMENT_BEFORE_LIGHTS: `
        vec2 street=vec2(vPositionW.x,vPositionW.z-streetOffset);
        vec3 weather=texture2D(rainMap,street*vec2(.071,.044)).rgb;
        float runoff=texture2D(rainMap,street.yx*vec2(.013,.133)).r;
        float curb=smoothstep(4.25,6.1,abs(street.x));
        film=clamp(smoothstep(.22,.83,weather.r*.68+runoff*.32+curb*.24)*weatherMix.x,0.,1.);
        normalW=normalize(mix(normalW,vec3(0.,1.,0.),.67*film*film));
        surfaceAlbedo*=mix(1.0,.45,film);
      `,
      CUSTOM_FRAGMENT_UPDATE_METALLICROUGHNESS: `
        metallicRoughness=vec2(0.,clamp(mix(clamp(metallicRoughness.g,.65,.90),.075,film)*weatherMix.y,.045,1.));
      `,
      CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `
        vec3 ray=reflect(-viewDirectionW,vec3(0.,1.,0.));
        float side=sign(ray.x);
        float path=clamp((8.35-side*street.x)/max(.001,abs(ray.x)),0.,110.);
        vec3 hit=vec3(street.x,0.,street.y)+path*ray;
        float scatter=(weather.g-.5)*(.85-.52*film)+(weather.b-.5)*.24;
        if(filmSize.z>.5) scatter+=.07*sin(55.*length(fract(street*.6)-.5)-filmSize.w*5.);
        vec2 uv=vec2(.5+side*.5*(1.-clamp(hit.y/24.+scatter*.18,0.,1.)),.95+hit.z/190.+scatter*.007);
        if(weatherMix.w>.5) uv=gl_FragCoord.xy/filmSize.xy+scatter*vec2(.025,.11);
        vec3 windows=texture2D(townMap,uv).rgb;
        float fresnel=.022+.978*pow(1.-clamp(viewDirectionW.y,0.,1.),5.);
        float d=abs(street.x)+.45*scatter;
        float along=mod(street.y-2.4+4.75,9.5)-4.75;
        float band=exp(-3.2*abs(d-5.24)-.21*along*along);
        float glints=smoothstep(.12,.87,weather.g+.32*(weather.b-.5));
        float nearRoad=1.-smoothstep(26.,90.,abs(vPositionW.z));
        float visibility=weatherMix.w>.5?1.:1.-smoothstep(15.,24.,hit.y);
        vec3 image=windows*visibility*(.43+fresnel*.68)*(.48+.65*glints);
        finalColor.rgb+=nearRoad*weatherMix.z*(.08+1.35*film)*
          (image+vec3(1.,.51,.155)*band*(.08+2.62*glints)+vec3(.058,.096,.124)*film);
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
        sensor=smoothstep(.12,.36,surfaceAlbedo.r-surfaceAlbedo.b);
        surfaceAlbedo=mix(surfaceAlbedo,vec3(.11,.15,.19),.20);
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
