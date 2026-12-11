#!/usr/bin/env node
// Kinds of words check (GAME-12a): holds Word Quest's sentences and worlds
// (src/data/grade34/kindsOfWords.ts) to their rules, fails any question a
// world could ask whose answer is in doubt, and deals thousands of questions
// (WordQuest/quest.ts) to see each world asks as hers does. No browser. Exits
// 1 if anything breaks a rule.
//
//   node .claude/skills/know-how/kinds-of-words-check.mjs            # this tree
//   node .claude/skills/know-how/kinds-of-words-check.mjs <src-root> # another copy
//
// Every word must be tagged (the data won't load a sentence with a word that
// isn't) and in the dictionary next to this file (kinds-of-words-lexicon.mjs),
// which lists every kind it can be; its tag must be one of them. A word that
// can be more than one kind must be settled by the words beside it wherever a
// world could ask about it, by the rules in `rulesOut` below: "runs" after
// "The dog", with no other verb, can't be a noun. Two the last worlds lean on
// (GAME-12c): the polite "please", before its verb or after a comma, is the
// adverb, never an interjection or a verb; and "but" right after a comma,
// the next part's subject after it, is the conjunction. A sentence with two
// verbs can't settle a verb that could be a noun, so world 7's sentences join
// nouns and describing words, or two parts whose verbs are only verbs ("is",
// "has").
//
// A sentence:
// - has 4 to 9 words (GAME epic, decided 2026-12-01), a capital first and an
//   end mark last, the present tense, no "read" (it renders as "reed"), and
//   the comma before "and" or "or" in a list;
// - has no noun right before a noun ("school bus": classes teach that one
//   differently); a list's nouns, a comma between, are fine (GAME-12c).
// Every question a playable world can ask of it:
// - "What part of speech is …?" about any word of the world's kinds: it can't
//   be read there as another of the world's kinds;
// - "Tap the …" (where canTap allows it): no other word could be read there
//   as that kind.
// The sentences, together:
// - at least 20 hold each kind a playable world asks, and at least 4 of them
//   can ask "Tap it" for it;
// - no word is a noun in one sentence and a verb in another (the first worlds
//   are review, so they stay clear-cut), and no sentence is in twice.
// The worlds: eight, each adding one kind, each with its name and landmark
// line; every kind a playable world asks has its lines. Dealt, each playable
// world asks only its kinds, its newest about 4 in 10 and the rest as hers
// (4 in 10, then any of its kinds, the newest too), and both kinds of
// question for each kind that can be tapped.
// A self-test plants one bad sentence or world per rule first, so a rule
// that stops working fails too.

import { build } from 'esbuild';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CAN_BE } from './kinds-of-words-lexicon.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const root = resolve(process.argv[2] ?? repo);

// the data and the game's dealing; the device's save is a stub here (no browser)
const out = mkdtempSync(join(tmpdir(), 'kinds-of-words-'));
const stub = join(out, 'storage.ts');
writeFileSync(stub, 'export const storageService = { levelsOpen: () => 1, openLevel: () => false, gameSetup: () => undefined, setGameSetup: () => {} };');
await build({
  stdin: {
    contents: [
      `export * from ${JSON.stringify(join(root, 'src/data/grade34/kindsOfWords.ts'))};`,
      `export { dealTrip } from ${JSON.stringify(join(root, 'src/apps/reading/games/WordQuest/quest.ts'))};`
    ].join('\n'),
    resolveDir: repo,
    loader: 'ts'
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(out, 'bundle.mjs'),
  alias: { '@': join(root, 'src') },
  plugins: [{ name: 'no-save', setup: b => b.onResolve({ filter: /utils\/storage$/ }, () => ({ path: stub })) }],
  logLevel: 'error'
});
const data = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });
const { SENTENCES, WORLDS, KINDS, KIND_ORDER, s, canTap, hitsOf, playable, dealTrip } = data;

let failed = false;
const ok = (name, pass, detail = '') => {
  if (!pass) failed = true;
  console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`);
};

// ---- the rules

const MIN_WORDS = 4;
const MAX_WORDS = 9;
const MIN_SENTENCES = 20;
const MIN_TAPS = 4;
/** the tags of the words classes teach differently */
const TAUGHT_DIFFERENTLY = new Set(['art', 'pos', 'num', 'det']);
/** verbs that join a noun to what describes it ("The soup is hot", "The puppy looks happy") */
const LINKING = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'looks', 'look', 'feels', 'feel', 'smells', 'smell', 'tastes', 'taste', 'sounds', 'sound', 'seems', 'seem', 'gets', 'get']);
/** common past forms that don't end in -ed */
const PAST = new Set(['ran', 'ate', 'saw', 'went', 'was', 'were', 'had', 'did', 'made', 'took', 'came', 'got', 'found', 'sat', 'flew', 'swam', 'sang', 'drank', 'drove', 'gave', 'told', 'wore', 'won', 'fell', 'grew', 'knew', 'threw', 'slept', 'kept', 'felt', 'left', 'met', 'hid', 'bit', 'rode', 'wrote', 'woke', 'baked']);
const NAMES = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', pro: 'pronoun', prep: 'preposition', conj: 'conjunction', int: 'interjection', art: 'article', pos: 'possessive', num: 'number', det: 'determiner' };
const TAG_OF = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', pronoun: 'pro', preposition: 'prep', conjunction: 'conj', interjection: 'int' };
/** "a noun", "an adjective" */
const aKind = kind => `${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}`;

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
    // "Please close the gate." and "Open the window, please.": the polite
    // word, before its verb or after the comma, is never the verb "please",
    // and is the adverb, as dictionaries list it, not an interjection (GAME-12c)
    case 'adv>v':
    case 'int>v':
    case 'adv>int':
      return lower(w) === 'please' && (next?.tag === 'v' || prev?.after === ',');
    // "The soup is hot, but the milk is cold.": "but" right after the comma,
    // the second part's subject after it, joins the two parts (GAME-12c)
    case 'conj>prep':
    case 'conj>adv':
      return prev?.after === ',' && ['n', 'pro', 'art', 'pos'].includes(next?.tag);
    default:
      return false;
  }
}

/** The kinds (tags) among `tags` word i could still be read as, besides its own. */
const doubts = (words, i, lexicon, tags) =>
  canBe(words[i], lexicon).filter(k => k !== words[i].tag && tags.includes(k) && !rulesOut(words, i, k));

/** A sentence's own problems, as [rule, message]. */
function sentenceProblems(sentence, lexicon) {
  const problems = [];
  const add = (rule, message) => problems.push([rule, message]);
  const { words } = sentence;

  if (words.length < MIN_WORDS || words.length > MAX_WORDS) add('length', `${words.length} words: a sentence has ${MIN_WORDS} to ${MAX_WORDS}`);
  if (!/^[A-Z]/.test(sentence.text) || !/[.!?]$/.test(sentence.text)) add('text', 'starts with a capital and ends with . ! or ?');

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

  // a noun used like an adjective ("school bus"): taught differently; a
  // list's nouns, a comma between them, aren't that (GAME-12c)
  words.forEach((w, i) => {
    if (w.tag === 'n' && !w.after && words[i + 1]?.tag === 'n') add('noun-noun', `"${w.word} ${words[i + 1].word}": a noun before a noun is taught differently`);
  });
  return problems;
}

/** The problems with every question a world asking `kinds` could ask of a sentence, as [rule, message]. */
function questionProblems(sentence, kinds, lexicon) {
  const problems = [];
  const tags = kinds.map(k => TAG_OF[k]);
  const { words } = sentence;
  // "What part of speech is …?": every word of one of the world's kinds
  for (const kind of kinds)
    for (const i of hitsOf(sentence, kind)) {
      const could = doubts(words, i, lexicon, tags);
      if (could.length) problems.push(['doubt', `"${words[i].word}" (${kind}) could be read as ${could.map(k => aKind(NAMES[k])).join(' or ')} here`]);
    }
  // "Tap the …": no other word could be read as that kind
  for (const kind of kinds) {
    if (!canTap(sentence, kind)) continue;
    const tag = TAG_OF[kind];
    words.forEach((w, i) => {
      if (w.tag !== tag && canBe(w, lexicon).includes(tag) && !rulesOut(words, i, tag))
        problems.push(['could-be', `"Tap the ${kind}": "${w.word}" could be read as ${aKind(kind)} here too`]);
    });
  }
  return problems;
}

/** Every problem, as [rule, message, sentence or null]. */
function allProblems(sentences, worlds, kindLines, lexicon) {
  const problems = [];
  const live = worlds.filter(w => w.kinds.every(k => kindLines[k]));
  const asked = KIND_ORDER.filter(k => live.some(w => w.kinds.includes(k)));

  for (const sentence of sentences) {
    for (const [rule, message] of sentenceProblems(sentence, lexicon)) problems.push([rule, message, sentence]);
    // the widest world asks every kind the narrower ones do, so its questions cover theirs, and
    // a narrower world, with fewer kinds to doubt between, never has a problem the widest hasn't
    const widest = live[live.length - 1];
    if (widest) for (const [rule, message] of questionProblems(sentence, widest.kinds, lexicon)) problems.push([rule, message, sentence]);
  }

  // enough of each kind, and enough to tap
  for (const kind of asked) {
    const holding = sentences.filter(x => hitsOf(x, kind).length > 0).length;
    if (holding < MIN_SENTENCES) problems.push(['size', `${holding} sentences hold ${aKind(kind)} to ask about: at least ${MIN_SENTENCES}`, null]);
    const taps = sentences.filter(x => canTap(x, kind)).length;
    if (taps < MIN_TAPS) problems.push(['taps', `${taps} sentences can ask "Tap the ${kind}": at least ${MIN_TAPS}`, null]);
  }

  // no word a noun in one sentence and a verb in another
  const uses = new Map();
  for (const x of sentences)
    for (const w of x.words)
      if (w.tag === 'n' || w.tag === 'v') {
        const key = stem(w.word);
        if (!uses.has(key)) uses.set(key, new Map());
        uses.get(key).set(w.tag, x);
      }
  for (const [key, used] of uses)
    if (used.size > 1) problems.push(['noun-and-verb', `"${key}" is a noun in "${used.get('n').text}" and a verb in "${used.get('v').text}"`, null]);

  // no sentence twice
  const seen = new Set();
  for (const x of sentences) {
    if (seen.has(x.text)) problems.push(['repeat', `"${x.text}" is in the list twice`, x]);
    seen.add(x.text);
  }

  // the worlds
  if (worlds.length !== KIND_ORDER.length) problems.push(['worlds', `${worlds.length} worlds: there are ${KIND_ORDER.length}, one for each kind`, null]);
  worlds.forEach((w, i) => {
    const want = i < 2 ? KIND_ORDER.slice(0, 2) : KIND_ORDER.slice(0, i + 1);
    if (w.kinds.join() !== want.join()) problems.push(['worlds', `world ${i + 1} asks ${w.kinds.join(', ')}: it asks ${want.join(', ')}`, null]);
    if (!w.kinds.includes(w.newest)) problems.push(['worlds', `world ${i + 1}'s newest kind, ${w.newest}, isn't one it asks`, null]);
    if (!w.name || !w.reached?.text) problems.push(['worlds', `world ${i + 1} has its name and its landmark line`, null]);
  });
  if (!live.length || live[0] !== worlds[0]) problems.push(['worlds', 'world 1 can be played', null]);

  // Luna's whole lines at a miss say the kind's definition word for word: one
  // clip each, so they play while the child tries again (GAME-12a)
  for (const [kind, lines] of Object.entries(kindLines)) {
    if (!lines) continue;
    if (lines.missTap?.text !== `Not quite. Try again! ${lines.definition.text}`)
      problems.push(['lines', `${kind}: Luna's line at a "Tap it" miss is "Not quite. Try again! " and its definition: "${lines.missTap?.text}"`, null]);
    if (lines.shown?.text !== `${lines.definition.text} Your explorer stays where it is.`)
      problems.push(['lines', `${kind}: Luna's line at a second miss is its definition and "Your explorer stays where it is.": "${lines.shown?.text}"`, null]);
  }
  return problems;
}

// ---- the self-test: one bad sentence or world per rule, each must fail on it

const lexicon = { ...CAN_BE, fast: 'adj adv', socks: 'n v', walk: 'v n', takes: 'v', jumped: 'v', bus: 'n', ride: 'v n', she: 'pro', pets: 'v n' };
const three = { noun: KINDS.noun, verb: KINDS.verb, adjective: KINDS.adjective };
const TESTS = [
  // "a swim" is a noun's place: "swim" tagged a verb there could be read as a noun
  ['doubt', 'a word of an asked kind that could be read as another there', s('The/art kids/n go/v for/prep a/art swim/v.')],
  // "Ducks in the pond!" reads as an order: "ducks" could be the verb
  ['could-be', '"Tap the verb" with a word that could be a verb there too', s('Ducks/n in/prep the/art pond/n swim/v.')],
  ['length', 'a sentence under 4 words', s('Pip/n runs/v.')],
  ['length', 'a sentence over 9 words', s('The/art dog/n runs/v to/prep the/art park/n with/prep my/pos sister/n and/conj Sam/n.')],
  ['unknown', 'a word not in the dictionary', s('The/art zorp/n runs/v to/prep school/n.')],
  ['tag', 'a word tagged a kind it can never be', s('The/art dog/n sings/n to/prep us/pro.')],
  ['noun-noun', 'a noun right before a noun', s('We/pro ride/v the/art school/n bus/n.')],
  ['tense', 'the past tense', s('Pip/n jumped/v over/prep the/art log/n.')],
  ['comma', 'a list without the comma before "and"', s('Pip/n has/v red/adj, blue/adj and/conj green/adj socks/n.')]
];
for (const [rule, name, sentence] of TESTS) {
  const found = allProblems([...SENTENCES, sentence], WORLDS, three, lexicon).filter(p => p[0] === rule && p[2] === sentence);
  ok(`self-test: fails ${name}`, found.length > 0, found[0]?.[1] ?? `no "${rule}" problem for "${sentence.text}"`);
}
// the rules worlds 7 and 8 lean on (GAME-12c), checked with every kind asked
const WIDE_TESTS = [
  ['doubt', '"but" with no comma before it, where it could be a preposition', s('Pip/n has/v a/art hat/n but/conj a/art coat/n.')],
  ['doubt', 'a "please" neither before its verb nor after a comma, where it could be an interjection', s('Pip/n says/v please/adv.')],
  ['noun-noun', 'a noun right before a noun, with no comma between', s('Mom/n has/v apples/n grapes/n.')]
];
for (const [rule, name, sentence] of WIDE_TESTS) {
  const found = allProblems([...SENTENCES, sentence], WORLDS, KINDS, { ...lexicon, says: 'v' }).filter(p => p[0] === rule && p[2] === sentence);
  ok(`self-test: fails ${name}`, found.length > 0, found[0]?.[1] ?? `no "${rule}" problem for "${sentence.text}"`);
}
// a word with no tag: the data won't take it
let untagged = null;
try {
  s('The/art dog runs/v to/prep school/n.');
} catch (e) {
  untagged = e.message;
}
ok('self-test: fails a word with no tag', Boolean(untagged), untagged ?? 'the sentence loaded');
// the list's rules
const adjectives = SENTENCES.filter(x => hitsOf(x, 'adjective').length > 0);
const listTests = [
  ['size', 'too few sentences of a kind', SENTENCES.filter(x => !adjectives.slice(0, adjectives.length - MIN_SENTENCES + 1).includes(x)), WORLDS],
  ['taps', 'too few to tap', SENTENCES.filter(x => !canTap(x, 'adjective')), WORLDS],
  ['noun-and-verb', 'a word that is a verb here and a noun there', [...SENTENCES, s('We/pro walk/v to/prep school/n.'), s('Pip/n takes/v a/art walk/n.')], WORLDS],
  ['repeat', 'a sentence in twice', [...SENTENCES, SENTENCES[0]], WORLDS],
  ['worlds', 'a world that skips a kind', SENTENCES, WORLDS.map((w, i) => (i === 2 ? { ...w, kinds: ['noun', 'adjective'] } : w))],
  ['lines', 'a miss line that no longer says the definition', SENTENCES, WORLDS, { ...three, verb: { ...three.verb, definition: { text: 'A verb is a doing word.' } } }]
];
for (const [rule, name, sentences, worlds, lines = three] of listTests) {
  const found = allProblems(sentences, worlds, lines, lexicon).filter(p => p[0] === rule);
  ok(`self-test: fails ${name}`, found.length > 0, found[0]?.[1] ?? `no "${rule}" problem`);
}

// ---- the real sentences and worlds

const problems = allProblems(SENTENCES, WORLDS, KINDS, CAN_BE);
const live = WORLDS.filter(playable);
const kindsAsked = KIND_ORDER.filter(k => live.some(w => w.kinds.includes(k)));
ok(
  `${SENTENCES.length} sentences, every word tagged; ${live.length} of ${WORLDS.length} worlds play, asking ${kindsAsked.join(', ')}`,
  problems.length === 0,
  problems.length ? `${problems.length} problem${problems.length > 1 ? 's' : ''}` : 'every answer clear'
);
for (const [rule, message, sentence] of problems) console.log(`   ❌ ${rule}: ${sentence ? `"${sentence.tagged}": ` : ''}${message}`);
for (const kind of kindsAsked)
  console.log(`   ${kind}: ${SENTENCES.filter(x => hitsOf(x, kind).length > 0).length} sentences, ${SENTENCES.filter(x => canTap(x, kind)).length} to tap`);

// ---- dealt: each world asks as hers does

const TRIPS = 400;
let seed = 12345;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
WORLDS.forEach((world, w) => {
  if (!playable(world)) return;
  const trips = Array.from({ length: TRIPS }, () => dealTrip(w, rand));
  const qs = trips.flat();
  const DEALS = qs.length;
  const outside = qs.filter(q => !world.kinds.includes(q.kind) || q.sentence.words[q.at].kind !== q.kind);
  const newest = qs.filter(q => q.kind === world.newest).length / DEALS;
  const want = 0.4 + 0.6 / world.kinds.length;
  const bad = qs.filter(q => q.mode === 'tap' && !canTap(q.sentence, q.kind));
  const untappable = world.kinds.filter(k => SENTENCES.some(x => canTap(x, k)) && !qs.some(q => q.kind === k && q.mode === 'tap'));
  // a sentence never twice in a trip, nor from the trip before
  const texts = t => t.map(q => q.sentence.text);
  const repeats = trips.filter((t, i) => new Set(texts(t)).size < t.length || (i > 0 && texts(t).some(x => texts(trips[i - 1]).includes(x)))).length;
  ok(
    `world ${w + 1} (${world.name}), ${DEALS} questions dealt: only its kinds; its newest (${world.newest}s) ${Math.round(newest * 100)} in 100 (hers: ${Math.round(want * 100)}); "Tap it" only where it can be, for every kind it can; no sentence twice in a trip or from the trip before`,
    outside.length === 0 && Math.abs(newest - want) < 0.04 && bad.length === 0 && untappable.length === 0 && repeats === 0,
    [
      outside.length && `${outside.length} outside its kinds`,
      Math.abs(newest - want) >= 0.04 && `newest ${newest.toFixed(2)}`,
      bad.length && `${bad.length} "Tap it" that can't be`,
      untappable.length && `never taps ${untappable.join(', ')}`,
      repeats && `${repeats} trips repeat a sentence`
    ]
      .filter(Boolean)
      .join('; ')
  );
});

console.log(failed ? '\nSOME FAILED' : `\nALL PASS: ${SENTENCES.length} sentences, ${live.length} worlds playable`);
process.exit(failed ? 1 : 0);
