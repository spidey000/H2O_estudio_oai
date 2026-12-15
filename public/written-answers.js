import { EXPERT_TEXT_SUBJECTS } from './expert-feedback.js';
import { WRITTEN_ALTERNATIVES } from './written-alternatives.js';

export const WRITTEN_LIMIT = 280;
export const WRITTEN_PASS = 75;

export const isWrittenQuestion = (mode, item) => item?.level === 3 && !mode.startsWith('exam-');
export const isWrittenPractice = (round, item) => isWrittenQuestion(round.mode, item) &&
  !(round.settings?.choicePractice && item.choices);
export const isAiExpertSubject = subject => EXPERT_TEXT_SUBJECTS.includes(subject);
export const validWrittenDraft = value => typeof value === 'string' && value.length <= WRITTEN_LIMIT;
export const validWrittenAnswer = value => validWrittenDraft(value) && Boolean(value.trim());

const strictWords = /^(ortografia|tildes|frases-identificar)/;
const accentsMatter = /^(ortografia|tildes|frases)/;
const punctuationMatters = mode => mode === 'frases-aplicar';
const listeningMode = (mode, item) => mode === 'listen' || mode.endsWith('-escucha') || mode.endsWith('-pronunciacion') || item.listening;

function normalize(text, mode) {
  let value = text.normalize('NFC').toLocaleLowerCase('es').replace(/[’‘]/g, "'");
  if (!accentsMatter.test(mode)) value = value.normalize('NFD').replace(/\u0301|\u0308/g, '').normalize('NFC');
  if (punctuationMatters(mode)) value = value.replace(/\s*([.¿?¡!,])\s*/g, '$1');
  else value = value.replace(/[^\p{L}\p{N}'\s-]/gu, ' ').replace(/-/g, ' ');
  return value.trim().replace(/\s+/g, ' ');
}

export function writtenAnswerSpec(mode, item, language = 'en') {
  const listening = listeningMode(mode, item);
  const blank = !listening && item.prompt?.includes('___');
  const model = blank ? item.choices[item.correct].label : item.solution;
  const alternatives = WRITTEN_ALTERNATIVES[mode]?.[item.id] ??
    (item.writtenAnswers ? { answers: item.writtenAnswers } : undefined);
  const instruction = listening ? 'Escribe en inglés lo que oyes.'
    : blank ? 'Escribe lo que falta en el hueco.'
    : item.words ? 'Escribe la frase en inglés.'
    : language === 'es' ? 'Escribe tu respuesta en castellano.' : 'Escribe tu respuesta en inglés.';
  return { model, alternatives, instruction, listening, blank, prompt: alternatives?.prompt ?? item.prompt };
}

function edits(left, right) {
  const rows = [Array.from({ length: right.length + 1 }, (_, index) => index)];
  for (let i = 1; i <= left.length; i++) {
    const row = [i];
    for (let j = 1; j <= right.length; j++) {
      const substitution = Number(left[i - 1] !== right[j - 1]);
      let value = Math.min(row[j - 1] + 1, rows[i - 1][j] + 1, rows[i - 1][j - 1] + substitution);
      if (i > 1 && j > 1 && left[i - 1] === right[j - 2] && left[i - 2] === right[j - 1]) {
        value = Math.min(value, rows[i - 2][j - 2] + 1);
      }
      row.push(value);
    }
    rows.push(row);
  }
  return rows.at(-1).at(-1);
}

function spellingScore(target, actual, mode, blank) {
  if (actual === target) return 100;
  const expected = target.split(' ');
  const received = actual.split(' ');
  const differences = edits(target, actual);
  const score = Math.max(1, Math.round(100 - 12.5 * differences));
  if (blank || strictWords.test(mode) || punctuationMatters(mode) || received.length !== expected.length) return Math.min(score, 74);
  const harmless = expected.every((word, index) => word === received[index] ||
    word.length >= 5 && word[0] === received[index]?.[0] &&
    !/\d/.test(word + received[index]) && edits(word, received[index]) === 1);
  return harmless ? score : Math.min(score, 74);
}

export function gradeWrittenAnswer(mode, item, answer) {
  const { model, alternatives, listening, blank } = writtenAnswerSpec(mode, item);
  const actual = normalize(answer, mode);
  const expected = [model, ...(alternatives?.answers ?? [])].map(text => normalize(text, mode));
  let score = actual ? Math.max(...expected.map(target => spellingScore(target, actual, mode, blank))) : 1;
  if (!listening && item.choices?.some(({ label }, index) => index !== item.correct && normalize(label, mode) === actual)) {
    score = Math.min(score, 74);
  }
  return { score, correct: score >= WRITTEN_PASS };
}

export const numericReviewScore = correct => correct ? 100 : 1;
