// Sentence Bakery's rules (GAME-23c): what a play bakes, how a round's word
// cookies are dealt, which orders of them are right, and how a sentence is
// written wrong for "Which is right?" (GAME-23e). No screen in here, so
// bakery-play-check.mjs and the voice's scripts can read it in Node.

import type { GradeLevel } from '@/types/reading';
import { BAKERY_SENTENCES, type BakeryGrade, type BakeryLength, type BakerySentence } from '@/data/bakerySentences';
import { shuffle } from '../../engine/content';
import { dealWeekFirst } from '../../engine/deck';
import { mentionsWeekWord } from '../../engine/weekWords';

export const BAKERY_ID = 'sentence-bakery';

/**
 * The ways to play, as hers: put the words in order; that, then the capital
 * and the end mark; or pick the sentence written the right way.
 */
export type Way = 'build' | 'fix' | 'which';
export const WAYS: readonly Way[] = ['build', 'fix', 'which'];

/** How long the sentences are: 3 or 4 words, 5 or 6, or both. */
export type Length = BakeryLength | 'mix';
export const LENGTHS: readonly Length[] = ['short', 'longer', 'mix'];

/** How many sentences a play bakes; 20 to start with, as every game (Alex, 2026-12-24). */
export const SIZES = [10, 20, 30] as const;
export const USUAL_SIZE = 20;
/** Sentences in a batch. */
export const BATCH = 5;

/** What the start page starts a play with, and keeps for next time. */
export interface Setup {
  way: Way;
  length: Length;
  size: number;
}

/** One sentence of a play, once it's built. */
export interface Baked {
  text: string;
  /** right the first time, with no miss and in time */
  first: boolean;
}

/** A whole play: its rounds share it, so each sees what's baked so far. */
export interface Bake {
  size: number;
  done: Baked[];
  /** what each finished batch baked, by id (treats.ts, GAME-23f) */
  treats: string[];
}

export type EndMark = '.' | '?';

export interface Cookie {
  id: string;
  word: string;
}

/** A right order of a round's cookies, as they're written on them, with the end mark it takes. */
export interface Order {
  words: string[];
  end: EndMark;
  /** the whole sentence, as it's right */
  text: string;
}

/** What can be wrong with how a sentence is written, in "Which is right?". */
export type Mistake = 'capital' | 'spaces' | 'end';

/** One of the three ways a sentence is written; the right one has no mistake. */
export interface Spelling {
  text: string;
  mistake?: Mistake;
}

export interface Round {
  way: Way;
  sentence: BakerySentence;
  /** the word cookies, mixed up; none in "Which is right?" */
  cookies: Cookie[];
  /** the three ways it's written, mixed up; "Which is right?" only */
  spellings: Spelling[];
  bake: Bake;
}

const wordsOf = (text: string) => text.slice(0, -1).split(' ');
const endOf = (text: string) => text.slice(-1) as EndMark;
/** The first word without its capital, which the child puts back; "I" always has one. */
const uncapped = (word: string) => (word === 'I' ? word : word[0].toLowerCase() + word.slice(1));

/**
 * Every right order of a round's cookies as they're written. In Build it the
 * first word has its capital and the end mark is on the belt, so another right
 * order counts only when both still fit ("The sun is hot and big."). In Build
 * & fix nothing on the cookies says which was meant, so each counts, with an
 * end mark of its own: "can the bee buzz" asks.
 */
export function rightOrders({ text, alsoRight = [] }: BakerySentence, way: Way = 'build'): Order[] {
  const same = (words: string[]) => [...words].sort().join(' ');
  const orders = [text, ...alsoRight].map(t => {
    const [first, ...rest] = wordsOf(t);
    return { words: [way === 'fix' ? uncapped(first) : first, ...rest], end: endOf(t), text: t };
  });
  const [written] = orders;
  return orders.filter(o => same(o.words) === same(written.words) && (way === 'fix' || o.end === written.end));
}

/** How a full belt went: right, or how many of its first words are, beside the order that comes nearest. */
export function howFar(belt: string[], orders: Order[]): { right: boolean; upTo: number; nearest: Order } {
  let best = { right: false, upTo: -1, nearest: orders[0] };
  for (const order of orders) {
    const wrong = order.words.findIndex((word, i) => belt[i] !== word);
    const upTo = wrong === -1 ? order.words.length : wrong;
    if (upTo > best.upTo) best = { right: wrong === -1, upTo, nearest: order };
  }
  return best;
}

function mixed(sentence: BakerySentence, way: Way): Cookie[] {
  const orders = rightOrders(sentence, way);
  const cookies = orders[0].words.map((word, i) => ({ id: `${i}-${word}`, word }));
  let deal = shuffle(cookies);
  // never already in order, whichever order that is
  while (howFar(deal.map(c => c.word), orders).right) deal = shuffle(cookies);
  return deal;
}

/** A sentence written with one mistake in it. */
export const MISWRITTEN: Record<Mistake, (text: string) => string> = {
  capital: text => text[0].toLowerCase() + text.slice(1),
  spaces: text => text.replaceAll(' ', ''),
  end: text => text.slice(0, -1)
};
const PAIRS: readonly [Mistake, Mistake][] = [
  ['capital', 'spaces'],
  ['capital', 'end'],
  ['spaces', 'end']
];

/** The right way and two with different mistakes, mixed up. */
export const threeWays = (text: string, pair: readonly Mistake[]): Spelling[] =>
  shuffle([{ text }, ...pair.map(mistake => ({ text: MISWRITTEN[mistake](text), mistake }))]);

/** A play's rounds: new sentences first, and one with a word of the week before the rest (CUR-9). */
export function dealBake(grade: GradeLevel, { way, length, size }: Setup): Round[] {
  const sets = BAKERY_SENTENCES[grade as BakeryGrade];
  if (!sets) return [];
  const pool = length === 'mix' ? [...sets.short, ...sets.longer] : sets[length];
  const bake: Bake = { size, done: [], treats: [] };
  // each two mistakes as often as the others, in no set order
  let pairs: (readonly [Mistake, Mistake])[] = [];
  const nextPair = () => {
    if (!pairs.length) pairs = shuffle([...PAIRS]);
    return pairs.pop()!;
  };
  return dealWeekFirst(BAKERY_ID, pool, size, s => s.text, s => mentionsWeekWord(s.text)).map(sentence => ({
    way,
    sentence,
    cookies: way === 'which' ? [] : mixed(sentence, way),
    spellings: way === 'which' ? threeWays(sentence.text, nextPair()) : [],
    bake
  }));
}

/** A sentence is built: it joins the play's tray. */
export const putInBake = (bake: Bake, baked: Baked) => {
  bake.done.push(baked);
};

/** Which batch sentence `n` (from 0) is in, and how many there are, counting from 1. */
export const batchAt = (n: number) => Math.floor(n / BATCH) + 1;

/** How a play went, for the end page's title. */
export type Went = 'all' | 'most' | 'some';
export function howItWent({ done }: Bake): Went {
  const first = done.filter(d => d.first).length;
  if (first === done.length) return 'all';
  return first * 2 >= done.length ? 'most' : 'some';
}
