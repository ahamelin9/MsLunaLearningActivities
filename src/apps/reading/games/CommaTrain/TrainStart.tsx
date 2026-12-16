import React, { useState } from 'react';
import type { StartProps } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { ChunkyButton } from '@/components/kit';
import type { LastComma } from './commaRules';
import { LEVELS, SENTENCES_PER_ROUND } from './rounds';
import { keep, trainSave, type TrainSave } from './save';
import { LAST_EITHER, LAST_NEEDED, LEVEL_SAID, WELCOME } from './lines';
import { ClassTrain, TicketsBar } from './ClassTrain';
import { Car, Engine } from './Train';
import styles from './TrainStart.module.scss';

/**
 * Comma Train's start screen (GAME-13a, GAME-13c), as hers, top to bottom:
 * a welcome line (GAME-13f); the tickets bar; "Commas in a series", the
 * rule with a small train and an example of each kind; "Pick a level", four cards, all open; the comma
 * before "and", needed or either way [ours: two buttons, the picked one
 * pressed, as Boat Race's picks]; "Start Level N!" and "10 sentences a
 * round"; and the class train. The level and the switch are kept on the
 * device. Luna says the game's mission as it opens (the shell), a level's
 * name and what it asks when it's picked, and the switch's choice.
 */
export const TrainStart: React.FC<StartProps> = ({ onStart, say, openKey }) => {
  const [save, setSave] = useState<TrainSave>(trainSave);

  const change = (next: Partial<TrainSave>) => {
    soundManager.playLetterTap();
    keep(next);
    setSave(trainSave());
  };

  const pickComma = (lastComma: LastComma) => {
    change({ lastComma });
    say((lastComma === 'needed' ? LAST_NEEDED : LAST_EITHER).text);
  };

  return (
    <div className={styles.start} data-shot="train-start">
      <p className={styles.welcome} data-shot="train-welcome">
        {WELCOME}
      </p>

      <div className={styles.tickets}>
        <TicketsBar />
      </div>

      {/* the rule, with a small train: its examples aren't any round's sentence */}
      <section className={styles.rule} aria-labelledby="train-rule" data-shot="train-rule">
        <span className={styles.ruleTrain} aria-hidden="true">
          <Engine className={styles.ruleEngine} />
          <Car tint={1} data-size="mini">
            {' '}
          </Car>
          <Car tint={2} data-size="mini">
            {' '}
          </Car>
        </span>
        <div className={styles.ruleWords}>
          <h3 id="train-rule" className={styles.label}>
            Commas in a series
          </h3>
          <p className={styles.ruleText}>
            When a sentence lists three or more things, put a comma after each thing except the last one. The last comma goes right before{' '}
            <strong>and</strong> or <strong>or</strong>.
          </p>
          <p className={styles.examples}>
            <span className={styles.example}>
              I see a cat<span className={styles.comma}>,</span> a dog<span className={styles.comma}>,</span> and a bird.
            </span>
            <span className={styles.example}>
              <span className={styles.small}>Only two things? No comma:</span> I see a cat and a dog.
            </span>
          </p>
        </div>
      </section>

      {/* every level open (hers) */}
      <section className={styles.part}>
        <h3 id="train-levels" className={styles.label}>
          Pick a level
        </h3>
        <div className={styles.levels} role="group" aria-labelledby="train-levels" data-shot="train-levels">
          {LEVELS.map((level, i) => (
            <span key={level.level} className={styles.pick}>
              <span className={styles.tag}>Level {level.level}</span>
              <ChunkyButton
                aria-pressed={save.level === level.level}
                aria-label={`Level ${level.level}, ${level.name}`}
                data-shot="train-level"
                onClick={() => {
                  change({ level: level.level });
                  say(LEVEL_SAID[i].text);
                }}
              >
                {level.name}
              </ChunkyButton>
              <span className={styles.note}>{level.note}</span>
            </span>
          ))}
        </div>
      </section>

      <section className={styles.part}>
        <h3 id="train-comma" className={styles.label}>
          Comma before “and” (the last comma)
        </h3>
        <div className={styles.row} role="group" aria-labelledby="train-comma" data-shot="train-comma">
          <ChunkyButton aria-pressed={save.lastComma === 'needed'} data-shot="train-comma-needed" onClick={() => pickComma('needed')}>
            Needed
          </ChunkyButton>
          <ChunkyButton aria-pressed={save.lastComma === 'either'} data-shot="train-comma-either" onClick={() => pickComma('either')}>
            Either way is fine
          </ChunkyButton>
        </div>
      </section>

      <div className={styles.go}>
        <ChunkyButton
          variant="action"
          size={64}
          icon="play"
          data-shot="train-go"
          onClick={() => {
            soundManager.playPop();
            onStart({ level: save.level, lastComma: save.lastComma });
          }}
        >
          Start Level {save.level}!
        </ChunkyButton>
        <span className={styles.note}>{SENTENCES_PER_ROUND} sentences a round</span>
      </div>

      {/* what tickets and a new car are: the power-up key (GAME-17), beside the comma switch */}
      {openKey && (
        <ChunkyButton icon="key" className={styles.key} data-shot="key-open-start" onClick={openKey}>
          See all power-ups!
        </ChunkyButton>
      )}

      <div className={styles.train}>
        <ClassTrain />
      </div>
    </div>
  );
};
