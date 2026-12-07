import { evaluateExpert, expertQuestion, EXPERT_ATTEMPT, isExpertPreview, previewDeepSeekKey } from '../lib/expert-evaluation.js';
import { validWrittenAnswer } from '../public/written-answers.js';

let windowEnd = 0;
let requests = 0;
let active = 0;

export default async function handler(req, res) {
  const reply = (status, data) => res.status(status).json(data);
  res.setHeader('Cache-Control', 'no-store');
  if (!isExpertPreview(process.env)) return reply(404, { error: 'Evaluación no disponible.' });
  const key = previewDeepSeekKey(process.env);
  if (req.method === 'GET') return reply(200, { enabled: Boolean(key) });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return reply(405, { error: 'Método no admitido.' });
  }
  if (!req.headers.host || req.headers.origin !== `https://${req.headers.host}`) {
    return reply(403, { error: 'Abre el despliegue de prueba para evaluar.' });
  }
  if (!key) return reply(503, { error: 'La clave de DeepSeek está pendiente.' });
  let input;
  try {
    input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return reply(400, { error: 'Petición inválida.' });
  }
  const { id, mode, item, answer } = input ?? {};
  const question = expertQuestion(mode, item);
  if (!question || typeof id !== 'string' || !EXPERT_ATTEMPT.test(id) || !validWrittenAnswer(answer)) {
    return reply(400, { error: 'La respuesta debe pertenecer a una pregunta de Experto de Lengua o Ciencias.' });
  }
  const now = Date.now();
  if (now >= windowEnd) {
    windowEnd = now + 60_000;
    requests = 0;
  }
  if (requests >= 24 || active >= 2) {
    res.setHeader('Retry-After', '60');
    return reply(429, { error: 'Evaluador ocupado. Puedes seguir con la corrección local.' });
  }
  requests++;
  active++;
  try {
    return reply(200, await evaluateExpert({ id, mode, item, answer }, question, key));
  } catch {
    return reply(502, { error: 'DeepSeek no pudo evaluar esta respuesta.' });
  } finally {
    active--;
  }
}
