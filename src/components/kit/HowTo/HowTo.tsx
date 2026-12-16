/**
 * HowTo: how to play, step by step (GAME-18a), between a game's start page
 * and its first round, as an iPhone's first-run screens: a bar of one
 * section per step at the top (a tap on one goes to that step), "Skip to
 * game" beside it, the step's line in large type (a sentence or two, which
 * Luna says), a large stage for its animation, Back bottom left (not on the
 * first step) and Next bottom right ("Let's play!" on the last). The stage
 * is the step's own: it starts again each time the step opens, and the game
 * holds it still under Reduce Motion.
 *
 * Props:  steps: { id, line, stage }[] · onStep(i): a step opened, the first
 *         as it mounts (the game has Luna say its line) · onDone(): "Let's
 *         play!" or "Skip to game" · at?: the step to open on (the Kit page)
 * States: the bar's sections: done and current (the action fill; current
 *         also aria-current), to come (the well) · focus (the ring)
 * Tokens: --section-fill, --section-height
 * Reads:  --action, --well, --ink, --radius-chip, --target-chrome,
 *         --text-display-m, --space-*
 * Board:  none (GAME-18a); Alex OKs it on the Kit page and in Boat Race
 */

import { useEffect, useState, type ReactNode } from 'react';
import { dataState } from '@/utils/cx';
import { ChunkyButton } from '../ChunkyButton/ChunkyButton';
import styles from './HowTo.module.scss';

export interface HowToStep {
  id: string;
  /** a sentence or two, large at the top, which Luna says as the step opens */
  line: string;
  /** what plays in the middle: the game's own pieces, showing the step */
  stage: ReactNode;
}

interface HowToProps {
  steps: readonly HowToStep[];
  onStep: (index: number) => void;
  onDone: () => void;
  at?: number;
}

export function HowTo({ steps, onStep, onDone, at = 0 }: HowToProps) {
  const [step, setStep] = useState(at);
  const last = step === steps.length - 1;

  // each step's line, as it opens (and the first, as the steps open)
  useEffect(() => {
    onStep(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <div className={styles.howTo} data-shot="howto" data-step={step}>
      <div className={styles.top}>
        <ol className={styles.bar} aria-label="How to play" data-shot="howto-bar">
          {steps.map((s, i) => (
            <li key={s.id} className={styles.item}>
              <button
                type="button"
                className={styles.section}
                aria-label={`Step ${i + 1} of ${steps.length}`}
                aria-current={i === step ? 'step' : undefined}
                data-state={dataState(i < step && 'done', i === step && 'current')}
                data-shot="howto-section"
                onClick={() => setStep(i)}
              />
            </li>
          ))}
        </ol>
        <ChunkyButton variant="quiet" iconAfter="arrow-right" className={styles.skip} data-shot="howto-skip" onClick={onDone}>
          Skip to game
        </ChunkyButton>
      </div>

      <p className={styles.line} data-shot="howto-line">
        {steps[step].line}
      </p>

      <div className={styles.stage} key={steps[step].id} data-shot="howto-stage" data-howto={steps[step].id}>
        {steps[step].stage}
      </div>

      <div className={styles.bottom}>
        {step > 0 && (
          <ChunkyButton icon="arrow-left" data-shot="howto-back" onClick={() => setStep(step - 1)}>
            Back
          </ChunkyButton>
        )}
        <ChunkyButton
          variant="action"
          iconAfter={last ? 'play' : 'arrow-right'}
          className={styles.next}
          data-shot="howto-next"
          onClick={() => (last ? onDone() : setStep(step + 1))}
        >
          {last ? 'Let’s play!' : 'Next'}
        </ChunkyButton>
      </div>
    </div>
  );
}
