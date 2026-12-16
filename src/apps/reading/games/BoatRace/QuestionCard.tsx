import React from 'react';
import type { MainIdeaChoice } from '@/data/grade34/mainIdea';
import { dataState } from '@/utils/cx';
import { Choice, ChunkyButton, type ChoiceState } from '@/components/kit';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { askOf, type DetailPick, type Question } from './race';
import { QUESTION } from './lines';
import styles from './QuestionCard.module.scss';

/** Where a question stands: its misses, the hint, what's crossed out or picked, and how it ended. */
export interface AskState {
  /** misses so far: two, and the answer shows */
  misses: number;
  /** the hint was used (once a question; it ends the hot streak) */
  hinted: boolean;
  /** greyed out: a wrong choice tapped, or the one the hint crossed out */
  crossed: string[];
  /** the wrong one wobbling now */
  wrong: string[];
  /** Supporting details: the sentences picked, two at most */
  picked: string[];
  /** how it ended: right (the boat may move), or shown after the second miss */
  ended: 'right' | 'shown' | null;
}

export const FRESH_ASK: AskState = { misses: 0, hinted: false, crossed: [], wrong: [], picked: [], ended: null };

interface QuestionCardProps {
  question: Question;
  ask: AskState;
  /** the race in miniature, at the top */
  race: React.ReactNode;
  /** whose turn it is, before the question */
  lead: React.ReactNode;
  /** how the answer went, in green or red, in the tag's place beside whose turn (GAME-14) */
  verdict?: React.ReactNode;
  /** what a move just won or lost, popping up at the card's foot over the answers, done with by then, clear of the map and a box's prize (GAME-14) */
  popUp?: React.ReactNode;
  /** once it's answered: "Move my boat 2!" (then what the boat is doing), or "Next player", in place of Hint and Read it to me */
  result: React.ReactNode;
  /** answers can't be tapped now (a line is being said, the boat is moving) */
  locked: boolean;
  onChoose: (choice: MainIdeaChoice) => void;
  onPick: (detail: DetailPick) => void;
  onCheck: () => void;
  onSentence: (sentence: { text: string; odd: boolean }) => void;
  onHint: () => void;
  onRead: () => void;
}

/**
 * The question (GAME-10a, GAME-10b), as hers, straight on the stage: the race
 * in miniature, and beside it whose turn and a tag with the kind (every
 * kind moves 1 since GAME-10e, so no worth), over Hint and Read it to me; the question across the whole
 * width, loud and clear; then by its kind the passage and four
 * choices (Main idea, Best title), the main idea and four sentences to pick
 * two of (Supporting details), or the passage with a sentence that doesn't
 * belong, to tap (Off-topic sentence). The passage never shows its title:
 * its title is one of the answers. Once it's answered, "Move my boat" takes
 * the place of Hint and Read it to me, and the boat moves on the map
 * right there (Alex, 2026-12-08: "see the animation of it moving right
 * away rather than in another screen").
 */
export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  ask,
  race,
  lead,
  verdict,
  popUp,
  result,
  locked,
  onChoose,
  onPick,
  onCheck,
  onSentence,
  onHint,
  onRead
}) => {
  const { kind, passage } = question;
  const def = askOf(kind);
  const over = ask.ended !== null;

  // Main idea and Best title: a choice's state
  const choiceState = (choice: MainIdeaChoice): ChoiceState => {
    if (ask.wrong.includes(choice.text)) return 'wrong';
    if (ask.ended === 'right') return choice.kind === 'right' ? 'right' : 'faded';
    if (ask.ended === 'shown') return choice.kind === 'right' ? 'revealed' : 'faded';
    if (ask.crossed.includes(choice.text)) return 'faded';
    return 'idle';
  };

  // Supporting details: a sentence's state
  const detailState = (detail: DetailPick): ChoiceState => {
    if (ask.wrong.includes(detail.text)) return 'wrong';
    if (ask.ended === 'right') return detail.supports ? 'right' : 'faded';
    if (ask.ended === 'shown') return detail.supports ? 'revealed' : 'faded';
    if (ask.crossed.includes(detail.text)) return 'faded';
    if (ask.picked.includes(detail.text)) return 'picked';
    return 'idle';
  };

  // Off-topic sentence: a sentence's state, as a game piece (components.md)
  const sentenceState = (sentence: { text: string; odd: boolean }) => {
    if (ask.wrong.includes(sentence.text)) return 'wrong';
    if (ask.ended === 'right' && sentence.odd) return 'right';
    if (ask.ended === 'shown' && sentence.odd) return 'revealed';
    if (ask.crossed.includes(sentence.text)) return 'crossed';
    return undefined;
  };

  return (
    <div className={styles.card} data-shot="race-card" data-ask={kind}>
      <div className={styles.top}>
        <div className={styles.race}>{race}</div>
        {/* one width beside the map, whatever it holds, so the map never stretches under a boat */}
        <div className={styles.aside}>
          <div className={styles.pills}>
            {lead}
            {/* how the answer went takes the kind's place, in a row that keeps
                its height for it (GAME-14); once it's answered without one, the
                kind gives way to the move, keeping its room so nothing jumps */}
            {verdict ?? (
              <span
                className={styles.tag}
                data-shot={over ? undefined : 'race-tag'}
                data-gone={over || undefined}
                aria-hidden={over || undefined}
              >
                {def.name}
              </span>
            )}
          </div>
          <span className={styles.side} data-shot="race-side">
            {over ? (
              result
            ) : (
              <>
                <ChunkyButton variant="quiet" icon="lightbulb" data-shot="race-hint" disabled={ask.hinted || locked} onClick={onHint}>
                  Hint
                </ChunkyButton>
                <ChunkyButton variant="prompt" icon="speaker" data-shot="read-to-me" onClick={onRead}>
                  Read it to me
                </ChunkyButton>
              </>
            )}
          </span>
        </div>
      </div>

      {/* what's asked, loud and clear across the whole width */}
      <StagePrompt className={styles.question} data-shot="race-question">
        {QUESTION[kind].text}
      </StagePrompt>

      {(kind === 'about' || kind === 'title') && (
        <>
          <p className={styles.passage} data-shot="race-passage">
            {passage.lines.map(l => l.text).join(' ')}
          </p>
          <div className={styles.choices} data-shot="race-choices">
            {question.choices.map(choice => (
              <Choice
                key={choice.text}
                kind="phrase"
                className={styles.choice}
                state={choiceState(choice)}
                data-shot="race-choice"
                data-choice={choice.kind}
                onClick={() => !locked && onChoose(choice)}
              >
                {choice.text}
              </Choice>
            ))}
          </div>
        </>
      )}

      {kind === 'details' && (
        <>
          {/* the main idea in its box, without the passage */}
          <div className={styles.idea} data-shot="race-main-idea">
            <span className={styles.ideaLabel}>Main idea</span>
            <p className={styles.ideaText}>{passage.mainIdea.text}</p>
          </div>
          <div className={styles.choices} data-shot="race-choices">
            {question.details.map(detail => (
              <Choice
                key={detail.text}
                kind="phrase"
                className={styles.detail}
                state={detailState(detail)}
                aria-pressed={ask.picked.includes(detail.text)}
                data-shot="race-detail"
                data-detail={detail.kind}
                onClick={() => !locked && onPick(detail)}
              >
                {detail.text}
              </Choice>
            ))}
          </div>
          {!over && (
            <ChunkyButton variant="action" icon="check" className={styles.check} data-shot="race-check" disabled={locked} onClick={onCheck}>
              Check
            </ChunkyButton>
          )}
        </>
      )}

      {kind === 'offTopic' && (
        // every sentence can be tapped: game pieces, in the state roles
        <p className={styles.passage} data-shot="race-passage">
          {question.sentences.map((sentence, i) => (
            <React.Fragment key={sentence.text}>
              {i > 0 && ' '}
              <button
                type="button"
                className={styles.sentence}
                data-shot="race-sentence"
                data-odd={sentence.odd || undefined}
                data-state={dataState(sentenceState(sentence))}
                disabled={over || ask.crossed.includes(sentence.text)}
                onClick={() => !locked && onSentence(sentence)}
              >
                {sentence.text}
              </button>
            </React.Fragment>
          ))}
        </p>
      )}

      {/* what a move won or lost pops up at the foot, over the answers, which
          are done with by then: clear of the map and a box's prize (GAME-14) */}
      {popUp}
    </div>
  );
};
