/**
 * HowTo: how to play, step by step (GAME-18a), between a game's start page
 * and its first round, as an iPhone's first-run screens: a bar of one
 * section per step at the top (a tap on one goes to that step), "Skip to
 * game" beside it, the step's line in large type (a sentence or two, which
 * Luna says), a large stage for its animation, Back bottom left (not on the
 * first step) and Next bottom right ("Let's play!" on the last). The stage
 * is the step's own: it starts again each time the step opens, and the game
 * holds it still under Reduce Motion. An opening page can come before the
 * first step (GAME-20): a picture, one large line and "Show me how", with
 * "Skip to game" where it is on the steps.
 *
 * The browser's Back does what its Back does, a step at a time, down to the
 * first page (DES-45).
 *
 * Props:  steps: { id, line, stage }[] · opening?: { line, picture } · onSay
 *         (line): the opening or a step opened, the first as it mounts (the
 *         game has Luna say it) · onDone(): "Let's play!" or "Skip to game" ·
 *         at?: the step to open on, past the opening (the Kit page)
 * States: the bar's sections: done and current (the action fill; current
 *         also aria-current), to come (the well) · focus (the ring)
 * Tokens: --section-fill, --section-height
 * Reads:  --action, --well, --ink, --radius-chip, --target-chrome,
 *         --text-display-m, --text-display-l, --space-*
 * Board:  none (GAME-18a); Alex OKs it on the Kit page and in Boat Race
 */

import { useEffect, useState, type ReactNode } from 'react';
import { useBackLayer } from '@/utils/backLayers';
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

/** The page before the first step (GAME-20). */
export interface HowToOpening {
  /** large in the middle, which Luna says as it opens */
  line: string;
  /** the game's own picture, over the line */
  picture: ReactNode;
}

interface HowToProps {
  steps: readonly HowToStep[];
  opening?: HowToOpening;
  onSay: (line: string) => void;
  onDone: () => void;
  at?: number;
}

/** The opening page's place, before step 0. */
const OPENING = -1;

export function HowTo({ steps, opening, onSay, onDone, at }: HowToProps) {
  const [step, setStep] = useState(at ?? (opening ? OPENING : 0));
  const last = step === steps.length - 1;
  const first = opening ? OPENING : 0;
  useBackLayer(step - first, { back: () => setStep(step - 1), close: () => setStep(first) }, true);

  // each page's line, as it opens
  useEffect(() => {
    onSay(step === OPENING ? opening?.line ?? '' : steps[step].line);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const skip = (
    <ChunkyButton variant="quiet" iconAfter="arrow-right" className={styles.skip} data-shot="howto-skip" onClick={onDone}>
      Skip to game
    </ChunkyButton>
  );

  if (step === OPENING && opening) {
    return (
      <div className={styles.opening} data-shot="howto-opening">
        <div className={styles.top}>{skip}</div>
        <div className={styles.welcome}>
          <span aria-hidden="true">
            {opening.picture}
          </span>
          <p className={styles.title} data-shot="howto-line">
            {opening.line}
          </p>
          <ChunkyButton variant="action" size={64} iconAfter="arrow-right" data-shot="howto-begin" onClick={() => setStep(0)}>
            Show me how
          </ChunkyButton>
        </div>
      </div>
    );
  }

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
        {skip}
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
