// Comma Train's rounds (GAME-13a, GAME-13b), as hers: four levels, all open;
// a round of 10 sentences mixed from the three kinds of list [hers has 8;
// ours 10, Alex, 2026-12-13]; 2 tickets for a sentence right the first time,
// 1 the second, none after [hers: 3 and 1; ours 2, Alex, same day]. No React
// and no save here (save.ts): commas-check.mjs (know-how) deals rounds in
// Node and holds them to the rule.

import { LISTS, type CommaSentence, type ListKind } from '@/data/grade34/commas';
import type { SpeechPart } from '@/utils/pronunciation';
import { deal } from '../../engine/deck';
import { starsFor } from '../../engine/stars';
import { broken, parseList, rightCommas, twoWrong, whyOf, withCommas, type Gap, type LastComma, type ListSentence } from './commaRules';

export const COMMA_TRAIN_ID = 'comma-train';
export const SENTENCES_PER_ROUND = 10;

/** How a level asks: pick the sentence written right, tap the gaps, or fix a broken train. */
export type LevelMode = 'pick' | 'tap' | 'fix';

export interface Level {
  level: number;
  name: string;
  /** what it asks, on its card */
  note: string;
  mode: LevelMode;
  /** how many of each kind a round deals (hers) */
  mix: Partial<Record<ListKind, number>>;
}

/** The levels, as hers [ours: their names]; 3 and 4 are GAME-13b's. */
export const LEVELS: Level[] = [
  { level: 1, name: 'Find the Train', note: 'Pick the sentence that uses commas correctly.', mode: 'pick', mix: { words: 5, longer: 3, two: 2 } },
  { level: 2, name: 'Add the Hooks', note: 'Tap between the words to put the commas in.', mode: 'tap', mix: { words: 10 } },
  { level: 3, name: 'Big Cars', note: 'Lists of longer things. Watch for lists of only two!', mode: 'tap', mix: { longer: 8, two: 2 } },
  { level: 4, name: 'Train Repair', note: 'Some commas are missing or in the wrong place. Fix them.', mode: 'fix', mix: { words: 4, longer: 4, two: 2 } }
];

export const levelOf = (level: number): Level => LEVELS.find(l => l.level === level) ?? LEVELS[0];

/** One sentence of a round. */
export interface Sentence {
  sentence: CommaSentence;
  kind: ListKind;
  list: ListSentence;
  /** level 1: the three ways it's written, shuffled, one right */
  options: string[];
  /** the commas it starts with: none, or level 4's broken train */
  start: Gap[];
  /** "Read it to me": the sentence whole, with its commas */
  readAloud: SpeechPart[];
  /** why its commas go where they do, said after every answer (as parts, so the voice audit plays them) */
  why: SpeechPart[];
}

export interface Round {
  level: number;
  lastComma: LastComma;
  sentences: Sentence[];
  /** the cheer said first; the rest follow it in turn */
  firstCheer: number;
}

const shuffle = <T>(items: T[], rand: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

function sentenceOf(level: Level, kind: ListKind, sentence: CommaSentence, rule: LastComma, rand: () => number): Sentence {
  const list = parseList(sentence.marked);
  const options = level.mode === 'pick' ? shuffle([list.said, ...twoWrong(list, rule, rand).map(w => withCommas(list.words, w.commas))], rand) : [];
  const start = level.mode === 'fix' ? broken(list, rule, rand) : [];
  return { sentence, kind, list, options, start, readAloud: [{ text: list.said }], why: [{ text: whyOf(list) }] };
}

/**
 * A round's 10 sentences at a level, its kinds mixed as hers. Each kind deals
 * from its own deck (engine/deck.ts), so every sentence comes before any
 * comes again, whatever the level.
 */
export function dealRound(levelNumber: number, rule: LastComma, rand: () => number = Math.random): Round {
  const level = levelOf(levelNumber);
  const picked: Sentence[] = [];
  for (const [kind, count] of Object.entries(level.mix) as [ListKind, number][]) {
    for (const s of deal(`${COMMA_TRAIN_ID}:${kind}`, LISTS[kind], count, s => s.id)) picked.push(sentenceOf(level, kind, s, rule, rand));
  }
  return { level: level.level, lastComma: rule, sentences: shuffle(picked, rand), firstCheer: Math.floor(rand() * 1000) };
}

/**
 * The tickets a sentence wins: right the first time, 2; the second, 1; after
 * that, none. Hers gives 3 the first time; Alex made it 2 (GAME-13f) when one
 * first-try sentence showed "this round: 3" beside one green dot.
 */
export const ticketsFor = (tries: number): number => (tries === 1 ? 2 : tries === 2 ? 1 : 0);

/** How a sentence went, for its dot: right the first time, the second, or after that (or shown). */
export type Went = 'first' | 'second' | 'missed';
export const wentOf = (tries: number, shown: boolean): Went => (shown || tries > 2 ? 'missed' : tries === 2 ? 'second' : 'first');

/** What a round reports for its end screen. */
export interface RoundResult {
  level: number;
  /** each sentence done: how it went, and how it's written right */
  done: { went: Went; said: string }[];
  tickets: number;
  /** the class train's new cars this round (GAME-13c) */
  newCars: string[];
}

/**
 * A round's stars, from its right answers only (Alex, 2026-12-11: "how come I
 * got 3 stars even though I got some wrong?"): the app's rule (PRG-1), 3 for
 * every sentence right the first time, 2 for at least half, 1 for fewer; the
 * time it took moves none of them (PRG-10's lift is for the lessons).
 */
export const starsOf = (firstTry: number, asked: number): 1 | 2 | 3 => starsFor(firstTry, Math.max(1, asked));

/** How a round went, for its title and Luna's last line: it follows the stars. */
export type HowItWent = 'top' | 'good' | 'practice';
export const howItWent = (firstTry: number, asked: number): HowItWent =>
  (({ 3: 'top', 2: 'good', 1: 'practice' }) as const)[starsOf(firstTry, asked)];

export const resultOf = (result: unknown): RoundResult | null => {
  const r = result as Partial<RoundResult> | null;
  return r && Array.isArray(r.done) ? (r as RoundResult) : null;
};

/** The right commas for a sentence, as the switch has it: the last comma in, as it's written. */
export const answerOf = (s: Sentence): Gap[] => rightCommas(s.list);
