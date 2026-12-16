/**
 * ListRow: one row of a list to pick from, as in a Mac's sidebar (DES-38):
 * an emoji or small picture, a name, and a quiet note under it. For
 * grown-ups' screens (the teacher's corner); a child's choices are always a
 * Choice or a ChunkyButton.
 *
 * Props:  label: its name · icon?: an emoji or a small picture before it ·
 *         note?: a quiet line under the name · picked?: the row whose page
 *         is shown beside the list (aria-current)
 *         plus any <button> attribute (onClick, data-shot); className is
 *         layout only
 * States: idle (no fill, on the list's well) · pressed (the card) · picked
 *         (the action look, as a pick-one ChunkyButton's: its fill, its
 *         ink for the name and the note) · focus (the focus ring)
 * Tokens: --row-fill, --row-ink, --row-note
 * Reads:  --card, --action, --action-ink, --ink, --ink-soft,
 *         --target-chrome, --radius-tile, --text-label, --text-label-small,
 *         --space-*
 * Board:  none (DES-38); Alex OKs it on the Kit page
 */

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx, dataState } from '@/utils/cx';
import styles from './ListRow.module.scss';

interface ListRowProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: ReactNode;
  icon?: ReactNode;
  note?: ReactNode;
  picked?: boolean;
  /** Only the Kit page passes this: "pressed" holds the press. */
  'data-state'?: string;
}

export function ListRow({ label, icon, note, picked = false, type = 'button', className, 'data-state': held, ...rest }: ListRowProps) {
  return (
    <button
      {...rest}
      type={type}
      className={cx(styles.row, className)}
      aria-current={picked || undefined}
      data-state={dataState(picked && 'picked', held)}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.words}>
        <span className={styles.label}>{label}</span>
        {note && <span className={styles.note}>{note}</span>}
      </span>
    </button>
  );
}
