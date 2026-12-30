/**
 * StepTracker: the steps of a question that has more than one, joined in a
 * row under "Step 2 of 3", so a child sees which one they're on. From Sentence
 * Bakery's Build & fix (GAME-23d; hers is three small tags Alex found "isnt
 * super clear on first play"), and in the kit since Mochi's level 4 (GAME-22e).
 *
 * Props:  steps: { name, picture?, colour? }[]: a picture before its name
 *         (default its number); a colour of its own, the one its part has in
 *         the round: 'blue' | 'purple' | 'orange' ·
 *         at: the step being done, from 0; steps.length is all of them done ·
 *         data-shot: on the root, for the checks; the line above has
 *         `<data-shot>-line`
 * States: a step is done (the right green, a check) · now (the action fill, or
 *         its own colour) · next (quiet, its colour along its foot). It's
 *         never tapped, so it has no ledge
 * Tokens: --step-fill, --step-edge, --steps
 * Reads:  --action, --action-ink, --well, --ink, --ink-soft, --right-soft,
 *         --right-text, --part-capital, --part-spaces, --part-end and their
 *         -edge, --border-thick, --ledge-small, --radius-card, --text-label,
 *         --dur-quick, --ease-standard, --space-*
 * Board:  none; the look is the bakery's look page (GAME-23a)
 */

import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './StepTracker.module.scss';

export interface TrackerStep {
  name: string;
  picture?: ReactNode;
  colour?: 'blue' | 'purple' | 'orange';
}

interface StepTrackerProps {
  steps: readonly TrackerStep[];
  at: number;
  'data-shot'?: string;
}

export function StepTracker({ steps, at, 'data-shot': shot = 'step-tracker' }: StepTrackerProps) {
  return (
    <div className={styles.root} style={{ '--steps': steps.length } as CSSProperties} data-shot={shot}>
      <span className={styles.where} data-shot={`${shot}-line`}>
        {at < steps.length ? `Step ${at + 1} of ${steps.length}` : steps.length === 2 ? 'Both steps done!' : `All ${steps.length} steps done!`}
      </span>
      <ol className={styles.steps}>
        {steps.map(({ name, picture, colour }, i) => {
          const state = i < at ? 'done' : i === at ? 'now' : 'next';
          return (
            <li key={name} className={styles.step} data-colour={colour} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
              <span className={styles.picture} aria-hidden="true">
                {state === 'done' ? <Icon name="check" size={20} /> : (picture ?? i + 1)}
              </span>
              {name}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
