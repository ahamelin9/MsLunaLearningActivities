import React, { useState } from 'react';
import type { GameApi } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { Choice } from '@/components/kit';
import { Frame, Hear, PrepMark, solve, useAsk, type Said } from './Frame';
import { ASKS, IS_HERE, LOOK_AFTER, NOT_HERE } from './lines';
import type { HereRound } from './rounds';
import styles from './IsItHere.module.scss';

/** The two answers, always in this order. */
export const HERE_ANSWERS = [
  { yes: true, name: 'Yes, it’s a preposition' },
  { yes: false, name: 'No, not here' }
] as const;

/**
 * Level 5 (GAME-22f), 3rd & 4th's hardest: a sentence with one word boxed, a
 * preposition here or not. The same words come in both jobs. A miss asks what
 * comes right after the word; once it's solved, the reason is given and a
 * preposition's phrase is marked. It may be taken out (Alex, 2026-12-25): see
 * GRADE_LEVELS in rounds.ts.
 */
export const IsItHere: React.FC<{ round: HereRound; api: GameApi }> = ({ round, api }) => {
  const { text, words, marked, why } = round.here;
  const touch = useAsk(round);
  const [missed, setMissed] = useState(false);
  const [solved, setSolved] = useState(false);
  const reason = why ? NOT_HERE[why] : IS_HERE;

  const pick = (yes: boolean) => {
    const right = yes === !why;
    if (api.locked || solved || (missed && !right)) return;
    touch();
    if (right) {
      setSolved(true);
      solve(round, api, text, reason);
      return;
    }
    soundManager.playLetterTap();
    setMissed(true);
    api.answer({ correct: false, lunaLine: LOOK_AFTER.text });
  };

  const said: Said | undefined = solved ? { tone: 'right', text: reason.text } : missed ? { tone: 'missed', text: LOOK_AFTER.text } : undefined;
  const after = words.slice(marked + 1).join(' ');
  // the word's own punctuation stays outside its box
  const [, word, end] = /^(.*?)([.,!?]?)$/.exec(words[marked])!;

  return (
    <Frame
      round={round}
      api={api}
      ask={ASKS[5].ask}
      how={ASKS[5].how}
      said={said}
      solved={solved}
      hear={<Hear text={text} label="Hear the sentence" onHear={touch} words />}
    >
      <p className={styles.sentence} data-shot="mochi-sentence">
        {words.slice(0, marked).join(' ')} <PrepMark part={solved && !why ? 'prep' : 'asked'}>{word}</PrepMark>
        {end} {solved && !why ? <span className={styles.phrase}>{after}</span> : after}
      </p>
      <div className={styles.answers}>
        {HERE_ANSWERS.map(({ yes, name }) => {
          const right = yes === !why;
          return (
            <Choice
              key={name}
              kind="phrase"
              mark
              className={styles.answer}
              state={missed && !right ? 'wrong' : solved ? (right ? 'right' : 'faded') : 'idle'}
              aria-disabled={(missed && !right) || solved || undefined}
              data-shot="mochi-way"
              onClick={() => pick(yes)}
            >
              {name}
            </Choice>
          );
        })}
      </div>
    </Frame>
  );
};
