import React, { useEffect, useRef, useState } from 'react';
import type { GameApi, GameDef } from '../../engine/types';
import type { MainIdeaChoice } from '@/data/grade34/mainIdea';
import type { SpeechPart } from '@/utils/pronunciation';
import { soundManager } from '@/utils/audio';
import { pronunciation } from '@/utils/pronunciation';
import { afterMotion } from '@/utils/motion';
import { storageService } from '@/utils/storage';
import { ChunkyButton, PopUp, Verdict } from '@/components/kit';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { starsFor } from '../../engine/stars';
import {
  BOAT_RACE_ID,
  answerOf,
  dealQuestions,
  layRiver,
  LUNA_SPACES,
  missedAnswer,
  moveBoat,
  placesOf,
  racersFor,
  rightAnswer,
  setupOf,
  spacesShown,
  titleOf,
  type BoxPrize,
  type DetailPick,
  type Leg,
  type MissedQuestion,
  type Question,
  type RaceResult,
  type RaceSetup,
  type Racer,
  type SpaceKind
} from './race';
import {
  BOX,
  DOUBLE_USED,
  GOT_IT,
  HINT,
  HOT_STREAK,
  LUNA_TURN,
  LUNA_WINS,
  MAIN_IDEA_SAID,
  MISS,
  MISS_DETAILS,
  MISS_ODD,
  PICK_TWO,
  POPPED,
  POPPED_BOX,
  QUESTION,
  RACE_OVER,
  RIGHT,
  SHOWN,
  SPACE,
  VERDICT,
  WHICH_TWO,
  WINS,
  YOU_RE_UP
} from './lines';
import { BoatChips, River } from './River';
import { Boat } from './Boat';
import { FRESH_ASK, QuestionCard, type AskState } from './QuestionCard';
import { RaceStart } from './RaceStart';
import { RACE_KEY } from './raceKey';
import { RACE_HOW_TO } from './RaceHowTo';
import { RaceReview, RaceSummary } from './RaceEnd';
import styles from './BoatRace.module.scss';

/**
 * A whole race is one round of the shell's (GAME-10a): it ends when a boat
 * reaches the flag, or End race, however many questions that takes. The
 * river and the questions are dealt once, as the race starts.
 */
export interface Round {
  setup: RaceSetup;
  river: SpaceKind[];
  questions: Question[];
}

export const makeRace = (setup?: unknown): Round[] => {
  const s = setupOf(setup ?? storageService.gameSetup(BOAT_RACE_ID));
  return [{ setup: s, river: layRiver(s.length), questions: dealQuestions(s) }];
};

/** What the turn's card shows: whose turn waits for "I'm ready!", a question, Luna's boat, or the end. */
type Phase = 'ready' | 'ask' | 'luna' | 'over';

/** A right answer, before "Move my boat N!" is tapped. */
interface Gain {
  /** spaces before a held Double Move (moveBoat doubles them) */
  spaces: number;
  /** what the button says: doubled if a Double Move is held */
  shown: number;
  clean: boolean;
  streak: boolean;
  double: boolean;
}

/**
 * A boat moves a space this often, with a tap of sound each: a little longer
 * than its glide (--dur-enter), so each stop is seen (Alex, 2026-12-08: "it
 * happens really quick so I didn't even really see what happened").
 */
const STEP_MS = 700;
/** A special space: its line starts, and the boat waits on it, before it zooms on. */
const LEG_PAUSE_MS = 1100;
/**
 * A mystery box opened: its prize shows on the river this long, long enough
 * to read, before the boat sails what it won (GAME-10e: a kid's "like the
 * present actually be something").
 */
const BOX_SHOW_MS = 1600;
/**
 * A box that sails nowhere (a Double Move, a shield): its pop-up comes as the
 * prize closes, so the turn waits this much longer for it to be read (BUG-43).
 */
const BOX_POP_MS = 1100;
/** Luna's line after an answer: wait at least this long for it to start… */
const LINE_STARTS_MS = 1500;
/** …and never longer than this for it to end. */
const LINE_MOST_MS = 7000;
/** Luna's boat: "My turn!", then it moves. */
const LUNA_WAIT_MS = 1800;
/** Once a boat has landed: a hold to see where, before the next turn. */
const NEXT_TURN_MS = 1600;
/** The winner, before the done screen. */
const FINISH_MS = 4500;
/** The first line, once the race is on the screen. */
const FIRST_LINE_MS = 400;

/** What Read it to me says: the question, then what's on the card. */
function readOf(q: Question): SpeechPart[] {
  const { passage, kind } = q;
  if (kind === 'details') {
    return [QUESTION.details, MAIN_IDEA_SAID, passage.mainIdea, WHICH_TWO, ...q.details.map(d => ({ text: d.text }))];
  }
  if (kind === 'offTopic') return [QUESTION.offTopic, ...q.sentences.map(s => ({ text: s.text }))];
  return [QUESTION[kind], ...passage.lines, ...q.choices.map(c => ({ text: c.text }))];
}

const BoatRacePlay: React.FC<{ round: Round; api: GameApi }> = ({ round, api }) => {
  const { setup, questions } = round;
  // the river as it is now: a whirlpool that pulls a boat back is gone after
  // (GAME-10e); a ref is the truth the timers read, the state draws it
  const [river, setRiver] = useState<SpaceKind[]>(round.river);
  const riverRef = useRef(river);
  const finish = river.length - 1;
  const solo = setup.players === 1;

  // the boats: a ref is the truth the timers read; the state draws them
  const [racers, setRacersState] = useState<Racer[]>(() => racersFor(setup));
  const racersRef = useRef(racers);
  const setRacers = (next: Racer[]) => {
    racersRef.current = next;
    setRacersState(next);
  };
  const setRacer = (k: number, r: Racer) => setRacers(racersRef.current.map((x, i) => (i === k ? r : x)));

  // where each boat shows: it moves space by space while a move plays
  const [shownAt, setShownAt] = useState<number[]>(() => racers.map(() => 0));
  const [turn, setTurnState] = useState(0);
  // whose turn it is, for the timers: a move's last step starts the next turn
  const turnRef = useRef(0);
  const setTurn = (k: number) => {
    turnRef.current = k;
    setTurnState(k);
  };
  const [phase, setPhase] = useState<Phase>(solo ? 'ask' : 'ready');
  // the questions asked so far; the one on the card is questions[asked - 1]
  const asked = useRef(solo ? 1 : 0);
  const [question, setQuestion] = useState<Question>(questions[0]);
  // where the turn's boat stood when its question opened: the card's close-up holds there while it moves
  const [ask, setAsk] = useState<AskState>(FRESH_ASK);
  const [gain, setGain] = useState<Gain | null>(null);
  const [moving, setMoving] = useState(false);
  // a wrong answer wobbles: no taps until it's done
  const [busy, setBusy] = useState(false);
  // what the last special space did, under the river
  const [legLine, setLegLine] = useState<string | null>(null);
  // Luna's boat's move, once it's rolled
  const [lunaRoll, setLunaRoll] = useState<number | null>(null);
  // a mystery box just opened on the river: where, and what came out of it
  const [opened, setOpened] = useState<{ at: number; prize: BoxPrize } | null>(null);
  const [winner, setWinner] = useState<number | null>(null);
  const missed = useRef<MissedQuestion[]>([]);
  // what a move just won or lost, popped up (GAME-14; screens.md, rule 10):
  // a new key each time, so each pops up, and only on the screen it popped on
  // (a child's on the card, Luna's on the river), so a winning move's doesn't
  // pop again as the river comes up
  const [popped, setPopped] = useState<{ key: number; said: string; tone: 'won' | 'lost'; on: 'ask' | 'river' } | null>(null);
  const pops = useRef(0);
  const pop = (said: string, tone: 'won' | 'lost', on: 'ask' | 'river') => setPopped({ key: ++pops.current, said, tone, on });

  // timers and listeners still to run, dropped when the race leaves the screen
  const pending = useRef<(() => void)[]>([]);
  const clearPending = () => {
    pending.current.forEach(stop => stop());
    pending.current = [];
  };
  useEffect(() => clearPending, []);

  // every step of a race waits while the power-up key is open (GAME-17)
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => api.whenFree(fn), ms);
    pending.current.push(() => window.clearTimeout(id));
  };

  /** `then`, once Luna has said the line she was just given (or if she says nothing). */
  const afterLine = (then: () => void) => {
    let heard = false;
    let done = false;
    let stop = () => {};
    const go = () => {
      if (done) return;
      done = true;
      stop();
      api.whenFree(then);
    };
    stop = pronunciation.onSpeaking(speaking => {
      if (speaking) heard = true;
      else if (heard) go();
    });
    pending.current.push(stop);
    // her voice is off, or the line never started
    later(() => !heard && go(), LINE_STARTS_MS);
    later(go, LINE_MOST_MS);
  };

  const say = (line: { text: string }, then?: () => void, mood?: Parameters<GameApi['say']>[1]) => {
    api.say(line.text, mood);
    if (then) afterLine(then);
  };

  // the first line: alone, the first question; in a race, whose turn it is
  useEffect(() => {
    const id = window.setTimeout(
      () => api.whenFree(() => !api.answered() && api.say(solo ? QUESTION[questions[0].kind].text : YOU_RE_UP[0].text)),
      FIRST_LINE_MS
    );
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- turns ----------

  /** A child's question opens: the next one dealt. */
  const openAsk = () => {
    const q = questions[asked.current % questions.length];
    asked.current += 1;
    setQuestion(q);
    setAsk(FRESH_ASK);
    setGain(null);
    setLegLine(null);
    setBusy(false);
    setPhase('ask');
    say(QUESTION[q.kind]);
  };

  /** The turn passes to boat `k`. */
  const startTurn = (k: number) => {
    clearPending();
    setTurn(k);
    setGain(null);
    setMoving(false);
    setLunaRoll(null);
    setOpened(null);
    // the last move's pop-up has had its say; the next view mustn't pop it again
    setPopped(null);
    const r = racersRef.current[k];
    if (r.player === undefined) {
      // Luna's boat plays its turn itself: 1 space, as a right answer moves
      setPhase('luna');
      setLegLine(null);
      say(LUNA_TURN);
      later(() => {
        setLunaRoll(LUNA_SPACES);
        sail(k, LUNA_SPACES);
      }, LUNA_WAIT_MS);
    } else if (!solo) {
      // the iPad is passed: their boat, "Player 2, you're up!" and "I'm ready!"
      setPhase('ready');
      setLegLine(null);
      say(YOU_RE_UP[r.player]);
    } else {
      openAsk();
    }
  };

  const nextTurn = () => startTurn((turnRef.current + 1) % racersRef.current.length);

  /** The race is over: the winner, or the boat in front at End race. */
  const finishRace = (early: boolean) => {
    clearPending();
    setMoving(false);
    setOpened(null);
    const final = racersRef.current;
    const places = placesOf(final);
    const first = final[places[0]];
    setWinner(places[0]);
    setPhase('over');
    const kids = final.filter(r => r.player !== undefined);
    const askedAll = kids.reduce((n, r) => n + r.asked, 0);
    const result: RaceResult = { racers: final, places, missed: missed.current, spaces: finish };
    // the stars count the children's questions right the first time (PRG-1),
    // and only that: a quick race lifts none (Alex, 2026-12-11, of Comma
    // Train's: "how come I got 3 stars even though I got some wrong?")
    const firstTry = kids.reduce((n, r) => n + r.firstTry, 0);
    api.report(result, { firstTry, asked: Math.max(1, askedAll), stars: starsFor(firstTry, Math.max(1, askedAll)) });
    api.answer({
      correct: true,
      lunaLine: (first.player === undefined ? LUNA_WINS : early ? RACE_OVER : WINS[first.player]).text,
      delay: FINISH_MS
    });
  };

  // ---------- a move ----------

  /** Boat `k` glides from space to space, `from` to `to`, a tap of sound each. */
  const slide = (k: number, from: number, to: number, then: () => void) => {
    const dir = to > from ? 1 : -1;
    let at = from;
    const step = () => {
      if (at === to) {
        then();
        return;
      }
      at += dir;
      const now = at;
      soundManager.playLetterTap();
      setShownAt(s => s.map((x, i) => (i === k ? now : x)));
      later(step, STEP_MS);
    };
    later(step, STEP_MS);
  };

  /** A move's legs, one after another: the sail, then what the space it stops on does. */
  const playLegs = (k: number, legs: Leg[], from: number, done: () => void) => {
    let at = from;
    const run = (i: number) => {
      if (i >= legs.length) {
        done();
        return;
      }
      const leg = legs[i];
      if (leg.kind === 'sail') {
        slide(k, at, leg.to, () => {
          at = leg.to;
          run(i + 1);
        });
        return;
      }
      // a special space: Luna says what it does, and the boat goes on while she does
      const line = leg.kind === 'box' ? BOX[leg.prize] : SPACE[leg.kind];
      setLegLine(line.text);
      // and it pops up, so it can't be missed: a whirlpool's in red (GAME-14)
      const popLeg = () =>
        pop(leg.kind === 'box' ? POPPED_BOX[leg.prize] : POPPED[leg.kind], leg.kind === 'whirl' ? 'lost' : 'won', racers[k].player === undefined ? 'river' : 'ask');
      // a box's prize already says what was won, and on the river's bottom row
      // it hangs where the pop-up goes, so the pop-up waits for it to close (BUG-43)
      if (leg.kind !== 'box') popLeg();
      if (leg.kind === 'box' || leg.kind === 'star' || leg.kind === 'rocket') soundManager.playStarChime();
      let left = 2;
      const both = () => {
        left -= 1;
        if (left === 0) run(i + 1);
      };
      say(line, both, leg.kind === 'whirl' ? 'surprise' : 'cheer');
      // a mystery box opens where the boat stopped, and its prize shows
      // there before the boat sails it, or it goes onto the boat's chip
      const box = leg.kind === 'box';
      if (box) setOpened({ at, prize: leg.prize });
      const shut = () => {
        if (!box) return;
        setOpened(null);
        popLeg();
      };
      if (leg.kind === 'shielded' || at === leg.to) {
        if (box) {
          later(() => {
            shut();
            later(both, BOX_POP_MS);
          }, BOX_SHOW_MS);
        } else both();
        return;
      }
      later(
        () => {
          shut();
          slide(k, at, leg.to, () => {
            at = leg.to;
            both();
          });
        },
        box ? BOX_SHOW_MS : LEG_PAUSE_MS
      );
    };
    run(0);
  };

  /** Boat `k` moves `spaces`, then the next turn, or the end. */
  const sail = (k: number, spaces: number) => {
    setMoving(true);
    const before = racersRef.current[k];
    const move = moveBoat(before, spaces, riverRef.current);
    // the move shows until the next turn starts (startTurn ends it), so the
    // card or the river holds where the boat landed for a beat
    playLegs(k, move.legs, before.at, () => {
      setRacer(k, move.racer);
      // the whirlpool that caught it is gone, a plain stop from now on
      if (move.calmed !== undefined) {
        riverRef.current = riverRef.current.map((kind, i) => (i === move.calmed ? 'plain' : kind));
        setRiver(riverRef.current);
      }
      if (move.won) finishRace(false);
      else later(nextTurn, NEXT_TURN_MS);
    });
  };

  // ---------- answers ----------

  const locked = busy || moving || api.locked || ask.ended !== null || phase !== 'ask';

  /** Right: the move it earns, said, and "Move my boat N!" */
  const right = () => {
    const clean = ask.misses === 0 && !ask.hinted;
    const k = turn;
    const before = racersRef.current[k];
    const { racer, spaces, streak } = rightAnswer(before, clean);
    setRacer(k, racer);
    const shown = spacesShown(racer, spaces);
    setGain({ spaces, shown, clean, streak, double: racer.double });
    setAsk(a => ({ ...a, ended: 'right', wrong: [] }));
    soundManager.playCorrect();
    if (streak) pop(POPPED.streak, 'won', 'ask');
    say(streak ? HOT_STREAK : clean ? RIGHT[shown] ?? RIGHT[8] : GOT_IT[shown] ?? GOT_IT[2], undefined, 'cheer');
  };

  /**
   * A miss: it wobbles; the first says what's wrong with it, and the second
   * shows the answer and why, and the boat stays put.
   */
  const miss = (wrong: string[], line: { text: string }, cross: boolean, clearPicks = false) => {
    const misses = ask.misses + 1;
    setBusy(true);
    setAsk(a => ({ ...a, misses, wrong }));
    afterMotion('emphasis', () => {
      setAsk(a => ({
        ...a,
        wrong: [],
        crossed: cross ? [...a.crossed, ...wrong] : a.crossed,
        picked: clearPicks ? [] : a.picked
      }));
      setBusy(false);
    });
    if (misses < 2) {
      api.answer({ correct: false, lunaLine: line.text });
      return;
    }
    // the second miss: no move, the answer shows, and the box says why
    const k = turn;
    const r = missedAnswer(racersRef.current[k]);
    setRacer(k, r);
    missed.current = [...missed.current, { title: titleOf(question.passage), kind: question.kind, answer: answerOf(question), who: r.name }];
    setAsk(a => ({ ...a, misses, ended: 'shown' }));
    api.answer({ correct: false, lunaLine: SHOWN[question.kind].text });
  };

  const choose = (choice: MainIdeaChoice) => {
    if (locked || ask.crossed.includes(choice.text)) return;
    if (choice.kind === 'right') right();
    else miss([choice.text], MISS[question.kind as 'about' | 'title'][choice.kind], true);
  };

  const pick = (detail: DetailPick) => {
    if (locked || ask.crossed.includes(detail.text)) return;
    soundManager.playLetterTap();
    setAsk(a => {
      if (a.picked.includes(detail.text)) return { ...a, picked: a.picked.filter(t => t !== detail.text) };
      // two at most: a third tap waits for one to be unpicked
      if (a.picked.length >= 2) return a;
      return { ...a, picked: [...a.picked, detail.text] };
    });
  };

  const check = () => {
    if (locked) return;
    if (ask.picked.length < 2) {
      say(PICK_TWO, undefined, 'think');
      return;
    }
    const picks = question.details.filter(d => ask.picked.includes(d.text));
    if (picks.every(d => d.supports)) {
      right();
      return;
    }
    const off = picks.some(d => d.kind === 'offTopic');
    miss(ask.picked, MISS_DETAILS[off ? 'offTopic' : 'near'], false, true);
  };

  const tapSentence = (sentence: { text: string; odd: boolean }) => {
    if (locked || ask.crossed.includes(sentence.text)) return;
    if (sentence.odd) right();
    else miss([sentence.text], MISS_ODD, true);
  };

  /** The hint: once a question, a space off the move; it crosses out one wrong answer and Luna gives a tip. */
  const hint = () => {
    if (locked || ask.hinted) return;
    soundManager.playLetterTap();
    let out: string | undefined;
    if (question.kind === 'about' || question.kind === 'title') out = question.choices.find(c => c.kind === 'notSaid')?.text;
    if (question.kind === 'details') out = question.details.find(d => d.kind === 'offTopic')?.text;
    setAsk(a => ({
      ...a,
      hinted: true,
      crossed: out && !a.crossed.includes(out) ? [...a.crossed, out] : a.crossed,
      picked: out ? a.picked.filter(t => t !== out) : a.picked
    }));
    say(HINT[question.kind], undefined, 'think');
  };

  const read = () => {
    soundManager.playLetterTap();
    pronunciation.speakSequence(readOf(question));
  };

  const moveMine = () => {
    if (!gain || moving) return;
    soundManager.playPop();
    if (gain.double) say(DOUBLE_USED);
    setLegLine(null);
    sail(turn, gain.spaces);
  };

  // ---------- the screen ----------

  const current = racers[turn];
  // the question fills the stage while it's asked, with the race in
  // miniature at its top, where the child's own move plays; the whole river
  // shows for Luna's boat's turn and for "you're up!" (GAME-10a: a 4th grade
  // passage and its answers need the whole stage)
  const view = phase === 'ask' ? 'ask' : 'river';
  const endRace = (
    <ChunkyButton variant="quiet" data-shot="race-end" onClick={() => finishRace(true)}>
      End race
    </ChunkyButton>
  );
  const whose = (
    <span className={styles.who} data-tint={current.boat.tint} data-shot="race-whose">
      <span aria-hidden="true">{current.boat.animal}</span> {current.name}’s turn
    </span>
  );

  // once it's answered: the move it earns and its button (Luna says what it
  // earned), then what the boat is doing as it moves; or the next turn
  const result =
    ask.ended === 'right' && gain && moving ? (
      <span className={styles.result} data-shot="race-moving">
        {legLine ? (
          <span className={styles.leg} data-shot="race-leg">
            {legLine}
          </span>
        ) : (
          <span className={styles.said}>
            {current.name}’s boat moves {gain.shown === 1 ? '1 space' : `${gain.shown} spaces`}!
          </span>
        )}
      </span>
    ) : ask.ended === 'right' && gain ? (
      <span className={styles.result} data-shot="race-right">
        {gain.streak && (
          <span className={styles.extra} data-shot="race-streak" aria-label="Hot streak: 2 more">
            🔥 +2
          </span>
        )}
        {gain.double && (
          <span className={styles.extra} aria-label="Double Move: it counts twice">
            ×2
          </span>
        )}
        <ChunkyButton variant="action" size={64} iconAfter="arrow-right" data-shot="race-move" onClick={moveMine}>
          {gain.shown === 1 ? 'Move my boat 1!' : `Move my boat ${gain.shown}!`}
        </ChunkyButton>
      </span>
    ) : ask.ended === 'shown' ? (
      <span className={styles.result} data-shot="race-shown">
        <ChunkyButton variant="action" size={64} iconAfter="arrow-right" data-shot="race-next" onClick={nextTurn}>
          Next player
        </ChunkyButton>
      </span>
    ) : null;

  // how the answer went, in words, in green or red (GAME-14; screens.md, rule 10)
  const went =
    ask.ended === 'right' && gain
      ? { tone: 'right' as const, said: gain.clean ? VERDICT.right : VERDICT.gotIt }
      : ask.ended === 'shown'
        ? { tone: 'missed' as const, said: VERDICT.shown }
        : ask.misses > 0
          ? { tone: 'missed' as const, said: VERDICT.miss }
          : null;
  const verdict = went && (
    <Verdict key={went.said} tone={went.tone} data-shot="race-verdict">
      {went.said}
    </Verdict>
  );
  // never over a map: at the foot of the card, over the answers it's done
  // with; on the river, just under Luna's line (a portrait iPad's, in the
  // room above the river)
  const popUp = popped?.on === view && (
    <PopUp key={popped.key} tone={popped.tone} at={view === 'ask' ? 'bottom' : 'top'} data-shot="race-popped">
      {popped.said}
    </PopUp>
  );

  if (view === 'ask') {
    return (
      <GameSurface className={styles.race} data-view="ask">
        <QuestionCard
          question={question}
          ask={ask}
          race={<River mini river={river} racers={racers} shownAt={shownAt} turn={turn} winner={winner} opened={opened} />}
          lead={whose}
          verdict={verdict}
          popUp={popUp}
          result={result}
          locked={locked}
          onChoose={choose}
          onPick={pick}
          onCheck={check}
          onSentence={tapSentence}
          onHint={hint}
          onRead={read}
        />
      </GameSurface>
    );
  }

  return (
    <GameSurface className={styles.race} data-view="river">
      <River river={river} racers={racers} shownAt={shownAt} turn={turn} winner={winner} opened={opened} />

      <div className={styles.below}>
        {/* what this turn is doing: you're up, Luna's boat, a move, the winner */}
        <div className={styles.turn} data-shot="race-turn">
          {/* a child's boat, big; Luna's rides on the river, with her in it (one Luna per screen) */}
          {(winner === null ? current : racers[winner]).player !== undefined && (
            <Boat
              boat={(winner === null ? current : racers[winner]).boat}
              size="large"
              className={styles.big}
              key={winner === null ? turn : `won-${winner}`}
            />
          )}
          <div className={styles.turnWords}>
            {phase === 'ready' && current.player !== undefined && (
              <>
                <span className={styles.turnLine} data-shot="race-ready">
                  {YOU_RE_UP[current.player].text}
                </span>
                <ChunkyButton
                  variant="action"
                  size={64}
                  data-shot="race-ready-go"
                  onClick={() => {
                    soundManager.playPop();
                    openAsk();
                  }}
                >
                  I’m ready!
                </ChunkyButton>
              </>
            )}
            {phase === 'luna' && (
              // out of sight while a box's prize shows: on the bottom row it hangs over this line (BUG-43)
              <span className={styles.turnLine} data-state={opened ? 'waiting' : undefined} data-shot="race-luna">
                {lunaRoll === null ? 'Luna’s turn…' : lunaRoll === 1 ? 'Luna’s boat moves 1 space.' : `Luna’s boat moves ${lunaRoll} spaces.`}
              </span>
            )}
            {phase === 'over' && winner !== null && (
              <span className={styles.turnLine} data-shot="race-winner">
                {racers[winner].player === undefined ? 'Luna wins this time!' : `${racers[winner].name} wins the race!`}
              </span>
            )}
            {/* the pop-up says it on the river, in the line's place: at 1024×768 there's no room for both */}
            {legLine && !popUp && !opened && (
              <span className={styles.leg} data-shot="race-leg">
                {legLine}
              </span>
            )}
            {/* what Luna's boat's move won or lost pops up just under her line (GAME-14) */}
            {popUp && <div className={styles.popSlot}>{popUp}</div>}
          </div>
        </div>

        <div className={styles.side}>
          <BoatChips racers={racers} shownAt={shownAt} turn={turn} winner={winner} />
          {phase !== 'over' && endRace}
        </div>
      </div>
    </GameSurface>
  );
};

export const boatRace: GameDef<Round> = {
  id: BOAT_RACE_ID,
  title: 'Boat Race',
  emoji: '⛵',
  tagline: 'Find the main idea to sail your boat to the flag.',
  objective:
    'Reads a short nonfiction paragraph and finds its main idea, its best title, the details that support it and the sentence that doesn’t belong (RI.3.2, RI.4.2).',
  tag: 'Main idea',
  area: 'Reading',
  // one simple sentence for each of its grades, on its Play Shelf tile (GAME-16)
  description: {
    grade34: 'Students read nonfiction paragraphs of 40 to 80 words and find the main idea, the best title, supporting details or the off-topic sentence.'
  },
  grades: ['grade34'],
  skill: 'reading',
  mission: 'Read each passage and answer to move your boat. The first boat to the flag wins!',
  // a race is one round, however many questions it takes; its length takes
  // the place of 20 a play (Alex, 2026-12-08)
  roundsPerPlay: 1,
  // about ten minutes for a medium race, for "about N min"
  roundSeconds: 600,
  shape: 'boat',
  // no countdown: 3rd & 4th has none (GAME-11), and hers has no timer
  sticker: 'boat',
  Start: RaceStart,
  powerUps: RACE_KEY,
  howTo: RACE_HOW_TO,
  Summary: RaceSummary,
  Review: RaceReview,
  again: { same: 'Race again', change: 'Change players or questions' },
  // alone, a child races Luna's boat with her in it, so her perch shows only her words
  ownLuna: round => round.setup.players === 1,
  noBar: true,
  makeRounds: ({ setup }) => makeRace(setup),
  Play: BoatRacePlay
};
