import React, { useState } from 'react';
import type { StartProps } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { ChunkyButton } from '@/components/kit';
import { Awning } from './Bakery';
import { BakeryCase } from './BakeryCase';
import { BATCH, LENGTHS, SIZES, WAYS, type Length, type Setup, type Way } from './rounds';
import { bakerySave, keep, setupOf } from './save';
import { LENGTH_SAID, SIZE_SAID, WAY_SAID } from './lines';
import styles from './BakeryStart.module.scss';

/** How each way to play reads on its button, and the line under it. */
const WAY_NAMES: Record<Way, { name: string; note: string }> = {
  build: { name: 'Build it', note: 'Put the words in order' },
  fix: { name: 'Build & fix', note: 'Then fix the capital and the end' },
  which: { name: 'Which is right?', note: 'Find the one with no mistakes' }
};
/** How each length reads on its button, and the line under it. */
const LENGTH_NAMES: Record<Length, { name: string; note: string }> = {
  short: { name: 'Short', note: '3 or 4 words' },
  longer: { name: 'Longer', note: '5 or 6 words' },
  mix: { name: 'A mix', note: 'Some of each' }
};

interface PicksProps<T extends string | number> {
  question: string;
  options: readonly T[];
  picked: T;
  name: (option: T) => string;
  note: (option: T) => string;
  onPick: (option: T) => void;
  shot: string;
}

/** A question with its buttons in a row, what each means under it. */
function Picks<T extends string | number>({ question, options, picked, name, note, onPick, shot }: PicksProps<T>) {
  const id = `bakery-${shot}`;
  return (
    <section className={styles.part} data-part={shot}>
      <h3 id={id} className={styles.label}>
        {question}
      </h3>
      <div className={styles.options} role="group" aria-labelledby={id}>
        {options.map(option => (
          <span key={option} className={styles.option}>
            <ChunkyButton size={64} aria-pressed={picked === option} data-shot={id} onClick={() => onPick(option)}>
              {name(option)}
            </ChunkyButton>
            <span className={styles.note}>{note(option)}</span>
          </span>
        ))}
      </div>
    </section>
  );
}

/**
 * Sentence Bakery's start page (GAME-23c): the shop front with the bakery case
 * under its awning (GAME-23h), the way to play, how long the sentences are, how
 * many to bake, and Start. Each
 * pick is said when it's tapped and kept on the device.
 */
export const BakeryStart: React.FC<StartProps> = ({ onStart, say }) => {
  const [setup, setSetup] = useState<Setup>(() => setupOf(bakerySave()));

  const pick = (change: Partial<Setup>, said: string) => {
    soundManager.playLetterTap();
    keep(change);
    setSetup(setupOf(bakerySave()));
    say(said);
  };

  return (
    <div className={styles.start} data-shot="bakery-start">
      <Awning />
      <div className={styles.shopFront}>
        <BakeryCase front />
      </div>
      <div className={styles.picks}>
        <Picks
          shot="way"
          question="How do you want to play?"
          options={WAYS}
          picked={setup.way}
          name={way => WAY_NAMES[way].name}
          note={way => WAY_NAMES[way].note}
          onPick={way => pick({ way }, WAY_SAID[way].text)}
        />
        <div className={styles.pair}>
          <Picks
            shot="length"
            question="How long are the sentences?"
            options={LENGTHS}
            picked={setup.length}
            name={length => LENGTH_NAMES[length].name}
            note={length => LENGTH_NAMES[length].note}
            onPick={length => pick({ length }, LENGTH_SAID[length].text)}
          />
          <Picks
            shot="size"
            question="How many will you bake?"
            options={SIZES}
            picked={setup.size}
            name={size => `${size}`}
            note={size => `${size / BATCH} batches`}
            onPick={size => pick({ size }, SIZE_SAID[size].text)}
          />
        </div>

        <ChunkyButton
          variant="action"
          size={64}
          icon="play"
          data-shot="bakery-go"
          onClick={() => {
            soundManager.playPop();
            onStart(setup);
          }}
        >
          Start baking
        </ChunkyButton>
      </div>
    </div>
  );
};
