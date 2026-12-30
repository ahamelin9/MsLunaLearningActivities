import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { GradeLevel } from '@/types/reading';
import type { PartWay, UserProgress } from '@/types/user';
import type { AnyGameDef, GameApi, GameContext, Score, StartOption } from '../types';
import type { Difficulty } from '../content';
import { lunaSay, moonSay, type LunaMood, type Milestone } from '../luna';
import { lessonNumbers, lessonStates, skillLessons } from '../lessons';
import { gameMilestones, lessonMilestones, milestoneId } from '../milestones';
import { SHELF_LINES, SIGNATURE_KIND, SQUISHY_KINDS, kindsFound, nextSquishy, shelfShown, type SquishyAward } from '../squishies';
import { starsFor, starsWithTime, type TimeStar } from '../stars';
import { isGoodPlay, outcomeOf, practiceLine, type PlayOutcome } from '../practice';
import { estimateMinutes } from '../times';
import { roundSecondsLimit } from '../timer';
import { soundManager } from '@/utils/audio';
import { pronunciation, type SpeechPart } from '@/utils/pronunciation';
import { warmGameIntro } from '../warmup';
import { storageService } from '@/utils/storage';
import { useBackLayer } from '@/utils/backLayers';
import { Chip, ChunkyButton, Flower, HowTo, KeyTable, Luna, Modal, Petals, SpeechBubble, type HowToStep, type KeyItem } from '@/components/kit';
import { AppHeader } from '@/components/os/AppHeader/AppHeader';
import { GAME_TINTS, GamePicture } from '../../games/shared/GamePicture/GamePicture';
import { DoneScreen, type LessonPath } from '../DoneScreen/DoneScreen';
import { RoundTimer } from './RoundTimer';
import { cx } from '@/utils/cx';
import styles from './GameShell.module.scss';

/** The page between a game's start page and its steps, said and shown (GAME-20). */
const LEARN_FIRST = { text: 'Let’s learn how to play first!' };

type Phase = 'intro' | 'howto' | 'play' | 'reward';

interface GameShellProps {
  game: AnyGameDef;
  grade: GradeLevel;
  progress: UserProgress;
  onExit: () => void;
  /** the done screen's second button; left out, the button is not shown */
  onPlayAnother?: () => void;
  /** what that button says: "Another game", or "Next lesson" */
  playAnotherLabel?: string;
  /** "Another game" skips the start screen and drops straight into play. */
  autoStart?: boolean;
  startDifficulty?: Difficulty;
  /** a lesson's place on the path: its start screen shows the number */
  lessonNumber?: number;
  /** a lesson's grade's lessons, in order: its done screen shows the bar moving on */
  lessons?: AnyGameDef[];
  /**
   * The lesson up next, left part-way (PRG-8): its first start picks up after
   * the rounds already won, and its time so far counts on (PRG-11); "Again"
   * and "Play again" start from round 1
   */
  resume?: PartWay;
  /** the done screen's "See my shelf" (PRG-5a) */
  onSeeShelf?: () => void;
}

/** What the browser's Back returns to in a game with how to play (DES-45), with what was picked. */
interface ReturnTo {
  phase: 'intro' | 'howto';
  difficulty: Difficulty;
  choice?: number;
  setup: unknown;
}

/**
 * How long an answer may take to be said before the shell reacts anyway
 * (FB-1): a miss's line is short; a right answer's read-back can be a sentence.
 */
const ANSWER_WATCHDOG_WRONG_MS = 2500;
const ANSWER_WATCHDOG_RIGHT_MS = 7000;

/** How tricky a game is, picked on its start screen: the words a child reads. */
const DIFFICULTY_LABELS: { value: Difficulty; label: string }[] = [
  { value: 1, label: 'Warm up' },
  { value: 2, label: 'Just right' },
  { value: 3, label: 'Tricky' }
];

/**
 * What a game's own start choice opens on (GAME-13a): its pick, or the first
 * option that isn't locked. None for a game without one.
 */
function initialChoice(game: AnyGameDef): number | undefined {
  const choice = game.startChoice;
  if (!choice) return undefined;
  const options = choice.options();
  return choice.initial?.() ?? (options.find(o => !o.locked) ?? options[0])?.value;
}

/** How to play, for what its start page started: a game's steps may differ by it (GAME-23g). */
const howToFor = (game: AnyGameDef, setup: unknown): readonly HowToStep[] | undefined =>
  typeof game.howTo === 'function' ? game.howTo(setup) : game.howTo;

/** What Luna says after a locked option's name, when it's tapped (GAME-13a). */
const LOCKED_LINE: SpeechPart = { text: 'It opens when you finish the one before it.' };

/**
 * The squishy a finished play puts on the shelf (PRG-5a): its signature kind
 * first, the colour by the odds. One already on the shelf brings nothing new.
 */
function newSquishy(owned: string[], signature: string): SquishyAward | null {
  const squishy = nextSquishy(owned, SIGNATURE_KIND[signature]);
  return owned.includes(squishy.id) ? null : squishy;
}

/**
 * What Luna says after her closing line on the done screen: a new squishy's
 * line, and when it fills the shelf, the secret trophy (PRG-4). Each is its
 * own pre-rendered part.
 */
const closingParts = (award: { squishy: SquishyAward | null; fullShelf: boolean }): SpeechPart[] => [
  ...(award.squishy ? [{ text: award.squishy.line }] : []),
  ...(award.fullShelf ? [{ text: SHELF_LINES.full }] : [])
];

/** Luna's closing line: where a lesson's practice stands (CUR-6), or one of her usual ones. */
const closingLine = (practice: PlayOutcome | undefined, gameId: string): string =>
  (practice && practiceLine(practice)) ?? lunaSay('finish', gameId).text;

/**
 * The frame every game and lesson plays in (DES-22a), as on the round 2 Round
 * board: the stage, a card with two soft blobs in the game's picture tint, and
 * Luna's perch under it, where she says her line in a SpeechBubble. The start
 * screen uses the same frame: the game's picture, how tricky, and the big
 * button on the stage, while Luna says the mission from her perch. The done
 * screen is its own (DoneScreen).
 */
export const GameShell: React.FC<GameShellProps> = props => {
  // Back from a round to how to play, or from there to the start page
  // (DES-45): a fresh shell opened there, so nothing of the round is left
  const [returned, setReturned] = useState<{ times: number; to?: ReturnTo }>({ times: 0 });
  return (
    <Shell
      key={returned.times}
      {...props}
      returnTo={returned.to}
      onReturn={to => setReturned(({ times }) => ({ times: times + 1, to }))}
    />
  );
};

const Shell: React.FC<GameShellProps & { returnTo?: ReturnTo; onReturn: (to: ReturnTo) => void }> = ({
  game,
  grade,
  progress,
  onExit,
  onPlayAnother,
  playAnotherLabel = 'Another game',
  autoStart = false,
  startDifficulty = 2,
  lessonNumber,
  lessons,
  resume,
  onSeeShelf,
  returnTo,
  onReturn
}) => {
  const [phase, setPhase] = useState<Phase>(returnTo?.phase ?? (autoStart ? 'play' : 'intro'));
  const [difficulty, setDifficulty] = useState<Difficulty>(returnTo?.difficulty ?? startDifficulty);
  // a game's own choice in place of "how tricky": a level, a world, how many players (GAME-13a)
  const [choice, setChoice] = useState<number | undefined>(() => returnTo?.choice ?? initialChoice(game));
  // what a game's own start screen started this play with (GAME-10a), for "Race again"
  const [setup, setSetup] = useState<unknown>(returnTo?.setup);
  // how many rounds this play has: the game's, or what its start screen picked (GAME-23c)
  const perPlay = game.playSize?.(setup) ?? game.roundsPerPlay;
  // what a game with its own done screen reported at its end (GAME-10a)
  const reported = useRef<{ result: unknown; score?: Score } | null>(null);
  const [summary, setSummary] = useState<unknown>(undefined);
  const [roundIndex, setRoundIndex] = useState(0);
  // where this play began, so a lesson can say its instruction once (CUR-14)
  const [firstRound, setFirstRound] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [hint, setHint] = useState<SpeechPart[] | null>(null);
  const [roundsWon, setRoundsWon] = useState(0);
  // the steps this round has made, for a game whose bar counts steps (CUR-20)
  const [stepsDone, setStepsDone] = useState(0);
  // a miss or running out since this step began, for a game timed by the step (CUR-29)
  const [stepMissed, setStepMissed] = useState(false);
  // the misses this round had before the question it's on, for a game whose
  // steps are questions of their own (`tick({ fresh })`, GAME-23d)
  const [missesBefore, setMissesBefore] = useState(0);
  // the lessons done as this play began, to see what finishing it opened (DES-22d)
  const [doneBefore, setDoneBefore] = useState<string[]>(() => progress.completedLessons);
  const [flash, setFlash] = useState<'win' | 'miss' | null>(null);
  const [bubble, setBubble] = useState<string>(game.mission);
  const [mood, setMood] = useState<LunaMood>('happy');
  const [winStreak, setWinStreak] = useState(0);
  // counts this play's wins, so each one drops a fresh fall of petals that
  // keeps falling into the next round (DES-11)
  const [petalFalls, setPetalFalls] = useState(0);
  // counts plays, so a round's countdown starts afresh on "Again" (CUR-16)
  const [playCount, setPlayCount] = useState(0);
  // the round has started asking, for a game whose countdown waits (CUR-16)
  const [asked, setAsked] = useState(false);
  const asking = useCallback(() => setAsked(true), []);

  // dealt as a play starts, not as its start screen opens: a deal uses up what
  // it deals (GAME-8), and the dial may still change. "Another game" starts at once
  const [rounds, setRounds] = useState<unknown[]>(() =>
    autoStart && !returnTo ? game.makeRounds({ grade, difficulty: startDifficulty, count: game.playSize?.(undefined) ?? game.roundsPerPlay, choice: initialChoice(game) }) : []
  );

  const timers = useRef<number[]>([]);
  const [award, setAward] = useState<{
    squishy: SquishyAward | null;
    /** this play's squishy put the last kind on the shelf (PRG-4) */
    fullShelf: boolean;
    stars: number;
    /** what time did to the stars (PRG-10) */
    timeStar: TimeStar;
    firstTry: number;
    /** how long it took, on screen (PRG-6), and "about N min" from before this play */
    seconds: number;
    estimate: number;
    /** a lesson's practice, this play included (CUR-6) */
    practice?: PlayOutcome;
  } | null>(null);

  // the time a play takes, counted only while the app is on screen (PRG-6):
  // it pauses while the tab is hidden or the iPad sleeps
  const clock = useRef<{ total: number; since: number | null }>({ total: 0, since: null });
  useEffect(() => {
    if (phase !== 'play') return;
    clock.current = { total: 0, since: document.hidden ? null : Date.now() };
    const onVisibility = () => {
      const c = clock.current;
      if (document.hidden && c.since !== null) {
        c.total += Date.now() - c.since;
        c.since = null;
      } else if (!document.hidden && c.since === null) {
        c.since = Date.now();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [phase]);
  /** the seconds on screen in this play so far */
  const playSeconds = () => {
    const c = clock.current;
    return Math.round((c.total + (c.since !== null ? Date.now() - c.since : 0)) / 1000);
  };
  // a lesson picked up part-way brings its time so far, and the minutes of it
  // Today already has (PRG-11); a fresh play brings none
  const carried = useRef({ seconds: 0, counted: 0 });
  // a big milestone's visit on the done screen: the moon's line (DES-17)
  const [moon, setMoon] = useState<string | null>(null);
  const wonRef = useRef(0);
  const cleanRef = useRef(0);
  // this round has had an answer (BUG-28): its opening question then stays quiet
  const answeredRef = useRef(false);
  // stable, so a game's opening effect can depend on it without re-running
  const answered = useCallback(() => answeredRef.current, []);
  // a part-way lesson's place, used by its first start only (PRG-8)
  const resumeRef = useRef(
    game.lesson && resume && resume.won > 0 && resume.won < game.roundsPerPlay ? resume : undefined
  );
  const recorded = useRef(false);

  // the power-up key (GAME-17): while it's open the game waits, and what
  // falls due waits with it, to run as it closes
  const [keyOpen, setKeyOpen] = useState(false);
  const [hearing, setHearing] = useState<string | null>(null);
  const keyOpenRef = useRef(false);
  const waiting = useRef<(() => void)[]>([]);
  const whenFree = useCallback((fn: () => void) => {
    if (keyOpenRef.current) waiting.current.push(fn);
    else fn();
  }, []);
  const openKey = useCallback(() => {
    soundManager.playPop();
    // Luna stops mid-line: the key is the child's to read and hear
    soundManager.stopSpeaking();
    keyOpenRef.current = true;
    setKeyOpen(true);
  }, []);
  const closeKey = useCallback(() => {
    soundManager.stopSpeaking();
    keyOpenRef.current = false;
    setKeyOpen(false);
    setHearing(null);
    const due = waiting.current;
    waiting.current = [];
    due.forEach(fn => fn());
  }, []);
  /** A row of the key tapped: Luna says what it does, its words as they're shown. */
  const hearKey = useCallback((item: KeyItem) => {
    soundManager.playPop();
    setHearing(item.id);
    pronunciation.speakSequence([{ text: item.line }]);
  }, []);

  const later = useCallback(
    (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => whenFree(fn), ms);
      timers.current.push(id);
    },
    [whenFree]
  );

  useEffect(
    () => () => {
      timers.current.forEach(id => window.clearTimeout(id));
      soundManager.stopSpeaking();
    },
    []
  );

  /**
   * Luna's line in the bubble, spoken. `then` follows it aloud without
   * joining the bubble: a hint, or a new squishy's line. Speaking it as its own
   * part also means it plays a clip that exists, where the two glued into one
   * string would be a sentence nobody rendered. Her mouth follows the clips by
   * itself (the kit's Luna, DES-15).
   */
  const speak = useCallback((text: string, nextMood: LunaMood = 'happy', then: SpeechPart[] = []) => {
    setBubble(text);
    setMood(nextMood);
    const line = text.replace(/[…]/g, '...');
    if (then.length) pronunciation.speakSequence([{ text: line }, ...then]);
    else soundManager.speak(line);
  }, []);

  // The start screen is the moment to prepare what this game will say.
  useEffect(() => {
    warmGameIntro(game.mission);
  }, [game.mission]);

  // Luna says the mission on the start screen, where it is written. Said as
  // play began, it was cut off a moment later by the first round's own cue.
  useEffect(() => {
    if (phase !== 'intro') return;
    // a game's own start choice is asked after it ("Pick a level", GAME-13a)
    const ask = game.startChoice ? [{ text: game.startChoice.label }] : [];
    const id = window.setTimeout(() => speak(game.mission, 'happy', ask), 320);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // the start choice's options, read as the start screen opens: a play may
  // have opened a level since (GAME-13a)
  const startOptions = useMemo(() => (phase === 'intro' ? game.startChoice?.options() ?? [] : []), [game, phase]);

  /** An option of the start choice tapped: Luna says its name; a locked one says why it can't be picked. */
  const pickOption = (option: StartOption) => {
    soundManager.playLetterTap();
    if (option.locked) {
      setBubble(LOCKED_LINE.text ?? '');
      setMood('think');
      pronunciation.speakSequence([{ text: option.said }, LOCKED_LINE]);
      return;
    }
    setChoice(option.value);
    pronunciation.speakSequence([{ text: option.said }]);
  };

  /** "Play again" on a game with a start choice goes back to it, picking afresh (GAME-13a). */
  const backToStart = () => {
    soundManager.playPop();
    setChoice(initialChoice(game));
    setAward(null);
    setMoon(null);
    setPhase('intro');
  };

  /**
   * The start page's Start: how to play first, for a game with steps
   * (GAME-18a), holding what was picked until "Let's play!" or "Skip to game".
   */
  const startFromStart = (chosen: unknown) => {
    if (!howToFor(game, chosen)?.length) {
      startPlay(difficulty, chosen);
      return;
    }
    soundManager.playPop();
    setSetup(chosen);
    setPhase('howto');
  };

  const startPlay = (level: Difficulty, setupNow: unknown = setup) => {
    soundManager.playPop();
    setDifficulty(level);
    setSetup(setupNow);
    reported.current = null;
    setSummary(undefined);
    // a lesson left part-way picks up where it was, once (PRG-8): the rounds
    // still to play are dealt, and the rounds won keep their places
    const from = resumeRef.current;
    resumeRef.current = undefined;
    const won = from?.won ?? 0;
    setRounds([
      ...Array<unknown>(won).fill(undefined),
      ...game.makeRounds({ grade, difficulty: level, count: (game.playSize?.(setupNow) ?? game.roundsPerPlay) - won, choice, setup: setupNow })
    ]);
    answeredRef.current = false;
    setAsked(false);
    setPlayCount(n => n + 1);
    setRoundIndex(from?.won ?? 0);
    setFirstRound(from?.won ?? 0);
    setAttempts(0);
    setHintLevel(0);
    setHint(null);
    setRoundsWon(from?.won ?? 0);
    setStepsDone(0);
    setStepMissed(false);
    setMissesBefore(0);
    setDoneBefore(progress.completedLessons);
    setWinStreak(0);
    setPetalFalls(0);
    wonRef.current = from?.won ?? 0;
    cleanRef.current = from?.clean ?? 0;
    carried.current = { seconds: from?.seconds ?? 0, counted: from?.counted ?? 0 };
    recorded.current = false;
    setAward(null);
    setMoon(null);
    // a fresh play, timed from here (also "Again" mid-play)
    clock.current = { total: 0, since: document.hidden ? null : Date.now() };
    setPhase('play');
  };

  const goToNextRound = useCallback(() => {
    setFlash(null);
    setStepsDone(0);
    setStepMissed(false);
    setMissesBefore(0);
    setAttempts(0);
    setHintLevel(0);
    setHint(null);

    if (roundIndex + 1 >= perPlay) {
      // Work the reward out here, while the counters are settled, rather
      // than during a render pass.
      const c = clock.current;
      const ms = c.total + (c.since !== null ? Date.now() - c.since : 0);
      clock.current = { total: ms, since: null };
      // the whole lesson, with any time from before it was left (PRG-11)
      const seconds = carried.current.seconds + Math.round(ms / 1000);
      const estimate = estimateMinutes(game, progress.times?.[game.id], perPlay);
      // 1–3 by how it went, the same rule for games and lessons (PRG-1), then
      // moved a little by the time it took (PRG-10); a game that reports its
      // own score is counted by its questions (GAME-10a: a race is one round),
      // or gives its own stars, which time leaves alone (GAME-12a)
      const score = reported.current?.score;
      const firstTry = score ? score.firstTry : cleanRef.current;
      const { stars, time } =
        score?.stars !== undefined
          ? { stars: score.stars, time: null }
          : starsWithTime(starsFor(firstTry, score ? score.asked : perPlay), seconds, estimate);
      setSummary(reported.current?.result);
      // a game may say a play wins none (GAME-12d: a Word Quest trip under 2 stars)
      const squishy = score?.squishy === false ? null : newSquishy(progress.stickers, game.sticker);
      const all = SQUISHY_KINDS.length;
      setAward({
        seconds,
        estimate,
        squishy,
        fullShelf: Boolean(squishy) && kindsFound(progress.stickers) < all && kindsFound([...progress.stickers, squishy!.id]) === all,
        stars,
        timeStar: time,
        firstTry,
        practice: game.lesson
          ? outcomeOf(
              progress.lessonPractice[game.lesson.id],
              progress.completedLessons.includes(game.lesson.id),
              isGoodPlay(cleanRef.current, perPlay)
            )
          : undefined
      });
      setPhase('reward');
    } else {
      // the lesson up next remembers how far it got (PRG-8); a game, or a
      // lesson already done, starts from round 1 every time
      if (game.lesson && !progress.completedLessons.includes(game.lesson.id)) {
        storageService.setPartway(game.lesson.id, wonRef.current, cleanRef.current, carried.current);
      }
      answeredRef.current = false;
      setAsked(false);
      setRoundIndex(roundIndex + 1);
    }
  }, [game, perPlay, progress.completedLessons, progress.lessonPractice, progress.stickers, progress.times, roundIndex]);

  // the words Luna's line must not have (BUG-27): a round's heard-only word
  const hiddenAt = useCallback(
    (i: number): string[] => {
      const word = i < rounds.length ? game.hiddenWord?.(rounds[i]) : undefined;
      return word ? [word] : [];
    },
    [game, rounds]
  );

  // what `api.next` does: go on from a win that waits, once (GAME-23c)
  const onNext = useRef<(() => void) | null>(null);
  const next = useCallback(() => {
    const go = onNext.current;
    onNext.current = null;
    go?.();
  }, []);

  const handleWin = useCallback(
    (opts?: { lunaLine?: string; delay?: number; waits?: boolean }) => {
      setFlash('win');
      setPetalFalls(n => n + 1);
      soundManager.playCorrect();
      wonRef.current += 1;
      setRoundsWon(wonRef.current);
      if (attempts === 0) cleanRef.current += 1;

      const streakNow = winStreak + 1;
      setWinStreak(streakNow);

      // her line stays on the perch into the next round: never its word
      const avoid = hiddenAt(roundIndex + 1);
      const line =
        opts?.lunaLine ??
        (streakNow >= 3 && Math.random() < 0.5
          ? lunaSay('streak', game.id, avoid).text
          : lunaSay('correct', game.id, avoid).text);
      speak(line, 'cheer');

      // a win with its own "Next" button waits for it (GAME-23c)
      if (opts?.waits) onNext.current = goToNextRound;
      else later(goToNextRound, opts?.delay ?? 1750);
    },
    [attempts, game.id, goToNextRound, hiddenAt, later, roundIndex, speak, winStreak]
  );

  const handleMiss = useCallback(
    (opts?: { lunaLine?: string; hint?: SpeechPart[]; reveal?: () => void }) => {
      setAttempts(attempts + 1);
      // this question's own misses give the hint and the reveal (GAME-23d)
      const attemptNumber = attempts + 1 - missesBefore;
      setStepMissed(true);
      // a lesson brings it back next play, even if this one is left here (CUR-6)
      if (attempts === 0) game.lesson?.missed?.(rounds[roundIndex]);
      setWinStreak(0);
      setFlash('miss');
      soundManager.playTryAgain();
      // only the miss's own: a right answer this soon after it keeps its win (BUG-44)
      later(() => setFlash(f => (f === 'miss' ? null : f)), 500);

      const nextHintLevel: 0 | 1 | 2 = attemptNumber >= 3 ? 2 : attemptNumber >= 2 ? 1 : 0;
      setHintLevel(nextHintLevel);
      // From the second miss Luna says the hint after her line. It is never
      // written out: a child who knows their letters would read the answer
      // straight off it.
      const spokenHint = nextHintLevel > 0 && opts?.hint?.length ? opts.hint : null;
      if (spokenHint) setHint(spokenHint);

      // "Show me" (FB-2): from the third miss the game points at the answer,
      // and Luna says so instead of another "try again"
      // the round is still unsolved: her line never has its word (BUG-27)
      const avoid = hiddenAt(roundIndex);
      if (nextHintLevel === 2 && opts?.reveal) {
        opts.reveal();
        speak(lunaSay('reveal', game.id, avoid).text, 'surprise', spokenHint ?? []);
        return;
      }

      const line =
        opts?.lunaLine ??
        (attemptNumber >= 2 ? lunaSay('missAgain', game.id, avoid).text : lunaSay('missFirst', game.id, avoid).text);
      speak(line, attemptNumber >= 2 ? 'think' : 'oops', spokenHint ?? []);
    },
    [attempts, game.id, game.lesson, hiddenAt, later, missesBefore, roundIndex, rounds, speak]
  );

  /**
   * The round's countdown ran out (CUR-16): a miss with its own line. The
   * round isn't right the first time any more, a lesson brings it back next
   * play, and the next miss gets the spoken clue; the child still answers it.
   */
  const handleTimeUp = useCallback(() => {
    setAttempts(a => Math.max(a, missesBefore + 1));
    setStepMissed(true);
    game.lesson?.missed?.(rounds[roundIndex]);
    setWinStreak(0);
    // the round is still unsolved: her line never has its word (BUG-27)
    speak(lunaSay('timeUp', game.id, hiddenAt(roundIndex)).text, 'surprise');
  }, [game, hiddenAt, missesBefore, roundIndex, rounds, speak]);

  // An answer is being said (FB-1): input waits, and Luna with it.
  const [answering, setAnswering] = useState(false);
  // an answer is being said right now, before `answering` has re-rendered
  const saying = useRef(false);
  // set on every mount: StrictMode mounts twice in dev, running the cleanup between
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  /**
   * The one answer path (FB-1): the game's own line first, whole, then the
   * shell's reaction. Speech that is cut short (the child taps Again while it
   * plays) never reports its end, so a watchdog settles the answer too: soon
   * for a miss, later for a right answer, whose read-back can run a few
   * seconds. Lessons' useAnswer goes through here as well.
   */
  const sayThen = useCallback((say: SpeechPart[] | ((done: () => void) => void) | undefined, watchdogMs: number, react: () => void) => {
    // a second answer in the same moment (a tap that is also a click) is
    // ignored: `api.locked` only reaches the game on its next render
    if (saying.current) return;
    if (typeof say !== 'function' && !say?.length) {
      react();
      return;
    }
    saying.current = true;
    setAnswering(true);
    let settled = false;
    const settle = () => {
      if (settled || !alive.current) return;
      settled = true;
      saying.current = false;
      window.clearTimeout(watchdog);
      setAnswering(false);
      // with the power-up key open, what the answer does next waits (GAME-17)
      whenFree(react);
    };
    const watchdog = window.setTimeout(settle, watchdogMs);
    timers.current.push(watchdog);
    if (typeof say === 'function') say(settle);
    else pronunciation.speakSequence(say, { onEnd: settle });
  }, [whenFree]);

  const handleAnswer = useCallback(
    (opts: {
      correct: boolean;
      say?: SpeechPart[];
      saying?: { run: (done: () => void) => void; atMost: number };
      waits?: boolean;
      hint?: SpeechPart[];
      lunaLine?: string;
      delay?: number;
      reveal?: () => void;
    }) => {
      answeredRef.current = true;
      const atMost = opts.saying?.atMost ?? (opts.correct ? ANSWER_WATCHDOG_RIGHT_MS : ANSWER_WATCHDOG_WRONG_MS);
      sayThen(opts.saying?.run ?? opts.say, atMost, () =>
        opts.correct
          ? handleWin({ lunaLine: opts.lunaLine, delay: opts.delay, waits: opts.waits })
          : handleMiss({ lunaLine: opts.lunaLine, hint: opts.hint, reveal: opts.reveal })
      );
    },
    [sayThen, handleWin, handleMiss]
  );

  // a small good beat; its `say` (the word found) is said whole first (FB-1)
  const handleTick = useCallback(
    (opts?: { lunaLine?: string; say?: SpeechPart[]; fresh?: boolean }) => {
      answeredRef.current = true;
      soundManager.playLetterSnap();
      setStepsDone(n => n + 1);
      setStepMissed(false);
      if (opts?.fresh) {
        setMissesBefore(attempts);
        setHintLevel(0);
        setHint(null);
      }
      sayThen(opts?.say, ANSWER_WATCHDOG_WRONG_MS, () => {
        if (opts?.lunaLine) speak(opts.lunaLine, 'happy');
      });
    },
    [attempts, sayThen, speak]
  );

  // What the bar counts: rounds, or a game's steps (CUR-20: Muddled Cards'
  // pairs, so the teacher reads 20, not 4 boards). A round's steps before its
  // last are its ticks; winning it fills the rest.
  const bar = useMemo(() => {
    if (!game.steps) return { won: roundsWon, current: roundIndex + 1, total: perPlay };
    const size = (i: number) => (rounds[i] === undefined ? 0 : game.steps!(rounds[i]));
    let total = 0;
    for (let i = 0; i < rounds.length; i++) total += size(i);
    let won = 0;
    for (let i = 0; i < roundsWon; i++) won += size(i);
    if (roundsWon <= roundIndex) won += Math.min(stepsDone, Math.max(0, size(roundIndex) - 1));
    return { won, current: Math.min(won + 1, total), total };
  }, [game, perPlay, rounds, roundsWon, roundIndex, stepsDone]);

  const ctx: GameContext = useMemo(
    () => ({ grade, difficulty, roundIndex, totalRounds: perPlay, firstRound, choice }),
    [grade, difficulty, roundIndex, perPlay, firstRound, choice]
  );

  const report = useCallback((result: unknown, score?: Score) => {
    reported.current = { result, score };
  }, []);

  const api: GameApi = useMemo(
    () => ({
      ctx,
      attempts,
      hintLevel,
      locked: flash === 'win' || answering,
      won: flash === 'win',
      answered,
      answer: handleAnswer,
      next,
      tick: handleTick,
      say: (text: string, m: LunaMood = 'happy') => speak(text, m),
      asking,
      report,
      whenFree
    }),
    [ctx, attempts, hintLevel, flash, answering, answered, handleAnswer, next, handleTick, speak, asking, report, whenFree]
  );

  // The done screen's side effects: save progress, the fanfare, Luna's
  // closing line.
  useEffect(() => {
    if (phase !== 'reward' || !award || recorded.current) return;
    recorded.current = true;

    // Luna's closing line, and a new squishy's after it
    const closing = () => speak(closingLine(award.practice, game.id), 'cheer', closingParts(award));

    // how long it took, and today's minutes with it (PRG-6), less those a
    // lesson left part-way already added (PRG-11)
    storageService.recordTime(game.id, award.seconds, carried.current.counted, perPlay);

    let reached: Milestone[];
    if (game.lesson) {
      storageService.recordLessonCompletion(
        game.lesson.id,
        award.stars,
        game.lesson.skillId,
        award.squishy?.id ?? null,
        award.practice?.good
      );
      reached = lessons?.length
        ? lessonMilestones(lessons, doneBefore, storageService.getProgress().completedLessons, award.stars)
        : [];
    } else {
      storageService.recordGameCompletion({
        gameId: game.id,
        starsEarned: award.stars,
        squishyId: award.squishy?.id ?? null
      });
      reached = gameMilestones(award.stars);
    }
    // filling the shelf beats every other moment (PRG-4)
    if (award.fullShelf) reached.unshift('fullShelf');

    // the moon visits for the biggest moment this play reached that isn't
    // claimed yet (BUG-25); while she's here only she talks, and Luna says her
    // line once she's gone (DES-17)
    const visit = reached.find(m => {
      const once = milestoneId(m, grade, game.id);
      return once === null || storageService.claimOnce(once);
    });
    if (visit) {
      soundManager.playFanfare();
      const line = moonSay(visit);
      later(() => setMoon(line), 0);
      return;
    }

    soundManager.playFanfare();
    later(closing, 700);
  }, [phase, award, game.id, game.lesson, perPlay, later, speak, lessons, doneBefore, grade]);

  // the one header (DES-8): back to the library and the game's name; in play,
  // the rounds and Again too, as on the round 2 Round and Done boards
  // a lesson left mid-play still counts its minutes, and the one up next keeps
  // them with its rounds (PRG-11), whichever way it's left: the header's
  // button, or the browser's Back (DES-45)
  const keepPlace = () => {
    if (phase === 'play' && game.lesson) {
      const upNext = !progress.completedLessons.includes(game.lesson.id);
      storageService.leaveLesson(
        game.lesson.id,
        upNext ? { won: wonRef.current, clean: cleanRef.current } : null,
        carried.current.seconds + playSeconds(),
        carried.current.counted
      );
    }
  };
  const latestKeepPlace = useRef(keepPlace);
  useLayoutEffect(() => {
    latestKeepPlace.current = keepPlace;
  });
  // before the library paints, so its cards show the place kept
  useLayoutEffect(() => () => latestKeepPlace.current(), []);

  // The round's countdown at 1st and 2nd grade (CUR-16): while it is still
  // on its first try, and, for a game that waits, once it has started asking.
  // A miss, running out, or the win takes it away; the next round brings a
  // fresh one. A game timed by the step (CUR-29: Muddled Cards' pairs, Story
  // Corner's word hunt and question) gets a fresh one with each step, and a
  // miss takes it away only until the next step.
  const round = rounds[roundIndex];
  const timerSeconds =
    phase === 'play' && round !== undefined ? roundSecondsLimit(grade, game.timer?.(round)) : undefined;
  const timer =
    timerSeconds !== undefined &&
    (game.timerPerStep ? !stepMissed : attempts === 0) &&
    flash !== 'win' &&
    (!game.waitsToAsk || asked) ? (
      <RoundTimer
        key={`${playCount}:${roundIndex}:${game.timerPerStep ? stepsDone : 0}`}
        seconds={timerSeconds}
        running={!answering}
        onTimeUp={handleTimeUp}
      />
    ) : null;

  // in a game with how to play, the browser's Back goes from a round to it,
  // and from there to the start page (Alex, 2026-12-29); elsewhere, and once
  // a play is done, to the library, as the header's button always does
  const howTo = howToFor(game, setup);
  const stepsIn = !howTo?.length ? 0 : phase === 'play' ? 2 : phase === 'howto' ? 1 : 0;
  const returnFrom = (to: 'intro' | 'howto') => onReturn({ phase: to, difficulty, choice, setup });
  useBackLayer(
    stepsIn,
    { back: () => returnFrom(phase === 'play' ? 'howto' : 'intro'), close: () => returnFrom('intro') },
    true
  );

  const header = (inPlay = false, title = game.title) => (
    <AppHeader
      back="library"
      onBack={onExit}
      title={title}
      // a game that shows how far along it is itself has no bar (GAME-10a: the river)
      rounds={inPlay && !game.noBar ? bar : undefined}
    >
      {/* the game's own button, on every screen of it (GAME-12d) */}
      {game.Header && <game.Header atStart={phase === 'intro'} />}
      {inPlay && (
        <ChunkyButton
          icon="replay"
          // the icon alone on a phone and a portrait iPad (DES-32a, DES-35)
          iconOnlyWhenNarrow
          onClick={() => {
            soundManager.playLetterTap();
            pronunciation.replayLast();
          }}
        >
          Again
        </ChunkyButton>
      )}
      {/* the round's countdown, in the top corner (CUR-16) */}
      {inPlay && timer}
    </AppHeader>
  );

  // ---------- DONE ----------
  if (phase === 'reward') {
    // a finished lesson's path (DES-22d): its result is saved just after this
    // screen shows, so the bar moves on as it arrives, and the lesson that
    // opened is the one locked as this play began and open now
    // Since CUR-11 the bar is the lesson's skill, whose lessons go 1, 2, 3.
    let path: LessonPath | undefined;
    const at = lessons?.findIndex(l => l.id === game.id) ?? -1;
    if (game.lesson && lessons?.length && at >= 0) {
      const before = lessonStates(lessons, doneBefore);
      const now = lessonStates(lessons, progress.completedLessons);
      const skill = skillLessons(lessons, at);
      const opened = skill.find(i => now[i] !== 'locked' && before[i] === 'locked');
      path = {
        done: skill.filter(i => now[i] === 'done').length,
        total: skill.length,
        opened: opened === undefined ? undefined : lessonNumbers(lessons)[opened]
      };
    }
    // a third way on, from what the game reported (GAME-12a: "Go to the next world")
    const onward = summary !== undefined ? game.again?.next?.(summary) : undefined;
    return (
      <>
        {/* as on the Done board: "Lesson 2 · Find A, M, S & B" */}
        {header(false, game.lesson && lessonNumber ? `Lesson ${lessonNumber} · ${game.title}` : game.title)}
        <DoneScreen
          game={game}
          award={award}
          path={path}
          // a game with its own start choice goes back to it, so a level just opened shows;
          // one with its own start screen plays again with the same setup (GAME-10a)
          onPlayAgain={() => (game.startChoice ? backToStart() : startPlay(difficulty))}
          // its own done screen (GAME-10a): what it reported, and its own two buttons
          summary={game.Summary && summary !== undefined ? <game.Summary result={summary} /> : undefined}
          review={game.Review && summary !== undefined ? <game.Review result={summary} /> : undefined}
          again={
            game.again
              ? {
                  same: game.again.same,
                  change: game.again.change,
                  onChange: backToStart,
                  next: onward && { label: onward.label, onClick: () => startPlay(difficulty, onward.setup) }
                }
              : undefined
          }
          onPlayAnother={game.again ? undefined : onPlayAnother}
          playAnotherLabel={playAnotherLabel}
          onSeeShelf={onSeeShelf}
          owned={shelfShown(progress)}
          chosen={progress.shelfColours}
          onLuna={() => {
            // while the moon visits, only she talks
            if (!moon) speak(bubble, 'cheer');
          }}
          moon={moon}
          onMoonGone={() => {
            setMoon(null);
            speak(closingLine(award?.practice, game.id), 'cheer', award ? closingParts(award) : []);
          }}
        />
      </>
    );
  }

  const inPlay = phase === 'play';
  // one Luna per screen (DES-12): a game with its own Luna on the stage gets
  // her line on the perch without her and with no tail, and the line says itself
  // again. On the start screen she isn't on the stage yet, so she perches.
  const owlOnStage =
    inPlay && (typeof game.ownLuna === 'function' ? rounds.length > 0 && game.ownLuna(rounds[0]) : Boolean(game.ownLuna));
  const PlayComponent = game.Play;

  return (
    <>
      {header(inPlay)}
      <div className={styles.shell} data-phase={phase} data-shot={inPlay ? 'shell-play' : 'shell-intro'}>
        {inPlay ? (
          <div
            className={styles.stage}
            data-tint={GAME_TINTS[game.shape]}
            data-shape={game.shape}
            data-flash={flash ?? undefined}
            data-shot="stage"
          >
            {flash === 'win' && (
              // the round is won: a little garden grows up both sides of the
              // stage, as on the Round board, behind the round's pieces so it
              // never covers an answer (DES-11). It leaves with the round.
              <span className={styles.garden} data-shot="win-garden" aria-hidden="true">
                <span className={styles.bed}>
                  <Flower kind="daisy" grow step={0} />
                  <Flower kind="rose-red" size="large" grow step={2} />
                  <Flower kind="daisy" size="small" grow step={4} />
                </span>
                <span className={styles.bed}>
                  <Flower kind="daisy" size="small" grow step={3} />
                  <Flower kind="rose-blush" size="large" grow step={1} />
                  <Flower kind="daisy" grow step={5} />
                </span>
              </span>
            )}

            <div className={styles.inside}>
              {round !== undefined && <PlayComponent key={roundIndex} round={round} api={api} />}
            </div>
          </div>
        ) : phase === 'howto' && howTo ? (
          // how to play, step by step (GAME-18a): Luna says each step's line
          <div className={styles.stage} data-tint={GAME_TINTS[game.shape]} data-shot="shell-howto">
            <div className={styles.inside}>
              <HowTo
                steps={howTo}
                opening={{
                  line: LEARN_FIRST.text,
                  picture: (
                    <span className={styles.picture}>
                      <GamePicture shape={game.shape} size="large" />
                    </span>
                  )
                }}
                onSay={line => speak(line, 'happy')}
                onDone={() => {
                  soundManager.stopSpeaking();
                  // her bubble goes back to the game's own line, not the last step's
                  setBubble(game.mission);
                  startPlay(difficulty, setup);
                }}
              />
            </div>
          </div>
        ) : game.Start ? (
          // a game's own start screen (GAME-10a), on the same stage
          <div className={styles.stage} data-tint={GAME_TINTS[game.shape]} data-shot="own-start">
            <div className={styles.inside}>
              <game.Start
                onStart={startFromStart}
                openKey={game.powerUps?.length ? openKey : undefined}
                say={line => {
                  setBubble(line);
                  setMood('happy');
                  soundManager.speak(line);
                }}
              />
            </div>
          </div>
        ) : (
          // the start screen: no board, built from the kit (DES-22a)
          <div className={styles.stage} data-tint={GAME_TINTS[game.shape]}>
            <div className={cx(styles.inside, styles.start)}>
              <span className={styles.picture} aria-hidden="true">
                {game.lesson ? (
                  <span className={styles.lessonMark}>
                    <span className={styles.lessonWord}>Lesson</span>
                    <span className={styles.lessonNumber}>{lessonNumber}</span>
                  </span>
                ) : (
                  <GamePicture shape={game.shape} size="large" />
                )}
              </span>

              {/* a game's own choice in place of "how tricky" (GAME-13a): a
                  locked option is dashed with a lock, and a tap on it says why */}
              {game.startChoice && (
                <div className={styles.choice}>
                  <p className={styles.choiceLabel}>{game.startChoice.label}</p>
                  <div className={styles.levels} role="group" aria-label={game.startChoice.label} data-shot="start-choice">
                    {startOptions.map(option => (
                      <ChunkyButton
                        key={option.value}
                        data-shot="start-option"
                        variant={option.locked ? 'quiet' : 'secondary'}
                        icon={option.locked ? 'lock' : undefined}
                        aria-pressed={option.locked ? undefined : choice === option.value}
                        aria-disabled={option.locked || undefined}
                        onClick={() => pickOption(option)}
                      >
                        {option.label}
                      </ChunkyButton>
                    ))}
                  </div>
                </div>
              )}

              {/* a lesson's questions are fixed, so there is nothing to choose */}
              {!game.lesson && !game.startChoice && (
                <div className={styles.levels} role="group" aria-label="Choose how tricky">
                  {DIFFICULTY_LABELS.map(level => (
                    <ChunkyButton
                      key={level.value}
                      aria-pressed={difficulty === level.value}
                      onClick={() => {
                        soundManager.playLetterTap();
                        setDifficulty(level.value);
                        // the game opens on it next time, after a reload too (LVL-2)
                        storageService.setGameDifficulty(game.id, level.value);
                      }}
                    >
                      {level.label}
                    </ChunkyButton>
                  ))}
                </div>
              )}

              <ChunkyButton variant="action" size={64} icon="play" data-shot="play" onClick={() => startPlay(difficulty)}>
                {game.lesson ? 'Let’s learn!' : 'Let’s play!'}
              </ChunkyButton>
            </div>
          </div>
        )}

        {/* Luna's perch, as on the Round board: what she says; a clue is
            spoken, never written */}
        <div className={styles.perch}>
          {!owlOnStage && (
            <Luna mood={inPlay ? mood : 'happy'} size={124} float={!inPlay} onClick={() => speak(bubble, mood)} />
          )}
          {/* how to play's line is large at the top, so not here too (GAME-18a) */}
          {phase !== 'howto' && (
            <SpeechBubble
              className={styles.bubble}
              tail={owlOnStage ? 'none' : 'left'}
              onLine={owlOnStage ? () => speak(bubble, mood) : undefined}
              lineLabel={`Hear Ms. Luna again: ${bubble}`}
              // from the second miss until the round is won, as on the board
              onClue={
                inPlay && hint && flash !== 'win'
                  ? () => {
                      soundManager.playLetterTap();
                      pronunciation.speakSequence(hint);
                    }
                  : undefined
              }
            >
              {bubble}
            </SpeechBubble>
          )}
          {/* her voice is off, and the games need it: say so, and who can
              help; it names no target (SET-2) */}
          {!progress.settings.speechEnabled && (
            <span className={styles.resting} data-shot="luna-resting" role="status">
              <Chip variant="accent" icon="mute">
                Ms. Luna is resting. Ask a grown-up!
              </Chip>
            </span>
          )}
          {/* the power-up key (GAME-17), in the perch's corner while playing */}
          {inPlay && game.powerUps?.length ? (
            <ChunkyButton
              variant="icon"
              icon="key"
              aria-label="See all power-ups"
              className={styles.key}
              onClick={openKey}
              data-shot="key-open"
            />
          ) : null}
        </div>

        {/* the key's table, from the perch or the start page: the game waits while it's open */}
        {game.powerUps?.length ? (
          <Modal open={keyOpen} onClose={closeKey} title="Power-ups" data-shot="key-table">
            <KeyTable items={game.powerUps} hearing={hearing} onHear={hearKey} />
          </Modal>
        ) : null}

        {/* each win's petals drift down over the stage and the perch, and
            keep falling into the next round; they never take a tap (DES-11) */}
        {inPlay && petalFalls > 0 && <Petals key={petalFalls} />}
      </div>
    </>
  );
};
