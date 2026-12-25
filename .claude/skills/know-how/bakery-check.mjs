// Sentence Bakery's content check (GAME-23b): holds the sentences in
// src/data/bakerySentences.ts to the rules at the top of that file. Exits 1 if
// anything breaks one.
//
//   node .claude/skills/know-how/bakery-check.mjs            # this tree
//   node .claude/skills/know-how/bakery-check.mjs <src-root> # another copy
//
// - 60 sentences in each of the six sets (three grades, two lengths), short
//   ones 3 or 4 words, longer ones 5 or 6;
// - none twice in the game, in any order of its words;
// - a capital first and no other but "I"; one end mark, last; no other marks;
//   no "Mom" or "Dad" as a name;
// - 13 to 17 in each set ask, each with who, what, where, when or how first;
//   an asking one ends in "?" and a telling one in ".";
// - a word is at most 12 letters and a sentence 32, so it fits on the belt;
// - one picture each;
// - every other right order that bakery-orders.mjs finds is in `alsoRight`,
//   and each one there is the same words with its own capital and end mark;
// - each treat in the case has Luna's line for it, with its name (GAME-23f).
// A self-test plants one fault per rule first, so a rule that stops working
// fails too.

import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VERBS, orderKey, otherOrders, parse } from './bakery-orders.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const root = resolve(process.argv[2] ?? repo);

const out = mkdtempSync(join(tmpdir(), 'bakery-check-'));
await build({
  stdin: {
    contents: `export { BAKERY_SENTENCES } from './src/data/bakerySentences';
      export { TREATS } from './src/apps/reading/games/SentenceBakery/treats';
      export { FRESH } from './src/apps/reading/games/SentenceBakery/lines';`,
    resolveDir: root, loader: 'ts'
  },
  bundle: true, format: 'esm', platform: 'node', outfile: join(out, 'bundle.mjs'), logLevel: 'error'
});
const { BAKERY_SENTENCES, TREATS, FRESH } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

const GRADES = ['kindergarten', 'grade1', 'grade2'];
const LENGTHS = { short: [3, 4], longer: [5, 6] };
const EACH = 60;
const ASKS = [13, 17];
const MAX_WORD = 12, MAX_LETTERS = 32;
const ASKING = new Set(['who', 'what', 'where', 'when', 'how']);
const NAMES = new Set(['Mom', 'Dad', 'Mommy', 'Daddy', 'Grandma', 'Grandpa']);

/** How a sentence, or one of its other orders, is written wrong. */
function writtenWrong(text) {
  const breaks = [];
  if (!/^[A-Z]/.test(text)) breaks.push('no capital first');
  if (!/[.?]$/.test(text)) breaks.push('no end mark last');
  const body = text.replace(/[.?]$/, '');
  if (/[^A-Za-z ]/.test(body)) breaks.push('a mark other than its end mark');
  if (/^ | $|  /.test(body)) breaks.push('a space too many');
  if (body.split(' ').slice(1).some(w => /[A-Z]/.test(w) && w !== 'I')) breaks.push('a capital past the first word');
  return breaks;
}

/** Every rule one sentence breaks by itself. */
function sentenceBreaks(s, length) {
  const breaks = writtenWrong(s.text);
  const { words, ask } = parse(s.text);
  const [min, max] = LENGTHS[length];
  if (words.length < min || words.length > max) breaks.push(`${words.length} words, a ${length} one has ${min} or ${max}`);
  if (NAMES.has(s.text.split(' ')[0])) breaks.push('starts with a name, whose capital would show on its cookie');
  if (ask !== ASKING.has(words[0])) breaks.push(ask ? 'asks, but not with who, what, where, when or how first' : 'begins like an asking sentence, but ends with a period');
  const long = words.find(w => w.length > MAX_WORD);
  if (long) breaks.push(`"${long}" is too long for a cookie`);
  const letters = words.join('').length;
  if (letters > MAX_LETTERS) breaks.push(`${letters} letters, too wide for the belt`);
  if (!/^\p{RGI_Emoji}$/v.test(s.emoji ?? '')) breaks.push('needs one picture');
  if (!ask && !words.some((w, i) => i > 0 && VERBS.has(w))) breaks.push('its verb is not in bakery-orders.mjs (VERBS), so its other orders can\'t be found');

  const listed = s.alsoRight ?? [];
  const bag = [...words].sort().join(' ');
  const keys = new Set([orderKey(s.text)]);
  for (const o of listed) {
    for (const b of writtenWrong(o)) breaks.push(`also right, "${o}": ${b}`);
    if ([...parse(o).words].sort().join(' ') !== bag) breaks.push(`also right, "${o}": not the same words`);
    if (keys.has(orderKey(o))) breaks.push(`also right, "${o}": listed twice`);
    keys.add(orderKey(o));
  }
  for (const o of otherOrders(s.text)) if (!keys.has(orderKey(o))) breaks.push(`"${o}" is right too, and isn't listed`);
  return breaks;
}

/** Every rule the whole set breaks, one line each. */
function allBreaks(data) {
  const breaks = [];
  const seen = new Map();
  for (const grade of GRADES) for (const length of Object.keys(LENGTHS)) {
    const list = data[grade]?.[length] ?? [];
    const where = `${grade}, ${length}`;
    if (list.length !== EACH) breaks.push(`${where}: ${list.length} sentences, wants ${EACH}`);
    const asks = list.filter(s => s.text.endsWith('?')).length;
    if (asks < ASKS[0] || asks > ASKS[1]) breaks.push(`${where}: ${asks} ask, wants ${ASKS[0]} to ${ASKS[1]}`);
    for (const s of list) {
      for (const b of sentenceBreaks(s, length)) breaks.push(`${where}: "${s.text}" ${b}`);
      const bag = [...parse(s.text).words].sort().join(' ');
      if (seen.has(bag)) breaks.push(`${where}: "${s.text}" is there twice (${seen.get(bag)})`);
      seen.set(bag, where);
    }
  }
  return breaks;
}

/** Luna's line as a treat comes out of the oven, and the treat it's for. */
function treatBreaks(lines) {
  const breaks = TREATS.filter(t => !lines[t.id]?.text.includes(`: ${t.name}!`)).map(t => `treat ${t.id}: Luna's line doesn't say "${t.name}"`);
  const known = new Set(TREATS.map(t => t.id));
  return [...breaks, ...Object.keys(lines).filter(id => !known.has(id)).map(id => `a line for "${id}", which is no treat`)];
}

// ---- The self-test: each fault, planted alone, must be caught
const plant = change => {
  const copy = structuredClone(BAKERY_SENTENCES);
  change(copy.kindergarten.short, copy.kindergarten.longer);
  return allBreaks(copy);
};
const put = (list, text, more = {}) => { list[0] = { text, emoji: '🐱', ...more }; };
const FAULTS = [
  ['one too few', /59 sentences/, s => s.pop()],
  ['too long for its set', /5 words, a short one/, s => put(s, 'The cat sees a dog.')],
  ['twice', /there twice/, s => { s[0] = s[1]; }],
  ['no capital', /no capital first/, s => put(s, 'the cat sees me.')],
  ['no end mark', /no end mark/, s => put(s, 'The cat sees me')],
  ['a comma', /a mark other/, s => put(s, 'Yes, I see you.')],
  ['a capital inside', /a capital past/, s => put(s, 'We like Mom best.')],
  ['a name first', /starts with a name/, s => put(s, 'Mom likes big hats.')],
  ['asks without a question word', /not with who, what/, s => put(s, 'Can the dog run?')],
  ['a question with a period', /begins like an asking/, s => put(s, 'Where is my dog.')],
  ['too few ask', /ask, wants/, s => { for (let i = s.length - 1, n = 0; n < 5; i--) if (s[i].text.endsWith('?')) { s[i] = { text: `We like ${'abcde'[n++].repeat(3)}.`, emoji: '🐱' }; } }],
  ['a word too long', /too long for a cookie/, s => put(s, 'We like hippopotamuses.')],
  ['too wide', /too wide for the belt/, (_, l) => put(l, 'We like strawberries sunflowers butterflies.')],
  ['no picture', /needs one picture/, s => { s[0] = { ...s[0], emoji: 'cat' }; }],
  ['two pictures', /needs one picture/, s => { s[0] = { ...s[0], emoji: '🐱🐶' }; }],
  ['an order left out', /isn't listed/, s => put(s, 'The pup can run.')],
  ['an order of other words', /not the same words/, s => put(s, 'We like red hats.', { alsoRight: ['We like red cats.'] })],
  ['a verb it does not know', /its verb is not/, s => put(s, 'We juggle red hats.')]
];
const missed = FAULTS.filter(([, want, change]) => !plant(change).some(b => want.test(b))).map(([name]) => name);
const [one, two] = TREATS;
if (treatBreaks({ ...FRESH, [one.id]: FRESH[two.id] }).length !== 1) missed.push('another treat\'s line');
if (treatBreaks({ ...FRESH, pickle: FRESH[one.id] }).length !== 1) missed.push('a line for no treat');
console.log(missed.length ? `FAIL self-test: not caught: ${missed.join('; ')}` : `ok   self-test: ${FAULTS.length + 2} planted faults caught`);

const breaks = [...allBreaks(BAKERY_SENTENCES), ...treatBreaks(FRESH)];
for (const b of breaks) console.log(`FAIL ${b}`);
const every = GRADES.flatMap(g => Object.keys(LENGTHS).flatMap(l => BAKERY_SENTENCES[g][l]));
console.log(`${every.length} sentences, ${every.filter(s => s.text.endsWith('?')).length} ask, ${every.reduce((n, s) => n + (s.alsoRight?.length ?? 0), 0)} other right orders listed`);
console.log(missed.length || breaks.length ? `${breaks.length} broken` : 'ALL PASS');
process.exit(missed.length || breaks.length ? 1 : 0);
