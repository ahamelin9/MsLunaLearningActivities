import { useMemo } from 'react';
import type { LandmarkId } from '@/data/grade34/kindsOfWords';
import { dataState } from '@/utils/cx';
import { Landmark } from './Landmark';
import styles from './Trail.module.scss';

/**
 * The top of Word Trail's stage (GAME-12a): the world's trail, a winding
 * path with a step for each round, to its landmark. A right answer passes
 * the round's step; the last one reaches the landmark. Which world it is
 * isn't written here: the start screen says it (the shared level picker).
 */

// the map, in its own units: it scales to the panel's width
const VIEW_W = 640;
const VIEW_H = 96;
// the steps run from START to END along a gentle wave, then the road curves to the landmark
const START = 20;
const END = 540;
const MID = 54;
const WAVE = 16;
const LANDMARK_X = 562;
const LANDMARK_Y = 6;

const waveY = (t: number) => MID + WAVE * Math.sin(t * Math.PI * 3);
const at = (t: number): [number, number] => [START + (END - START) * t, waveY(t)];

/** The road: the wave as a fine line of points, then a curve to the landmark's foot. */
function roadPath(): string {
  const points = Array.from({ length: 61 }, (_, i) => at(i / 60));
  const [ex, ey] = points[points.length - 1];
  return (
    `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}` +
    `Q${(ex + LANDMARK_X + 20) / 2} ${ey} ${LANDMARK_X + 22} ${LANDMARK_Y + 84}`
  );
}

const ROAD = roadPath();

interface TrailProps {
  landmark: LandmarkId;
  /** the round being played: the step the child stands on */
  step: number;
  total: number;
  /** this round is solved: its step is passed */
  solved: boolean;
}

export function Trail({ landmark, step, total, solved }: TrailProps) {
  const steps = useMemo(() => Array.from({ length: total }, (_, i) => at(total > 1 ? i / (total - 1) : 0)), [total]);
  const reached = solved && step === total - 1;

  return (
    <div className={styles.trail} data-shot="trail" role="img" aria-label={`Step ${step + 1} of ${total} on the trail`}>
      <svg className={styles.map} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true">
        <path className={styles.road} d={ROAD} strokeWidth={5} strokeLinecap="round" strokeDasharray="1 11" />
        {steps.map(([x, y], i) => {
          const passed = i < step || (i === step && solved);
          const here = i === step && !solved;
          return (
            <g key={i}>
              {here && <circle className={styles.halo} cx={x} cy={y} r={13} />}
              <circle
                className={styles.step}
                data-state={dataState(passed && 'passed', i === step && solved && 'won', here && 'current')}
                cx={x}
                cy={y}
                r={here ? 9 : 7}
                strokeWidth={here ? 3 : 2}
              />
            </g>
          );
        })}
        <Landmark id={landmark} x={LANDMARK_X} y={LANDMARK_Y} reached={reached} />
      </svg>
    </div>
  );
}
