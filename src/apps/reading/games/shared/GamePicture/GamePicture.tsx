import type { GameShape } from '../../../engine/types';
import { cx } from '@/utils/cx';
import styles from './GamePicture.module.scss';

/**
 * Each game's drawn picture, as on the round 2 Library board: on its Play
 * Shelf Tile (DES-21) and, larger, on its start screen (DES-22a), so a child
 * sees the same picture they tapped. Colours come from the illustration
 * palette (`--illo-tile-*`) and roles, through classes in the module; each
 * picture moves gently with the shared sway or float, which reduced motion
 * stills. A lesson has no picture (its start screen shows its number).
 *
 * Props:  shape: the game's · size: 'tile' (default) | 'large' (the start
 *         screen: every picture the same height)
 */

/** Each game's picture tint: its Tile on the shelf, and its stage's soft blobs. */
export const GAME_TINTS: Record<GameShape, 1 | 2 | 3 | 4 | 5> = {
  jar: 1,
  bubbles: 2,
  plate: 3,
  cards: 4,
  desk: 2,
  map: 1,
  book: 3,
  // 3rd & 4th's shelf: Word Quest's map, Boat Race's boat and Comma Train's
  // train each take a tint of their own (GAME-10a, GAME-13a)
  boat: 2,
  train: 4,
  // Sentence Bakery (GAME-23c), in the middle of the K to 2 shelf
  bakery: 5,
  // Mochi's Hide & Seek (GAME-22h), last on the 1st and 2nd grade shelf and on 3rd & 4th's
  mochi: 5,
  // a lesson has no Tile; its stage takes the Round board's tint
  lesson: 2
};

export function GamePicture({ shape, size = 'tile' }: { shape: GameShape; size?: 'tile' | 'large' }) {
  switch (shape) {
    case 'jar':
      // the Letter Jar: letters jiggling inside a glass jar
      return (
        <svg className={styles.picture} data-size={size} width={96} height={68} viewBox="0 0 120 86" aria-hidden="true">
          <rect className={styles.olive} x={34} y={4} width={52} height={10} rx={4} />
          <path className={styles.glass} d="M38 14h44v58a10 10 0 0 1-10 10H48a10 10 0 0 1-10-10z" strokeWidth={3} />
          <text className={cx(styles.letter, styles.toffee, styles.sway)} x={45} y={48} fontSize={20}>B</text>
          <text className={cx(styles.letter, styles.walnut, styles.sway, styles.later)} x={64} y={60} fontSize={18}>m</text>
          <text className={cx(styles.letter, styles.olive, styles.sway, styles.latest)} x={48} y={74} fontSize={16}>s</text>
        </svg>
      );
    case 'bubbles':
      // Bubble Sounds: three bubbles bobbing
      return (
        <svg className={styles.picture} data-size={size} width={120} height={68} viewBox="0 0 120 68" aria-hidden="true">
          <circle className={cx(styles.bubble, styles.float)} cx={38} cy={34} r={16} strokeWidth={3} />
          <circle className={cx(styles.bubble, styles.float, styles.later)} cx={68} cy={40} r={11} strokeWidth={3} />
          <circle className={cx(styles.bubble, styles.float, styles.latest)} cx={90} cy={46} r={7} strokeWidth={3} />
        </svg>
      );
    case 'plate':
      // Feed Luna (Letter Cookies, GAME-6): two letter cookies
      return (
        <svg className={styles.picture} data-size={size} width={120} height={68} viewBox="0 0 140 80" aria-hidden="true">
          <g className={styles.sway}>
            <circle className={styles.cookie} cx={54} cy={42} r={28} strokeWidth={3} />
            <text className={cx(styles.letter, styles.line)} x={54} y={51} fontSize={26} textAnchor="middle">b</text>
            <circle className={styles.walnut} cx={40} cy={30} r={2.6} />
            <circle className={styles.walnut} cx={70} cy={34} r={2.4} />
            <circle className={styles.walnut} cx={66} cy={60} r={2.6} />
          </g>
          <g className={cx(styles.sway, styles.later)}>
            <circle className={styles.cookieLight} cx={102} cy={50} r={19} strokeWidth={3} />
            <text className={cx(styles.letter, styles.line)} x={102} y={57} fontSize={19} textAnchor="middle">s</text>
          </g>
        </svg>
      );
    case 'cards':
      // Muddled Cards: a face-up card between two shuffling backs
      return (
        <svg className={styles.picture} data-size={size} width={120} height={68} viewBox="0 0 140 80" aria-hidden="true">
          <g transform="rotate(-10 49 39)">
            <rect className={cx(styles.toffee, styles.sway)} x={30} y={12} width={38} height={54} rx={8} />
          </g>
          <rect className={styles.cardFace} x={52} y={10} width={38} height={54} rx={8} strokeWidth={3} />
          <circle className={styles.clay} cx={71} cy={37} r={9} />
          <g transform="rotate(12 93 41)">
            <rect className={cx(styles.toffee, styles.sway, styles.later)} x={74} y={14} width={38} height={54} rx={8} />
          </g>
        </svg>
      );
    case 'desk':
      // What's Missing?: two things on the desk, and the space where one was
      return (
        <svg className={styles.picture} data-size={size} width={130} height={60} viewBox="0 0 130 60" aria-hidden="true">
          <circle className={styles.cookie} cx={24} cy={34} r={14} strokeWidth={2.5} />
          <rect className={styles.leaf} x={48} y={20} width={28} height={28} rx={6} strokeWidth={2.5} />
          <rect className={cx(styles.gone, styles.sway)} x={92} y={20} width={28} height={28} rx={8} strokeWidth={2.5} strokeDasharray="5 5" />
        </svg>
      );
    case 'map':
      // Treasure Path: a dotted path to an X
      return (
        <svg className={styles.picture} data-size={size} width={150} height={64} viewBox="0 0 160 70" aria-hidden="true">
          <path className={styles.path} d="M14 56C40 56 40 14 80 24s40 34 66 14" strokeWidth={4} strokeLinecap="round" strokeDasharray="2 10" />
          <path className={cx(styles.mark, styles.sway)} d="M138 28l12 12M150 28l-12 12" strokeWidth={4} strokeLinecap="round" />
        </svg>
      );
    case 'book':
      // Story Corner: an open book, its right page lifting
      return (
        <svg className={styles.picture} data-size={size} width={104} height={64} viewBox="0 0 120 74" aria-hidden="true">
          <path className={styles.page} d="M60 18c-12-8-28-9-44-6v50c16-3 32-2 44 6z" strokeWidth={3} />
          <path className={cx(styles.page, styles.float)} d="M60 18c12-8 28-9 44-6v50c-16-3-32-2-44 6z" strokeWidth={3} />
        </svg>
      );
    case 'boat':
      // Boat Race: a little sailboat rocking on the waves
      return (
        <svg className={styles.picture} data-size={size} width={120} height={68} viewBox="0 0 140 80" aria-hidden="true">
          <path className={cx(styles.wave, styles.float)} d="M8 68c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0" strokeWidth={3} strokeLinecap="round" />
          <g className={styles.sway}>
            <path className={styles.rope} d="M70 12v40" strokeWidth={3} strokeLinecap="round" />
            <path className={styles.page} d="M74 14l28 34H74z" strokeWidth={3} strokeLinejoin="round" />
            <path className={styles.cookie} d="M36 52h70l-10 12H46z" strokeWidth={3} strokeLinejoin="round" />
          </g>
        </svg>
      );
    case 'train':
      // Comma Train: a little engine pulling a car, a comma on the hook between them
      return (
        <svg className={styles.picture} data-size={size} width={120} height={68} viewBox="0 0 140 80" aria-hidden="true">
          <path className={cx(styles.wave, styles.float)} d="M30 14c-5-5 5-9 0-13" strokeWidth={3} strokeLinecap="round" />
          <g className={styles.sway}>
            <path className={styles.cookie} d="M24 24h12v12H24z" strokeWidth={3} strokeLinejoin="round" />
            <rect className={styles.cookie} x={14} y={34} width={42} height={26} rx={7} strokeWidth={3} />
            <rect className={styles.cookieLight} x={44} y={22} width={22} height={38} rx={4} strokeWidth={3} />
            <rect className={styles.leaf} x={88} y={30} width={44} height={30} rx={6} strokeWidth={3} />
            <path className={styles.rope} d="M66 54h22" strokeWidth={3} strokeLinecap="round" />
            <text className={cx(styles.letter, styles.line)} x={77} y={48} fontSize={30} textAnchor="middle">,</text>
            {[26, 52, 98, 122].map(x => (
              <circle key={x} className={styles.line} cx={x} cy={64} r={6} />
            ))}
          </g>
        </svg>
      );
    case 'bakery':
      // Sentence Bakery: cookies rolling along a belt, the last a small one, for
      // the end mark. Each turns as far as it travels, from one end to the other
      // and round again; standing still, they sit spread along it (GAME-23h)
      return (
        <svg className={styles.picture} data-size={size} width={120} height={68} viewBox="0 0 140 80" aria-hidden="true">
          <rect className={styles.page} x={8} y={52} width={124} height={20} rx={10} strokeWidth={3} />
          {[22, 54, 86, 118].map(x => (
            <circle key={x} className={styles.line} cx={x} cy={62} r={4} />
          ))}
          {[
            { along: 1 / 6, r: 15 },
            { along: 3 / 6, r: 15 },
            { along: 5 / 6, r: 11 }
          ].map(({ along, r }) => {
            const [from, far] = [16, 108];
            const x = from + far * along;
            const roll = {
              '--along': along,
              '--roll-from': `${from - x}px`,
              '--roll-to': `${from + far - x}px`,
              '--roll-turn': `${far / r}rad`
            } as React.CSSProperties;
            return (
              <g key={along} transform={`translate(${x} ${50 - r})`} style={roll}>
                <g className={styles.ride}>
                  <g className={styles.turn}>
                    <circle className={styles.cookie} r={r} strokeWidth={3} />
                    <circle className={styles.line} cx={-r / 3} cy={-r / 3} r={2.5} />
                    <circle className={styles.line} cx={r / 2.4} cy={-r / 12} r={2.5} />
                    {r > 11 && <circle className={styles.line} cx={-r / 5} cy={r / 2} r={2.5} />}
                  </g>
                </g>
              </g>
            );
          })}
        </svg>
      );
    case 'mochi':
      // Mochi's Hide & Seek: Mochi, a gray tabby, bobbing up out of a box, two
      // white paws over its edge
      return (
        <svg className={styles.picture} data-size={size} width={120} height={68} viewBox="0 0 140 80" aria-hidden="true">
          <g className={styles.float}>
            <path className={styles.tabby} d="M49 26l3-19 15 9zM91 26L88 7 73 16z" strokeWidth={3} strokeLinejoin="round" />
            <ellipse className={styles.tabby} cx={70} cy={33} rx={25} ry={20} strokeWidth={3} />
            <path className={styles.stripe} d="M70 15v7M62.5 16.5l1 6M77.5 16.5l-1 6" strokeWidth={3} strokeLinecap="round" />
            <circle className={styles.line} cx={61} cy={33} r={3.5} />
            <circle className={styles.line} cx={80} cy={33} r={3.5} />
            <path className={styles.line} d="M67.5 38h6l-3 3.5z" />
          </g>
          <path className={styles.cookie} d="M38 47h64l-5 27H43z" strokeWidth={3} strokeLinejoin="round" />
          <path className={styles.cookieLight} d="M38 47L24 40l6-6 14 7zM102 47l14-7-6-6-14 7z" strokeWidth={3} strokeLinejoin="round" />
          <rect className={styles.tabbyPaw} x={52} y={42} width={12} height={12} rx={6} strokeWidth={3} />
          <rect className={styles.tabbyPaw} x={76} y={42} width={12} height={12} rx={6} strokeWidth={3} />
        </svg>
      );
    case 'lesson':
      return null;
  }
}
