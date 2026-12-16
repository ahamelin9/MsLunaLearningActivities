import React, { useEffect, useRef, useState } from 'react';
import type { GameApi, GameDef } from '../../engine/types';
import { WORLDS, kindLines, plural, type WordKind } from '@/data/grade34/kindsOfWords';
import { pronunciation, type SpeechPart } from '@/utils/pronunciation';
import { afterMotion } from '@/utils/motion';
import { dataState } from '@/utils/cx';
import { Chip, Choice, ChunkyButton, Verdict } from '@/components/kit';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import {
  MOST_QUESTIONS,
  STOPS,
  WORD_QUEST_ID,
  dealTrip,
  finishWorld,
  keepStars,
  pickWorld,
  questSave,
  tripStars,
  type MissedWord,
  type Question,
  type TripResult
} from './quest';
import { GOT_IT, MISS_SHOWN, MISS_WHICH, NOT_THIS_TIME, SO_CLOSE, WALKS_ON, WHICH_ASK, YES } from './lines';
import { WorldMap } from './WorldMap';
import { QuestStart } from './QuestStart';
import { QUEST_KEY } from './questKey';
import { QUEST_HOW_TO } from './QuestHowTo';
import { TripReview, TripSummary, nextWorld } from './QuestEnd';
import styles from './WordQuest.module.scss';

/**
 * Word Quest (GAME-12a), as hers: one child walks a world's path of 8 stops,
 * a stop for each right answer, in at most 12 questions. Each question is
 * "What part of speech is …?" about a marked word, or "Tap the noun in this
 * sentence."; a miss says what to look at, and a second shows the answer and
 * the explorer stays put. Luna says what a kind is once a trip, the first time
 * it's answered (Alex, 2026-12-11), and again on a second miss. A whole trip is one round of the shell's: it ends at
 * the landmark, after the 12th question, or at End trip, on its own end
 * screen (QuestEnd.tsx).
 */
export interface Round {
  /** the world, from 0 */
  world: number;
  questions: Question[];
}

/** The world a trip walks: the one its start screen picked, else the one kept on the device. */
const worldOf = (setup: unknown): number => {
  const picked = (setup as { world?: unknown } | undefined)?.world;
  return typeof picked === 'number' && WORLDS[picked] ? picked : questSave().world;
};

export const makeTrip = (setup?: unknown): Round[] => {
  const world = worldOf(setup);
  // the world played is the one picked next time (after "Go to the next world" too)
  pickWorld(world);
  return [{ world, questions: dealTrip(world) }];
};

/** A question, as said: "What part of speech is … runs?" or "Tap the noun in this sentence." */
const asked = (q: Question): SpeechPart[] =>
  q.mode === 'which' ? [WHICH_ASK, { word: q.sentence.words[q.at].word }] : [kindLines(q.kind).tapThe];

/** How the question in hand stands: its misses, what's wobbling, what's greyed out, and how it ended. */
interface Ask {
  misses: number;
  /** a kind's button or a word's place, while it wobbles */
  wrong: WordKind | number | null;
  /** the kinds' buttons a miss greyed out */
  crossed: WordKind[];
  ended: 'right' | 'shown' | null;
}

const FRESH: Ask = { misses: 0, wrong: null, crossed: [], ended: null };

/** The first question waits this long, so it doesn't cut off the shell's start (BUG-28). */
const FIRST_ASK_MS = 500;
/** How long Luna's landmark line gets before the end screen. */
const FINISH_MS = 3200;

export const WordQuestPlay: React.FC<{ round: Round; api: GameApi }> = ({ round, api }) => {
  const { world, questions } = round;
  const def = WORLDS[world];
  const [index, setIndex] = useState(0);
  const [stop, setStop] = useState(0);
  const [hopping, setHopping] = useState(false);
  const [ask, setAsk] = useState<Ask>(FRESH);
  const [over, setOver] = useState(false);
  // each kind asked: right the first time, of how many; and the words to look at again
  const tally = useRef(new Map<WordKind, { right: number; asked: number }>());
  const missed = useRef<MissedWord[]>([]);
  // the kinds Luna has said what they are this trip: once each is enough
  // (Alex, 2026-12-11: "every time is a bit much")
  const explained = useRef(new Set<WordKind>());
  /** The kind's line the first time it's explained this trip, then nothing. */
  const firstTime = (line: string): string | undefined => {
    if (explained.current.has(q.kind)) return undefined;
    explained.current.add(q.kind);
    return line;
  };

  const q = questions[index];
  const word = q.sentence.words[q.at];
  const lines = kindLines(q.kind);
  const busy = api.locked || ask.ended !== null || over;

  // each question is said as it opens; the first only once the shell's start has had its say
  useEffect(() => {
    const id = window.setTimeout(
      // it waits while the power-up key is open (GAME-17)
      () => api.whenFree(() => (index > 0 || !api.answered()) && pronunciation.speakSequence(asked(q))),
      index === 0 ? FIRST_ASK_MS : 0
    );
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  /** The question is over: counted for its kind, and its word kept to look at again if it wasn't right the first time. */
  const count = (clean: boolean) => {
    const t = tally.current.get(q.kind) ?? { right: 0, asked: 0 };
    tally.current.set(q.kind, { right: t.right + (clean ? 1 : 0), asked: t.asked + 1 });
    if (!clean) missed.current = [...missed.current, { word: word.word, kind: q.kind, sentence: q.sentence.text }];
  };

  const right = () => {
    const clean = ask.misses === 0;
    count(clean);
    setAsk(a => ({ ...a, wrong: null, ended: 'right' }));
    setStop(s => Math.min(s + 1, STOPS));
    setHopping(true);
    // "Yes! … Max … is a noun.", then, the first time this trip, Luna says what a noun is
    api.tick({ say: [clean ? YES : GOT_IT, { word: word.word }, lines.isA], lunaLine: firstTime(lines.definition.text) });
  };

  const miss = (tapped: WordKind | number, said: SpeechPart) => {
    const misses = ask.misses + 1;
    setAsk(a => ({ ...a, misses, wrong: tapped }));
    // a wrong answer wobbles, then a wrong kind greys out (components.md)
    afterMotion('emphasis', () =>
      setAsk(a => ({ ...a, wrong: null, crossed: typeof tapped === 'string' ? [...a.crossed, tapped] : a.crossed }))
    );
    if (misses < 2) {
      // only the word tapped is said first: the shell takes no answer while its
      // `say` plays, so Luna's line comes after, whole, while the child tries again
      api.answer({ correct: false, say: [said], lunaLine: (q.mode === 'which' ? MISS_WHICH : lines.missTap).text });
      return;
    }
    // the second miss: the answer shows, and the explorer stays put
    count(false);
    setAsk(a => ({ ...a, misses, ended: 'shown' }));
    // it says what the kind is, so a right one later this trip needn't
    explained.current.add(q.kind);
    api.answer({ correct: false, say: [said, NOT_THIS_TIME, { word: word.word }, lines.isA], lunaLine: lines.shown.text });
  };

  const chooseKind = (kind: WordKind) => {
    if (busy || ask.crossed.includes(kind)) return;
    if (kind === q.kind) right();
    else miss(kind, kindLines(kind).said);
  };

  const tapWord = (i: number) => {
    if (busy) return;
    if (i === q.at) right();
    else miss(i, { word: q.sentence.words[i].word });
  };

  /** The trip is over: at the landmark, out of questions, or ended. */
  const finish = () => {
    if (over) return;
    setOver(true);
    const reached = stop >= STOPS;
    const questionsAsked = index + (ask.ended ? 1 : 0);
    const stars = tripStars(reached, questionsAsked);
    keepStars(world, stars);
    const opened = reached ? finishWorld(world) : null;
    const kinds = def.kinds.filter(k => tally.current.has(k));
    const result: TripResult = {
      world,
      reached,
      questions: questionsAsked,
      stops: stop,
      stars,
      tally: kinds.map(kind => ({ kind, ...tally.current.get(kind)! })),
      missed: missed.current,
      opened
    };
    const firstTry = result.tally.reduce((n, t) => n + t.right, 0);
    // 2 or 3 stars win a squishy, as hers wins an explorer; fewer win none (GAME-12d)
    api.report(result, { firstTry, asked: Math.max(1, questionsAsked), stars, squishy: stars >= 2 });
    api.answer({ correct: true, lunaLine: (reached ? def.reached : SO_CLOSE).text, delay: FINISH_MS });
  };

  const next = () => {
    if (stop >= STOPS || index + 1 >= MOST_QUESTIONS) {
      finish();
      return;
    }
    pronunciation.stop();
    setIndex(i => i + 1);
    setAsk(FRESH);
    setHopping(false);
  };

  const nextLabel = stop >= STOPS ? 'Reach the landmark!' : index + 1 >= MOST_QUESTIONS ? 'See how far you got' : 'Next question';
  const solved = ask.ended !== null;
  // how the answer went, in green or red where it is (GAME-14; screens.md,
  // rule 10): a right one says the explorer walked on, a first miss to try
  // again, and a second what it was
  const an = /^[aeiou]/.test(q.kind) ? 'an' : 'a';
  const went =
    ask.ended === 'right'
      ? { tone: 'right' as const, said: `${ask.misses === 0 ? YES.text : GOT_IT.text} “${word.word}” is ${an} ${q.kind}. ${WALKS_ON}` }
      : ask.ended === 'shown'
        ? { tone: 'missed' as const, said: `${NOT_THIS_TIME.text} “${word.word}” is ${an} ${q.kind}.` }
        : ask.misses > 0
          ? { tone: 'missed' as const, said: MISS_SHOWN }
          : null;

  // what's asked of the marked word, said with it on screen: "What part of speech is “smiled”?"
  const marked = (
    <span className={styles.askWord} data-state={ask.ended === 'right' ? 'right' : undefined} data-shot="quest-ask-word">
      {word.word}
    </span>
  );

  return (
    <GameSurface className={styles.surface}>
      {/* the world's picture, and under it the kinds' chips and End trip */}
      <div className={styles.side}>
        <div className={styles.picture}>
          <WorldMap world={world} at={stop} where="trip" hopping={hopping} reached={over && stop >= STOPS} />
        </div>
        <div className={styles.foot}>
          {/* each kind's chip says what it is */}
          <span className={styles.chips} data-shot="quest-chips">
            {def.kinds.map(kind => (
              <ChunkyButton
                key={kind}
                variant="prompt"
                icon="info"
                data-shot="quest-chip"
                aria-label={`What is ${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}?`}
                onClick={() => api.say(kindLines(kind).definition.text)}
              >
                {plural(kind)}
              </ChunkyButton>
            ))}
          </span>
          <ChunkyButton variant="quiet" className={styles.end} data-shot="quest-end" onClick={finish} disabled={over || api.locked}>
            End trip
          </ChunkyButton>
        </div>
      </div>

      {/* the question, its sentence and its answers */}
      <div className={styles.play}>
        <div className={styles.top}>
          {/* one chip for both, so "Read it to me" fits beside it on the 1024 iPad */}
          <span className={styles.counts} data-shot="quest-counts">
            <Chip variant="count">
              Question {index + 1} of {MOST_QUESTIONS} · Stop {stop} of {STOPS}
            </Chip>
          </span>
          <ChunkyButton
            variant="prompt"
            icon="speaker"
            data-shot="read-to-me"
            onClick={() => pronunciation.speakSequence([{ text: q.sentence.text }, { pause: 300 }, ...asked(q)])}
            title="Hear the sentence and the question"
          >
            Read it to me
          </ChunkyButton>
        </div>

        <StagePrompt className={styles.question} data-shot="quest-question" data-mode={q.mode}>
          {q.mode === 'which' ? <>What part of speech is {marked}?</> : lines.tapThe.text}
        </StagePrompt>

        {q.mode === 'which' ? (
          // the sentence to read, its word marked as in the question
          <p className={styles.sentence} data-shot="quest-sentence">
            {q.sentence.words.map((w, i) => (
              <React.Fragment key={i}>
                {i === q.at ? (
                  <span className={styles.marked} data-state={ask.ended === 'right' ? 'right' : undefined} data-shot="quest-marked">
                    {w.word}
                  </span>
                ) : (
                  w.word
                )}
                {w.after}
                {i < q.sentence.words.length - 1 && ' '}
              </React.Fragment>
            ))}
          </p>
        ) : (
          // every word a piece to tap
          <p className={styles.sentence} data-shot="quest-sentence" data-mode="tap">
            {q.sentence.words.map((w, i) => (
              <span key={i} className={styles.slot}>
                <button
                  type="button"
                  className={styles.tile}
                  data-shot="quest-word"
                  data-state={dataState(
                    ask.wrong === i && 'wrong',
                    ask.ended === 'right' && (i === q.at ? 'right' : 'faded'),
                    ask.ended === 'shown' && (i === q.at ? 'revealed' : 'faded')
                  )}
                  disabled={solved && i !== q.at}
                  onClick={() => tapWord(i)}
                >
                  {w.word}
                </button>
                {w.after && <span className={styles.mark}>{w.after}</span>}
              </span>
            ))}
          </p>
        )}

        {q.mode === 'which' && (
          // side by side, as hers, up to three across (an answer tall, the reading type)
          <div
            className={styles.choices}
            data-shot="quest-kinds"
            style={{ '--across': Math.min(q.choices.length, 3) } as React.CSSProperties}
          >
            {q.choices.map(kind => (
              <Choice
                key={kind}
                kind="phrase"
                data-shot="quest-kind"
                state={
                  ask.wrong === kind
                    ? 'wrong'
                    : ask.ended === 'right'
                      ? kind === q.kind ? 'right' : 'faded'
                      : ask.ended === 'shown'
                        ? kind === q.kind ? 'revealed' : 'faded'
                        : ask.crossed.includes(kind) ? 'faded' : 'idle'
                }
                disabled={ask.crossed.includes(kind) || (solved && kind !== q.kind)}
                onClick={() => chooseKind(kind)}
              >
                {kind}
              </Choice>
            ))}
          </div>
        )}

        {/* once it's answered: what it was, and the way on; the row keeps its room before */}
        <div className={styles.after} data-shot="quest-after">
          {went && (
            <Verdict key={went.said} tone={went.tone} className={styles.result} data-shot="quest-result">
              {went.said}
            </Verdict>
          )}
          {solved && (
            <>
              {/* it waits for "Yes! … is a noun.": the next question can't be answered while the shell still says it */}
              <ChunkyButton
                variant="action"
                size={64}
                iconAfter="arrow-right"
                className={styles.next}
                data-shot="quest-next"
                onClick={next}
                disabled={over || api.locked}
              >
                {nextLabel}
              </ChunkyButton>
            </>
          )}
        </div>
      </div>
    </GameSurface>
  );
};

export const wordQuest: GameDef<Round> = {
  id: WORD_QUEST_ID,
  title: 'Word Quest',
  emoji: '🧭',
  tagline: 'Name each word’s part of speech to reach the landmark.',
  objective:
    'Names the part of speech of a word in a sentence, and finds the word of a part of speech in a sentence: nouns, verbs and adjectives, then adverbs, pronouns, prepositions, conjunctions and interjections, a world for each (L.3.1a, L.4.1).',
  tag: 'Parts of speech',
  area: 'Grammar',
  // one simple sentence for each of its grades, on its Play Shelf tile (GAME-16)
  description: {
    grade34: 'Students name a word’s part of speech or tap the word that is one, from nouns and verbs to interjections.'
  },
  grades: ['grade34'],
  skill: 'reading',
  mission: 'Every word has a job. Name its part of speech, and your explorer walks on to the landmark!',
  // a trip is one round, however many questions it takes: up to 12 take the
  // place of 20 a play (Alex, 2026-12-08)
  roundsPerPlay: 1,
  // about five minutes a trip, for "about N min"
  roundSeconds: 300,
  shape: 'map',
  // no countdown: 3rd & 4th has none (GAME-11), and hers has no timer
  sticker: 'compass',
  Start: QuestStart,
  howTo: QUEST_HOW_TO,
  powerUps: QUEST_KEY,
  Summary: TripSummary,
  Review: TripReview,
  again: { same: 'Try again', change: 'Pick a world', next: nextWorld },
  noBar: true,
  // a squishy won joins the trip (GAME-12d, as hers); My Explorers is on the start screen (GAME-12e)
  squishyLabel: 'A new squishy joined you!',
  makeRounds: ({ setup }) => makeTrip(setup),
  Play: WordQuestPlay
};
