import React, { useState } from 'react';
import type { GameApi } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { TapWords } from '@/components/kit';
import { Frame, Hear, quoted, solve, useAsk, type Said } from './Frame';
import { ASKS, NOT_PREPOSITION, OTHER_PART, TELLS, type Line } from './lines';
import type { StoryRound } from './rounds';
import styles from './LittleStory.module.scss';

/**
 * Level 6 (GAME-27; the teacher, 2027-01-01): a story of three short sentences
 * with four or five prepositions, and a question about one of them. Luna says
 * the question every round, and the story only when its speaker is tapped. A
 * miss says why, as at level 3, and another of the story's prepositions has a
 * line of its own. The right one glows only on the third miss. Once it's
 * solved she reads the sentence that answers it, not the whole story again.
 */
export const LittleStory: React.FC<{ round: StoryRound; api: GameApi }> = ({ round, api }) => {
  const { story, ask, phrase, sentence } = round.asked;
  const words = story.sentences.flat();
  const touch = useAsk(round, ask);
  const [wrong, setWrong] = useState<number[]>([]);
  const [glows, setGlows] = useState(false);
  const [solved, setSolved] = useState(false);
  const wasFound = (i: number) => solved && i >= phrase.prep && i <= phrase.object;
  const answer = TELLS[phrase.tells][words[phrase.prep].word.toLowerCase()];

  const whyNot = (i: number): Line => (words[i].tag === 'prep' ? OTHER_PART : NOT_PREPOSITION[words[i].tag]!);

  const tap = (i: number) => {
    if (api.locked || solved || wrong.includes(i)) return;
    touch();
    if (i !== phrase.prep) {
      soundManager.playLetterTap();
      setWrong([...wrong, i]);
      api.answer({ correct: false, lunaLine: whyNot(i).text, reveal: () => setGlows(true) });
      return;
    }
    setGlows(false);
    setSolved(true);
    solve(round, api, sentence.text, answer);
  };

  const last = wrong.at(-1);
  const said: Said | undefined = solved
    ? { tone: 'right', text: quoted(answer) }
    : last !== undefined
      ? { tone: 'missed', text: quoted(whyNot(last), words[last].word) + (glows ? ' Tap the one with the dashed edge.' : '') }
      : undefined;

  return (
    <Frame
      round={round}
      api={api}
      ask={ask}
      how={ASKS[6].how}
      said={said}
      solved={solved}
      hear={<Hear text={story.text} label="Hear the story" onHear={touch} words />}
    >
      <div className={styles.story} data-shot="mochi-story">
        {story.sentences.map((part, s) => {
          const from = story.sentences.slice(0, s).flat().length;
          return (
            <TapWords
              key={s}
              size="phrase"
              wordShot="mochi-word"
              onTap={at => !wasFound(from + at) && tap(from + at)}
              words={part.map(({ word, after }, at) => {
                const i = from + at;
                return {
                  text: word + after,
                  state: wasFound(i) ? 'found' : solved ? 'faded' : wrong.includes(i) ? 'wrong' : glows && i === phrase.prep ? 'revealed' : 'idle',
                  colour: !wasFound(i) ? undefined : i === phrase.prep ? 'blue' : 'soft'
                };
              })}
            />
          );
        })}
      </div>
    </Frame>
  );
};
