import React from 'react';
import { dataState } from '@/utils/cx';
import { friendOf } from './friends';
import { Friend, HidingPlace } from './Mochi/Mochi';
import { PAWS, type Hunt } from './rounds';
import styles from './Paws.module.scss';

/** A paw print, in the ink it's given. */
const Paw: React.FC = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true" fill="currentColor">
    <ellipse cx="20" cy="27" rx="10" ry="8.5" />
    <ellipse cx="7.5" cy="19" rx="4" ry="5.5" transform="rotate(-24 7.5 19)" />
    <ellipse cx="15" cy="11" rx="4.2" ry="6" transform="rotate(-8 15 11)" />
    <ellipse cx="25" cy="11" rx="4.2" ry="6" transform="rotate(8 25 11)" />
    <ellipse cx="32.5" cy="19" rx="4" ry="5.5" transform="rotate(24 32.5 19)" />
  </svg>
);

/**
 * Ten paw prints on the way to a friend (GAME-22c), as hers: every question
 * leaves one, green for one found the first time and pale for one that took
 * more, the one being asked ringed. At the end of them someone is hiding, and
 * once they've come out it's them (GAME-22g).
 */
export const Paws: React.FC<{ hunt: Hunt; at: number; met?: boolean }> = ({ hunt, at, met }) => {
  const from = Math.floor(at / PAWS) * PAWS;
  const ten = from / PAWS;
  const friend = met ? friendOf(hunt.friends[ten]) : undefined;
  return (
    <div className={styles.paws} data-shot="mochi-paws">
      <span className={styles.trail} role="img" aria-label={`${Math.min(hunt.done.length - from, PAWS)} of ${PAWS} paw prints`}>
        {Array.from({ length: PAWS }, (_, i) => {
          const done = hunt.done[from + i];
          return (
            <span key={i} className={styles.paw} data-state={done ? (done.first ? 'first' : 'done') : from + i === at ? 'now' : undefined}>
              <Paw />
            </span>
          );
        })}
      </span>
      <span key={friend?.id} className={styles.friend} data-state={dataState(friend && 'met')}>
        {friend ? <Friend friend={friend} /> : <HidingPlace at={hunt.hideouts[ten]} />}
      </span>
    </div>
  );
};
