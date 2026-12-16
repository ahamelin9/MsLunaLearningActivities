import React, { type CSSProperties } from 'react';
import { dataState } from '@/utils/cx';
import { BOX_ZOOM, riverGrid, type BoxPrize, type Racer, type SpaceKind } from './race';
import { Boat } from './Boat';
import styles from './River.module.scss';

/** What each special space shows in place of its number (GAME-10c), on the river and in the power-up key (GAME-17). */
export const SPACE_PICTURE: Record<'star' | 'rocket' | 'box' | 'whirl', string> = {
  star: '⭐',
  rocket: '🚀',
  box: '🎁',
  whirl: '🌀'
};

const SPACE_NAME: Record<SpaceKind, string> = {
  go: 'GO',
  plain: '',
  star: 'a star: ahead 2',
  rocket: 'a rocket: ahead 3',
  box: 'a mystery box',
  whirl: 'a whirlpool: back 1',
  finish: 'the flag'
};

/**
 * What comes out of a mystery box, big on the river (GAME-10e): the spaces it
 * sails, with a little stop for each, or the Double Move or the shield by
 * name, as the boat's chip then shows it. The power-up key draws them so too
 * (GAME-17).
 */
export const PRIZE_SHOWN: Record<BoxPrize, { big: string; name: string }> = {
  push: { big: '+1', name: '1 space ahead' },
  boost: { big: '+2', name: '2 spaces ahead' },
  mega: { big: '+4', name: '4 spaces ahead!' },
  double: { big: '×2', name: 'Double Move' },
  shield: { big: '🛡️', name: 'Whirlpool Shield' }
};

interface RiverProps {
  river: SpaceKind[];
  racers: Racer[];
  /** where each boat shows now: it moves space by space while the race plays a move */
  shownAt: number[];
  /** whose turn it is */
  turn: number;
  /** the winner, once there is one */
  winner: number | null;
  /** the card's map: the whole river in miniature, at the top of the question */
  mini?: boolean;
  /** a mystery box just opened: its space and its prize, shown there (GAME-10e) */
  opened?: { at: number; prize: BoxPrize } | null;
}

/**
 * The river (GAME-10a), as hers: one band of water that winds through three
 * rows (left to right, right to left, left to right), from GO to the flag,
 * with a round stop for each space and every boat riding on it; its special
 * spaces show their pictures (GAME-10c). The water is one path drawn through
 * every stop's centre, so it turns at the ends of the rows as hers does.
 *
 * `mini` is the same river in miniature, at the top of the question card:
 * the same three rows and turns, every stop with its number or picture, and
 * every boat, its rows closer together and all of it a size down, so the
 * race shows while a question is asked and a boat's move plays right there.
 * Alex (2026-12-08), of a straightened close-up: "I'm coming up on a turn…
 * how come in the mini view it does not show that?"
 *
 * The boats ride on a layer of their own over the stops, each placed at its
 * stop's centre, so a move glides them from stop to stop. A mystery box that
 * opens shows its prize on that layer too, popping out over its stop, where
 * the child is watching the boat (GAME-10e).
 */
export const River: React.FC<RiverProps> = ({ river, racers, shownAt, turn, winner, mini = false, opened = null }) => {
  const { cols, at } = riverGrid(river.length);
  const rows = Math.max(...at.map(p => p.row)) + 1;
  // the stops' centres, in stops: the drawing stretches to the grid, its lines keep their width
  const path = `M ${at.map(p => `${p.col + 0.5} ${p.row + 0.5}`).join(' L ')}`;
  // a little wave between each two stops in a row, above and below the middle by turns
  const waves = at
    .slice(1)
    .flatMap((p, i) => {
      const before = at[i];
      if (before.row !== p.row) return [];
      const x = (before.col + p.col) / 2 + 0.5;
      const y = p.row + 0.5 + (i % 2 === 0 ? -0.13 : 0.13);
      return [`M ${x - 0.14} ${y} q 0.035 -0.08 0.07 0 t 0.07 0 t 0.07 0 t 0.07 0`];
    })
    .join(' ');
  // the boats on each stop, side by side: whose turn it is rides in front
  const slot = (k: number) => {
    const here = racers.map((_, j) => j).filter(j => shownAt[j] === shownAt[k]);
    return { index: here.indexOf(k), count: here.length };
  };

  return (
    <div
      className={styles.river}
      data-mini={mini || undefined}
      style={{ '--cols': cols, '--rows': rows } as CSSProperties}
      data-shot={mini ? 'race-mini' : 'race-river'}
    >
      <svg className={styles.water} viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="none" aria-hidden="true">
        <path className={styles.bank} d={path} />
        <path className={styles.stream} d={path} />
        {waves && <path className={styles.waves} d={waves} />}
      </svg>
      <ol className={styles.spaces} aria-label="The river">
        {river.map((kind, i) => {
          const here = racers.filter((_, k) => shownAt[k] === i);
          return (
            <li
              key={i}
              className={styles.space}
              data-kind={kind}
              data-state={opened?.at === i ? 'opened' : undefined}
              data-shot={mini ? 'race-mini-space' : 'race-space'}
              style={
                {
                  gridColumn: at[i].col + 1,
                  gridRow: at[i].row + 1
                } as CSSProperties
              }
              aria-label={`Space ${i}${SPACE_NAME[kind] ? `, ${SPACE_NAME[kind]}` : ''}${here.length ? `: ${here.map(r => r.name).join(', ')}` : ''}`}
            >
              <span className={styles.mark} aria-hidden="true">
                {kind === 'go' ? 'GO' : kind === 'finish' ? '🏁' : kind === 'plain' ? i : SPACE_PICTURE[kind]}
              </span>
            </li>
          );
        })}
      </ol>
      <div className={styles.fleet} aria-hidden="true">
        {racers.map((r, k) => {
          const p = at[Math.min(shownAt[k], at.length - 1)];
          const { index, count } = slot(k);
          return (
            <Boat
              key={r.boat.id}
              boat={r.boat}
              size={mini ? 'small' : 'medium'}
              className={styles.boat}
              state={winner === k ? 'won' : winner === null && k === turn ? 'current' : undefined}
              data-shot="race-boat"
              data-name={r.name}
              data-at={shownAt[k]}
              style={
                {
                  left: `${((p.col + 0.5) / cols) * 100}%`,
                  top: `${((p.row + 0.5) / rows) * 100}%`,
                  '--slot': index - (count - 1) / 2
                } as CSSProperties
              }
            />
          );
        })}
        {opened && (
          <span
            className={styles.prize}
            data-shot="race-prize"
            data-prize={opened.prize}
            data-edge={at[opened.at].col === 0 ? 'start' : at[opened.at].col === cols - 1 ? 'end' : undefined}
            style={
              {
                left: `${((at[opened.at].col + 0.5) / cols) * 100}%`,
                top: `${((at[opened.at].row + 0.5) / rows) * 100}%`
              } as CSSProperties
            }
          >
            <span className={styles.prizeBig}>{PRIZE_SHOWN[opened.prize].big}</span>
            <span className={styles.prizeName}>{PRIZE_SHOWN[opened.prize].name}</span>
            {opened.prize in BOX_ZOOM && (
              <span className={styles.prizeStops}>
                {Array.from({ length: BOX_ZOOM[opened.prize as keyof typeof BOX_ZOOM] }, (_, n) => (
                  <span key={n} className={styles.prizeStop} />
                ))}
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * A chip for each boat (GAME-10a, GAME-10c), as hers under the river: its
 * colour and its space ("Player 1: 3"), with its flames, Double Move and
 * shield.
 */
export const BoatChips: React.FC<Omit<RiverProps, 'river'>> = ({ racers, shownAt, turn, winner }) => (
  <ul className={styles.chips} aria-label="The boats" data-shot="race-chips">
    {racers.map((r, k) => (
      <li
        key={r.boat.id}
        className={styles.chip}
        data-tint={r.boat.tint}
        data-state={dataState(winner === null && k === turn && 'current', winner === k && 'won')}
        data-shot="race-chip"
      >
        <span aria-hidden="true">{r.boat.animal}</span>
        <span>
          {r.name}: {shownAt[k]}
        </span>
        {r.streak > 0 && (
          <span className={styles.holds} aria-label={`${r.streak} right in a row`} data-shot="race-flames">
            {'🔥'.repeat(r.streak)}
          </span>
        )}
        {r.double && (
          <span className={styles.holds} aria-label="Double Move" data-shot="race-double">
            ×2
          </span>
        )}
        {r.shield && (
          <span className={styles.holds} aria-label="Whirlpool Shield" data-shot="race-shield">
            🛡️
          </span>
        )}
      </li>
    ))}
  </ul>
);
