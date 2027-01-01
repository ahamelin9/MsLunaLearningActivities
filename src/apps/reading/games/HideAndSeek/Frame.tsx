import React, { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { GameApi } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { pronunciation } from '@/utils/pronunciation';
import { Chip, ChunkyButton, Verdict } from '@/components/kit';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { friendOf } from './friends';
import { ASKS, COMES_OUT, SOMEONE, type Line } from './lines';
import { ComesOut, HidingPlace } from './Mochi/Mochi';
import { Paws } from './Paws';
import { PAWS, foundOf, type Round } from './rounds';
import { meetFriend, metBefore } from './save';
import styles from './Frame.module.scss';

/** How the last tap went, under the question; nothing until there's been one. */
export interface Said {
  tone: 'right' | 'missed';
  text: string;
}

/** A line that starts with the word it's about, that word in quotes: “Behind” tells where. */
export const quoted = (line: Line, word?: string) =>
  word ? line.text.replace(/^That (little )?word/, `“${word}”`) : line.text.replace(/^(.+?) tells/, '“$1” tells');

/** The preposition in its colour, its object in another (the bakery's part colours), or level 5's word, asked about and in neither. */
export const PrepMark: React.FC<{ children: ReactNode; part?: 'prep' | 'object' | 'asked' }> = ({ children, part = 'prep' }) => (
  <span className={styles.mark} data-part={part} data-shot="mochi-mark">
    {children}
  </span>
);

/** A speaker that reads one sentence, only when it's tapped. */
export const Hear: React.FC<{ text: string; label: string; onHear?: () => void; words?: boolean }> = ({ text, label, onHear, words }) => (
  <ChunkyButton
    variant={words ? 'prompt' : 'icon'}
    className={styles.hear}
    icon="speaker"
    aria-label={words ? undefined : label}
    data-shot="mochi-hear"
    onClick={() => {
      onHear?.();
      pronunciation.speakSentence(text);
    }}
  >
    {words ? 'Hear it' : undefined}
  </ChunkyButton>
);

/**
 * What to do, said the first time a level comes up in a play and never over a
 * child who has tapped something already: the round calls the function this
 * gives on every tap. She says what to do, never what's to be read. `question`
 * is a round's own, said every round (level 6).
 */
export function useAsk({ hunt, level }: Round, question?: Line): () => void {
  const touched = useRef(false);
  const [isNew] = useState(() => !hunt.asked.has(level));
  useEffect(() => {
    if (!isNew && !question) return;
    const id = window.setTimeout(() => {
      hunt.asked.add(level);
      if (touched.current) return;
      pronunciation.speakSequence(question ? [...(isNew ? [ASKS[level].ask] : []), question] : [ASKS[level].ask, ASKS[level].how]);
    }, 500);
    return () => window.clearTimeout(id);
  }, [hunt, isNew, level, question]);
  return useCallback(() => {
    touched.current = true;
  }, []);
}

/**
 * A question is answered: it leaves its paw print, the tenth brings a friend,
 * and Luna reads its sentence whole. It then waits for "Next".
 */
export function solve(round: Round, api: GameApi, sentence: string, tells: Line) {
  const { hunt } = round;
  hunt.done.push(foundOf(round, api.attempts === 0));
  const ten = hunt.done.length % PAWS === 0;
  if (ten) hunt.friends.push(meetFriend().id);
  api.report(hunt);
  api.answer({ correct: true, waits: true, say: [{ text: sentence }], lunaLine: ten ? SOMEONE.text : tells.text });
}

interface FrameProps {
  round: Round;
  api: GameApi;
  /** what to do, large, and how, smaller under it */
  ask: Line;
  how: Line;
  said?: Said;
  solved: boolean;
  /** level 4's steps, over the question */
  steps?: ReactNode;
  /** the speaker beside the question, where there's one sentence to read */
  hear?: ReactNode;
  children: ReactNode;
}

/**
 * The frame every question is asked in (GAME-22c): its level and the paw
 * prints, what to do, the question itself, and under it how the last tap went
 * and "Next". That last part keeps its height, so nothing above it moves. After
 * ten, whoever comes out takes the question's place, large (GAME-22g).
 */
export const Frame: React.FC<FrameProps> = ({ round, api, ask, how, said, solved, steps, hear, children }) => {
  const { hunt, level } = round;
  const at = api.ctx.roundIndex;
  const asked = at + 1;
  const [met, setMet] = useState(false);
  // who's hiding shows once the sentence has been read: a tap on their place says
  // its own line, and cutting the reading short would hold "Next" back
  const friend = api.won && asked % PAWS === 0 ? friendOf(hunt.friends[asked / PAWS - 1]) : undefined;
  const hideout = hunt.hideouts[Math.floor(at / PAWS)];
  const meeting = Boolean(friend && met);

  return (
    <GameSurface className={styles.frame} data-level={level} data-shot="mochi-round" data-state={solved ? 'solved' : undefined}>
      <div className={styles.head}>
        <span className={styles.level}>Level {level}</span>
        <Paws hunt={hunt} at={at} met={met} />
      </div>
      {steps}
      <div className={styles.asks}>
        <StagePrompt className={styles.ask}>
          {meeting ? 'Look who was hiding!' : ask.text}
          <span className={styles.how}>{meeting ? 'You can visit Mochi’s friends on the start page.' : how.text}</span>
        </StagePrompt>
        {!meeting && hear}
      </div>

      <div className={styles.question}>
        {friend && met ? (
          <p className={styles.met} data-shot="mochi-met" data-friend={friend.id}>
            <ComesOut at={hideout} friend={friend} className={styles.friend} />
            <span className={styles.who}>
              {metBefore(friend.id) ? 'Back for a visit!' : 'A new friend!'}
              <strong className={styles.name}>
                {friend.name} the {friend.kind}
              </strong>
              {friend.rare && <Chip variant={friend.rare === 'super' ? 'super-rare' : 'rare'}>{friend.rare === 'super' ? 'Super rare' : 'Rare'}</Chip>}
            </span>
          </p>
        ) : (
          children
        )}
      </div>

      <div className={styles.foot} data-shot="mochi-foot">
        {said && (
          <Verdict key={`${api.attempts}-${said.text}`} tone={said.tone} className={styles.said} data-shot="mochi-said">
            {said.text}
          </Verdict>
        )}
        {friend && !met && (
          <button
            type="button"
            className={styles.someone}
            data-shot="mochi-someone"
            onClick={() => {
              soundManager.playPop();
              setMet(true);
              api.say(COMES_OUT[friend.id].text, 'cheer');
            }}
          >
            <HidingPlace at={hideout} className={styles.hideout} />
            Someone is hiding! Tap to see who.
          </button>
        )}
        {api.won && (!friend || met) && (
          <ChunkyButton variant="action" size={64} iconAfter="arrow-right" data-shot="mochi-next" onClick={api.next}>
            {asked >= hunt.size ? 'See how you did' : 'Next'}
          </ChunkyButton>
        )}
      </div>
    </GameSurface>
  );
};
