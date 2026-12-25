import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { doughArt, type Tail } from './doughArt';
import styles from './Dough.module.scss';

/** The slab: the cookie's edge again and again, a little lower each time. */
const SLAB = [1, 0.8, 0.6, 0.4, 0.2];

// made at the first cookie, not as the file loads: scripts read the games with no browser
let pen: CanvasRenderingContext2D | null = null;
/** Where a word's tails are on its cookie, the word in its middle. */
function tailsOf(word: string, cookie: HTMLElement): Tail[] {
  pen ??= document.createElement('canvas').getContext('2d');
  if (!pen) return [];
  const { fontWeight, fontSize, fontFamily } = getComputedStyle(cookie);
  pen.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  const measure = pen;
  const wide = (part: string) => measure.measureText(part).width;
  const left = (cookie.offsetWidth - wide(word)) / 2;
  return [...word.matchAll(/[gjpqy]/g)].map(({ index }) => [left + wide(word.slice(0, index)), left + wide(word.slice(0, index + 1))]);
}

/**
 * A word cookie's dough (GAME-23h), under the word in the element it's put in:
 * it measures that and draws a cookie its size. The element says how it stands
 * through `--cookie-edge`, `--cookie-ledge` and `--cookie-ring`.
 */
export const Dough: React.FC<{ word: string; mark?: boolean }> = ({ word, mark = false }) => {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const [{ w, h, tails }, setSize] = useState<{ w: number; h: number; tails: Tail[] }>({ w: 0, h: 0, tails: [] });

  // before it's painted, so a cookie never shows bare; then as its type or the screen changes
  useLayoutEffect(() => {
    const cookie = svg.current?.parentElement;
    if (!cookie) return;
    const measure = () => {
      const [w, h] = [cookie.offsetWidth, cookie.offsetHeight];
      setSize(was => (was.w === w && was.h === h ? was : { w, h, tails: mark ? [] : tailsOf(word, cookie) }));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(cookie);
    return () => watch.disconnect();
  }, [word, mark]);

  const art = useMemo(() => (w && h ? doughArt(word, w, h, mark, tails) : undefined), [word, w, h, mark, tails]);
  return (
    <svg ref={svg} className={styles.dough} aria-hidden="true" data-shot="dough" data-chips={art?.chips.length}>
      {art && (
        <>
          <defs>
            <radialGradient id={id} cx="0.4" cy="0.3" r="0.8">
              <stop className={styles.light} />
              <stop className={styles.mid} offset="0.7" />
              <stop className={styles.deep} offset="1" />
            </radialGradient>
          </defs>
          <path className={styles.ring} d={art.edge} />
          <g className={styles.slab}>
            {SLAB.map(down => (
              <path key={down} d={art.edge} style={{ '--down': down } as React.CSSProperties} />
            ))}
          </g>
          <path className={styles.top} d={art.edge} fill={`url(#${id})`} />
          {art.cracks.map(d => (
            <path key={d} className={styles.crack} d={d} />
          ))}
          {art.chips.map(({ x, y, size, turn }) => (
            <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
              <ellipse className={styles.chip} rx={size} ry={size * 0.82} />
              <path className={styles.shine} d={`M${-size * 0.5} ${-size * 0.2}q${size * 0.3} ${-size * 0.4} ${size * 0.7} ${-size * 0.2}`} />
            </g>
          ))}
        </>
      )}
    </svg>
  );
};
