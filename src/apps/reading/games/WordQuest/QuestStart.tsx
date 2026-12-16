import React from 'react';
import type { StartProps } from '../../engine/types';
import { WORLDS, plural } from '@/data/grade34/kindsOfWords';
import { soundManager } from '@/utils/audio';
import { ChunkyButton, Icon, StarRow } from '@/components/kit';
import { MOST_QUESTIONS, isOpen, pickWorld } from './quest';
import { useQuest } from './useQuest';
import { LOCKED, WORLD_SAID } from './lines';
import { WorldMap } from './WorldMap';
import { Explorers } from './Explorers';
import styles from './QuestStart.module.scss';

/** What a world's card says it asks, as hers: every kind in it, the newest last ("nouns, verbs, adjectives"). */
export const worldKinds = (i: number) => WORLDS[i].kinds.map(plural).join(', ');

/**
 * Word Quest's start screen (GAME-12a), as hers: on the left, a picture of
 * the world picked, its path, its landmark and the explorer at the start, its
 * name on a tag; under it "Start the trip!", how many parts of speech the
 * world asks, and how a trip goes [ours: hers has them under the worlds; here
 * the eight fit a 1024 iPad]. On the right, "Pick a world", a card for each
 * of the eight, two across, with every kind it asks and its best stars, and a
 * lock on those not open yet. The world picked is kept on the device.
 * My Explorers sits beside "Start the trip!", wearing the explorer's face,
 * where a child looks before a trip (GAME-12e; it was in the header).
 */
export const QuestStart: React.FC<StartProps> = ({ onStart, say, openKey }) => {
  // the save as it is now: My Explorers' Start over shows here at once (GAME-12d)
  const { world, stars } = useQuest().save;

  const pick = (i: number) => {
    soundManager.playLetterTap();
    if (!isOpen(i)) {
      say(LOCKED.text);
      return;
    }
    pickWorld(i);
    say(WORLD_SAID[i].text);
  };

  const count = WORLDS[world].kinds.length;

  return (
    <div className={styles.start} data-shot="quest-start">
      {/* the world's picture, and under it "Start the trip!" and how a trip goes */}
      <div className={styles.pictureSide}>
        <div className={styles.picture}>
          <WorldMap world={world} at={0} where="start" />
        </div>
        {/* beside it, how many parts of speech the world asks, as hers */}
        <div className={styles.go}>
          <ChunkyButton
            variant="action"
            size={64}
            icon="play"
            data-shot="quest-go"
            onClick={() => {
              soundManager.playPop();
              onStart({ world });
            }}
          >
            Start the trip!
          </ChunkyButton>
          <p className={styles.count} data-shot="quest-count">
            {WORLDS[world].name}: {count} parts of speech
          </p>
          <span className={styles.explorers}>
            <Explorers />
          </span>
          {/* what a stop, the landmark and the stars are: the power-up key
              (GAME-17), after My Explorers, so it stays beside Start (GAME-12e) */}
          {openKey && (
            <ChunkyButton icon="key" data-shot="key-open-start" onClick={openKey}>
              See all power-ups!
            </ChunkyButton>
          )}
        </div>
        <p className={styles.note}>
          Each right answer moves your explorer one stop. Reach the landmark in {MOST_QUESTIONS} questions or fewer to finish the
          world and open the next. The fewer questions it takes, the more stars you earn!
        </p>
      </div>

      <div className={styles.side}>
        <h3 id="quest-worlds" className={styles.label}>
          Pick a world
        </h3>
        <div className={styles.worlds} role="group" aria-labelledby="quest-worlds" data-shot="quest-worlds">
          {WORLDS.map((w, i) => {
            const open = isOpen(i);
            return (
              <ChunkyButton
                key={w.id}
                className={styles.world}
                variant={open ? 'secondary' : 'quiet'}
                aria-pressed={open ? i === world : undefined}
                aria-disabled={open ? undefined : true}
                aria-label={`World ${i + 1}, ${w.name}: ${worldKinds(i)}${open ? `, ${stars[i]} of 3 stars` : ', locked'}`}
                data-shot="quest-world"
                data-open={open || undefined}
                onClick={() => pick(i)}
              >
                <span className={styles.worldTop}>
                  <span className={styles.worldName}>
                    {i + 1}. {w.name}
                  </span>
                  {open ? <StarRow earned={stars[i] as 0 | 1 | 2 | 3} size={24} className={styles.stars} /> : <Icon name="lock" />}
                </span>
                <span className={styles.worldKinds}>{worldKinds(i)}</span>
              </ChunkyButton>
            );
          })}
        </div>

      </div>
    </div>
  );
};
