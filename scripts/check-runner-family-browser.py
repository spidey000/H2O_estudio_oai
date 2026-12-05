"""Exercise the runner in Chromium against a local, isolated family profile."""

import argparse
from pathlib import Path
from time import monotonic, sleep
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


CLOCK = '''
  let now=performance.now(), id=0;
  const queue=new Map();
  window.requestAnimationFrame=callback=>{ queue.set(++id,callback); return id; };
  window.cancelAnimationFrame=handle=>queue.delete(handle);
  Object.defineProperty(performance,'now',{value:()=>now});
  window.runnerStep=(frames=1)=>{
    for (let frame=0;frame<frames;frame++) {
      now+=100;
      const callbacks=[...queue.values()];
      queue.clear();
      callbacks.forEach(callback=>callback(now));
    }
  };
'''


DRIVE = '''async ({stage=1,answer=false,reckless=false}={}) => {
  const model=await import('/runner-model.js');
  const {roadImpact,laneX,steerCm,propX}=await import('/runner-road.js');
  const db = await new Promise((resolve, reject) => {
    const opening = indexedDB.open('h2o-progress');
    opening.onsuccess = () => resolve(opening.result);
    opening.onerror = () => reject(opening.error);
  });
  const readRun = () => new Promise(resolve => {
    const query = db.transaction('device').objectStore('device').get('rounds');
    query.onsuccess = () => resolve(query.result?.[model.RUNNER_KEY]);
  });
  let run = await readRun();
  run ??= (await (await fetch('/api/progress')).json()).rounds[model.RUNNER_KEY];
  if (!run) throw Error('Missing race');
  const course=model.runnerCourse(run);
  const state=()=>model.restoreRunner(run,course);
  const steer=value=>{
    const slider=document.querySelector('.runner-steering input');
    slider.value=value;
    slider.dispatchEvent(new Event('input',{bubbles:true}));
  };
  let current=state();
  for(let guard=0;guard<180 && current.stage<=stage && !model.runnerFinished(current);guard++) {
    const gate=model.runnerGate(course,current);
    if(current.phase==='gate') {
      if(!answer) return {gate,run};
      const submitted=reckless && current.correct ? gate.answers.find(value=>value!==gate.correct) : gate.correct;
      const button=[...document.querySelectorAll('[data-answer]')][gate.answers.indexOf(submitted)];
      if(button) { runnerStep(2);button.click(); }
      else {
        runnerStep(2);
        for(const digit of String(submitted)) document.querySelector('[data-action="runner-digit"][data-value="'+digit+'"]').click();
        document.querySelector('[data-runner="submit-answer"]').click();
      }
    } else if(['road','detour'].includes(current.phase)) {
      const object=model.runnerRoad(gate,current)[current.road];
      const value=object.kind==='pod' ? steerCm(propX(object)) : object.kind==='supplies' ? steerCm(laneX(4)) :
        [-565,565,0,-300,300].find(value=>!roadImpact(object,value,current.troops)) ?? 0;
      steer(reckless && current.correct && ['car','convoy','trap','rubble','pothole','worksite','gap'].includes(object.kind) ? steerCm(propX(object)) : value);
    } else if(current.phase==='battle' && gate.attacks?.[current.wave]) {
      const lanes=gate.attacks[current.wave];
      if (!document.querySelector('[data-attack]')) throw Error('Missing attack marker');
      steer(steerCm(laneX(reckless ? lanes[0] : [0,1,2,3,4,5].find(lane=>!lanes.includes(lane)))));
    }
    for(let i=0;i<80;i++) {
      const latest = await readRun();
      if(latest && latest.events.length>run.events.length){run=latest;break;}
      runnerStep();
    }
    const next=state();
    if(next.phase===current.phase && next.index===current.index && next.road===current.road && next.wave===current.wave) {
      throw Error('Race did not advance: '+JSON.stringify(next));
    }
    current=next;
  }
  db.close();
  return {run,state:current};
}'''


def open_race(browser, base, size):
    page=browser.new_page(viewport={'width':size[0],'height':size[1]},is_mobile=True,has_touch=True)
    page.add_init_script(CLOCK)
    with page.expect_response(lambda response:'/api/progress' in response.url and response.request.method=='GET') as opened:
        page.goto(base+'/#/matematicas/escudron?tabla=6')
    page.family_snapshot=opened.value.json()
    expect(page.get_by_label('Nombre para esta partida')).to_be_visible(timeout=16000)
    return page


def profile(page):
    return page.evaluate("async()=> (await fetch('/api/progress')).json()")


def wait_record(page, guest):
    return wait_profile(page,lambda state:any(record['guest']==guest for record in state['runnerRecords']))


def wait_profile(page, predicate):
    # This game-specific test drives the explicit action. Browser budget/backoff has separate coverage.
    page.evaluate('''() => new Promise(resolve => {
      const opening = indexedDB.open('h2o-progress');
      opening.onsuccess = () => {
        const db = opening.result;
        const tx = db.transaction('meta', 'readwrite');
        const meta = tx.objectStore('meta');
        const get = meta.get('sync');
        get.onsuccess = () => meta.put({ ...get.result, lastWrite: 0, next: 0 }, 'sync');
        tx.oncomplete = () => { db.close(); resolve(); };
      };
    })''')
    page.locator('#topbar .stark-sync').click()
    page.get_by_role('button', name='Sincronizar ahora').click()
    page.get_by_role('button', name='Cerrar diálogo').click()
    deadline=monotonic()+15
    while monotonic()<deadline:
        state=profile(page)
        if predicate(state):
            return state
        sleep(.1)
    raise AssertionError('The isolated profile did not save the expected race.')


def duel(browser, base, captures):
    page=open_race(browser,base,(390,844))
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.get_by_label('Modalidad').select_option('endless')
    page.get_by_role('button',name='Iniciar nueva partida').click()
    page.evaluate(DRIVE,{'answer':True})
    page.get_by_role('button',name='Terminar y guardar puntuación').click()
    first=wait_record(page,'')
    assert first['entries'],first
    expect(page.get_by_role('button',name='Jugar otra partida')).to_be_visible()
    page.get_by_role('button',name='Jugar otra partida').click()
    page.get_by_label('Nombre para esta partida').fill('Papá')
    page.get_by_role('button',name='Intentar batir este récord').click()
    saved=page.evaluate(DRIVE,{'answer':True})
    assert saved['state']['stage']==2 and saved['state']['troops']>0
    assert saved['run']['seed']==first['runnerRecords'][0]['seed']
    wait_profile(page,lambda state:state['rounds']['mixed:runner']['id']==saved['run']['id'] and
                 len(state['rounds']['mixed:runner']['events'])==len(saved['run']['events']))
    other=open_race(browser,base,(320,620))
    read=other.family_snapshot['rounds']['mixed:runner']
    assert read['id']==saved['run']['id'], (read['id'],saved['run']['id'],profile(other)['rounds']['mixed:runner']['id'])
    expect(other.get_by_role('button',name='Continuar partida')).to_be_visible(timeout=5000)
    other.get_by_role('button',name='Continuar partida').click()
    expect(other.locator('[data-runner-progress]')).to_contain_text('Tramo 2')
    expect(other.locator('[data-runner-metrics]')).to_contain_text('Papá')
    expect(other.locator('[data-runner-score]')).to_have_text(str(saved['state']['points']))
    expect(other.locator('[data-runner-award]')).to_be_empty()
    other.get_by_role('button',name='Terminar y guardar puntuación').dblclick()
    second=wait_record(other,'Papá')
    assert second['entries']==first['entries']
    assert [record['guest'] for record in second['runnerRecords']].count('Papá')==1
    other.reload()
    expect(other.get_by_role('button',name='Ver último resultado')).to_be_visible()
    other.get_by_role('button',name='Ver último resultado').click()
    expect(other.get_by_text('Papá (invitado)')).to_be_visible()
    other.evaluate('runnerStep(3)')
    other.evaluate('window.scrollTo(0,0)')
    again=other.get_by_role('button',name='Jugar otra partida')
    box=again.bounding_box()
    assert box['y']+box['height']<=620,box
    other.screenshot(path=captures/'320-resumen-familiar.png')
    other.get_by_role('button',name='Jugar otra partida').click()
    expect(other.locator('.runner-family:not(.runner-battle-log)')).to_contain_text('Papá')
    expect(other.locator('.runner-family:not(.runner-battle-log)')).to_contain_text('Hugo')
    other.locator('.runner-family:not(.runner-battle-log)').scroll_into_view_if_needed()
    other.screenshot(path=captures/'320-clasificacion-familiar.png',full_page=True)
    other.get_by_label('Nivel').select_option('2')
    other.get_by_label('Nombre para esta partida').fill('Hugo')
    other.get_by_role('button',name='Iniciar nueva partida').click()
    lost=other.evaluate(DRIVE,{'answer':True,'reckless':True,'stage':3})
    assert lost['state']['phase']=='defeat',lost['state']
    first_answer=next(event for event in lost['run']['events'] if event['type']=='answer')
    assert first_answer['early'] and first_answer['ms']==200,first_answer
    expect(other.get_by_role('heading',name='Fin de la carrera')).to_be_visible()
    third=wait_record(other,'Hugo')
    assert third['entries']==first['entries']
    assert not errors,errors
    print('Hugo y Papá compitieron con la misma semilla. Sin fin cruzó al tramo 2 y se reanudó en otro contexto. Solo Hugo generó historial.')
    page.close()
    other.close()


def road_labels(browser, base, captures, renderer):
    for width,height in [(320,620),(390,844)]:
        page=open_race(browser,base,(width,height))
        writes=[]
        page.on('request',lambda request: writes.append(request.url) if request.method=='POST' and '/api/progress' in request.url else None)
        page.locator('#topbar').get_by_role('button',name='Ajustes',exact=True).click()
        page.get_by_role('switch',name='Modo Administrador').check()
        page.goto(base+'/#/matematicas/escudron?tabla=6')
        runner=page.locator('.runner')
        expect(runner).to_have_attribute('data-renderer',renderer,timeout=18000)
        if renderer=='3d':
            page.wait_for_function("() => { runnerStep();return document.querySelector('.runner').dataset.models==='ready'; }",polling=125,timeout=20000)
        page.get_by_label('Nivel').select_option('1')
        page.get_by_label('Modalidad').select_option('mission')
        page.get_by_role('button',name='Iniciar nueva partida').click()
        alert=page.locator('.runner-road-alert')
        expect(alert).to_contain_text('Obras')
        closed_lane=int(alert.inner_text().split('carril ')[1].split(' ')[0])
        slider=page.get_by_role('slider',name='Posición del escuadrón')
        steer=lambda value: slider.evaluate('''(input, position) => {
            input.value=position;
            input.dispatchEvent(new Event('input',{bubbles:true}));
        }''',value)
        dodge=width==390
        steer((565 if closed_lane<4 else -565) if dodge else round((closed_lane-3.5)*215))
        page.evaluate('runnerStep(24)')
        expect(page.get_by_text('Pod seguro +3 a la izquierda · Pod +10 entre barreras')).to_be_visible()
        troops=page.locator('[data-runner-troops]')
        before=12 if dodge else 10
        expect(troops).to_have_text(str(before))
        expect(page.locator('.runner-pod-labels').get_by_text('+3',exact=True)).to_be_visible()
        expect(page.locator('.runner-pod-labels').get_by_text('+10',exact=True)).to_be_visible()
        expect(page.locator('.runner-next-patrol')).to_contain_text('Próxima batalla')
        assert int(page.locator('[data-runner-next-drones]').inner_text()) > 0
        expect(page.locator('.runner-enemies')).to_be_hidden()
        assert page.evaluate('innerWidth===document.documentElement.scrollWidth')
        assert not writes,writes
        page.locator('#toast').evaluate('(toast)=>toast.hidden=true')
        page.evaluate('window.scrollTo(0,0)')
        page.screenshot(path=captures/f'{width}-pods-{renderer}.png')
        reward=10 if renderer=='3d' else 3
        steer(322 if reward==10 else -322)
        page.evaluate('runnerStep(24)')
        counts=page.locator('.runner-team').evaluate('''team => [...team.querySelectorAll('b, small:not([hidden])')]
            .map(element=>Number.parseInt(element.textContent,10)).reduce((total,units)=>total+units,0)''')
        assert counts==before+reward,counts
        page.evaluate('runnerStep(12)')
        expect(troops).to_have_text(str(before+reward))
        assert not writes,writes
        page.close()
        print(f'{width}×{height}, {renderer}: rótulos +3 y +10 simultáneos con el contador de la próxima patrulla.')


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('base')
    cli.add_argument('captures',type=Path)
    args=cli.parse_args()
    assert urlparse(args.base).hostname in ['localhost','127.0.0.1'], 'Use an isolated local profile.'
    args.captures.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
        duel(browser,args.base.rstrip('/'),args.captures)
        road_labels(browser,args.base.rstrip('/'),args.captures,'2d')
        browser.close()
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        road_labels(browser,args.base.rstrip('/'),args.captures,'3d')


if __name__=='__main__':
    main()
