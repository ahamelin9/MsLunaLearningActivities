/**
 * KeyTable: the key to a game's special things (GAME-17), a table of each
 * one's picture, name and what it does. A tap on a row has Luna say it: the
 * words on the row are the words she says. It sits in a kit Modal, opened
 * from a game's start page ("See all power-ups!") and from the key on Luna's
 * perch. A thing that holds others (Boat Race's mystery box, GAME-19) has
 * them under it, set in beside a line, with a label saying where they are.
 *
 * Props:  items: { id, picture (the thing drawn as the game draws it), name,
 *         line (what it does, said when tapped), inside?: { label, items }
 *         (what it holds, one level) }[] · onHear(item): a row
 *         tapped · hearing?: the id of the row being said
 * States: idle (a card row with an edge and a ledge, so it looks tappable,
 *         its speaker icon quiet) · pressed (sinks) · hearing (the soft
 *         accent, its speaker in the accent's text) · focus (the ring)
 * Tokens: --key-fill, --key-edge, --key-speaker
 * Reads:  --card, --edge, --well, --accent-soft, --accent-text, --ink,
 *         --ink-soft, --radius-tile, --border-regular, --ledge-small,
 *         --target-chrome, --text-display-m, --text-label, --text-read,
 *         --space-*
 * Board:  none (GAME-17); Alex OKs it on the Kit page
 */

import type { ReactNode } from 'react';
import { dataState } from '@/utils/cx';
import { Icon } from '../Icon/Icon';
import styles from './KeyTable.module.scss';

export interface KeyItem {
  id: string;
  /** the thing as the game draws it: an emoji, "+2", or the game's own drawing */
  picture: ReactNode;
  name: string;
  /** what it does, in one sentence: shown, and said when the row is tapped */
  line: string;
  /** what it holds: these rows sit under it, set in, below the label (GAME-19) */
  inside?: { label: string; items: readonly KeyItem[] };
}

interface KeyTableProps {
  items: readonly KeyItem[];
  onHear: (item: KeyItem) => void;
  hearing?: string | null;
  /** Only the Kit page passes this: "pressed" holds the press on the first row. */
  'data-state'?: string;
}

export function KeyTable({ items, onHear, hearing = null, 'data-state': held }: KeyTableProps) {
  const row = (item: KeyItem, isHeld = false) => (
    <button
      type="button"
      className={styles.row}
      data-shot="key-row"
      data-key={item.id}
      data-state={dataState(hearing === item.id && 'hearing', isHeld && held)}
      onClick={() => onHear(item)}
    >
      <span className={styles.picture} aria-hidden="true">
        {item.picture}
      </span>
      <span className={styles.words}>
        <span className={styles.name} data-part="name">
          {item.name}
        </span>
        <span className={styles.line} data-part="line">
          {item.line}
        </span>
      </span>
      <Icon name="speaker" className={styles.speaker} />
    </button>
  );

  return (
    <ul className={styles.table} data-shot="key-rows">
      {items.map((item, i) => (
        <li key={item.id}>
          {row(item, i === 0)}
          {item.inside && (
            <div className={styles.inside} data-shot="key-inside" data-in={item.id}>
              <p className={styles.label} data-part="label">
                {item.inside.label}
              </p>
              <ul className={styles.held} aria-label={item.inside.label}>
                {item.inside.items.map(one => (
                  <li key={one.id}>{row(one)}</li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
