/**
 * LessonCard: one lesson on the library's path, in order: done, up next or
 * locked (PRG-7, DES-13), or open while "Unlock all" is on (OPS-17).
 *
 * Props:  number · title · state: 'done' | 'next' | 'open' | 'locked'
 *         compact?: a done lesson is a round chip, just its number and the
 *         check, so a skill of many lessons stays short (CUR-28)
 *         minutes?: "took N min" when done, "about N min" otherwise; left
 *         out, the card shows no time (until PRG-6 measures them; DES-13)
 *         rounds?: { done, total }: up next, once started, shows a thin rounds
 *         bar (from the data; PRG-8)
 *         practice?: { done, goal }: up next, the good plays so far, shown as a
 *         chip once there is one (from the data; CUR-6)
 *         opened?: the lesson that just opened: it pops in once (DES-13)
 *         onClick: a done or up-next card opens the lesson; a locked one
 *         wobbles first, and the screen has Luna say to finish the open one
 *         data-shot (for the screenshots and checks) · className is layout only
 * States: done (a check badge, "took N min"; compact: a chip, no time) · next (a glowing action border,
 *         an "Up next" tag that stays centred under reduced motion, "about N
 *         min", the rounds bar once started) · open (the plain card: no badge,
 *         no glow, no tag; "about N min", and the practice chip and rounds bar
 *         as up next has them; OPS-17) · locked (dashed on the well, a
 *         lock badge, "about N min", a wobble on tap) · opened (the shared pop,
 *         once; none under reduced motion) · pressed (:active, done and next
 *         only)
 * Tokens: --lesson-bg, --lesson-border, --lesson-border-width,
 *         --lesson-border-style, --lesson-edge, --lesson-ledge, --lesson-number,
 *         --lesson-title, --lesson-motion
 * Reads:  --card, --well, --edge, --action, --right, --right-ink, --right-text,
 *         --accent-text, --ink, --ink-soft, --radius-card, --radius-chip,
 *         --border-regular, --border-thick, --ledge-small, --press-depth,
 *         --text-tag, --tracking-tag, --text-label-small, --motion-glow,
 *         --motion-wobble, --space-*; Chip, TimeChip, Icon and ProgressBar
 * Board:  Library (Lesson 1 done, Lesson 2 up next, 3–6 locked), Progress
 *         ("One bar": the thin rounds bar)
 *
 * It sets position: relative only to hold its badge and tag, which overhang
 * its top edge; it never places itself.
 */

import { useEffect, useRef, useState } from 'react';
import { cx, dataState } from '@/utils/cx';
import { afterMotion } from '@/utils/motion';
import { Chip, TimeChip } from '../Chip/Chip';
import { Icon } from '../Icon/Icon';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import styles from './LessonCard.module.scss';

interface LessonCardProps {
  number: number;
  title: string;
  state: 'done' | 'next' | 'open' | 'locked';
  minutes?: number;
  rounds?: { done: number; total: number };
  practice?: { done: number; goal: number };
  opened?: boolean;
  /** A done lesson as a small round chip, its number and a check (CUR-28). */
  compact?: boolean;
  onClick?: () => void;
  className?: string;
  'data-shot'?: string;
  /** Only the Kit page passes this: "pressed" holds the press. */
  'data-state'?: string;
}

export function LessonCard({
  number,
  title,
  state,
  minutes,
  rounds,
  practice,
  opened = false,
  compact = false,
  onClick,
  className,
  'data-shot': shot,
  'data-state': held
}: LessonCardProps) {
  const [wobbling, setWobbling] = useState(false);
  const cancel = useRef<() => void>(undefined);
  useEffect(() => () => cancel.current?.(), []);

  const tap = () => {
    if (state === 'locked' && !wobbling) {
      setWobbling(true);
      cancel.current = afterMotion('emphasis', () => setWobbling(false));
    }
    onClick?.();
  };

  const n = minutes === undefined ? undefined : Math.max(1, Math.round(minutes));
  // up next, or open with "Unlock all" (OPS-17): a lesson to play, not done yet
  const playable = state === 'next' || state === 'open';
  const time = n === undefined ? '' : state === 'done' ? `, took ${n} minutes` : playable ? `, about ${n} minutes` : '';
  const practiced = playable && practice && practice.done > 0;
  const practiceSaid = practiced ? `, practice ${practice.done} of ${practice.goal}` : '';
  const said = `Lesson ${number}, ${title}, ${state === 'next' ? 'up next' : state}${practiceSaid}${time}`;
  const started = playable && rounds && rounds.done > 0;

  // done, in a tray of many: a chip with its number, so a long skill stays short
  if (compact && state === 'done') {
    return (
      <button
        type="button"
        className={cx(styles.root, className)}
        data-variant="chip"
        data-state={dataState(state, opened && 'opened', held)}
        data-shot={shot}
        aria-label={said}
        onClick={tap}
      >
        <span className={styles.badge} data-variant="done" aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
        <span className={styles.digit} aria-hidden="true">{number}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={cx(styles.root, className)}
      data-state={dataState(state, wobbling && 'wobbling', opened && 'opened', held)}
      data-shot={shot}
      aria-label={said}
      onClick={tap}
    >
      {state === 'next' && <Chip variant="accent" className={styles.tag}>Up next</Chip>}
      {(state === 'done' || state === 'locked') && (
        <span className={styles.badge} data-variant={state} aria-hidden="true">
          <Icon name={state === 'done' ? 'check' : 'lock'} size={16} />
        </span>
      )}
      <span className={styles.number}>Lesson {number}</span>
      <span className={styles.title}>{title}</span>
      {started && <ProgressBar size="rounds" done={rounds.done} total={rounds.total} className={styles.rounds} />}
      {practiced && (
        <span data-shot="lesson-practice">
          <Chip variant="took">Practice {practice.done} of {practice.goal}</Chip>
        </span>
      )}
      {minutes !== undefined && (
        <TimeChip
          minutes={minutes}
          took={state === 'done'}
          highlight={state === 'next'}
          ground={state === 'locked' ? 'well' : 'card'}
          className={styles.time}
        />
      )}
    </button>
  );
}
