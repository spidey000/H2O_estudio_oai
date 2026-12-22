import assert from 'node:assert/strict';
import { RUNNER_VERSION, RUNNER_LAYOUT, MOVING_GATE_MS, battleStrength, runnerCourse, runnerRoad, runnerEvent, restoreRunner, runnerAttempts, cleanRunner } from '../public/runner-model.js';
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
    version: 4, events: [] };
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
  assert.equal(saturated.slots.size,100);
  assert([...saturated.slots.values()].every(Boolean));
  assert.equal(recruitmentFrame([full],batch.at+5,0,45).incoming,3);
  assert.equal(recruitmentFrame([full],batch.at+RECRUIT_DISTANCE+.1,0).incoming,0);
  console.log('Apertura gradual, incorporación a cada fila y recuento exacto de refuerzos.');
}

{
  const { MAX_STEER, hitsProp, propX, steerCm } = await import('../public/runner-road.js');
  const occupied = new Set();
  let races = 0;
  for (const version of [2,3,4]) for (const level of [1,2,3]) for (let seed=1;seed<=105;seed++) {
    let run={ id:`99887766-5432-1234-9876-${String(seed).padStart(12,'0')}`,
      tables:[[1],[10],[6],[6,7,8]][seed%4], level, elapsed:0, limit:10, version, position:0, travel:0, events:[] };
    const course=runnerCourse(run);
    assert.equal(course.length, version === 2 ? (level === 3 ? 5 : 4) : (version === 3 ? 5 : 6) + level);
    assert.equal(new Set(course.map(gate => gate.table*11 + gate.factor)).size,course.length);
    if (version === 4) {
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
        if (version === 4) assert(state.troops<=10,`Demasiados supervivientes: ${state.troops}`);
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
    elapsed: 0, version: 4, position: 0, travel: 0, events: [] };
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

{
  const { battlePower, defaultRunnerTimes, gateTimeLimit, portalResult, rightChoice, runnerGate, validRunnerTimes }=await import('../public/runner-model.js');
  const { emptyRunnerLearning, runnerDifficulty, runnerLearning }=await import('../public/runner-challenges.js');
  const { validAttempt, cleanAttempt }=await import('../public/model.js');
  const { portalDistance, runnerSpeed }=await import('../public/runner-track.js');
  const { MAX_STEER, flightHeight, hitsProp, propX, steerCm }=await import('../public/runner-road.js');
  const types=new Set();
  let wrong=0, reviews=0, protectedBattles=0, misses=0, runs=0;
  for (const version of [6,7]) for (const level of [1,2,3]) for (let seed=1;seed<=160;seed++) {
    const tables=[[1],[10],[7],[2,5,7,9]][seed%4];
    const learning=seed%2 ? emptyRunnerLearning : '0'.repeat(100);
    let run={ id:`99887766-5432-1234-9877-${String(seed).padStart(12,'0')}`,
      tables, level, limit:defaultRunnerTimes[level-1], elapsed:0, version, learning, inverse:seed%3===0, events:[], travel:0, position:0 };
    const course=runnerCourse(run);
    const rule=runnerDifficulty[level-1];
    assert.equal(course.length,rule.count);
    assert.equal(course.filter(gate=>gate.drones).length,rule.patrols.length+1);
    assert.equal(course.filter(gate=>gate.shieldLayers).length,rule.layers);
    assert(course.every(gate=>gateTimeLimit(gate)===5000 && gate.written===(level===2)));
    assert(course.every(gate=>gate.moving && gate.road.some(item=>item.kind==='car')));
    assert(course.flatMap(gate=>gate.road).filter(prop=>prop.kind==='car').length>course.length);
    let state=restoreRunner(run,course);
    let track=newTrack();
    const act=event=>{
      const next=runnerEvent(run,course,state,event);
      assert(next,`${event.type} at ${state.phase}`);
      track=recordTravel(track,state,runnerGate(course,state),event,state.index===course.length-1,next.state);
      ({run,state}=next);
    };
    function drive(gate) {
      const item=runnerRoad(gate,state)[state.road];
      if (item.kind==='fork') {
        const side=seed%2;
        const visible=roadFrame(track,state,gate,track.distance);
        assert(visible.fork);
        assert(!visible.portal || visible.portal.z>0);
        assert.notEqual(gate.routes[0].challenge.product,gate.routes[1].challenge.product);
        const before=state.troops;
        act({type:'drive',value:side ? MAX_STEER : -MAX_STEER});
        assert.equal(state.branch,side);
        assert.equal(state.troops,before);
        assert.equal(runnerGate(course,state).product,gate.routes[side].challenge.product);
        assert.equal(runnerRoad(gate,state).some(prop=>prop.kind==='gap'),gate.routes[side].jump);
        return;
      }
      if (item.kind==='gap') {
        const before=state.troops;
        const start=roadFrame(track,state,gate,track.distance);
        assert.equal(start.gap.z,-phaseTravel('road',gate,item));
        assert.equal(flightHeight(start.gap.z),0);
        assert(flightHeight(-8)>2);
        act({type:'drive',value:0});
        assert.equal(state.troops,before);
        assert.equal(roadFrame(track,state,gate,track.distance).gap.z,0);
        return;
      }
      const x=propX(item);
      const position=item.kind==='pod' ? steerCm(x) : x>0 ? -MAX_STEER : MAX_STEER;
      assert.equal(hitsProp(item,position,state.troops),item.kind==='pod');
      act({type:'drive',value:position});
    }
    for (let index=0;index<course.length;index++) {
      while (state.phase==='road') drive(runnerGate(course,state));
      const gate=runnerGate(course,state);
      const [a,b]=gate.answers;
      types.add(gate.type);
      assert.notEqual(a,b);
      assert(tables.includes(gate.table));
      assert.equal(gate.product,gate.table*gate.factor);
      if (gate.type==='numerical_superiority') {
        assert(tables.includes(gate.other.table));
        assert.equal(Math.max(a,b),gate.correct);
        assert.equal(Math.min(a,b),gate.other.table*gate.other.factor);
      } else if (gate.missing!==undefined) assert.equal(gate.correct,gate.missing===0 ? gate.table : gate.factor);
      else assert.equal(gate.correct,gate.product);
      if (level===3) assert(Math.abs(portalDistance(gate)/gateTimeLimit(gate)-runnerSpeed(gate))<1e-8);
      if (level===1 && !run.inverse && state.resultWins<3) assert.notEqual(gate.type,'missing_factor');
      if (state.reviews[index]) {
        const due=state.reviews[index];
        assert.deepEqual([gate.table,gate.factor],[due.table,due.factor]);
        assert.notEqual(gate.type,due.type);
        reviews++;
      }
      assert.equal(state.phase,'gate');
      assert(Math.abs(roadFrame(track,state,gate,track.distance+portalDistance(gate)).portal.z)<1e-8);
      const miss=index===0 && seed%4===0;
      const fail=!miss && seed%3===0 && (index===0 || gate.shieldLayers || gate.expressions);
      const value=miss ? null : fail ? gate.answers.find(answer=>answer!==gate.correct) : gate.correct;
      const before=state.troops;
      const resolution=portalResult(gate,before,value);
      const ms=gateTimeLimit(gate);
      const written=level===2 && !miss;
      const inputTime=written ? 1700 : ms;
      if (!written) assert.equal(runnerEvent(run,course,state,{type:'answer',value,ms:ms-1}),null);
      act({type:'answer',value,ms:inputTime,...(seed%2 ? {hint:true} : {})});
      assert.equal(runnerEvent(run,course,state,{type:'answer',value,ms}),null);
      assert.equal(state.troops,before+resolution.reward-resolution.loss);
      assert(state.troops>=0);
      if (miss) { misses++; assert.equal(level===2 ? state.expired : state.missed,1); assert.equal(resolution.loss,0); }
      if (fail) {
        wrong++;
        if (gate.expressions) assert.equal(resolution.reward,value);
        else if (!gate.shieldLayers) assert.equal(resolution.loss,Math.ceil(before*rule.penalty/100));
      }
      act({type:'continue'});
      if (state.phase==='rally') {
        const power=battlePower(state);
        if (state.protection) {
          protectedBattles++;
          assert(power>state.drones);
        }
        if (state.troops<=power) {
          act({type:'detour'});
          while (state.phase==='detour') drive(gate);
        }
        act({type:'fight'});
        assert(state.troops>0);
        assert.equal(state.dronesBeaten,state.drones);
        act({type:'continue'});
      }
    }
    assert.equal(state.phase,'complete');
    const saved=cleanRunner(JSON.parse(JSON.stringify(run)));
    assert(saved);
    let replayed=newTrack();
    assert.deepEqual(restoreRunner(saved,runnerCourse(saved),(previous,gate,event,next) => {
      replayed=recordTravel(replayed,previous,gate,event,previous.index===course.length-1,next);
    }),state);
    assert.deepEqual(replayed,track);
    const attempts=runnerAttempts(saved,course,Date.now());
    assert.equal(attempts.length,rule.count-Number(seed%4===0));
    for (const entry of attempts) {
      assert(validAttempt(entry),JSON.stringify(entry));
      assert.deepEqual(cleanAttempt(entry),entry);
      assert.equal(entry.correct,rightChoice({product:entry.table*entry.factor,correct:
        entry.challenge.missing===0 ? entry.table : entry.challenge.missing===1 ? entry.factor : entry.table*entry.factor},entry.answer));
    }
    runs++;
  }
  assert.equal(types.size,5);
  assert(wrong>0 && reviews>0 && protectedBattles>0 && misses>0);
  const now=Date.now();
  const history=Array.from({length:5},(_,i)=>({table:7,factor:i+1,answer:7*(i+1),correct:true,at:now}));
  assert.equal(runnerLearning(history,[7],now).inverse,false);
  assert.equal(runnerLearning([...history,...history],[7],now).inverse,true);
  assert.equal(runnerLearning(history,[7],now+5*86400000).learning[60],'0');
  const fixture = {id:'12345678-1234-1234-1234-000000000022',tables:[6],level:2,limit:19,elapsed:0,
    version:7,learning:emptyRunnerLearning,inverse:false,events:[],travel:0,position:0};
  const written=runnerCourse(fixture);
  const run={...fixture,events:runnerRoad(written[0],{phase:'road',branch:0}).map(()=>({type:'drive',value:0})),draft:'0',submitted:1300,travel:16000};
  const onGate=restoreRunner(run,written);
  assert.equal(gateTimeLimit(written[0]),19000);
  assert.deepEqual(cleanRunner(run),{...run,updated:undefined});
  assert.equal(cleanRunner({...run,submitted:17000}),null);
  assert.equal(runnerEvent(run,written,onGate,{type:'answer',value:1000,ms:1400}),null);
  const attempt=runnerEvent(run,written,onGate,{type:'answer',value:0,ms:1300});
  assert.equal(attempt.state.choice,0);
  assert.equal(attempt.state.reward,0);
  assert.equal(attempt.run.draft,undefined);
  assert.equal(runnerAttempts(attempt.run,written,now)[0].ms,1300);
  assert.equal(portalResult({type:'numerical_superiority',template:{},answers:[30,36],correct:36,product:36,penalty:10},22,999).reward,0);
  const legacy={...fixture,limit:0,version:5};
  assert.equal(gateTimeLimit(runnerCourse(legacy)[0]),8000);
  assert(cleanRunner(legacy));
  assert(validRunnerTimes([1,5,30]));
  assert(!validRunnerTimes([1,0,30]));
  console.log(`${runs} misiones continuas con los cinco retos, repaso, penalizaciones, escudo y sincronización.`);
}

{
  const { battlePower, gateTimeLimit, runnerFinished, runnerGate }=await import('../public/runner-model.js');
  const { runnerRecord, mergeRunnerRecords, runnerRules }=await import('../public/runner-family.js');
  const { emptyRunnerLearning }=await import('../public/runner-challenges.js');
  const { portalDistance }=await import('../public/runner-track.js');
  const { propX, roadImpact, roadMembers, laneX, steerCm }=await import('../public/runner-road.js');
  const fixture={id:'12345678-1234-1234-1234-000000000022',seed:'12345678-1234-1234-1234-000000000022',
    tables:[6],level:1,limit:5,elapsed:0,version:RUNNER_VERSION,learning:emptyRunnerLearning,inverse:false,
    events:[],travel:0,position:0,guest:'',mode:'mission'};
  function simulate(config, decisions={}) {
    let run=config;
    const course=runnerCourse(run);
    let state=restoreRunner(run,course);
    let track=newTrack();
    const checkpoints=[];
    const act=event=>{
      const gate=runnerGate(course,state);
      const next=runnerEvent(run,course,state,event);
      assert(next,JSON.stringify({event,state,gate:gate?.prompt}));
      track=recordTravel(track,state,gate,event,gate?.boss,next.state);
      ({run,state}=next);
    };
    while (!runnerFinished(state)) {
      const gate=runnerGate(course,state);
      if (decisions.stopAfter && state.stage>decisions.stopAfter) {
        checkpoints.push(state);
        act({type:'end'});
        break;
      }
      if (['road','detour'].includes(state.phase)) {
        const prop=runnerRoad(gate,state)[state.road];
        const before=state;
        if (prop.kind==='supplies') {
          const world=roadFrame(track,state,gate,track.distance);
          const pods=world.objects.filter(item=>item.kind==='pod' && item.at===track.distance+phaseTravel('road',gate,prop));
          assert.deepEqual(pods.map(item=>item.amount),[3,10]);
          act({type:'drive',value:steerCm(laneX(decisions.risk ? 4 : 1))});
          assert.equal(state.troops-before.troops,decisions.risk ? 10 : 3);
          assert.equal(state.points-before.points,25);
        } else if (prop.kind==='fork') act({type:'drive',value:-565});
        else {
          const dodge=[-565,565,0,-300,300].find(value=>!roadImpact(prop,value,state.troops));
          act({type:'drive',value:prop.kind==='pod' ? steerCm(propX(prop)) : dodge});
          assert.equal(state.points-before.points,prop.kind==='pod' ? before.phase==='road' ? 25 : 0 : prop.kind==='gap' ? 0 : 10);
        }
      } else if (state.phase==='gate') {
        const event={type:'answer',value:gate.correct,ms:1220,early:true,at:Date.now()};
        const points=state.points;
        assert.equal(runnerEvent(run,course,state,{...event,ms:gateTimeLimit(gate)+1}),null);
        const before=track.distance;
        act(event);
        assert(track.distance-before<portalDistance(gate));
        assert.equal(state.points,points+100);
        assert.equal(state.drones,gate.drones);
        assert.equal(runnerEvent(run,course,state,event),null);
      } else if (state.phase==='rally') act({type:!state.detour && state.troops<=battlePower(state) ? 'detour' : 'fight'});
      else if (state.phase==='battle' && gate.attacks?.[state.wave]) {
        const lanes=gate.attacks[state.wave];
        const dangerous=steerCm(laneX(lanes[0]));
        const safe=steerCm(laneX([0,1,2,3,4,5].find(lane=>!lanes.includes(lane))));
        assert.equal(runnerEvent(run,course,state,{type:'continue'}),null);
        if (decisions.lose) {
          const fatal={...state,troops:1};
          const next=runnerEvent(run,course,fatal,{type:'evade',value:dangerous});
          assert.equal(next.state.phase,'defeat');
          assert.equal(next.state.troops,0);
        }
        const hit=runnerEvent(run,course,state,{type:'evade',value:dangerous});
        const dodged=runnerEvent(run,course,state,{type:'evade',value:safe});
        assert(dodged.state.troops>=hit.state.troops);
        act({type:'evade',value:safe});
      } else {
        const before=state;
        act({type:'continue'});
        if (before.phase==='battle' && before.troops>0) assert.equal(state.points-before.points,gate.boss ? 250 : 100);
      }
    }
    assert(cleanRunner(run));
    assert.equal(runnerEvent(run,course,state,{type:'end'}),null);
    assert.deepEqual(restoreRunner(cleanRunner(run),runnerCourse(run)),state);
    return {run,state,checkpoints,record:runnerRecord(run,state)};
  }
  const updated={...fixture,layout:RUNNER_LAYOUT};
  assert.equal(cleanRunner(updated).layout,RUNNER_LAYOUT);
  assert.equal(cleanRunner(fixture).layout,undefined);
  assert.equal(cleanRunner({...updated,layout:'unknown'}),null);
  assert.equal(cleanRunner({...updated,speedPercent:126}),null);
  const faster={...updated,speedPercent:125};
  assert.equal(cleanRunner(faster).speedPercent,125);
  assert.equal(runnerCourse(faster)[0].speed,runnerCourse(updated)[0].speed*1.25);
  assert.equal(runnerRules(updated),runnerRules({...updated,speedPercent:100}));
  assert.notEqual(runnerRules(updated),runnerRules(faster));
  for (const level of [1,2,3]) {
    const newCourse=runnerCourse({...updated,level});
    assert.deepEqual(newCourse,runnerCourse({...updated,level}));
    assert(newCourse.every(gate=>!gate.attacks));
    const savedCourse=runnerCourse({...updated,level,layout:'jumps'});
    assert(savedCourse.at(-1).attacks.length>0);
    assert.deepEqual(savedCourse.map(gate=>gate.road),newCourse.map(gate=>gate.road));
    const legacyCourse=runnerCourse({...fixture,level});
    const members=course=>course.flatMap(gate=>[...gate.road,...(gate.routes ?? []).flatMap(route=>route.road)]).flatMap(roadMembers);
    const objects=members(newCourse);
    for (const kind of ['worksite','rubble','trap','car']) assert(objects.some(item=>item.kind===kind));
    assert(objects.filter(item=>item.kind==='car').length<members(legacyCourse).filter(item=>item.kind==='car').length/2);
    const route=newCourse[2].routes.find(branch=>branch.jump).road;
    assert(!objects.some(item=>item.kind==='pothole'));
    assert(newCourse.at(-1).speed>newCourse[0].speed);
    const gaps=route.filter(item=>item.kind==='gap');
    assert(gaps.length>=2);
    for (const gap of gaps) {
      assert(gap.blocked.length>=2);
      assert(roadImpact(gap,steerCm(laneX(gap.blocked[0])),100));
      assert.equal(roadImpact(gap,steerCm(laneX([0,1,2,3,4,5].find(lane=>!gap.blocked.includes(lane)))),100),null);
    }
    const supplies=newCourse[0].road.find(item=>item.kind==='supplies');
    assert.deepEqual(roadMembers(supplies).map(item=>[item.kind,item.amount]),
      [['pod',3],['worksite',level+2],['pod',10],['worksite',level+2]]);
    for (const troops of [12,42,100]) {
      for (const item of objects.filter(item=>['pothole','worksite'].includes(item.kind))) {
        assert(roadImpact(item,steerCm(laneX(item.lane)),troops));
        const open=[0,1,2,3,4,5].find(lane=>lane!==item.lane && lane!==item.tail);
        assert.equal(roadImpact(item,steerCm(laneX(open)),troops),null);
      }
      assert.deepEqual([1,4].map(lane=>roadImpact(supplies,steerCm(laneX(lane)),troops)?.amount),[3,10]);
    }
  }
  const child=simulate(updated,{lose:true});
  const guest=simulate({...updated,id:'12345678-1234-1234-1234-000000000023',guest:'Papá'},{risk:true});
  assert.equal(child.state.phase,'complete');
  assert.equal(guest.state.correct,child.state.correct);
  assert(guest.state.troops>child.state.troops);
  assert.equal(runnerRules(child.record),runnerRules(guest.record));
  assert.equal(runnerAttempts(child.run,runnerCourse(child.run),Date.now()).length,child.state.correct);
  assert.equal(runnerAttempts(guest.run,runnerCourse(guest.run),Date.now()).length,0);
  assert.equal(runnerAttempts({...guest.run,guest:'Hugo'},runnerCourse(guest.run),Date.now()).length,0);
  const family=mergeRunnerRecords([], [child.record,guest.record,guest.record]);
  assert.deepEqual(family.map(record=>record.guest).sort(),['','Papá']);
  const old=simulate(fixture);
  assert.notEqual(runnerRules(old.record),runnerRules(child.record));
  assert.equal(mergeRunnerRecords(family,[old.record]).length,3);
  const endless=simulate({...updated,mode:'endless'},{stopAfter:2,risk:true});
  assert.equal(endless.state.phase,'ended');
  assert.equal(endless.state.stage,3);
  assert(endless.checkpoints[0].troops>0 && endless.state.points>0);
  console.log('Rutas +3/+10, respuestas inmediatas, combate directo, duelo familiar, dos jefes de Sin fin y cierre único.');
}

{
  const { followCamera, runnerCameraElevation, validRunnerCamera } = await import('../public/runner-formation.js');
  for (const [angle,elevation] of [[0,0],[90,90],[-65.5,65.5],[725.5,5.5],[120,60]]) {
    assert(validRunnerCamera({angle,zoom:100}));
    assert.equal(runnerCameraElevation(angle),elevation);
  }
  assert(validRunnerCamera({angle:1e100,zoom:100}));
  assert(runnerCameraElevation(1e100)>=0 && runnerCameraElevation(1e100)<=90);
  for (const angle of [null,NaN,Infinity,'27']) assert(!validRunnerCamera({angle,zoom:100}));
  assert(!validRunnerCamera({angle:27,zoom:121}));
  const { promptEffect,runnerTransitionAudio } = await import('../public/runner-audio.js');
  const { effectClips,radioClips } = await import('../public/runner-audio-clips.js');
  const phases = [1,8,10,16,42];
  assert.deepEqual(phases.map(size => followCamera(1,size,16,true)).sort((a,b)=>a-b),
    phases.map(size => followCamera(1,size,16,true)));
  assert(followCamera(1,8,16,true)<.85);
  assert.equal(followCamera(1,1,16,true),followCamera(1,9,16,true));
  assert(followCamera(1,16,16,true)>followCamera(1,9,16,true));
  assert.equal(followCamera(1,42,16,true),followCamera(1,100,16,true));
  assert.equal(followCamera(.8,0,66,false),.8);
  assert(followCamera(1,1,16,false)>.92);
  assert(followCamera(1,1,700,false)<.82);
  const gate={ product:36, correct:6, type:'missing_factor' };
  for (const [type,voice] of [['result_gate','result'],['missing_factor','factor'],['stark_pods','pods'],
      ['numerical_superiority','compare'],['ultron_shield','shield']]) {
    assert(effectClips[promptEffect(type)]);
    const audio=runnerTransitionAudio({}, {reward:type==='ultron_shield' ? 0 : 36}, {type:'answer',value:6},
      {...gate,type,shieldLayers:type==='ultron_shield' ? 2 : 0},false);
    assert.equal(audio.voice,voice);
    assert(radioClips[voice]);
    assert(audio.effects.every(name=>effectClips[name]));
  }
  assert.deepEqual(runnerTransitionAudio({}, {}, {type:'answer',value:null},gate,false).effects,['portal-missed']);
  for (const kind of ['car','rubble','trap','pod']) {
    const road=[{kind}];
    const hits=runnerTransitionAudio({phase:'road',road:0},{delta:kind==='pod' ? 3 : -2},{type:'drive'},{...gate,road},false);
    const passes=runnerTransitionAudio({phase:'road',road:0},{delta:0},{type:'drive'},{...gate,road},false);
    assert(effectClips[hits.effects[0]] && effectClips[passes.effects[0]] && effectClips[`${kind}-ahead`]);
    assert.notEqual(hits.effects[0],passes.effects[0]);
  }
  for (const name of ['boost','armor-hit','armor-ring','convoy-ahead','fork-ahead']) assert(effectClips[name]);
  for (const [kind,delta,expected] of [['convoy',0,'convoy-pass'],['fork',0,'route-lock'],['gap',0,'land'],
    ['gap',-2,'rubble-hit'],['supplies',10,'power-pod'],['supplies',3,'pod-open']]) {
    const sound=runnerTransitionAudio({phase:'road',road:0,troops:12},{delta},{type:'drive',value:0},
      {...gate,road:[{kind,safe:3,risky:10}]},false);
    assert.deepEqual(sound.effects,[expected]);
    assert(effectClips[expected]);
  }
  for (const boss of [false,true]) {
    const sound=runnerTransitionAudio({phase:'rally'},{phase:'battle'},{type:'fight'},gate,boss);
    assert.equal(sound.voice,boss ? 'boss' : 'fight');
    assert.deepEqual(sound.effects,[boss ? 'core-surge' : 'armor-lock']);
    assert(effectClips[sound.effects[0]]);
  }
  assert.equal(runnerTransitionAudio({phase:'battle'},{phase:'defeat'},{type:'continue'},gate,false).voice,'mission-loss');
  assert.equal(runnerTransitionAudio({phase:'battle'},{phase:'complete'},{type:'continue'},gate,true).voice,'mission-win');
  console.log('Efectos y voces de los cinco retos, batalla y cámara adaptativa verificados.');
}

{
  const { recordRunnerBattle } = await import('../public/runner-family.js');
  const { laneX, steerCm } = await import('../public/runner-road.js');
  for (const [allies, protection, position, outcome, survivors, attackLosses, dronesRemaining, cost] of [
    [11, 0, steerCm(laneX(5)), 'won', 1, 0, 0, 10],
    [11, 25, steerCm(laneX(5)), 'lost', 0, 0, 2, 14],
    [12, 0, steerCm(laneX(2)), 'lost', 0, 4, 2, 10]
  ]) {
    let run={version:RUNNER_VERSION,events:[]};
    let state={phase:'rally',index:0,stage:1,troops:allies,drones:10,protection,lost:0,points:0};
    const gate={boss:true,modern:true,gradual:true,stage:1,attacks:[[2]]};
    const log=[];
    for (const event of [{type:'fight'},{type:'evade',value:position},{type:'continue'}]) {
      const {run:updated,state:next}=runnerEvent(run,[gate],state,event);
      recordRunnerBattle(log,state,gate,event,next,true);
      run=updated;
      state=next;
    }
    assert.deepEqual(log,[{index:0,stage:1,boss:true,allies,drones:10,protection,contactCost:cost,
      attackLosses,outcome,alliesRemaining:survivors,dronesRemaining}]);
  }
  const gate={boss:true,modern:true,gradual:true,stage:1,attacks:[[2],[2]]};
  const course=[gate];
  const start={phase:'rally',index:0,stage:1,troops:15,drones:10,protection:0,lost:0,points:0};
  const run={version:RUNNER_VERSION,events:[]};
  const fight={type:'fight'}, evade={type:'evade',value:steerCm(laneX(2))}, contact={type:'contact'}, finish={type:'continue'};
  const started=runnerEvent(run,course,start,fight);
  const saved=runnerEvent(started.run,course,started.state,evade);
  const resumed=runnerEvent(saved.run,course,saved.state,contact);
  assert.equal(resumed.state.before,11);
  assert.equal(resumed.state.troops,1);
  assert.equal(runnerEvent(resumed.run,course,resumed.state,evade),null);
  assert.equal(runnerEvent(resumed.run,course,resumed.state,finish).state.phase,'complete');
  const direct=runnerEvent(run,course,start,contact);
  assert.equal(runnerEvent(direct.run,course,direct.state,finish).state.troops,5);
  console.log('Registro histórico y conversión a combate directo sin aplicar más bajas a distancia.');
}
