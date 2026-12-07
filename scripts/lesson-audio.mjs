import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ENGLISH_BANK, describeEnglishAnswer } from '../public/english.js';
import { UNIT_ACTIVITIES, UNIT_LESSONS } from '../public/english-units.js';
import { EXAM_ACTIVITIES } from '../public/exams.js';

const clips = new Map();
const banks = [
  ...Object.entries(ENGLISH_BANK),
  ...Object.entries({ ...UNIT_ACTIVITIES, ...EXAM_ACTIVITIES }).map(([mode, activity]) => [mode, activity.bank])
];
const directory = new URL('../public/assets/english/', import.meta.url);
const clipUrl = name => new URL(`${name}.mp3`, directory);
const normalize = text => text.replace(/[.?!]$/, '');

function bind(name, text, lang, context) {
  assert.match(name, /^[a-z0-9-]+$/, context);
  assert.ok(text?.trim(), context);
  const clip = { name, text, lang };
  if (clips.has(name)) assert.deepEqual(clips.get(name), clip, context);
  else clips.set(name, clip);
}

let questions = 0;
for (const [mode, bank] of banks) {
  const listening = mode === 'listen' || UNIT_ACTIVITIES[mode]?.kind === 'listen' || EXAM_ACTIVITIES[mode]?.kind === 'listen';
  for (const card of bank) {
    const context = `${mode}/${card.id}`;
    const answer = describeEnglishAnswer(card, card.correct);
    assert.ok(answer, context);
    if (card.audio) bind(card.audio, card.prompt, 'en-GB', context);
    if (listening || card.listening) {
      assert.equal(card.solution, card.prompt, context);
      // The first to-be rounds use pictures. Text-only translation choices carry the whole meaning.
      if (card.translation && mode !== 'listen') assert.equal(normalize(answer), normalize(card.translation), context);
    } else {
      const completion = card.prompt?.startsWith('___') ? answer[0].toUpperCase() + answer.slice(1) : answer;
      const expected = card.prompt?.includes('___') ? card.prompt.replace('___', () => completion) : answer;
      assert.equal(card.solution, expected, context);
    }
    bind(card.reply, card.solution, 'en-GB', context);
    questions++;
  }
}

for (const lesson of Object.values(UNIT_LESSONS)) {
  if (lesson.reading) bind(lesson.reading.audio, lesson.reading.text.join(' '), 'es-ES', lesson.id);
}

if (process.argv.includes('--manifest')) {
  console.log(JSON.stringify([...clips.values()]));
} else {
  assert.deepEqual(readdirSync(directory).filter(name => name.endsWith('.mp3')).sort(), [...clips.keys()].map(name => name + '.mp3').sort());
  for (const { name, text, lang } of clips.values()) {
    const mp3 = readFileSync(clipUrl(name));
    // The title and language tags travel with each synthesized file.
    assert.equal(mp3.subarray(0, 3).toString(), 'ID3', name);
    assert.ok(mp3.includes(Buffer.from(text)) && mp3.includes(Buffer.from(lang)), name);
  }
  console.log(`${questions} preguntas, ${clips.size} audios y sus textos verificados.`);
}
