import React, { useEffect, useRef, useState } from 'react';
import type { GameApi, GameDef } from '../../engine/types';
import { pronunciation } from '@/utils/pronunciation';
import { soundManager } from '@/utils/audio';
import { afterMotion } from '@/utils/motion';
import { cx, dataState } from '@/utils/cx';
import { Choice, ChunkyButton, PopUp } from '@/components/kit';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { commasOf, mistakeOf, rightCommas, whyOf, type Gap, type Mistake } from './commaRules';
import {
  COMMA_TRAIN_ID,
  SENTENCES_PER_ROUND,
  dealRound,
  howItWent,
  levelOf,
  starsOf,
  ticketsFor,
  wentOf,
  type Round,
  type RoundResult,
  type Went
} from './rounds';
import { addTickets, trainSave, withTickets, type TrainSave } from './save';
import {
  CHEERS,
  COLOURED,
  END_GOOD,
  END_PRACTICE,
  END_TOP,
  FIX_ASK,
  HAPPENED,
  LAST_TRY,
  PICK_ASK,
  SHOWN,
  SOME_NEED_NONE,
  TAP_ASK,
  TRY_ANOTHER,
  whatsWrong,
  wonSaid
} from './lines';
import { Ticket, WordTrain } from './Train';
import { EVERY_CAR_ON_SHORT, TicketSlots, everyCarOn } from './ClassTrain';
import { TICKETS_PER_CAR } from './cars';
import { TrainStart } from './TrainStart';
import { RoundReview, RoundSummary } from './TrainEnd';
import styles from './CommaTrain.module.scss';

/**
 * Comma Train (GAME-13a), as hers: every list is a train, each thing in it a
 * car, and the commas the hooks between them. A round is 10 sentences, one
 * shell round. Level 1 picks the sentence written right, of three; levels 2
 * and 3 tap the gaps to put the commas in, then Check; level 4 (GAME-13b)
 * fixes a train that starts broken. A miss says what's wrong; at levels 2 to
 * 4 the first colours each thing in the list, the second says it's the last
 * try, and the third puts the right commas in. After every answer, why its
 * commas go where they do, and its train rolls in. Right the first time wins
 * 2 tickets, the second 1, and a pop-up says so (GAME-13f). The round ends
 * on its own end screen (TrainEnd.tsx), and its tickets go to the class train
 * (cars.ts).
 */

/** How the sentence in hand stands. */
interface Step {
  /** wrong answers so far */
  misses: number;
  /** the commas placed (levels 2 to 4) */
  commas: Gap[];
  /** level 1: the sentence wobbling, and those a miss greyed out */
  wrong: number | null;
  crossed: number[];
  /** levels 2 to 4: the page wobbling, each thing coloured (from the first miss), and the commas a check found wrong */
  shake: boolean;
  coloured: boolean;
  wrongGaps: Gap[];
  /** what was wrong with the last answer, written under it */
  mistake: Mistake | null;
  ended: 'right' | 'shown' | null;
}

const freshStep = (start: Gap[]): Step => ({
  misses: 0,
  commas: [...start],
  wrong: null,
  crossed: [],
  shake: false,
  coloured: false,
  wrongGaps: [],
  mistake: null,
  ended: null
});

/** The first sentence's question waits this long, so it doesn't cut off the shell's start (BUG-28). */
const FIRST_ASK_MS = 500;
/** How long the end's line gets before the end screen. */
const FINISH_MS = 3200;

export const CommaTrainPlay: React.FC<{ round: Round; api: GameApi }> = ({ round, api }) => {
  const { sentences, lastComma } = round;
  const level = levelOf(round.level);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<Step>(() => freshStep(sentences[0].start));
  const [went, setWent] = useState<Went[]>([]);
  const [tickets, setTickets] = useState(0);
  // the save as the round began: the tickets bar over the counts adds this round's to it (GAME-13f)
  const [from] = useState<TrainSave>(trainSave);
  // the pop-up for what the sentence in hand won, keyed by it (GAME-13f)
  const [popped, setPopped] = useState<{ key: number; said: string } | null>(null);
  const [over, setOver] = useState(false);
  const done = useRef<RoundResult['done']>([]);
  // the cheers in turn, from the one the round picked
  const cheer = useRef(round.firstCheer);
  // the kinds of sentence whose rule Luna has said this round: a line that
  // teaches comes the first time, and again after a miss (the GAME epic)
  const explained = useRef(new Set<'list' | 'two'>());

  const s = sentences[index];
  const { list } = s;
  const busy = api.locked || step.ended !== null || over;
  const ask = level.mode === 'pick' ? PICK_ASK : level.mode === 'fix' ? FIX_ASK : TAP_ASK;

  // the question is said as a round opens, once the shell's start has had its say
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!api.answered()) pronunciation.speakText(ask.text);
    }, FIRST_ASK_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The sentence is over: its dot, its tickets, and kept for the end screen. */
  const count = (tries: number, shown: boolean) => {
    const w = wentOf(tries, shown);
    setWent(ws => [...ws, w]);
    setTickets(t => t + (shown ? 0 : ticketsFor(tries)));
    done.current = [...done.current, { went: w, said: list.said }];
  };

  const right = () => {
    const tries = step.misses + 1;
    count(tries, false);
    // what it won pops up at the top, with a new car if the tickets just filled
    const won = ticketsFor(tries);
    if (won > 0) {
      const car = withTickets(from, tickets + won).cars.length > withTickets(from, tickets).cars.length;
      setPopped({ key: index, said: wonSaid(won, car) });
    }
    setStep(st => ({ ...st, wrong: null, shake: false, ended: 'right', mistake: null }));
    soundManager.playTrainWhistle();
    // a cheer, then why its commas go where they do, said the first time
    // this round and after a miss; the why box shows it every time (hers)
    const line = CHEERS[cheer.current++ % CHEERS.length];
    const kind = list.items.length === 2 ? 'two' : 'list';
    const teach = tries > 1 || !explained.current.has(kind);
    explained.current.add(kind);
    api.tick({ say: [line], lunaLine: teach ? s.why[0].text : undefined });
  };

  /** A miss: what's wrong is said first, then Luna's line for how many it's been. */
  const miss = (mistake: Mistake, commas: Gap[], wrongOption: number | null) => {
    const misses = step.misses + 1;
    const said = whatsWrong(mistake, list.joiner);
    if (level.mode === 'pick') {
      setStep(st => ({ ...st, misses, mistake, wrong: wrongOption }));
      afterMotion('emphasis', () => setStep(st => ({ ...st, wrong: null, crossed: wrongOption === null ? st.crossed : [...st.crossed, wrongOption] })));
      api.answer({ correct: false, say: [said], lunaLine: TRY_ANOTHER.text });
      return;
    }
    const allowed = new Set(rightCommas(list));
    const wrongGaps = commas.filter(g => !allowed.has(g));
    if (misses >= 3) {
      // the third: the right commas go in (hers), and the sentence is over
      count(misses + 1, true);
      setStep(st => ({ ...st, misses, mistake, shake: false, wrongGaps: [], coloured: true, commas: rightCommas(list), ended: 'shown' }));
      api.answer({ correct: false, say: [said], lunaLine: SHOWN.text });
      return;
    }
    setStep(st => ({ ...st, misses, mistake, shake: true, coloured: true, wrongGaps }));
    afterMotion('emphasis', () => setStep(st => ({ ...st, shake: false })));
    api.answer({ correct: false, say: [said], lunaLine: (misses === 1 ? COLOURED : LAST_TRY).text });
  };

  const choose = (i: number) => {
    if (busy || step.crossed.includes(i)) return;
    const { commas } = commasOf(s.options[i]);
    const mistake = mistakeOf(list, commas, lastComma);
    if (!mistake) right();
    else miss(mistake, commas, i);
  };

  const toggle = (gap: Gap) => {
    if (busy) return;
    soundManager.playLetterSnap();
    setStep(st => ({
      ...st,
      commas: st.commas.includes(gap) ? st.commas.filter(g => g !== gap) : [...st.commas, gap],
      // a comma moved is no longer marked wrong
      wrongGaps: st.wrongGaps.filter(g => g !== gap)
    }));
  };

  const check = () => {
    if (busy) return;
    const mistake = mistakeOf(list, step.commas, lastComma);
    if (!mistake) right();
    else miss(mistake, step.commas, null);
  };

  /** The round is over: after its 8th sentence, or at End round. */
  const finish = () => {
    if (over) return;
    setOver(true);
    pronunciation.stop();
    const sum = done.current.reduce((n, d) => n + ticketsFor(d.went === 'first' ? 1 : d.went === 'second' ? 2 : 3), 0);
    // the round's tickets go to the class train (GAME-13c): every 10 add a car
    const newCars = addTickets(sum);
    const result: RoundResult = { level: level.level, done: done.current, tickets: sum, newCars };
    const firstTry = done.current.filter(d => d.went === 'first').length;
    const asked = done.current.length;
    // its own stars, from right answers only, which time leaves alone
    api.report(result, { firstTry, asked: Math.max(1, asked), stars: starsOf(firstTry, asked) });
    const line = { top: END_TOP, good: END_GOOD, practice: END_PRACTICE }[howItWent(firstTry, asked)];
    api.answer({ correct: true, lunaLine: line.text, delay: FINISH_MS });
  };

  const next = () => {
    if (index + 1 >= sentences.length) {
      finish();
      return;
    }
    pronunciation.stop();
    setIndex(i => i + 1);
    setStep(freshStep(sentences[index + 1].start));
    // a new sentence, a new question: Luna asks it, and her bubble no longer
    // holds the last sentence's why (as Boat Race asks each turn)
    api.say(ask.text);
  };

  // the tickets bar's count: the round's start plus its tickets so far, emptied at 10 as the save will be (GAME-13f)
  const shown = withTickets(from, tickets);
  const ended = step.ended !== null;
  const answer = rightCommas(list);
  // what the train carries once it's over: the commas as written, the last one as the child placed it where either is right
  const trainCommas = level.mode === 'pick' || step.ended === 'shown' ? answer : step.commas;
  const itemOf = (word: number) => list.items.findIndex(item => word >= item.first && word <= item.last);
  // what happened, said at the top of the answer box, in green for right and red for missed (GAME-13f)
  const happened =
    step.ended === 'shown'
      ? { said: HAPPENED.shown, state: 'missed' }
      : went[index] === 'first'
        ? { said: HAPPENED.first(ticketsFor(1)), state: 'right' }
        : went[index] === 'second'
          ? { said: HAPPENED.second(ticketsFor(2)), state: 'right' }
          : { said: HAPPENED.third, state: 'missed' };

  return (
    // data-busy: taps are ignored while Luna answers (the checks wait for it to go)
    <GameSurface className={styles.surface} data-shot="train-play" data-busy={busy || undefined}>
      {/* what was just won, at the top, for a moment (GAME-13f; screens.md, rule 10) */}
      {popped && (
        <PopUp key={popped.key} art={<Ticket state="won" />} data-shot="train-won">
          {popped.said}
        </PopUp>
      )}
      {/* both progresses, apart, as hers (GAME-13f): a grid of two rows, the
          tickets over the sentences' dots, each dot under a ticket, and the
          words for each lined up beside them (above them when the box is
          narrow); the buttons beside it while they fit, else under it */}
      <div className={styles.top}>
        <div className={styles.progress} data-shot="train-progress">
          {/* the tickets, filling as each is won, from the save the round
              began with (as hers: it empties at 10, as the save will, and
              counts none twice once the round's end has kept them) */}
          <span className={styles.row} data-shot="tickets-bar">
            <TicketSlots tickets={shown.tickets} size="fit" className={styles.tickets} />
            <span className={cx(styles.words, styles.ticketsWords)}>
              {everyCarOn(shown) ? EVERY_CAR_ON_SHORT : `${shown.tickets} of ${TICKETS_PER_CAR} tickets`}
              <span className={styles.thisRound}>
                {' · this round: '}
                <span data-shot="train-round-tickets">{tickets}</span>
              </span>
            </span>
          </span>
          {/* a dot for each sentence, as hers: the one now ringed, then green, honey or the try-again colour as each went.
              Never a ticket (Alex: a ticket on a miss was confusing) */}
          <span className={styles.row} data-shot="train-counts">
            <span className={styles.dots} role="img" aria-label={`${went.filter(w => w === 'first').length} right the first time`} data-shot="train-dots">
              {sentences.map((_, i) => (
                <span key={i} className={styles.dotCell}>
                  <span className={styles.dot} data-state={went[i] ?? (i === index ? 'now' : 'empty')} data-shot="train-dot" />
                </span>
              ))}
            </span>
            <span className={cx(styles.words, styles.dotsWords)}>
              Sentence {Math.min(index + 1, SENTENCES_PER_ROUND)} of {sentences.length}
            </span>
          </span>
        </div>
        <span className={styles.buttons}>
          <ChunkyButton
            variant="prompt"
            icon="speaker"
            data-shot="read-to-me"
            onClick={() => pronunciation.speakSequence(s.readAloud)}
            title="Hear the sentence"
          >
            Read it to me
          </ChunkyButton>
          <ChunkyButton variant="quiet" data-shot="train-end" onClick={finish} disabled={over || api.locked}>
            End round
          </ChunkyButton>
        </span>
      </div>

      <StagePrompt className={styles.question} data-shot="train-question" data-mode={level.mode}>
        {ask.text}
        {level.level === 3 && <span className={styles.aside}> {SOME_NEED_NONE}</span>}
      </StagePrompt>

      <div className={styles.play}>
        <span className={styles.picture} aria-hidden="true">
          {s.sentence.emoji}
        </span>

        {level.mode === 'pick' ? (
          <div className={styles.options} data-shot="train-options">
            {s.options.map((option, i) => {
              const isTheRight = !mistakeOf(list, commasOf(option).commas, lastComma);
              // once it's over, only the right one stays
              if (ended && !isTheRight) return null;
              return (
                <Choice
                  key={option}
                  kind="phrase"
                  className={styles.option}
                  data-shot="train-option"
                  state={step.wrong === i ? 'wrong' : ended ? 'right' : step.crossed.includes(i) ? 'faded' : 'idle'}
                  disabled={step.crossed.includes(i)}
                  aria-label={option}
                  onClick={() => choose(i)}
                >
                  {option}
                </Choice>
              );
            })}
          </div>
        ) : (
          <div className={styles.work}>
            <div
              className={styles.page}
              data-shot="train-page"
              data-state={dataState(step.shake && 'wrong', step.ended === 'right' && 'right', step.ended === 'shown' && 'shown')}
            >
              {/* solved, it reads as the sentence it is: its words and commas, no
                  spaces left to tap (Alex, 2026-12-11) */}
              {ended
                ? list.words.map((word, i) => {
                    const k = itemOf(i);
                    return (
                      <React.Fragment key={i}>
                        <span className={styles.word} data-tint={step.coloured && k >= 0 ? k + 1 : undefined} data-shot="train-word">
                          {word}
                        </span>
                        {trainCommas.includes(i) && (
                          <span className={styles.comma} data-shot="train-comma" data-after={i}>
                            ,
                          </span>
                        )}
                        {i < list.words.length - 1 && ' '}
                      </React.Fragment>
                    );
                  })
                : list.words.map((word, i) => {
                const k = itemOf(i);
                // a word and the space after it never part, so a comma can't
                // start a line alone (Alex, 2026-12-11)
                return (
                  <span key={i} className={styles.pair}>
                    <span className={styles.word} data-tint={step.coloured && k >= 0 ? k + 1 : undefined} data-shot="train-word">
                      {word}
                    </span>
                    {i < list.words.length - 1 && (
                      <button
                        type="button"
                        className={styles.gap}
                        data-shot="train-gap"
                        data-state={dataState(step.commas.includes(i) && 'filled', step.wrongGaps.includes(i) && 'wrong')}
                        aria-pressed={step.commas.includes(i)}
                        aria-label={`After ${word}`}
                        onClick={() => toggle(i)}
                      >
                        <span className={styles.spot}>{step.commas.includes(i) && <span className={styles.comma}>,</span>}</span>
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
            {!ended && (
              <span className={styles.workButtons}>
                <ChunkyButton variant="action" size={64} icon="check" data-shot="train-check" onClick={check} disabled={busy}>
                  Check
                </ChunkyButton>
                <ChunkyButton
                  variant="quiet"
                  icon="replay"
                  data-shot="train-start-over"
                  onClick={() => setStep(st => ({ ...st, commas: [...s.start], wrongGaps: [] }))}
                  disabled={busy}
                >
                  Start over
                </ChunkyButton>
              </span>
            )}
          </div>
        )}
      </div>

      {/* what was wrong, under the answer, while it's still to answer */}
      {step.mistake && !ended && (
        <p className={styles.wrongLine} data-shot="train-wrong">
          {whatsWrong(step.mistake, list.joiner).text}
        </p>
      )}

      {/* once it's answered: why, its train rolling in, and the way on */}
      {ended && (
        <div className={styles.after} data-shot="train-after">
          <p className={styles.why} data-shot="train-why" data-state={happened.state}>
            <strong className={styles.happened} data-shot="train-happened">
              {happened.said}
            </strong>
            {whyOf(list)}
          </p>
          <div className={styles.rolling}>
            <WordTrain key={index} list={list} commas={trainCommas} />
            <ChunkyButton
              variant="action"
              size={64}
              iconAfter="arrow-right"
              className={styles.next}
              data-shot="train-next"
              onClick={next}
              disabled={over || api.locked}
            >
              {index + 1 >= sentences.length ? 'See my results' : 'Next sentence'}
            </ChunkyButton>
          </div>
        </div>
      )}
    </GameSurface>
  );
};

/** The level and switch a round starts with: its start screen's (which keeps them), else those kept on the device. */
const setupOf = (setup: unknown) => {
  const saved = trainSave();
  const r = (setup ?? {}) as { level?: unknown; lastComma?: unknown };
  const level = typeof r.level === 'number' ? r.level : saved.level;
  const lastComma = r.lastComma === 'either' || r.lastComma === 'needed' ? r.lastComma : saved.lastComma;
  return { level, lastComma };
};

export const commaTrain: GameDef<Round> = {
  id: COMMA_TRAIN_ID,
  title: 'Comma Train',
  emoji: '🚂',
  tagline: 'Hook the cars of every list together with commas.',
  objective:
    'Puts commas between the things in a list of three or more, and none between two: picks the sentence written right, adds the commas, and fixes them (L.3.2, L.4.2). The comma before "and" is needed or left to the child, by a switch on the start screen.',
  tag: 'Commas in a series',
  area: 'Grammar',
  description:
    'Each sentence has a list in it, and students decide where the commas go. They start by picking the correctly written sentence of two, then tap the commas in, then fix sentences with commas missing or in the wrong place. Lists of only two things get no comma. Right answers win tickets, and every 10 tickets add a car to the class train.',
  focus: {
    grade34: 'Focuses on commas in a series: lists of three or more get commas, and lists of two get none.'
  },
  // the teacher's pick for 3rd and 4th (GAME-13a)
  grades: ['grade34'],
  skill: 'reading',
  mission: 'Every list is a train. Hook its cars together with commas, and win tickets for your class train!',
  // a round of 10 sentences is one round of the shell's, as Word Quest's trip
  roundsPerPlay: 1,
  roundSeconds: 240,
  shape: 'train',
  sticker: 'quill',
  noBar: true,
  Start: TrainStart,
  Summary: RoundSummary,
  Review: RoundReview,
  again: { same: 'Play again', change: 'Pick a different level' },
  makeRounds: ({ setup }) => {
    const { level, lastComma } = setupOf(setup);
    return [dealRound(level, lastComma)];
  },
  Play: CommaTrainPlay
};
