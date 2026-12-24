import type { GradeLevel } from './reading';

/** Light, dark, or whatever the iPad is set to (DES-16) */
export type ThemeChoice = 'match' | 'light' | 'dark';

export interface UserSettings {
  soundEnabled: boolean;
  speechEnabled: boolean;
  speechRate: number;
  reducedMotion: boolean;
  /** light or dark: "match" follows the iPad (DES-16) */
  theme: ThemeChoice;
  /** saved since day became the start (DES-42): before it, "match" was only the default */
  dayFirst: boolean;
  /** which Kokoro voice Ms. Luna speaks with; its accent comes with it (SET-3) */
  voiceId: string;
  /**
   * This week's words (CUR-9): up to 10 bank words the teacher picked, which
   * the games deal first (engine/weekWords.ts). A setting, so a progress reset
   * keeps them; "Clear" empties it.
   */
  weekWords: string[];
  /**
   * "Unlock all" (OPS-17), for trying things out: every lesson, level and
   * world reads open while it's on. It changes no progress, so turned off the
   * locks are back as the save has them.
   */
  unlockAll: boolean;
}

/** One lesson's or game's times (PRG-6), in seconds. */
/** How far into a lesson a child got (PRG-8), and its time so far (PRG-11). */
export interface PartWay {
  won: number;
  clean: number;
  seconds?: number;
  /** of those seconds, the minutes already added to Today */
  counted?: number;
}

/** How a lesson's practice stands (CUR-6): its good plays and all its finished plays. */
export interface LessonPractice {
  good: number;
  plays: number;
}

export interface PlayTimes {
  last: number;
  best: number;
  /** the plays timed, and their seconds and rounds, for "about N min" (times.ts) */
  plays: number;
  total: number;
  /** missing in times saved before CUR-12, when plays were 5 rounds */
  rounds?: number;
}

export interface UserProgress {
  selectedGrade: GradeLevel | null;
  totalStars: number;
  /** the lessons learned: `engine/practice.ts` says when (CUR-6); an older save's finished ones count */
  completedLessons: string[];
  /** how each lesson's practice stands (CUR-6) */
  lessonPractice: Record<string, LessonPractice>;
  skillMastery: Record<string, number>;
  streakDays: number;
  lastPlayedDate: string | null;
  unlockedAchievements: string[];
  /**
   * The squishies on Luna's shelf, as "kind:colour" (PRG-5a). Still named for
   * the sticker tin it replaced, so older saves keep theirs.
   */
  stickers: string[];
  /**
   * The colour each kind shows on the shelf, picked by its colour dots
   * (DES-37), by kind ("ball": "blush"). A kind not in it shows its rarest
   * colour found, and so does one whose colour isn't found (picked while
   * "Unlock all" was on). A new squishy won sets its kind to its colour.
   */
  shelfColours: Record<string, string>;
  /** How many times each mini-game has been finished */
  gamePlays: Record<string, number>;
  /** the dial last picked on each game's start screen (LVL-2): 1 Warm up, 2 Just right, 3 Tricky */
  gameDifficulty: Record<string, 1 | 2 | 3>;
  /**
   * The highest level open in each game that has levels or worlds, picked on
   * its start screen (GAME-13a): 1 until a play of it is finished, which opens
   * the next. A game not in it has only its first open.
   */
  gameLevels: Record<string, number>;
  /**
   * What each game with its own start screen was last started with (GAME-10a:
   * Boat Race's players, boats, questions, length and level), so it opens on
   * the same choices. The game makes it safe as it reads it.
   */
  gameSetups: Record<string, unknown>;
  /** the most stars each game and lesson has earned in one play (PRG-1): a replay adds only above it */
  bestStars: Record<string, number>;
  /**
   * How long each lesson and game took (PRG-6), counted only while the app
   * was on screen: the last play, the quickest and the total, in seconds, and
   * how many plays were timed
   */
  times: Record<string, PlayTimes>;
  /**
   * The lesson up next, part-way (PRG-8): the rounds won so far and how many
   * of them first time, so it picks up where it was left and its stars still
   * count them. Cleared when the lesson is finished. Since PRG-11 also its
   * seconds so far and the minutes of them already in Today, so the finished
   * lesson's time is the whole time and no minute counts twice.
   */
  partway: Record<string, PartWay>;
  /** today's reading (PRG-6): the iPad's own day (YYYY-MM-DD) and the minutes read on it */
  today: { day: string; minutes: number };
  settings: UserSettings;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconEmoji: string;
  category: 'stars' | 'lessons' | 'streak' | 'skills' | 'special';
  requirement: (progress: UserProgress) => boolean;
  /** a secret: the Trophy room shows it only once it's won (PRG-4) */
  hidden?: boolean;
}

