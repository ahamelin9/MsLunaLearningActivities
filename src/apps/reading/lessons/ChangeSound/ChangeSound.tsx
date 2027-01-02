import React, { useMemo } from 'react';
import type { ChangeSoundQuestion } from '@/types/reading';
import type { GameApi } from '../../engine/types';
import { pictureOf } from '@/data/lessonChoices';
import { shuffle } from '../../engine/content';
import { soundManager } from '@/utils/audio';
import { ChunkyButton, Choice, PaperCard } from '@/components/kit';
import { choiceState, useAnswer, usePrompt } from '../shared/lessonHooks';
import { SoundTiles } from '../shared/SoundTiles';
import kit from '../shared/LessonKit.module.scss';

/**
 * Change one letter, make a new word (CUR-33): "This says cat. Change the first
 * letter to make hat!" The word it starts from stands in its letters with its
 * picture, and the one to change is dashed. The new word is only heard, until
 * its letter goes in and its picture takes the old one's place.
 */
export const ChangeSound: React.FC<{ question: ChangeSoundQuestion; api: GameApi }> = ({ question, api }) => {
  const options = useMemo(() => shuffle(question.options), [question.options]);
  const { solved, wrongId, revealed, choose } = useAnswer(api, question.hint);

  const sayPrompt = () => soundManager.speak(question.speechPrompt ?? question.prompt);
  usePrompt(sayPrompt, api);

  const answer = question.options.find(o => o.isCorrect)!.letter;
  const tiles = solved ? question.tiles.map((t, i) => (i === question.at ? { text: answer, spokenSound: answer } : t)) : question.tiles;

  return (
    <div className={kit.lesson}>
      <PaperCard>
        <div className={kit.card}>
          <span className={kit.cardPicture} aria-hidden="true">{pictureOf(solved ? question.word : question.from)}</span>
        </div>
      </PaperCard>
      <SoundTiles tiles={tiles} change={question.at} changed={solved} />
      <ChunkyButton variant="prompt" icon="speaker" onClick={sayPrompt}>
        {question.prompt}
      </ChunkyButton>

      <div className={kit.choices}>
        {options.map(option => (
          <Choice
            key={option.id}
            data-shot="lesson-choice"
            state={choiceState(option.id, option.isCorrect, wrongId, solved, revealed)}
            onClick={() => choose(option.id, option.isCorrect, [option.isCorrect ? { word: question.word } : { sound: option.letter }])}
            aria-label={`letter ${option.letter}`}
          >
            {option.letter}
          </Choice>
        ))}
      </div>
    </div>
  );
};
