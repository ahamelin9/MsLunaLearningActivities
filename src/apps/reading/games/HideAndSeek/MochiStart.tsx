import React, { useState } from 'react';
import type { StartProps } from '../../engine/types';
import { DEMO_THING } from '@/data/hideAndSeek';
import { soundManager } from '@/utils/audio';
import { ChunkyButton } from '@/components/kit';
import { FriendClub } from './FriendClub';
import { LEVEL_SAID, NO_LEVEL, SIZE_SAID } from './lines';
import { Scene } from './Mochi/Mochi';
import { LEVELS, PAWS, SIZES, gradesOf, levelsFor, type Level } from './rounds';
import { gradeNow, keepPicks, picksFor } from './save';
import { Where } from './WhereIsMochi';
import styles from './MochiStart.module.scss';

/** What each level asks, under its button. */
const LEVEL_NOTES: Record<Level, string> = {
  1: 'Pick the sentence',
  2: 'Pick the picture',
  3: 'Find prepositions',
  4: 'Find its object too',
  5: 'Is it one here?',
  6: 'Read a little story'
};

/**
 * Mochi's Hide & Seek's start page (GAME-22c): what a preposition is, with one
 * example and no list of them, which would be the answers (Alex, 2026-12-29);
 * every level, one or more picked, those of other grades a step back with
 * whose they are; the farm with Mochi's friends; how many questions, and Start.
 * The picks are kept for each grade.
 */
export const MochiStart: React.FC<StartProps> = ({ onStart, say }) => {
  const [grade] = useState(gradeNow);
  const own = levelsFor(grade);
  const [{ levels, size }, setPicks] = useState(() => picksFor(grade));

  const pick = (next: { levels: readonly Level[]; size: number }, said: string) => {
    soundManager.playLetterTap();
    // with none picked there's nothing to keep, and nothing to start
    if (next.levels.length) keepPicks(grade, next);
    setPicks(next);
    say(said);
  };
  const toggle = (level: Level) => {
    const next = LEVELS.filter(l => (l === level ? !levels.includes(l) : levels.includes(l)));
    pick({ levels: next, size }, next.length ? LEVEL_SAID[level].text : NO_LEVEL.text);
  };

  return (
    <div className={styles.start} data-shot="mochi-start">
      <section className={styles.about}>
        <span className={styles.scene}>
          <Scene spot={{ thing: DEMO_THING, place: 'under' }} />
        </span>
        <div className={styles.words}>
          <h3 className={styles.label}>What is a preposition?</h3>
          <p className={styles.what}>A small word that goes with a noun. It often tells where or when.</p>
          <p className={styles.example}>
            <Where place="under" the="the chair" />
          </p>
        </div>
      </section>

      <section className={styles.part}>
        <h3 id="mochi-levels" className={styles.label}>
          Which levels? <span className={styles.more}>Pick one or more</span>
        </h3>
        <div className={styles.levels} role="group" aria-labelledby="mochi-levels">
          {LEVELS.map(level => {
            const picked = levels.includes(level);
            const other = !own.includes(level);
            return (
              <span key={level} className={styles.option}>
                <ChunkyButton
                  size={64}
                  variant={other && !picked ? 'quiet' : 'secondary'}
                  icon={picked ? 'check' : undefined}
                  aria-pressed={picked}
                  data-shot="mochi-level"
                  data-level={level}
                  onClick={() => toggle(level)}
                >
                  <span className={styles.two}>
                    Level {level}
                    {other && <span className={styles.under}>{gradesOf(level)}</span>}
                  </span>
                </ChunkyButton>
                <span className={styles.note}>{LEVEL_NOTES[level]}</span>
              </span>
            );
          })}
        </div>
      </section>

      <FriendClub farm />

      <div className={styles.last}>
        <section className={styles.many}>
          <h3 id="mochi-size" className={styles.label}>
            How many questions?
          </h3>
          <div className={styles.sizes} role="group" aria-labelledby="mochi-size">
            {SIZES.map(n => (
              <ChunkyButton key={n} size={64} aria-pressed={size === n} data-shot="mochi-size" onClick={() => pick({ levels, size: n }, SIZE_SAID[n].text)}>
                <span className={styles.two}>
                  {n}
                  <span className={styles.under}>{n === PAWS ? '1 friend' : `${n / PAWS} friends`}</span>
                </span>
              </ChunkyButton>
            ))}
          </div>
        </section>

        <ChunkyButton
          variant="action"
          size={64}
          icon="play"
          disabled={!levels.length}
          data-shot="mochi-go"
          onClick={() => {
            soundManager.playPop();
            onStart({ levels, size });
          }}
        >
          {levels.length ? 'Start looking' : 'Pick a level first'}
        </ChunkyButton>
      </div>
    </div>
  );
};
