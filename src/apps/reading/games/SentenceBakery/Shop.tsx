import React, { type ReactNode, type Ref } from 'react';
import type { GameApi } from '../../engine/types';
import { pronunciation } from '@/utils/pronunciation';
import { dataState } from '@/utils/cx';
import { ChunkyButton, Verdict } from '@/components/kit';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { Awning, BatchRow } from './Bakery';
import { FRESH } from './lines';
import { PartTag } from './Part/Part';
import { BATCH, batchAt, putInBake, type Mistake, type Round } from './rounds';
import { bakeTreat } from './save';
import { Tracker, type FixStep } from './Tracker';
import { Treat } from './Treat/Treat';
import { treatOf } from './treats';
import styles from './Shop.module.scss';

/** Build & fix's two parts, by the names on its steps. */
const PART_NAMES: Record<Mistake, string> = { capital: 'Capital', spaces: 'Spaces', end: 'End mark' };

/** What the line over the counter says: what to do, or how the last tap went. */
export interface Said {
  tone?: 'right' | 'missed';
  text: string;
  /** smaller, under it */
  more?: string;
  /** what a miss is about, named over it in its colour (GAME-23h) */
  part?: Mistake;
}

interface ShopProps {
  round: Round;
  api: GameApi;
  said: Said;
  /** the sentence "Hear it" reads */
  hear: string;
  onHear: () => void;
  /** Build & fix's three steps along the top */
  step?: FixStep;
  /** the line has the stage to itself: the rest is dimmed until it's read (GAME-23d) */
  alone?: boolean;
  /** how big the cookies are, by how long the sentence is (cookieSize) */
  wide?: string;
  narrow?: string;
  rootRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/**
 * The shop a round is played in, the same for every way to play (GAME-23c):
 * the awning, the batch, the picture with the line and "Hear it", and under
 * them the round's own part.
 */
export const Shop: React.FC<ShopProps> = ({ round, api, said, hear, onHear, step, alone, wide, narrow, rootRef, children }) => (
  <GameSurface
    ref={rootRef}
    className={styles.shop}
    data-way={round.way}
    data-wide={wide}
    data-narrow={narrow}
    data-state={dataState(alone && 'alone')}
    data-shot="bakery-round"
  >
    <Awning />
    <div className={styles.head}>
      {step !== undefined && <Tracker step={step} />}
      <BatchRow bake={round.bake} at={api.ctx.roundIndex} />
    </div>

    <div className={styles.scene}>
      <span className={styles.picture} aria-hidden="true">
        {round.sentence.emoji}
      </span>
      <div className={styles.said} data-shot="bakery-said">
        {said.tone ? (
          <Verdict key={`${api.attempts}-${said.text}`} tone={said.tone}>
            {said.part && (
              <span className={styles.about}>
                <PartTag part={said.part} small>
                  {PART_NAMES[said.part]}
                </PartTag>
              </span>
            )}
            {said.text}
          </Verdict>
        ) : (
          <StagePrompt>
            {said.text}
            {said.more && <span className={styles.more}>{said.more}</span>}
          </StagePrompt>
        )}
      </div>
      <ChunkyButton
        variant="prompt"
        icon="speaker"
        className={styles.hear}
        data-shot="bakery-hear"
        onClick={() => {
          onHear();
          pronunciation.speakSentence(hear);
        }}
      >
        Hear it
      </ChunkyButton>
    </div>

    {children}
  </GameSurface>
);

/**
 * The round is right: its sentence joins the batch, the fifth bakes a treat,
 * and Luna reads the sentence whole. It then waits for "Next sentence".
 */
export function bakeSentence({ bake }: Round, api: GameApi, text: string) {
  putInBake(bake, { text, first: api.attempts === 0 });
  const treat = bake.done.length % BATCH === 0 ? bakeTreat() : undefined;
  if (treat) bake.treats.push(treat.id);
  api.report(bake);
  api.answer({ correct: true, waits: true, say: [{ text }], lunaLine: treat && FRESH[treat.id].text });
}

/** On the counter once a sentence is built: how the batch stands, its treat when it's done, and on to the next. */
export const SentenceBaked: React.FC<{ round: Round; api: GameApi }> = ({ round: { bake }, api }) => {
  const baked = api.ctx.roundIndex + 1;
  const left = Math.ceil(baked / BATCH) * BATCH - baked;
  const treat = left === 0 ? treatOf(bake.treats[batchAt(baked - 1) - 1]) : undefined;
  return (
    <div className={styles.baked} data-shot="bakery-baked">
      {treat && <Treat treat={treat} className={styles.treat} />}
      <p className={styles.bakedLine}>
        {treat ? (
          <>
            Fresh from the oven:
            <strong className={styles.treatName}>{treat.name}!</strong>
          </>
        ) : (
          `${left} more to finish this batch.`
        )}
      </p>
      {api.won && (
        <ChunkyButton variant="action" size={64} iconAfter="arrow-right" data-shot="bakery-next" onClick={api.next}>
          {baked >= bake.size ? 'See what you baked' : 'Next sentence'}
        </ChunkyButton>
      )}
    </div>
  );
};
