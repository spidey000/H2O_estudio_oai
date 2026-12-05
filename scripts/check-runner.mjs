import assert from 'node:assert/strict';
import { RUNNER_VERSION, MOVING_GATE_MS, battleStrength, runnerCourse, runnerRoad, runnerEvent, restoreRunner, runnerAttempts, cleanRunner } from '../public/runner-model.js';
import { formationSlot, recruitmentFrame, RECRUIT_DISTANCE, podOpening } from '../public/runner-formation.js';
import { newTrack, recordTravel, roadFrame, phaseTravel, ROAD_STEP, APPROACH, MOVING_APPROACH, TRAVEL } from '../public/runner-track.js';
let seeds = 0;
for (const tables of [[1], [10], [2,3,4,5], [6,7,8], [1,2,3,4,5,6,7,8,9,10]]) {
  for (const level of [1,2,3]) {
    for (let variant=0;variant<90;variant++) {
      let run = { id: `12345678-1234-1234-1234-${String(++seeds).padStart(12, '0')}`, tables, level, limit: 10, elapsed: 0, events: [] };
      const course = runnerCourse(run);
      let state = restoreRunner(run,course);
      const n = level === 3 ? 5 : 4;
      assert.equal(course.length,n);
      assert.equal(new Set(course.map(gate => gate.table*11+gate.factor)).size,n);
      const act = (type,value,ms) => {
        const next = runnerEvent(run,course,state,{type,value,ms});
        assert(next,`Invalid: ${type} in ${state.phase}`);
        ({run,state}=next);
        assert.deepEqual(restoreRunner(run,course),state);
      };
      for (let index=0;index<n;index++) {
        const gate = course[index];
        assert(tables.includes(gate.table) && gate.factor <=10);
        assert(gate.answers.includes(gate.table*gate.factor) && new Set(gate.answers).size===2);
        while (state.phase==='road') {
          const object = runnerRoad(gate,state)[state.road];
          act('drive', object.kind === 'pod' ? object.lane : (object.lane+1)%3);
        }
        const mistake = index === variant % (n+1);
        const expire = mistake && variant%2 === 0;
        act('answer',expire ? null : mistake ? gate.answers.find(value => value!==gate.product) : gate.product,expire ? 10000 : 1230);
        assert.equal(runnerEvent(run,course,state,{type:'answer',value:gate.product,ms:0}),null);
        act('continue');
        if (state.phase==='rally') {
          if (state.troops <= gate.drones) {
            if (variant%3===0) {
              act('fight'); assert.equal(state.troops,0); act('continue'); act('rescue');
            } else act('detour');
            while (state.phase==='detour') {
              const object = runnerRoad(gate,state)[state.road];
              act('drive', object.kind === 'pod' ? object.lane : (object.lane+1)%3);
            }
          }
          act('fight'); assert(state.troops>0); act('continue');
        }
      }
      assert.equal(state.phase,'complete');
      assert(cleanRunner(JSON.parse(JSON.stringify(run))));
      assert(runnerAttempts(run,course,Date.now()).length>=n-1);
    }
  }
}
console.log('1.350 partidas simuladas, con error, tiempo agotado, retirada y recuperación.');

{
  let run = { id: '12345678-1234-1234-1234-123456789012', tables: [6], level: 2, limit: 0, events: [] };
  const course = runnerCourse(run);
  const gate = course[0];
  let state = restoreRunner(run, course);
  let track = newTrack();
  for (const object of gate.road) {
    const event = { type: 'drive', value: object.lane };
    const position = track.distance + ROAD_STEP;
    const before = roadFrame(track, state, gate, position);
    assert(before.objects.some(prop => prop.at === position && prop.kind === object.kind && prop.z === 0));
    const next = runnerEvent(run, course, state, event);
    track = recordTravel(track, state, gate, event);
    ({ run, state } = next);
    const after = roadFrame(track, state, gate, position + 5);
    const objectAfter = after.objects.find(prop => prop.at === position);
    assert.equal(objectAfter.kind, object.kind);
    assert.equal(objectAfter.z, 5);
    assert.equal(objectAfter.collected, object.kind === 'pod');
    const offscreen = roadFrame(track, state, gate, position + 30);
    assert(!offscreen.objects.some(prop => prop.at === position));
  }
  assert.equal(roadFrame(track, state, gate, track.distance + APPROACH).portal.z, -8);
  const event = { type: 'answer', value: gate.product, ms: 1200 };
  const next = runnerEvent(run, course, state, event);
  track = recordTravel(track, state, gate, event);
  ({ run, state } = next);
  const frame = roadFrame(track, state, gate, track.distance, course[1]);
  assert.equal(frame.portal.pods, gate.table);
  const nextRoad = frame.objects.find(prop => prop.at === track.distance + TRAVEL.feedback + ROAD_STEP);
  assert.equal(nextRoad.kind, course[1].road[0].kind);
  let replayed = newTrack();
  restoreRunner(run, course, (previous, nextGate, entry) => {
    replayed = recordTravel(replayed, previous, nextGate, entry);
  });
  assert.deepEqual(replayed, track);
  console.log('Continuidad de obstáculos, cápsulas y portales en la carretera y al reanudar.');
}

{
  const run = { id: '12345678-1234-1234-1234-123456789012', tables: [6], level: 1, limit: 0,
    version: RUNNER_VERSION, events: [] };
  const course = runnerCourse(run);
  const [gate, nextGate] = course;
  const future = frame => frame.upcoming;
  let state = restoreRunner(run, course);
  let track = newTrack();
  const frame = () => roadFrame(track, state, course[state.index], track.distance, course[state.index + 1]);
  const first = frame();
  assert.deepEqual(first.portal.answers, gate.answers);
  assert.deepEqual(future(first).answers, nextGate.answers);
  assert.equal(first.objects.filter(prop => prop.kind === 'trap').length, 2);
  const act = event => {
    const next = runnerEvent(run, course, state, event);
    track = recordTravel(track, state, course[state.index], event);
    state = next.state;
  };
  while (state.phase === 'road') act({ type: 'drive', value: 0 });
  assert.equal(future(frame()).z - track.distance, future(first).z);
  act({ type: 'answer', value: gate.product, ms: 1200 });
  assert.equal(future(frame()).z - track.distance, future(first).z);
  act({ type: 'continue' });
  assert.equal(future(frame()).z - track.distance, future(first).z);
  const after = roadFrame(track, state, nextGate, track.distance + 12, course[2]);
  assert.equal(after.portal.z - track.distance - 12, future(first).z);
  assert(phaseTravel('road', gate) < ROAD_STEP);
  console.log('El cruce siguiente y sus obstáculos mantienen su posición al avanzar.');
}

{
  const batch = { at: 110, before: 12, amount: 4, pods: [{ at: 110, x: -2.85 }] };
  const phases = [0, 3.4, 9.5, 12.5, RECRUIT_DISTANCE + .1];
  assert(APPROACH > RECRUIT_DISTANCE);
  assert(TRAVEL.feedback > RECRUIT_DISTANCE);
  const frames = phases.map(offset => recruitmentFrame([batch],batch.at+offset,2.85));
  assert.equal(podOpening(0),0);
  assert(podOpening(1.6)>0 && podOpening(1.6)<1);
  assert.equal(podOpening(4),1);
  assert.equal(frames[0].incoming,4);
  assert.equal(frames[0].slots.get(batch.before),null);
  const leaving = frames[1].slots.get(batch.before);
  const joining = frames[2].slots.get(batch.before + 2);
  assert(leaving.x < 0 && joining.x > 0);
  assert(Math.abs(joining.x-formationSlot(batch.before + 2,2.85).x) <
    Math.abs(leaving.x-formationSlot(batch.before + 2,2.85).x));
  assert.deepEqual(frames.map(frame => frame.incoming),[4,4,2,1,0]);
  assert.equal(frames.at(-1).slots.size,0);

  const full = { ...batch, before: 42, amount: 100 };
  const saturated = recruitmentFrame([full],batch.at+5,0);
  assert.equal(saturated.incoming,100);
  assert.equal(saturated.slots.size,0);
  assert(saturated.overflow.length > 0);
  assert.equal(recruitmentFrame([full],batch.at+RECRUIT_DISTANCE+.1,0).incoming,0);
  console.log('Apertura gradual, incorporación a cada fila y recuento exacto de refuerzos.');
}

{
  const { MAX_STEER, hitsProp, propX, steerCm } = await import('../public/runner-road.js');
  const occupied = new Set();
  let races = 0;
  for (const version of [2,3,RUNNER_VERSION]) for (const level of [1,2,3]) for (let seed=1;seed<=105;seed++) {
    let run={ id:`99887766-5432-1234-9876-${String(seed).padStart(12,'0')}`,
      tables:[[1],[10],[6],[6,7,8]][seed%4], level, elapsed:0, limit:10, version, position:0, travel:0, events:[] };
    const course=runnerCourse(run);
    assert.equal(course.length, version === 2 ? (level === 3 ? 5 : 4) : (version === 3 ? 5 : 6) + level);
    assert.equal(new Set(course.map(gate => gate.table*11 + gate.factor)).size,course.length);
    if (version === RUNNER_VERSION) {
      assert.equal(course.flatMap(gate => gate.road).filter(prop => prop.kind === 'trap').length, [7,15,18][level-1]);
      assert.equal(course.filter(gate => gate.drones > 0).length, [3,4,4][level-1]);
      assert.equal(course.every(gate => Boolean(gate.moving) === (level === 2)), true);
    }
    let state=restoreRunner(run,course);
    let track=newTrack();
    const action = event => {
      const next = runnerEvent(run,course,state,event);
      assert(next,`${event.type} failed at ${state.phase}`);
      const final = state.index === course.length-1;
      const previousCore = track.coreAt;
      const beforeFinish = next.state.phase === 'complete'
        ? roadFrame(track,state,course[state.index],track.distance + TRAVEL.battle).core : null;
      track=recordTravel(track,state,course[state.index],event,final);
      ({run,state}=next);
      if (final && event.type === 'fight') assert(Math.abs(track.coreAt - previousCore) < 1e-8);
      if (beforeFinish) {
        assert.equal(beforeFinish.shutDown,false);
        const afterFinish = roadFrame(track,state,null,track.distance).core;
        assert.deepEqual(afterFinish,{ z:beforeFinish.z, shutDown:true });
      }
    };
    assert.equal(runnerEvent(run,course,state,{type:'drive',value:MAX_STEER+1}),null);
    for (let i=0;i<course.length;i++) {
      const gate=course[i];
      const steer = () => {
        const obstacle=runnerRoad(gate,state)[state.road];
        occupied.add(obstacle.lane);
        const center=propX(obstacle);
        const value=obstacle.kind==='pod' ? steerCm(center+.27) : center>0 ? -MAX_STEER : MAX_STEER;
        assert.equal(hitsProp(obstacle,value,state.troops),obstacle.kind==='pod');
        action({type:'drive',value});
      };
      while (state.phase==='road') steer();
      action({type:'answer',value:gate.product,ms:gate.moving ? MOVING_GATE_MS : 1400});
      action({type:'continue'});
      if (state.phase==='rally') {
        assert.equal(state.drones,battleStrength(gate,state.troops));
        if (state.troops<=state.drones) {
          action({type:'detour'});
          while (state.phase==='detour') steer();
        }
        action({type:'fight'});
        assert(state.troops>0);
        if (version === RUNNER_VERSION) assert(state.troops<=10,`Demasiados supervivientes: ${state.troops}`);
        action({type:'continue'});
      }
    }
    assert.equal(state.phase,'complete');
    const saved=cleanRunner(JSON.parse(JSON.stringify({...run,position:-318,travel:701})));
    assert.equal(saved.position,-318);
    assert.equal(saved.travel,701);
    let replayed=newTrack();
    assert.deepEqual(restoreRunner(saved,runnerCourse(saved),(previous,gate,event) => {
      replayed=recordTravel(replayed,previous,gate,event,previous.index === course.length-1);
    }),state);
    assert.deepEqual(replayed,track);
    races++;
  }
  assert.equal(occupied.size,6);
  console.log(`${races} partidas de seis carriles con colisiones continuas, recuperación y núcleo visible al terminar o reanudar.`);
}

{
  const { MAX_STEER, propX } = await import('../public/runner-road.js');
  let run = { id: '12345678-1234-1234-1234-123456789012', tables: [6], level: 2, limit: 0,
    elapsed: 0, version: RUNNER_VERSION, position: 0, travel: 0, events: [] };
  const course=runnerCourse(run);
  let state=restoreRunner(run,course);
  let track=newTrack();
  const act = event => {
    const next=runnerEvent(run,course,state,event);
    assert(next);
    track=recordTravel(track,state,course[state.index],event);
    ({run,state}=next);
  };
  const dodge = () => {
    const obstacle=runnerRoad(course[state.index],state)[state.road];
    act({type:'drive',value:propX(obstacle)>0 ? -MAX_STEER : MAX_STEER});
  };
  for (let index=0;index<2;index++) {
    const gate=course[index];
    while (state.phase==='road') dodge();
    assert.equal(roadFrame(track,state,gate,track.distance + MOVING_APPROACH).portal.z,0);
    assert.equal(runnerEvent(run,course,state,{type:'answer',value:gate.product,ms:MOVING_GATE_MS-1}),null);
    act({type:'answer',value:null,ms:MOVING_GATE_MS});
    act({type:'continue'});
  }
  assert.equal(state.missed,2);
  assert.equal(state.expired,0);
  assert.equal(runnerAttempts(run,course,Date.now()).length,0);
  assert.equal(state.phase,'rally');
  act({type:'detour'});
  while (state.phase==='detour') dodge();
  act({type:'fight'});
  act({type:'continue'});
  assert.equal(state.troops,0);
  assert.equal(state.phase,'defeat');
  assert.deepEqual(restoreRunner(cleanRunner(run),course),state);
  assert.equal(runnerEvent(run,course,state,{type:'rescue'}),null);
  console.log('Cruces en movimiento, registro sin portal y derrota definitiva al perder la formación.');
}
