import React, { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { GameApi, GameDef } from '../../engine/types';
import type { MainIdeaChoice } from '@/data/grade34/mainIdea';
import { lunaSay } from '../../engine/luna';
import { soundManager } from '@/utils/audio';
import { pronunciation } from '@/utils/pronunciation';
import { afterMotion, motionMs } from '@/utils/motion';
import { dataState } from '@/utils/cx';
import { Choice, ChunkyButton, Icon, PaperCard } from '@/components/kit';
import { GameSurface } from '../shared/GameSurface/GameSurface';
import { StagePrompt } from '../shared/StagePrompt/StagePrompt';
import {
  BOATS,
  HINTS,
  MISSES_TO_SHOW,
  PLAYERS_ASK,
  PLAYER_CHOICES,
  RACE_LINES,
  RACE_QUESTIONS,
  dealTurns,
  finishFor,
  nextPlayer,
  playersOf,
  type Turn
} from './race';
import styles from './RiverRace.module.scss';

const ID = 'river-race';

/**
 * A whole race is one round of the shell's (GAME-10a): it ends when a boat
 * reaches the finish, however many questions that takes, and the shell can
 * only end a play after its last round. Each right answer is a step the bar
 * counts (`api.tick`); the last one wins the round.
 */
export interface Round {
  /** how many play (1 to 5), picked on the start screen */
  players: number;
  /** the questions, asked in this order, one a turn */
  turns: Turn[];
}

export const makeRace = (players?: number): Round[] => [{ players: playersOf(players), turns: dealTurns() }];

type View = 'river' | 'turn';

/** How long a right answer shows before the river does and the boat moves. */
const TO_RIVER_MS = 1200;
/** Luna's line after an answer: wait at least this long for it to start… */
const LINE_STARTS_MS = 1500;
/** …and never longer than this for it to end. */
const LINE_MOST_MS = 7000;
/** The finish, before the done screen: the last glide and Luna's cheer. */
const FINISH_MS = 5600;
/** Luna's first line, once the race is on the screen. */
const FIRST_LINE_MS = 400;

const RiverRacePlay: React.FC<{ round: Round; api: GameApi }> = ({ round, api }) => {
  const { turns, players } = round;
  const { answered } = api;
  const solo = players === 1;
  const finish = finishFor(players);
  // alone, the first story opens at once; in a race, the river shows whose turn it is
  const [view, setView] = useState<View>(solo ? 'turn' : 'river');
  // each boat's steps from the start
  const [at, setAt] = useState<number[]>(() => Array<number>(players).fill(0));
  const [player, setPlayer] = useState(0);
  // which of the race's questions is asked now: none yet in a race, until the first Go
  const [turnAt, setTurnAt] = useState(solo ? 0 : -1);
  const [wrong, setWrong] = useState<string | null>(null);
  // this turn's misses; from the third, its right answer shows
  const [misses, setMisses] = useState(0);
  const [shown, setShown] = useState(false);
  const [solved, setSolved] = useState(false);
  // an answer is being said, or the river waits for Luna: no taps
  const [busy, setBusy] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  // the boat to move one step once the river shows
  const [moving, setMoving] = useState<number | null>(null);

  const turn = turns[Math.max(0, turnAt) % turns.length];

  // timers and listeners still to run, dropped when the race leaves the screen
  const pending = useRef<(() => void)[]>([]);
  const clearPending = () => {
    pending.current.forEach(stop => stop());
    pending.current = [];
  };
  useEffect(() => clearPending, []);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    pending.current.push(() => window.clearTimeout(id));
  };

  /** `then`, once Luna has said the line the shell just gave her (or if she says nothing). */
  const afterLine = (then: () => void) => {
    let heard = false;
    let done = false;
    let stop = () => {};
    const go = () => {
      if (done) return;
      done = true;
      stop();
      then();
    };
    stop = pronunciation.onSpeaking(speaking => {
      if (speaking) heard = true;
      else if (heard) go();
    });
    pending.current.push(stop);
    // her voice is off, or the line never started
    later(() => !heard && go(), LINE_STARTS_MS);
    later(go, LINE_MOST_MS);
  };

  // the start: alone, Luna asks the first question; in a race, she says whose
  // turn it is (not once the race has an answer)
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!answered()) api.say(solo ? turns[0].question.text : BOATS[0].turn.text);
    }, FIRST_LINE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a right answer's boat moves one step once the river is showing, so it glides there
  useEffect(() => {
    if (view !== 'river' || moving === null) return;
    const id = window.setTimeout(() => {
      setAt(steps => steps.map((s, i) => (i === moving ? s + 1 : s)));
      setMoving(null);
    }, motionMs('quick'));
    return () => window.clearTimeout(id);
  }, [view, moving]);

  /** The next question, for `who`. */
  const openTurn = (index: number, who: number) => {
    clearPending();
    setTurnAt(index);
    setPlayer(who);
    setSolved(false);
    setShown(false);
    setMisses(0);
    setWrong(null);
    setBusy(false);
    setView('turn');
    const next = turns[index % turns.length];
    // alone, the question is Luna's line; in a race, she said whose turn it is
    if (solo) api.say(next.question.text);
    else pronunciation.speakSequence([next.question]);
  };

  /** After a turn: the next player's, said once Luna's line is done. */
  const passTurn = () => {
    const next = nextPlayer(player, players);
    setPlayer(next);
    setBusy(false);
    if (!solo) api.say(BOATS[next].turn.text);
  };

  const choose = (choice: MainIdeaChoice) => {
    if (busy || solved || shown || api.locked) return;
    setBusy(true);

    if (choice.kind === 'right') {
      setSolved(true);
      const wins = at[player] + 1 >= finish;
      if (wins) {
        setWinner(player);
        api.answer({ correct: true, lunaLine: solo ? RACE_LINES.soloWin.text : BOATS[player].win.text, delay: FINISH_MS });
      } else {
        api.tick({ lunaLine: lunaSay('correct', ID).text });
        afterLine(passTurn);
      }
      later(() => {
        setMoving(player);
        setView('river');
      }, TO_RIVER_MS);
      return;
    }

    // a wrong answer wobbles, and clears when its wobble ends (components.md);
    // Luna says what was wrong with it, and the player tries again
    const missed = misses + 1;
    setMisses(missed);
    setWrong(choice.text);
    if (missed < MISSES_TO_SHOW) {
      api.answer({ correct: false, lunaLine: HINTS[choice.kind].text });
      afterMotion('emphasis', () => {
        setWrong(null);
        setBusy(false);
      });
      return;
    }

    // the third miss, as in every game: the right answer shows, the boat
    // waits, and the turn passes once Luna has said so
    afterMotion('emphasis', () => {
      setWrong(null);
      setShown(true);
    });
    api.answer({ correct: false, lunaLine: RACE_LINES.shown.text });
    afterLine(() => {
      setView('river');
      passTurn();
    });
  };

  const readToMe = () => {
    soundManager.playLetterTap();
    pronunciation.speakSequence(turn.read);
  };

  const stateOf = (choice: MainIdeaChoice) => {
    if (wrong === choice.text) return 'wrong';
    if (solved) return choice.kind === 'right' ? 'right' : 'faded';
    if (shown) return choice.kind === 'right' ? 'revealed' : 'faded';
    return 'idle';
  };

  if (view === 'turn') {
    return (
      <GameSurface className={styles.race}>
        {/* the passage, with no title: its title is one of the answers */}
        <PaperCard className={styles.story} data-shot="race-story">
          <div className={styles.side}>
            <span className={styles.picture} aria-hidden="true">
              {turn.passage.emoji}
            </span>
            <ChunkyButton variant="prompt" icon="speaker" data-shot="read-to-me" onClick={readToMe}>
              Read it to me
            </ChunkyButton>
          </div>
          <p className={styles.passage} data-shot="race-passage">
            {turn.passage.lines.map(line => line.text).join(' ')}
          </p>
        </PaperCard>

        <div className={styles.ask}>
          {!solo && (
            <span className={styles.who} data-lane={player + 1} data-shot="race-who">
              <span aria-hidden="true">{BOATS[player].animal}</span>
              {BOATS[player].name}
            </span>
          )}
          <StagePrompt className={styles.question} data-shot="race-question">
            {turn.question.text}
          </StagePrompt>
        </div>

        <div className={styles.choices}>
          {turn.choices.map(choice => (
            <Choice key={choice.text} kind="phrase" state={stateOf(choice)} onClick={() => choose(choice)}>
              {choice.text}
            </Choice>
          ))}
        </div>
      </GameSurface>
    );
  }

  return (
    <GameSurface className={styles.race}>
      {/* the river: a lane a boat, from the start on the left to the star */}
      <div className={styles.river} data-shot="race-river" role="list" aria-label="The river">
        {BOATS.slice(0, players).map((boat, i) => {
          const steps = at[i] ?? 0;
          const here = steps >= finish;
          return (
            <div
              key={boat.name}
              role="listitem"
              className={styles.lane}
              data-lane={i + 1}
              data-shot="race-lane"
              data-state={dataState(winner === null && i === player && 'current', winner === i && 'won')}
              aria-label={`${boat.name}: ${steps} of ${finish}`}
            >
              <span className={styles.name}>{boat.name}</span>
              <span className={styles.water} style={{ '--cells': finish + 1 } as CSSProperties}>
                {Array.from({ length: finish - 1 }, (_, k) => (
                  <span key={k} className={styles.mark} style={{ '--at': k + 1 } as CSSProperties} />
                ))}
                <span className={styles.boat} data-shot="race-boat" style={{ '--at': steps } as CSSProperties}>
                  <span className={styles.rower} aria-hidden="true">
                    {boat.animal}
                  </span>
                  <span className={styles.hull} />
                </span>
              </span>
              <span className={styles.finish} data-state={here ? 'reached' : undefined}>
                <Icon name="star" size={24} filled={here} />
              </span>
            </div>
          );
        })}
      </div>

      <div className={styles.next}>
        {winner !== null ? (
          <p className={styles.winner} data-shot="race-winner">
            <span aria-hidden="true">{BOATS[winner].animal}</span> {solo ? 'You made it!' : `${BOATS[winner].name} wins!`}
          </p>
        ) : (
          <ChunkyButton
            variant="action"
            size={64}
            iconAfter="arrow-right"
            data-shot="race-go"
            disabled={busy}
            onClick={() => {
              soundManager.playPop();
              openTurn(turnAt + 1, player);
            }}
          >
            {solo ? 'Next story' : `Go, ${BOATS[player].name}!`}
          </ChunkyButton>
        )}
      </div>
    </GameSurface>
  );
};

export const riverRace: GameDef<Round> = {
  id: ID,
  title: 'River Race',
  emoji: '⛵',
  tagline: 'Find the main idea to sail your boat to the finish.',
  objective: 'Reads a short nonfiction paragraph and picks what it is mostly about, or its best title (RI.3.2, RI.4.2).',
  tag: 'Main idea',
  grades: ['grade34'],
  skill: 'reading',
  mission: 'Read each story and find its main idea to sail your boat to the finish!',
  // a race is one round, however many questions it takes; the bar counts
  // its 20 questions (the teacher: 20 a play)
  roundsPerPlay: 1,
  steps: () => RACE_QUESTIONS,
  // about 45 seconds a question, for "about N min"
  roundSeconds: RACE_QUESTIONS * 45,
  shape: 'boat',
  // no countdown: 3rd & 4th has none (GAME-11), and a race is one round
  sticker: 'boat',
  startChoice: {
    label: PLAYERS_ASK.text,
    options: () => PLAYER_CHOICES.map(c => ({ value: c.value, label: c.label, said: c.said.text }))
  },
  makeRounds: ({ choice }) => makeRace(choice),
  Play: RiverRacePlay
};
