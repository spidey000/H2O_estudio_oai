export const challengeLabels = {
  result_gate: 'Portal de resultado', missing_factor: 'Factor desaparecido', stark_pods: 'Fabricación Stark',
  numerical_superiority: 'Superioridad numérica', ultron_shield: 'Escudo de Ultrón'
};

// A frozen snapshot keeps the route reproducible when the profile syncs on another device.
export const emptyRunnerLearning = '1'.repeat(100);
const dayMs = 86400000;
const key = (table, factor) => (table - 1) * 10 + factor - 1;
const isFactor = value => Number.isInteger(value) && value >= 1 && value <= 10;
export const validRunnerLearning = value => typeof value === 'string' && /^[012]{100}$/.test(value);

export function runnerLearning(history, tables, now) {
  const grades = [...emptyRunnerLearning];
  const latest = new Map();
  for (const entry of history) {
    if (!tables.includes(entry.table) || !isFactor(entry.factor) || entry.answer === null) continue;
    const index = key(entry.table,entry.factor);
    const recent = latest.get(index) ?? [];
    recent.push(entry);
    recent.sort((a,b) => b.at-a.at);
    if (recent.length > 3) recent.length = 3;
    latest.set(index,recent);
  }
  let mastered = 0;
  for (const [index, recent] of latest) {
    if (!recent[0].correct || now-recent[0].at >= 4*dayMs) grades[index] = '0';
    else if (recent.length >= 2 && recent.slice(0,2).every(entry => entry.correct)) {
      grades[index] = '2';
      mastered++;
    }
  }
  return { learning: grades.join(''), inverse: mastered >= 5 };
}

export const runnerDifficulty = [
  { count: 5, patrols: [1], layers: 1, shield: 20, penalty: 0, speed: .7, time: 12000, weights: [65,5,30,0] },
  { count: 8, patrols: [1,3], layers: 2, shield: 25, penalty: 10, speed: 1, time: 8000, weights: [40,20,20,20] },
  { count: 11, patrols: [1,3,5], layers: 3, shield: 30, penalty: 20, speed: 1.2, time: 5000, weights: [30,30,10,30] }
];

const ordinaryTypes = ['result_gate','missing_factor','stark_pods','numerical_superiority'];
const result = ({ table, factor }) => table * factor;
const equation = ({table,factor}) => `${table} × ${factor} = ${table * factor}`;
const neighbour = (value, side) => Math.min(10, Math.max(1, value === 1 ? 2 : value === 10 ? 9 : value + side));

function weighted(weights, draw) {
  const active = weights.reduce((sum,value) => sum + value,0);
  let ticket = draw(active);
  return weights.findIndex(value => (ticket -= value) < 0);
}

function challengeFrom(template, question, type) {
  const { table, factor } = question;
  const { level, direction, reverse, pool, nearRank, shieldMissing, missingLeft, duration } = template;
  let primary = question;
  let other;
  const missing = type === 'missing_factor' || type === 'ultron_shield' && shieldMissing ? Number(!missingLeft) : undefined;
  let correct = missing === undefined ? result(question) : missing === 0 ? table : factor;
  let distractor = missing === undefined ? table * neighbour(factor,direction) : neighbour(correct,direction);
  if (type === 'numerical_superiority') {
    const nearby = pool.filter(candidate => result(candidate) !== result(question))
      .sort((a,b) => Math.abs(result(a)-result(question))-Math.abs(result(b)-result(question)));
    other = nearby[nearRank % Math.min(level === 3 ? 2 : 5,nearby.length)];
    if (result(other) > result(primary)) [primary,other] = [other,primary];
    correct = result(primary);
    distractor = result(other);
  }
  const answers = reverse ? [distractor,correct] : [correct,distractor];
  const expressions = other && (reverse ? [other, primary] : [primary, other]);
  return { ...primary, type, product: result(primary), correct, answers, expressions, missing,
    flipped:false, duration, penalty: runnerDifficulty[level-1].penalty,
    prompt: other ? 'Elige el mayor refuerzo' : type === 'stark_pods' ? '¿Cuántas armaduras se fabrican?' :
      missing === 0 ? `? × ${factor} = ${result(question)}` : missing === 1 ? `${table} × ? = ${result(question)}` : `${table} × ${factor} = ?`,
    solution: expressions ? expressions.map(equation).join(' · ') : equation(question), other };
}

export const resultChallenge = (template, question) => challengeFrom(template,question,'result_gate');

export function runnerChallengeTemplates({ id, tables, level, learning = emptyRunnerLearning, inverse }, random, questionTime) {
  const rule = runnerDifficulty[level-1];
  const pool = tables.flatMap(table => Array.from({length:10},(_,i) => ({table,factor:i+1})));
  const seen = new Set();
  return Array.from({length:rule.count},(_,index) => {
    const shield = index >= rule.count-rule.layers;
    const remaining = pool.filter(entry => !seen.has(key(entry.table,entry.factor)));
    const candidates = remaining.length ? remaining : pool;
    const groups = ['0','1','2'].map(grade => candidates.filter(entry => learning[key(entry.table,entry.factor)] === grade));
    const choice = groups[weighted([50,30,20].map((weight,i) => groups[i].length ? weight : 0),random)];
    const question = choice[random(choice.length)];
    seen.add(key(question.table,question.factor));
    const selected = ordinaryTypes[weighted(rule.weights,random)];
    const duration = questionTime ?? rule.time + (level === 2 && learning[key(question.table,question.factor)] === '0' ? 2000 : 0);
    const template = { id:`${id}:${index}`, type:shield ? 'ultron_shield' : selected, question, pool, level, index, duration,
      direction:random(2) ? 1 : -1, reverse:Boolean(random(2)), nearRank:random(10),
      missingLeft:level === 3 && Boolean(random(2)), shieldMissing:level > 1 && index % 2 === rule.count % 2,
      inverse:Boolean(inverse), retryOffset:2+random(3) };
    const type = selected === 'missing_factor' && level === 1 && !inverse && !shield ? 'result_gate' : template.type;
    return { ...template, initial:challengeFrom(template,question,type) };
  });
}

export function materializeChallenge(template, state) {
  const review = state.reviews?.[template.index];
  const unlocked = template.level > 1 || template.inverse || state.resultWins >= 3;
  if (!review && (template.type !== 'missing_factor' || template.initial.type === template.type || !unlocked)) return template.initial;
  let type = template.type;
  if (type !== 'ultron_shield' && review) {
    type = unlocked && review.type !== 'missing_factor' ? 'missing_factor' : review.type === 'result_gate' ? 'stark_pods' : 'result_gate';
  }
  return challengeFrom(template,review ?? template.question,type);
}

export function validRunnerQuestion(value) {
  if (!value || !Object.hasOwn(challengeLabels,value.type)) return false;
  if (value.missing !== undefined && (![0,1].includes(value.missing) || !['missing_factor','ultron_shield'].includes(value.type))) return false;
  if (value.type === 'missing_factor' && value.missing === undefined) return false;
  return value.type === 'numerical_superiority'
    ? isFactor(value.other?.table) && isFactor(value.other?.factor)
    : !value.other;
}

export function runnerQuestionResult({ table, factor, challenge }) {
  if (challenge?.missing === 0) return table;
  if (challenge?.missing === 1) return factor;
  return table * factor;
}

export function runnerQuestionSolution(entry) {
  const solved = equation(entry);
  return entry.challenge?.other ? `${solved} · ${equation(entry.challenge.other)}` : solved;
}
