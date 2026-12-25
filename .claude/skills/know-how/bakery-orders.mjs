// Sentence Bakery: the other right orders of a sentence's words (GAME-23b).
//
// In Build & fix the word cookies have no capital and no end mark to go by, so
// "can the bee buzz" is as right as "the bee can buzz", and a child who builds
// it must not be told it's wrong. Each sentence in src/data/bakerySentences.ts
// lists those orders in `alsoRight`; this finds them, and bakery-check.mjs
// fails a sentence that leaves one out.
//
//   node .claude/skills/know-how/bakery-orders.mjs "The bee can buzz."
//
// prints the orders to list for a new sentence. What it finds, over and over
// until nothing new turns up:
// - a helping verb first: "The sun is hot." and "Is the sun hot?";
// - where or when, first: "In the mud we jump.", "Yesterday our team won.",
//   and the doer after it: "On the mat sat the cat.";
// - a how word moved: "Quickly the lizard climbs.";
// - the two sides of "and": "toast and eggs";
// - two little words swapped: "My bug is on a hand." for "A bug is on my hand.".
// It leans toward counting an order as right. What it can't find is a
// describing word that suits another noun ("Many bees visit flowers." for
// "Bees visit many flowers."): list those by hand when writing.

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const set = text => new Set(text.split(' '));
const BE = set('is are was were');
const MODAL = set('can will');
const ASKING = set('who what where when how');
const LITTLE = set('a the my her his our your');
const PRONOUN = set('i we they she he it you');
const PLACE = set('in on at under over by with from to for after during across along around above beneath through down up into');
const PARTICLE = set('away by down');
const TIME = set('today yesterday tonight overnight early nearby together');
/** end in ly, but don't say how ("early" is a when word) */
const NOT_HOW = set('family fly butterfly only silly early');
const how = w => /ly$/.test(w) && !NOT_HOW.has(w);
/** nouns "a" can't go before, though they don't end in s */
const NO_A = set('milk mud water grass sand food toast corn music people teeth sheep');
const ENDS_IN_S = set('bus grass dress glass');

/** Every main verb in the sentences. A new one is added here, or the check says so. */
export const VERBS = set(
  'is are was were can will has have goes lost ride see eat eats like likes go says hug lays drink smell bake bakes take brush tie sit sits sat ran run runs jump jumps ' +
  'sleep sleeps hops hop naps pick look looks kick swim swims sails make makes plant digs reads drives claps rides melts climbs climbed lands flies fly ' +
  'sweeps keeps opens cooks finish live lives fall falls swings walk walks paints painted moves feel feels smells chews chew carry grow grew share built ' +
  'spins hides hide tells need ticks plays play sing slide put becomes crash explore attract hunt froze copy asks ask practices practiced mailed felt ' +
  'followed knitted store visit tastes taste hovered curled won warms cross drifted build float floated glowed glided sewed lit woke rushed bury covered ' +
  'chopped rested rumbled buried told packed squeezed reached waited sounded blinked tangled poured cracked sprayed answered picked carries crossed wore ' +
  'hiked spun galloped pinched sprouted paddled smelled repeated huddle solved repaired destroyed help wants bear floats turn'
);

const keyOf = words => words.map(w => w.toLowerCase()).join(' ');
const singular = w => ENDS_IN_S.has(w) || (!w.endsWith('s') && !NO_A.has(w));

/** Where the last where-or-when phrase starts ("in the mud"), or -1. */
function phraseAt(words) {
  for (let i = words.length - 2; i > 0; i--) {
    if (PLACE.has(words[i])) return i;
    if (VERBS.has(words[i]) && !LITTLE.has(words[i - 1])) return -1;
  }
  return -1;
}
const verbAt = words => words.findIndex((w, i) => i > 0 && VERBS.has(w) && !LITTLE.has(words[i - 1]));

/** The orders one move away from this one. */
function moves({ words, ask }) {
  const out = [];
  const add = (list, asks = ask) => out.push({ words: list, ask: asks });
  const n = words.length;
  const first = words[0];
  const verb = verbAt(words);

  // toast and eggs
  const and = words.indexOf('and');
  if (and > 0 && and < n - 1) add([...words.slice(0, and - 1), words[and + 1], 'and', words[and - 1], ...words.slice(and + 2)]);

  // two little words swapped
  const little = words.flatMap((w, i) => (LITTLE.has(w) ? [i] : []));
  const nounOf = i => {
    let j = i + 1;
    while (j + 1 < n && !VERBS.has(words[j + 1]) && !PLACE.has(words[j + 1]) && !TIME.has(words[j + 1]) && !how(words[j + 1]) && words[j + 1] !== 'and') j++;
    return words[j];
  };
  const takes = (w, at) => w !== 'a' || (!/^[aeiou]/.test(words[at + 1]) && singular(nounOf(at)));
  for (const i of little) for (const j of little) {
    if (i >= j || words[i] === words[j] || !takes(words[i], j) || !takes(words[j], i)) continue;
    const list = [...words];
    [list[i], list[j]] = [list[j], list[i]];
    add(list);
  }

  const asksFirst = ASKING.has(first);
  const helperFirst = BE.has(first) || MODAL.has(first);
  const placeFirst = PLACE.has(first) || TIME.has(first) || how(first) || PARTICLE.has(first);

  // where or when, first
  const at = phraseAt(words);
  if (!helperFirst && !placeFirst && at > 0) {
    const phrase = words.slice(at), rest = words.slice(0, at);
    const beBefore = BE.has(rest.at(-1));
    if (asksFirst) {
      if (/^(in|for|during)$/.test(phrase[0]) && !beBefore) add([...phrase, ...rest]);
    } else if (verb > 0 && at > verb) {
      add([...phrase, ...rest]);
      if (verb === rest.length - 1 && !PRONOUN.has(first)) add([...phrase, rest[verb], ...rest.slice(0, verb)]);
      const before = phraseAt(rest);
      if (before > verb) add([...rest.slice(0, before), ...phrase, ...rest.slice(before)]);
    }
  }

  // a when word, or a how word, moved
  const last = words[n - 1];
  if (!placeFirst && !helperFirst) {
    const t = words.findIndex((w, i) => i > 0 && TIME.has(w));
    if (t > 0) add([words[t], ...words.slice(0, t), ...words.slice(t + 1)]);
    if (words[n - 2] === 'all') add([...words.slice(-2), ...words.slice(0, -2)]);
    if (how(last) && verb > 0 && !BE.has(words[verb])) {
      add([last, ...words.slice(0, -1)]);
      if (!asksFirst) add([...words.slice(0, verb), last, ...words.slice(verb, -1)]);
    }
    if ((PARTICLE.has(last) || last === 'nearby') && verb === n - 2) {
      add(PRONOUN.has(first) ? [last, ...words.slice(0, -1)] : [last, words[verb], ...words.slice(0, verb)]);
    }
  }

  // a helping verb first
  if (!asksFirst && !helperFirst && !placeFirst && !ask) {
    const h = words.findIndex((w, i) => i > 0 && (BE.has(w) || MODAL.has(w)));
    if (h > 0) add([words[h], ...words.slice(0, h), ...words.slice(h + 1)], true);
  }
  return out;
}

/** A sentence as its words, and whether it asks. */
export const parse = text => ({ words: text.slice(0, -1).split(' ').map(w => w.toLowerCase()), ask: text.endsWith('?') });
const write = ({ words, ask }) => {
  const line = words.map(w => (w === 'i' ? 'I' : w)).join(' ');
  return line[0].toUpperCase() + line.slice(1) + (ask ? '?' : '.');
};
export const orderKey = text => keyOf(parse(text).words);

/** Every other right order of this sentence's words that code can find. */
export function otherOrders(text) {
  const start = parse(text);
  const seen = new Map([[keyOf(start.words), start]]);
  const todo = [start];
  while (todo.length) for (const m of moves(todo.pop())) {
    const key = keyOf(m.words);
    if (!seen.has(key)) { seen.set(key, m); todo.push(m); }
  }
  seen.delete(keyOf(start.words));
  return [...seen.values()].map(write);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const text of process.argv.slice(2)) {
    console.log(text);
    if (verbAt(parse(text).words) < 0) console.log('  its verb is not in VERBS: add it');
    for (const o of otherOrders(text)) console.log(`  ${o}`);
  }
}
