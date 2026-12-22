"""Run from repo root against a local public/ server. No profile/API access."""
import sys,os,json,time,statistics,math
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/design/captures/cinematic-v2')/sys.argv[1]
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844})
    page.on('pageerror',lambda e: print(e,flush=True))
    page.on('console',lambda e: print(e.text[:600],flush=True) if e.type=='error' else None)
    page.route('**/study*',lambda r:r.fulfill(content_type='text/html',body='<body style="margin:0"><canvas id="street" style="width:366px;height:557px"></canvas>'))
    if os.getenv('BASE'):
        page.route('**/vendor/babylon-runner.js',lambda r:r.fulfill(path=os.environ['BASE'],content_type='text/javascript'))
    page.goto(os.getenv('HOST','http://localhost:3127')+'/study?graphicsDebug=1')
    page.evaluate("""async()=>{
      const {runnerScene}=await import('/vendor/babylon-runner.js');
      window.game=runnerScene(street);
      window.frame=(id,t=0)=>{
        const [troops,drones]=({D:[0,0],E:[1,1],C:[145,110],B:[87,66],A:[12,0]})[id];
        return game.draw({phase:drones?'battle':'drive',moving:true,distance:14+t,teamX:id==='E'?-.52:0,
          troops,drones,enemyX:id==='E'?.52:0,enemyZ:id==='E'?0:-6,objects:[],supply:[],impacts:[],battleTime:.1,dt:100})
      };
    }""")
    page.wait_for_function("()=>frame('D').models",polling=250,timeout=60000)
    for spec in sys.argv[2:]:
        name,profile,options=spec.split(':',2)
        page.evaluate('([profile,values])=>{game.setQuality(profile);game.configure?.(values)}',[profile,json.loads(options)])
        ident=name[0]
        page.evaluate("i=>frame(i)",ident)
        page.wait_for_timeout(800)
        page.evaluate("i=>{frame(i);frame(i)}",ident)
        page.locator('#street').screenshot(path=out/(name+'.png'),timeout=60000)
        data=page.evaluate("""()=>{let gl=street.getContext('webgl2');return {width:street.width,height:street.height,gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}}""")
        if os.getenv('BENCH'):
            samples=page.evaluate("""async i=>{
              let times=[],gl=street.getContext('webgl2'),p=new Uint8Array(4)
              for(let k=-4;k<20;k++){
                await new Promise(requestAnimationFrame)
                let start=performance.now();frame(i,k*.14);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)
                if(k>=0)times.push(performance.now()-start)
              }return times}""",ident)
            data.update(median=statistics.median(samples),p95=sorted(samples)[18],seconds=sum(samples)/1000,samples=samples)
        data.update(profile=profile,options=json.loads(options),browser=browser.version,viewport=[390,844])
        (out/(name+'.json')).write_text(json.dumps(data,indent=2))
        print(name,data,flush=True)
    browser.close()
