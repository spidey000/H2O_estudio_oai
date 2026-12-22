import { parameters } from './runner-quality.js';
export function diagnostics(canvas,scene,engine,settings,configure){
  if (!/[?&]graphicsDebug=1(?:&|#|$)/.test(location.href)) return;
  const panel=document.createElement('details');
  panel.className='runner-debug';
  panel.innerHTML='<summary>GPU</summary><output></output><div></div><button>Exportar JSON</button><label>Importar JSON<input type="file" accept=".json"></label><small></small>';
  document.body.append(panel);
  const fields=panel.querySelector('div');
  for(const [key,[title,,min,max,step]] of Object.entries(parameters)){
    const label=document.createElement('label');
    label.innerHTML=title+' <span></span><input type="range" min="'+min+'" max="'+max+'" step="'+(step??.01)+'">';
    const slider=label.querySelector('input');
    slider.oninput=()=>configure({[key]:slider.valueAsNumber});
    fields.append(label);
  }
  panel.querySelector('button').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(settings,null,2)],{type:'application/json'}));
    a.download='avenida.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
  panel.querySelector('[type=file]').onchange=async e=>{
    try{configure(JSON.parse(await e.target.files[0].text()));panel.querySelector('small').textContent='Importado';}
    catch {panel.querySelector('small').textContent='JSON inválido';}
  };
  let last=performance.now(),frames=0;
  scene.onDisposeObservable.addOnce(()=>panel.remove());
  return {
    sync(){
      Object.keys(parameters).forEach((key,i)=>{
        fields.children[i].querySelector('span').textContent=settings[key];
        fields.children[i].querySelector('input').value=settings[key];
      });
    },
    tick(profile,limit){
      const now=performance.now();frames++;
      if(now-last<500)return;
      const ms=(now-last)/frames;frames=0;last=now;
      if(!panel.open)return;
      const mb=canvas.width*canvas.height*8/1048576;
      panel.querySelector('output').textContent=[profile,engine.getGlInfo().renderer,canvas.width+'×'+canvas.height,limit,
        (1000/ms).toFixed(1)+' FPS · '+ms.toFixed(1)+' ms',engine._drawCalls?.current+' llamadas · '+Math.round(scene.getActiveIndices()/3)+' triángulos',
        'Color + profundidad ≥ '+mb.toFixed(1)+' MiB'].join(' ');
    }
  };
}
