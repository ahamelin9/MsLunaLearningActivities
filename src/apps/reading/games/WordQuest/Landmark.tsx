import type { LandmarkId } from '@/data/grade34/kindsOfWords';
import styles from './Landmark.module.scss';

/**
 * The drawing at the end of a world's path (GAME-12a), our own: the Reading
 * Tree (world 1), Pip's house (world 2), the Big Beehive (world 3), and
 * the Water Mill (4), the Lighthouse (5) and the Stone Arch (6) (GAME-12b),
 * and the Rope Bridge (7) and Moon Castle (8) (GAME-12c). An SVG
 * group in a 72 × 88 box, drawn inside the world's picture at its scale, its
 * colours from the illustration palette through classes (colour.md,
 * Illustrations). It pops once it's reached.
 *
 * Props:  id: which drawing · x, y: its box's top left in the picture ·
 *         scale: its size there · reached: the explorer is there
 */

export const LANDMARK_W = 72;
export const LANDMARK_H = 88;

export function Landmark({ id, x, y, scale, reached }: { id: LandmarkId; x: number; y: number; scale: number; reached: boolean }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <g className={styles.landmark} data-state={reached ? 'reached' : undefined} data-shot="quest-landmark">
        <Drawing id={id} />
      </g>
    </g>
  );
}

function Drawing({ id }: { id: LandmarkId }) {
  switch (id) {
    case 'tree':
      return <Tree />;
    case 'house':
      return <House />;
    case 'hive':
      return <Hive />;
    case 'mill':
      return <Mill />;
    case 'lighthouse':
      return <Lighthouse />;
    case 'arch':
      return <Arch />;
    case 'bridge':
      return <Bridge />;
    case 'castle':
      return <Castle />;
  }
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

// the Big Beehive: a woven dome of four bands on a little stand, its round
// door, and a bee on its way home
function Hive() {
  return (
    <>
      <rect className={styles.stand} x={14} y={80} width={44} height={7} rx={2} strokeWidth={2.5} />
      <path
        className={styles.hive}
        d="M10 80c0-9 2-15 5-20-2-5-1-11 3-16-1-6 2-12 8-16 2-5 6-8 10-8s8 3 10 8c6 4 9 10 8 16 4 5 5 11 3 16 3 5 5 11 5 20z"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* the bands of the weave */}
      <path className={styles.band} d="M15 60h42M18 44h36M26 28h20" strokeWidth={2.5} strokeLinecap="round" />
      <path className={styles.door} d="M29 80v-6a7 7 0 0 1 14 0v6z" />
      {/* the bee: wings, a striped body */}
      <g transform="translate(60 18)">
        <ellipse className={styles.wing} cx={-2} cy={-5} rx={4} ry={3} strokeWidth={1.5} />
        <ellipse className={styles.wing} cx={3} cy={-5} rx={4} ry={3} strokeWidth={1.5} />
        <ellipse className={styles.bee} cx={0} cy={0} rx={6} ry={4.5} strokeWidth={1.5} />
        <path className={styles.beeStripe} d="M-1-4v8M2-4v8" strokeWidth={1.8} />
      </g>
    </>
  );
}

// water at a landmark's foot: a band of the river's water, and a glint
function Water() {
  return (
    <>
      <path className={styles.water} d="M2 80q8-4 17 0t17 0 17 0 17 0v8H2z" strokeWidth={2} strokeLinejoin="round" />
      <path className={styles.glint} d="M12 84h8M44 84h10" strokeWidth={2} strokeLinecap="round" />
    </>
  );
}

// the Water Mill: a mill house with its roof, door and window, and its big
// wheel turning in the stream at its foot
function Mill() {
  return (
    <>
      <rect className={styles.walls} x={28} y={42} width={38} height={40} rx={3} strokeWidth={2.5} />
      <path className={styles.roof} d="M23 46 47 22l24 24z" strokeWidth={2.5} strokeLinejoin="round" />
      <path className={styles.door} d="M48 82v-11a5 5 0 0 1 10 0v11z" />
      <rect className={styles.window} x={38} y={52} width={9} height={9} rx={2} strokeWidth={2} />
      <Water />
      {/* the wheel, over the stream, its paddles round the rim */}
      <g transform="translate(22 64)">
        <circle className={styles.wheel} r={17} strokeWidth={2.5} />
        <circle className={styles.wheelRim} r={11} strokeWidth={2} />
        <path className={styles.spoke} d="M0-17V17M-17 0H17M-12-12 12 12M-12 12 12-12" strokeWidth={2} />
        <circle className={styles.hub} r={3.5} />
      </g>
    </>
  );
}

// the Lighthouse: a striped tower on its rock, the lit lamp under a pointed
// cap, and the sea at its foot
function Lighthouse() {
  return (
    <>
      <path className={styles.tower} d="M24 82 30 30h12l6 52z" strokeWidth={2.5} strokeLinejoin="round" />
      <path className={styles.stripe} d="M25.3 72 26.4 62h19.2l1.1 10zM27.6 52l1.1-10h14.6l1.1 10z" />
      <path className={styles.towerLine} d="M24 82 30 30h12l6 52z" strokeWidth={2.5} strokeLinejoin="round" />
      <rect className={styles.lamp} x={29} y={14} width={14} height={13} rx={2} strokeWidth={2.5} />
      <path className={styles.lampBar} d="M36 14v13" strokeWidth={2} />
      <rect className={styles.gallery} x={25} y={26} width={22} height={5} rx={1.5} strokeWidth={2} />
      <path className={styles.cap} d="M27 15 36 5l9 10z" strokeWidth={2.5} strokeLinejoin="round" />
      {/* the light's rays, either side of the lamp */}
      <path className={styles.ray} d="M22 17h-7M22 11l-6-3M50 17h7M50 11l6-3" strokeWidth={2.5} strokeLinecap="round" />
      <Water />
    </>
  );
}

// the Stone Arch: a round arch of stones, its keystone and joints, moss along
// its top
function Arch() {
  return (
    <>
      <path className={styles.stone} d="M6 86V46a30 30 0 0 1 60 0v40H51V47a15 15 0 0 0-30 0v39z" strokeWidth={2.5} strokeLinejoin="round" />
      <path className={styles.joint} d="M36 16v15M14 25l10 9M58 25l-10 9M6 54h15M51 54h15M6 72h15M51 72h15" strokeWidth={2} strokeLinecap="round" />
      {MOSS.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} className={styles.mossEdge} cx={cx} cy={cy} r={r} strokeWidth={4} />
      ))}
      {MOSS.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} className={styles.moss} cx={cx} cy={cy} r={r} />
      ))}
    </>
  );
}

const MOSS: [number, number, number][] = [
  [13, 27, 6],
  [24, 19, 7],
  [37, 16, 7],
  [50, 19, 7],
  [60, 27, 6]
];

// the Rope Bridge: a cliff's edge on each side, a post at each end, and the
// planks hung from two ropes, sagging between them
function Bridge() {
  return (
    <>
      <path className={styles.stone} d="M0 88V62q6-4 14-2v28zM58 88V60q8-2 14 2v26z" strokeWidth={2.5} strokeLinejoin="round" />
      {PLANKS.map(([x, y]) => (
        <rect key={x} className={styles.plank} x={x - 3} y={y - 2} width={6} height={5} rx={1} strokeWidth={1.5} />
      ))}
      <path className={styles.rope} d="M12 46q24 22 48 0M12 58q24 16 48 0" strokeWidth={2.5} strokeLinecap="round" />
      <path className={styles.rope} d="M18 50v9M26 55v7M36 57v8M46 55v7M54 50v9" strokeWidth={1.5} />
      <rect className={styles.post} x={8} y={40} width={7} height={22} rx={2} strokeWidth={2} />
      <rect className={styles.post} x={57} y={40} width={7} height={22} rx={2} strokeWidth={2} />
    </>
  );
}

// the planks' middles, along the lower rope's sag
const PLANKS: [number, number][] = [
  [18, 61],
  [26, 64],
  [36, 66],
  [46, 64],
  [54, 61]
];

// Moon Castle: walls with battlements, two towers with pointed roofs, a round
// gate, a flag, and the moon over it
function Castle() {
  return (
    <>
      <path className={styles.moon} d="M50 4a10 10 0 1 0 10 13 8 8 0 1 1-10-13z" />
      <path className={styles.stone} d="M14 86V48h6v-5h6v5h6v-5h8v5h6v-5h6v5h6v38z" strokeWidth={2.5} strokeLinejoin="round" />
      <rect className={styles.stone} x={4} y={34} width={14} height={52} rx={2} strokeWidth={2.5} />
      <rect className={styles.stone} x={54} y={34} width={14} height={52} rx={2} strokeWidth={2.5} />
      <path className={styles.roof} d="M2 36 11 18l9 18zM52 36l9-18 9 18z" strokeWidth={2.5} strokeLinejoin="round" />
      <path className={styles.flagPole} d="M11 18V8" strokeWidth={2} strokeLinecap="round" />
      <path className={styles.flag} d="M11 8h9l-3 3 3 3h-9z" strokeWidth={1.5} strokeLinejoin="round" />
      <path className={styles.door} d="M29 86V70a7 7 0 0 1 14 0v16z" />
      <rect className={styles.window} x={8} y={46} width={6} height={8} rx={3} strokeWidth={1.5} />
      <rect className={styles.window} x={58} y={46} width={6} height={8} rx={3} strokeWidth={1.5} />
    </>
  );
}
