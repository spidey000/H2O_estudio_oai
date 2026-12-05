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
EMPTY = {'entries': [], 'settings': {}, 'rounds': {}}


def verify(browser, base, captures, width, height, webgl, private_model=None, *, table=6, seed=SEED):
    page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=width < 700, has_touch=width < 700)
    errors, writes = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def isolated_profile(route):
        if route.request.method != 'GET':
            writes.append(route.request.method)
        route.fulfill(json=EMPTY)

    page.route('**/api/progress*', isolated_profile)
    if private_model:
        page.route('**/drone.glb', lambda route: route.fulfill(path=private_model, content_type='model/gltf-binary'))
    game = base + f'/#/matematicas/escudron?tabla={table}'
    page.add_init_script(f"crypto.randomUUID=()=>'{seed}'")
    page.goto(base + '/#/matematicas')
    page.wait_for_load_state('domcontentloaded')
    page.locator('#topbar').get_by_role('button', name='Ajustes', exact=True).click()
    page.get_by_role('switch', name='Modo Administrador').check()
    page.goto(game)
    runner = page.locator('.runner')
    expect(runner).to_have_attribute('data-renderer', '3d' if webgl else '2d', timeout=15000)
    if webgl:
        expect(runner).to_have_attribute('data-engine', 'babylon')
        expect(runner).to_have_attribute('data-models', 'ready', timeout=24000)
    page.get_by_label('Nivel').select_option('1')
    gates = page.evaluate('''async ([id, table]) => {
      const {runnerCourse,RUNNER_VERSION}=await import('/runner-model.js');
      return runnerCourse({id,tables:[table],level:1,version:RUNNER_VERSION});
    }''', [seed, table])
    positions = page.evaluate('''async road => { const {propX,steerCm}=await import('/runner-road.js');
      return road.map(gate => gate.map(object => Math.abs(propX(object))<.1 ? 0 : steerCm(propX(object)))); }''', [gate['road'] for gate in gates])
    troops = page.locator('[data-runner-troops]')
    slider = page.get_by_role('slider', name='Posición del escuadrón')

    def steer(value):
        slider.evaluate('(input, position) => { input.value=position; input.dispatchEvent(new Event("input", {bubbles:true})); }', value)

    def capture(name, *, full_page=False):
        if captures:
            page.locator('#toast').evaluate('(element) => { element.hidden = true; }')
            size = f'{width}x{height}' if height <= 400 else str(width)
            page.screenshot(path=captures / f'{size}-{name}.png', animations='disabled', full_page=full_page)

    def reopen_runner():
        page.goto(base+'/#/matematicas')
        expect(runner).to_have_count(0)
        page.goto(game)
        button = page.get_by_role('button', name='Continuar partida')
        expect(button).to_be_visible()
        return button

    def swipe_on_canvas(dx, dy):
        bounds = page.locator('.runner-stage canvas').bounding_box()
        x = round(bounds['x'] + bounds['width'] / 2)
        y = round(min(height - 18, bounds['y'] + bounds['height'] * .82))
        assert page.evaluate('([x,y]) => document.elementFromPoint(x,y)?.tagName', [x,y]) == 'CANVAS'
        touch = page.context.new_cdp_session(page)
        touch.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x':x, 'y':y}]})
        for step in range(1, 5):
            touch.send('Input.dispatchTouchEvent', {'type': 'touchMove',
                'touchPoints': [{'x':x + dx * step / 4, 'y':y + dy * step / 4}]})
        touch.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        touch.detach()

    def scroll_from_canvas():
        page.evaluate('window.scrollTo({top:0,behavior:"instant"})')
        swipe_on_canvas(0, -120)
        page.wait_for_function('scrollY > 30', timeout=4500)

    if height <= 400:
        scroll_from_canvas()
        capture('inicio-desplazado')
    page.get_by_role('button', name='Iniciar nueva partida').click()
    expect(runner).to_have_attribute('data-phase', 'road')
    expect(troops).to_have_text('12')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    rounds = len(gates) if width == 390 else 1
    for index, gate in enumerate(gates[:rounds]):
        for road_index, (item, x) in enumerate(zip(gate['road'],positions[index])):
            object_name = {'car':'Coche atravesado','pod':'Pod de refuerzos','rubble':'Escombros','trap':'Trampa de Ultrón'}[item['kind']]
            expect(page.locator(f'.runner-road-alert[data-road-index="{road_index}"]')).to_contain_text(object_name,timeout=14000)
            if index == 0 and item['kind'] == 'car' and width == 390:
                steer(x)
                expect(troops).to_have_text(str(12-item['amount']),timeout=10000)
                expect(page.locator('.runner-delta[data-kind=loss]').first).to_have_text('−'+str(item['amount']))
                capture('impacto')
            else:
                steer(x if item['kind']=='pod' else 565 if x<0 else -565)
            if index == 0 and item['kind'] == 'pod' and width == 390:
                expect(page.locator('.runner-delta[data-kind=gain]').first).to_have_text('+'+str(item['amount']),timeout=10000)
            if index == 0 and item['kind'] == 'trap' and width == 390:
                side = 1 if x < 0 else -1
                steer(side * 230)
                bounds = page.locator('.runner-stage canvas').bounding_box()
                start_x = round(bounds['x'] + bounds['width']*.48)
                start_y = round(bounds['y'] + bounds['height']*.55)
                touch = page.context.new_cdp_session(page)

                def finger(kind, dx=0):
                    points = [] if kind == 'touchEnd' else [{'x': start_x + dx, 'y': start_y}]
                    touch.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})

                finger('touchStart')
                finger('touchMove', side * 32)
                page.wait_for_function('side => Number(document.querySelector(".runner-steering input")?.value) * side > 310', arg=side,timeout=3500)
                before = int(slider.input_value())
                assert before % 215 != 0
                expect(runner).to_have_attribute('data-phase', 'approach', timeout=14000)
                finger('touchMove', side * 60)
                page.wait_for_function('([before, side]) => (Number(document.querySelector(".runner-steering input")?.value) - before) * side > 80',
                                       arg=[before, side],timeout=3000)
                finger('touchEnd')
        if index == 0 and webgl and width == 390:
            expect(page.locator('.runner-forecasts span:visible')).to_have_count(4,timeout=14000)
            capture('avenida')
        expect(runner).to_have_attribute('data-phase','gate',timeout=20000)
        left=page.locator('.runner-portals button').first
        right=page.locator('.runner-portals button').last
        if webgl:
            page.wait_for_function('''() => [...document.querySelectorAll('.runner-portals button')]
                .some(button => button.style.getPropertyValue('--gate-x'))''')
        left_box, right_box = left.bounding_box(), right.bounding_box()
        assert min(left_box['width'],left_box['height'],right_box['width'],right_box['height']) >= 44
        gap = right_box['x'] - (left_box['x'] + left_box['width'])
        assert gap >= 4, f'Separación entre portales a {width}×{height}: {gap:.2f} px'
        if seed == THREE_DIGIT_PORTAL_SEED:
            assert page.locator('.runner-portals button').all_inner_texts() == ['100', '90']
        if index==0:
            coords=left.bounding_box()
            page.wait_for_timeout(350)
            assert abs(left.bounding_box()['x'] - coords['x']) <= 1
            capture('portales')
            if width==390:
                gate_labels=page.locator('.runner-portals button').all_inner_texts()
                reopen_runner().click()
                expect(runner).to_have_attribute('data-phase','gate',timeout=15000)
                assert page.locator('.runner-portals button').all_inner_texts()==gate_labels
        answer=(next(value for value in gate['answers'] if value!=gate['product']) if index==0 and width==390 else gate['product'])
        if index == 0 and width in (320, 390):
            expect(page.locator('.runner-stage canvas')).to_have_css('touch-action', 'pan-y pinch-zoom')
            swipe_on_canvas(34, -95)
            expect(left).to_be_enabled()
            expect(right).to_be_enabled()
            expect(runner).to_have_attribute('data-phase', 'gate')
            capture('portal-tras-deslizar')
            if height <= 400:
                page.get_by_role('button',name=str(answer),exact=True).tap()
            else:
                swipe_on_canvas(-65 if gate['answers'][0] == answer else 65, 0)
        else:
            page.get_by_role('button',name=str(answer),exact=True).click()
        if index == 0 and width == 390:
            expect(left).to_be_disabled()
            reopen_runner().click()
            expect(page.get_by_role('progressbar')).to_have_attribute('value', '1')
        expect(runner).to_have_attribute('data-phase','feedback',timeout=14000)
        if answer==gate['product']:
            expect(page.locator('.runner-message h2')).to_have_text('¡Pods desbloqueados!')
            if width==390 and index==1: capture('refuerzos')
        else:
            expect(page.locator('.runner-message h2')).to_have_text('El portal no se abrió')
        if gate['drones']:
            expect(runner).to_have_attribute('data-phase','rally',timeout=12000)
            if 'Desvío de rescate' in page.locator('.runner-message h2').inner_text():
                expect(runner).to_have_attribute('data-phase','detour',timeout=12000)
                detour=page.evaluate('''async object => (await import('/runner-road.js')).steerCm((await import('/runner-road.js')).propX(object))''',gate['detour'][0])
                steer(detour)
                expect(page.locator('.runner-road-alert')).to_contain_text('Trampa de Ultrón',timeout=14000)
                steer(565 if detour<0 else -565)
            expect(runner).to_have_attribute('data-phase','battle',timeout=16000)
            expect(page.locator('.runner-delta[data-kind=loss]').first).to_be_visible(timeout=12000)
            page.wait_for_function('''total => {
                const allies = document.querySelector('[data-runner-troops]').textContent;
                const enemies = document.querySelector('[data-runner-drones]').textContent;
                const count = document.querySelector('[data-battle-count]')?.textContent;
                return Number(enemies) < total && count === `${allies} soldados · ${enemies} drones`;
            }''', arg=gate['drones'], timeout=4000)
            if index == 1 and width == 390:
                resume = reopen_runner()
                if webgl:
                    expect(runner).to_have_attribute('data-models', 'ready', timeout=24000)
                counters, losses = resume.evaluate('''button => new Promise(resolve => {
                    button.click();
                    requestAnimationFrame(() => requestAnimationFrame(() => resolve([
                        document.querySelector('[data-battle-count]')?.textContent,
                        document.querySelectorAll('.runner-delta[data-kind="loss"]').length
                    ])));
                })''')
                assert counters and 'drones' in counters, counters
                assert losses == 0, f'Se repitieron efectos de bajas al retomar: {losses}'
                page.wait_for_function('''() => {
                    const effects = [...document.querySelectorAll('.runner-delta[data-kind="loss"]')];
                    if (effects.length < 2) return false;
                    const [allies, enemies] = effects.slice(-2).map(effect => effect.getBoundingClientRect());
                    return allies.right < enemies.left || enemies.right < allies.left;
                }''', timeout=6000)
                capture('combate')
            if index==len(gates)-1: capture('nucleo-activo')
        expect(runner).to_have_attribute('data-phase','complete' if index==len(gates)-1 else 'road',timeout=15000)
    if rounds>1:
        results = page.locator('.runner-results')
        expect(results).to_contain_text(f'{rounds-1}/{rounds}')
        score = results.inner_text()
        capture('mision-cumplida', full_page=True)
        scroll_from_canvas()
        capture('resultado-desplazado')
        page.get_by_role('button', name='Jugar otra partida').click()
        page.get_by_role('button', name='Ver último resultado').click()
        expect(results).to_have_text(score, use_inner_text=True)
    assert not errors, errors
    assert not writes, writes
    print(f'{width}×{height} {"Babylon.js" if webgl else "2D"}: {rounds} cruces verificados, Administrador sin escrituras.', flush=True)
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
        elapsed:0, events:[], version:RUNNER_VERSION, position:0, travel:0};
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
    cli.add_argument('--private-model',type=Path)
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
            verify(browser,args.base.rstrip('/'),args.captures,width,height,True,args.private_model)
        verify(browser,args.base.rstrip('/'),args.captures,320,400,True,args.private_model,table=10,seed=THREE_DIGIT_PORTAL_SEED)
        verify_portal_clock(browser,args.base.rstrip('/'))
        browser.close()
        if not args.mobile_only:
            browser=pw.chromium.launch(executable_path=chromium,args=browser_args+['--disable-webgl'])
            verify(browser,args.base.rstrip('/'),args.captures,360,700,False)
            browser.close()


if __name__ == '__main__':
    main()
