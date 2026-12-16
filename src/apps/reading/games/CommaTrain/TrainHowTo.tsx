import React from 'react';
import { Choice, ChunkyButton, type HowToStep } from '@/components/kit';
import { cx, dataState } from '@/utils/cx';
import { useLoop } from '../shared/howTo';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { broken, parseList, rightCommas, twoWrong, whyOf, withCommas, type Gap } from './commaRules';
import { ticketsFor } from './rounds';
import { withTickets, type TrainSave } from './save';
import { CARS, FIRST_CAR, TICKETS_PER_CAR } from './cars';
import { FIX_ASK, HAPPENED, NEW_CAR, PICK_ASK, TAP_ASK } from './lines';
import { TicketSlots } from './ClassTrain';
import { Car, Engine } from './Train';
import { TRAIN_KEY } from './trainKey';
import trainStyles from './CommaTrain.module.scss';
import styles from './TrainHowTo.module.scss';

/**
 * How to play Comma Train, step by step (GAME-18d), between its start page
 * and the round, in GAME-18a's stepper: each step a line, large at the top
 * and said by Luna as it opens (a `{ text }` part, for the voice render), and
 * an animation from the round's own pieces: the question, the three ways
 * it's written, the page of words and spaces, Check, the green why, the
 * tickets and the class train. Each plays round and round, and holds still on
 * its point under Reduce Motion. The sentence is made up, never a round's
 * (howto-check holds it out of the game's), and its commas, its wrong ways,
 * its broken train, its tickets and its new car come from the game's own
 * rules (commaRules.ts, rounds.ts, save.ts), so a step can't disagree with
 * the round. The tickets' and the car's steps say the power-up key's lines
 * (GAME-17).
 */

/** A made-up list, as the game's sentences are written. */
export const DEMO_MARKED = 'Pip packed [a map], [a snack], and [a lamp].';
const LIST = parseList(DEMO_MARKED);
const RIGHT = rightCommas(LIST);
const EMOJI = '🎒';
/** A fixed roll, so the steps show the same wrong ways and broken train each time. */
const roll = () => 0.2;

/** The three ways it's written, as level 1 deals them: one right, two wrong in different ways. */
const OPTIONS = (() => {
  const [a, b] = twoWrong(LIST, 'needed', roll).map(w => withCommas(LIST.words, w.commas));
  return [a, LIST.said, b];
})();

/** Solved: the sentence as it's written, its commas in, and the green why with what was won. */
function Solved({ tries }: { tries: 1 | 2 }) {
  return (
    <>
      <div className={trainStyles.page} data-state="right">
        {LIST.words.map((word, i) => (
          <React.Fragment key={i}>
            <span className={trainStyles.word}>{word}</span>
            {RIGHT.includes(i) && <span className={trainStyles.comma}>,</span>}
            {i < LIST.words.length - 1 && ' '}
          </React.Fragment>
        ))}
      </div>
      <Why tries={tries} />
    </>
  );
}

/** The green box: what happened, then why the commas go where they do. */
function Why({ tries }: { tries: 1 | 2 }) {
  return (
    <p className={trainStyles.why} data-shot="howto-why">
      <strong className={trainStyles.happened}>{tries === 1 ? HAPPENED.first(ticketsFor(1)) : HAPPENED.second(ticketsFor(2))}</strong>
      {whyOf(LIST)}
    </p>
  );
}

/** Level 1: three ways, the right one tapped; only it stays, green. */
function PickStage() {
  // 0, 1: the three; 2: the right one tapped; 3, 4: right
  const frame = useLoop(5, 1000);
  const right = frame >= 3;
  return (
    <div className={styles.ask} inert data-shot="howto-pick" data-frame={frame}>
      <StagePrompt className={trainStyles.question}>{PICK_ASK.text}</StagePrompt>
      <div className={trainStyles.play}>
        <span className={trainStyles.picture} aria-hidden="true">
          {EMOJI}
        </span>
        <div className={trainStyles.options}>
          {OPTIONS.map(option => {
            const isRight = option === LIST.said;
            if (right && !isRight) return null;
            return (
              <Choice key={option} kind="phrase" className={trainStyles.option} state={isRight ? (right ? 'right' : frame === 2 ? 'picked' : 'idle') : 'idle'} data-shot="howto-option">
                {option}
              </Choice>
            );
          })}
        </div>
      </div>
      {right && <Why tries={1} />}
    </div>
  );
}

/** The page of words, a space to tap between each two, the commas put in so far. */
function Page({ commas }: { commas: Gap[] }) {
  return (
    <div className={cx(trainStyles.page, styles.stretch)}>
      {LIST.words.map((word, i) => (
        <span key={i} className={trainStyles.pair}>
          <span className={trainStyles.word}>{word}</span>
          {i < LIST.words.length - 1 && (
            <span className={trainStyles.gap} data-shot="howto-gap" data-state={dataState(commas.includes(i) && 'filled')}>
              <span className={trainStyles.spot}>{commas.includes(i) && <span className={trainStyles.comma}>,</span>}</span>
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

/**
 * Commas put in or taken away one at a time, from `start` to the right ones,
 * then Check, then solved: the frames of levels 2 to 4's page.
 */
function workFrames(start: Gap[]): Gap[][] {
  const frames: Gap[][] = [start];
  let now = [...start];
  for (const g of start.filter(g => !RIGHT.includes(g))) frames.push((now = now.filter(c => c !== g)));
  for (const g of RIGHT.filter(g => !start.includes(g))) frames.push((now = [...now, g].sort((a, b) => a - b)));
  return frames;
}

/** Levels 2 to 4: the page, its commas changed a tap at a time, Check, then solved. */
function WorkStage({ id, ask, start }: { id: string; ask: string; start: Gap[] }) {
  const steps = workFrames(start);
  // the page's changes; Check; solved, held
  const frame = useLoop(steps.length + 3, 900);
  const solved = frame > steps.length;
  const commas = steps[Math.min(frame, steps.length - 1)];
  return (
    <div className={styles.ask} inert data-shot={`howto-${id}`} data-frame={frame} data-commas={solved ? RIGHT.join(',') : commas.join(',')} data-solved={solved || undefined}>
      <StagePrompt className={trainStyles.question}>{ask}</StagePrompt>
      <div className={cx(trainStyles.play, styles.wide)}>
        <span className={trainStyles.picture} aria-hidden="true">
          {EMOJI}
        </span>
        <div className={cx(trainStyles.work, styles.grow)}>
          {solved ? (
            <Solved tries={1} />
          ) : (
            <>
              <Page commas={commas} />
              <span className={trainStyles.workButtons}>
                <ChunkyButton variant="action" size={64} icon="check" data-shot="howto-check">
                  Check
                </ChunkyButton>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** A class train's save, as a round starts it. */
const saveWith = (tickets: number, cars: string[] = []): TrainSave => ({ level: 1, lastComma: 'needed', tickets, cars });

/** The tickets a sentence wins: the first try's, then the second's, filling the bar (rounds.ts's ticketsFor). */
function TicketsStage() {
  // 0: before; 1, 2: right the first time; 3, 4: right on the second try
  const frame = useLoop(5, 1100);
  const start = 3;
  const tickets = frame === 0 ? start : frame <= 2 ? start + ticketsFor(1) : start + ticketsFor(1) + ticketsFor(2);
  return (
    <div className={styles.tickets} inert data-shot="howto-tickets" data-frame={frame} data-tickets={tickets}>
      <TicketSlots tickets={tickets} />
      <span className={styles.count}>
        {tickets} of {TICKETS_PER_CAR} tickets
      </span>
      {frame > 0 && (
        <p className={cx(trainStyles.why, styles.won)}>
          <strong className={trainStyles.happened} data-shot="howto-won">
            {frame <= 2 ? HAPPENED.first(ticketsFor(1)) : HAPPENED.second(ticketsFor(2))}
          </strong>
        </p>
      )}
    </div>
  );
}

/** The tenth ticket: the bar empties, and a new car joins the class train (save.ts's withTickets). */
const BEFORE = saveWith(TICKETS_PER_CAR - 1);
const AFTER = withTickets(BEFORE, 1, new Date(2026, 0, 15), roll);

function CarStage() {
  // 0: one ticket to go; 1: the tenth; 2–4: the new car on, the bar empty
  const frame = useLoop(5, 1100);
  const joined = frame >= 2;
  const save = joined ? AFTER : frame === 1 ? { ...BEFORE, tickets: TICKETS_PER_CAR } : BEFORE;
  const cars = [FIRST_CAR, ...save.cars].map(id => CARS.find(c => c.id === id)).filter(c => c !== undefined);
  return (
    <div className={styles.tickets} inert data-shot="howto-car" data-frame={frame} data-tickets={save.tickets} data-cars={cars.length}>
      <TicketSlots tickets={save.tickets} />
      <span className={styles.train}>
        <Engine className={styles.engine} />
        {cars.map(car => (
          <Car key={car.id} tint={car.tint} data-size="full" data-shot="howto-train-car" className={cx(joined && car.id === AFTER.newCars[0] && styles.joined)}>
            <span className={styles.emoji}>{car.emoji}</span>
          </Car>
        ))}
      </span>
      {joined && (
        <p className={cx(trainStyles.why, styles.won)}>
          <strong className={trainStyles.happened} data-shot="howto-won">
            {NEW_CAR}
          </strong>
        </p>
      )}
    </div>
  );
}

const keyLine = (id: string) => TRAIN_KEY.find(k => k.id === id)?.line ?? '';
const step = (id: string, said: { text: string } | string, stage: React.ReactNode): HowToStep => ({ id, line: typeof said === 'string' ? said : said.text, stage });

/** Level 4's broken train for the made-up list, as the round breaks one. */
const BROKEN = broken(LIST, 'needed', roll);

export const TRAIN_HOW_TO: readonly HowToStep[] = [
  step('pick', { text: 'Commas hook the things in a list together. Some rounds show three ways to write it: tap the right one.' }, <PickStage />),
  step('tap', { text: 'Other rounds ask you to tap the spaces where the commas go, then tap Check.' }, <WorkStage id="tap" ask={TAP_ASK.text} start={[]} />),
  step('fix', { text: 'Some trains are broken. Take away a wrong comma, add a missing one, then tap Check.' }, <WorkStage id="fix" ask={FIX_ASK.text} start={BROKEN} />),
  step('tickets', keyLine('ticket'), <TicketsStage />),
  step('car', keyLine('car'), <CarStage />)
];
