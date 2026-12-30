import React from 'react';
import type { SummaryProps } from '../../engine/types';
import { FriendClub } from './FriendClub';
import { PrepMark } from './Frame';
import { friendOf } from './friends';
import { Friend } from './Mochi/Mochi';
import { howItWent, type Hunt, type Went } from './rounds';
import styles from './MochiEnd.module.scss';

const TITLES: Record<Went, string> = {
  all: 'You found every one, the first time!',
  most: 'What great looking!',
  some: 'You kept looking to the very end!'
};

/**
 * The end of a play (GAME-22c): a title by how many were right the first time,
 * that count, the friends who came out (GAME-22g), and their club. The done
 * screen puts its stars under this.
 */
export const MochiSummary: React.FC<SummaryProps> = ({ result }) => {
  const hunt = result as Hunt;
  const first = hunt.done.filter(d => d.first).length;
  return (
    <div className={styles.summary} data-shot="mochi-summary">
      <h2 className={styles.title}>{TITLES[howItWent(hunt)]}</h2>
      <p className={styles.first} data-shot="mochi-first">
        <strong className={styles.count}>
          {first} of {hunt.done.length}
        </strong>{' '}
        right the first time
      </p>
      <ul className={styles.friends} aria-label="Who came out">
        {hunt.friends.map((id, i) => {
          const friend = friendOf(id)!;
          return (
            <li key={i} className={styles.friend} data-shot="mochi-new-friend">
              <Friend friend={friend} />
              {friend.name}
            </li>
          );
        })}
      </ul>
      <FriendClub />
    </div>
  );
};

/** "Look at these again": each that took more than one try, or ran out of time, its preposition marked. */
export const MochiReview: React.FC<SummaryProps> = ({ result }) => {
  const again = (result as Hunt).done.filter(d => !d.first);
  return (
    <section className={styles.review} data-shot="mochi-review">
      <h3 className={styles.label}>Look at these again</h3>
      {again.length === 0 ? (
        <p className={styles.none}>None this time. You got them all the first time!</p>
      ) : (
        <ul className={styles.again}>
          {again.map(({ before, prep, after }, i) => (
            <li key={i} className={styles.item} data-shot="mochi-again">
              {before}
              {prep && <PrepMark>{prep}</PrepMark>}
              {after}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
