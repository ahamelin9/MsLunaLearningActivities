import React from 'react';
import type { SummaryProps } from '../../engine/types';
import { BakeryCase } from './BakeryCase';
import { howItWent, type Bake, type Went } from './rounds';
import { Treat } from './Treat/Treat';
import { treatOf } from './treats';
import styles from './BakeryEnd.module.scss';

const TITLES: Record<Went, string> = {
  all: 'Every sentence, the first time!',
  most: 'What a good day of baking!',
  some: 'The baking is all done!'
};

/**
 * The end of a bake (GAME-23c): a title by how many were right the first time,
 * that count, the treats its batches baked (GAME-23f), and the bakery case
 * they went in. The done screen puts its stars under this.
 */
export const BakeSummary: React.FC<SummaryProps> = ({ result }) => {
  const bake = result as Bake;
  const first = bake.done.filter(d => d.first).length;
  return (
    <div className={styles.summary} data-shot="bakery-summary">
      <h2 className={styles.title}>{TITLES[howItWent(bake)]}</h2>
      <p className={styles.first} data-shot="bakery-first">
        <strong className={styles.count}>
          {first} of {bake.done.length}
        </strong>{' '}
        right the first time
      </p>
      <ul className={styles.treats} aria-label="What you baked">
        {bake.treats.map((id, i) => {
          const treat = treatOf(id)!;
          return (
            <li key={i} className={styles.treat} data-shot="bakery-new-treat">
              <Treat treat={treat} />
              {treat.name}
            </li>
          );
        })}
      </ul>
      <BakeryCase />
    </div>
  );
};

/** "Sentences to look at again": each that took more than one try, or ran out of time, written right. */
export const BakeReview: React.FC<SummaryProps> = ({ result }) => {
  const again = (result as Bake).done.filter(d => !d.first);
  return (
    <section className={styles.review} data-shot="bakery-review">
      <h3 className={styles.label}>Sentences to look at again</h3>
      {again.length === 0 ? (
        <p className={styles.none}>None this time. You got them all the first time!</p>
      ) : (
        <ul className={styles.again}>
          {again.map((d, i) => (
            <li key={i} className={styles.item} data-shot="bakery-again">
              {d.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
