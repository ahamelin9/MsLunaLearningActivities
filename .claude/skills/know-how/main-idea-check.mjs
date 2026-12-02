#!/usr/bin/env node
// Main idea check (GAME-10a): holds River Race's passages
// (src/data/grade34/mainIdea.ts) to their writing rules. No browser. Exits 1
// if anything breaks one.
//
//   node .claude/skills/know-how/main-idea-check.mjs              # this tree
//   node .claude/skills/know-how/main-idea-check.mjs <mainIdea.ts> # another copy of the data
//
// The rules (GAME.md, GAME-10a and "Decided (2026-12-01…)"):
// - at least 20 passages, each id once, each with its emoji;
// - 4 to 6 sentences, each ending in . ! or ?;
// - no sentence over 14 words, and 11 words a sentence or fewer on average;
// - a Flesch-Kincaid grade of 4.5 or under (syllables counted by vowel groups,
//   a rough count: it reads the bee sample as 4.1 where the usual tools
//   say 3.9);
// - both questions, "mostly about" and "best title", each with 4 choices:
//   exactly one right, and one each of too small (detail), too big (big) and
//   not said (notSaid);
// - no choice twice in a passage (letter case and spaces aside).
// A self-test plants one bad passage per rule first, and fails if a rule lets
// its bad passage through, so a rule that stops working fails too.

import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const dataFile = resolve(process.argv[2] ?? join(repo, 'src/data/grade34/mainIdea.ts'));

const out = mkdtempSync(join(tmpdir(), 'main-idea-check-'));
await build({
  entryPoints: [dataFile],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(out, 'bundle.mjs'),
  alias: { '@': join(repo, 'src') },
  logLevel: 'error'
});
const { MAIN_IDEA_PASSAGES } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

const AT_LEAST = 20;
const SENTENCES = [4, 6];
const LONGEST = 14;
const AVERAGE = 11;
const GRADE = 4.5;
const QUESTIONS = { about: 'mostly about', title: 'best title' };
const KINDS = ['right', 'detail', 'big', 'notSaid'];

const wordsOf = text => text.split(/\s+/).map(w => w.replace(/[^a-zA-Z0-9’']/g, '')).filter(Boolean);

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

/** Every rule one passage breaks, as [rule, detail]. */
function passageBreaks(p) {
  const breaks = [];
  const { lines, counts, average, grade } = measure(p);
  if (!p.emoji) breaks.push(['emoji', 'no emoji']);
  if (lines.length < SENTENCES[0] || lines.length > SENTENCES[1]) {
    breaks.push(['sentences', `${lines.length} sentences, wants ${SENTENCES[0]}–${SENTENCES[1]}`]);
  }
  lines.forEach((l, i) => {
    if (!/[.!?]$/.test(l.trim())) breaks.push(['ending', `"${l}" doesn't end in . ! or ?`]);
    if (counts[i] > LONGEST) breaks.push(['longest', `${counts[i]} words, over ${LONGEST}: "${l}"`]);
  });
  if (average > AVERAGE) breaks.push(['average', `${average.toFixed(1)} words a sentence, over ${AVERAGE}`]);
  if (grade > GRADE) breaks.push(['grade', `Flesch-Kincaid ${grade.toFixed(1)}, over ${GRADE}`]);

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
      const key = (c.text ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (!key) breaks.push(['duplicate', `an empty choice in "${name}"`]);
      else if (seen.has(key)) breaks.push(['duplicate', `"${c.text}" is a choice twice (${seen.get(key)} and ${name})`]);
      else seen.set(key, name);
    }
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
  ]
};
const copy = () => structuredClone(good);
const PLANTED = [
  ['sentences', 'three sentences', p => { p.lines = p.lines.slice(0, 3); }],
  ['sentences', 'seven sentences', p => { p.lines = [...p.lines, { text: 'Bees live in hives.' }, { text: 'A hive is their home.' }]; }],
  ['ending', 'a sentence with no full stop', p => { p.lines[0].text = 'Bees are busy helpers in a garden'; }],
  ['longest', 'a sentence of 15 words', p => { p.lines[3].text = 'The pollen helps the plants in the garden make lots of fruit and new seeds.'; }],
  ['average', 'sentences averaging 12 words', p => { p.lines = p.lines.map(() => ({ text: 'One two three four five six seven eight nine ten eleven twelve.' })); }],
  ['grade', 'long words (a high Flesch-Kincaid grade)', p => { p.lines[0].text = 'Honeybees are industrious pollinators in agricultural communities.'; }],
  ['question', 'no "best title" question', p => { delete p.title; }],
  ['four', 'three choices', p => { p.about = p.about.slice(0, 3); }],
  ['right', 'no right answer', p => { p.about[0].kind = 'detail'; }],
  ['right', 'two right answers', p => { p.title[3].kind = 'right'; }],
  ['kinds', 'two too-small choices and no too-big one', p => { p.about[2].kind = 'detail'; }],
  ['duplicate', 'a choice twice', p => { p.title[2].text = 'yellow  dust'; }],
  ['duplicate', 'a choice in both questions', p => { p.title[3].text = 'How to make honey at home'; }]
];

let failed = 0;
const ok = (pass, line) => {
  if (!pass) failed += 1;
  console.log(`${pass ? '✅' : '❌'} ${line}`);
};

ok(passageBreaks(good).length === 0, `self-test: the good passage passes${passageBreaks(good).length ? ` (${passageBreaks(good).map(b => b[1]).join('; ')})` : ''}`);
for (const [rule, what, plant] of PLANTED) {
  const p = copy();
  plant(p);
  const caught = passageBreaks(p).filter(([r]) => r === rule);
  ok(caught.length > 0, `self-test: ${what} fails "${rule}"${caught.length ? ` (${caught[0][1]})` : ' — it got through'}`);
}

// ---- the passages
const passages = MAIN_IDEA_PASSAGES ?? [];
ok(passages.length >= AT_LEAST, `${passages.length} passages (at least ${AT_LEAST})`);
const ids = new Set();
for (const p of passages) {
  const breaks = passageBreaks(p);
  if (ids.has(p.id)) breaks.push(['id', `id "${p.id}" twice`]);
  ids.add(p.id);
  const { lines, average, longest, grade } = measure(p);
  const numbers = `${lines.length} sentences, ${average.toFixed(1)} words a sentence, longest ${longest}, grade ${grade.toFixed(1)}`;
  ok(breaks.length === 0, `${p.id}: ${numbers}${breaks.length ? `\n     ${breaks.map(b => b[1]).join('\n     ')}` : ''}`);
}

console.log(failed ? `\nSOME FAILED: ${failed}` : `\nALL PASS: ${passages.length} passages, and the self-test caught all ${PLANTED.length} planted breaks`);
process.exit(failed ? 1 : 0);
