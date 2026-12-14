// Comma Train's content check (GAME-13a, GAME-13b): holds the sentences in
// src/data/grade34/commas.ts to their rules, through the game's own rule
// (games/CommaTrain/commaRules.ts), then deals rounds of every level, with
// the comma before "and" needed and either way, and holds them to it too.
// Exits 1 if anything breaks one.
//
//   node .claude/skills/know-how/commas-check.mjs            # this tree
//   node .claude/skills/know-how/commas-check.mjs <src-root> # another copy
//
// Every sentence:
// - its list's things are marked, in [brackets], end to end, "and" (or "or")
//   before the last, and its commas as written are right, the comma before
//   "and" included (Luna's clip has it);
// - 4 to 14 words, a capital first, one end mark, no other marks;
// - its kind's list: one-word lists have 3 to 5 things, each one word or
//   "a", "an" or "the" and a word; longer lists 3 or 4 things, one at least
//   longer than that; two-thing sentences exactly 2, and no comma;
// - no "read", which the voice can say as "red" (BUG-22);
// - an id and a sentence no other has, and a picture.
// The rule, every way to place commas in a sentence's gaps: with the comma
// before "and" needed, it accepts only the commas as written; either way, it
// accepts those and those without that comma; a two-thing sentence, only no
// commas. Its "why" names every thing in the list, in order, with no
// capital but a name's (a list that starts the sentence loses its capital).
// Each kind has at least its count (24 one-word lists, 20 longer, 10 of two),
// and the lists are varied (Alex, 2026-12-11): at most half of a pool is
// three things ending the sentence, with at least VARIETY's count of lists
// of four or more, lists first, lists mid-sentence, "or" and questions.
// A round is 10 sentences (GAME-13f, Alex, 2026-12-13), and each level's mix
// is the one GAME-13f set, adding up to 10. Dealt rounds, at each level and
// with each setting: 10 sentences, mixed as the level says, none twice;
// level 1's three sentences with exactly one right under the setting, the
// two wrong ones with different mistakes when there are, and never only the
// comma before "and" missing when it's either way; level 4's train starting
// wrong, with a comma in it; "Read it to me" and the why as one part each.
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
  export { LISTS } from ${JSON.stringify(join(root, 'src/data/grade34/commas.ts'))};
  export * from ${JSON.stringify(join(root, 'src/apps/reading/games/CommaTrain/commaRules.ts'))};
  export { dealRound, LEVELS, SENTENCES_PER_ROUND } from ${JSON.stringify(join(root, 'src/apps/reading/games/CommaTrain/rounds.ts'))};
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
const R = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });
const { LISTS, parseList, commasOf, isRight, mistakeOf, rightCommas, itemText, whyOf, dealRound, LEVELS, SENTENCES_PER_ROUND, NAMES } = R;

const AT_LEAST = { words: 24, longer: 20, two: 10 };
const WORDS = [4, 14];
const ITEMS = { words: [3, 5], longer: [3, 4], two: [2, 2] };
// a pool's variety (Alex, 2026-12-11): at most half three things ending the
// sentence, and at least this many of each other shape
const VARIETY = {
  words: { four: 10, first: 4, middle: 4, or: 4, ask: 3 },
  longer: { four: 3, first: 3, middle: 2, or: 3, ask: 1 }
};
const ARTICLES = new Set(['a', 'an', 'the']);
const PLAYS = 150;

const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const isShort = item => item.length === 1 || (item.length === 2 && ARTICLES.has(item[0].toLowerCase()));

/** Every rule one sentence of a kind breaks, in words. */
function problemsOf(kind, s) {
  const bad = [];
  const list = parseList(s.marked);
  bad.push(...list.problems);
  const { words, items, must, last, written } = list;

  if (!s.id) bad.push('no id');
  if (!s.emoji?.trim()) bad.push('no picture');
  if (words.length < WORDS[0] || words.length > WORDS[1]) bad.push(`${words.length} words, not ${WORDS[0]} to ${WORDS[1]}`);
  if (!/^[A-Z]/.test(words[0] ?? '')) bad.push('no capital first');
  if (!/[.!?]$/.test(words.at(-1) ?? '')) bad.push('no end mark');
  words.forEach((w, i) => {
    const bare = i === words.length - 1 ? w.replace(/[.!?]$/, '') : w;
    if (!/^[A-Za-zé'’]+$/.test(bare)) bad.push(`a mark in "${w}"`);
  });
  if (/\bread\b/i.test(list.said)) bad.push('"read" (the voice can say "red")');

  const [low, high] = ITEMS[kind];
  if (items.length < low || items.length > high) bad.push(`a list of ${items.length}, not ${low === high ? low : `${low} to ${high}`}`);
  const things = items.map(({ first, last: end }) => words.slice(first, end + 1).map(w => w.replace(/[.!?]$/, '')));
  if (kind === 'words') {
    for (const t of things) if (!isShort(t)) bad.push(`the thing "${t.join(' ')}" is more than a word, or "a", "an" or "the" and a word`);
  }
  if (kind === 'longer' && things.every(isShort)) bad.push('no thing longer than a word, or "a", "an" or "the" and a word');
  if (last !== null && !written.includes(last)) bad.push('no comma before "and"');

  // the rule, every way to place its commas
  const gaps = words.length - 1;
  for (const rule of ['needed', 'either']) {
    const accepted = [];
    for (let mask = 0; mask < 1 << gaps; mask += 1) {
      const set = [...Array(gaps).keys()].filter(g => mask & (1 << g));
      if (isRight(list, set, rule)) accepted.push(set);
    }
    const expected = last === null ? [must] : rule === 'needed' ? [[...must, last]] : [must, [...must, last]];
    if (accepted.length !== expected.length || !expected.every(e => accepted.some(a => sameSet(a, e)))) {
      bad.push(`with the comma before "and" ${rule}, the rule accepts ${accepted.length} ways to place its commas, not ${expected.length}`);
    }
  }
  if (items.length === 2 && written.length) bad.push('two things, with a comma');

  // its why names every thing, in order, with no capital but a name's or a sentence's
  const why = whyOf(list);
  why.split(' ').forEach((w, i, all) => {
    if (i > 0 && /^[A-Z]/.test(w) && !/[.!?]$/.test(all[i - 1]) && !NAMES.has(w.replace(/[,.:]$/, ''))) bad.push(`its why says "${w}" with a capital`);
  });
  let at = 0;
  for (let k = 0; k < items.length; k += 1) {
    const found = why.indexOf(itemText(list, k), at);
    if (found < 0) bad.push(`its why leaves out "${itemText(list, k)}"`);
    else at = found;
  }
  return bad;
}

/** A sentence's shape: how many things, where its list sits, its joiner, a question. */
function shapeOf(s) {
  const l = parseList(s.marked);
  const first = l.items[0].first === 0;
  const end = l.items.at(-1).last === l.words.length - 1;
  return { n: l.items.length, first, end, middle: !first && !end, or: l.joiner === 'or', ask: l.words.at(-1).endsWith('?') };
}

/** Every rule the kinds together break. */
function setProblems(lists) {
  const bad = [];
  const ids = new Set();
  const said = new Set();
  for (const [kind, sentences] of Object.entries(lists)) {
    if (sentences.length < AT_LEAST[kind]) bad.push(`${kind}: ${sentences.length} sentences, not ${AT_LEAST[kind]}`);
    if (VARIETY[kind]) {
      const shapes = sentences.map(shapeOf);
      const plain = shapes.filter(h => h.n === 3 && h.end && !h.first && !h.or && !h.ask).length;
      if (plain > sentences.length / 2) bad.push(`${kind}: ${plain} of ${sentences.length} are three things ending the sentence, more than half`);
      const count = { four: shapes.filter(h => h.n >= 4).length, first: shapes.filter(h => h.first).length, middle: shapes.filter(h => h.middle).length, or: shapes.filter(h => h.or).length, ask: shapes.filter(h => h.ask).length };
      for (const [shape, least] of Object.entries(VARIETY[kind])) if (count[shape] < least) bad.push(`${kind}: ${count[shape]} of shape "${shape}", not ${least}`);
    }
    for (const s of sentences) {
      if (ids.has(s.id)) bad.push(`${kind}: the id "${s.id}" twice`);
      ids.add(s.id);
      const text = parseList(s.marked).said;
      if (said.has(text)) bad.push(`${kind}: "${text}" twice`);
      said.add(text);
    }
  }
  return bad;
}

// ---- self-test: each rule catches one planted sentence
const good = { id: 'x', emoji: '🛒', marked: 'We buy [apples], [bread], and [milk].' };
const longer = { id: 'y', emoji: '🥪', marked: 'We pack [a ham sandwich], [green grapes], and [cold milk].' };
const two = { id: 'z', emoji: '🍐', marked: 'I like [apples] and [pears].' };
const plants = [
  ['commas written wrong', 'words', { ...good, marked: 'We buy [apples] [bread], and [milk].' }, /not right/],
  ['no comma before "and"', 'words', { ...good, marked: 'We buy [apples], [bread] and [milk].' }, /before "and"/],
  ['no "and" before the last thing', 'words', { ...good, marked: 'We buy [apples], [bread], [milk].' }, /"and" or "or"/],
  ['words between things', 'words', { ...good, marked: 'We buy [apples], then [bread], and [milk].' }, /words between/],
  ['a thing never closed', 'words', { ...good, marked: 'We buy [apples], [bread, and [milk].' }, /opens inside|never closes/],
  ['too many words', 'longer', { ...longer, marked: 'Every day after school we pack [a big ham sandwich], [green grapes], and [cold milk].' }, /1[5-9] words, not 4 to 14/],
  ['too few words', 'two', { ...two, marked: '[Jam] and [milk].' }, /3 words, not 4 to 14/],
  ['a one-word list of two', 'words', { ...good, marked: 'We buy [apples] and [milk] today.' }, /list of 2/],
  ['a one-word list of six', 'words', { ...good, marked: 'We buy [jam], [ham], [eggs], [rice], [bread], and [milk].' }, /list of 6/],
  ['a capital in the why', 'words', { ...good, marked: '[Apples], [Bread], and [milk] are in the bag.' }, /"Bread," with a capital/],
  ['a long thing in a one-word list', 'words', { ...good, marked: 'We buy [apples], [brown bread], and [milk].' }, /brown bread/],
  ['a longer list with no longer thing', 'longer', { ...longer, marked: 'We pack [a sandwich], [grapes], and [milk].' }, /no thing longer/],
  ['a longer list of five', 'longer', { ...longer, marked: 'We pack [a ham sandwich], [grapes], [jam], [rice], and [milk].' }, /list of 5, not 3 to 4/],
  ['two things with a comma', 'two', { ...two, marked: 'I like [apples], and [pears].' }, /not right|with a comma/],
  ['three things as two', 'two', { ...two, marked: 'I like [apples], [plums], and [pears].' }, /list of 3, not 2/],
  ['no capital', 'words', { ...good, marked: 'we buy [apples], [bread], and [milk].' }, /capital/],
  ['no end mark', 'words', { ...good, marked: 'We buy [apples], [bread], and [milk]' }, /end mark/],
  ['"read"', 'words', { ...good, marked: 'We read [books], [maps], and [signs].' }, /read/],
  ['no picture', 'words', { ...good, emoji: '' }, /picture/]
];
let failed = false;
for (const [what, kind, s, expect] of plants) {
  const found = problemsOf(kind, s);
  const caught = found.some(p => expect.test(p));
  if (!caught) failed = true;
  console.log(`${caught ? '✅' : '❌'} self-test: catches ${what}${caught ? '' : ` (found: ${found.join('; ') || 'nothing'})`}`);
}
const goodBad = [...problemsOf('words', good), ...problemsOf('longer', longer), ...problemsOf('two', two)];
console.log(`${goodBad.length ? '❌' : '✅'} self-test: passes a sound sentence of each kind${goodBad.length ? ` (found: ${goodBad.join('; ')})` : ''}`);
if (goodBad.length) failed = true;
const sets = setProblems({ words: [good, { ...good }], longer: [longer], two: [two] });
const setsCaught = sets.some(p => /twice/.test(p)) && sets.some(p => /not 24/.test(p));
console.log(`${setsCaught ? '✅' : '❌'} self-test: catches a kind too short and a sentence twice`);
if (!setsCaught) failed = true;
// a pool all of one shape: three things ending the sentence
const same = setProblems({ words: Array.from({ length: 30 }, (_, i) => ({ ...good, id: `s${i}`, marked: `We buy [apples], [bread], and [jam${'s'.repeat(i)}].` })) });
const sameCaught = same.some(p => /more than half/.test(p)) && same.some(p => /shape "first"/.test(p));
console.log(`${sameCaught ? '✅' : '❌'} self-test: catches a pool all of one shape`);
if (!sameCaught) failed = true;
// the rule's mistakes, as hers names them
const g = parseList(good.marked);
const t = parseList(two.marked);
const l = parseList(longer.marked);
const mistakes = [
  ['the comma before "and" missing, needed', mistakeOf(g, [0 + 2], 'needed'), 'lastMissing'],
  ['the comma before "and" missing, either way', mistakeOf(g, [2], 'either'), null],
  ['a comma after "and"', mistakeOf(g, [2, 4], 'needed'), 'afterJoiner'],
  ['a comma before the first thing', mistakeOf(g, [1, 2, 3], 'needed'), 'extra'],
  ['a comma inside a thing', mistakeOf(l, [2, 3, 6, 8], 'needed'), 'inside'],
  ['some commas missing', mistakeOf(g, [], 'needed'), 'someMissing'],
  ['a comma between two things', mistakeOf(t, [2], 'needed'), 'twoThings']
];
for (const [what, got, want] of mistakes) {
  const ok = got === want;
  if (!ok) failed = true;
  console.log(`${ok ? '✅' : '❌'} self-test: ${what} is ${want ?? 'right'}${ok ? '' : ` (got ${got})`}`);
}

// ---- the content
for (const [kind, sentences] of Object.entries(LISTS)) {
  let bad = 0;
  for (const s of sentences) {
    const found = problemsOf(kind, s);
    if (found.length) {
      bad += 1;
      failed = true;
      console.log(`❌ ${kind} "${s.marked}": ${found.join('; ')}`);
    }
  }
  if (!bad) console.log(`✅ ${kind}: all ${sentences.length} sentences keep the rules, and the rule accepts only their commas`);
}
const setBad = setProblems(LISTS);
for (const p of setBad) {
  failed = true;
  console.log(`❌ ${p}`);
}
if (!setBad.length) console.log(`✅ each kind has its count (${Object.entries(AT_LEAST).map(([k, n]) => `${k} ${n}`).join(', ')}), no id or sentence twice`);

// ---- 10 a round, mixed as GAME-13f set (Alex, 2026-12-13)
const MIXES = { 1: { words: 5, longer: 3, two: 2 }, 2: { words: 10 }, 3: { longer: 8, two: 2 }, 4: { words: 4, longer: 4, two: 2 } };
const mixOf = m => JSON.stringify(Object.entries(m).sort(([a], [b]) => a.localeCompare(b)));
const mixBad = LEVELS.filter(l => mixOf(l.mix) !== mixOf(MIXES[l.level] ?? {}) || Object.values(l.mix).reduce((a, b) => a + b, 0) !== SENTENCES_PER_ROUND);
if (SENTENCES_PER_ROUND !== 10 || mixBad.length) {
  failed = true;
  console.log(`❌ a round of ${SENTENCES_PER_ROUND}, not 10, or a level's mix not GAME-13f's: ${mixBad.map(l => `level ${l.level} ${JSON.stringify(l.mix)}`).join('; ')}`);
} else console.log('✅ a round is 10 sentences, each level mixed as GAME-13f set');

// ---- dealt rounds
for (const level of LEVELS) {
  for (const rule of ['needed', 'either']) {
    const bad = new Set();
    for (let play = 0; play < PLAYS; play += 1) {
      const round = dealRound(level.level, rule);
      const { sentences } = round;
      if (sentences.length !== SENTENCES_PER_ROUND) bad.add(`a round of ${sentences.length}`);
      const ids = sentences.map(s => s.sentence.id);
      if (new Set(ids).size !== ids.length) bad.add('a sentence twice in a round');
      for (const [kind, n] of Object.entries(level.mix)) {
        const got = sentences.filter(s => s.kind === kind).length;
        if (got !== n) bad.add(`${got} of ${kind}, not ${n}`);
      }
      for (const s of sentences) {
        if (!LISTS[s.kind].some(x => x.id === s.sentence.id)) bad.add(`"${s.sentence.id}" isn't a ${s.kind}`);
        if (s.readAloud.length !== 1 || s.readAloud[0].text !== s.list.said) bad.add(`"Read it to me" says ${JSON.stringify(s.readAloud)}`);
        if (s.why.length !== 1 || s.why[0].text !== whyOf(s.list)) bad.add(`its why is ${JSON.stringify(s.why)}`);
        if (s.list.words.some(w => w.includes(','))) bad.add('a word shown with its comma');
        if (level.mode === 'pick') {
          const marks = s.options.map(o => ({ o, m: mistakeOf(s.list, commasOf(o).commas, rule), same: commasOf(o).words.join(' ') === s.list.words.join(' ') }));
          const right = marks.filter(x => !x.m);
          if (s.options.length !== 3 || new Set(s.options).size !== 3 || right.length !== 1 || right[0].o !== s.list.said || marks.some(x => !x.same)) {
            bad.add(`options ${JSON.stringify(s.options)}`);
          }
          const wrong = marks.filter(x => x.m);
          if (rule === 'either' && wrong.some(x => x.m === 'lastMissing')) bad.add('a wrong choice missing only the comma before "and", either way');
          if (wrong.length === 2 && wrong[0].m === wrong[1].m) {
            // the same mistake twice only when the sentence has no other
            const kinds = new Set(R.wrongWays(s.list, rule).map(w => w.mistake));
            if (kinds.size > 1) bad.add(`two wrong choices with the same mistake (${wrong[0].m}) in "${s.list.said}"`);
          }
        } else if (level.mode === 'fix') {
          if (!mistakeOf(s.list, s.start, rule)) bad.add(`"${s.list.said}" starts right`);
          if (!s.start.length) bad.add(`"${s.list.said}" starts with no commas`);
        } else if (s.start.length) bad.add(`a tap sentence starting with commas`);
        if (isRight(s.list, rightCommas(s.list), rule) !== true) bad.add('its own commas are wrong');
      }
    }
    for (const b of bad) {
      failed = true;
      console.log(`❌ level ${level.level}, the comma before "and" ${rule}: ${b}`);
    }
    if (!bad.size) console.log(`✅ level ${level.level}, the comma before "and" ${rule}: ${PLAYS} rounds dealt, each keeping the rule`);
  }
}

console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
