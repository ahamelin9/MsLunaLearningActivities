#!/usr/bin/env node
// Main idea check (GAME-10a, GAME-10b, GAME-10d): holds Boat Race's passages
// to their writing rules, each level to its own numbers. No browser. Exits 1
// if anything breaks one.
//
//   node .claude/skills/know-how/main-idea-check.mjs                 # this tree
//   node .claude/skills/know-how/main-idea-check.mjs <level1.ts> <level2.ts>   # other copies of the data
//
// Level 1 is 3rd grade (src/data/grade34/mainIdea.ts), Level 2 is 4th grade
// (src/data/grade34/mainIdeaLevel2.ts). The rules (GAME.md, GAME-10a,
// GAME-10b, GAME-10d and the epic's "Decided" lines):
// - at least 20 passages a level, each id once across both, each with its emoji;
// - Level 1: 4 to 6 sentences, none over 14 words, 11 a sentence or fewer on
//   average, and a Flesch-Kincaid grade of 4.5 or under;
// - Level 2: 5 or 6 sentences, none over 16 words, 13 a sentence or fewer on
//   average, a Flesch-Kincaid grade from 3.5 to 6 for each passage, and from
//   4 to 5.5 for the level as a whole (real 4th-grade reading);
// - every sentence ends in . ! or ? (the grade counts syllables by vowel
//   groups, a rough count: it reads the bee sample as 4.1 where the usual
//   tools say 3.9);
// - both questions, "mostly about" and "best title", each with 4 choices:
//   exactly one right, and one each of too small (detail), too big (big) and
//   not said (notSaid); no choice twice in a passage (letter case and spaces
//   aside);
// - GAME-10b's three sentences: the main idea, the off-topic one and the near
//   one, each a sentence within the level's longest, none of them one of the
//   passage's own sentences, and the off-topic and near ones different.
// A self-test plants one bad passage per rule first, and fails if a rule lets
// its bad passage through, so a rule that stops working fails too.

import { build } from 'esbuild';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const level1File = resolve(process.argv[2] ?? join(repo, 'src/data/grade34/mainIdea.ts'));
const level2File = resolve(process.argv[3] ?? join(repo, 'src/data/grade34/mainIdeaLevel2.ts'));

const out = mkdtempSync(join(tmpdir(), 'main-idea-check-'));
const entry = join(out, 'entry.ts');
writeFileSync(
  entry,
  `export { MAIN_IDEA_PASSAGES } from ${JSON.stringify(level1File)};\nexport { MAIN_IDEA_LEVEL_2 } from ${JSON.stringify(level2File)};\n`
);
await build({
  entryPoints: [entry],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(out, 'bundle.mjs'),
  alias: { '@': join(repo, 'src') },
  logLevel: 'error'
});
const { MAIN_IDEA_PASSAGES, MAIN_IDEA_LEVEL_2 } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

const AT_LEAST = 20;
const LEVELS = {
  1: { name: 'Level 1 (3rd grade)', sentences: [4, 6], longest: 14, average: 11, grade: [-Infinity, 4.5] },
  2: { name: 'Level 2 (4th grade)', sentences: [5, 6], longest: 16, average: 13, grade: [3.5, 6], mean: [4, 5.5] }
};
const QUESTIONS = { about: 'mostly about', title: 'best title' };
const KINDS = ['right', 'detail', 'big', 'notSaid'];
const EXTRAS = { mainIdea: 'main idea', offTopic: 'off-topic sentence', near: 'near sentence' };

const wordsOf = text => text.split(/\s+/).map(w => w.replace(/[^a-zA-Z0-9’']/g, '')).filter(Boolean);
const keyOf = text => (text ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

/** A rough syllable count: vowel groups, less a silent final e (the usual heuristic). */
function syllables(word) {
  let w = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (/^\d+$/.test(w)) return w.length;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  return Math.max(1, w.match(/[aeiouy]{1,2}/g)?.length ?? 0);
}

/** The passage's numbers: words a sentence, the longest, and its Flesch-Kincaid grade. */
function measure(p) {
  const lines = (p.lines ?? []).map(l => l.text ?? '');
  const counts = lines.map(l => wordsOf(l).length);
  const words = counts.reduce((a, b) => a + b, 0);
  const syl = lines.flatMap(wordsOf).reduce((a, w) => a + syllables(w), 0);
  const average = lines.length ? words / lines.length : 0;
  const grade = words ? 0.39 * average + 11.8 * (syl / words) - 15.59 : 0;
  return { lines, counts, average, longest: Math.max(0, ...counts), grade };
}

/** Every rule one passage breaks at `level`, as [rule, detail]. */
function passageBreaks(p, level) {
  const rules = LEVELS[level];
  const breaks = [];
  const { lines, counts, average, grade } = measure(p);
  if (!p.emoji) breaks.push(['emoji', 'no emoji']);
  if (lines.length < rules.sentences[0] || lines.length > rules.sentences[1]) {
    breaks.push(['sentences', `${lines.length} sentences, wants ${rules.sentences[0]}–${rules.sentences[1]}`]);
  }
  lines.forEach((l, i) => {
    if (!/[.!?]$/.test(l.trim())) breaks.push(['ending', `"${l}" doesn't end in . ! or ?`]);
    if (counts[i] > rules.longest) breaks.push(['longest', `${counts[i]} words, over ${rules.longest}: "${l}"`]);
  });
  if (average > rules.average) breaks.push(['average', `${average.toFixed(1)} words a sentence, over ${rules.average}`]);
  if (grade > rules.grade[1]) breaks.push(['grade', `Flesch-Kincaid ${grade.toFixed(1)}, over ${rules.grade[1]}`]);
  if (grade < rules.grade[0]) breaks.push(['grade', `Flesch-Kincaid ${grade.toFixed(1)}, under ${rules.grade[0]}`]);

  const seen = new Map();
  for (const [ask, name] of Object.entries(QUESTIONS)) {
    const choices = p[ask];
    if (!Array.isArray(choices) || choices.length === 0) {
      breaks.push(['question', `no "${name}" question`]);
      continue;
    }
    if (choices.length !== 4) breaks.push(['four', `"${name}" has ${choices.length} choices, wants 4`]);
    const rights = choices.filter(c => c.kind === 'right').length;
    if (rights !== 1) breaks.push(['right', `"${name}" has ${rights} right answers, wants exactly 1`]);
    for (const kind of KINDS.slice(1)) {
      const n = choices.filter(c => c.kind === kind).length;
      if (n !== 1) breaks.push(['kinds', `"${name}" has ${n} "${kind}" choices, wants 1`]);
    }
    for (const c of choices) {
      if (!KINDS.includes(c.kind)) breaks.push(['kinds', `"${c.text}" is a "${c.kind}", not one of ${KINDS.join(', ')}`]);
      const key = keyOf(c.text);
      if (!key) breaks.push(['duplicate', `an empty choice in "${name}"`]);
      else if (seen.has(key)) breaks.push(['duplicate', `"${c.text}" is a choice twice (${seen.get(key)} and ${name})`]);
      else seen.set(key, name);
    }
  }

  // GAME-10b: the main idea, and the two sentences that aren't the passage's own
  const own = new Set(lines.map(keyOf));
  for (const [field, name] of Object.entries(EXTRAS)) {
    const text = p[field]?.text;
    if (typeof text !== 'string' || !text.trim()) {
      breaks.push(['extras', `no ${name}`]);
      continue;
    }
    if (!/[.!?]$/.test(text.trim())) breaks.push(['extras', `the ${name} "${text}" doesn't end in . ! or ?`]);
    const n = wordsOf(text).length;
    if (n > rules.longest) breaks.push(['extras', `the ${name} is ${n} words, over ${rules.longest}: "${text}"`]);
    if (field !== 'mainIdea' && own.has(keyOf(text))) breaks.push(['extras', `the ${name} is one of the passage's own sentences: "${text}"`]);
  }
  if (p.offTopic?.text && keyOf(p.offTopic.text) === keyOf(p.near?.text)) {
    breaks.push(['extras', 'the off-topic and near sentences are the same']);
  }
  return breaks;
}

// ---- the self-test: one bad passage per rule, each must be caught by it
const good = {
  id: 'self-test',
  emoji: '🐝',
  lines: [
    { text: 'Bees are busy helpers in a garden.' },
    { text: 'They fly from flower to flower to drink a sweet juice called nectar.' },
    { text: 'As they move, they carry yellow pollen from one flower to the next.' },
    { text: 'The pollen helps the plants make fruit and seeds.' },
    { text: 'Without bees, we would have fewer apples, berries, and pumpkins.' }
  ],
  about: [
    { text: 'how bees help plants make fruit and seeds', kind: 'right' },
    { text: 'the yellow color of pollen', kind: 'detail' },
    { text: 'all the animals that live on a farm', kind: 'big' },
    { text: 'how to make honey at home', kind: 'notSaid' }
  ],
  title: [
    { text: 'Busy Garden Helpers', kind: 'right' },
    { text: 'Yellow Dust', kind: 'detail' },
    { text: 'All About Animals', kind: 'big' },
    { text: 'My Trip to the Zoo', kind: 'notSaid' }
  ],
  mainIdea: { text: 'Bees help plants make fruit and seeds.' },
  offTopic: { text: 'My brother likes to ride his red bike.' },
  near: { text: 'Some bees can sting when they feel scared.' }
};
const copy = () => structuredClone(good);
const PLANTED = [
  [1, 'sentences', 'three sentences', p => { p.lines = p.lines.slice(0, 3); }],
  [1, 'sentences', 'seven sentences', p => { p.lines = [...p.lines, { text: 'Bees live in hives.' }, { text: 'A hive is their home.' }]; }],
  [2, 'sentences', 'four sentences at Level 2', p => { p.lines = p.lines.slice(0, 4); }],
  [1, 'ending', 'a sentence with no full stop', p => { p.lines[0].text = 'Bees are busy helpers in a garden'; }],
  [1, 'longest', 'a sentence of 15 words', p => { p.lines[3].text = 'The pollen helps the plants in the garden make lots of fruit and new seeds.'; }],
  [2, 'longest', 'a sentence of 17 words at Level 2', p => { p.lines[3].text = 'The yellow pollen helps all of the plants in the garden make lots of fruit and new seeds.'; }],
  [1, 'average', 'sentences averaging 12 words', p => { p.lines = p.lines.map(() => ({ text: 'One two three four five six seven eight nine ten eleven twelve.' })); }],
  [2, 'average', 'sentences averaging 14 words at Level 2', p => { p.lines = p.lines.map(() => ({ text: 'One two three four five six seven eight nine ten eleven twelve thirteen fourteen.' })); }],
  [1, 'grade', 'long words (a high Flesch-Kincaid grade)', p => { p.lines[0].text = 'Honeybees are industrious pollinators in agricultural communities.'; }],
  [2, 'grade', 'very easy words at Level 2 (a low grade)', p => { p.lines = p.lines.map(() => ({ text: 'A bee can fly to a red rose.' })); }],
  [1, 'question', 'no "best title" question', p => { delete p.title; }],
  [1, 'four', 'three choices', p => { p.about = p.about.slice(0, 3); }],
  [1, 'right', 'no right answer', p => { p.about[0].kind = 'detail'; }],
  [1, 'right', 'two right answers', p => { p.title[3].kind = 'right'; }],
  [1, 'kinds', 'two too-small choices and no too-big one', p => { p.about[2].kind = 'detail'; }],
  [1, 'duplicate', 'a choice twice', p => { p.title[2].text = 'yellow  dust'; }],
  [1, 'duplicate', 'a choice in both questions', p => { p.title[3].text = 'How to make honey at home'; }],
  [1, 'extras', 'no main idea', p => { delete p.mainIdea; }],
  [1, 'extras', 'no off-topic sentence', p => { delete p.offTopic; }],
  [1, 'extras', 'no near sentence', p => { p.near = { text: '' }; }],
  [1, 'extras', 'an off-topic sentence that is the passage’s own', p => { p.offTopic.text = 'The pollen helps the plants make fruit and seeds.'; }],
  [1, 'extras', 'a near sentence that is the passage’s own', p => { p.near.text = 'Bees are busy helpers  in a garden.'; }],
  [1, 'extras', 'the same off-topic and near sentence', p => { p.near.text = p.offTopic.text; }],
  [1, 'extras', 'a near sentence of 15 words', p => { p.near.text = 'Some bees in the garden can sting you when they feel scared or very angry.'; }]
];

let failed = 0;
const ok = (pass, line) => {
  if (!pass) failed += 1;
  console.log(`${pass ? '✅' : '❌'} ${line}`);
};

for (const level of [1, 2]) {
  // the good sample is Level 1 writing; at Level 2 it reads too easy and short, so it's only planted at 1
  if (level === 2) continue;
  const breaks = passageBreaks(good, level);
  ok(breaks.length === 0, `self-test: the good passage passes${breaks.length ? ` (${breaks.map(b => b[1]).join('; ')})` : ''}`);
}
for (const [level, rule, what, plant] of PLANTED) {
  const p = copy();
  plant(p);
  const caught = passageBreaks(p, level).filter(([r]) => r === rule);
  ok(caught.length > 0, `self-test: ${what} fails "${rule}"${caught.length ? ` (${caught[0][1]})` : ' — it got through'}`);
}

// ---- the passages, level by level
const ids = new Set();
const counts = {};
for (const [level, passages] of [[1, MAIN_IDEA_PASSAGES ?? []], [2, MAIN_IDEA_LEVEL_2 ?? []]]) {
  const rules = LEVELS[level];
  console.log(`\n${rules.name}`);
  ok(passages.length >= AT_LEAST, `${passages.length} passages (at least ${AT_LEAST})`);
  counts[level] = passages.length;
  const grades = [];
  for (const p of passages) {
    const breaks = passageBreaks(p, level);
    if (ids.has(p.id)) breaks.push(['id', `id "${p.id}" twice`]);
    ids.add(p.id);
    const { lines, average, longest, grade } = measure(p);
    grades.push(grade);
    const numbers = `${lines.length} sentences, ${average.toFixed(1)} words a sentence, longest ${longest}, grade ${grade.toFixed(1)}`;
    ok(breaks.length === 0, `${p.id}: ${numbers}${breaks.length ? `\n     ${breaks.map(b => b[1]).join('\n     ')}` : ''}`);
  }
  if (rules.mean && grades.length) {
    const mean = grades.reduce((a, b) => a + b, 0) / grades.length;
    ok(mean >= rules.mean[0] && mean <= rules.mean[1], `the level's grade on average: ${mean.toFixed(2)} (wants ${rules.mean[0]} to ${rules.mean[1]})`);
  }
}

console.log(
  failed
    ? `\nSOME FAILED: ${failed}`
    : `\nALL PASS: ${counts[1]} passages at Level 1 and ${counts[2]} at Level 2, and the self-test caught all ${PLANTED.length} planted breaks`
);
process.exit(failed ? 1 : 0);
