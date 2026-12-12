import React from 'react';
import type { SummaryProps } from '../../engine/types';
import { howItWent, resultOf } from './rounds';
import { END_TITLE } from './lines';
import { ClassTrain, NewCars, TicketsBar } from './ClassTrain';
import styles from './TrainEnd.module.scss';

/**
 * The end of a Comma Train round (GAME-13a, GAME-13c), as hers: a title by
 * how many were right the first time; boxes for that count, the tickets won
 * and any new cars; the tickets bar; and a pop-up for each new car. The done
 * screen puts its stars under this, and the petals fall [ours: hers throws
 * confetti at the top title].
 */
export const RoundSummary: React.FC<SummaryProps> = ({ result }) => {
  const round = resultOf(result);
  if (!round) return null;
  const asked = round.done.length;
  const first = round.done.filter(d => d.went === 'first').length;
  const cars = round.newCars.length;

  return (
    <div className={styles.summary} data-shot="train-summary">
      <h2 className={styles.title}>{END_TITLE[howItWent(first, asked)]}</h2>
      <ul className={styles.boxes} data-shot="train-boxes">
        <li className={styles.box}>
          <span className={styles.boxCount}>
            {first}/{asked}
          </span>
          <span className={styles.boxWhat}>right the first time</span>
        </li>
        <li className={styles.box}>
          <span className={styles.boxCount}>+{round.tickets}</span>
          <span className={styles.boxWhat}>{round.tickets === 1 ? 'ticket' : 'tickets'}</span>
        </li>
        {cars > 0 && (
          <li className={styles.box} data-shot="train-box-cars">
            <span className={styles.boxCount}>+{cars}</span>
            <span className={styles.boxWhat}>new {cars === 1 ? 'car' : 'cars'}</span>
          </li>
        )}
      </ul>
      <TicketsBar />
      <NewCars ids={round.newCars} />
    </div>
  );
};

/** "Sentences to look at again", as hers: each one missed or shown, written right; and the class train under it. */
export const RoundReview: React.FC<SummaryProps> = ({ result }) => {
  const round = resultOf(result);
  if (!round) return null;
  const missed = round.done.filter(d => d.went === 'missed');

  return (
    <section className={styles.review} data-shot="train-review">
      <h3 className={styles.label}>Sentences to look at again</h3>
      {missed.length === 0 ? (
        <p className={styles.none}>None this time. Every train was hooked together!</p>
      ) : (
        <ul className={styles.missed}>
          {missed.map((m, i) => (
            <li key={i} className={styles.item} data-shot="train-missed">
              {m.said}
            </li>
          ))}
        </ul>
      )}
      <ClassTrain />
    </section>
  );
};
