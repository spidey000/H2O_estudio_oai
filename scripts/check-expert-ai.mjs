import assert from 'node:assert/strict';
import evaluationEndpoint from '../api/evaluate-expert.js';
import { createHmac } from 'node:crypto';
import { renderExpertFeedback } from '../public/expert-feedback.js';
import { cleanAttempt } from '../public/model.js';
import { evaluateExpert, expertQuestion, expertQuestionFor, EXPERT_BRANCH, preserveExpertGrade, previewDeepSeekKey } from '../lib/expert-evaluation.js';

const key = 'fixture-secret';
const env = { VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: EXPERT_BRANCH, DEEPSEEK_API_KEY: key };
assert.equal(previewDeepSeekKey(env), key);
assert.equal(previewDeepSeekKey({ ...env, VERCEL_ENV: 'production' }), undefined);
assert.equal(previewDeepSeekKey({ ...env, VERCEL_GIT_COMMIT_REF: 'main' }), undefined);
assert.equal(expertQuestion('agua-aplicar', '1'), null);
assert.equal(expertQuestion('bedroom-escucha', '7').subject, 'ingles');
assert.equal(expertQuestion('bedroom-escucha', '1'), null);
assert.equal(expertQuestion('__proto__', '7'), null);

const id = crypto.randomUUID() + ':0';
const science = { id, mode: 'agua-aplicar', item: '7', answer: 'Usar la misma cantidad de agua.' };
const spelling = { id, mode: 'tildes-aplicar', item: '7', answer: 'laser' };
const errors = [{
  error: 'Falta decir que los paños deben ser iguales.',
  whyWrong: 'Un paño más grueso podría tardar más en secarse por su grosor.',
  correction: 'Usa dos paños iguales con la misma cantidad de agua.',
  whyCorrect: 'Mantén iguales el paño y el agua y cambia solo la exposición al sol.'
}];
const modelResponse = (score, feedback, errors = []) => Response.json({
  choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ score, feedback, errors }) } }]
});
const evaluate = (input, response) => evaluateExpert(input, expertQuestionFor(input), key, response);
const scienceGrade = await evaluate(science, async (url, init) => {
  assert.equal(url, 'https://api.deepseek.com/chat/completions');
  assert.equal(init.headers.Authorization, 'Bearer fixture-secret');
  const body = JSON.parse(init.body);
  assert.equal(body.model, 'deepseek-v4-flash');
  assert.equal(body.thinking.type, 'disabled');
  assert.equal(body.response_format.type, 'json_object');
  assert.match(body.messages[0].content, /condensación/);
  const input = JSON.parse(body.messages[1].content);
  assert.equal(input.respuesta_alumno, science.answer);
  assert.equal(input.respuesta_modelo, 'El paño y la cantidad de agua');
  assert.ok(input.pregunta && input.teoria.length && input.distractores.length);
  assert.equal('id' in input, false);
  return modelResponse(65, 'Has acertado con el agua. Revisa lo que falta.', errors);
});
assert.equal(scienceGrade.score, 65);
const entry = { ...science, round: id.split(':')[0], subject: 'ciencias', lesson: 'agua', at: 1, ms: 500, level: 3, aiGrade: scienceGrade };
const local = cleanAttempt(entry);
assert.notEqual(local.score, 65);
assert.equal(preserveExpertGrade(entry, local, key).score, 65);
assert.equal(preserveExpertGrade({ ...entry, answer: 'Respuesta cambiada' }, local, key), local);
assert.equal(preserveExpertGrade({ ...entry, aiGrade: { ...scienceGrade, score: 100 } }, local, key), local);
assert.deepEqual(preserveExpertGrade(entry, local, key).aiGrade.errors, errors);
const altered = { ...scienceGrade, errors: [{ ...errors[0], whyCorrect: 'Texto manipulado' }] };
assert.equal(preserveExpertGrade({ ...entry, aiGrade: altered }, local, key), local);
const legacy = { score: 93, feedback: 'Evaluación anterior.' };
legacy.receipt = createHmac('sha256', key)
  .update(JSON.stringify(['h2o:expert-deepseek:v1', id, science.mode, science.item, science.answer, legacy.score, legacy.feedback]))
  .digest('hex');
assert.deepEqual(preserveExpertGrade({ ...entry, aiGrade: legacy }, local, key).aiGrade, legacy);
assert.equal(preserveExpertGrade(entry, local), local);
assert.match(renderExpertFeedback({ ...scienceGrade, errors: [{ ...errors[0], error: '<script>texto</script>' }] }),
  /class="expert-error".*&lt;script&gt;texto&lt;\/script&gt;/);
assert.doesNotMatch(renderExpertFeedback({ score: 100, feedback: 'Correcta.', errors: [] }), /expert-error/);
const spellingGrade = await evaluate(spelling, async (_, init) => {
  const request = JSON.parse(init.body);
  assert.match(request.messages[0].content, /ortografía, tildes/);
  assert.equal(JSON.parse(request.messages[1].content).respuesta_modelo, 'láser');
  return modelResponse(100, 'Respuesta correcta.');
});
assert.ok(spellingGrade.score < 75);
assert.equal(spellingGrade.errors[0].error, 'laser');
assert.equal(spellingGrade.errors[0].correction, 'láser');
const spellingCorrect = await evaluate({ ...spelling, answer: 'láser' }, async () => modelResponse(85, 'Revisa la tilde.', errors));
assert.equal(spellingCorrect.score, 100);
assert.deepEqual(spellingCorrect.errors, []);

const english = { id, mode: 'bedroom-escucha', item: '7', answer: 'The speaker are on.' };
await evaluate(english, async (_, init) => {
  const request = JSON.parse(init.body);
  const input = JSON.parse(request.messages[1].content);
  assert.match(request.messages[0].content, /transcripción del audio/);
  assert.equal(input.asignatura, 'ingles');
  assert.equal(input.transcripcion_del_audio, input.respuesta_modelo);
  assert.deepEqual(input.distractores, []);
  return modelResponse(70, 'Revisa las palabras del audio.', errors);
});

const math = { id, mode: 'practice', table: 4, factor: 7, flipped: true, level: 3, answer: 21 };
const mathGrade = await evaluate(math, async (_, init) => {
  const request = JSON.parse(init.body);
  const input = JSON.parse(request.messages[1].content);
  assert.match(request.messages[0].content, /suma repetida/);
  assert.equal(input.asignatura, 'matematicas');
  assert.equal(input.grupos, 7);
  assert.equal(input.piezas_por_grupo, 4);
  assert.equal(input.respuesta_modelo, 28);
  assert.equal(input.respuesta_alumno, 21);
  return modelResponse(1, 'Cuenta las siete cajas.', [{
    error: '21',
    whyWrong: '21 no completa siete grupos de cuatro.',
    correction: '28',
    whyCorrect: 'Cuenta de cuatro en cuatro: 4, 8, 12, 16, 20, 24 y 28.'
  }]);
});
const mathEntry = { ...math, round: id.split(':')[0], ms: 500, at: 1, aiGrade: mathGrade };
const mathLocal = cleanAttempt(mathEntry);
assert.deepEqual(preserveExpertGrade(mathEntry, mathLocal, key).aiGrade, mathGrade);
assert.equal(preserveExpertGrade({ ...mathEntry, flipped: false }, mathLocal, key), mathLocal);
assert.equal(expertQuestionFor({ ...math, level: 2 }), null);
await assert.rejects(evaluate(math, async () => modelResponse(100, 'Correcta.')));
await assert.rejects(evaluate(science, async () => modelResponse(99, 'Falta explicar el error.')));
await assert.rejects(evaluate(science, async () => modelResponse(100, 'Correcta.', errors)));
await assert.rejects(evaluate(science, async () => modelResponse(85, 'Casi.', [{ ...errors[0], whyWrong: ' ' }])));
await assert.rejects(evaluate(science, async () => modelResponse(101, 'Fuera de escala.')));
await assert.rejects(evaluate(science, async () => Response.json({ choices: [{ finish_reason: 'length' }] })));
await assert.rejects(evaluate(science, async () => new Response(null, { status: 429 })));

function mockResponse() {
  const state = {};
  return {
    state, setHeader() {},
    status(code) { state.status = code; return this; },
    json(data) { state.data = data; }
  };
}
process.env.VERCEL_ENV = 'production';
delete process.env.DEEPSEEK_API_KEY;
const production = mockResponse();
await evaluationEndpoint({ method: 'GET' }, production);
assert.equal(production.state.status, 404);
process.env.VERCEL_ENV = 'preview';
process.env.VERCEL_GIT_COMMIT_REF = EXPERT_BRANCH;
const disabled = mockResponse();
await evaluationEndpoint({ method: 'GET' }, disabled);
assert.deepEqual(disabled.state, { status: 200, data: { enabled: false } });
const protectedOrigin = mockResponse();
await evaluationEndpoint({ method: 'POST', headers: { host: 'preview.test', origin: 'https://another.test' } }, protectedOrigin);
assert.equal(protectedOrigin.state.status, 403);
const missingKey = mockResponse();
await evaluationEndpoint({ method: 'POST', headers: { host: 'preview.test', origin: 'https://preview.test' }, body: science }, missingKey);
assert.equal(missingKey.state.status, 503);
process.env.DEEPSEEK_API_KEY = key;
const headers = { host: 'preview.test', origin: 'https://preview.test' };
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => modelResponse(mathGrade.score, mathGrade.feedback, mathGrade.errors);
  const evaluation = mockResponse();
  await evaluationEndpoint({ method: 'POST', headers, body: JSON.stringify(math) }, evaluation);
  assert.deepEqual(evaluation.state, { status: 200, data: mathGrade });
} finally {
  globalThis.fetch = originalFetch;
  delete process.env.DEEPSEEK_API_KEY;
}
console.log('Evaluación IA: rúbricas, contrato de DeepSeek, firmas, límites de nota y aislamiento de producción comprobados.');
