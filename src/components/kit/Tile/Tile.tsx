/**
 * Tile: a pressable card with a picture area and a name, for the Play Shelf.
 *
 * Props:  name: the words under the picture · picture: what's drawn above
 *         (each game draws its own: games/shared/GamePicture, DES-21)
 *         · tint: 1–5, the picture area's
 *         soft colour (default 1) · tag?: a game's skill, a skill Chip
 *         under the name (DES-33; a label in the tile, not a button of its
 *         own: a tap anywhere still presses the tile) · area?: a game's ELA
 *         area, an area Chip before the tag, the two on one row that wraps
 *         (GAME-15) · description?: a game's paragraph under its chips, in the
 *         reading font a size down (GAME-15, as each game's card on the
 *         teacher's site has one) · focus?: a line under it, what the game
 *         focuses on at the shelf's grade, bold (GAME-15) · minutes?: "about N
 *         min" under the name and the tag
 *         (a game's time, PRG-6; left out, none; "N min" where the tile is
 *         too narrow for "about": on a phone, DES-32a, and on the iPad
 *         mini's Play Shelf, BUG-37: the time's row is a size container,
 *         which the chip asks) · plus any <button>
 *         attribute (onClick, data-shot); className is layout only
 * States: idle · pressed (:active, sinks onto its ledge) · picked:
 *         aria-pressed="true" takes the action look, for a pick-one set
 *         (Grade Select; DES-9c) or a pick-many one (this week's words,
 *         CUR-9) · disabled: faded and still, for the unpicked ones of a
 *         pick-many set that's full (CUR-9)
 * Tokens: --tile-bg, --tile-ink, --tile-edge, --tile-tint, --tile-picture-ink,
 *         --tile-picture
 * Reads:  --card, --ink, --edge, --action, --action-ink, --action-edge,
 *         --picture-1 … --picture-5, --radius-card, --border-regular,
 *         --ledge-small, --press-depth, --text-label, --text-label-small, --space-2, --space-3,
 *         --space-4, --space-16
 * Board:  Library, the Play Shelf's eight games (no tags on the board: DES-33
 *         added them); no board for Grade Select or this week's words
 */

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '@/utils/cx';
import { Chip, TimeChip } from '../Chip/Chip';
import styles from './Tile.module.scss';

interface TileProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  name: string;
  picture: ReactNode;
  tint?: 1 | 2 | 3 | 4 | 5;
  tag?: string;
  area?: string;
  description?: string;
  focus?: string;
  minutes?: number;
}

export function Tile({ name, picture, tint = 1, tag, area, description, focus, minutes, type = 'button', className, ...rest }: TileProps) {
  return (
    <button {...rest} type={type} className={cx(styles.root, className)} data-tint={tint}>
      <span className={styles.picture} aria-hidden="true">{picture}</span>
      <span className={styles.words}>
        <span className={styles.name} data-shot="tile-title">{name}</span>
        {/* what the game practises (DES-33): it wraps in a narrow tile */}
        {/* a game's area, then its skill (GAME-15), on a row that wraps */}
        {(area || tag) && (
          <span className={styles.chips}>
            {area && <Chip variant="area">{area}</Chip>}
            {tag && <Chip variant="skill">{tag}</Chip>}
          </span>
        )}
        {/* what the game is, for the grown-ups (GAME-15) */}
        {description && (
          <span className={styles.description} data-shot="tile-description">
            {description}
          </span>
        )}
        {/* what it focuses on at this shelf's grade (GAME-15) */}
        {focus && (
          <span className={styles.focus} data-shot="tile-focus">
            {focus}
          </span>
        )}
        {/* a narrow tile's chip is "3 min": on a phone (DES-32a), and wherever
            its row is too narrow for "about", as on the iPad mini (BUG-37) */}
        {minutes !== undefined && (
          <span className={styles.time}>
            <TimeChip minutes={minutes} shortWhenNarrow />
          </span>
        )}
      </span>
    </button>
  );
}
