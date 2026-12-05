import { DEFAULT_RUNNER_SPEED, RUNNER_VERSION, battlePower, restoreRunner, runnerAttackLoss, runnerCourse, runnerFinished } from './runner-model.js';

export const runnerRules = round => JSON.stringify([round.version,round.mode,round.level,round.limit,
  [...round.tables].sort((a,b)=>a-b),...(round.layout ? [round.layout] : []),
  ...((round.speedPercent ?? DEFAULT_RUNNER_SPEED)===DEFAULT_RUNNER_SPEED ? [] : [round.speedPercent])]);
export const compareRecords = (a,b) => b.points-a.points || b.stage-a.stage;
const recordKey = record => JSON.stringify([runnerRules(record),record.guest.toLocaleLowerCase('es')]);

export function recordRunnerBattle(log, previous, gate, event, next, boss) {
  if (event.type==='fight' || event.type==='contact' && previous.phase==='rally') {
    log.push({
      index:previous.index, stage:previous.stage ?? 1, boss,
      allies:previous.troops, drones:previous.drones, protection:previous.protection ?? 0,
      contactCost:battlePower(previous), attackLosses:0, outcome:'active'
    });
    return true;
  }
  if (previous.phase!=='battle') return false;
  const encounter=log.at(-1);
  if (event.type==='evade') encounter.attackLosses+=runnerAttackLoss(previous,gate,event.value);
  if (next.phase==='ended') encounter.outcome='ended';
  else if (next.phase!=='battle') {
    encounter.outcome=next.troops>0 ? 'won' : 'lost';
    encounter.alliesRemaining=next.troops;
    encounter.dronesRemaining=encounter.drones-next.dronesBeaten;
  }
  return true;
}

export function runnerRecord(run, state=restoreRunner(run,runnerCourse(run))) {
  if (run.version!==RUNNER_VERSION || !runnerFinished(state)) return null;
  const {id,seed,guest,mode,level,limit,tables,version,learning,inverse,layout,speedPercent}=run;
  return {id,seed,guest,mode,level,limit,tables,version,learning,inverse,
    points:state.points,stage:state.stage,correct:state.correct,...(layout ? {layout} : {}),...(speedPercent===undefined ? {} : {speedPercent})};
}

export function mergeRunnerRecords(records,updates) {
  const best=new Map(records.map(record=>[recordKey(record),record]));
  for (const record of updates) {
    const key=recordKey(record);
    const previous=best.get(key);
    if (!previous || compareRecords(record,previous)<0) best.set(key,record);
  }
  return [...best.values()].sort(compareRecords);
}
