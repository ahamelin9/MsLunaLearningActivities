import React, { useState } from 'react';
import type { StartProps } from '../../engine/types';
import { storageService } from '@/utils/storage';
import { cx } from '@/utils/cx';
import { soundManager } from '@/utils/audio';
import { ChunkyButton } from '@/components/kit';
import { ASKS, BOATS, BOAT_RACE_ID, LENGTHS, LEVELS, LUNA_BOAT, MOST_PLAYERS, pickBoat, setupOf, toggleAsk, type RaceSetup } from './race';
import { SPACE_PICTURE } from './River';
import { Boat } from './Boat';
import { PLAYERS_SAID, SOLO_NOTE } from './lines';
import styles from './RaceStart.module.scss';

/**
 * Boat Race's start screen (GAME-10a to GAME-10d), as hers: how many play and
 * a boat each, the reading level, the kinds of question, the race's length,
 * what the river's spaces do, and "Start the race!". Every choice is kept on
 * the device (`storageService.gameSetup`), so the next race opens on them.
 * Luna says the game's mission as it opens (the shell), and each player count.
 */
export const RaceStart: React.FC<StartProps> = ({ onStart, say }) => {
  const [setup, setSetup] = useState<RaceSetup>(() => setupOf(storageService.gameSetup(BOAT_RACE_ID)));

  const change = (next: RaceSetup) => {
    soundManager.playLetterTap();
    setSetup(next);
    storageService.setGameSetup(BOAT_RACE_ID, next);
  };

  const solo = setup.players === 1;

  return (
    <div className={styles.start} data-shot="race-start">
      <div className={styles.side}>
        {/* 1. how many play, and a boat each: never two the same */}
        <section className={cx(styles.part, styles.inline)}>
          <h3 id="race-players" className={styles.label}>
            How many players?
          </h3>
          <div className={styles.row} role="group" aria-labelledby="race-players" data-shot="race-players">
            {Array.from({ length: MOST_PLAYERS }, (_, i) => i + 1).map(n => (
              <ChunkyButton
                key={n}
                aria-pressed={setup.players === n}
                aria-label={PLAYERS_SAID[n - 1].text}
                data-shot="race-player-count"
                onClick={() => {
                  change({ ...setup, players: n });
                  say(n === 1 ? SOLO_NOTE.text : PLAYERS_SAID[n - 1].text);
                }}
              >
                {n}
              </ChunkyButton>
            ))}
          </div>
        </section>

        <section className={styles.part} aria-label="Pick your boats" data-shot="race-boats">
          {setup.boats.slice(0, setup.players).map((mine, player) => (
            <div key={player} className={styles.player} role="group" aria-label={`Player ${player + 1}’s boat`} data-shot="race-player">
              <span className={styles.who} data-tint={BOATS.find(b => b.id === mine)?.tint}>
                Player {player + 1}
              </span>
              <span className={styles.boats}>
                {BOATS.map(boat => (
                  <ChunkyButton
                    key={boat.id}
                    variant="icon"
                    data-shot="race-boat-pick"
                    data-boat={boat.id}
                    aria-pressed={mine === boat.id}
                    aria-label={`${boat.name} boat`}
                    onClick={() => change(pickBoat(setup, player, boat.id))}
                  >
                    <Boat boat={boat} size="medium" />
                  </ChunkyButton>
                ))}
              </span>
            </div>
          ))}
          {/* alone, a child races Luna's boat (hers: the computer's) */}
          {solo && (
            <p className={styles.solo} data-shot="race-solo">
              <span className={styles.who} data-tint={LUNA_BOAT.tint}>
                <span aria-hidden="true">{LUNA_BOAT.animal}</span> Luna
              </span>
              {SOLO_NOTE.text}
            </p>
          )}
        </section>
        {/* 2. the reading level (GAME-10d), between the players and the questions */}
        <section className={cx(styles.part, styles.inline)}>
          <h3 id="race-level" className={styles.label}>
            Reading level
          </h3>
          <div className={styles.row} role="group" aria-labelledby="race-level" data-shot="race-level">
            {LEVELS.map(level => (
              <ChunkyButton
                key={level.id}
                aria-pressed={setup.level === level.id}
                aria-label={`${level.name}: ${level.note}`}
                data-shot="race-level-pick"
                onClick={() => change({ ...setup, level: level.id })}
              >
                {level.name}
              </ChunkyButton>
            ))}
          </div>
          <span className={styles.note}>Level 1 is 3rd grade reading, and Level 2 is 4th grade. Mix has both.</span>
        </section>
      </div>

      <div className={styles.side}>
        {/* 3. the kinds of question: at least one stays on */}
        <section className={styles.part}>
          <h3 id="race-asks" className={styles.label}>
            Questions
          </h3>
          <div className={styles.asks} role="group" aria-labelledby="race-asks" data-shot="race-asks">
            {ASKS.map(ask => {
              const on = setup.asks.includes(ask.kind);
              return (
                <span key={ask.kind} className={styles.pick}>
                  {/* on is the picked look, as every pick here; no check mark, so
                      "Supporting details" fits its column on the 1024 iPad */}
                  <ChunkyButton
                    aria-pressed={on}
                    data-shot="race-ask"
                    data-ask={ask.kind}
                    onClick={() => change(toggleAsk(setup, ask.kind))}
                  >
                    {ask.name}
                  </ChunkyButton>
                  <span className={styles.note}>{ask.note}</span>
                </span>
              );
            })}
          </div>
        </section>

        {/* 4. how long the race is: it takes the place of 20 a play */}
        <section className={cx(styles.part, styles.inline)}>
          <h3 id="race-length" className={styles.label}>
            Race length
          </h3>
          <div className={styles.row} role="group" aria-labelledby="race-length" data-shot="race-length">
            {LENGTHS.map(length => (
              <ChunkyButton
                key={length.id}
                aria-pressed={setup.length === length.id}
                aria-label={`${length.name}: ${length.spaces} spaces`}
                data-shot="race-length-pick"
                onClick={() => change({ ...setup, length: length.id })}
              >
                {length.name} <span className={styles.small}>· {length.spaces}</span>
              </ChunkyButton>
            ))}
          </div>
        </section>

        {/* 5. what the river's spaces do, and the hot streak (GAME-10c) */}
        <ul className={styles.key} aria-label="The river’s spaces" data-shot="race-key">
          <li>{SPACE_PICTURE.star} ahead 2</li>
          <li>{SPACE_PICTURE.rocket} ahead 3</li>
          <li>{SPACE_PICTURE.box} a surprise</li>
          <li>{SPACE_PICTURE.whirl} back 1</li>
          <li>🔥 3 first tries in a row: 2 more</li>
        </ul>

        <ChunkyButton
          variant="action"
          size={64}
          icon="play"
          data-shot="race-go"
          onClick={() => {
            soundManager.playPop();
            onStart(setup);
          }}
        >
          Start the race!
        </ChunkyButton>
      </div>
    </div>
  );
};
