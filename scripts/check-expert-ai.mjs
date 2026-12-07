import assert from 'node:assert/strict';
import evaluationEndpoint from '../api/evaluate-expert.js';
import { cleanAttempt } from '../public/model.js';
import { evaluateExpert, expertQuestion, EXPERT_BRANCH, preserveExpertGrade, previewDeepSeekKey } from '../lib/expert-evaluation.js';

const key = 'fixture-secret';
const env = { VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: EXPERT_BRANCH, DEEPSEEK_API_KEY: key };
assert.equal(previewDeepSeekKey(env), key);
assert.equal(previewDeepSeekKey({ ...env, VERCEL_ENV: 'production' }), undefined);
assert.equal(previewDeepSeekKey({ ...env, VERCEL_GIT_COMMIT_REF: 'main' }), undefined);
assert.equal(expertQuestion('agua-aplicar', '1'), null);
assert.equal(expertQuestion('bedroom-escucha', '7'), null);

const id = crypto.randomUUID() + ':0';
const science = { id, mode: 'agua-aplicar', item: '7', answer: 'Usar dos telas iguales y mojarlas con la misma cantidad.' };
const spelling = { id, mode: 'tildes-aplicar', item: '7', answer: 'laser' };
const modelResponse = (score, feedback) => Response.json({
  choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ score, feedback }) } }]
});
const evaluate = (input, response) => evaluateExpert(input, expertQuestion(input.mode, input.item), key, response);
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
  return modelResponse(93, 'Has identificado las dos condiciones que deben mantenerse.');
});
assert.equal(scienceGrade.score, 93);
const entry = { ...science, round: id.split(':')[0], subject: 'ciencias', lesson: 'agua', at: 1, ms: 500, level: 3, aiGrade: scienceGrade };
const local = cleanAttempt(entry);
assert.notEqual(local.score, 93);
assert.equal(preserveExpertGrade(entry, local, key).score, 93);
assert.equal(preserveExpertGrade({ ...entry, answer: 'Respuesta cambiada' }, local, key), local);
assert.equal(preserveExpertGrade({ ...entry, aiGrade: { ...scienceGrade, score: 100 } }, local, key), local);
assert.equal(preserveExpertGrade(entry, local), local);
const spellingGrade = await evaluate(spelling, async (_, init) => {
  const request = JSON.parse(init.body);
  assert.match(request.messages[0].content, /ortografía, tildes/);
  assert.equal(JSON.parse(request.messages[1].content).respuesta_modelo, 'láser');
  return modelResponse(98, 'Respuesta correcta.');
});
assert.ok(spellingGrade.score < 75);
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
console.log('Evaluación IA: rúbricas, contrato de DeepSeek, firmas, límites de nota y aislamiento de producción comprobados.');
