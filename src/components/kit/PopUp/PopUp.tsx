/**
 * PopUp: a short note that pops up at the top of a game to say what just
 * happened, most often what was won ("+2 tickets!"), or lost ("Whirlpool! Back
 * 1 space.", GAME-14), so a child can't miss it
 * (GAME-13f; Alex, 2026-12-13: "when something happens … it is super clear
 * that something is happening"; screens.md, rule 10).
 *
 * Props:  art?: a drawing before the words (a ticket, a star) · children: a
 *         few words · tone?: won (default: the right green) or lost (the
 *         try-again red, GAME-14) · at?: top (default) or bottom of its box,
 *         where what's under it is done with (a Boat Race card's answers,
 *         GAME-14) · stay?: how long it shows, in ms (default
 *         POP_UP_STAY_MS); a wait to read it, so reduced motion keeps it ·
 *         className is layout only. Give it a new `key` each time something
 *         new happens, and it pops up again.
 * States: in (pops up with the shared pop) · leaving (fades) · gone (hidden,
 *         left in place so nothing moves)
 * Tokens: --popup-fill, --popup-edge, --popup-ink, --popup-top, --popup-gap
 * Reads:  --card, --right-edge, --ink, --try-again-edge, --try-again-text,
 *         --elevation-lifted, --radius-chip,
 *         --border-thick, --text-read (bold), --space-*, --z-float,
 *         --motion-pop, --dur-enter, --ease-standard
 * Board:  none; the round 2 boards have no pop-up
 *
 * It sits at the top (or the bottom) of the nearest positioned box (a
 * GameSurface), centred over everything, and never takes a tap.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { cx } from '@/utils/cx';
import { motionMs } from '@/utils/motion';
import styles from './PopUp.module.scss';

/** How long a pop-up stays: time to read it, not motion, so reduced motion keeps it. */
export const POP_UP_STAY_MS = 2500;

interface PopUpProps {
  art?: ReactNode;
  children: ReactNode;
  /** won: the right green; lost: the try-again red (GAME-14) */
  tone?: 'won' | 'lost';
  /** top (default) or bottom of its box (GAME-14) */
  at?: 'top' | 'bottom';
  stay?: number;
  className?: string;
  'data-shot'?: string;
}

export function PopUp({ art, children, tone = 'won', at = 'top', stay = POP_UP_STAY_MS, className, ...rest }: PopUpProps) {
  const [state, setState] = useState<'in' | 'leaving' | 'gone'>('in');
  useEffect(() => {
    const leave = window.setTimeout(() => setState('leaving'), stay);
    const gone = window.setTimeout(() => setState('gone'), stay + motionMs('enter'));
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(gone);
    };
  }, [stay]);
  return (
    <div className={cx(styles.root, className)} data-tone={tone} data-at={at} role="status">
      <span className={styles.pill} data-state={state} aria-hidden={state === 'gone' || undefined} {...rest}>
        {art && <span className={styles.art}>{art}</span>}
        <span>{children}</span>
      </span>
    </div>
  );
}
