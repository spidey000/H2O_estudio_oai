(() => {
  const get = id => document.getElementById(id);
  const game = get('arena');
  const canvas = get('unity-canvas');
  const briefing = get('briefing');
  const table = get('table');
  const level = get('level');
  const resume = get('resume');
  const start = get('start');
  const loading = get('loading');
  const loadingText = get('loading-text');
  const question = get('question');
  const choices = [get('left'),get('right')];
  const keys = new Set();
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let unity, frame, lastPhase, pointer;
  let figures = [];
  let effects = [];

  const text = (element, value) => {
    const label = String(value);
    if (element.textContent !== label) element.textContent = label;
  };
  const clamp = (x, min, max) => Math.min(max,Math.max(min,x));
  const send = (method, value) => {
    if (!unity) return;
    if (value === undefined) unity.SendMessage('H2ORunner',method);
    else unity.SendMessage('H2ORunner',method,String(value));
  };
  const position = (element, point, offsetY = 0) => {
    element.style.left = `${100 * clamp(point.x,.08,.92)}%`;
    element.style.top = `${100 * clamp(point.y + offsetY,.075,.94)}%`;
  };
  const mark = (id, value, point, incoming = 0, offset = 0) => {
    const element = get(id);
    element.hidden = !value || !point.visible;
    if (element.hidden) return;
    text(element.querySelector('b'),value);
    position(element,point,offset);
    const note = element.querySelector('small');
    if (note) {
      note.hidden = !incoming;
      text(note,`+${incoming} en camino`);
    }
  };
  const spans = (parent, saved, count, className) => {
    while (saved.length < count) {
      const span = document.createElement('span');
      span.className = className;
      parent.append(span);
      saved.push(span);
    }
    while (saved.length > count) saved.pop().remove();
    return saved;
  };
  const keyDirection = () => Number(keys.has('ArrowRight') || keys.has('d')) - Number(keys.has('ArrowLeft') || keys.has('a'));

  for (let i=1;i<=10;i++) table.add(new Option(`Tabla del ${i}`,i));

  window.h2oRunnerDraw = json => {
    frame = JSON.parse(json);
    if (!unity) return;
    loading.hidden = true;
    const { phase, resume: resumable, correct, total, answered, count } = frame;
    const briefingVisible = ['Ready','Won','Lost'].includes(phase);
    const deciding = phase === 'Question';
    const phaseChanged = lastPhase !== phase;
    briefing.hidden = !briefingVisible;
    get('pace').hidden = briefingVisible;
    get('pace').querySelector('progress').value = frame.progress * 100;
    text(get('progress-label'),`Cruce ${count} de ${total}`);
    if (phaseChanged && briefingVisible) {
      if (phase === 'Ready') {
        table.value = frame.selectedTable;
        level.value = frame.selectedLevel;
      }
      text(get('title'),phase === 'Won' ? '¡Misión cumplida!' : phase === 'Lost' ? 'Escuadrón replegado' : 'Carrera de refuerzos');
      text(get('instructions'),phase === 'Ready' ? 'Esquiva los restos de la ciudad y multiplica para abrir los pods antes de cada batalla.'
        : `${correct} de ${answered} cruces acertados. ${frame.allies} armaduras al final de la misión.`);
      text(start,resumable ? 'Empezar misión nueva' : phase === 'Ready' ? 'Iniciar misión' : 'Volver a jugar');
      start.classList.toggle('secondary',resumable);
      resume.hidden = !resumable;
    }
    question.hidden = !deciding;
    get('portals').hidden = !deciding;
    if (deciding) {
      text(question,frame.equation);
      for (let i=0;i<choices.length;i++) {
        const value = i ? frame.right : frame.left;
        text(choices[i],value);
        choices[i].setAttribute('aria-label',`${i ? 'Portal derecho' : 'Portal izquierdo'}, ${value}`);
        position(choices[i],i ? frame.rightAt : frame.leftAt);
      }
      if (phaseChanged) question.setAttribute('role','status');
    } else if (phaseChanged) question.removeAttribute('role');
    text(get('help'),deciding ? 'Toca un resultado o desliza hacia su lado para cruzar.' : 'Desliza o mantén pulsadas las flechas para moverte.');
    const status = get('announcement');
    status.hidden = !frame.message || briefingVisible || deciding;
    text(status,frame.message);
    const near = Math.abs(frame.enemyAt.y-frame.allyAt.y) < .10 && Math.abs(frame.enemyAt.x-frame.allyAt.x) < .28;
    mark('ally',briefingVisible ? 0 : frame.allies,frame.allyAt,frame.incoming);
    mark('enemy',briefingVisible ? 0 : frame.enemy,frame.enemyAt,0,near ? -.08 : 0);
    const preview = briefingVisible ? [] : frame.previews;
    figures = spans(get('figures'),figures,preview.length,'preview');
    preview.forEach(({value,at},index) => {
      text(figures[index],value);
      position(figures[index],at);
    });
    const changes = briefingVisible ? [] : frame.changes.filter(item=>item.at.visible);
    effects = spans(get('effects'),effects,changes.length,'delta');
    changes.forEach(({amount,at,age},index) => {
      const badge = effects[index];
      badge.classList.toggle('gain',amount > 0);
      text(badge,`${amount>0?'+':'−'}${Math.abs(amount)}`);
      position(badge,at,lessMotion.matches ? 0 : -age*.028);
      badge.style.opacity = String(clamp(2.4*(1.13-age),0,1));
    });
    if (phaseChanged && pointer) pointer.question = false;
    if (phaseChanged && ((lastPhase === 'Ready' || lastPhase === 'Won' || lastPhase === 'Lost') && phase !== 'Ready' || lastPhase === 'Question' && phase === 'Crossing'))
      game.focus({ preventScroll: true });
    lastPhase = phase;
  };

  briefing.addEventListener('submit', event => {
    event.preventDefault();
    send('NewMission',`${table.value},${level.value}`);
  });
  resume.addEventListener('click',()=>send('ResumeMission'));
  choices.forEach((choice,index)=>choice.addEventListener('click',()=>send('ChoosePortal',index)));

  game.addEventListener('pointerdown',event=>{
    if (pointer || !event.isPrimary || event.button !== 0 || event.target !== canvas || !['Running','Question'].includes(frame?.phase)) return;
    pointer = { id: event.pointerId, x: event.clientX, target: frame.steer, last: frame.steer, question: frame.phase === 'Question' };
    game.setPointerCapture(event.pointerId);
  });
  game.addEventListener('pointermove',event=>{
    if (pointer?.id !== event.pointerId) return;
    pointer.last = clamp(pointer.target + (event.clientX-pointer.x)*2.65/game.clientWidth,-1,1);
    send('SteerTo',pointer.last);
  });
  game.addEventListener('pointerup',event=>{
    if (pointer?.id !== event.pointerId) return;
    if (pointer.question && frame?.phase === 'Question' && Math.abs(event.clientX-pointer.x)>24 && Math.abs(pointer.last)>.15)
      send('ChoosePortal',Number(pointer.last>0));
    pointer = undefined;
  });
  for (const event of ['pointercancel','lostpointercapture']) game.addEventListener(event,()=>{ pointer = undefined; });

  window.addEventListener('keydown', event=>{
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest('button, a, input, select, textarea, [contenteditable]') || !['Running','Question','Crossing'].includes(frame?.phase)) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (['ArrowLeft','ArrowRight','a','d'].includes(key)) {
      event.preventDefault();
      keys.add(key);
      send('SteerKeys',keyDirection());
    } else if (key === 'Enter' && frame.phase === 'Question') {
      event.preventDefault();
      send('ChoosePortal',Number(frame.steer>=0));
    }
  });
  window.addEventListener('keyup',event=>{
    if (keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key)) send('SteerKeys',keyDirection());
  });
  window.addEventListener('blur',()=>{
    keys.clear();
    pointer = undefined;
    send('SteerKeys',0);
  });
  document.addEventListener('visibilitychange',()=>send('Background',Number(document.hidden)));
  window.addEventListener('pagehide',()=>send('Flush'));
  const error = () => {
    get('loading-progress').hidden = true;
    text(loadingText,'No se pudo cargar Unity. Recarga la página para volver a intentar.');
  };
  // Probe separately so Unity may initialize its own WebGL context with the right options.
  const test = document.createElement('canvas').getContext('webgl2');
  if (!test) {
    get('loading-progress').hidden = true;
    text(loadingText,'Este navegador necesita WebGL 2 para abrir la carrera.');
    return;
  }
  test.getExtension('WEBGL_lose_context')?.loseContext();
  const loader = document.createElement('script');
  loader.src = window.h2oUnityBuild.loader;
  loader.onerror = error;
  loader.onload = () => {
    window.createUnityInstance(canvas,window.h2oUnityBuild,value=>{ get('loading-progress').value=value; }).then(instance=>{
      unity = instance;
      if (document.hidden) send('Background',1);
      if (frame) window.h2oRunnerDraw(JSON.stringify(frame));
    }).catch(error);
  };
  document.body.append(loader);
})();
