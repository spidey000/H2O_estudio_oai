import { DEFAULT_RUNNER_SPEED, RUNNER_VERSION, restoreRunner, runnerCourse, runnerFinished } from './runner-model.js';

export const runnerRules = round => JSON.stringify([round.version,round.mode,round.level,round.limit,
  [...round.tables].sort((a,b)=>a-b),...(round.layout ? [round.layout] : []),
  ...((round.speedPercent ?? DEFAULT_RUNNER_SPEED)===DEFAULT_RUNNER_SPEED ? [] : [round.speedPercent])]);
export const compareRecords = (a,b) => b.points-a.points || b.stage-a.stage;
const recordKey = record => JSON.stringify([runnerRules(record),record.guest.toLocaleLowerCase('es')]);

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
