import React from 'react';
import { Luna } from '@/components/kit';
import { dataState } from '@/utils/cx';
import { LUNA_BOAT, type Boat as BoatDef } from './race';
import styles from './Boat.module.scss';

/** Luna's size in her boat, by the boat's size: in px, as the kit's Luna takes it. */
const LUNA_SIZE = { small: 20, medium: 30, large: 58 } as const;

interface BoatProps {
  boat: BoatDef;
  /** small on the card's map, medium on the river, large for whose turn and the podium */
  size: 'small' | 'medium' | 'large';
  /** Luna's boat without her in it: she's in her corner on the done screen (one Luna per screen) */
  empty?: boolean;
  /** whose turn it is, or the winner */
  state?: 'current' | 'won';
  className?: string;
  style?: React.CSSProperties;
  'data-shot'?: string;
  'data-name'?: string;
  'data-at'?: number;
}

/**
 * A boat on the river (GAME-10a), as hers: a little sailboat in the boat's
 * own colour with its animal riding in it, the sail behind and the hull in
 * front. Luna's boat carries Luna, with a moon on its sail. It rocks gently
 * on the water. A drawing of this game's own, from the shelf picture's boat.
 */
export const Boat: React.FC<BoatProps> = ({ boat, size, empty = false, state, className, style, ...data }) => {
  const luna = boat.id === LUNA_BOAT.id;
  return (
    <span
      className={[styles.boat, className].filter(Boolean).join(' ')}
      data-size={size}
      data-tint={boat.tint}
      data-state={dataState(state)}
      style={style}
      aria-hidden="true"
      {...data}
    >
      <span className={styles.rock}>
        <svg className={styles.sail} viewBox="0 0 60 50">
          <path className={styles.mast} d="M38 4v30" strokeWidth={2.5} />
          <path className={styles.cloth} d="M40 6l15 26H40z" strokeWidth={2.5} />
          {luna && <path className={styles.moon} d="M48 16a5 5 0 1 0 2 9a4 4 0 1 1-2-9z" strokeWidth={1.5} />}
        </svg>
        {!empty && <span className={styles.rider}>{luna ? <Luna size={LUNA_SIZE[size]} mood="happy" /> : boat.animal}</span>}
        <svg className={styles.hull} viewBox="0 0 60 50">
          <path className={styles.body} d="M4 33h52l-9 13H13z" strokeWidth={2.5} />
          <path className={styles.stripe} d="M9 38h42" strokeWidth={1.5} />
        </svg>
      </span>
    </span>
  );
};
