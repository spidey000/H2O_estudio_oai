import assert from 'node:assert/strict';
import { runnerCourse, runnerRoad, runnerEvent, restoreRunner, runnerAttempts, cleanRunner } from '../public/runner-model.js';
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
