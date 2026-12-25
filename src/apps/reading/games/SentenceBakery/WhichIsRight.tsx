import React, { useState } from 'react';
import type { GameApi } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { Choice } from '@/components/kit';
import { Counter } from './Bakery';
import { ALL_THREE, WHATS_WRONG, WHICH_ONE } from './lines';
import { Miswritten, WhatsWrong } from './Part/Part';
import type { Round, Spelling } from './rounds';
import { SentenceBaked, Shop, bakeSentence, type Said } from './Shop';
import { useOpening } from './useOpening';
import styles from './WhichIsRight.module.scss';

/**
 * Which is right? (GAME-23e), the bakery's third way to play: one sentence
 * written three ways on the counter, one right and two with different mistakes.
 * A wrong pick turns red and stays, its mistake marked and named in that
 * part's colour (GAME-23h) and said in the line, and can't be picked again. Solved, the right one stays, green, with the
 * batch and "Next sentence".
 */
export const WhichIsRight: React.FC<{ round: Round; api: GameApi }> = ({ round, api }) => {
  const { sentence, spellings } = round;
  const touch = useOpening(api, sentence.text, WHICH_ONE);
  const [wrong, setWrong] = useState<Spelling[]>([]);
  const [solved, setSolved] = useState(false);

  const pick = (spelling: Spelling) => {
    if (api.locked || solved || wrong.includes(spelling)) return;
    touch();
    if (!spelling.mistake) {
      setSolved(true);
      bakeSentence(round, api, sentence.text);
      return;
    }
    soundManager.playLetterTap();
    setWrong([...wrong, spelling]);
    api.answer({ correct: false, lunaLine: WHATS_WRONG[spelling.mistake].text, hint: [ALL_THREE] });
  };

  const last = wrong.at(-1)?.mistake;
  const said: Said = solved
    ? { tone: 'right', text: 'That’s the right way!' }
    : last
      ? { tone: 'missed', text: WHATS_WRONG[last].text }
      : { text: WHICH_ONE.text };

  return (
    <Shop round={round} api={api} said={said} hear={sentence.text} onHear={touch}>
      <Counter>
        <div className={styles.ways} data-shot="bakery-ways">
          {spellings.map(spelling => {
            const isWrong = wrong.includes(spelling);
            if (solved && spelling.mistake) return null;
            return (
              <Choice
                key={spelling.text}
                kind="phrase"
                className={styles.way}
                state={solved ? 'right' : isWrong ? 'wrong' : 'idle'}
                aria-disabled={isWrong || solved || undefined}
                data-shot="bakery-way"
                onClick={() => pick(spelling)}
              >
                <span className={styles.text}>
                  <span className={styles.written} data-shot="bakery-written">
                    {isWrong ? <Miswritten text={sentence.text} mistake={spelling.mistake!} /> : spelling.text}
                  </span>
                  {isWrong && <WhatsWrong mistake={spelling.mistake!} />}
                </span>
              </Choice>
            );
          })}
          {solved && <SentenceBaked round={round} api={api} />}
        </div>
      </Counter>
    </Shop>
  );
};
