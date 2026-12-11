import React from 'react';
import type { SummaryProps } from '../../engine/types';
import { askOf, type AskKind, type RaceResult, type Racer } from './race';
import { Boat } from './Boat';
import styles from './RaceEnd.module.scss';

const PLACE = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

/** What a racer did, under its boat: a child's questions right, Luna's boat's spaces. */
const scoreOf = (r: Racer, spaces: number): string =>
  r.player === undefined ? `${Math.min(r.at, spaces)} spaces` : `${r.right} of ${r.asked} right`;

/** The race's result, made safe: the shell hands it over as it was reported. */
const resultOf = (result: unknown): RaceResult | null => {
  const r = result as RaceResult | null;
  return r && Array.isArray(r.racers) && Array.isArray(r.places) ? r : null;
};

/**
 * The end of a race (GAME-10a), as hers: who won, over a podium of 2nd, 1st
 * and 3rd, each boat drawn on a block of its colour with each child's "8 of
 * 8 right" (every question they had) and Luna's boat's spaces; the rest
 * under it. The done screen puts it where its mark and title go.
 */
export const RaceSummary: React.FC<SummaryProps> = ({ result }) => {
  const race = resultOf(result);
  if (!race) return null;
  const { racers, places, spaces } = race;
  const first = racers[places[0]];
  const podium = [places[1], places[0], places[2]].filter(i => i !== undefined);
  const rest = places.slice(3);

  return (
    <div className={styles.summary} data-shot="race-podium">
      <h2 className={styles.title}>{first.player === undefined ? 'Luna wins this time!' : `${first.name} wins!`}</h2>
      <ol className={styles.podium} aria-label="The podium">
        {podium.map(i => {
          const r = racers[i];
          const place = places.indexOf(i);
          return (
            <li key={r.boat.id} className={styles.step} data-place={place + 1} data-shot="race-place">
              {/* Luna's boat sails home empty: she's cheering in her corner (one Luna per screen) */}
              <Boat boat={r.boat} size="large" empty={r.player === undefined} className={styles.animal} />
              <span className={styles.name}>{r.name}</span>
              <span className={styles.score}>{scoreOf(r, spaces)}</span>
              <span className={styles.block} data-tint={r.boat.tint}>
                {PLACE[place]}
              </span>
            </li>
          );
        })}
      </ol>
      {rest.length > 0 && (
        <ul className={styles.rest} aria-label="The other boats">
          {rest.map(i => {
            const r = racers[i];
            return (
              <li key={r.boat.id} className={styles.row} data-tint={r.boat.tint} data-shot="race-place">
                <span className={styles.rowPlace}>{PLACE[places.indexOf(i)]}</span>
                <span aria-hidden="true">{r.boat.animal}</span>
                <span className={styles.rowName}>{r.name}</span>
                <span>{scoreOf(r, spaces)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

/** How each kind's right answer is named in the list. */
const ANSWER_IS: Record<AskKind, string> = {
  about: 'The main idea',
  title: 'The best title',
  details: 'The details that support it',
  offTopic: 'The sentence that didn’t belong'
};

/**
 * "Passages to look at again" (GAME-10a), as hers: each question missed
 * twice, with its passage's title, its kind, the right answer and who had it.
 */
export const RaceReview: React.FC<SummaryProps> = ({ result }) => {
  const race = resultOf(result);
  if (!race) return null;

  return (
    <section className={styles.review} data-shot="race-review">
      <h3 className={styles.label}>Passages to look at again</h3>
      {race.missed.length === 0 ? (
        <p className={styles.none}>None this time. Every question was answered right!</p>
      ) : (
        <ul className={styles.missed}>
          {race.missed.map((m, i) => (
            <li key={i} className={styles.item} data-shot="race-missed">
              <span className={styles.itemTop}>
                <strong className={styles.itemTitle}>{m.title}</strong>
                <span className={styles.itemKind}>{askOf(m.kind).name}</span>
                <span className={styles.itemWho}>{m.who}</span>
              </span>
              <span className={styles.answer}>
                {ANSWER_IS[m.kind]}: {m.answer}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
