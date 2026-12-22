"""Test the diagnostics panel without loading application state."""
import json,os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text[:250]) if m.type=='error' else None)
    page.route('**/study*',lambda r:r.fulfill(content_type='text/html',body='<canvas id="street" style="width:160px;height:280px"></canvas>'))
    page.goto(os.getenv('HOST','http://localhost:3127')+'/study?graphicsDebug=1')
    page.evaluate("""async()=>{
      const {runnerScene}=await import('/vendor/babylon-runner.js');
      window.game=runnerScene(street);
      game.setQuality('ultra');
      window.frame=()=>game.draw({phase:'drive',moving:true,distance:11,teamX:0,troops:12,drones:0,objects:[],supply:[],impacts:[],dt:16});
    }""")
    page.wait_for_function('()=>frame().models',polling=250,timeout=60000)
    panel=page.locator('.runner-debug')
    panel.locator('summary').click()
    for power in [10,11,12]:
        body=json.dumps(dict(exposure=1.2,dpr=1.5,map=power,rate=2,ao=int(power==11)))
        panel.locator('[type=file]').set_input_files({'name':'test.json','mimeType':'application/json','buffer':body.encode()})
        page.wait_for_function('(n)=>Array.from(document.querySelectorAll(".runner-debug label")).find(l=>l.textContent.startsWith("Mapa")).querySelector("input").valueAsNumber===n',arg=power)
        page.evaluate('()=>{frame();frame()}')
        assert page.evaluate('street.width')==240
    with page.expect_download() as download:
        panel.locator('button').click()
    config=json.loads(download.value.path().read_text())
    assert config['map']==12 and config['dpr']==1.5 and config['exposure']==1.2
    print(panel.locator('output').inner_text())
    page.evaluate("()=>{game.setQuality('low');frame();game.dispose()}")
    expect(panel).to_have_count(0)
    assert not errors,errors
    browser.close()
