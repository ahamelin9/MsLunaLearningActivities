import { useLayoutEffect, useRef, useState } from 'react';
import { STOPS, WORLDS } from '@/data/grade34/kindsOfWords';
import { Squishy } from '@/components/kit';
import { useQuest } from './useQuest';
import { dataState } from '@/utils/cx';
import { Landmark, LANDMARK_H, LANDMARK_W } from './Landmark';
import styles from './WorldMap.module.scss';

/**
 * A world's picture (GAME-12a), as hers: its sky and ground, its path of 8
 * stops in a gentle wave, its landmark at the end, the child's explorer on
 * the path, and the world's name on a tag. The start screen shows it beside
 * the worlds, and a trip beside its question, the same picture both times,
 * where the explorer walks (a small view looks like the big one, turns and
 * all: Alex, 2026-12-08, of Boat Race's map). It's drawn for the box it's in,
 * whatever its shape: the path spreads across its width, and the landmark and
 * the explorer keep their size. A band (a portrait iPad's) lays it lower and
 * flatter.
 *
 * Props:  world: from 0 · at: where the explorer stands, 0 (the start) to 8
 *         (the last stop, at the landmark) · where: 'start' | 'trip' ·
 *         hopping: it has just moved (it glides, then squishes) · reached:
 *         the landmark is reached (it pops)
 * The explorer is the squishy picked in My Explorers (GAME-12d), the Squish
 * Ball until one is; it follows a pick at once (useQuest).
 */

interface WorldMapProps {
  world: number;
  at: number;
  where: 'start' | 'trip';
  hopping?: boolean;
  reached?: boolean;
}

/** The box's size in pixels, followed as it changes. */
function useBox() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return { ref, ...box };
}

/** A box this much wider than tall is a band. */
const BAND = 2.2;

/** Where things sit in a box w × h: the hills, the path, the stops, the landmark, the clouds. */
function layout(w: number, h: number) {
  const band = w / h > BAND;
  // the landmark's height: a share of the box's, and never wider than a quarter of it
  const markH = Math.min(h * (band ? 0.62 : 0.4), ((w * 0.24) / LANDMARK_W) * LANDMARK_H);
  const scale = markH / LANDMARK_H;
  const markW = LANDMARK_W * scale;
  const groundY = h * (band ? 0.38 : 0.46);
  const pathMid = h * (band ? 0.68 : 0.72);
  const wave = h * (band ? 0.13 : 0.08);
  const r = Math.min(Math.max(Math.min(h * (band ? 0.06 : 0.035), w * 0.022), 7), 14);
  const startX = Math.max(w * 0.07, 28);
  const endX = w - markW * 0.82 - w * 0.03;
  // a gentle wave: one and a half swells along the path
  const on = (t: number): [number, number] => [startX + (endX - startX) * t, pathMid + wave * Math.sin(t * Math.PI * 3)];
  // the start, then the 8 stops; the last one at the landmark's foot
  const spots = Array.from({ length: STOPS + 1 }, (_, i) => on(i / STOPS));
  const path = `M${Array.from({ length: 49 }, (_, i) => on(i / 48))
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join('L')}`;
  const f = (n: number) => n.toFixed(1);
  // the ground: a soft line of hills, a little higher toward the landmark
  const ground = `M0 ${f(groundY + h * 0.05)}C${f(w * 0.25)} ${f(groundY - h * 0.04)} ${f(w * 0.55)} ${f(groundY + h * 0.07)} ${f(w * 0.78)} ${f(groundY)}S${f(w)} ${f(groundY - h * 0.04)} ${f(w)} ${f(groundY - h * 0.02)}V${f(h)}H0Z`;
  // a far hill behind it
  const hill = `M${f(w * 0.28)} ${f(groundY + h * 0.04)}Q${f(w * 0.6)} ${f(groundY - h * 0.22)} ${f(w)} ${f(groundY - h * 0.1)}V${f(groundY + h * 0.1)}Z`;
  // two clouds in the sky, out of the name tag's corner
  const clouds: [number, number, number][] = [
    [w * 0.42, groundY * 0.42, Math.min(h * 0.05, 18)],
    [w * 0.7, groundY * 0.24, Math.min(h * 0.04, 14)]
  ];
  const [lx, ly] = spots[STOPS];
  // the landmark stands just past the last stop, its foot on the path's line
  return { band, r, scale, markX: lx - markW * 0.2, markY: ly + r - markH, spots, path, ground, hill, clouds };
}

export function WorldMap({ world, at, where, hopping, reached }: WorldMapProps) {
  const { ref, w, h } = useBox();
  const { explorer } = useQuest();
  const { landmark, name } = WORLDS[world];
  const m = w > 0 && h > 0 ? layout(w, h) : null;
  const here = m?.spots[Math.min(Math.max(at, 0), STOPS)];

  return (
    <div
      ref={ref}
      className={styles.map}
      data-world={world + 1}
      data-band={m?.band || undefined}
      data-shot={where === 'start' ? 'quest-picture' : 'quest-map'}
      role="img"
      aria-label={at >= STOPS ? `${name}: at the landmark` : `${name}: stop ${at} of ${STOPS}`}
    >
      {m && (
        <svg className={styles.scene} viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
          {m.clouds.map(([x, y, s], i) => (
            <path
              key={i}
              className={styles.cloud}
              d={`M${x - s * 1.6} ${y}a${s * 0.6} ${s * 0.6} 0 0 1 ${s * 0.8}-${s * 0.5}a${s * 0.8} ${s * 0.8} 0 0 1 ${s * 1.5} 0a${s * 0.6} ${s * 0.6} 0 0 1 ${s * 0.9} ${s * 0.5}z`}
            />
          ))}
          <path className={styles.hill} d={m.hill} />
          <path className={styles.ground} d={m.ground} />
          <path className={styles.pathEdge} d={m.path} strokeWidth={m.r * 2.4 + 4} />
          <path className={styles.path} d={m.path} strokeWidth={m.r * 2.4} />
          {m.spots.map(([x, y], i) =>
            i === 0 ? (
              // the start: a little flat stone
              <ellipse key={i} className={styles.start} cx={x} cy={y} rx={m.r * 1.2} ry={m.r * 0.65} />
            ) : (
              <circle
                key={i}
                className={styles.stop}
                data-state={dataState(i <= at && 'walked', i === at && hopping && 'won')}
                data-shot="quest-stop"
                cx={x}
                cy={y}
                r={i === STOPS ? m.r * 1.2 : m.r}
              />
            )
          )}
          <Landmark id={landmark} x={m.markX} y={m.markY} scale={m.scale} reached={Boolean(reached)} />
        </svg>
      )}
      {here && (
        // the explorer, on its stop: a move glides it along the path, then it squishes
        <span
          className={styles.explorer}
          data-shot="quest-explorer"
          style={{ '--x': `${here[0]}px`, '--y': `${here[1]}px` } as React.CSSProperties}
        >
          <span key={at} className={styles.hop} data-state={hopping ? 'hopping' : undefined}>
            <Squishy kind={explorer.kind} colour={explorer.colour} size={64} label={`Your explorer, the ${explorer.name}`} />
          </span>
        </span>
      )}
      <span className={styles.name} data-shot="quest-world-name">
        {name}
      </span>
    </div>
  );
}

/** A won stop on its own, drawn as on the path, for the power-up key (GAME-17). */
export function StopMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle className={styles.stop} data-state="walked" cx={12} cy={12} r={8} />
    </svg>
  );
}
