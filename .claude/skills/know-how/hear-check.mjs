#!/usr/bin/env node
// Sounds in words check (CUR-32, CUR-33): holds the Kindergarten lessons done by
// ear (`hearRounds` in src/data/lessonRounds.ts) and 1st grade's "Change a
// letter" (`changeRounds`) to one right answer each, by how
// every picture's word is really said, not how it's spelled. The sounds come
// from espeak, which Luna's own voice reads through. No browser. Exits 1 if
// anything breaks a rule.
//
//   node .claude/skills/know-how/hear-check.mjs            # this tree
//   node .claude/skills/know-how/hear-check.mjs <src-root> # another copy
//
// - each of the four lessons has at least 20 questions, none asked twice, each
//   with one right picture and two wrong;
// - putting sounds together: they are the word's own, all of them, in order;
//   three of them, as the ticket asks;
// - one sound: the right picture has it where it's asked about (first, last or
//   middle), and no wrong picture has it there, nor one a young ear mixes up
//   with it (b and p, s and sh); a middle sound only in words of three sounds;
// - what the child reads never has the word in it;
// - a changed letter: the two words are the same but for one sound, in the
//   place asked about, and the letter going in makes it; no wrong letter says
//   that sound, or one like it, or is the letter already there; the word it
//   starts from is the one on the tiles; no picture twice in a question.
// A self-test plants one bad question per rule first, so a rule that stops
// working fails too.

import { build } from 'esbuild';
import { phonemize } from 'phonemizer';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const root = resolve(process.argv[2] ?? repo);
const out = mkdtempSync(join(tmpdir(), 'hear-'));
await build({
  stdin: { contents: "export { READING_CURRICULUM } from './src/data/readingCurriculum';", resolveDir: root, loader: 'ts' },
  bundle: true, format: 'esm', platform: 'node', outfile: join(out, 'bundle.mjs'),
  loader: { '.scss': 'empty', '.css': 'empty' }, alias: { '@': join(root, 'src') },
  nodePaths: [join(repo, 'node_modules')], jsx: 'automatic', logLevel: 'error'
});
const { READING_CURRICULUM } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

/** Luna's name for a sound, as espeak writes it (after `split`). */
const IPA = { a: ['æ'], e: ['ɛ'], i: ['ɪ'], o: ['ɑ', 'ɔ'], u: ['ʌ'], c: ['k'], ck: ['k'], j: ['dʒ'], g: ['ɡ'], r: ['ɹ'], sh: ['ʃ'], ll: ['l'], x: ['k', 's'], ks: ['k', 's'] };
const ALIKE = ['b p', 'd t', 'ɡ k', 'f v', 'm n', 'ɛ ɪ', 's ʃ', 'ɹ w'].map(p => p.split(' '));
const alike = (a, b) => a === b || ALIKE.some(p => p.includes(a) && p.includes(b));
/** One entry a sound: no stress or length marks, and j's two letters kept together. */
const split = ipa => ipa.replace(/[ˈˌː\s]/g, '').match(/dʒ|tʃ|eɪ|aɪ|oʊ|aʊ|ɔɪ|./gu) ?? [];
const said = new Map();
const saidAs = async word => said.get(word) ?? (said.set(word, split((await phonemize(word, 'en-us')).join(' '))), said.get(word));

async function breaksOf(q) {
  const breaks = [], no = why => breaks.push(`${q.id}: ${why}`);
  const right = q.options.filter(o => o.isCorrect), wrong = q.options.filter(o => !o.isCorrect);
  if (right.length !== 1 || right[0].word !== q.word || wrong.length !== 2) no(`${right.length} right and ${wrong.length} wrong pictures, wants 1 and 2`);
  const word = await saidAs(q.word);
  if (new RegExp(`\\b${q.word}\\b`, 'i').test(q.prompt)) no(`its question has "${q.word}" in it`);
  if (q.ask === 'blend') {
    const spelled = q.sounds.flatMap(s => (s === 'o' ? [word[1]].filter(v => IPA.o.includes(v)) : IPA[s] ?? [s]));
    if (spelled.join(' ') !== word.join(' ')) no(`Luna says ${q.sounds.join(' ')}, and "${q.word}" is ${word.join(' ')}`);
    if (q.sounds.length !== 3) no(`"${q.word}" has ${q.sounds.length} sounds, wants 3`);
    for (const o of wrong) if ((await saidAs(o.word)).join() === word.join()) no(`"${o.word}" sounds the same as "${q.word}"`);
    return breaks;
  }
  if (q.sounds.length !== 1) no(`asks for ${q.sounds.length} sounds, wants 1`);
  // "x" is two sounds, heard as one at the end of "fox"
  const heard = IPA[q.sounds[0]] ?? [q.sounds[0]];
  const at = s => (q.ask === 'first' ? s[0] : q.ask === 'last' ? s[s.length - 1] : s[1]);
  if (!heard.includes(at(word))) no(`asks for ${q.sounds[0]}, and "${q.word}" has ${at(word)} there`);
  for (const o of wrong) {
    const there = at(await saidAs(o.word));
    if (heard.some(h => alike(h, there))) no(`asks for ${q.sounds[0]}, and the wrong "${o.word}" has ${there} there`);
  }
  if (q.ask === 'middle') for (const o of q.options) {
    const s = await saidAs(o.word);
    if (s.length !== 3 && !(s.length === 4 && /x$/.test(o.word))) no(`"${o.word}" has ${s.length} sounds, so its middle isn't one`);
  }
  return breaks;
}

async function changeBreaks(q) {
  const breaks = [], no = why => breaks.push(`${q.id}: ${why}`);
  const right = q.options.filter(o => o.isCorrect), wrong = q.options.filter(o => !o.isCorrect);
  if (right.length !== 1 || wrong.length !== 2) no(`${right.length} right and ${wrong.length} wrong letters, wants 1 and 2`);
  const old = q.tiles.map(t => t.text), letters = l => old.map((t, i) => (i === q.at ? l : t)).join('');
  if (old.join('') !== q.from) no(`its tiles spell "${old.join('')}", not "${q.from}"`);
  if (letters(right[0].letter) !== q.word) no(`its letter makes "${letters(right[0].letter)}", not "${q.word}"`);
  const a = await saidAs(q.from), b = await saidAs(q.word);
  const place = /first/.test(q.prompt) ? 0 : /last/.test(q.prompt) ? a.length - 1 : 1;
  const differ = a.length === b.length ? a.map((s, i) => (s === b[i] ? -1 : i)).filter(i => i >= 0) : [];
  // "truck": its first tile is two sounds
  if (differ.length !== 1 || (differ[0] !== place && !(old[0].length > 1 && differ[0] === 2 && place === 1))) no(`"${q.from}" is ${a.join(' ')} and "${q.word}" ${b.join(' ')}: wants one sound changed, in the place asked`);
  if (new RegExp(`\\b${q.word}\\b`, 'i').test(q.prompt)) no(`its question has "${q.word}" in it`);
  const words = (q.speechPrompt.toLowerCase().match(/[a-z]+/g) ?? []);
  if (!words.includes(q.from) || !words.includes(q.word)) no(`Luna never says both words`);
  for (const o of wrong) {
    if (o.letter === old[q.at]) no(`offers "${o.letter}", which is already there`);
    for (const s of IPA[o.letter] ?? [o.letter]) if (alike(s, b[differ[0]])) no(`the wrong "${o.letter}" says ${s}, like "${q.word}"`);
  }
  return breaks;
}

// ---- each rule must catch its fault ----
const pic = (word, isCorrect = false) => ({ id: word, word, imageEmoji: '', isCorrect });
const ask = (a, word, sounds, ...wrong) => ({ id: `${a} ${word}`, ask: a, word, sounds, prompt: 'Which one?', options: [pic(word, true), ...wrong.map(w => pic(w))] });
const planted = [
  [/wants 1 and 2/, ask('first', 'cat', ['c'], 'dog')],
  [/in it/, { ...ask('first', 'cat', ['c'], 'dog', 'sun'), prompt: 'Which one is the cat?' }],
  [/Luna says/, ask('blend', 'cat', ['c', 'o', 't'], 'dog', 'sun')],
  [/wants 3/, ask('blend', 'fox', ['f', 'o', 'k', 's'], 'dog', 'sun')],
  [/sounds the same/, ask('blend', 'sun', ['s', 'u', 'n'], 'son', 'cat')],
  [/has k there/, ask('first', 'cat', ['s'], 'dog', 'pig')],
  [/wrong "kid"/, ask('first', 'cat', ['c'], 'kid', 'sun')],
  [/wrong "web"/, ask('last', 'cup', ['p'], 'web', 'sun')],
  [/wrong "mug"/, ask('middle', 'sun', ['u'], 'mug', 'cat')],
  [/its middle/, ask('middle', 'sun', ['u'], 'lemon', 'cat')]
];
const change = (from, at, letter, word, wrong, prompt = 'Change the first letter') => ({ id: `${from} ${word}`, from, word, at, prompt, speechPrompt: `This says ${from}. Make ${word}!`, tiles: from.split('').map(text => ({ text })), options: [{ letter, isCorrect: true }, ...wrong.map(l => ({ letter: l, isCorrect: false }))] });
const plantedChanges = [
  [/wants 1 and 2/, change('cat', 0, 'h', 'hat', ['b'])],
  [/not "hat"/, change('cat', 0, 'b', 'hat', ['m', 's'])],
  [/one sound changed/, change('cat', 0, 'h', 'hat', ['m', 's'], 'Change the last letter')],
  [/one sound changed/, change('cow', 0, 'l', 'low', ['m', 's'])],
  [/in it/, change('cat', 0, 'h', 'hat', ['m', 's'], 'Change the first letter to make hat')],
  [/already there/, change('cat', 0, 'h', 'hat', ['c', 's'])],
  [/the wrong "p"/, change('cat', 0, 'b', 'bat', ['p', 's'])]
];
const missed = [];
for (const [want, q] of planted) if (!(await breaksOf(q)).some(b => want.test(b))) missed.push(String(want));
for (const [want, q] of plantedChanges) if (!(await changeBreaks(q)).some(b => want.test(b))) missed.push('changed: ' + want);
missed.push(...(await changeBreaks(change('cat', 0, 'h', 'hat', ['m', 's']))).map(b => 'a fair one: ' + b));
for (const q of [ask('blend', 'duck', ['d', 'u', 'ck'], 'dog', 'sun'), ask('middle', 'fox', ['o'], 'cat', 'sun'), ask('last', 'fish', ['sh'], 'cat', 'sun')])
  missed.push(...(await breaksOf(q)).map(b => 'a fair one: ' + b));
console.log(missed.length ? `❌ self-test: ${missed.join(' | ')}` : `✅ self-test: ${planted.length + plantedChanges.length} planted faults caught`);

// ---- the lessons ----
const breaks = [], counts = [];
const lessons = Object.values(READING_CURRICULUM).flat().flatMap(s => s.lessons).filter(l => l.questions.some(q => q.type === 'hear-sounds'));
if (lessons.length !== 4) breaks.push(`${lessons.length} lessons by ear, wants 4`);
for (const l of lessons) {
  if (l.questions.length < 20) breaks.push(`${l.id}: ${l.questions.length} questions, wants 20`);
  if (new Set(l.questions.map(q => q.id)).size !== l.questions.length) breaks.push(`${l.id}: a question twice`);
  for (const q of l.questions) breaks.push(...(await breaksOf(q)));
  counts.push(`${l.title} ${l.questions.length}`);
}
const changes = Object.values(READING_CURRICULUM).flat().flatMap(s => s.lessons).filter(l => l.questions.some(q => q.type === 'change-sound'));
if (changes.length !== 3) breaks.push(`${changes.length} lessons that change a letter, wants 3`);
for (const l of changes) {
  if (l.questions.length < 20) breaks.push(`${l.id}: ${l.questions.length} questions, wants 20`);
  if (new Set(l.questions.map(q => q.id)).size !== l.questions.length) breaks.push(`${l.id}: a question twice`);
  for (const q of l.questions) breaks.push(...(await changeBreaks(q)));
  counts.push(`${l.title} ${l.questions.length}`);
}
for (const b of breaks) console.log('❌ ' + b);
console.log(`${counts.join(', ')}; ${said.size} words heard`);
console.log(breaks.length || missed.length ? `${breaks.length + missed.length} broken` : 'ALL PASS');
process.exitCode = breaks.length || missed.length ? 1 : 0;
