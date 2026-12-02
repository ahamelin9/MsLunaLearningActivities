// Comma Café check (GAME-13a): holds the sentences in
// src/data/grade34/commas.ts to their rules, through the game's own rule
// (games/CommaCafe/commaRules.ts), then deals plays of every level and holds
// the rounds to it too. Exits 1 if anything breaks one.
//
//   node .claude/skills/know-how/commas-check.mjs            # this tree
//   node .claude/skills/know-how/commas-check.mjs <src-root> # another copy
//
// Every sentence:
// - its list's items are marked, in [brackets], end to end, "and" (or "or")
//   before the last, and its commas as written are right, the comma before
//   "and" included (GAME.md, "Decided (2026-12-01…)": Luna's clip has it);
// - 4 to 9 words, a capital first, one end mark, no other marks;
// - a list of 3 or 4 items (level 1: 3), each one word, or "a", "an" or
//   "the" and a word (longer items and lists of two are GAME-13b's);
// - present tense: no "read", which the voice says as "reed" (BUG-22);
// - an id and a sentence no other has, and a picture.
// Each level has at least 20, and exactly one right answer under the rule:
// - level 1 ('pick'): two wrong choices, the same words with the commas
//   moved, each wrong, each keeping the comma before "and" as the right one
//   has it (so no wrong choice differs only there, and that comma is never
//   the clue), and all three different;
// - level 2 ('tap'): of every way to place commas in its gaps, the rule
//   accepts exactly two, the right commas with and without the one before
//   "and", and at least one comma is needed.
// Dealt plays: 20 rounds at each level, no sentence twice in a play, each
// pick round's three options with exactly one right, and "Read it to me"
// saying the sentence with its commas.
// A self-test plants one bad sentence per rule first, so a rule that stops
// working fails too.

import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const root = resolve(process.argv[2] ?? repo);

const out = mkdtempSync(join(tmpdir(), 'commas-check-'));
const entry = `
  export { COMMA_LEVELS } from ${JSON.stringify(join(root, 'src/data/grade34/commas.ts'))};
  export { parseList, commasOf, isRight } from ${JSON.stringify(join(root, 'src/apps/reading/games/CommaCafe/commaRules.ts'))};
  export { roundsFor } from ${JSON.stringify(join(root, 'src/apps/reading/games/CommaCafe/commaRounds.ts'))};
`;
await build({
  stdin: { contents: entry, resolveDir: repo, loader: 'ts' },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(out, 'bundle.mjs'),
  loader: { '.scss': 'empty', '.css': 'empty' },
  alias: { '@': join(root, 'src') },
  nodePaths: [join(repo, 'node_modules')],
  jsx: 'automatic',
  logLevel: 'error'
});
const { COMMA_LEVELS, parseList, commasOf, isRight, roundsFor } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

const PER_LEVEL = 20;
const WORDS = [4, 9];
const ITEMS = [3, 4];
/** a level whose lists are all one length */
const ITEMS_AT = { 1: [3, 3] };
const ARTICLES = new Set(['a', 'an', 'the']);
const PLAYS = 200;
const ROUNDS = 20;

const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));

/** Every rule one sentence breaks, in words. */
function problemsOf(level, s) {
  const bad = [];
  const list = parseList(s.marked);
  bad.push(...list.problems);
  const { words, items, must, either, written } = list;

  if (!s.id) bad.push('no id');
  if (!s.emoji?.trim()) bad.push('no picture');
  if (words.length < WORDS[0] || words.length > WORDS[1]) bad.push(`${words.length} words, not ${WORDS[0]} to ${WORDS[1]}`);
  if (!/^[A-Z]/.test(words[0] ?? '')) bad.push('no capital first');
  if (!/[.!?]$/.test(words.at(-1) ?? '')) bad.push('no end mark');
  words.forEach((w, i) => {
    const bare = i === words.length - 1 ? w.replace(/[.!?]$/, '') : w;
    if (!/^[A-Za-zé'’]+$/.test(bare)) bad.push(`a mark in "${w}"`);
  });
  if (/\bread\b/i.test(list.said)) bad.push('"read" (the voice says "reed")');

  const [low, high] = ITEMS_AT[level.level] ?? ITEMS;
  if (items.length < low || items.length > high) bad.push(`a list of ${items.length}, not ${low === high ? low : `${low} to ${high}`}`);
  for (const { first, last } of items) {
    const item = words.slice(first, last + 1).map(w => w.replace(/[.!?]$/, ''));
    const ok = item.length === 1 || (item.length === 2 && ARTICLES.has(item[0].toLowerCase()));
    if (!ok) bad.push(`the item "${item.join(' ')}" is more than a word, or "a", "an" or "the" and a word`);
  }
  if (either !== null && !written.includes(either)) bad.push('no comma before "and"');

  if (level.kind === 'pick') {
    const wrong = s.wrong ?? [];
    if (wrong.length !== 2) bad.push(`${wrong.length} wrong choices, not 2`);
    const choices = [list.said, ...wrong];
    if (new Set(choices).size !== choices.length) bad.push('two choices the same');
    for (const w of wrong) {
      const { words: ws, commas } = commasOf(w);
      if (ws.join(' ') !== words.join(' ')) bad.push(`"${w}" has other words than the right one`);
      if (isRight(list, commas)) bad.push(`"${w}" is right too`);
      if (either !== null && commas.includes(either) !== written.includes(either)) bad.push(`"${w}" treats the comma before "and" otherwise than the right one`);
    }
    const right = choices.filter(c => isRight(list, commasOf(c).commas)).length;
    if (right !== 1) bad.push(`${right} right choices, not 1`);
  } else {
    const gaps = words.length - 1;
    const accepted = [];
    for (let mask = 0; mask < 1 << gaps; mask += 1) {
      const set = [...Array(gaps).keys()].filter(g => mask & (1 << g));
      if (isRight(list, set)) accepted.push(set);
    }
    const expected = either === null ? [must] : [must, [...must, either]];
    if (accepted.length !== expected.length || !expected.every(e => accepted.some(a => sameSet(a, e)))) {
      bad.push(`the rule accepts ${accepted.length} ways to place its commas, not ${expected.length}`);
    }
    if (must.length === 0) bad.push('nothing needs a comma');
  }
  return bad;
}

/** Every rule the levels together break. */
function levelProblems(levels) {
  const bad = [];
  const ids = new Map();
  const said = new Map();
  for (const level of levels) {
    if (level.sentences.length < PER_LEVEL) bad.push(`level ${level.level}: ${level.sentences.length} sentences, not ${PER_LEVEL}`);
    for (const s of level.sentences) {
      if (ids.has(s.id)) bad.push(`level ${level.level}: the id "${s.id}" twice`);
      ids.set(s.id, true);
      const text = parseList(s.marked).said;
      if (said.has(text)) bad.push(`level ${level.level}: "${text}" twice`);
      said.set(text, true);
    }
  }
  return bad;
}

// ---- self-test: each rule catches one planted sentence
const PICK = { level: 1, kind: 'pick' };
const TAP = { level: 2, kind: 'tap' };
const good = { id: 'x', emoji: '🛒', marked: 'We buy [apples], [bread], and [milk].', wrong: ['We buy, apples bread, and milk.', 'We buy apples bread, and, milk.'] };
const plants = [
  ['a wrong choice that is right', PICK, { ...good, wrong: ['We buy apples, bread, and milk.', good.wrong[1]] }, /right too/],
  ['a wrong choice that differs only before "and"', PICK, { ...good, wrong: ['We buy apples, bread and milk.', good.wrong[1]] }, /right too|otherwise/],
  ['a wrong choice that drops the comma before "and"', PICK, { ...good, wrong: ['We buy, apples bread and milk.', good.wrong[1]] }, /otherwise/],
  ['a wrong choice with other words', PICK, { ...good, wrong: ['We get, apples bread, and milk.', good.wrong[1]] }, /other words/],
  ['one wrong choice', PICK, { ...good, wrong: [good.wrong[0]] }, /1 wrong choices/],
  ['two choices the same', PICK, { ...good, wrong: [good.wrong[0], good.wrong[0]] }, /the same/],
  ['commas written wrong', TAP, { ...good, marked: 'We buy [apples] [bread], and [milk].' }, /not right/],
  ['no comma before "and"', TAP, { ...good, marked: 'We buy [apples], [bread] and [milk].' }, /before "and"/],
  ['no "and" before the last item', TAP, { ...good, marked: 'We buy [apples], [bread], [milk].' }, /"and" or "or"/],
  ['words between items', TAP, { ...good, marked: 'We buy [apples], then [bread], and [milk].' }, /words between/],
  ['an item never closed', TAP, { ...good, marked: 'We buy [apples], [bread, and [milk].' }, /opens inside|never closes/],
  ['too many words', TAP, { ...good, marked: 'Every day we buy [apples], [bread], and [milk] at the shop.' }, /11 words, not 4 to 9/],
  // a list of three takes 4 words at least, so only a shorter list can be too short
  ['too few words', TAP, { ...good, marked: '[Jam] and [milk].' }, /3 words, not 4 to 9/],
  ['a list of two', TAP, { ...good, marked: 'We buy [apples] and [milk] today.' }, /list of 2/],
  ['a list of five', TAP, { ...good, marked: 'We buy [jam], [ham], [eggs], [bread], and [milk].' }, /list of 5/],
  ['a list of four at level 1', PICK, { ...good, marked: 'We buy [jam], [eggs], [bread], and [milk].', wrong: ['We buy, jam eggs, bread, and milk.', 'We buy jam eggs bread, and, milk.'] }, /list of 4, not 3/],
  ['a long item', TAP, { ...good, marked: 'We buy [apples], [brown bread], and [milk].' }, /brown bread/],
  ['no capital', TAP, { ...good, marked: 'we buy [apples], [bread], and [milk].' }, /capital/],
  ['no end mark', TAP, { ...good, marked: 'We buy [apples], [bread], and [milk]' }, /end mark/],
  ['past-tense "read"', TAP, { ...good, marked: 'We read [books], [maps], and [signs].' }, /read/],
  ['no picture', TAP, { ...good, emoji: '' }, /picture/]
];
let failed = false;
for (const [what, level, s, expect] of plants) {
  const found = problemsOf(level, s);
  const caught = found.some(p => expect.test(p));
  if (!caught) failed = true;
  console.log(`${caught ? '✅' : '❌'} self-test: catches ${what}${caught ? '' : ` (found: ${found.join('; ') || 'nothing'})`}`);
}
const goodBad = [...problemsOf(PICK, good), ...problemsOf(TAP, good)];
console.log(`${goodBad.length ? '❌' : '✅'} self-test: passes a sound sentence${goodBad.length ? ` (found: ${goodBad.join('; ')})` : ''}`);
if (goodBad.length) failed = true;
const sets = levelProblems([{ level: 1, kind: 'pick', sentences: [good, { ...good }] }]);
const setsCaught = sets.some(p => /twice/.test(p)) && sets.some(p => /not 20/.test(p));
console.log(`${setsCaught ? '✅' : '❌'} self-test: catches a level too short and a sentence twice`);
if (!setsCaught) failed = true;

// ---- the content
for (const level of COMMA_LEVELS) {
  let bad = 0;
  for (const s of level.sentences) {
    const found = problemsOf(level, s);
    if (found.length) {
      bad += 1;
      failed = true;
      console.log(`❌ level ${level.level} "${s.marked}": ${found.join('; ')}`);
    }
  }
  if (!bad) console.log(`✅ level ${level.level} (${level.kind}): all ${level.sentences.length} sentences keep the rules, each with one right answer`);
}
for (const p of levelProblems(COMMA_LEVELS)) {
  failed = true;
  console.log(`❌ ${p}`);
}
if (!levelProblems(COMMA_LEVELS).length) console.log(`✅ every level has at least ${PER_LEVEL}, no id or sentence twice`);

// ---- dealt plays
for (const level of COMMA_LEVELS) {
  const bad = new Set();
  for (let play = 0; play < PLAYS; play += 1) {
    const rounds = roundsFor(level.level, ROUNDS);
    if (rounds.length !== ROUNDS) bad.add(`a play of ${rounds.length}`);
    const ids = rounds.map(r => r.sentence.id);
    if (level.sentences.length >= ROUNDS && new Set(ids).size !== ids.length) bad.add('a sentence twice in a play');
    for (const r of rounds) {
      if (r.kind !== level.kind || r.level !== level.level) bad.add(`a ${r.kind} round of level ${r.level}`);
      if (r.readAloud.length !== 1 || r.readAloud[0].text !== r.list.said) bad.add(`"Read it to me" says ${JSON.stringify(r.readAloud)}`);
      if (r.list.words.some(w => w.includes(','))) bad.add('a word shown with its comma');
      if (r.kind === 'pick') {
        const right = r.options.filter(o => isRight(r.list, commasOf(o).commas));
        if (r.options.length !== 3 || new Set(r.options).size !== 3 || right.length !== 1 || right[0] !== r.list.said) {
          bad.add(`options ${JSON.stringify(r.options)}`);
        }
      }
    }
  }
  for (const b of bad) {
    failed = true;
    console.log(`❌ level ${level.level} dealt: ${b}`);
  }
  if (!bad.size) console.log(`✅ level ${level.level}: ${PLAYS} plays of ${ROUNDS} dealt, each round keeping the rule`);
}

console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
