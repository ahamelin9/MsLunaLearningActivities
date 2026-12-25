import React from 'react';
import { Icon } from '@/components/kit';
import { cx } from '@/utils/cx';
import { PartPicture, partColours } from './Part/Part';
import type { Mistake } from './rounds';
import styles from './Tracker.module.scss';

/** Build & fix's steps, in order; 3 is all of them done. */
export type FixStep = 0 | 1 | 2 | 3;
/** The capital's and the end mark's steps are in their own colours (GAME-23h). */
const STEPS: readonly { name: string; part?: Mistake }[] = [{ name: 'Words' }, { name: 'Capital', part: 'capital' }, { name: 'End mark', part: 'end' }];

/**
 * Build & fix's step tracker (GAME-23d), as on the look page: three joined
 * steps under "Step 2 of 3", each with its picture and name. The one being done
 * is filled, one that's done has a check, one to come is plain with its
 * part's colour under it. [ours: hers is
 * three small tags that Alex found "isnt super clear on first play".]
 */
export const Tracker: React.FC<{ step: FixStep }> = ({ step }) => (
  <div className={styles.tracker} data-shot="bakery-tracker">
    <span className={styles.where} data-shot="bakery-step">
      {step < STEPS.length ? `Step ${step + 1} of ${STEPS.length}` : 'All 3 steps done!'}
    </span>
    <ol className={styles.steps}>
      {STEPS.map(({ name, part }, i) => {
        const state = i < step ? 'done' : i === step ? 'now' : 'next';
        return (
          <li key={name} className={cx(partColours, styles.step)} data-part={part} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
            <span className={styles.picture} aria-hidden="true">
              {state === 'done' ? <Icon name="check" size={20} /> : part ? <PartPicture part={part} /> : '1 2 3'}
            </span>
            {name}
          </li>
        );
      })}
    </ol>
  </div>
);
