// Boat Race's rules (GAME-10a to GAME-10d), as they play in the teacher's
// pick: the start screen's choices, the boats, the winding river and its
// special spaces, the questions a race deals, how far a boat moves, and the
// results. No React here: BoatRace.tsx plays it, and boat-race-check.mjs
// (know-how) tests it in Node. Luna's lines are in lines.ts; the passages
// are in src/data/grade34/mainIdea.ts (Level 1) and mainIdeaLevel2.ts.

import { MAIN_IDEA_PASSAGES, type MainIdeaChoice, type MainIdeaPassage } from '@/data/grade34/mainIdea';
import { MAIN_IDEA_LEVEL_2 } from '@/data/grade34/mainIdeaLevel2';
import { shuffle } from '../../engine/content';
import { deal } from '../../engine/deck';

export const BOAT_RACE_ID = 'boat-race';

// ---------- the start screen's choices ----------

/** The four kinds of question, as on the start screen's chips. */
export type AskKind = 'about' | 'title' | 'details' | 'offTopic';

export interface AskDef {
  kind: AskKind;
  /** its chip's name, and the tag over a question */
  name: string;
  /** the line under the chip's name */
  note: string;
}

export const ASKS: AskDef[] = [
  { kind: 'about', name: 'Main idea', note: 'What is it mostly about?' },
  { kind: 'title', name: 'Best title', note: 'Which title fits?' },
  { kind: 'details', name: 'Supporting details', note: 'Tap the 2 that support it' },
  { kind: 'offTopic', name: 'Off-topic sentence', note: 'Find the one that doesn’t belong' }
];

export const askOf = (kind: AskKind): AskDef => ASKS.find(a => a.kind === kind)!;

export type LengthId = 'short' | 'medium' | 'long';

/** How long a race is: spaces from GO to the flag. It takes the place of 20 a play (Alex, 2026-12-08). */
export const LENGTHS: { id: LengthId; name: string; spaces: number }[] = [
  { id: 'short', name: 'Short', spaces: 14 },
  { id: 'medium', name: 'Medium', spaces: 20 },
  { id: 'long', name: 'Long', spaces: 28 }
];

export const spacesOf = (length: LengthId): number => LENGTHS.find(l => l.id === length)?.spaces ?? 20;

export type LevelId = 'level1' | 'level2' | 'mix';

/** The reading level (GAME-10d; Alex, 2026-12-08): Level 1 is 3rd grade, Level 2 is 4th, Mix is both. */
export const LEVELS: { id: LevelId; name: string; note: string }[] = [
  { id: 'level1', name: 'Level 1', note: '3rd grade' },
  { id: 'level2', name: 'Level 2', note: '4th grade' },
  { id: 'mix', name: 'Mix', note: 'Both levels' }
];

/** The passages a level deals. */
export function passagesFor(level: LevelId): MainIdeaPassage[] {
  if (level === 'level2') return MAIN_IDEA_LEVEL_2;
  if (level === 'mix') return [...MAIN_IDEA_PASSAGES, ...MAIN_IDEA_LEVEL_2];
  return MAIN_IDEA_PASSAGES;
}

/** One to this many children, taking turns on one iPad. */
export const MOST_PLAYERS = 5;

export interface Boat {
  id: string;
  /** who sails it, an emoji */
  animal: string;
  /** its name, said on its button: "Fox boat" */
  name: string;
  /** its colour: 1 to 6, the boat's own tint (BoatRace.module.scss) */
  tint: number;
}

/** The six boats to pick from, our own animals, each in its own tint. */
export const BOATS: Boat[] = [
  { id: 'fox', animal: '🦊', name: 'Fox', tint: 1 },
  { id: 'frog', animal: '🐸', name: 'Frog', tint: 2 },
  { id: 'duck', animal: '🦆', name: 'Duck', tint: 3 },
  { id: 'bear', animal: '🐻', name: 'Bear', tint: 4 },
  { id: 'bunny', animal: '🐰', name: 'Bunny', tint: 5 },
  { id: 'penguin', animal: '🐧', name: 'Penguin', tint: 6 }
];

/**
 * Luna's boat, which races a child playing alone (hers races a computer
 * boat). Luna rides in it, drawn (`Boat`), and leaves her perch for it
 * (`ownLuna`), so the screen still has one Luna (DES-12). Its mark on a name
 * chip is her moon, as on its sail: a picture of her there would be a second Luna.
 */
export const LUNA_BOAT: Boat = { id: 'luna', animal: '🌙', name: 'Luna', tint: 0 };

export const boatOf = (id: string): Boat => BOATS.find(b => b.id === id) ?? BOATS[0];

/** What the start screen holds, kept on the device. */
export interface RaceSetup {
  /** how many children play, 1 to 5 */
  players: number;
  /** each player's boat, by id: always five, so a boat stays picked when fewer play */
  boats: string[];
  /** the kinds of question asked; at least one */
  asks: AskKind[];
  length: LengthId;
  level: LevelId;
}

export const DEFAULT_SETUP: RaceSetup = {
  players: 1,
  boats: BOATS.slice(0, MOST_PLAYERS).map(b => b.id),
  asks: ASKS.map(a => a.kind),
  length: 'medium',
  level: 'level1'
};

/** A saved setup made safe: anything missing or wrong takes the default. */
export function setupOf(saved: unknown): RaceSetup {
  const s = (saved && typeof saved === 'object' ? saved : {}) as Partial<RaceSetup>;
  const players = Math.min(MOST_PLAYERS, Math.max(1, Math.round(Number(s.players) || 1)));
  // five different boats, the saved ones first
  const boats: string[] = [];
  for (const id of [...(Array.isArray(s.boats) ? s.boats : []), ...BOATS.map(b => b.id)]) {
    if (boats.length < MOST_PLAYERS && BOATS.some(b => b.id === id) && !boats.includes(id)) boats.push(id);
  }
  const asks = ASKS.map(a => a.kind).filter(k => Array.isArray(s.asks) && s.asks.includes(k));
  return {
    players,
    boats,
    asks: asks.length ? asks : DEFAULT_SETUP.asks,
    length: LENGTHS.some(l => l.id === s.length) ? (s.length as LengthId) : DEFAULT_SETUP.length,
    level: LEVELS.some(l => l.id === s.level) ? (s.level as LevelId) : DEFAULT_SETUP.level
  };
}

/** A player picks a boat; one another player has is swapped, so no two are the same. */
export function pickBoat(setup: RaceSetup, player: number, boatId: string): RaceSetup {
  const boats = [...setup.boats];
  const other = boats.indexOf(boatId);
  if (other === player) return setup;
  if (other >= 0) boats[other] = boats[player];
  boats[player] = boatId;
  return { ...setup, boats };
}

/** A question chip tapped: on or off, but the last one on stays on. */
export function toggleAsk(setup: RaceSetup, kind: AskKind): RaceSetup {
  const on = setup.asks.includes(kind);
  if (on && setup.asks.length === 1) return setup;
  const asks = on ? setup.asks.filter(k => k !== kind) : ASKS.map(a => a.kind).filter(k => k === kind || setup.asks.includes(k));
  return { ...setup, asks };
}

// ---------- the river ----------

export type SpaceKind = 'go' | 'plain' | 'star' | 'rocket' | 'box' | 'whirl' | 'finish';

/** How many special spaces each length has (GAME-10c): as many as hers. */
export const SPECIALS: Record<LengthId, number> = { short: 7, medium: 9, long: 13 };

/**
 * How likely each kind of special space is, past the first of each: her
 * mix, over her three lengths (9 stars, 4 rockets, 9 boxes, 7 whirlpools).
 * Hers lays the same mix every race; ours changes it, so no two rivers are
 * alike (Alex, 2026-12-08: "like Mario Party", a lot to replay).
 */
export const SPECIAL_ODDS: Record<'star' | 'rocket' | 'box' | 'whirl', number> = { star: 9, rocket: 4, box: 9, whirl: 7 };

/** How far a special space sends a boat. */
export const ZOOM = { star: 2, rocket: 3, whirl: -1 } as const;

/**
 * A new river for a race: GO, then a space for each of the length's spaces,
 * the last one the flag. Its special spaces go at random, never on GO,
 * space 1, the space before the flag or the flag: one of each kind, then the
 * rest by SPECIAL_ODDS, so the mix changes from race to race.
 */
export function layRiver(length: LengthId, rand: () => number = Math.random): SpaceKind[] {
  const spaces = spacesOf(length);
  const river: SpaceKind[] = Array.from({ length: spaces + 1 }, (_, i) => (i === 0 ? 'go' : i === spaces ? 'finish' : 'plain'));
  const open = Array.from({ length: spaces - 3 }, (_, i) => i + 2);
  for (let i = open.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [open[i], open[j]] = [open[j], open[i]];
  }
  const kinds = Object.keys(SPECIAL_ODDS) as (keyof typeof SPECIAL_ODDS)[];
  const total = kinds.reduce((n, kind) => n + SPECIAL_ODDS[kind], 0);
  const byOdds = () => {
    let roll = rand() * total;
    for (const kind of kinds) {
      roll -= SPECIAL_ODDS[kind];
      if (roll < 0) return kind;
    }
    return kinds[kinds.length - 1];
  };
  for (let k = 0; k < SPECIALS[length]; k++) river[open[k]] = k < kinds.length ? kinds[k] : byOdds();
  return river;
}

/**
 * Where each space sits on the river: three rows that wind, left to right,
 * then right to left, then left to right again, as hers does. `col` and
 * `row` count from 0; `cols` is the widest row.
 */
export function riverGrid(cells: number): { cols: number; at: { col: number; row: number }[] } {
  const cols = Math.ceil(cells / 3);
  const at = Array.from({ length: cells }, (_, i) => {
    const row = Math.floor(i / cols);
    const k = i % cols;
    return { row, col: row % 2 === 1 ? cols - 1 - k : k };
  });
  return { cols, at };
}

// ---------- a boat, and how it moves ----------

export interface Racer {
  boat: Boat;
  /** "Player 1", or "Luna" */
  name: string;
  /** a child's number from 0; Luna's boat has none */
  player?: number;
  /** spaces from GO */
  at: number;
  /** right on the first try in a row, toward the hot streak */
  streak: number;
  /** a mystery box's Double Move, held for the next move */
  double: boolean;
  /** a mystery box's Whirlpool Shield, held for the next whirlpool */
  shield: boolean;
  /** questions this player had, and got right (on either try) */
  asked: number;
  right: number;
  /** right on the first try, without the hint */
  firstTry: number;
}

/** The race's boats in turn order: each child's, then Luna's when one plays alone. */
export function racersFor(setup: RaceSetup): Racer[] {
  const base = { at: 0, streak: 0, double: false, shield: false, asked: 0, right: 0, firstTry: 0 };
  const kids: Racer[] = Array.from({ length: setup.players }, (_, i) => ({
    ...base,
    boat: boatOf(setup.boats[i]),
    name: `Player ${i + 1}`,
    player: i
  }));
  return setup.players === 1 ? [...kids, { ...base, boat: LUNA_BOAT, name: 'Luna' }] : kids;
}

/** A mystery box's prize, by its odds in hers. */
export type BoxPrize = 'push' | 'boost' | 'mega' | 'double' | 'shield';

export const BOX_ODDS: [BoxPrize, number][] = [
  ['push', 0.28],
  ['boost', 0.24],
  ['mega', 0.1],
  ['double', 0.2],
  ['shield', 0.18]
];

/** How far a box's push, boost and mega boost send a boat. */
export const BOX_ZOOM: Record<'push' | 'boost' | 'mega', number> = { push: 1, boost: 2, mega: 4 };

export function openBox(rand: () => number = Math.random): BoxPrize {
  let r = rand();
  for (const [prize, odds] of BOX_ODDS) {
    if (r < odds) return prize;
    r -= odds;
  }
  return 'shield';
}

/** The hot streak: this many right on the first try in a row… */
export const STREAK_NEEDS = 3;
/** …adds this to that move, and the count starts again. */
export const STREAK_BOOST = 2;

/** One leg of a move, for the river to play one after another, each with its sound and Luna's line. */
export type Leg =
  | { kind: 'sail'; to: number }
  | { kind: 'star' | 'rocket' | 'whirl'; to: number }
  | { kind: 'shielded' }
  | { kind: 'box'; prize: BoxPrize; to: number };

export interface Move {
  legs: Leg[];
  /** the boat after the whole move */
  racer: Racer;
  /** it reached the flag */
  won: boolean;
  /**
   * the whirlpool that pulled the boat back: it's gone for the rest of the
   * race, a plain stop, so a boat moving 1 a turn is never caught in it again
   * and again (GAME-10e, Alex, 2026-12-11). One a shield stops stays.
   */
  calmed?: number;
}

/**
 * A boat moves `spaces` (a held Double Move counts them twice), then does
 * what the space it stops on says. A zoom, a whirlpool or a box's push never
 * sets off the space it lands on. Never past the flag, never back past GO. A
 * whirlpool that pulls the boat back is `calmed`: the race makes it plain.
 */
export function moveBoat(racer: Racer, spaces: number, river: SpaceKind[], rand: () => number = Math.random): Move {
  const finish = river.length - 1;
  let r: Racer = { ...racer };
  const legs: Leg[] = [];
  let calmed: number | undefined;
  const total = r.double ? spaces * 2 : spaces;
  if (r.double) r.double = false;
  r.at = Math.min(finish, r.at + total);
  legs.push({ kind: 'sail', to: r.at });

  const space = river[r.at];
  if (space === 'star' || space === 'rocket') {
    r.at = Math.min(finish, r.at + ZOOM[space]);
    legs.push({ kind: space, to: r.at });
  } else if (space === 'whirl') {
    if (r.shield) {
      r.shield = false;
      legs.push({ kind: 'shielded' });
    } else {
      calmed = r.at;
      r.at = Math.max(0, r.at + ZOOM.whirl);
      legs.push({ kind: 'whirl', to: r.at });
    }
  } else if (space === 'box') {
    const prize = openBox(rand);
    if (prize === 'double') r.double = true;
    else if (prize === 'shield') r.shield = true;
    else r.at = Math.min(finish, r.at + BOX_ZOOM[prize]);
    legs.push({ kind: 'box', prize, to: r.at });
  }
  r = { ...r };
  return { legs, racer: r, won: r.at >= finish, ...(calmed === undefined ? {} : { calmed }) };
}

/**
 * How far a right answer moves a boat, whatever its kind, first try or not
 * (GAME-10e: a kid's play, through Alex, 2026-12-11, "only 1 spot since lots
 * of power ups per question"); the power-ups and the hot streak do the rest.
 */
export const RIGHT_SPACES = 1;

/** Luna's boat moves 1 on her turn, at the children's pace (GAME-10e). */
export const LUNA_SPACES = 1;

/**
 * A right answer moves 1. Three first tries in a row (no hint) add the hot
 * streak's 2, and the count starts again; anything else starts it again too.
 */
export function rightAnswer(racer: Racer, clean: boolean): { racer: Racer; spaces: number; streak: boolean } {
  const r = { ...racer, asked: racer.asked + 1, right: racer.right + 1, firstTry: racer.firstTry + (clean ? 1 : 0) };
  let spaces = RIGHT_SPACES;
  let streak = false;
  if (clean) {
    r.streak += 1;
    if (r.streak >= STREAK_NEEDS) {
      spaces += STREAK_BOOST;
      r.streak = 0;
      streak = true;
    }
  } else {
    r.streak = 0;
  }
  return { racer: r, spaces, streak };
}

/** A second miss: no move, and the streak starts again. */
export const missedAnswer = (racer: Racer): Racer => ({ ...racer, asked: racer.asked + 1, streak: 0 });

/** What "Move my boat N!" says before the move: a held Double Move counts twice. */
export const spacesShown = (racer: Racer, spaces: number): number => (racer.double ? spaces * 2 : spaces);

// ---------- the questions ----------

export interface DetailPick {
  text: string;
  /** it tells more about the main idea: one of the two to tap */
  supports: boolean;
  /** what it is: one of the passage's own, the near one, or the off-topic one */
  kind: 'own' | 'near' | 'offTopic';
}

export interface Question {
  passage: MainIdeaPassage;
  kind: AskKind;
  /** Main idea and Best title: the four choices, in the order shown */
  choices: MainIdeaChoice[];
  /** Supporting details: four sentences, in the order shown */
  details: DetailPick[];
  /** Off-topic sentence: the passage's sentences with the extra one put in */
  sentences: { text: string; odd: boolean }[];
}

/** Its title, for "Passages to look at again": its right "best title". */
export const titleOf = (p: MainIdeaPassage): string => p.title.find(c => c.kind === 'right')?.text ?? '';

/**
 * Supporting details' four: two of the passage's own sentences (never its
 * first; at Level 2 never its last either, as in hers; never one marked
 * `notDetail`, set-up that doesn't back up the main idea, GAME-10f), the
 * off-topic one and the near one.
 */
export function detailsOf(p: MainIdeaPassage, level2: boolean): DetailPick[] {
  // never the first, at Level 2 never the last, and never set-up (GAME-10f)
  const pool = p.lines
    .slice(1, level2 && p.lines.length > 3 ? -1 : undefined)
    .filter(l => !l.notDetail)
    .map(l => l.text);
  const own = shuffle(pool).slice(0, 2).map(text => ({ text, supports: true, kind: 'own' as const }));
  return shuffle<DetailPick>([
    ...own,
    { text: p.near.text, supports: false, kind: 'near' },
    { text: p.offTopic.text, supports: false, kind: 'offTopic' }
  ]);
}

/** Off-topic sentence's passage: the extra sentence goes in at a random place after the first. */
export function withOddOneIn(p: MainIdeaPassage, rand: () => number = Math.random): { text: string; odd: boolean }[] {
  const lines = p.lines.map(l => ({ text: l.text, odd: false }));
  const at = 1 + Math.floor(rand() * lines.length);
  lines.splice(at, 0, { text: p.offTopic.text, odd: true });
  return lines;
}

const questionOf = (passage: MainIdeaPassage, kind: AskKind): Question => ({
  passage,
  kind,
  choices: kind === 'about' || kind === 'title' ? shuffle(passage[kind]) : [],
  details: kind === 'details' ? detailsOf(passage, MAIN_IDEA_LEVEL_2.includes(passage)) : [],
  sentences: kind === 'offTopic' ? withOddOneIn(passage) : []
});

/** Enough questions for the longest race: every boat moving one space each time, and then some. */
export const QUESTIONS_DEALT = 240;

/**
 * A race's questions, in the order asked: a passage nobody has had yet in
 * this race (all of them again once they're used up; the deck keeps them
 * fresh from race to race), and its kind: one of each kind that's on, in a
 * shuffled order, then round again, never the same kind twice in a row. Hers
 * shuffles two of each, so the first few can all look alike (Alex,
 * 2026-12-08: "are there actually other types of questions in here?").
 */
export function dealQuestions(setup: RaceSetup, count = QUESTIONS_DEALT): Question[] {
  const pool = passagesFor(setup.level);
  // the deck's order first, then each time round a fresh shuffle
  const passages: MainIdeaPassage[] = deal(`${BOAT_RACE_ID}:${setup.level}`, pool, pool.length, p => p.id);
  while (passages.length < count) passages.push(...shuffle(pool));
  const kinds: AskKind[] = [];
  while (kinds.length < count) {
    let round = shuffle(setup.asks);
    // a new round never starts with the kind the last one ended on
    if (round.length > 1 && round[0] === kinds[kinds.length - 1]) round = [...round.slice(1), round[0]];
    kinds.push(...round);
  }
  return passages.slice(0, count).map((p, i) => questionOf(p, kinds[i]));
}

// ---------- the end ----------

export interface MissedQuestion {
  title: string;
  kind: AskKind;
  /** the right answer, as the box after the second miss showed it */
  answer: string;
  who: string;
}

/** The right answer, for the box after a second miss and the list at the end. */
export function answerOf(q: Question): string {
  if (q.kind === 'details') return q.details.filter(d => d.supports).map(d => d.text).join(' ');
  if (q.kind === 'offTopic') return q.passage.offTopic.text;
  return q.choices.find(c => c.kind === 'right')?.text ?? '';
}

/** Places, first to last: the farthest boat first, a tie to the one who got there in fewer turns' order. */
export const placesOf = (racers: Racer[]): number[] =>
  racers.map((r, i) => ({ r, i })).sort((a, b) => b.r.at - a.r.at || a.i - b.i).map(({ i }) => i);

export interface RaceResult {
  racers: Racer[];
  /** indexes into `racers`, first place first */
  places: number[];
  missed: MissedQuestion[];
  /** the length raced, for Luna's spaces on the podium */
  spaces: number;
}
