import { createHmac, timingSafeEqual } from 'node:crypto';
import { LESSONS, studyActivity, textItem } from '../public/curriculum.js';
import { gradeWrittenAnswer, validWrittenAnswer, writtenAnswerSpec, WRITTEN_PASS } from '../public/written-answers.js';
import { EXPERT_PROMPTS } from './expert-prompts.js';

export const EXPERT_BRANCH = 'experto-ia-deepseek';
export const DEEPSEEK_MODEL = 'deepseek-v4-flash';
const ENDPOINT = 'https://api.deepseek.com/chat/completions';
const RECEIPT = /^[a-f0-9]{64}$/;
export const EXPERT_ATTEMPT = /^[a-f0-9-]{36}:(?:[0-9]|[12][0-9])$/;

export const isExpertPreview = env => env.VERCEL_ENV === 'preview' && env.VERCEL_GIT_COMMIT_REF === EXPERT_BRANCH;
export const previewDeepSeekKey = env => isExpertPreview(env) ? env.DEEPSEEK_API_KEY?.trim() : undefined;

export function expertQuestion(mode, id) {
  if (typeof mode !== 'string' || typeof id !== 'string') return null;
  const activity = studyActivity(mode);
  if (!activity || !Object.hasOwn(EXPERT_PROMPTS, activity.subject)) return null;
  const item = textItem(mode, id);
  if (item?.level !== 3) return null;
  return { activity, item, lesson: LESSONS[activity.lesson] };
}

function validGrade(value) {
  return Number.isInteger(value?.score) && value.score >= 1 && value.score <= 100 &&
    typeof value.feedback === 'string' && value.feedback.trim().length > 0 && value.feedback.length <= 180;
}

function sign(key, { id, mode, item, answer, score, feedback }) {
  return createHmac('sha256', key)
    .update(JSON.stringify(['h2o:expert-deepseek:v1', id, mode, item, answer, score, feedback]))
    .digest('hex');
}

export function preserveExpertGrade(attempt, cleaned, key) {
  const grade = attempt.aiGrade;
  if (!key || !validGrade(grade) || !RECEIPT.test(grade.receipt ?? '') ||
      !expertQuestion(attempt.mode, attempt.item) || !validWrittenAnswer(attempt.answer)) return cleaned;
  const expected = sign(key, { ...attempt, score: grade.score, feedback: grade.feedback });
  if (!timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(grade.receipt, 'hex'))) return cleaned;
  return { ...cleaned, aiGrade: { score: grade.score, feedback: grade.feedback, receipt: grade.receipt },
    score: grade.score, correct: grade.score >= WRITTEN_PASS };
}

export async function evaluateExpert(request, question, key, fetchImpl = fetch) {
  const { activity, item, lesson } = question;
  const spec = writtenAnswerSpec(request.mode, item, 'es');
  const context = {
    asignatura: activity.subject,
    leccion: lesson.label,
    objetivo: activity.description,
    contexto: lesson.scene,
    teoria: lesson.guide,
    pregunta: spec.prompt,
    respuesta_modelo: spec.model,
    variantes_validas: spec.alternatives?.answers ?? [],
    distractores: item.choices.filter((_, index) => index !== item.correct).map(choice => choice.label),
    explicacion_del_catalogo: item.tip,
    respuesta_alumno: request.answer
  };
  const response = await fetchImpl(ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(7000),
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      thinking: { type: 'disabled' },
      response_format: { type: 'json_object' },
      temperature: 0,
      max_tokens: 200,
      messages: [
        { role: 'system', content: EXPERT_PROMPTS[activity.subject] },
        { role: 'user', content: JSON.stringify(context) }
      ]
    })
  });
  if (!response.ok) throw new Error('DeepSeek unavailable');
  const choice = (await response.json()).choices?.[0];
  if (choice?.finish_reason !== 'stop') throw new Error('Incomplete evaluation');
  const grade = JSON.parse(choice.message?.content);
  if (!validGrade(grade)) throw new Error('Invalid evaluation');
  let { score, feedback } = grade;
  const local = gradeWrittenAnswer(request.mode, item, request.answer);
  const literal = request.mode.startsWith('ortografia-') || request.mode === 'tildes-aplicar' ||
    request.mode === 'tildes-identificar' && item.id === '18' ||
    request.mode === 'frases-aplicar' && ['8', '17'].includes(item.id);
  if (local.score === 100) {
    if (score !== 100) feedback = 'Tu respuesta cumple lo que pide la pregunta.';
    score = 100;
  } else if (literal && !local.correct && score >= WRITTEN_PASS) {
    score = local.score;
    feedback = 'Fíjate en cómo está escrita la respuesta modelo.';
  }
  feedback = feedback.trim();
  return { score, feedback, receipt: sign(key, { ...request, score, feedback }) };
}
