import React, { useEffect, useState } from 'react';
import type { GameApi, GameDef } from '../../engine/types';
import { deal } from '../../engine/deck';
import { ROUNDS_PER_PLAY } from '../../engine/practice';
import {
  WORLDS,
  answerIndex,
  askedKind,
  kindLines,
  kindsMetBy,
  type TrailSentence,
  type WordKind
} from '@/data/grade34/kindsOfWords';
import { pronunciation, type SpeechPart } from '@/utils/pronunciation';
import { Choice, ChunkyButton, PaperCard } from '@/components/kit';
import { afterMotion } from '@/utils/motion';
import { dataState } from '@/utils/cx';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { WORD_TRAIL_ID, finishWorld, worldsOpen } from './worldProgress';
import { Trail } from './Trail';
import styles from './WordTrail.module.scss';

// Word Trail (GAME-12a): kinds of words, for 3rd & 4th. Each world adds a
// kind (src/data/grade34/kindsOfWords.ts); a play walks one world's trail, a
// step for each right answer, to its landmark, and finishing it opens the
// next world. Two kinds of question: what kind of word the marked word is
// (the choices are the kinds met so far), or tap the word of a kind.

export interface Round {
  /** the world this play walks */
  worldIndex: number;
  sentence: TrailSentence;
  /** a "what kind" round's choices: the kinds met so far, in the order they came */
  choices: WordKind[];
}

/**
 * A play: the world it's in, from 0 (the one picked on the start screen; left
 * out, the newest open), its sentences dealt fresh each play.
 */
export function makeTrailRounds(count: number, worldIndex = worldsOpen() - 1): Round[] {
  const world = WORLDS[worldIndex];
  const choices = kindsMetBy(worldIndex);
  return deal(`word-trail:${world.id}`, world.sentences, count, s => s.text).map(sentence => ({ worldIndex, sentence, choices }));
}

/** The round's question, as said: "What kind of word is … runs?" or "Tap the verb." */
function question(sentence: TrailSentence): SpeechPart[] {
  const { ask } = sentence;
  return ask.type === 'what' ? [{ text: 'What kind of word is' }, { word: sentence.words[ask.index].word }] : [kindLines(ask.kind).tapThe];
}

/** How long Luna's line at the landmark gets before the done screen (it's longer than a cheer). */
const LANDMARK_DELAY_MS = 4000;

export const WordTrailPlay: React.FC<{ round: Round; api: GameApi }> = ({ round, api }) => {
  // whether this round has an answer yet: its opening question waits for none (BUG-28)
  const { answered } = api;
  const { sentence, worldIndex } = round;
  const world = WORLDS[worldIndex];
  const kind = askedKind(sentence);
  const target = answerIndex(sentence);
  const [solved, setSolved] = useState(false);
  // the wrong kind or word tapped, while it wobbles
  const [wrong, setWrong] = useState<WordKind | number | null>(null);
  // "show me" (FB-2): from the third miss the answer is marked as revealed
  const [shown, setShown] = useState(false);
  const last = api.ctx.roundIndex === api.ctx.totalRounds - 1;

  useEffect(() => {
    const t = window.setTimeout(() => {
      // not once the round has an answer: it would cut it off (BUG-28)
      if (!answered()) pronunciation.speakSequence(question(sentence));
    }, 500);
    return () => window.clearTimeout(t);
  }, [sentence, answered]);

  const win = () => {
    setSolved(true);
    let lunaLine: string | undefined;
    let delay = 2200;
    // the last step reaches the landmark: the world is finished, and the next opens
    if (last) {
      const opened = finishWorld(worldIndex + 1);
      lunaLine = (opened ? world.opened : world.reached).text;
      delay = LANDMARK_DELAY_MS;
    }
    // the word and its kind, said whole before Luna cheers (FB-1): "jumps … is a verb."
    api.answer({ correct: true, say: [{ word: sentence.words[target].word }, kindLines(kind).isA], lunaLine, delay });
  };

  const miss = (tapped: WordKind | number, say: SpeechPart[], hint: SpeechPart[]) => {
    // a wrong answer wobbles, and clears when its wobble ends (components.md)
    setWrong(tapped);
    afterMotion('emphasis', () => setWrong(null));
    api.answer({ correct: false, say, hint, reveal: () => setShown(true) });
  };

  const chooseKind = (choice: WordKind) => {
    if (api.locked || solved) return;
    if (choice === kind) win();
    else miss(choice, [kindLines(choice).said], [kindLines(kind).clue]);
  };

  const tapWord = (i: number) => {
    if (api.locked || solved) return;
    if (i === target) win();
    else miss(i, [{ word: sentence.words[i].word }], [kindLines(kind).tapClue]);
  };

  const ask = sentence.ask;
  const marked = ask.type === 'what' ? sentence.words[ask.index].word : '';

  return (
    <GameSurface>
      <Trail landmark={world.landmark} step={api.ctx.roundIndex} total={api.ctx.totalRounds} solved={solved} />

      <StagePrompt data-shot="trail-question">
        {ask.type === 'what' ? `What kind of word is “${marked}”?` : kindLines(ask.kind).tapThe.text}
      </StagePrompt>

      <PaperCard className={styles.card} data-shot="trail-sentence">
        {ask.type === 'what' ? (
          // the sentence to read, its word to name underlined
          <p className={styles.read}>
            {sentence.words.map((w, i) => (
              <React.Fragment key={i}>
                {i === ask.index ? (
                  <span className={styles.marked} data-state={solved ? 'right' : undefined} data-shot="trail-marked">
                    {w.word}
                  </span>
                ) : (
                  w.word
                )}
                {w.after}
                {i < sentence.words.length - 1 && ' '}
              </React.Fragment>
            ))}
          </p>
        ) : (
          // every word a piece to tap, in the one answer language
          <p className={styles.tiles}>
            {sentence.words.map((w, i) => (
              <span key={i} className={styles.tileSlot}>
                <button
                  type="button"
                  className={styles.tile}
                  data-shot="trail-word"
                  data-state={dataState(
                    wrong === i && 'wrong',
                    solved && (i === target ? 'right' : 'faded'),
                    !solved && shown && i === target && 'revealed'
                  )}
                  disabled={solved && i !== target}
                  onClick={() => tapWord(i)}
                >
                  {w.word}
                </button>
                {w.after && <span className={styles.after}>{w.after}</span>}
              </span>
            ))}
          </p>
        )}
        <ChunkyButton
          variant="prompt"
          icon="speaker"
          data-shot="read-to-me"
          onClick={() => pronunciation.speakSentence(sentence.text)}
          title="Hear the sentence"
        >
          Read it to me
        </ChunkyButton>
      </PaperCard>

      {ask.type === 'what' && (
        <div className={styles.choices}>
          {round.choices.map(choice => (
            <Choice
              key={choice}
              kind="word"
              state={
                wrong === choice
                  ? 'wrong'
                  : solved
                    ? choice === kind ? 'right' : 'faded'
                    : shown && choice === kind ? 'revealed' : 'idle'
              }
              aria-label={kindLines(choice).label}
              onClick={() => chooseKind(choice)}
            >
              {kindLines(choice).label}
            </Choice>
          ))}
        </div>
      )}
    </GameSurface>
  );
};

export const wordTrail: GameDef<Round> = {
  id: WORD_TRAIL_ID,
  title: 'Word Trail',
  emoji: '🧭',
  tagline: 'Name each kind of word to walk the trail.',
  objective: 'Names a word in a sentence as a noun, a verb, or an adjective, and finds the word of a kind in a sentence.',
  tag: 'Parts of speech',
  grades: ['grade34'],
  skill: 'reading',
  mission: 'Every word has a job. Name its kind, and we walk the trail!',
  roundsPerPlay: ROUNDS_PER_PLAY,
  shape: 'map',
  // a sentence to read; 3rd & 4th has no countdown (GAME-11), so this only
  // says what a round asks if it ever gets one
  timer: () => 'read',
  sticker: 'compass',
  // the world, picked on the start screen; one not open yet is locked
  startChoice: {
    label: 'Pick a world',
    options: () =>
      WORLDS.map((_, i) => ({ value: i + 1, label: `World ${i + 1}`, said: `World ${i + 1}`, locked: i + 1 > worldsOpen() })),
    // the newest world open
    initial: worldsOpen
  },
  makeRounds: ({ count, choice }) => makeTrailRounds(count, (choice ?? worldsOpen()) - 1),
  Play: WordTrailPlay
};
