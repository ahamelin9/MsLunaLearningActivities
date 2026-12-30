import type React from 'react';
import type { GradeLevel } from '../../../types/reading';
import type { Difficulty } from './content';
import type { LunaMood } from './luna';
import type { SpeechPart } from '../../../utils/pronunciation';
import type { TimerKind } from './timer';
import type { KeyItem } from '../../../components/kit/KeyTable/KeyTable';
import type { HowToStep } from '../../../components/kit/HowTo/HowTo';

export interface GameContext {
  grade: GradeLevel;
  difficulty: Difficulty;
  roundIndex: number;
  totalRounds: number;
  /** the round this play began on: 0, or where a lesson left part-way picks up (PRG-8) */
  firstRound: number;
  /** the value picked on a game's own start choice (a level, a world, how many players); else undefined */
  choice?: number;
}

/** One option of a game's own start choice (GAME-13a). */
export interface StartOption {
  value: number;
  /** the words on its button: "Level 2", "3 players" */
  label: string;
  /** what Luna says when it's tapped, a whole line: "Level 2" */
  said: string;
  /** not open yet: it looks locked (dashed, a lock), and a tap says so */
  locked?: boolean;
}

/**
 * A game's own choice on its start screen, in place of "how tricky"
 * (GAME-13a): a level, a world, how many players. The value picked reaches
 * `makeRounds` and the round (`ctx.choice`). "Play again" goes back to the
 * start screen, so a level a play has just opened shows there.
 */
export interface StartChoice {
  /** what Luna asks after the mission, written above the options: "Pick a level" */
  label: string;
  /** the options, read each time the start screen opens (a lock may have opened) */
  options: () => StartOption[];
  /** the value picked as the start screen opens; left out, the first option that isn't locked */
  initial?: () => number;
}

/**
 * A game's own start screen (GAME-10a: the teacher's picked games have
 * theirs), drawn on the stage in place of the picture, "how tricky" and
 * "Let's play!". It keeps its own choices (`storageService.gameSetup`) and
 * starts the play with them: the setup reaches `makeRounds`.
 */
export interface StartProps {
  onStart: (setup: unknown) => void;
  /** Luna says a line on her perch, for a tap on one of its choices */
  say: (line: string) => void;
  /**
   * Opens the game's power-up key (GAME-17), for its "See all power-ups!":
   * there for a game with `powerUps`, the same table as the perch's key.
   */
  openKey?: () => void;
}

/** What a game reported at its end (`api.report`), for its own done screen. */
export interface SummaryProps {
  result: unknown;
}

/**
 * The contract every mini-game plays against. The shell owns the loop
 * (start, feedback, reward, next); a game only says what happened.
 */
export interface GameApi {
  ctx: GameContext;
  /** misses so far in this round */
  attempts: number;
  /** 0 = no help yet, 1 = nudge, 2 = show me */
  hintLevel: 0 | 1 | 2;
  /** the round is over, or an answer is being said; ignore further input */
  locked: boolean;
  /** the round is won, and its answer has been said: a win that `waits` can show its "Next" button (GAME-23c) */
  won: boolean;
  /**
   * Whether this round has had an answer yet (BUG-28). A round's opening
   * question, said on a timer, doesn't play once it has, so it never cuts off
   * a quick child's answer.
   */
  answered: () => boolean;
  /**
   * The one way to answer (FB-1): the shell says `say` (the choice, a
   * read-back), waits for it to end, then reacts, so Luna never cuts the
   * game's own line off. A watchdog settles it if the speech never reports
   * its end. Input is locked meanwhile.
   * - correct: the round is solved; `delay` is how long the win shows
   *   before the next round.
   * - not correct: never a failure, always another go. The hint is spoken
   *   from the second miss on, never shown: written on screen it would hand
   *   a child who knows their letters the answer. Build it from parts so a
   *   phoneme stays a phoneme and every piece is a clip that was rendered.
   * `lunaLine` replaces Luna's usual line.
   * - `reveal` (FB-2): from the third miss in a round the shell calls it, so
   *   the game points at the answer (its piece in the `revealed` state), and
   *   Luna says a reveal line instead of another "try again". The round can
   *   still be finished; it just isn't clean.
   */
  answer: (opts: {
    correct: boolean;
    say?: SpeechPart[];
    /**
     * The game says the answer itself, in place of `say` (GAME-23c: a cookie
     * lights as its word is read): it calls `done` when it's said, and the
     * shell goes on after `atMost` ms anyway.
     */
    saying?: { run: (done: () => void) => void; atMost: number };
    /** a win stays until the game calls `next()`, for its own "Next" button (GAME-23c) */
    waits?: boolean;
    hint?: SpeechPart[];
    lunaLine?: string;
    delay?: number;
    reveal?: () => void;
  }) => void;
  /** goes on from a win that `waits`; before one, or a second time, it does nothing */
  next: () => void;
  /**
   * a small good beat inside a round, e.g. 2 of 4 letters found; `say` is said
   * whole before Luna's line. `fresh`: what comes next is a question of its
   * own, so its misses count from none toward the hint and the reveal
   * (GAME-23d: words, capital, end mark); `attempts` still counts the round's.
   */
  tick: (opts?: { lunaLine?: string; say?: SpeechPart[]; fresh?: boolean }) => void;
  /** let Luna speak out of turn */
  say: (text: string, mood?: LunaMood) => void;
  /**
   * The round starts asking now (CUR-16), for a game whose `waitsToAsk`: its
   * countdown waits for this (What's Missing, once the desk is hidden).
   */
  asking: () => void;
  /**
   * A game with its own done screen (`Summary`) says how the play went,
   * before its last round is won (GAME-10a: the podium). `score` gives the
   * stars instead of the rounds: questions right the first time, of those
   * asked, by the same rule (PRG-1); or, with `stars`, the game's own (Word
   * Quest's, by how many questions a trip took, GAME-12a), which time leaves
   * alone.
   */
  report: (result: unknown, score?: Score) => void;
  /**
   * Runs `fn` now, or, while the power-up key is open, once it closes
   * (GAME-17): the game waits while a child reads it. A game's timed steps
   * (a boat's move, Luna's turn, the next line) go through it.
   */
  whenFree: (fn: () => void) => void;
}

/** How a game with its own done screen scored a play (`report`). */
export interface Score {
  firstTry: number;
  asked: number;
  /** its own stars, 0 to 3, in place of the rule's */
  stars?: 0 | 1 | 2 | 3;
  /** false: this play wins no squishy (GAME-12d: a Word Quest trip under 2 stars, as hers) */
  squishy?: boolean;
}

/** How the game's entry looks in Luna's library — deliberately not all cards. */
export type GameShape =
  | 'jar'
  | 'bubbles'
  | 'plate'
  | 'cards'
  | 'book'
  | 'desk'
  | 'map'
  | 'boat'
  | 'train'
  | 'bakery'
  | 'mochi'
  | 'lesson';

export type SkillArea = 'phonics' | 'letters' | 'vocabulary' | 'reading' | 'listening';

/**
 * A game's ELA area, the first chip on its Play Shelf tile (GAME-15), as on
 * the teacher's classroom-games site: the big bucket its skill (`tag`) sits in.
 */
export const GAME_AREAS = ['Letters', 'Phonics', 'Vocabulary', 'Grammar', 'Reading'] as const;
export type GameArea = (typeof GAME_AREAS)[number];

export interface GameDef<TRound = never> {
  id: string;
  title: string;
  emoji: string;
  /** what the child does, in child words */
  tagline: string;
  /** the learning objective, stated plainly for grown-ups */
  objective: string;
  /**
   * The skill it practises in a few words, on its Play Shelf tile and in the
   * cheat sheet (DES-33). A game that practises a library skill uses that
   * skill's exact name ("Letter sounds"), so a lesson and a game pair up; a
   * lesson's is its skill's name. It names a skill, never a target (no
   * "Letter m"). game-tag-check.mjs (know-how) holds every game to this.
   */
  tag: string;
  /**
   * Its ELA area, the chip before its skill on its Play Shelf tile (GAME-15).
   * Every game has one, and its description; a lesson has neither (games
   * only, Alex): game-tag-check.mjs (know-how) holds every game to both.
   */
  area?: GameArea;
  /**
   * What the game is, for the grown-ups, on its Play Shelf tile under its
   * chips (GAME-15), as each game's card on the teacher's site has one: one
   * simple sentence for each of its grades (GAME-16; the teacher: "less
   * wordy"), starting "Students", with what that grade's level really deals
   * (DIFFICULTY_TABLE, at Just right) in it. Never spoken; it names no
   * target, no grade and no Luna. game-tag-check.mjs holds every game to it.
   */
  description?: Partial<Record<GradeLevel, string>>;
  /**
   * The grades it's for (GAME-11): only these show it on their Play Shelf, in
   * Luna's Pick and in the cheat sheet. The K–2 games are for Kindergarten to
   * 2nd grade; 3rd & 4th has only its own (the teacher, 2026-11-30). A lesson's
   * is its own grade. grade-shelf-check.mjs (know-how) holds every grade to it.
   */
  grades: readonly GradeLevel[];
  skill: SkillArea;
  /** Luna's line on the start screen */
  mission: string;
  roundsPerPlay: number;
  /**
   * How many rounds this play has, from what its own start screen started it
   * with (GAME-23c: Sentence Bakery bakes 10, 20 or 30). Left out, a play is
   * `roundsPerPlay`, which is what "about N min" is guessed from either way.
   */
  playSize?: (setup: unknown) => number;
  /**
   * When a round is several things to do, how many the bar counts for it
   * (CUR-20): the bar then counts these steps across the play, a round's
   * `tick`s and then its win, instead of rounds ("1 of 20" pairs, not "1 of
   * 4" boards). Left out, the bar counts rounds.
   */
  steps?: (round: TRound) => number;
  /**
   * A first guess at one round in seconds, for "about N min" before real
   * plays are timed (PRG-6), when this game's rounds run long; else
   * `engine/times.ts`' typical round
   */
  roundSeconds?: number;
  shape: GameShape;
  /**
   * The game draws Luna on its own stage (Feed Luna), so the shell's perch
   * shows her line without her: one Luna per screen (DES-12). A function
   * says so play by play, from the play's first round (Boat Race: only when
   * a child races Luna's boat, with her in it).
   */
  ownLuna?: boolean | ((round: TRound) => boolean);
  /**
   * What a round asks, for its countdown at 1st and 2nd grade (CUR-16,
   * engine/timer.ts). Left out, or undefined for a round, it isn't timed
   * (lessons, CUR-24). Every game has one since CUR-29.
   */
  timer?: (round: TRound) => TimerKind | undefined;
  /**
   * The countdown times each step (`api.tick`), not the whole round (CUR-29:
   * a board of pairs, a story's word hunt and then its question): a fresh pie
   * after each step, and a miss takes it away only until the next step.
   */
  timerPerStep?: boolean;
  /** the countdown waits until the round calls `api.asking()` (CUR-16) */
  waitsToAsk?: boolean;
  /** its signature reward: the squishy kind it brings first (SIGNATURE_KIND in squishies.ts, PRG-5a) */
  sticker: string;
  /** its own choice on the start screen, in place of "how tricky" (GAME-13a) */
  startChoice?: StartChoice;
  /** its own start screen, in place of the shell's (GAME-10a) */
  Start?: React.FC<StartProps>;
  /**
   * Its special things, for the power-up key (GAME-17): each drawn as the
   * game draws it, with what it does in one sentence, which Luna says when
   * its row is tapped. A game with these gets the key on Luna's perch, and
   * its start page a "See all power-ups!". The 3rd & 4th games have them.
   */
  powerUps?: readonly KeyItem[];
  /**
   * How to play, step by step (GAME-18a): shown after its start page's Start
   * and before the first round, every time (the iPads are shared), with "Skip
   * to game". Each step's `line` is Luna's, large at the top and said as it
   * opens; a `{ text }` part where it's written, for the voice render. A
   * function gives the steps for what was picked on its start page (GAME-23g:
   * Sentence Bakery's three ways to play).
   */
  howTo?: readonly HowToStep[] | ((setup: unknown) => readonly HowToStep[]);
  /**
   * Its own done screen (GAME-10a), from what it `report`ed: `Summary` takes
   * the place of the mark and the stars, and `Review` goes over the reward on
   * the right (what to look at again). The time and the shelf are left out.
   */
  Summary?: React.FC<SummaryProps>;
  Review?: React.FC<SummaryProps>;
  /**
   * With its own start screen, the done screen's two buttons: play again with
   * the same setup, and back to the start screen to change it. `next`, from
   * what it reported, may add a third that plays on with a new setup ("Go to
   * the next world", GAME-12a).
   */
  again?: { same: string; change: string; next?: (result: unknown) => { label: string; setup: unknown } | undefined };
  /** No rounds bar in the header: the game shows how far along it is itself (Boat Race's river) */
  noBar?: boolean;
  /**
   * its own button in the header, on every screen of it; `atStart` on its
   * start screen only. GAME-12d built it for Word Quest's "My Explorers",
   * which moved beside "Start the trip!" in GAME-12e, where a child looks; no
   * game uses it now
   */
  Header?: React.FC<{ atStart: boolean }>;
  /** the done screen's words over a new squishy, in place of "New squishy for your shelf" (GAME-12d) */
  squishyLabel?: string;
  /**
   * Built once per play so rounds never repeat within a session. `choice` is
   * the value picked on the game's start choice, when it has one; `setup` what
   * its own start screen started it with.
   */
  makeRounds: (opts: { grade: GradeLevel; difficulty: Difficulty; count: number; choice?: number; setup?: unknown }) => TRound[];
  Play: React.FC<{ round: TRound; api: GameApi }>;
  /**
   * The word a round is about, when it is heard and never shown (a sight
   * word). Luna's lines on the perch never contain it while it is unsolved,
   * nor the next round's after a win, as her line stays into it (BUG-27).
   */
  hiddenWord?: (round: TRound) => string | undefined;
  /**
   * Set when this is one of the curriculum's guided lessons rather than a
   * game (see engine/lessons.ts). Its rounds are dealt from the lesson's
   * questions, so there is no difficulty to choose; it earns stars by the same
   * rule as a game (PRG-1), and practicing it until it's learned marks the
   * lesson done (CUR-6). `missed` notes a round missed, to bring it back.
   */
  lesson?: { id: string; skillId: string; missed?: (round: TRound) => void };
}

/** Registry entry with the round type erased. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGameDef = GameDef<any>;

export interface GameResult {
  gameId: string;
  roundsWon: number;
  totalRounds: number;
  perfect: boolean;
  starsEarned: number;
}
