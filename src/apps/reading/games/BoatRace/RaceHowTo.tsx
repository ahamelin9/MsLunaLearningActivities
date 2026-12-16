import { Choice, Verdict } from '@/components/kit';
import { useLoop } from '../shared/howTo';
import { BoatChips, River } from './River';
import {
  BOATS,
  BOX_ODDS,
  RIGHT_SPACES,
  STREAK_BOOST,
  STREAK_NEEDS,
  moveBoat,
  rightAnswer,
  type BoxPrize,
  type Racer,
  type SpaceKind
} from './race';
import { RACE_KEY } from './raceKey';
import raceStyles from './BoatRace.module.scss';
import styles from './RaceHowTo.module.scss';

/**
 * How to play Boat Race, step by step (GAME-18a), between its start page and
 * the race: each step a line, large at the top and said by Luna as it opens
 * (a `{ text }` part, for the voice render), and an animation from the race's own pieces,
 * the river, the boats and the answer buttons. Each plays round and round,
 * and holds still on its point under Reduce Motion. The question is made up,
 * never one of a race's, and nothing in it can be tapped: it only shows.
 * The power-ups' steps (GAME-18b) come after the turns: each plays its move
 * with the race's own moveBoat and rightAnswer, so a step can't disagree with
 * the race, and says its line from the power-up key (GAME-17), so the two
 * can't disagree either.
 */

/** A made-up passage and its question; howto-check holds it out of the race's own. */
export const DEMO_PASSAGE = 'Pip the turtle is slow, but he never stops. At last he gets to the pond.';
export const DEMO_CHOICES = [
  { text: 'A slow turtle gets there', right: true },
  { text: 'Fish in a pond', right: false },
  { text: 'Two frogs race', right: false },
  { text: 'Turtles in the sea', right: false }
];

/** A short river, as a race lays one, with a star and a box on it. */
const RIVER: SpaceKind[] = Array.from({ length: 15 }, (_, i) =>
  i === 0 ? 'go' : i === 14 ? 'finish' : i === 6 ? 'star' : i === 10 ? 'box' : 'plain'
);

const racer = (boat: number, at: number): Racer => ({
  boat: BOATS[boat],
  name: `Player ${boat + 1}`,
  player: boat,
  at,
  streak: 0,
  double: false,
  shield: false,
  asked: 0,
  right: 0,
  firstTry: 0
});

/** A question comes, and the right answer is tapped: it goes green, "Right!". */
function AnswerStage() {
  // 0, 1: the question; 2: the right one tapped; 3, 4: right
  const frame = useLoop(5, 900);
  const tapped = frame === 2;
  const right = frame >= 3;
  return (
    <div className={styles.card} inert data-shot="howto-answer" data-frame={frame}>
      <p className={styles.passage}>{DEMO_PASSAGE}</p>
      <p className={styles.question}>
        What is this mostly about?
        {right && (
          <Verdict tone="right" data-shot="howto-verdict">
            Right!
          </Verdict>
        )}
      </p>
      <div className={styles.choices}>
        {DEMO_CHOICES.map(choice => (
          <Choice
            key={choice.text}
            kind="phrase"
            state={choice.right ? (right ? 'right' : tapped ? 'picked' : 'idle') : right ? 'faded' : 'idle'}
            data-shot="howto-choice"
          >
            {choice.text}
          </Choice>
        ))}
      </div>
    </div>
  );
}

/** Right: your boat moves ahead a space (RIGHT_SPACES). */
function MoveStage() {
  // 0: before; 1–3: moved, held
  const frame = useLoop(4, 900);
  const at = frame === 0 ? 3 : 4;
  const racers = [racer(0, at)];
  return (
    <div className={styles.river} inert data-shot="howto-move" data-frame={frame}>
      <River river={RIVER} racers={racers} shownAt={[at]} turn={0} winner={null} />
    </div>
  );
}

/** Then the next boat's turn: Player 1 moves, then Player 2, each named as the race names a turn. */
function TurnsStage() {
  // 0: Player 1's turn; 1: it moves; 2: Player 2's turn; 3: it moves; 4: held
  const frame = useLoop(5, 900);
  const at = [frame >= 1 ? 5 : 4, frame >= 3 ? 4 : 3];
  const racers = [racer(0, at[0]), racer(1, at[1])];
  const turn = racers[frame >= 2 ? 1 : 0];
  return (
    <div className={styles.river} inert data-shot="howto-turns" data-frame={frame}>
      <River river={RIVER} racers={racers} shownAt={at} turn={frame >= 2 ? 1 : 0} winner={null} />
      <span className={raceStyles.who} data-tint={turn.boat.tint} data-shot="howto-whose">
        <span aria-hidden="true">{turn.boat.animal}</span> {turn.name}’s turn
      </span>
    </div>
  );
}

/** The first boat to the flag wins. */
function FinishStage() {
  // 0: a space from the flag; 1–3: there, the winner
  const frame = useLoop(4, 1000);
  const at = [frame === 0 ? 13 : 14, 11];
  const racers = [racer(0, at[0]), racer(1, at[1])];
  return (
    <div className={styles.river} inert data-shot="howto-finish" data-frame={frame}>
      <River river={RIVER} racers={racers} shownAt={at} turn={0} winner={frame === 0 ? null : 0} />
    </div>
  );
}

// ── the power-ups (GAME-18b) ────────────────────────────────────────────────

/** A river of plain stops with one special space. */
const riverWith = (kind: SpaceKind, at: number): SpaceKind[] =>
  Array.from({ length: 15 }, (_, i) => (i === 0 ? 'go' : i === 14 ? 'finish' : i === at ? kind : 'plain'));

/** What one frame of a power-up's step shows. */
interface Frame {
  racer: Racer;
  river: SpaceKind[];
  opened?: { at: number; prize: BoxPrize } | null;
  /** the race's own "🔥 +2", on the frame the hot streak pays */
  streak?: boolean;
}

/**
 * One right answer's move, leg by leg, as the race's moveBoat plays it: onto
 * the space, then what the space does. A whirlpool that pulls a boat back is
 * calmed, as the race calms it; a box shows its prize where it opened, then
 * does it. `hold` repeats the last frame, so its point stays a moment.
 */
function moveFrames(start: Racer, river: SpaceKind[], rand?: () => number, hold = true): Frame[] {
  const move = moveBoat(start, RIGHT_SPACES, river, rand);
  const frames: Frame[] = [{ racer: start, river }];
  let landed = start.at;
  move.legs.forEach((leg, i) => {
    const last = i === move.legs.length - 1;
    if (leg.kind === 'sail') landed = leg.to;
    const opened = leg.kind === 'box' ? { at: landed, prize: leg.prize } : null;
    // the box opens with the boat still on it, then the prize does its thing
    if (opened) frames.push({ racer: { ...start, at: landed }, river, opened });
    frames.push({
      racer: last ? move.racer : { ...start, at: 'to' in leg ? leg.to : landed },
      river: last && move.calmed !== undefined ? river.map((k, n) => (n === move.calmed ? 'plain' : k)) : river,
      opened
    });
  });
  return hold ? [...frames, frames[frames.length - 1]] : frames;
}

/** A roll that makes the race's openBox give this prize: the middle of its odds. */
function prizeRoll(prize: BoxPrize): () => number {
  let before = 0;
  for (const [p, odds] of BOX_ODDS) {
    if (p === prize) {
      const roll = before + odds / 2;
      return () => roll;
    }
    before += odds;
  }
  return () => 0;
}

const zoomFrames = (kind: 'star' | 'rocket') => moveFrames(racer(0, 5), riverWith(kind, 6));

/** A whirlpool pulls a boat back and calms; then a shielded boat lands on one, and the shield is spent. */
const WHIRL_FRAMES = [
  ...moveFrames(racer(0, 6), riverWith('whirl', 7)),
  ...moveFrames({ ...racer(0, 6), shield: true }, riverWith('whirl', 7))
];

/** A mystery box, opened once for each prize it can hold. */
const BOX_FRAMES = (() => {
  const frames = BOX_ODDS.flatMap(([prize]) => moveFrames(racer(0, 8), riverWith('box', 9), prizeRoll(prize), false));
  return [...frames, frames[frames.length - 1]];
})();

/** Three right on the first try in a row: a flame each, then the hot streak's 2 more. */
const STREAK_FRAMES = (() => {
  const river = riverWith('plain', -1);
  let r = racer(0, 2);
  const frames: Frame[] = [{ racer: r, river }];
  for (let k = 0; k < STREAK_NEEDS; k++) {
    const { racer: after, spaces, streak } = rightAnswer(r, true);
    r = moveBoat(after, spaces, river).racer;
    frames.push({ racer: r, river, streak });
  }
  return [...frames, frames[frames.length - 1]];
})();

/** A power-up's step: the river and the boat's chip, as the race shows them, frame by frame. */
function FramesStage({ id, frames, ms = 1000 }: { id: string; frames: readonly Frame[]; ms?: number }) {
  const frame = useLoop(frames.length, ms);
  const f = frames[frame];
  return (
    <div className={styles.river} inert data-shot={`howto-${id}`} data-frame={frame}>
      <River river={f.river} racers={[f.racer]} shownAt={[f.racer.at]} turn={0} winner={null} opened={f.opened ?? null} />
      <div className={styles.under}>
        <BoatChips racers={[f.racer]} shownAt={[f.racer.at]} turn={0} winner={null} />
        {f.streak && (
          <span className={raceStyles.extra} data-shot="howto-streak">
            🔥 +{STREAK_BOOST}
          </span>
        )}
      </div>
    </div>
  );
}

/** A power-up's line is its line in the key (GAME-17), so the two can't disagree. */
const keyLine = (id: string): { text: string } => ({ text: RACE_KEY.find(row => row.id === id)?.line ?? '' });

const step = (id: string, said: { text: string }, stage: React.ReactNode) => ({ id, line: said.text, stage });

export const RACE_HOW_TO = [
  step('answer', { text: 'A question comes. Read it, and tap the right answer.' }, <AnswerStage />),
  step('move', { text: 'Get it right, and your boat moves ahead 1 space.' }, <MoveStage />),
  step('turns', { text: 'Then the next boat takes a turn. Playing alone? You race Luna’s boat.' }, <TurnsStage />),
  step('star', keyLine('star'), <FramesStage id="star" frames={zoomFrames('star')} />),
  step('rocket', keyLine('rocket'), <FramesStage id="rocket" frames={zoomFrames('rocket')} />),
  step('whirl', keyLine('whirl'), <FramesStage id="whirl" frames={WHIRL_FRAMES} />),
  step(
    'box',
    { text: 'Land on a mystery box, and it opens a surprise: a push, a boost, a mega boost, a Double Move or a shield.' },
    <FramesStage id="box" frames={BOX_FRAMES} ms={800} />
  ),
  step('streak', keyLine('streak'), <FramesStage id="streak" frames={STREAK_FRAMES} />),
  step('finish', { text: 'The first boat to reach the flag wins the race!' }, <FinishStage />)
];
