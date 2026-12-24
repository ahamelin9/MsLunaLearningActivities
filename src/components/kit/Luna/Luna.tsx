/**
 * Luna: Ms. Luna, the pencil the teacher picked (2026-12-21, option C, "The
 * little stub", DES-43): short and round, her point up and her eraser down.
 * Before that she was an owl (DES-15).
 *
 * Props:  mood: 'idle' | 'happy' | 'cheer' | 'think' | 'oops' | 'surprise' |
 *         'listen' | 'sleepy' (default 'idle') · size: px (default 96)
 *         talking?: left out, her mouth follows the voice, moving only while
 *         one of her clips plays; true or false holds it (the Kit page, or
 *         someone else talking, DES-17) · float: a slow bob, for screens
 *         where nothing is being played (DES-15)
 *         onClick (she becomes a button) · label · className is layout only
 * States: the 8 moods re-pose one drawing (eyes, arms, mouth, cheeks, a
 *         tilt); idle, happy, think and listen blink; cheer and surprise pop,
 *         oops wobbles; talking opens her mouth and moves it. What each mood is for, and
 *         one Luna per screen: components.md, "Luna on screen" (DES-12)
 * Tokens: --luna-move, --luna-blink, --luna-talk
 * Reads:  --illo-luna-* (paint, paint-light, paint-deep, wood, lead, eraser,
 *         band, limb, pupil, cheek, mouth), --illo-shine, --illo-shadow,
 *         --ink-soft (the sleepy "z", which floats on the screen, not on her),
 *         --motion-float, --motion-blink, --motion-pop, --motion-wobble,
 *         --motion-talk, --dur-tap, --ease-standard, --radius-card
 * Board:  "Pencil character options", C (DES-43 has the link); where she
 *         stands is still Library (the welcome row), Round (the perch), Done
 *
 * Her colours come only from _illustration.scss, through the classes in her
 * module. A pose is drawing geometry, so it lives here as SVG transforms;
 * the shared motions run on wrappers, in the module.
 */

import { useSpeaking } from '@/utils/useSpeaking';
import { cx } from '@/utils/cx';
import styles from './Luna.module.scss';

export type LunaMood = 'idle' | 'happy' | 'cheer' | 'think' | 'oops' | 'surprise' | 'listen' | 'sleepy';

interface LunaProps {
  mood?: LunaMood;
  size?: number;
  talking?: boolean;
  float?: boolean;
  onClick?: () => void;
  label?: string;
  className?: string;
}

/** Scales a part about its own centre, in the drawing's 200-unit box. */
const grow = (x: number, y: number, by: number) => `translate(${x} ${y}) scale(${by}) translate(${-x} ${-y})`;

/** Her arms, from each side of her body: where the hand ends. */
const ARM = {
  left: { down: 'M51 122 q-16 6 -15 26', out: 'M51 124 q-14 2 -24 -8', up: 'M51 122 q-16 -6 -22 -34', cheek: 'M51 128 q-24 6 -12 -22' },
  right: { down: 'M149 122 q16 6 15 26', out: 'M149 124 q14 2 24 -8', up: 'M149 122 q16 -6 22 -34', cheek: 'M149 128 q24 6 12 -22' }
} as const;

/** Her mouths that are a line; 'open' and 'round' are filled. */
const MOUTH_LINE = {
  smile: 'M91 118 q9 10.5 18 0',
  wide: 'M87 116 q13 17 26 0',
  small: 'M93.5 122 q6.5 -5 13 0',
  wavy: 'M88 121 q6 -7 12 0 t12 0'
} as const;

interface Pose {
  /** the whole pencil, about her feet */
  tilt?: string;
  left?: keyof typeof ARM.left;
  right?: keyof typeof ARM.right;
  /** where her eyes look */
  look?: string;
  /** round (as drawn), big (wide open); or as lines */
  eyes?: 'round' | 'big' | 'smile' | 'closed';
  mouth?: keyof typeof MOUTH_LINE | 'open' | 'round';
  cheeks?: number;
  zzz?: boolean;
}

const POSES: Record<LunaMood, Pose> = {
  idle: {},
  happy: { left: 'out', right: 'out', look: 'translate(0 -2)', mouth: 'wide', cheeks: 1.15 },
  cheer: { left: 'up', right: 'up', eyes: 'smile', mouth: 'open', cheeks: 1.15 },
  think: { tilt: 'rotate(-5 100 186)', right: 'cheek', look: 'translate(4 -5)', mouth: 'small' },
  oops: { look: 'translate(-4 5)', mouth: 'wavy', cheeks: 1.35 },
  surprise: { left: 'up', right: 'up', eyes: 'big', mouth: 'round' },
  listen: { tilt: 'rotate(6 100 186)', left: 'cheek', look: 'translate(-4 0)' },
  sleepy: { tilt: 'rotate(-4 100 186)', eyes: 'closed', zzz: true }
};

/** One eye and its glint; `big` opens it wide, about its own centre. */
function Eye({ cx: x, look, big }: { cx: number; look?: string; big: boolean }) {
  return (
    <g transform={big ? grow(x, 92, 1.2) : look}>
      <circle className={styles.pupil} cx={x} cy={92} r={11.7} />
      <circle className={styles.glint} cx={x + 3.9} cy={87.5} r={3.9} />
    </g>
  );
}

export function Luna({ mood = 'idle', size = 96, talking, float = false, onClick, label, className }: LunaProps) {
  const speaking = useSpeaking();
  const talks = talking ?? speaking;
  const pose = POSES[mood];
  const eyes = pose.eyes ?? 'round';
  // she talks with an open mouth, whatever the mood's own is
  const mouth = talks ? 'talk' : (pose.mouth ?? 'smile');
  const Tag = onClick ? 'button' : 'span';

  return (
    <Tag
      className={cx(styles.root, className)}
      data-mood={mood}
      data-state={talks ? 'talking' : undefined}
      data-float={float || undefined}
      style={{ width: size, height: size }}
      onClick={onClick}
      type={onClick ? 'button' : undefined}
      aria-label={onClick ? (label ?? 'Ms. Luna, tap to hear again') : undefined}
    >
      <span className={styles.figure}>
        <svg className={styles.svg} viewBox="0 0 200 200" aria-hidden="true">
          <ellipse className={styles.shadow} cx={100} cy={190} rx={57} ry={6} />
          <g transform={pose.tilt}>
            {/* her point: the bare wood, and the lead */}
            <path className={styles.wood} d="M48 60 L100 8 L152 60 Z" strokeWidth={7} strokeLinejoin="round" />
            <path className={styles.lead} d="M84.4 23.6 L100 8 L115.6 23.6 q-15.6 6 -31.2 0 Z" strokeWidth={7} strokeLinejoin="round" />
            {/* her body: three painted sides, scalloped where they were sharpened */}
            <path className={styles.paint} d="M45 64 q18.33 -15 36.67 0 q18.33 -15 36.67 0 q18.33 -15 36.66 0 V148 H45 Z" />
            <path className={styles.paintLight} d="M45 64 q10.4 -9 19 -8 V148 H45 Z" />
            <path className={styles.paintDeep} d="M155 64 q-10.4 -9 -19 -8 V148 H155 Z" />
            {/* the metal band, the eraser and her feet */}
            <path className={styles.eraser} d="M46 160 h108 v10 q0 12 -14 12 h-80 q-14 0 -14 -12 Z" />
            <rect className={styles.band} x={43} y={147} width={114} height={15} rx={4} />
            <path className={styles.bandLine} d="M46 154.5 h108" strokeWidth={2.5} />
            <ellipse className={styles.foot} cx={75} cy={184} rx={11} ry={6} />
            <ellipse className={styles.foot} cx={125} cy={184} rx={11} ry={6} />

            <path className={styles.arm} d={ARM.left[pose.left ?? 'down']} strokeWidth={10} strokeLinecap="round" />
            <path className={styles.arm} d={ARM.right[pose.right ?? 'down']} strokeWidth={10} strokeLinecap="round" />

            <ellipse className={styles.cheek} cx={68.5} cy={118} rx={8.5} ry={5.2} transform={pose.cheeks ? grow(68.5, 118, pose.cheeks) : undefined} />
            <ellipse className={styles.cheek} cx={131.5} cy={118} rx={8.5} ry={5.2} transform={pose.cheeks ? grow(131.5, 118, pose.cheeks) : undefined} />

            {(eyes === 'round' || eyes === 'big') && (
              <g className={styles.eyes}>
                <Eye cx={75} look={pose.look} big={eyes === 'big'} />
                <Eye cx={125} look={pose.look} big={eyes === 'big'} />
              </g>
            )}
            {eyes === 'smile' && (
              <path className={styles.line} d="M64.6 96 q10.4 -14 20.8 0 M114.6 96 q10.4 -14 20.8 0" strokeWidth={5.5} strokeLinecap="round" />
            )}
            {eyes === 'closed' && (
              <path className={styles.line} d="M64.6 91 q10.4 8 20.8 0 M114.6 91 q10.4 8 20.8 0" strokeWidth={5} strokeLinecap="round" />
            )}

            <g className={styles.mouthMove}>
              {mouth === 'open' && (
                <path className={styles.mouth} d="M89.6 117 h20.8 q-1.3 17 -10.4 17 q-9.1 0 -10.4 -17 Z" strokeWidth={2} strokeLinejoin="round" />
              )}
              {/* shallow, as talking stretches it */}
              {mouth === 'talk' && (
                <path className={styles.mouth} d="M90.5 117 h19 q-1.2 12 -9.5 12 q-8.3 0 -9.5 -12 Z" strokeWidth={2} strokeLinejoin="round" />
              )}
              {mouth === 'round' && <ellipse className={styles.mouth} cx={100} cy={124} rx={7} ry={8.5} />}
              {mouth !== 'open' && mouth !== 'talk' && mouth !== 'round' && (
                <path className={styles.line} d={MOUTH_LINE[mouth]} strokeWidth={4} strokeLinecap="round" />
              )}
            </g>
          </g>

          {pose.zzz && (
            <path
              className={styles.zzz}
              d="M150 44 h14 l-14 16 h14 M170 24 h9 l-9 10 h9"
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </span>
    </Tag>
  );
}
