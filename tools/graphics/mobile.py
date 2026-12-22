"""Reproduce the two in-app scenes with an intercepted synthetic family profile."""
import json,sys,os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
dest=Path("docs/design/captures/cinematic-v2")/sys.argv[1]
dest.mkdir(parents=True,exist_ok=True)
battle=json.loads(Path('tools/graphics/battle.json').read_text())
clock=runpy.run_path('scripts/check-runner-family-browser.py')['CLOCK']
flags=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']
if os.environ.get('CHROMIUM_PROXY_SPKI'):
    flags.append('--ignore-certificate-errors-spki-list='+os.environ['CHROMIUM_PROXY_SPKI'])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium', args=flags)
    for spec in sys.argv[2:]:
        kind,w,quality,ratio=spec.split('-')
        w=int(w)
        h={320:693,390:844,430:932}[w]
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=float(ratio),is_mobile=True,has_touch=True,service_workers='block')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda e: errors.append(e.text[:400]) if e.type=='error' else None)
        page.add_init_script(clock)
        page.add_init_script("crypto.randomUUID=()=>'12345678-1234-1234-1234-000000000022'")
        page.route('**/api/**',lambda r:r.fulfill(json={'saved':True,'entries':[],'settings':{},'rounds':{'mixed:runner':battle} if kind=='B' else {},'runnerRecords':[]}))
        page.goto(os.getenv('HOST','http://localhost:3127')+'/#/matematicas/escudron?tabla=6&quality='+quality)
        runner=page.locator('.runner')
        expect(runner).to_have_attribute('data-renderer','3d',timeout=40000)
        page.wait_for_function("() => {runnerStep();return document.querySelector('.runner').dataset.models==='ready'}",polling=250,timeout=90000)
        expect(page.get_by_label('Calidad 3D')).to_have_value(quality)
        if kind=='B':
            page.get_by_role('button',name='Continuar partida').click()
            page.evaluate("()=>{for(let i=0;i<20 && document.querySelector('.runner').dataset.phase==='rally';i++) runnerStep();runnerStep()}")
            expect(page.locator('[data-runner-troops]')).to_have_text('87')
            expect(page.locator('[data-runner-drones]')).to_have_text('66')
            expect(page.locator('[data-runner-score]')).to_have_text('865')
        else:
            page.get_by_role('button',name='Iniciar nueva partida').click()
            page.evaluate('runnerStep(23)')
        page.evaluate('window.scrollTo(0,0)')
        page.wait_for_timeout(1200)
        page.evaluate('runnerStep()')
        meta=page.locator('.runner-stage canvas').evaluate("""c=>({viewport:[innerWidth,innerHeight],buffer:[c.width,c.height],limit:c.dataset.limit,scroll:document.documentElement.scrollWidth,bottom:document.querySelector('.runner-steering').getBoundingClientRect().bottom})""")
        page.screenshot(path=dest/(spec+'.png'),timeout=120000)
        print(spec,meta,errors,flush=True)
        (dest/(spec+'.json')).write_text(json.dumps(meta))
        assert not errors and meta["scroll"]<=w and meta["bottom"]<=h
        page.close()
    browser.close()
