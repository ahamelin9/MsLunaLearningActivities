import type { LandmarkId } from '@/data/grade34/kindsOfWords';
import styles from './Landmark.module.scss';

/**
 * The drawing at the end of a world's trail (GAME-12a), our own: the Reading
 * Tree for world 1, Pip's house for world 2. An SVG group in a 72×88 box,
 * drawn inside the trail's map, its colours from the illustration palette
 * through classes (colour.md, Illustrations). It pops once it's reached.
 *
 * Props:  id: which drawing · x, y: its box's top left in the map ·
 *         reached: the child is there
 */
export function Landmark({ id, x, y, reached }: { id: LandmarkId; x: number; y: number; reached: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={styles.landmark} data-state={reached ? 'reached' : undefined} data-shot="trail-landmark">
        {id === 'tree' ? <Tree /> : <House />}
      </g>
    </g>
  );
}

// the Reading Tree: a trunk, a round crown and a star on top
function Tree() {
  return (
    <>
      <path className={styles.trunk} d="M29 86l3-32h8l3 32z" strokeWidth={2.5} strokeLinejoin="round" />
      {/* the crown's outline, then its fill over the inner lines */}
      {CROWN.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} className={styles.crownEdge} cx={cx} cy={cy} r={r} strokeWidth={5} />
      ))}
      {CROWN.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} className={styles.crown} cx={cx} cy={cy} r={r} />
      ))}
      <path
        className={styles.star}
        transform="translate(36 12)"
        d="M0-9 2.3-3.2 8.6-2.8 3.7 1.2 5.3 7.3 0 3.9-5.3 7.3-3.7 1.2-8.6-2.8-2.3-3.2z"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </>
  );
}

const CROWN: [number, number, number][] = [
  [36, 38, 21],
  [19, 48, 14],
  [53, 48, 14]
];

// Pip's house: walls, a roof with a chimney, a round-topped door and two windows
function House() {
  return (
    <>
      <rect className={styles.chimney} x={47} y={22} width={9} height={18} strokeWidth={2.5} />
      <rect className={styles.walls} x={12} y={46} width={48} height={40} rx={3} strokeWidth={2.5} />
      <path className={styles.roof} d="M5 50 36 22l31 28z" strokeWidth={2.5} strokeLinejoin="round" />
      <path className={styles.door} d="M30 86V71a6 6 0 0 1 12 0v15z" />
      <rect className={styles.window} x={17} y={56} width={9} height={9} rx={2} strokeWidth={2} />
      <rect className={styles.window} x={46} y={56} width={9} height={9} rx={2} strokeWidth={2} />
    </>
  );
}
