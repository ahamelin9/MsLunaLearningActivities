// Word Quest's rules (GAME-12a), as hers: a trip of at most 12 questions to
// walk a world's 8 stops, a stop for each right answer; stars by how few
// questions it took; the worlds open one by one. What the device keeps: the
// open worlds (`gameLevels`, as Comma Train's levels), and the world picked,
// each world's best stars and the explorer picked (`gameSetups`), in
// utils/storage.ts.

import {
  MOST_QUESTIONS,
  SENTENCES,
  STOPS,
  WORLDS,
  canTap,
  hitsOf,
  playable,
  type QuestSentence,
  type WordKind
} from '@/data/grade34/kindsOfWords';
import { storageService } from '@/utils/storage';
import type { SquishyColour, SquishyKind } from '@/components/kit';
import { deal, dealtLast } from '../../engine/deck';
import { SQUISHY_KINDS, coloursOf, shownColour } from '../../engine/squishies';

export const WORD_QUEST_ID = 'word-quest';

export { MOST_QUESTIONS, STOPS };
/** How often a question asks about the world's newest kind; otherwise any of its kinds, the newest too (hers). */
const NEWEST_SHARE = 0.4;
/** How often a question that can be "Tap it" is (hers). */
const TAP_SHARE = 0.5;

/** The stars a trip earns (hers): the landmark in 8 questions, 3; in 9 or 10, 2; in 11 or 12, 1; not reached, none. */
export function tripStars(reached: boolean, questions: number): 0 | 1 | 2 | 3 {
  if (!reached) return 0;
  if (questions <= STOPS) return 3;
  if (questions <= STOPS + 2) return 2;
  return 1;
}

/** "What part of speech is …?" about a marked word, or "Tap the noun in this sentence." */
export type QuestionMode = 'which' | 'tap';

export interface Question {
  sentence: QuestSentence;
  kind: WordKind;
  mode: QuestionMode;
  /** the word it's about: the marked one, or the one to tap */
  at: number;
  /** "What part of speech?": a button for each of the world's kinds; "Tap it": none (its words are the choices) */
  choices: WordKind[];
}

/** A question's kind, as hers picks it: the newest 4 times in 10, otherwise any of the world's kinds. */
export function pickKind(world: number, rand: () => number = Math.random): WordKind {
  const { kinds, newest } = WORLDS[world];
  return rand() < NEWEST_SHARE ? newest : kinds[Math.floor(rand() * kinds.length)];
}

/** What a sentence asks about a kind it holds: "Tap it" half the time it can be (hers), else a word of it, marked. */
export function questionOf(world: number, sentence: QuestSentence, kind: WordKind, rand: () => number = Math.random): Question {
  const hits = hitsOf(sentence, kind);
  if (canTap(sentence, kind) && rand() < TAP_SHARE) return { sentence, kind, mode: 'tap', at: hits[0], choices: [] };
  return { sentence, kind, mode: 'which', at: hits[Math.floor(rand() * hits.length)], choices: WORLDS[world].kinds };
}

/** Each world's deck of sentences (engine/deck.ts). */
const deckOf = (world: number) => `${WORD_QUEST_ID}:${world}`;

/**
 * A trip's 12 questions, dealt as it starts. Their kinds as hers picks them;
 * then, for each kind, sentences holding a word of it, from the world's deck
 * [ours: every sentence comes before any comes again, as in every game here
 * (GAME-8), where hers only skips the last 8]. None twice in a trip, and none
 * the trip before took while there are others.
 */
export function dealTrip(world: number, rand: () => number = Math.random): Question[] {
  const kinds = Array.from({ length: MOST_QUESTIONS }, () => pickKind(world, rand));
  const before = new Set(dealtLast(deckOf(world), MOST_QUESTIONS));
  const taken = new Set<string>();
  const dealt = new Map<WordKind, QuestSentence[]>();
  for (const kind of new Set(kinds)) {
    const count = kinds.filter(k => k === kind).length;
    const holding = SENTENCES.filter(x => hitsOf(x, kind).length > 0 && !taken.has(x.text));
    const fresh = holding.filter(x => !before.has(x.text));
    const pool = fresh.length >= count ? fresh : holding;
    const sentences = deal(deckOf(world), pool, count, x => x.text);
    sentences.forEach(x => taken.add(x.text));
    dealt.set(kind, sentences);
  }
  return kinds.map(kind => questionOf(world, dealt.get(kind)!.shift()!, kind, rand));
}

// ---------- what the device keeps ----------

/** The world picked (from 0), each world's best stars, and the explorer picked (GAME-12d): a squishy kind. */
export interface QuestSave {
  world: number;
  stars: number[];
  explorer?: SquishyKind;
}

/** The save, made safe: an old or broken one gives world 1 and no stars. */
export function saveOf(raw: unknown): QuestSave {
  const r = (raw ?? {}) as Partial<QuestSave>;
  const stars = WORLDS.map((_, i) => {
    const n = Array.isArray(r.stars) ? Number(r.stars[i]) : 0;
    return Number.isInteger(n) && n >= 0 && n <= 3 ? n : 0;
  });
  const world = Number.isInteger(r.world) && isOpen(r.world as number) ? (r.world as number) : 0;
  const explorer = SQUISHY_KINDS.some(k => k.kind === r.explorer) ? r.explorer : undefined;
  return { world, stars, explorer };
}

export const questSave = (): QuestSave => saveOf(storageService.gameSetup(WORD_QUEST_ID));

const keep = (save: QuestSave) => storageService.setGameSetup(WORD_QUEST_ID, save);

/** The world picked on the start screen, kept for next time. */
export const pickWorld = (world: number) => keep({ ...questSave(), world });

// ---------- the explorer (GAME-12d) ----------

/** Who walks the trail: a squishy, by its kind and the colour it shows. */
export interface Explorer {
  kind: SquishyKind;
  colour: SquishyColour;
  name: string;
}

/** Until a squishy is picked from the shelf, the Squish Ball walks (Alex's first guess, to change). */
export const FIRST_EXPLORER: Explorer = { kind: 'ball', colour: 'oat', name: 'Squish Ball' };

/** The colour a kind shows, as the shelf shows it: the one its dots picked, else the rarest found (DES-37). */
function colourOf(kind: SquishyKind, owned: string[], chosen: Record<string, string>): SquishyColour | undefined {
  const found = coloursOf(kind).filter(c => owned.includes(`${kind}:${c}`));
  return found.length ? shownColour(kind, found, chosen) : undefined;
}

/** The explorer picked, while it's on the shelf, in the colour the shelf shows; else the Squish Ball. */
export function explorerOf(save: QuestSave, owned: string[], chosen: Record<string, string> = {}): Explorer {
  const colour = save.explorer && colourOf(save.explorer, owned, chosen);
  if (!save.explorer || !colour) return FIRST_EXPLORER;
  return { kind: save.explorer, colour, name: SQUISHY_KINDS.find(k => k.kind === save.explorer)!.name };
}

/** A squishy from the shelf picked to walk the trail, kept for next time. */
export const pickExplorer = (kind: SquishyKind) => keep({ ...questSave(), explorer: kind });

/**
 * Start over (GAME-12d, as hers): Word Quest as new, world 1 only and no
 * stars. The explorer stays, as the squishies do: they're the app's shelf
 * [ours: hers takes the explorers too].
 */
export function startOver() {
  storageService.resetLevels(WORD_QUEST_ID);
  keep({ world: 0, stars: WORLDS.map(() => 0), explorer: questSave().explorer });
}

/** A trip's stars: kept when they beat the world's best. */
export function keepStars(world: number, stars: number) {
  const save = questSave();
  if (stars > save.stars[world]) keep({ ...save, stars: save.stars.map((n, i) => (i === world ? stars : n)) });
}

/** How many worlds are open, from world 1: finishing one opens the next. */
const openCount = () => Math.min(storageService.levelsOpen(WORD_QUEST_ID), WORLDS.length);

/** World `i` (from 0) can be picked: it's open, and it can be played yet. */
export const isOpen = (i: number) => i >= 0 && i < openCount() && playable(WORLDS[i]);

/**
 * World `i`'s landmark is reached: the next world opens. Its index when this
 * opened it and it can be played; else null (it was open, or it's the last).
 */
export function finishWorld(i: number): number | null {
  if (i + 1 >= WORLDS.length) return null;
  const opened = storageService.openLevel(WORD_QUEST_ID, i + 2);
  return opened && playable(WORLDS[i + 1]) ? i + 1 : null;
}

// ---------- a trip's end ----------

/** A word not right the first time, for "Words to look at again". */
export interface MissedWord {
  word: string;
  kind: WordKind;
  sentence: string;
}

/** How a trip went, for its end screen. */
export interface TripResult {
  world: number;
  reached: boolean;
  /** questions asked */
  questions: number;
  /** stops walked */
  stops: number;
  stars: 0 | 1 | 2 | 3;
  /** each kind asked: right the first time, of how many */
  tally: { kind: WordKind; right: number; asked: number }[];
  missed: MissedWord[];
  /** the world this trip opened, if any */
  opened: number | null;
}

/** The trip's result, made safe: the shell hands it over as it was reported. */
export const resultOf = (result: unknown): TripResult | null => {
  const r = result as TripResult | null;
  return r && Array.isArray(r.tally) && Array.isArray(r.missed) ? r : null;
};
