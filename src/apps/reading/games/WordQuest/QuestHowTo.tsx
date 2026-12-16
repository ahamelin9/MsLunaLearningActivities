import React from 'react';
import { Choice, StarRow, Verdict, type HowToStep } from '@/components/kit';
import { MOST_QUESTIONS, STOPS, kindLines, type WordKind } from '@/data/grade34/kindsOfWords';
import { dataState } from '@/utils/cx';
import { useLoop } from '../shared/howTo';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { tripStars } from './quest';
import { QUEST_KEY } from './questKey';
import { WALKS_ON, YES } from './lines';
import { WorldMap } from './WorldMap';
import questStyles from './WordQuest.module.scss';
import styles from './QuestHowTo.module.scss';

/**
 * How to play Word Quest, step by step (GAME-18c), between its start page and
 * the trip, in GAME-18a's stepper: each step a line, large at the top and
 * said by Luna as it opens (a `{ text }` part, for the voice render), and an
 * animation from the game's own pieces: the question, the sentence on its
 * well, the answers, the world's picture with the child's own explorer. Each
 * plays round and round, and holds still on its point under Reduce Motion.
 * The sentences are made up, never a trip's (howto-check holds them out of
 * the game's), and nothing in them can be tapped: they only show. The map's
 * three steps say the power-up key's lines (GAME-17), and the stars' bands
 * come from the game's own tripStars, so none of them can disagree.
 */

/** A made-up sentence, a word to a piece, as the game's sentences are. */
interface DemoWord {
  word: string;
  after?: string;
  kind?: WordKind;
}

/** "What part of speech is “hopped”?" */
export const DEMO_WHICH: DemoWord[] = [
  { word: 'The' },
  { word: 'little' },
  { word: 'goat', kind: 'noun' },
  { word: 'hopped', kind: 'verb' },
  { word: 'over' },
  { word: 'a' },
  { word: 'log', after: '.', kind: 'noun' }
];
const WHICH_AT = 3;
const WHICH_CHOICES: WordKind[] = ['noun', 'verb'];

/** "Tap the noun in this sentence." */
export const DEMO_TAP: DemoWord[] = [{ word: 'The' }, { word: 'happy' }, { word: 'dog', kind: 'noun' }, { word: 'barked', after: '.', kind: 'verb' }];
const TAP_KIND: WordKind = 'noun';
const TAP_AT = DEMO_TAP.findIndex(w => w.kind === TAP_KIND);

const an = (kind: WordKind) => (/^[aeiou]/.test(kind) ? 'an' : 'a');

/** A question about a marked word, and the right kind tapped: it goes green, "Yes! …". */
function WhichStage() {
  // 0, 1: the question; 2: the right one tapped; 3, 4: right
  const frame = useLoop(5, 900);
  const right = frame >= 3;
  const word = DEMO_WHICH[WHICH_AT];
  const kind = word.kind as WordKind;
  return (
    <div className={styles.ask} inert data-shot="howto-which" data-frame={frame}>
      <StagePrompt className={questStyles.question}>
        What part of speech is{' '}
        <span className={questStyles.askWord} data-state={right ? 'right' : undefined}>
          {word.word}
        </span>
        ?
      </StagePrompt>
      <p className={questStyles.sentence}>
        {DEMO_WHICH.map((w, i) => (
          <React.Fragment key={i}>
            {i === WHICH_AT ? (
              <span className={questStyles.marked} data-state={right ? 'right' : undefined}>
                {w.word}
              </span>
            ) : (
              w.word
            )}
            {w.after}
            {i < DEMO_WHICH.length - 1 && ' '}
          </React.Fragment>
        ))}
      </p>
      <div className={questStyles.choices} style={{ '--across': WHICH_CHOICES.length } as React.CSSProperties}>
        {WHICH_CHOICES.map(k => (
          <Choice key={k} kind="phrase" state={k === kind ? (right ? 'right' : frame === 2 ? 'picked' : 'idle') : right ? 'faded' : 'idle'} data-shot="howto-choice">
            {k}
          </Choice>
        ))}
      </div>
      <div className={questStyles.after}>
        {right && (
          <Verdict tone="right" data-shot="howto-verdict">
            {`${YES.text} “${word.word}” is ${an(kind)} ${kind}. ${WALKS_ON}`}
          </Verdict>
        )}
      </div>
    </div>
  );
}

/** "Tap the noun in this sentence.", and the noun tapped: it goes green, the rest fade. */
function TapStage() {
  // 0, 1: the question; 2–4: the noun, right
  const frame = useLoop(5, 900);
  const right = frame >= 2;
  return (
    <div className={styles.ask} inert data-shot="howto-tap" data-frame={frame}>
      <StagePrompt className={questStyles.question}>{kindLines(TAP_KIND).tapThe.text}</StagePrompt>
      <p className={questStyles.sentence} data-mode="tap">
        {DEMO_TAP.map((w, i) => (
          <span key={i} className={questStyles.slot}>
            <span className={questStyles.tile} data-shot="howto-word" data-state={dataState(right && (i === TAP_AT ? 'right' : 'faded'))}>
              {w.word}
            </span>
            {w.after && <span className={questStyles.mark}>{w.after}</span>}
          </span>
        ))}
      </p>
      <div className={questStyles.after}>
        {right && (
          <Verdict tone="right" data-shot="howto-verdict">
            {`${YES.text} “${DEMO_TAP[TAP_AT].word}” is ${an(TAP_KIND)} ${TAP_KIND}. ${WALKS_ON}`}
          </Verdict>
        )}
      </div>
    </div>
  );
}

/** The first world's picture, the explorer stepping from one stop to the next. */
function MapStage({ id, from, ms = 1000 }: { id: string; from: number; ms?: number }) {
  // 0: on its stop; 1: it steps on; 2, 3: there, held
  const frame = useLoop(4, ms);
  const at = frame === 0 ? from : from + 1;
  return (
    <div className={styles.map} inert data-shot={`howto-${id}`} data-frame={frame} data-at={at}>
      <WorldMap world={0} at={at} where="trip" hopping={frame === 1} reached={at >= STOPS} />
    </div>
  );
}

/** Every trip's length in questions, grouped by the stars it earns (the game's tripStars): 8 for 3, 9 or 10 for 2, 11 or 12 for 1. */
const BANDS = (() => {
  const bands: { stars: 1 | 2 | 3; questions: number[] }[] = [];
  for (let q = STOPS; q <= MOST_QUESTIONS; q++) {
    const stars = tripStars(true, q) as 1 | 2 | 3;
    const band = bands.find(b => b.stars === stars);
    if (band) band.questions.push(q);
    else bands.push({ stars, questions: [q] });
  }
  return bands;
})();

const questionsSaid = (qs: number[]) => (qs.length === 1 ? `${qs[0]} questions` : `${qs.slice(0, -1).join(', ')} or ${qs.at(-1)} questions`);

/** The stars, a row at a time: fewer questions to the landmark, more stars. */
function StarsStage() {
  // 0–2: each row lands in turn; 3, 4: all three, held
  const frame = useLoop(5, 1000);
  return (
    <ol className={styles.stars} inert data-shot="howto-stars" data-frame={frame}>
      {BANDS.map((b, i) => (
        <li key={b.stars} className={styles.band} data-state={dataState(i <= frame && 'shown')} data-shot="howto-band" data-stars={b.stars} data-questions={b.questions.join(',')}>
          <span className={styles.count}>{questionsSaid(b.questions)}</span>
          <StarRow earned={i <= frame ? b.stars : 0} size={48} animate={i === frame} />
        </li>
      ))}
    </ol>
  );
}

const keyLine = (id: string) => QUEST_KEY.find(k => k.id === id)?.line ?? '';
const step = (id: string, said: { text: string } | string, stage: React.ReactNode): HowToStep => ({ id, line: typeof said === 'string' ? said : said.text, stage });

export const QUEST_HOW_TO: readonly HowToStep[] = [
  step('which', { text: 'A question asks what part of speech a word is. Tap the right one.' }, <WhichStage />),
  step('tap', { text: 'Or it asks you to find a word, like the noun. Tap that word in the sentence.' }, <TapStage />),
  step('walk', keyLine('stop'), <MapStage id="walk" from={2} />),
  step('landmark', keyLine('landmark'), <MapStage id="landmark" from={STOPS - 1} />),
  step('stars', keyLine('stars'), <StarsStage />)
];
