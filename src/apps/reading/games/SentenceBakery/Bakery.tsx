import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/kit';
import { cx, dataState } from '@/utils/cx';
import { Dough } from './Dough/Dough';
import { partColours } from './Part/Part';
import { BATCH, batchAt, type Bake } from './rounds';
import { Treat } from './Treat/Treat';
import { TREATS, treatOf } from './treats';
import styles from './Bakery.module.scss';

// The bakery's own pieces (GAME-23c), from the look Alex picked: the striped
// awning, the word cookies, the rolling belt they ride on, the counter they
// wait on, and the batch's five spots.

/** The striped awning across the top of the shop. */
export const Awning: React.FC = () => <div className={styles.awning} aria-hidden="true" />;

/** How big a row of cookies can be: `wide` on a landscape iPad, `narrow` on an upright one. */
export function cookieSize(words: string[]): { wide: 'large' | 'medium'; narrow: 'large' | 'medium' | 'small' } {
  const letters = words.join('').length;
  // measured for all 360 sentences on every iPad and a phone (bakery-play-check, fit)
  return {
    wide: letters + words.length * 2 <= 28 ? 'large' : 'medium',
    narrow: letters + words.length * 2 <= 18 ? 'large' : letters <= 20 ? 'medium' : 'small'
  };
}

interface WordCookieProps {
  /** the same on the counter and the belt, so it glides from one to the other */
  id: string;
  children: string;
  onClick?: () => void;
  label?: string;
  /**
   * reading: Luna is on this word; wrong: this one goes back; revealed: tap
   * this next; right: it's right; hop: its turn in the capital step (GAME-23d)
   */
  state?: 'reading' | 'wrong' | 'revealed' | 'right' | 'hop';
  /** the sentence's first letter: growing into its capital, grown, or the capital it now is (GAME-23d) */
  first?: 'growing' | 'grown' | 'capital' | false;
  /** an end mark: a round cookie, and a period larger */
  mark?: boolean;
}

/**
 * A word on a chocolate chip cookie (GAME-23h, Alex's pick); a plain one, not a
 * button, when it can't be tapped. Its new capital is marked in the capital's
 * colour until the sentence is right.
 */
export const WordCookie: React.FC<WordCookieProps> = ({ id, children, onClick, label, state, mark, first }) => {
  const shared = { className: styles.cookie, 'data-cookie': id, 'data-state': state, 'data-mark': mark ? children : undefined, 'data-shot': 'bakery-cookie' };
  const written = (
    <>
      <Dough word={children} mark={mark} />
      {first ? (
        <>
          <span
            className={cx(partColours, styles.letter)}
            data-part={first === 'growing' || state === 'right' ? undefined : 'capital'}
            data-state={first === 'capital' ? undefined : 'growing'}
            data-shot="bakery-capital"
          >
            {first === 'growing' ? children[0] : children[0].toUpperCase()}
          </span>
          {children.slice(1)}
        </>
      ) : (
        children
      )}
    </>
  );
  if (!onClick) return <span {...shared}>{written}</span>;
  return (
    <button type="button" {...shared} onClick={onClick} aria-label={label}>
      {written}
    </button>
  );
};

/** The belt, rolling and growing under its row of cookies. */
export const Belt: React.FC<{ children: ReactNode; right?: boolean }> = ({ children, right }) => {
  const row = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setWidth(el.offsetWidth));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div className={styles.line} data-shot="bakery-line" data-state={dataState(right && 'right')}>
      <div ref={row} className={styles.row} data-shot="bakery-belt">
        {children}
      </div>
      <span className={styles.belt} style={{ '--row': `${width}px`, '--turn': `${width}deg` } as React.CSSProperties} aria-hidden="true" />
    </div>
  );
};

/** The counter across the foot of the shop. */
export const Counter: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div className={styles.counter} data-shot="bakery-counter">
    {children}
  </div>
);

/** A cookie's place on the counter: it stays, empty, while its cookie is on the belt. */
export const Place: React.FC<{ word: string; mark?: boolean; children?: ReactNode }> = ({ word, mark, children }) => (
  <span className={styles.place} data-mark={mark || undefined}>
    <span className={styles.ghost} aria-hidden="true">
      {word}
    </span>
    {children}
  </span>
);

/**
 * The batch being baked: five spots, a star for a sentence built the first
 * time and a check for one that took more, the one being built ringed, and
 * after them the treat they bake, a plain shape until they have. It doesn't
 * say how many batches there are: beside five stars, "Batch 1 of 4" read as
 * one of four stars (Alex, 2026-12-24). The start page says it, and the play's
 * own bar, up in the header, counts every sentence.
 */
export const BatchRow: React.FC<{ bake: Bake; at: number }> = ({ bake, at }) => {
  const first = Math.floor(at / BATCH) * BATCH;
  const baked = treatOf(bake.treats[first / BATCH]);
  return (
    <div className={styles.batch} data-shot="bakery-batch" data-treat={baked?.id}>
      <span className={styles.batchName}>Batch {batchAt(at)}</span>
      <span className={styles.spots} data-shot="bakery-spots" role="img" aria-label={`${Math.min(bake.done.length - first, BATCH)} of ${BATCH} baked`}>
        {Array.from({ length: BATCH }, (_, i) => {
          const done = bake.done[first + i];
          return (
            <span key={i} className={styles.spot} data-state={done ? (done.first ? 'star' : 'done') : first + i === at ? 'now' : undefined}>
              {done && <Icon name={done.first ? 'star' : 'check'} size={20} />}
            </span>
          );
        })}
      </span>
      <Icon name="arrow-right" size={20} className={styles.bakes} />
      <span key={baked?.id} className={styles.batchTreat} data-state={dataState(baked && 'baked')} data-shot="bakery-batch-treat">
        <Treat treat={baked ?? TREATS[0]} gone={!baked} />
      </span>
    </div>
  );
};
