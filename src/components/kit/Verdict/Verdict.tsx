/**
 * Verdict: the words that say how an answer just went, where the answer is:
 * right in the right green ("Right the first time!"), missed in the
 * try-again red ("Not quite. Try once more!"), so a child sees what happened
 * and doesn't only hear it (GAME-14; Alex, 2026-12-13: the kids "sometimes
 * dont know what is happening"; screens.md, rule 10).
 *
 * Props:  tone: right · missed · children: a few words, said only once the
 *         answer is in, so they may name it ("“hot” is an adjective") ·
 *         className is layout only. Give it a new `key` when its words
 *         change, and it pops up again.
 * States: right · missed (by tone); it pops up as it appears
 * Tokens: --verdict-fill, --verdict-edge, --verdict-ink, --verdict-pad
 * Reads:  --right-soft, --right-edge, --right-text, --try-again-soft,
 *         --try-again-edge, --try-again-text, --border-regular, --radius-card,
 *         --text-read (bold), --space-*, --motion-pop
 * Board:  none; the round 2 boards have no answer line (Comma Train's answer
 *         box, GAME-13f, is the look it takes)
 */

import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import styles from './Verdict.module.scss';

interface VerdictProps {
  tone: 'right' | 'missed';
  children: ReactNode;
  className?: string;
  'data-shot'?: string;
}

export function Verdict({ tone, children, className, ...rest }: VerdictProps) {
  return (
    <p className={cx(styles.root, className)} data-tone={tone} role="status" {...rest}>
      {children}
    </p>
  );
}
