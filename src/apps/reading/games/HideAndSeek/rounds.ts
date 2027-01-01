// Mochi's Hide & Seek's rules (GAME-22c): the levels each grade gets, how a
// play's questions are dealt and mixed, and what a play keeps. No screen in
// here, so mochi-play-check.mjs and the voice's scripts can read it in Node.

import type { GradeLevel } from '@/types/reading';
import { ASKED_SPOTS, CLASH, GRADE2_SENTENCES, GRADE34_SENTENCES, HERE_SENTENCES, PLACES, STORY_ASKS, THINGS, type HereSentence, type PhraseSentence, type Place, type Spot, type StoryAsk } from '@/data/hideAndSeek';
import { shuffle } from '../../engine/content';
import { deal, dealWeekFirst } from '../../engine/deck';
import { mentionsWeekWord } from '../../engine/weekWords';

export const HIDE_ID = 'hide-and-seek';

/**
 * The levels, as hers: 1, see the picture and pick the sentence; 2, read the
 * sentence and pick the picture; 3, tap the preposition; 4, tap it, then its
 * object; 5, is this word a preposition here? 6 isn't hers but the teacher's
 * own idea (GAME-27): a little story, and which preposition tells what's asked.
 */
export type Level = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Every level is on the start page at every grade (Alex, 2026-12-29: with only a
 * grade's own there, the others looked lost). Level 5 is grade 5 on hers, and may
 * go: "maybe lets include it but if anything we can take it out". To take it out,
 * drop the 5 here and below; then its file (IsItHere.tsx) and its sentences can go too.
 */
export const LEVELS: readonly Level[] = [1, 2, 3, 4, 5, 6];
/** Each grade's own (Alex, 2026-12-25). The rest step back and say whose they are, and can still be picked. */
export const GRADE_LEVELS: Partial<Record<GradeLevel, readonly Level[]>> = {
  grade1: [1, 2],
  grade2: [1, 2, 3],
  grade34: [3, 4, 5, 6]
};
export const levelsFor = (grade: GradeLevel): readonly Level[] => GRADE_LEVELS[grade] ?? [1];

/** How a level's grades read when it isn't this grade's: "1st & 2nd grade". */
const GRADE_NAMES: Partial<Record<GradeLevel, readonly string[]>> = { grade1: ['1st'], grade2: ['2nd'], grade34: ['3rd', '4th'] };
export function gradesOf(level: Level): string {
  const names = (Object.keys(GRADE_LEVELS) as GradeLevel[]).filter(g => levelsFor(g).includes(level)).flatMap(g => GRADE_NAMES[g] ?? []);
  return `${names.length > 2 ? `${names[0]} to ${names[names.length - 1]}` : names.join(' & ')} grade`;
}

/** How many questions a play has; 20 to start with, as every game. */
export const SIZES = [10, 20, 30] as const;
export const USUAL_SIZE = 20;
/** Every ten paw prints, a friend comes out (GAME-22g). */
export const PAWS = 10;
/** Where they hide: one of these by chance each time, none twice in a play (Alex, 2026-12-26). */
export const HIDEOUTS = ['bush', 'box', 'tent'] as const;
export type Hideout = (typeof HIDEOUTS)[number];

/** What the start page starts a play with, and keeps for each grade. */
export interface Setup {
  /** one or more, lowest first */
  levels: readonly Level[];
  size: number;
}

/** One question answered. */
export interface Found {
  /** its sentence, with its preposition apart, to mark it in the list at the end */
  before: string;
  prep: string;
  after: string;
  /** right the first time, with no miss and in time */
  first: boolean;
}

/** A whole play: its rounds share it, so each sees what's found so far. */
export interface Hunt {
  size: number;
  done: Found[];
  /** who came out after each ten, by id (friends.ts) */
  friends: string[];
  /** … and where each of them hides, dealt as the play starts */
  hideouts: Hideout[];
  /** the levels whose job Luna has said already */
  asked: Set<Level>;
}

export type Round = { hunt: Hunt } & (
  | {
      level: 1 | 2;
      spot: Spot;
      /** the right place and two more of the same thing's, mixed up */
      places: Place[];
    }
  | { level: 3 | 4; sentence: PhraseSentence }
  | { level: 5; here: HereSentence }
  | { level: 6; asked: StoryAsk }
);
export type PlaceRound = Extract<Round, { level: 1 | 2 }>;
export type WordRound = Extract<Round, { level: 3 | 4 }>;
export type HereRound = Extract<Round, { level: 5 }>;
export type StoryRound = Extract<Round, { level: 6 }>;

export const spotKey = ({ thing, place }: Spot) => `${thing}-${place}`;

/** Two other places the same thing is drawn with, neither of them true of the picture too. */
export function wrongPlaces({ thing, place }: Spot): Place[] {
  const clash = (other: Place) => CLASH.some(pair => pair.includes(place) && pair.includes(other));
  return shuffle((THINGS[thing].places as readonly Place[]).filter(p => p !== place && !clash(p))).slice(0, 2);
}

/** `size` questions' levels: each as often as the others, in no set order, none far behind. */
export function mixLevels(levels: readonly Level[], size: number): Level[] {
  const mixed: Level[] = [];
  while (mixed.length < size) mixed.push(...shuffle([...levels]));
  return mixed.slice(0, size);
}

/** A play's rounds. Levels 1 and 2 share the pictures, and 3 and 4 the sentences, so nothing comes twice in a play. */
export function dealHunt(grade: GradeLevel, { levels, size }: Setup): Round[] {
  const hunt: Hunt = { size, done: [], friends: [], hideouts: shuffle([...HIDEOUTS]).slice(0, size / PAWS), asked: new Set() };
  const order = mixLevels(levels, size);
  const many = (...of: Level[]) => order.filter(l => of.includes(l)).length;

  const spots = deal(`${HIDE_ID}:spots`, [...ASKED_SPOTS], many(1, 2), spotKey, s => s.thing);

  const pool = grade === 'grade34' ? [...GRADE34_SENTENCES] : [...GRADE2_SENTENCES];
  const [deck, text, about] = [`${HIDE_ID}:sentences`, (s: PhraseSentence) => s.text, (s: PhraseSentence) => s.words[s.prep].word.toLowerCase()];
  // one with a word of the week before the rest (CUR-9); else a preposition not asked yet first
  const sentences = pool.some(s => mentionsWeekWord(s.text))
    ? dealWeekFirst(deck, pool, many(3, 4), text, s => mentionsWeekWord(s.text))
    : deal(deck, pool, many(3, 4), text, about);

  // about as many that are as aren't
  const here = many(5);
  const are = Math.random() < 0.5 ? Math.floor(here / 2) : Math.ceil(here / 2);
  const some = (yes: boolean, n: number) => deal(`${HIDE_ID}:here-${yes ? 'yes' : 'no'}`, HERE_SENTENCES.filter(s => !s.why === yes), n, s => s.text, s => s.words[s.marked]);
  const heres = shuffle([...some(true, are), ...some(false, here - are)]);

  // a story comes once in a play, with the question it didn't have last time
  const stories = deal(`${HIDE_ID}:stories`, [...new Set(STORY_ASKS.map(a => a.story))], many(6), s => s.text);
  const asks = stories.map(story => deal(`${HIDE_ID}:story-asks`, STORY_ASKS.filter(a => a.story === story), 1, a => `${a.ask.text} ${story.text}`)[0]);

  return order.map((level): Round => {
    if (level <= 2) {
      const spot = spots.pop()!;
      return { level: level as 1 | 2, hunt, spot, places: shuffle([spot.place, ...wrongPlaces(spot)]) };
    }
    if (level === 5) return { level, hunt, here: heres.pop()! };
    if (level === 6) return { level, hunt, asked: asks.shift()! };
    return { level: level as 3 | 4, hunt, sentence: sentences.shift()! };
  });
}

/** Words `from` up to `to` of a sentence, with their punctuation. */
const run = (words: readonly { word: string; after: string }[], from: number, to: number) =>
  words
    .slice(from, to)
    .map(w => w.word + w.after)
    .join(' ');
/** A round's sentence for the list at the end, its preposition apart. */
export function foundOf(round: Round, first: boolean): Found {
  if (round.level <= 2) {
    const { spot } = round as PlaceRound;
    return { before: 'Mochi is ', prep: PLACES[spot.place], after: ` ${THINGS[spot.thing].the}.`, first };
  }
  if (round.level === 5) {
    const { words, marked, why } = (round as HereRound).here;
    // a word that isn't one there isn't marked as one
    if (why) return { before: words.join(' '), prep: '', after: '', first };
    return { before: words.slice(0, marked).join(' ') + ' ', prep: words[marked], after: ` ${words.slice(marked + 1).join(' ')}`, first };
  }
  const { words, prep } = round.level === 6 ? (round as StoryRound).asked.sentence : (round as WordRound).sentence;
  return { before: prep ? `${run(words, 0, prep)} ` : '', prep: words[prep].word, after: `${words[prep].after} ${run(words, prep + 1, words.length)}`, first };
}

/** How a play went, for the end page's title. */
export type Went = 'all' | 'most' | 'some';
export function howItWent({ done }: Hunt): Went {
  const first = done.filter(d => d.first).length;
  if (first === done.length) return 'all';
  return first * 2 >= done.length ? 'most' : 'some';
}
