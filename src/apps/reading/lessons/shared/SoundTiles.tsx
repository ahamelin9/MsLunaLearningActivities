import React, { useState } from 'react';
import { soundManager } from '@/utils/audio';
import { pronunciation } from '@/utils/pronunciation';
import { dataState } from '@/utils/cx';
import styles from './SoundTiles.module.scss';

interface SoundTilesProps {
  tiles: { text: string; spokenSound: string }[];
  /** the tile a child is changing, and whether its new letter is in (CUR-33) */
  change?: number;
  changed?: boolean;
}

/** A word in its letters, one tile a sound; a tap says the tile's sound. */
export const SoundTiles: React.FC<SoundTilesProps> = ({ tiles, change, changed = false }) => {
  const [active, setActive] = useState<number | null>(null);

  const playSound = (index: number) => {
    soundManager.playLetterTap();
    setActive(index);
    pronunciation.speakLetterSound(tiles[index].spokenSound, { onEnd: () => setActive(null) });
  };

  return (
    <div className={styles.tiles}>
      {tiles.map((tile, i) => (
        <button
          key={`${tile.text}-${i}`}
          className={styles.tile}
          data-shot="sound-tile"
          data-state={dataState(change === i && (changed ? 'right' : 'change'), active === i && 'active')}
          onClick={() => playSound(i)}
          title="Hear this sound"
        >
          {/* letters only: a phonetic symbol like /æ/ means nothing to a child; the tile says its sound */}
          {tile.text}
        </button>
      ))}
    </div>
  );
};
