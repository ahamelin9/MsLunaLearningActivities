import React from 'react';
import type { SummaryProps } from '../../engine/types';
import { STOPS, WORLDS, plural } from '@/data/grade34/kindsOfWords';
import { isOpen, resultOf, type TripResult } from './quest';
import { worldKinds } from './QuestStart';
import styles from './QuestEnd.module.scss';

/** How far it got, as hers says it (on screen only: Luna says the landmark line or "So close!"). */
const howFar = (trip: TripResult) =>
  !trip.reached
    ? `Your explorer made it ${trip.stops} of ${STOPS} stops. Try again to reach the landmark!`
    : trip.questions === STOPS
      ? `You made it in ${trip.questions} questions. A perfect trip!`
      : `You made it in ${trip.questions} questions.`;

/**
 * The end of a trip (GAME-12a), as hers: "You reached the Reading Tree!" (or
 * "So close!" if the questions ran out first), a line on how it went, a box
 * for each kind asked ("6/7 nouns": right the first time, of how many), and,
 * the first time a world is finished, "New world unlocked!" with the next
 * one. The done screen puts its stars under this, and the petals fall
 * [ours: hers throws confetti at the landmark].
 */
export const TripSummary: React.FC<SummaryProps> = ({ result }) => {
  const trip = resultOf(result);
  if (!trip) return null;
  const world = WORLDS[trip.world];

  return (
    <div className={styles.summary} data-shot="quest-summary" data-reached={trip.reached || undefined}>
      <h2 className={styles.title}>{trip.reached ? world.reached.text : 'So close!'}</h2>
      <p className={styles.line}>{howFar(trip)}</p>
      {trip.tally.length > 0 && (
        <ul className={styles.boxes} aria-label="Right the first time" data-shot="quest-boxes">
          {trip.tally.map(t => (
            <li key={t.kind} className={styles.box} data-shot="quest-box">
              <span className={styles.boxCount}>
                {t.right}/{t.asked}
              </span>
              <span className={styles.boxKind}>{plural(t.kind)}</span>
            </li>
          ))}
        </ul>
      )}
      {trip.opened !== null && (
        <p className={styles.opened} data-shot="quest-opened">
          <strong>New world unlocked!</strong> {WORLDS[trip.opened].name}: {worldKinds(trip.opened)}.
        </p>
      )}
    </div>
  );
};

/** "Words to look at again", as hers: each word not right the first time, its kind and its sentence. */
export const TripReview: React.FC<SummaryProps> = ({ result }) => {
  const trip = resultOf(result);
  if (!trip) return null;

  return (
    <section className={styles.review} data-shot="quest-review">
      <h3 className={styles.label}>Words to look at again</h3>
      {trip.missed.length === 0 ? (
        <p className={styles.none}>None this time. Every word was right the first time!</p>
      ) : (
        <ul className={styles.missed}>
          {trip.missed.map((m, i) => (
            <li key={i} className={styles.item} data-shot="quest-missed">
              <span className={styles.itemTop}>
                <strong className={styles.itemWord}>{m.word}</strong>
                <span className={styles.itemKind}>{m.kind}</span>
              </span>
              <span className={styles.itemSentence}>{m.sentence}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

/** "Go to the next world", once it's open: the next trip walks it (and it becomes the world picked). */
export function nextWorld(result: unknown): { label: string; setup: unknown } | undefined {
  const trip = resultOf(result);
  if (!trip) return undefined;
  const next = trip.world + 1;
  if (next >= WORLDS.length || !isOpen(next)) return undefined;
  return { label: 'Go to the next world', setup: { world: next } };
}
