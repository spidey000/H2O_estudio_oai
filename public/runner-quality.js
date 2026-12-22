export const profiles={
  low:{pixels:1,minimum:.70,frame:1000/30,detail:1,dense:24,bloom:0},
  medium:{pixels:1.45,minimum:.76,frame:1000/30,detail:3,dense:48,bloom:.46},
  high:{pixels:2,minimum:.85,frame:1000/60,detail:7,dense:64,bloom:.57},
  ultra:{pixels:3,minimum:1,frame:1000/60,detail:8,dense:48,bloom:.62,fixed:true}
};
export const parameters={
  exposure:['Exposición',1.08,0,2], contrast:['Contraste',1.08,0,2], bloom:['Halo',.46,0,2],
  fog:['Niebla',1,0,2],ambient:['Ambiente',1,0,2],moon:['Luna',1.14,0,3],
  warmth:['Farolas K',3100,2700,5000,50], lamps:['Focos',1,0,2], environment:['Entorno',.84,0,2],
  reflection:['Reflejo',1,0,2],wet:['Agua',1,0,2],rough:['Rugosidad',1,0,2],
  planar:['Plano',0,0,1,1],mirrorSize:['Resolución espejo',512,128,1024,128],rate:['Intervalo espejo',1,1,6,1],
  shadows:['Sombras',0,0,1,1],map:['Mapa log₂',11,10,12,1],ao:['SSAO',0,0,1,1],
  aces:['ACES',1,0,1,1],grade:['Color',1,0,1,1],sharp:['Nitidez',0,0,1],vignette:['Viñeta',1,0,1,1],
  mist:['Vapor',0,0,1,1],ripples:['Ondas',0,0,1,1],dust:['Partículas',0,0,1,1],
  tilt:['Ángulo relativo',-3,-15,40],zoom:['Zoom relativo',1,.7,3],fov:['FOV relativo',1,.65,1.3],
  size:['Escala unidades',1.28,1,1.4],dpr:['DPR',1,.7,3,.1]
};
export function defaults(profile) {
  const values=Object.fromEntries(Object.entries(parameters).map(([k,v])=>[k,v[1]]));
  const full=Number(!!profile.fixed);
  return {...values,bloom:profile.bloom,dpr:profile.fixed ? 3 : Math.min(devicePixelRatio,profile.pixels),
    planar:full,shadows:full,mist:full,ripples:full,dust:full,sharp:full*.07};
}
export function update(values,input) {
  for (const [k,[,,min,max,step]] of Object.entries(parameters)) {
    if(Number.isFinite(input?.[k])) values[k]=Math.max(min,Math.min(max,step===1 ? Math.round(input[k]) : input[k]));
  }
}
