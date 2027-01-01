import React, { useMemo } from 'react';
import type { HearSoundsQuestion } from '@/types/reading';
import type { GameApi } from '../../engine/types';
import { shuffle } from '../../engine/content';
import { soundManager } from '@/utils/audio';
import { pronunciation, splitPhonics } from '@/utils/pronunciation';
import { ChunkyButton, Choice, ListenCue } from '@/components/kit';
import { choiceState, useAnswer, usePrompt } from '../shared/lessonHooks';
import kit from '../shared/LessonKit.module.scss';

/**
 * The sounds in a word, by ear (CUR-32): put them together, or find the picture
 * that starts with one, ends with it or has it in the middle. Nothing is
 * written, not even the picture's name, until it's found. For one sound Luna
 * names the pictures too, since a child can't hear a sound in a word they
 * don't know; for a whole word that would be telling.
 */
export const HearSounds: React.FC<{ question: HearSoundsQuestion; api: GameApi }> = ({ question, api }) => {
  const options = useMemo(() => shuffle(question.options), [question.options]);
  const { solved, wrongId, revealed, choose } = useAnswer(api, question.hint);

  const sayPrompt = () =>
    pronunciation.speakSequence([
      ...splitPhonics(question.speechPrompt ?? question.prompt),
      ...(question.ask === 'blend' ? [] : options.map(o => ({ word: o.word })))
    ]);
  usePrompt(sayPrompt, api);

  return (
    <div className={kit.lesson}>
      <ListenCue
        state={solved ? 'found' : 'waiting'}
        kind="word"
        answer={question.word}
        onClick={() => {
          soundManager.playLetterTap();
          pronunciation.speakSequence(question.sounds.map(sound => ({ sound })));
        }}
      />
      <ChunkyButton variant="prompt" icon="speaker" onClick={sayPrompt}>
        {question.prompt}
      </ChunkyButton>

      <div className={kit.choices}>
        {options.map(option => (
          <Choice
            key={option.id}
            kind="picture"
            data-shot="lesson-choice"
            state={choiceState(option.id, option.isCorrect, wrongId, solved, revealed)}
            onClick={() => choose(option.id, option.isCorrect, [{ word: option.word }])}
            aria-label={option.word}
            caption={solved ? option.word : undefined}
          >
            {option.imageEmoji}
          </Choice>
        ))}
      </div>
    </div>
  );
};
