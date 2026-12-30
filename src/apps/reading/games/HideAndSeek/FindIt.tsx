import React, { useState } from 'react';
import type { GameApi } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { Choice, StepTracker, type TrackerStep } from '@/components/kit';
import { Frame, Hear, quoted, solve, useAsk, type Said } from './Frame';
import { AFTER_IT, ASKS, BEFORE_IT, LEADS_UP, NOT_PREPOSITION, OBJECT_ASK, STEP_TWO, TELLS, type Line } from './lines';
import type { WordRound } from './rounds';
import styles from './FindIt.module.scss';

/** Level 4's two steps, in the colours the words they find turn. */
export const TWO_STEPS: readonly TrackerStep[] = [
  { name: 'Find the preposition', colour: 'blue' },
  { name: 'Find its object', colour: 'purple' }
];

/** Why a word tapped isn't the one: by its kind, or by where it is. */
function whyNot({ sentence: { words, prep, object } }: WordRound, step: 1 | 2, i: number): Line {
  if (step === 1) return NOT_PREPOSITION[words[i].tag]!;
  if (i < prep) return BEFORE_IT;
  return i > object ? AFTER_IT : LEADS_UP[words[i].tag]!;
}

/**
 * Levels 3 and 4 (GAME-22d, GAME-22e): a sentence, each word a tile to tap.
 * Level 3 is done once its preposition is found; level 4 then asks for the
 * preposition's object, with the tracker over the question saying which step
 * this is, and step 2's misses its own. A word tapped wrong shakes, turns red
 * with a cross and stays marked, and a line says what that word does; the
 * right one glows only on the third miss.
 */
export const FindIt: React.FC<{ round: WordRound; api: GameApi }> = ({ round, api }) => {
  const { level, sentence } = round;
  const { words, prep, object, tells } = sentence;
  const touch = useAsk(round);
  const [step, setStep] = useState<1 | 2>(1);
  const [wrong, setWrong] = useState<number[]>([]);
  const [glows, setGlows] = useState(false);
  const [solved, setSolved] = useState(false);
  const target = step === 1 ? prep : object;

  const tap = (i: number) => {
    if (api.locked || solved || wrong.includes(i)) return;
    touch();
    if (i !== target) {
      soundManager.playLetterTap();
      setWrong([...wrong, i]);
      api.answer({ correct: false, lunaLine: whyNot(round, step, i).text, reveal: () => setGlows(true) });
      return;
    }
    setWrong([]);
    setGlows(false);
    if (level === 4 && step === 1) {
      setStep(2);
      api.tick({ fresh: true, lunaLine: STEP_TWO.text });
      return;
    }
    setSolved(true);
    solve(round, api, sentence.text, TELLS[tells][words[prep].word.toLowerCase()]);
  };

  const found = words[prep].word.toLowerCase();
  // on screen only: the word is on its tile already, and Luna says STEP_TWO
  const askObject = `Now tap the object of “${found}”.`;
  const prepFound = `Yes, “${found}” is the preposition!`;
  const { ask, how } = solved
    ? { ask: { text: level === 3 ? `You found the preposition!` : `You found them both!` }, how: ASKS[level].how }
    : step === 2
      ? { ask: { text: askObject }, how: OBJECT_ASK.how }
      : ASKS[level];

  const last = wrong.at(-1);
  const said: Said | undefined = solved
    ? { tone: 'right', text: quoted(TELLS[tells][found]) + (level === 4 ? ` Its object is “${words[object].word}”.` : '') }
    : last !== undefined
      ? { tone: 'missed', text: quoted(whyNot(round, step, last), words[last].word) + (glows ? ' Tap the one with the dashed edge.' : '') }
      : step === 2
        ? { tone: 'right', text: prepFound }
        : undefined;

  return (
    <Frame
      round={round}
      api={api}
      ask={ask}
      how={how}
      said={said}
      solved={solved}
      steps={level === 4 && <StepTracker steps={TWO_STEPS} at={solved ? 2 : step - 1} data-shot="mochi-steps" />}
      hear={<Hear text={sentence.text} label="Hear the sentence" onHear={touch} words />}
    >
      <div className={styles.words} data-shot="mochi-words">
        {words.map(({ word, after }, i) => {
          const isPrep = i === prep && (step === 2 || solved);
          const isObject = i === object && solved && level === 4;
          const inPhrase = solved && i > prep && i <= object;
          const isFound = isPrep || inPhrase;
          return (
            <Choice
              key={i}
              kind="word"
              mark
              className={styles.word}
              state={isFound ? 'found' : solved ? 'faded' : wrong.includes(i) ? 'wrong' : glows && i === target ? 'revealed' : 'idle'}
              colour={isPrep ? 'blue' : isObject ? 'purple' : inPhrase ? 'soft' : undefined}
              caption={isPrep ? 'preposition' : isObject ? 'object' : undefined}
              aria-disabled={isFound || wrong.includes(i) || undefined}
              data-shot="mochi-word"
              onClick={() => !isFound && tap(i)}
            >
              {word}
              {after}
            </Choice>
          );
        })}
      </div>
    </Frame>
  );
};
