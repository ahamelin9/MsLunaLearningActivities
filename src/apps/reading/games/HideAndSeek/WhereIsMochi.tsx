import React, { useState } from 'react';
import type { GameApi } from '../../engine/types';
import { PLACES, THINGS, sentenceOf, whereOf, type Place } from '@/data/hideAndSeek';
import { soundManager } from '@/utils/audio';
import { Choice } from '@/components/kit';
import { Frame, Hear, PrepMark, quoted, solve, useAsk, type Said } from './Frame';
import { ASKS, IN_THAT_ONE, NOT_THERE, PLACE_TELLS } from './lines';
import { Scene } from './Mochi/Mochi';
import { spotKey, type PlaceRound } from './rounds';
import styles from './WhereIsMochi.module.scss';

/** "Mochi is behind the drum.", its preposition in colour. */
export const Where: React.FC<{ place: Place; the: string }> = ({ place, the }) => (
  <span>
    Mochi is <PrepMark>{PLACES[place]}</PrepMark> {the}.
  </span>
);

/**
 * Levels 1 and 2 (GAME-22c). Level 1: a picture, and three sentences the same
 * but for their preposition. Level 2: a sentence, and three pictures of the
 * same thing. One picked wrong shakes, turns red with a cross, stays marked,
 * and a line says why: where Mochi isn't, or where Mochi is in that picture.
 * Two wrong leave only the right one, so nothing ever points at it.
 */
export const WhereIsMochi: React.FC<{ round: PlaceRound; api: GameApi }> = ({ round, api }) => {
  const { level, spot, places } = round;
  const { thing, place } = spot;
  const { the } = THINGS[thing];
  const touch = useAsk(round);
  const [wrong, setWrong] = useState<Place[]>([]);
  const [solved, setSolved] = useState(false);
  const at = (p: Place) => ({ thing, place: p });

  const pick = (p: Place) => {
    if (api.locked || solved || wrong.includes(p)) return;
    touch();
    if (p === place) {
      setSolved(true);
      solve(round, api, sentenceOf(spot), PLACE_TELLS[place]);
      return;
    }
    soundManager.playLetterTap();
    setWrong([...wrong, p]);
    api.answer({ correct: false, lunaLine: (level === 1 ? NOT_THERE : IN_THAT_ONE)[spotKey(at(p))].text });
  };

  const last = wrong.at(-1);
  const said: Said | undefined = solved
    ? { tone: 'right', text: quoted(PLACE_TELLS[place]) }
    : last && { tone: 'missed', text: (level === 1 ? NOT_THERE : IN_THAT_ONE)[spotKey(at(last))].text };

  const answer = (p: Place) => ({
    mark: true,
    state: wrong.includes(p) ? ('wrong' as const) : solved ? (p === place ? ('right' as const) : ('faded' as const)) : ('idle' as const),
    'aria-disabled': wrong.includes(p) || solved || undefined,
    'data-shot': 'mochi-way',
    'data-place': p,
    onClick: () => pick(p)
  });

  return (
    <Frame
      round={round}
      api={api}
      ask={ASKS[level].ask}
      how={ASKS[level].how}
      said={said}
      solved={solved}
    >
      {level === 1 ? (
        <div className={styles.look}>
          <span className={styles.scene}>
            <Scene spot={spot} hidden />
          </span>
          <ul className={styles.ways}>
            {places.map(p => (
              <li key={p} className={styles.way}>
                <Choice kind="phrase" className={styles.sentence} {...answer(p)}>
                  <Where place={p} the={the} />
                </Choice>
                <Hear text={sentenceOf(at(p))} label="Hear this sentence" onHear={touch} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <p className={styles.read} data-shot="mochi-sentence">
            <Where place={place} the={the} />
            <Hear text={sentenceOf(spot)} label="Hear the sentence" onHear={touch} />
          </p>
          <div className={styles.pictures}>
            {places.map((p, i) => (
              <Choice key={p} kind="picture" className={styles.picture} aria-label={wrong.includes(p) || solved ? sentenceOf(at(p)) : `Picture ${i + 1}`} {...answer(p)}>
                <span className={styles.frame}>
                  <Scene spot={at(p)} hidden />
                </span>
                <span className={styles.caption}>{(wrong.includes(p) || (solved && p === place)) && whereOf(at(p))}</span>
              </Choice>
            ))}
          </div>
        </>
      )}
    </Frame>
  );
};
