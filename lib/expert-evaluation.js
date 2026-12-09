import { createHmac, timingSafeEqual } from 'node:crypto';
import { LESSONS, studyActivity, textItem } from '../public/curriculum.js';
import { ENGLISH_ACTIVITIES, ENGLISH_LESSON } from '../public/english.js';
import { EXERCISES, TABLES } from '../public/model.js';
import { validExpertFeedback } from '../public/expert-feedback.js';
import { gradeWrittenAnswer, isWrittenQuestion, numericReviewScore, validWrittenAnswer, writtenAnswerSpec, WRITTEN_PASS } from '../public/written-answers.js';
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
  const study = studyActivity(mode);
  const subject = study?.subject ?? 'ingles';
  const activity = study ?? (Object.hasOwn(ENGLISH_ACTIVITIES, mode) ? ENGLISH_ACTIVITIES[mode] : null);
  if (!activity || !Object.hasOwn(EXPERT_PROMPTS, subject)) return null;
  const item = textItem(mode, id);
  if (!isWrittenQuestion(mode, item)) return null;
  return { subject, activity, item, lesson: study ? LESSONS[study.lesson] : ENGLISH_LESSON };
}

function mathQuestion({ mode, table, factor, flipped, answer, level }) {
  if (level !== 3 || typeof mode !== 'string' || !Object.hasOwn(EXERCISES, mode) || !TABLES.includes(table) || !TABLES.includes(factor) ||
      typeof flipped !== 'boolean' || !Number.isInteger(answer) || answer < 0 || answer > 999) return null;
  const [left, right] = flipped ? [factor, table] : [table, factor];
  return { subject: 'matematicas', left, right, score: numericReviewScore(answer === left * right) };
}

export function expertQuestionFor(request) {
  return typeof request.answer === 'number' ? mathQuestion(request)
    : validWrittenAnswer(request.answer) ? expertQuestion(request.mode, request.item) : null;
}

function legacyGrade(grade) {
  return grade.errors === undefined && Number.isInteger(grade.score) && grade.score >= 1 && grade.score <= 100 &&
    typeof grade.feedback === 'string' && grade.feedback.trim().length > 0 && grade.feedback.length <= 180;
}

function sign(key, request, { score, feedback, errors }) {
  const { id, mode, item, answer, table, factor, flipped } = request;
  const parts = errors === undefined
    ? ['h2o:expert-deepseek:v1', id, mode, item, answer, score, feedback]
    : ['h2o:expert-deepseek:v2', id, mode, typeof answer === 'number' ? [table, factor, flipped] : item,
      answer, score, feedback, errors.map(({ error, whyWrong, correction, whyCorrect }) => [error, whyWrong, correction, whyCorrect])];
  return createHmac('sha256', key).update(JSON.stringify(parts)).digest('hex');
}

export function preserveExpertGrade(attempt, cleaned, key) {
  const grade = attempt.aiGrade;
  if (!key || !grade || !(validExpertFeedback(grade) || legacyGrade(grade)) ||
      typeof grade.receipt !== 'string' || !RECEIPT.test(grade.receipt) || !expertQuestionFor(attempt)) return cleaned;
  const expected = sign(key, attempt, grade);
  if (!timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(grade.receipt, 'hex'))) return cleaned;
  return { ...cleaned, aiGrade: { score: grade.score, feedback: grade.feedback, receipt: grade.receipt,
    ...(grade.errors ? { errors: grade.errors.map(({ error, whyWrong, correction, whyCorrect }) =>
      ({ error, whyWrong, correction, whyCorrect })) } : {}) },
    score: grade.score, correct: grade.score >= WRITTEN_PASS };
}

export async function evaluateExpert(request, question, key, fetchImpl = fetch) {
  const { subject, activity, item, lesson, left, right } = question;
  const spec = item && writtenAnswerSpec(request.mode, item, subject === 'ingles' ? 'en' : 'es');
  const context = item ? {
    asignatura: subject,
    leccion: lesson.label,
    objetivo: activity.description,
    contexto: item.scene ?? lesson.scene,
    teoria: lesson.guide,
    pregunta: spec.listening ? spec.instruction : spec.prompt ?? spec.instruction,
    tipo_de_respuesta: spec.listening ? 'Transcribe el audio' : spec.blank ? 'Completa el hueco'
      : item.words ? 'Reconstruye la frase' : 'Respuesta escrita',
    pista_visible: item.clue,
    lectura: item.passage,
    palabras_de_la_frase: item.words,
    transcripcion_del_audio: spec.listening ? item.prompt : undefined,
    respuesta_modelo: spec.model,
    variantes_validas: spec.alternatives?.answers ?? [],
    distractores: spec.listening ? [] : item.choices?.filter((_, index) => index !== item.correct).map(choice => choice.label) ?? [],
    explicacion_del_catalogo: item.tip,
    respuesta_alumno: request.answer
  } : {
    asignatura: subject,
    pregunta: `En el taller Stark hay ${left} grupos con ${right} piezas en cada uno. ¿Cuántas piezas hay?`,
    grupos: left,
    piezas_por_grupo: right,
    respuesta_modelo: left * right,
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
      max_tokens: 1100,
      messages: [
        { role: 'system', content: EXPERT_PROMPTS[subject] },
        { role: 'user', content: JSON.stringify(context) }
      ]
    })
  });
  if (!response.ok) throw new Error('DeepSeek unavailable');
  const choice = (await response.json()).choices?.[0];
  if (choice?.finish_reason !== 'stop') throw new Error('Incomplete evaluation');
  const grade = JSON.parse(choice.message?.content);
  if (!validExpertFeedback(grade)) throw new Error('Invalid evaluation');
  let { score, feedback, errors } = grade;
  if (!item) {
    if (score !== question.score) throw new Error('Invalid multiplication score');
  } else {
    const local = gradeWrittenAnswer(request.mode, item, request.answer);
    const literal = request.mode.startsWith('ortografia-') || request.mode === 'tildes-aplicar' ||
      request.mode === 'tildes-identificar' && item.id === '18' ||
      request.mode === 'frases-aplicar' && ['8', '17'].includes(item.id);
    if (subject !== 'ingles' && local.score === 100 && score !== 100) {
      score = 100;
      feedback = 'Tu respuesta cumple lo que pide la pregunta.';
      errors = [];
    } else if (literal && !local.correct && score >= WRITTEN_PASS) {
      score = local.score;
      if (!errors.length) {
        feedback = 'En esta pregunta importa cómo se escribe la respuesta.';
        errors = [{
          error: request.answer.trim(),
          whyWrong: 'Has escrito una forma que no aplica la regla de este ejercicio.',
          correction: spec.model,
          whyCorrect: item.tip
        }];
      }
    }
  }
  const result = { score, feedback: feedback.trim(), errors: errors.map(({ error, whyWrong, correction, whyCorrect }) =>
    ({ error, whyWrong, correction, whyCorrect })) };
  if (!validExpertFeedback(result)) throw new Error('Invalid correction');
  return { ...result, receipt: sign(key, request, result) };
}
