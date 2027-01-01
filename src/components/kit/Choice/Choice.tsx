/**
 * Choice: the one answer button, for a letter, a word or a picture. Every
 * answer in every game and lesson is a Choice, so right and wrong look the
 * same everywhere (components.md, "One answer language").
 *
 * Props:  kind: 'letter' | 'word' | 'phrase' | 'picture' (default 'letter');
 *         a phrase is a few words ("Under the bed"), in the reading type (DES-22c)
 *         state: 'idle' | 'wrong' | 'right' | 'revealed' | 'faded' | 'picked'
 *         (default 'idle')
 *         children: the letter, word or picture · caption?: words under a
 *         picture, which the screen passes only once the round is solved
 *         (heard, never shown) · aria-label: needed for a picture
 *         mark: a round cross on its corner once it's wrong, a check once
 *         it's right, for a game whose wrong answers stay on screen (GAME-22c;
 *         Alex, 2026-12-25: "looks like barely anything happened when I got it
 *         wrong")
 *         colour: with state 'found', the colour of the part it is: 'blue' |
 *         'purple' | 'soft'. A piece of the answer that's found stays where it
 *         was, in its part's colour with its name as the caption, and isn't
 *         tapped any more, so it has no ledge (GAME-22d)
 *         plain: no tile at rest, only the word; it comes up with a state, or
 *         with data-state "open" (GAME-28). Only for TapWords, which makes the
 *         room for it
 *         plus any <button> attribute (onClick); className is layout only.
 *         The gap between Choices is the screen's: --target-gap or more.
 * States: idle · pressed (:active) · wrong (try-again tint and edge, the shared
 *         wobble) · right (right fill, the shared pop, the glow ring) ·
 *         revealed (FB-2: a dashed accent ring on a soft accent fill; still
 *         tappable) · faded (the others once solved; can't be tapped) ·
 *         disabled looks like faded · picked (GAME-10b): one of several
 *         a child picks before pressing Check (Boat Race's two supporting
 *         details): the action edge and its glow, as a picked ChunkyButton;
 *         a tap unpicks it.
 *         It's controlled: the screen sets `wrong` and clears it when the
 *         wobble ends, with afterMotion('emphasis', …) from utils/motion.
 * Tokens: --choice-bg, --choice-ink, --choice-border, --choice-border-style,
 *         --choice-edge, --choice-size, --choice-font,
 *         --choice-motion
 * Reads:  --card, --ink, --edge, --try-again-soft, --try-again-edge, --right,
 *         --action, --action-edge, --action-glow,
 *         --right-ink, --right-edge, --glow-ring, --accent-soft, --accent-edge,
 *         --ledge-large, --press-depth, --border-thick, --radius-card,
 *         --text-answer-letter, --text-answer-word, --text-read, --text-label,
 *         --target-answer, --motion-wobble, --motion-pop, --space-*,
 *         --radius-chip, --z-raised, --part-capital, --part-spaces, --part-*-edge
 * Board:  the Round board's four letters (idle, wrong, right, faded)
 */

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx, dataState } from '@/utils/cx';
import { Icon } from '../Icon/Icon';
import styles from './Choice.module.scss';

export type ChoiceState = 'idle' | 'wrong' | 'right' | 'revealed' | 'faded' | 'picked' | 'found';

interface ChoiceProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: 'letter' | 'word' | 'phrase' | 'picture';
  state?: ChoiceState;
  caption?: ReactNode;
  mark?: boolean;
  colour?: 'blue' | 'purple' | 'soft';
  plain?: boolean;
  /** The Kit page's "pressed" holds the press; TapWords' "open" brings a plain one's tile up. */
  'data-state'?: string;
}

export function Choice({
  kind = 'letter',
  state = 'idle',
  caption,
  mark,
  colour,
  plain,
  type = 'button',
  disabled,
  className,
  children,
  'data-state': held,
  ...rest
}: ChoiceProps) {
  return (
    <button
      {...rest}
      type={type}
      className={cx(styles.root, className)}
      data-kind={kind}
      data-colour={colour}
      data-plain={plain || undefined}
      data-state={dataState(state !== 'idle' && state, held)}
      disabled={disabled || state === 'faded'}
    >
      {mark && (state === 'wrong' || state === 'right') && (
        <span className={styles.mark} aria-hidden="true">
          <Icon name={state === 'right' ? 'check' : 'close'} size={20} />
        </span>
      )}
      <span className={styles.face}>{children}</span>
      {caption && <span className={styles.caption} data-caption>{caption}</span>}
    </button>
  );
}
