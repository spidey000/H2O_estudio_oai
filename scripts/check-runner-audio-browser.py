"""Verify audio, adaptive camera and preferences in an isolated mobile game.

Usage: python scripts/check-runner-audio-browser.py BASE_URL CAPTURE_DIRECTORY
"""

import argparse
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

SEED = '12345678-1234-1234-1234-000000000002'
EMPTY = {'entries': [], 'settings': {}, 'rounds': {}}


def open_review(browser, base, width, height):
    page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True)
    errors, writes = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def isolated_profile(route):
        if route.request.method != 'GET':
            writes.append(route.request.method)
        route.fulfill(json=EMPTY)

    page.route('**/api/progress*', isolated_profile)
    page.add_init_script(f"crypto.randomUUID=()=>'{SEED}'")
    page.add_init_script('''
      window.played = [];
      window.stopped = [];
      const start = AudioBufferSourceNode.prototype.start;
      const stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
        const result = start.call(this,when,offset,duration);
        this.cue = { radio:this.buffer.duration>window.effectsDuration, offset };
        played.push(this.cue);
        return result;
      };
      AudioBufferSourceNode.prototype.stop = function (...args) {
        const result = stop.apply(this,args);
        if (this.cue) stopped.push(this.cue);
        return result;
      };
    ''')
    page.goto(base + '/#/matematicas')
    page.locator('#topbar').get_by_role('button', name='Ajustes', exact=True).click()
    page.get_by_role('switch', name='Modo Administrador').check()
    page.goto(base + '/#/matematicas/escudron?tabla=6')
    runner = page.locator('.runner')
    if os.getenv('RUNNER_AUDIO_2D'):
        expect(runner).to_have_attribute('data-renderer', '2d')
    else:
        expect(runner).to_have_attribute('data-models', 'ready', timeout=24000)
    return page, runner, errors, writes


def verify(browser, base, captures):
    page, runner, errors, writes = open_review(browser, base, 390, 844)
    slider = page.get_by_role('slider', name='Posición del escuadrón')
    answers = page.locator('.runner-portals button')
    gates, effects, voices = page.evaluate('''async id => {
      const {runnerCourse,runnerGate,runnerRoad,RUNNER_VERSION,RUNNER_LAYOUT}=await import('/runner-model.js');
      const {propX,steerCm}=await import('/runner-road.js');
      const {effectClips,radioClips}=await import('/runner-audio-clips.js');
      const course=runnerCourse({id,tables:[6],level:1,version:RUNNER_VERSION,layout:RUNNER_LAYOUT});
      const gates=course.slice(0,2).map((entry,index)=>{
        const state={index,phase:'road',branch:entry.routes ? 0 : undefined};
        const gate=runnerGate(course,state);
        return {road:runnerRoad(gate,state).map(item=>({...item,x:steerCm(propX(item))})),
          position:gate.answers.indexOf(gate.correct), product:gate.product, type:gate.type};
      });
      window.effectsDuration=Math.ceil(Math.max(...Object.values(effectClips).map(([start,len])=>start+len))+.2);
      return [gates,effectClips,radioClips];
    }''', SEED)

    def steer(value):
        slider.evaluate('(input, position) => { input.value=position; input.dispatchEvent(new Event("input", {bubbles:true})); }', value)

    def cue(name, *, radio=False):
        offset = (voices if radio else effects)[name][0]
        page.wait_for_function('([radio, offset])=>played.some(cue=>cue.radio===radio && cue.offset===offset)',
                               arg=[radio,offset], timeout=8500)

    def capture(name):
        page.locator('#toast').evaluate('(element) => { element.hidden = true; }')
        page.screenshot(path=captures/f'390-{name}.png', animations='disabled')

    page.get_by_role('button', name='Iniciar nueva partida').click()
    cue('start')
    cue('ready', radio=True)
    for index, gate in enumerate(gates):
        impacts = 0
        for road_index, item in enumerate(gate['road']):
            alert = page.locator(f'.runner-road-alert[data-road-index="{road_index}"]')
            if item['kind']=='fork':
                page.locator('[data-route="0"]').tap(timeout=16000)
                continue
            expect(alert).to_be_visible(timeout=16000)
            if item['kind']=='supplies':
                steer(0)
                continue
            if index==0 and item['kind'] in {'pothole','worksite','gap'} and impacts<2:
                steer(item['x'])
                impacts += 1
                expect(page.locator('[data-runner-troops]')).to_have_text(str(12-2*impacts), timeout=14000)
                cue('rubble-hit')
                if impacts==2:
                    page.wait_for_timeout(450)
                    capture('escuadron-pequeno')
            else:
                steer(item['x'] if index==1 and item['kind']=='pod' else 565 if item['x']<0 else -565)
        expect(runner).to_have_attribute('data-phase','gate', timeout=19000)
        prompt={'result_gate':'result-gate','stark_pods':'stark-pods','missing_factor':'missing-factor','numerical_superiority':'compare'}
        cue(prompt[gate['type']])
        box = answers.nth(gate['position']).bounding_box()
        page.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
        expect(runner).to_have_attribute('data-phase','feedback', timeout=45000)
        if index==0:
            cue('portal-cross')
            cue('correct')
            speech={'result_gate':'result','stark_pods':'pods','missing_factor':'factor','numerical_superiority':'compare'}
            cue(speech[gate['type']],radio=True)
            cue('pod-open')
            cue('join')
            expect(page.locator('[data-runner-troops]')).to_have_text(str(8+gate['product']), timeout=18000)
            capture('refuerzos')
            expect(runner).to_have_attribute('data-phase','road',timeout=26000)

    expect(runner).to_have_attribute('data-phase','battle',timeout=30000)
    for name in ('fork-ahead','route-lock','boost','convoy-ahead','armor-lock'):
        cue(name)
    cue('fight',radio=True)
    capture('batalla-voz')
    page.locator('#topbar').get_by_role('button',name='Ajustes',exact=True).click()
    expect(page.get_by_label('Ejercicio')).to_have_value(':runner')
    page.wait_for_function('offset=>stopped.some(cue=>cue.radio && cue.offset===offset)',arg=voices['fight'][0])
    page.get_by_role('switch',name='Voces de la carrera').uncheck()
    expect(page.get_by_role('switch',name='Efectos de sonido')).to_be_checked()
    capture('ajustes-audio')
    page.get_by_role('button',name='Guardar ajustes').click()
    expect(runner).to_have_attribute('data-phase','road',timeout=15000)
    cue('battle-win')
    assert page.evaluate('offset=>!played.some(cue=>cue.radio && cue.offset===offset)',voices['battle-win'][0])
    page.locator('#topbar').get_by_role('button',name='Ajustes',exact=True).click()
    expect(page.get_by_role('switch',name='Voces de la carrera')).not_to_be_checked()
    assert not errors, errors
    assert not writes, writes
    page.close()
    print('390×844: impactos, refuerzos, voces de acierto y combate, interrupción al pausar y controles independientes.',flush=True)

    page, _, errors, writes = open_review(browser, base, 320, 400)
    page.locator('#topbar').get_by_role('button',name='Ajustes',exact=True).click()
    expect(page.get_by_role('switch',name='Efectos de sonido')).to_be_visible()
    expect(page.get_by_role('switch',name='Voces de la carrera')).to_be_visible()
    expect(page.locator('#switch-voices-description')).to_have_css('display','block')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    assert not writes, writes
    print('320×400: ajustes de audio accesibles sin desbordamiento horizontal.',flush=True)
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base')
    parser.add_argument('captures',type=Path)
    args = parser.parse_args()
    args.captures.mkdir(parents=True,exist_ok=True)
    flags=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']
    if os.getenv('RUNNER_AUDIO_2D'):
        flags.append('--disable-webgl')
    if os.getenv('CHROMIUM_PROXY_SPKI'):
        flags.append('--ignore-certificate-errors-spki-list='+os.environ['CHROMIUM_PROXY_SPKI'])
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE','/usr/bin/chromium'), args=flags)
        verify(browser,args.base.rstrip('/'),args.captures)


if __name__ == '__main__':
    main()
