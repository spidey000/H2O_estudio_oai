"""Smoke test the live runner without touching the actual profile.

Usage: python scripts/check-runner-browser.py https://h2oestudiooai.vercel.app /tmp/runner-captures
Requires Chromium and the Python Playwright package.
CHROMIUM_PROXY_SPKI can pin the trust anchor of a managed test proxy.
"""

import argparse
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


SEED = '12345678-1234-1234-1234-123456789012'
THREE_DIGIT_PORTAL_SEED = '12345678-1234-1234-1234-000000000009'
TYPE_SEED = '12345678-1234-1234-1234-000000000002'
FACTOR_SEED = '12345678-1234-1234-1234-000000000010'
EMPTY = {'entries': [], 'settings': {}, 'rounds': {}}


def verify(browser, base, captures, width, height, webgl, *, table=6, seed=SEED, level=1, full=False):
    page=browser.new_page(viewport={'width':width,'height':height},is_mobile=width<700,has_touch=width<700)
    errors,writes=[],[]
    page.on('pageerror',lambda error: errors.append(str(error)))

    def isolated_profile(route):
        if route.request.method!='GET':
            writes.append(route.request.method)
        route.fulfill(json=EMPTY)

    page.route('**/api/progress*',isolated_profile)
    game=base+f'/#/matematicas/escudron?tabla={table}'
    page.add_init_script(f"crypto.randomUUID=()=>'{seed}'")
    page.goto(base+'/#/matematicas')
    page.locator('#topbar').get_by_role('button',name='Ajustes',exact=True).click()
    page.get_by_role('switch',name='Modo Administrador').check()
    page.goto(game)
    runner=page.locator('.runner')
    expect(runner).to_have_attribute('data-renderer','3d' if webgl else '2d',timeout=15000)
    if webgl:
        expect(runner).to_have_attribute('data-engine','babylon')
        expect(runner).to_have_attribute('data-models','ready',timeout=24000)
    page.get_by_label('Nivel').select_option(str(level))
    expect(page.get_by_text('Carrera continua',exact=False)).to_be_visible()
    gates=page.evaluate('''async ([id, table, level]) => {
      const {runnerCourse,runnerGate,RUNNER_VERSION}=await import('/runner-model.js');
      const {portalLabels}=await import('/runner-track.js');
      const {propX,steerCm}=await import('/runner-road.js');
      const course=runnerCourse({id,tables:[table],level,version:RUNNER_VERSION});
      let resultWins=0;
      return course.map((entry,index) => {
        const gate=runnerGate(course,{index,resultWins});
        if (gate.type==='result_gate') resultWins++;
        return {...gate, labels:portalLabels(gate).map(String), centers:gate.road.map(item=>steerCm(propX(item))),
          rescue:gate.detour ? steerCm(propX(gate.detour[0])) : null};
      });
    }''',[seed,table,level])
    troops=page.locator('[data-runner-troops]')
    slider=page.get_by_role('slider',name='Posición del escuadrón')
    answers=page.locator('.runner-portals button')
    progress=page.get_by_role('progressbar')

    def steer(value):
        slider.evaluate('(input, position) => { input.value=position; input.dispatchEvent(new Event("input", {bubbles:true})); }',value)

    def touch_portal(index):
        button=answers.nth(index)
        if width>=700:
            button.evaluate('button=>button.click()')
            return
        box=button.bounding_box()
        page.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)

    def capture(name, *, full_page=False):
        page.locator('#toast').evaluate('(element) => { element.hidden = true; }')
        size=f'{width}x{height}' if height<=400 else str(width)
        page.screenshot(path=captures/f'{size}-{name}.png',animations='disabled',full_page=full_page)

    def reopen_runner():
        page.goto(base+'/#/matematicas')
        expect(runner).to_have_count(0)
        page.goto(game)
        page.get_by_role('button',name='Continuar partida').click()

    def swipe_on_canvas(dx,dy):
        bounds=page.locator('.runner-stage canvas').bounding_box()
        x=round(bounds['x']+bounds['width']/2)
        y=round(min(height-21,bounds['y']+bounds['height']*.78))
        assert page.evaluate('([x,y])=>document.elementFromPoint(x,y)?.tagName',[x,y])=='CANVAS'
        touch=page.context.new_cdp_session(page)
        touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        for step in range(1,5):
            touch.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*step/4,'y':y+dy*step/4}]})
        touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        touch.detach()

    if height<=400:
        swipe_on_canvas(0,-120)
        page.wait_for_function('scrollY > 30',timeout=4500)
    page.get_by_role('button',name='Iniciar nueva partida').click()
    expect(runner).to_have_attribute('data-phase','road')
    expect(troops).to_have_text('12')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if full:
        page.wait_for_function("performance.getEntriesByType('resource').some(entry=>entry.name.endsWith('/reactor-model.webp'))",timeout=5500)
    rounds=len(gates) if full else 1
    for index,gate in enumerate(gates[:rounds]):
        for road_index,(item,x) in enumerate(zip(gate['road'],gate['centers'])):
            names={'car':'Vehículo siniestrado','pod':'Pod de refuerzos','rubble':'Escombros','trap':'Trampa de Ultrón'}
            expect(page.locator(f'.runner-road-alert[data-road-index="{road_index}"]')).to_contain_text(names[item['kind']],timeout=17000)
            if full and index==0 and road_index==0:
                steer(x)
                expect(troops).to_have_text(str(12-item['amount']),timeout=12000)
                expect(page.locator('.runner-delta[data-kind=loss]').first).to_have_text('−'+str(item['amount']))
                capture('coches-reactor')
            else:
                steer(x if item['kind']=='pod' else 565 if x<0 else -565)
            if full and index==0 and item['kind']=='pod':
                expect(page.locator('.runner-delta[data-kind=gain]').first).to_have_text('+'+str(item['amount']),timeout=13000)
        expect(runner).to_have_attribute('data-phase','gate',timeout=22000)
        expect(runner).to_have_attribute('data-moving-gate','')
        expect(slider).to_be_visible()
        assert answers.all_inner_texts()==gate['labels']
        if index==0:
            first_y=answers.first.bounding_box()['y']
            first_clock=page.locator('.runner-clock').inner_text()
            expect(page.locator('.runner-clock')).not_to_have_text(first_clock,timeout=6500)
            assert runner.get_attribute('data-phase')=='gate'
            left,right=answers.first.bounding_box(),answers.last.bounding_box()
            assert min(left['width'],left['height'],right['width'],right['height'])>=44
            assert right['x']-(left['x']+left['width'])>=4,(width,height,left,right)
            if webgl and level==3:
                page.wait_for_function('''before => Math.abs(document.querySelector('[data-answer="0"]').getBoundingClientRect().y-before)>1''',arg=first_y,timeout=5000)
            if full:
                steer(0)
                swipe_on_canvas(38,0)
                assert int(slider.input_value())>80
                capture('pods-en-marcha')
                clock=int(page.locator('.runner-clock').inner_text().split()[0])
                reopen_runner()
                expect(runner).to_have_attribute('data-phase','gate')
                assert int(page.locator('.runner-clock').inner_text().split()[0])<=clock
            else:
                capture({'missing_factor':'factor','numerical_superiority':'comparacion'}.get(gate['type'],'portales'))
        if gate['shieldLayers']:
            expect(page.locator('.runner-challenge-label')).to_contain_text('Escudo')
            capture('escudo-ultron')
        touch_portal(gate['answers'].index(gate['correct']))
        expect(progress).to_have_attribute('value',str(index))
        expect(runner).to_have_attribute('data-phase','feedback',timeout=26000)
        expect(progress).to_have_attribute('value',str(index+1))
        expect(page.locator('.runner-message h2')).to_have_text('Capa desactivada' if gate['shieldLayers'] else '¡Pods desbloqueados!')
        if gate['drones'] and full:
            expect(runner).to_have_attribute('data-phase','rally',timeout=14000)
            if page.locator('.runner-message h2').inner_text()=='Desvío de rescate':
                expect(runner).to_have_attribute('data-phase','detour',timeout=14000)
                steer(gate['rescue'])
                expect(page.locator('.runner-road-alert')).to_contain_text('Trampa de Ultrón',timeout=17000)
                steer(565 if gate['rescue']<0 else -565)
            expect(runner).to_have_attribute('data-phase','battle',timeout=16000)
            expect(page.locator('[data-battle-count]')).to_contain_text('drones')
            expect(page.locator('.runner-delta[data-kind=loss]').first).to_be_visible(timeout=12000)
            if index!=len(gates)-1:
                capture('combate')
                reopen_runner()
                expect(runner).to_have_attribute('data-phase','battle',timeout=10000)
            else:
                capture('nucleo-activo')
        if full:
            expect(runner).to_have_attribute('data-phase','complete' if index==len(gates)-1 else 'road',timeout=19000)
    if full:
        results=page.locator('.runner-results')
        expect(results).to_contain_text(f'{rounds}/{rounds}')
        score=results.inner_text()
        capture('mision-cumplida',full_page=True)
        page.get_by_role('button',name='Jugar otra partida').click()
        page.get_by_role('button',name='Ver último resultado').click()
        expect(results).to_have_text(score,use_inner_text=True)
    assert not errors,errors
    assert not writes,writes
    print(f'{width}×{height} nivel {level}: {rounds} cruces continuos, Administrador sin escrituras.',flush=True)
    page.close()


def verify_portal_clock(browser, base):
    page = browser.new_page()
    page.route('**/api/progress*', lambda route: route.abort())
    page.goto(base + '/runner-road.js')
    outcomes = page.evaluate('''async () => {
      document.body.innerHTML = '<main id="arena"></main>';
      const {runnerCourse, runnerEvent, restoreRunner, RUNNER_VERSION} = await import('/runner-model.js');
      const {mountRunner} = await import('/runner-view.js');
      const {APPROACH, SPEED} = await import('/runner-track.js');
      let run = {id:'12345678-1234-1234-1234-123456789012', tables:[6], level:1, limit:7,
        elapsed:0, events:[], version:4, position:0, travel:0};
      const course = runnerCourse(run);
      let state = restoreRunner(run, course);
      while (state.phase === 'road') ({run,state}=runnerEvent(run,course,state,{type:'drive',value:0}));
      run = {...run, elapsed:6900, travel:Math.ceil(APPROACH/SPEED)};

      // Let a tap fall between two frames, on either side of the same deadline.
      let now = 100, draw, view;
      Object.defineProperty(performance, 'now', {value:() => now});
      window.requestAnimationFrame = callback => { draw = callback; return 1; };
      window.cancelAnimationFrame = () => { draw = null; };
      const frame = delay => { now += delay; draw(now); };
      const play = (delay, pausedFor = 0) => {
        view?.destroy();
        let saved, paused = false;
        view = mountRunner(document.querySelector('#arena'), {
          tables:[6], maxLevel:1, saved:run, save:value => {saved=value;}, paused:() => paused
        });
        document.querySelector('[data-runner="resume"]').click();
        frame(0);
        if (pausedFor) {
          now += 10;
          paused = true;
          view.pause();
          frame(pausedFor);
          paused = false;
          frame(0);
        }
        now += delay;
        const index = course[0].answers.indexOf(course[0].product);
        document.querySelector(`[data-answer="${index}"]`).click();
        for (let step=0; step<7; step++) frame(120);
        return saved.events.find(event => event.type === 'answer');
      };
      return {late:play(130), early:play(99.8), paused:play(35,5000)};
    }''')
    assert outcomes == {
        'late': {'type': 'answer', 'value': None, 'ms': 7000},
        'early': {'type': 'answer', 'value': 30, 'ms': 6999},
        'paused': {'type': 'answer', 'value': 30, 'ms': 6945},
    }, outcomes
    print('Reloj del portal verificado entre fotogramas y con una pausa de 5 segundos.', flush=True)
    page.close()


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('base')
    cli.add_argument('captures',type=Path)
    cli.add_argument('--mobile-only',action='store_true')
    args=cli.parse_args()
    args.captures.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        chromium=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium')
        browser_args=['--no-sandbox']
        if os.environ.get('CHROMIUM_PROXY_SPKI'):
            browser_args.append('--ignore-certificate-errors-spki-list='+os.environ['CHROMIUM_PROXY_SPKI'])
        browser=pw.chromium.launch(executable_path=chromium,args=browser_args+['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for width,height in [(390,844)] if args.mobile_only else [(390,844),(320,620),(1280,920)]:
            verify(browser,args.base.rstrip('/'),args.captures,width,height,True,seed=TYPE_SEED,full=width==390)
        verify(browser,args.base.rstrip('/'),args.captures,320,400,True,table=10,seed=THREE_DIGIT_PORTAL_SEED)
        verify(browser,args.base.rstrip('/'),args.captures,390,844,True,seed=FACTOR_SEED,level=2)
        verify(browser,args.base.rstrip('/'),args.captures,390,844,True,seed=TYPE_SEED,level=3)
        verify_portal_clock(browser,args.base.rstrip('/'))
        browser.close()
        if not args.mobile_only:
            browser=pw.chromium.launch(executable_path=chromium,args=browser_args+['--disable-webgl'])
            verify(browser,args.base.rstrip('/'),args.captures,360,700,False)
            browser.close()


if __name__ == '__main__':
    main()
