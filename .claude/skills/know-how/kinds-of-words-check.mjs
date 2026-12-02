#!/usr/bin/env node
// Kinds of words check (GAME-12a): holds Word Trail's worlds and sentences
// (src/data/grade34/kindsOfWords.ts) to their rules, and fails any sentence
// whose answer is in doubt. No browser. Exits 1 if anything breaks a rule.
//
//   node .claude/skills/know-how/kinds-of-words-check.mjs            # this tree
//   node .claude/skills/know-how/kinds-of-words-check.mjs <src-root> # another copy
//
// Every word must be in the dictionary next to this file
// (kinds-of-words-lexicon.mjs), which lists every kind it can be, and its tag
// must be one of them. A word that can be more than one kind must be settled
// by the words beside it wherever it matters, by the rules in `rulesOut`
// below: "runs" after "The dog", with no other verb, can't be a noun.
//
// A sentence:
// - has 4 to 9 words (GAME epic, decided 2026-12-01), a capital first and an
//   end mark last, the present tense, no "read" (it renders as "reed"), and
//   the comma before "and" or "or" in a list;
// - has no noun right before a noun ("school bus": classes teach that one
//   differently);
// - "What kind of word is …?": the marked word is a kind the world has met,
//   never a, an, the, my, your, a number or "is", and can't be read as any
//   other kind there;
// - "Tap the …": exactly one word of that kind, which can't be read as
//   another kind, and no other word that could be read as that kind there;
//   "Tap the adjective" has no a, an, the, my, your, number or "every", and
//   "Tap the noun" no pronoun (a child who hasn't met pronouns reads "she" as
//   a person); never "Tap the verb" for "is".
// A world:
// - has at least 20 sentences, a quarter or more of each kind of question;
// - asks its own new kinds in at least half of them;
// - has no word that is a noun in one sentence and a verb in another;
// - and no sentence is in two places.
// A self-test plants one bad sentence or world per rule first, so a rule
// that stops working fails too.

import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CAN_BE } from './kinds-of-words-lexicon.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const root = resolve(process.argv[2] ?? repo);

const out = mkdtempSync(join(tmpdir(), 'kinds-of-words-'));
await build({
  stdin: {
    contents: `export * from ${JSON.stringify(join(root, 'src/data/grade34/kindsOfWords.ts'))};`,
    resolveDir: repo,
    loader: 'ts'
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(out, 'bundle.mjs'),
  alias: { '@': join(root, 'src') },
  logLevel: 'error'
});
const data = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });
const { WORLDS, KINDS, what, tap } = data;

let failed = false;
const ok = (name, pass, detail = '') => {
  if (!pass) failed = true;
  console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`);
};

// ---- the rules

const MIN_WORDS = 4;
const MAX_WORDS = 9;
const MIN_SENTENCES = 20;
/** the tags of the words classes teach differently */
const TAUGHT_DIFFERENTLY = new Set(['art', 'pos', 'num', 'det']);
/** "is" and its family: verbs, but never asked (a child looks for a doing word) */
const BE = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being']);
/** verbs that join a noun to what describes it ("The soup is hot", "The puppy looks happy") */
const LINKING = new Set([...BE, 'looks', 'look', 'feels', 'feel', 'smells', 'smell', 'tastes', 'taste', 'sounds', 'sound', 'seems', 'seem', 'gets', 'get']);
/** common past forms that don't end in -ed */
const PAST = new Set(['ran', 'ate', 'saw', 'went', 'was', 'were', 'had', 'did', 'made', 'took', 'came', 'got', 'found', 'sat', 'flew', 'swam', 'sang', 'drank', 'drove', 'gave', 'told', 'wore', 'won', 'fell', 'grew', 'knew', 'threw', 'slept', 'kept', 'felt', 'left', 'met', 'hid', 'bit', 'rode', 'wrote', 'woke', 'baked']);
const NAMES = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', pro: 'pronoun', prep: 'preposition', conj: 'conjunction', int: 'interjection', art: 'article', pos: 'possessive', num: 'number', det: 'determiner' };
/** "a noun", "an adjective" */
const aKind = kind => `${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}`;
const TAG_OF = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', pronoun: 'pro', preposition: 'prep', conjunction: 'conj', interjection: 'int' };

const lower = w => w.word.toLowerCase();
const canBe = (w, lexicon) => (lexicon[lower(w)] ?? '').split(' ').filter(Boolean);
/** a word's stem, to tell "walk" and "walks" are one word */
const stem = word => {
  const w = word.toLowerCase();
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (/(s|sh|ch|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) return w.slice(0, -1);
  return w;
};

/**
 * Whether the words beside word i rule out reading it as `other` (a tag),
 * given its own tag. Only what a child could fairly argue: anything not
 * settled here counts as in doubt.
 */
function rulesOut(words, i, other) {
  const w = words[i];
  const prev = words[i - 1];
  const next = words[i + 1];
  // a noun's place: after a, the, my, a number, an adjective or a preposition
  const nounSpot = prev && (TAUGHT_DIFFERENTLY.has(prev.tag) || prev.tag === 'adj' || prev.tag === 'prep');
  // an adjective's places: right before a noun, or after "is", "looks"…
  const beforeNoun = next?.tag === 'n';
  const afterLinking = prev?.tag === 'v' && LINKING.has(lower(prev));
  // a preposition or a verb with something after it to act on
  const hasObject = next && (TAUGHT_DIFFERENTLY.has(next.tag) || ['n', 'pro', 'adj'].includes(next.tag));
  const otherVerb = words.some((x, j) => j !== i && x.tag === 'v');
  // the start of a clause: an order, "Look at the moon!", "Please close the gate."
  const clauseStart = !prev || prev.after === ',' || (i === 1 && ['adv', 'int'].includes(prev.tag));

  switch (`${w.tag}>${other}`) {
    // a verb read as a noun: it follows its subject, and the sentence has no other verb;
    // or it gives an order at the start, with no noun or verb right after it
    case 'v>n':
      return !nounSpot && !otherVerb && (['n', 'pro'].includes(prev?.tag) || (clauseStart && next && !['n', 'v'].includes(next.tag)));
    // a noun read as a verb: it sits in a noun's place, after its verb, or
    // opens the sentence with its verb right after it
    case 'n>v':
      return Boolean(nounSpot) || prev?.tag === 'v' || (!prev && next?.tag === 'v');
    // an adjective read as a noun, a verb or an adverb: it sits right before
    // its noun, or after "is"
    case 'adj>n':
    case 'adj>v':
    case 'adj>adv':
      return beforeNoun || afterLinking;
    // a verb or a noun read as an adjective: it isn't in an adjective's place
    case 'v>adj':
    case 'n>adj':
      return !beforeNoun && !afterLinking;
    // a verb read as an adverb ("come close"): it has something to act on
    case 'v>adv':
      return Boolean(hasObject);
    // a preposition read as an adverb, an adjective or a conjunction: it has its object
    case 'prep>adv':
    case 'prep>adj':
    case 'prep>conj':
      return Boolean(hasObject);
    // "her" before its noun is the possessive
    case 'pos>pro':
      return beforeNoun || next?.tag === 'adj';
    case 'pro>pos':
      return !beforeNoun && next?.tag !== 'adj';
    default:
      return false;
  }
}

/** The kinds word i could still be read as, besides its tag. */
const doubts = (words, i, lexicon) => canBe(words[i], lexicon).filter(k => k !== words[i].tag && !rulesOut(words, i, k));

/** Each problem as [rule, message]. `met` is the kinds the world has met. */
function sentenceProblems(s, met, lexicon) {
  const problems = [];
  const add = (rule, message) => problems.push([rule, message]);
  const { words, ask } = s;

  if (words.length < MIN_WORDS || words.length > MAX_WORDS) add('length', `${words.length} words: a sentence has ${MIN_WORDS} to ${MAX_WORDS}`);
  if (!/^[A-Z]/.test(s.text) || !/[.!?]$/.test(s.text)) add('text', 'starts with a capital and ends with . ! or ?');

  for (const w of words) {
    const kinds = canBe(w, lexicon);
    if (kinds.length === 0) add('unknown', `"${w.word}" isn't in the dictionary (kinds-of-words-lexicon.mjs): add it with every kind it can be`);
    else if (!kinds.includes(w.tag)) add('tag', `"${w.word}" is tagged ${NAMES[w.tag]}, but it can only be ${kinds.map(k => NAMES[k]).join(' or ')}`);
  }

  // the present tense, and no "read"
  for (const w of words) {
    if (w.tag === 'v' && (/ed$/i.test(w.word) || PAST.has(lower(w)))) add('tense', `"${w.word}" is in the past: the present tense only`);
    if (lower(w) === 'read') add('tense', '"read" renders as "reed" (read-tense-check): use "reads"');
  }

  // a list keeps the comma before "and" or "or"
  const firstComma = words.findIndex(w => w.after === ',');
  words.forEach((w, i) => {
    if (firstComma !== -1 && i > firstComma + 1 && ['and', 'or'].includes(lower(w)) && words[i - 1].after !== ',')
      add('comma', `a list needs the comma before "${w.word}"`);
  });

  // a noun used like an adjective ("school bus"): taught differently
  words.forEach((w, i) => {
    if (w.tag === 'n' && words[i + 1]?.tag === 'n') add('noun-noun', `"${w.word} ${words[i + 1].word}": a noun before a noun is taught differently`);
  });

  if (ask.type === 'what') {
    const w = words[ask.index];
    if (!w.kind || BE.has(lower(w))) add('never-asked', `"${w.word}" is never asked about (${w.kind ? 'a form of "be"' : 'classes teach it differently'})`);
    else if (!met.includes(w.kind)) add('not-met', `asks about ${aKind(w.kind)}, which this world hasn't met`);
    else if (!KINDS[w.kind]) add('no-lines', `the ${w.kind} has no lines in KINDS`);
    const could = doubts(words, ask.index, lexicon);
    if (could.length) add('doubt', `"${w.word}" could be read as ${could.map(k => aKind(NAMES[k])).join(' or ')} here`);
  } else {
    const tag = TAG_OF[ask.kind];
    if (!met.includes(ask.kind)) add('not-met', `asks for ${aKind(ask.kind)}, which this world hasn't met`);
    else if (!KINDS[ask.kind]) add('no-lines', `the ${ask.kind} has no lines in KINDS`);
    const matches = words.map((w, i) => i).filter(i => words[i].tag === tag);
    if (matches.length !== 1) add('count', `${matches.length} words are ${NAMES[tag]}s: "Tap the ${ask.kind}" needs exactly one`);
    for (const i of matches) {
      const could = doubts(words, i, lexicon);
      if (could.length) add('doubt', `"${words[i].word}" could be read as ${could.map(k => aKind(NAMES[k])).join(' or ')} here`);
      if (tag === 'v' && BE.has(lower(words[i]))) add('never-asked', `"${words[i].word}" is never the verb to tap (a form of "be")`);
    }
    words.forEach((w, i) => {
      if (w.tag !== tag && canBe(w, lexicon).includes(tag) && !rulesOut(words, i, tag))
        add('could-be', `"${w.word}" could be read as ${NAMES[tag] === 'adjective' ? 'an' : 'a'} ${NAMES[tag]} here too`);
    });
    if (tag === 'adj') {
      const differently = words.filter(w => TAUGHT_DIFFERENTLY.has(w.tag));
      if (differently.length) add('taught-differently', `"Tap the adjective" can't have ${differently.map(w => `"${w.word}"`).join(', ')}: some classes call them adjectives`);
    }
    if (tag === 'n') {
      const pronouns = words.filter(w => w.tag === 'pro');
      if (pronouns.length) add('pronoun', `"Tap the noun" can't have the pronoun ${pronouns.map(w => `"${w.word}"`).join(', ')}`);
    }
  }
  return problems;
}

/** The kinds met by the end of world `at` (data's kindsMetBy, for planted worlds too). */
const metBy = (worlds, at) => worlds.slice(0, at + 1).flatMap(w => w.kinds);

/** Each problem as [rule, message, sentence or null]. */
function worldProblems(worlds, at, lexicon) {
  const world = worlds[at];
  const met = metBy(worlds, at);
  const problems = [];
  for (const s of world.sentences) for (const [rule, message] of sentenceProblems(s, met, lexicon)) problems.push([rule, message, s]);

  const n = world.sentences.length;
  if (n < MIN_SENTENCES) problems.push(['size', `${n} sentences: a world has at least ${MIN_SENTENCES}`, null]);
  const whats = world.sentences.filter(s => s.ask.type === 'what').length;
  if (whats < n / 4 || n - whats < n / 4) problems.push(['both', `${whats} "what kind" and ${n - whats} "tap the": at least a quarter of each`, null]);
  const asksNew = world.sentences.filter(s => {
    const kind = s.ask.type === 'tap' ? s.ask.kind : s.words[s.ask.index].kind;
    return world.kinds.includes(kind);
  }).length;
  if (asksNew < n / 2) problems.push(['new-kind', `${asksNew} of ${n} ask its own kinds (${world.kinds.join(', ')}): at least half`, null]);
  if (!world.reached?.text || !world.opened?.text) problems.push(['lines', 'a world has its reached and opened lines', null]);

  // no word a noun in one sentence and a verb in another
  const uses = new Map();
  for (const s of world.sentences)
    for (const w of s.words)
      if (w.tag === 'n' || w.tag === 'v') {
        const key = stem(w.word);
        if (!uses.has(key)) uses.set(key, new Map());
        uses.get(key).set(w.tag, s);
      }
  for (const [key, tags] of uses)
    if (tags.size > 1) problems.push(['same-world', `"${key}" is a noun in "${tags.get('n').text}" and a verb in "${tags.get('v').text}"`, null]);
  return problems;
}

function allProblems(worlds, lexicon) {
  const problems = worlds.flatMap((_, at) => worldProblems(worlds, at, lexicon).map(p => [...p, at]));
  const seen = new Map();
  worlds.forEach((world, at) =>
    world.sentences.forEach(s => {
      if (seen.has(s.text)) problems.push(['repeat', `"${s.text}" is in world ${seen.get(s.text) + 1} and world ${at + 1}`, null, at]);
      else seen.set(s.text, at);
    })
  );
  return problems;
}

// ---- the self-test: one bad sentence or world per rule, each must fail on it

const good = WORLDS[0].sentences.slice(0, MIN_SENTENCES);
const planted = (sentences, kinds = ['noun', 'verb']) => [{ id: 'planted', kinds, label: 'Planted', landmark: 'tree', reached: { text: 'x' }, opened: { text: 'x' }, sentences }];
const lexicon = { ...CAN_BE, fast: 'adj adv', socks: 'n v', walk: 'v n', takes: 'v', jumped: 'v', bus: 'n', ride: 'v n', she: 'pro', pets: 'v n' };
const TESTS = [
  ['doubt', 'a marked word that could be read as another kind there', what('The/art dog/n runs/v *fast/adj.')],
  ['count', '"Tap the noun" with two nouns', tap('noun', 'The/art dog/n runs/v to/prep the/art park/n.')],
  // "Ducks in the pond!" reads as an order: "ducks" could be the verb
  ['could-be', '"Tap the verb" with a word that could be a verb there too', tap('verb', 'Ducks/n in/prep the/art pond/n swim/v.')],
  ['taught-differently', '"Tap the adjective" with "a"', tap('adjective', 'Pip/n has/v a/art red/adj kite/n.')],
  ['pronoun', '"Tap the noun" with a pronoun', tap('noun', 'She/pro pets/v the/art cat/n.')],
  ['never-asked', 'asking about "the"', what('*The/art dog/n runs/v to/prep school/n.')],
  ['never-asked', '"Tap the verb" for "is"', tap('verb', 'The/art soup/n is/v hot/adj.')],
  ['not-met', 'world 1 asking for an adjective', what('We/pro climb/v a/art *tall/adj tree/n.')],
  ['length', 'a sentence under 4 words', what('Pip/n *runs/v.')],
  ['length', 'a sentence over 9 words', what('The/art dog/n *runs/v to/prep the/art park/n with/prep my/pos sister/n and/conj Sam/n.')],
  ['unknown', 'a word not in the dictionary', what('The/art *zorp/n runs/v to/prep school/n.')],
  ['tag', 'a word tagged a kind it can never be', what('The/art dog/n *sings/n to/prep us/pro.')],
  ['noun-noun', 'a noun right before a noun', what('We/pro *ride/v the/art school/n bus/n.')],
  ['tense', 'the past tense', what('Pip/n *jumped/v over/prep the/art log/n.')],
  ['comma', 'a list without the comma before "and"', what('Pip/n has/v red/adj, blue/adj and/conj *green/adj socks/n.')]
];
for (const [rule, name, sentence] of TESTS) {
  const kinds = rule === 'comma' ? ['noun', 'verb', 'adjective'] : undefined;
  const found = allProblems(planted([...good, sentence], kinds), lexicon).filter(p => p[0] === rule && p[2] === sentence);
  ok(`self-test: fails ${name}`, found.length > 0, found[0]?.[1] ?? `no "${rule}" problem for "${sentence.text}"`);
}
// the world rules
const worldTests = [
  ['size', 'a world under 20 sentences', planted(good.slice(0, 19))],
  ['both', 'a world of one kind of question', planted(good.filter(s => s.ask.type === 'what').concat(good.filter(s => s.ask.type === 'what').map(s => what(s.tagged.replace(/\.$/, '!')))))],
  ['new-kind', 'a world that hardly asks its own kind', [WORLDS[0], { ...WORLDS[1], sentences: [...WORLDS[1].sentences.filter(s => s.ask.type === 'tap' ? s.ask.kind !== 'adjective' : s.words[s.ask.index].kind !== 'adjective'), ...WORLDS[0].sentences] }]],
  ['same-world', 'a word that is a verb here and a noun there', planted([...good, what('We/pro *walk/v to/prep school/n.'), what('Pip/n takes/v a/art *walk/n.')])],
  ['repeat', 'a sentence in two places', [WORLDS[0], { ...WORLDS[1], sentences: [...WORLDS[1].sentences, WORLDS[0].sentences[0]] }]]
];
for (const [rule, name, worlds] of worldTests) {
  const found = allProblems(worlds, lexicon).filter(p => p[0] === rule);
  ok(`self-test: fails ${name}`, found.length > 0, found[0]?.[1] ?? `no "${rule}" problem`);
}

// ---- the real worlds

const problems = allProblems(WORLDS, CAN_BE);
WORLDS.forEach((world, at) => {
  const mine = problems.filter(p => p[3] === at);
  const n = world.sentences.length;
  const whats = world.sentences.filter(s => s.ask.type === 'what').length;
  ok(
    `world ${at + 1} (${world.label}): ${n} sentences, ${whats} "what kind" and ${n - whats} "tap the", asking ${metBy(WORLDS, at).join(', ')}`,
    mine.length === 0,
    mine.length ? `${mine.length} problem${mine.length > 1 ? 's' : ''}` : 'every answer clear'
  );
  for (const [rule, message, sentence] of mine) console.log(`   ❌ ${rule}: ${sentence ? `"${sentence.tagged}": ` : ''}${message}`);
});

console.log(failed ? '\nSOME FAILED' : `\nALL PASS: ${WORLDS.length} worlds, ${WORLDS.reduce((n, w) => n + w.sentences.length, 0)} sentences`);
process.exit(failed ? 1 : 0);
