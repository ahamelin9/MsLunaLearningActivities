import React from 'react';
import { cx } from '@/utils/cx';
import { itemText, type Gap, type ListSentence } from './commaRules';
import styles from './Train.module.scss';

/**
 * Comma Train's drawings (GAME-13a, GAME-13c), ours: the engine, a car in
 * one of six colours, the hook between two cars, and a ticket. A sentence's
 * train (hers, after every answer): the engine, then a car for each thing in
 * the list with its words on it, a comma on each hook that has one, and "and"
 * or "or" over the last. The class train's cars carry an emoji instead. The
 * colours are the squishies' (fixed in both modes), its words the drawings'
 * line colour, so they read on every car in light and dark.
 */

/** The engine, facing the way the train goes (left, the start of a line of reading). */
export const Engine: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={cx(styles.engine, className)} viewBox="0 0 88 64" aria-hidden="true">
    <g className={styles.steam}>
      <circle cx={19} cy={6} r={4} />
      <circle cx={27} cy={3} r={3} />
    </g>
    <path className={styles.chimney} d="M14 24V12h10v12" strokeWidth={3} strokeLinejoin="round" />
    <path className={styles.body} d="M2 52l6-12h8" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    <rect className={styles.body} x={8} y={24} width={44} height={24} rx={8} strokeWidth={3} />
    <rect className={styles.cab} x={48} y={12} width={30} height={36} rx={4} strokeWidth={3} />
    <rect className={styles.window} x={54} y={18} width={18} height={12} rx={3} strokeWidth={3} />
    <rect className={styles.roof} x={44} y={7} width={38} height={7} rx={3} strokeWidth={3} />
    {[18, 40, 64].map(x => (
      <g key={x}>
        <circle className={styles.wheel} cx={x} cy={53} r={8} />
        <circle className={styles.hub} cx={x} cy={53} r={3} />
      </g>
    ))}
  </svg>
);

/** A car in one of the class train's six colours, or with `data-kind="list"` one of a list's five (GAME-13g), carrying its words or its emoji. */
export const Car: React.FC<{ tint: number; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLSpanElement>> = ({
  tint,
  className,
  children,
  ...rest
}) => (
  <span className={cx(styles.car, className)} data-tint={((tint - 1) % 6) + 1} {...rest}>
    <span className={styles.load}>{children}</span>
    <span className={styles.wheels} aria-hidden="true">
      <span className={styles.carWheel} />
      <span className={styles.carWheel} />
    </span>
  </span>
);

/** The hook between two cars: a comma over it when there is one, and "and" or "or" over the last. */
export const Hook: React.FC<{ comma: boolean; joiner?: string }> = ({ comma, joiner }) => (
  <span className={styles.hook} data-shot="train-hook" data-comma={comma || undefined}>
    <span className={styles.over}>
      {comma && <span className={styles.comma}>,</span>}
      {joiner && <span className={styles.joiner}>{joiner}</span>}
    </span>
    <span className={styles.coupler} aria-hidden="true" />
  </span>
);

/**
 * A sentence's train (hers): it rolls in once the sentence is answered. The
 * commas are the ones the sentence has as it's right, as the switch has it
 * (the last one in when it's written in).
 */
export const WordTrain: React.FC<{ list: ListSentence; commas: Gap[] }> = ({ list, commas }) => {
  const n = list.items.length;
  const label = `The train: ${list.items.map((_, k) => itemText(list, k)).join(', ')}`;
  return (
    // its own track, which clips it as it rolls in, so it never passes over the way on
    <div className={styles.track} data-shot="word-train" role="img" aria-label={label}>
      <div className={styles.train}>
        <Engine />
        {list.items.map((_, k) => (
          <React.Fragment key={k}>
            <Hook comma={k > 0 && commas.includes(list.items[k - 1].last)} joiner={k === n - 1 ? list.joiner : undefined} />
            <Car tint={k + 1} data-kind="list" data-shot="train-car">
              {itemText(list, k)}
            </Car>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/**
 * A ticket (GAME-13c): won, or a dashed space still to win, in the tickets
 * bar. The row over a sentence was small tickets (Alex, 2026-12-11: "make
 * these dots look like tickets"), until a ticket on a miss read as a ticket
 * won: it's dots again, as hers, and the tickets are the bar over them
 * (GAME-13f, Alex, 2026-12-13).
 */
export type TicketState = 'won' | 'empty';
export const Ticket: React.FC<{ state: TicketState; size?: 'fit'; 'data-shot'?: string }> = ({ state, size, ...rest }) => (
  <svg className={styles.ticket} data-state={state} data-size={size} viewBox="0 0 40 26" aria-hidden="true" {...rest}>
    <path d="M4 3h32a3 3 0 0 1 3 3v4a3 3 0 0 0 0 6v4a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-4a3 3 0 0 0 0-6V6a3 3 0 0 1 3-3z" strokeWidth={2} />
    {state === 'won' && (
      <path className={styles.ticketStar} d="M20 7l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" />
    )}
  </svg>
);
