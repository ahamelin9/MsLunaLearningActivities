import React, { useEffect, useState } from 'react';
import type { GameApi, GameDef } from '../../engine/types';
import { ROUNDS_PER_PLAY } from '../../engine/practice';
import { COMMA_LEVELS } from '@/data/grade34/commas';
import { soundManager } from '@/utils/audio';
import { pronunciation, type SpeechPart } from '@/utils/pronunciation';
import { Choice, ChunkyButton } from '@/components/kit';
import { afterMotion } from '@/utils/motion';
import { dataState } from '@/utils/cx';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import { commasOf, isRight, type Gap } from './commaRules';
import { roundsFor, type CommaRound, type PickRound, type TapRound } from './commaRounds';
import { COMMA_CAFE_ID, finishLevel, levelReached, levelsOpen } from './levelProgress';
import styles from './CommaCafe.module.scss';

// Comma Café (GAME-13a): commas in a list, for 3rd & 4th. Level 1 picks the
// sentence whose commas are right, of three; level 2 taps the gaps between
// the words to add them, then checks. The level is picked on the start
// screen. "Read it to me" is Luna saying the sentence with its commas, so
// her pauses tell where they go; a miss gets the same, spoken, from the
// second on, and from the third the answer is shown (FB-2), never before.

/** From the second miss, spoken and never shown: where commas go, then the sentence with its pauses. */
const hintFor = (round: CommaRound): SpeechPart[] => [
  { text: 'Commas go between the things in a list.' },
  { text: 'Listen for where I take a little breath.' },
  ...round.readAloud
];

/** What a level's last round says when it opens the next one. */
const LEVEL_OPENED = { lunaLine: 'You finished the level! The next one is open.', delay: 3200 };

/** The win: the sentence said whole, with its pauses, then Luna's cheer; a level's last round opens the next. */
function win(round: CommaRound, api: GameApi) {
  const last = api.ctx.roundIndex === api.ctx.totalRounds - 1;
  const opened = last && finishLevel(round.level);
  api.answer({ correct: true, say: round.readAloud, delay: 2000, ...(opened ? LEVEL_OPENED : {}) });
}

/** Level 1: three ways to write the sentence, one with its commas right. */
const PickPlay: React.FC<{ round: PickRound; api: GameApi }> = ({ round, api }) => {
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState<string | null>(null);
  // "show me" (FB-2): the right sentence glows from the third miss
  const [shown, setShown] = useState(false);
  const right = (option: string) => isRight(round.list, commasOf(option).commas);

  const choose = (option: string) => {
    if (api.locked || solved) return;
    if (right(option)) {
      setSolved(true);
      win(round, api);
      return;
    }
    // a wrong one wobbles, and clears when its wobble ends (components.md)
    setWrong(option);
    afterMotion('emphasis', () => setWrong(null));
    api.answer({ correct: false, hint: hintFor(round), reveal: () => setShown(true) });
  };

  return (
    <div className={styles.options}>
      {round.options.map(option => (
        <Choice
          key={option}
          kind="phrase"
          className={styles.option}
          state={
            wrong === option
              ? 'wrong'
              : solved
                ? right(option) ? 'right' : 'faded'
                : shown && right(option) ? 'revealed' : 'idle'
          }
          aria-label={option}
          onClick={() => choose(option)}
        >
          {option}
        </Choice>
      ))}
    </div>
  );
};

/** Level 2: the words with no commas; tap a gap to put one in or take it out, then Check. */
const TapPlay: React.FC<{ round: TapRound; api: GameApi }> = ({ round, api }) => {
  const [commas, setCommas] = useState<Gap[]>([]);
  const [solved, setSolved] = useState(false);
  const [shake, setShake] = useState(false);
  // "show me" (FB-2): from the third miss the commas in the wrong places go,
  // and each gap that needs one glows until it's tapped
  const [shown, setShown] = useState(false);
  const { words, must, either } = round.list;

  const toggle = (gap: Gap) => {
    if (api.locked || solved) return;
    soundManager.playLetterSnap();
    setCommas(now => (now.includes(gap) ? now.filter(g => g !== gap) : [...now, gap]));
  };

  const check = () => {
    if (api.locked || solved) return;
    if (isRight(round.list, commas)) {
      setSolved(true);
      win(round, api);
      return;
    }
    // the page wobbles, and clears when its wobble ends; the commas stay put
    // to be moved, and none is marked right or wrong
    setShake(true);
    afterMotion('emphasis', () => setShake(false));
    api.answer({
      correct: false,
      hint: hintFor(round),
      reveal: () => {
        setCommas(now => now.filter(g => must.includes(g) || g === either));
        setShown(true);
      }
    });
  };

  return (
    <>
      <div className={styles.page} data-shot="comma-page" data-state={dataState(shake && 'wrong', solved && 'right')}>
        {words.map((word, i) => (
          <React.Fragment key={i}>
            <span className={styles.word}>{word}</span>
            {i < words.length - 1 && (
              <button
                type="button"
                className={styles.gap}
                data-shot="comma-gap"
                data-state={dataState(
                  commas.includes(i) && 'filled',
                  solved && commas.includes(i) && 'right',
                  !solved && shown && must.includes(i) && !commas.includes(i) && 'revealed'
                )}
                aria-pressed={commas.includes(i)}
                aria-label={`After ${word}`}
                onClick={() => toggle(i)}
              >
                {commas.includes(i) ? <span className={styles.comma}>,</span> : <span className={styles.spot} />}
              </button>
            )}
          </React.Fragment>
        ))}
      </div>
      <ChunkyButton variant="action" size={64} icon="check" data-shot="comma-check" onClick={check} disabled={solved}>
        Check
      </ChunkyButton>
    </>
  );
};

const Play: React.FC<{ round: CommaRound; api: GameApi }> = ({ round, api }) => {
  // whether this round has an answer yet: its opening question waits for none (BUG-28)
  const { answered } = api;
  const opening = api.ctx.roundIndex === api.ctx.firstRound;

  // what to do, said once as a play begins; it stays written on the stage
  useEffect(() => {
    if (!opening) return;
    const t = window.setTimeout(() => {
      if (answered()) return;
      if (round.kind === 'pick') pronunciation.speakText('Which sentence has its commas in the right places?');
      else pronunciation.speakText('Tap where the commas go. Then tap Check.');
    }, 600);
    return () => window.clearTimeout(t);
  }, [opening, round.kind, answered]);

  return (
    <GameSurface>
      <div className={styles.scene}>
        <span className={styles.picture} aria-hidden="true">{round.sentence.emoji}</span>
        <ChunkyButton
          variant="prompt"
          icon="speaker"
          data-shot="read-to-me"
          onClick={() => pronunciation.speakSequence(round.readAloud)}
          title="Hear the sentence"
        >
          Read it to me
        </ChunkyButton>
      </div>

      <StagePrompt>
        {round.kind === 'pick' ? 'Which sentence has its commas in the right places?' : 'Tap where the commas go. Then tap Check.'}
      </StagePrompt>

      {round.kind === 'pick' ? <PickPlay round={round} api={api} /> : <TapPlay round={round} api={api} />}
    </GameSurface>
  );
};

export const commaCafe: GameDef<CommaRound> = {
  id: COMMA_CAFE_ID,
  title: 'Comma Café',
  emoji: '☕',
  tagline: 'Every order is a list. Put its commas in.',
  objective: 'Puts commas between the things in a list: picks the sentence written right, then adds the commas.',
  tag: 'Commas',
  // the teacher's pick for 3rd and 4th (GAME-13a): commas in a list are review there (L.1.2c)
  grades: ['grade34'],
  skill: 'reading',
  mission: 'Welcome to Comma Café! Every order is a list, and lists need commas.',
  // 20 a play, as every game (her rule, 2026-11-13)
  roundsPerPlay: ROUNDS_PER_PLAY,
  // a short sentence to read and fix (GAME-13a's first guess, until real plays are timed)
  roundSeconds: 20,
  shape: 'cup',
  // no countdown at 3rd & 4th (timer.ts has no row for it), but a round asks a sentence
  timer: () => 'read',
  sticker: 'quill',
  // the level, picked on the start screen; one not open yet is locked
  startChoice: {
    label: 'Pick a level',
    options: () =>
      COMMA_LEVELS.map(({ level }) => ({ value: level, label: `Level ${level}`, said: `Level ${level}`, locked: level > levelsOpen() })),
    // the newest level its plays opened (with "Unlock all" on too, OPS-17)
    initial: levelReached
  },
  makeRounds: ({ count, choice }) => roundsFor(choice ?? levelReached(), count),
  Play
};
