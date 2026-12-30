// The things Mochi hides at (GAME-22c), and the two rooms they stand in. The
// words and the places each is drawn with are in src/data/hideAndSeek.ts.

import type { Thing } from '@/data/hideAndSeek';
import { E, G, L, P, R, tint, within, type Ink } from './pen';

/**
 * A thing stands on 0 0, its middle at 0. `front` is drawn over a kitten in it
 * or under it, `back` behind.
 */
export interface ThingArt {
  back: () => string;
  front: () => string;
  /** half its width, and its height */
  half: number;
  tall: number;
  /** where a kitten sits on it, and the edge it looks over from inside */
  top?: number;
  rim?: number;
  /** it stands outside, in the garden */
  out?: boolean;
  wide?: boolean;
  /** a rug: the kitten is under its edge */
  flat?: boolean;
  /** an umbrella: the kitten stands beside its pole */
  pole?: boolean;
  /** a tent: the kitten sits right inside */
  inside?: boolean;
  /** a sofa: from behind, the kitten looks over the top, its paws up */
  over?: boolean;
  /** how far out from behind it the kitten leans, by its half */
  leans?: number;
  /** room for a handle, before a kitten next to it */
  beside?: number;
  /** a bed's headboard is off to the left, so it stands a little that way */
  at?: number;
}
type PairName = 'plants' | 'pillows' | 'trees' | 'boxes' | 'drums';
/** Two of a thing, for "between". */
export interface PairArt {
  one: (x: number) => string;
  half: number;
  tall: number;
  /** how far from the middle each stands with a kitten between them, and without */
  apart: number;
  close?: number;
  out?: boolean;
}

const W = { wood: 'wood', woodL: 'wood-light', woodD: 'wood-edge', card: 'wood-light', cardL: 'card-light', cardD: 'bark', wick: 'patch', wickD: 'wicker-edge', sage: 'leaf', sageL: 'leaf-light', sageD: 'leaf-edge', blush: 'blush', blushL: 'ear', blushD: 'blush-edge', sky: 'sky', skyL: 'sky-light', skyD: 'sky-edge', cream: 'cream', creamD: 'cream-edge', clay: 'clay', clayD: 'clay-edge', lilac: 'lilac', lilacL: 'lilac-light', lilacD: 'lilac-edge', teal: 'teal', tealD: 'teal-edge', honey: 'honey', honeyD: 'honey-edge' } as const satisfies Record<string, Ink>;
const BASKET = 'M-60-54Q0-36 60-54L49-6Q48 0 41 0H-41Q-48 0-49-6z';
export const shadow = (w: number, y = 0) => E(0, y, w, 9, 'line', '', 0, ' opacity=".13"');
const leaf = (x: number, y: number, a: number, s: number, c: Ink = W.sage, d: Ink = W.sageD) => G(x, y, P('M0 0C-14-12-13-34 0-48C13-34 14-12 0 0z', c, d, 1.8) + L('M0-3V-36', d, 1.6), s, a);
const plant = (x: number, pot: Ink = W.clay, potD: Ink = W.clayD) => G(x, 0, leaf(-6, -38, -52, 0.86) + leaf(6, -38, 52, 0.86) + leaf(-4, -40, -26, 1.12, W.sageL) + leaf(4, -40, 26, 1.12, W.sageL) + leaf(0, -40, 0, 1.24) + P('M-24-42H24L18-3Q17 0 13 0H-13Q-17 0-18-3z', pot, potD) + R(-27, -48, 54, 12, 4, pot, potD) + L('M-17-30l3 20', 'shine', 4, ' opacity=".35"'));
const pillow = (x: number, c: Ink, d: Ink, l: Ink) => G(x, 0, P('M-34-60Q0-52 34-60Q42-61 40-52Q33-30 40-6Q42 2 33 1Q0-6-33 1Q-42 2-40-6Q-33-30-40-52Q-42-61-34-60z', c, d) + L('M-24-46q14 3 26 2', l, 5, ' opacity=".8"') + [-14, 0, 14].map(y => L(`M-14 ${y - 27}q7-6 14 0t14 0`, d, 2, ' opacity=".7"')).join(''));
export const ART: Record<Exclude<Thing, PairName>, ThingArt> = {
  box: { half: 62, rim: -66, tall: 78,
    back: () => P('M-54-70H54L46-52H-46z', 'wood-edge', W.cardD), front: () => P('M-58-68H58L54-4Q54 0 50 0H-50Q-54 0-54-4z', W.card, W.cardD) + P('M-58-68L-80-52L-72-46L-55-56z', W.cardL, W.cardD) + P('M58-68L80-52L72-46L55-56z', W.cardL, W.cardD) + P('M-12-68h24v24q-12-6-24 0z', 'sand', '', 0) + L('M-44-56l2 40', 'shine', 4, ' opacity=".35"') + L('M22-20h20M22-13h13', W.cardD, 2.6) },
  basket: { half: 60, rim: -54, tall: 62,
    back: () => E(0, -54, 57, 12, 'acorn-edge', W.wickD), front: () => P(BASKET, W.wick) + within(BASKET, [0, 1, 2, 3].map(r => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => L(`M${k * 16 + (r % 2) * 8 - 6} ${-38 + r * 12}q6-6 12 0`, W.wickD, 3)).join('')).join('')) + P(BASKET, 'none', W.wickD) + L('M-60-54Q0-36 60-54', W.wickD, 9) + L('M-60-54Q0-36 60-54', 'wood-light', 5.5) },
  bathtub: { half: 78, rim: -58, tall: 80,
    back: () => E(0, -58, 74, 11, 'sky', W.creamD) + [[-40, -64, 11], [-22, -70, 13], [38, -66, 12], [22, -70, 10], [52, -62, 8]].map(([x, y, r]) => E(x, y, r, r, 'shine', 'sky-light', 1.6)).join(''), front: () => L('M-46-6l-6 9M46-6l6 9', W.honeyD, 9) + P('M-78-58H78C76-24 62-6 40-6H-40C-62-6-76-24-78-58z', W.cream, W.creamD) + R(-84, -64, 168, 12, 6, 'shine', W.creamD) + L('M-62-44q6 20 20 28', 'shine', 6) },
  cup: { beside: 20, half: 58, rim: -62, tall: 70,
    back: () => L('M52-46C84-54 84-14 46-18', W.skyD, 15) + L('M52-46C84-54 84-14 46-18', W.sky, 11) + E(0, -62, 55, 11, W.skyD, W.skyD), front: () => P('M-58-62Q0-44 58-62C58-24 42-2 26 0H-26C-42-2-58-24-58-62z', W.sky, W.skyD) + L('M-58-62Q0-44 58-62', W.skyD, 8) + L('M-58-62Q0-44 58-62', W.skyL, 4.5) + [[-26, -30], [2, -24], [28, -31], [-12, -12], [16, -10]].map(([x, y]) => E(x, y, 4.6, 4.6, W.cream)).join('') },
  wagon: { out: true, beside: 28, half: 72, rim: -60, tall: 66,
    back: () => L('M66-24C92-28 96-54 100-72', 'iron', 6) + L('M92-74h16', 'iron', 7) + R(-66, -60, 132, 30, 4, 'plum-brown', 'barn-edge'), front: () => R(-70, -54, 140, 36, 6, 'wagon', 'barn') + L('M-60-44h70', 'shine', 5, ' opacity=".35"') + [-44, 44].map(x => E(x, -14, 16, 16, 'iron', 'line') + E(x, -14, 7, 7, 'iron-pale', 'iron-light')).join('') },
  tent: { out: true, half: 84, rim: -20, tall: 112, inside: true,
    back: () => P('M0-112L84 0H-84z', 'iron', W.sageD), front: () => P('M0-112L84 0H42Q28-46 0-88z', W.sageL, W.sageD) + P('M0-112L-84 0H-42Q-28-46 0-88z', W.sage, W.sageD) + L('M0-112v-12', W.woodD, 5) + P('M0-124l20 6-20 7z', W.blush, W.blushD, 1.6) + L('M-46-28l-10 14M52-30l8 12', W.cream, 5, ' opacity=".6"') },
  table: { half: 82, top: -92, tall: 94,
    back: () => L('M-52-82L-50-14M52-82L50-14', W.woodD, 11) + L('M-52-82L-50-14M52-82L50-14', W.wood, 7), front: () => L('M-70-84L-74-3M70-84L74-3', W.woodD, 14) + L('M-70-84L-74-3M70-84L74-3', W.woodL, 10) + R(-84, -96, 168, 17, 7, W.woodL, W.woodD) + L('M-70-90h52', 'shine', 4, ' opacity=".5"') },
  chair: { half: 54, top: -72, tall: 142, leans: 1.3,
    back: () => P('M-44-74V-132Q-44-144-32-144H32Q44-144 44-132V-74z', W.blush, W.blushD) + P('M-31-82V-124Q-31-132-23-132H23Q31-132 31-124V-82z', W.blushL, W.blushD, 1.6) + L('M-36-66V-10M36-66V-10', W.woodD, 9), front: () => L('M-46-64L-49-3M46-64L49-3', W.woodD, 13) + L('M-46-64L-49-3M46-64L49-3', W.woodL, 9) + R(-54, -78, 108, 18, 8, W.blush, W.blushD) + L('M-44-72h34', 'shine', 4, ' opacity=".5"') },
  bed: { half: 104, top: -76, tall: 112, at: -8, wide: true,
    back: () => R(-108, -120, 15, 120, 7, W.wood, W.woodD) + R(94, -90, 13, 90, 6, W.wood, W.woodD), front: () => R(-94, -64, 190, 12, 4, W.woodL, W.woodD) + R(-93, -82, 188, 22, 10, W.cream, W.creamD) + P('M-28-84H88Q96-84 96-76V-62Q96-50 90-52Q78-46 68-53Q56-46 44-53Q32-46 20-53Q8-46-4-53Q-16-46-28-53z', W.lilac, W.lilacD) + L('M-28-73H94', W.lilacL, 5) + P('M-88-82Q-90-98-78-98H-46Q-34-98-36-82z', 'shine', W.creamD) },
  sofa: { over: true, half: 98, top: -48, tall: 92, wide: true,
    back: () => P('M-82-30V-78Q-82-94-64-94H64Q82-94 82-78V-30z', W.teal, W.tealD) + L('M0-90V-50', W.tealD, 2.4), front: () => L('M-78-8v8M78-8v8', W.woodD, 9) + R(-80, -52, 160, 40, 8, 'teal-light', W.tealD) + L('M0-50V-14M-78-30H78', W.tealD, 2.4) + R(-102, -66, 28, 60, 13, W.teal, W.tealD) + R(74, -66, 28, 60, 13, W.teal, W.tealD) + L('M-94-52v18', 'shine', 5, ' opacity=".5"') },
  drum: { half: 54, top: -70, tall: 74,
    back: () => '', front: () => P('M-52-66V-10Q0 12 52-10V-66z', W.clay, W.clayD) + L('M-52-58L-30-6L-6-52L18-1L40-52L52-14', W.cream, 3.6) + L('M-52-10Q0 12 52-10', W.honeyD, 9) + L('M-52-10Q0 12 52-10', W.honey, 5.5) + E(0, -66, 53, 13, W.cream, W.creamD) + L('M-52-62Q0-40 52-62', W.honeyD, 8) + L('M-52-62Q0-40 52-62', W.honey, 4.6) },
  rug: { half: 96, top: 4, tall: 26, wide: true, flat: true,
    back: () => '', front: () => P('M-74-24H74L98 16H-98z', W.lilac, W.lilacD) + P('M-62-17H62L78 9H-78z', 'none', W.cream, 3) + P('M0-14l30 10-30 10-30-10z', W.lilacL, W.lilacD, 1.8) + L('M-90 17v9M-72 17v9M-54 17v9M-36 17v9M-18 17v9M0 17v9M18 17v9M36 17v9M54 17v9M72 17v9M90 17v9', W.lilacD, 3) },
  bench: { out: true, half: 88, top: -70, tall: 116, leans: 1.22, wide: true,
    back: () => L('M-72-70V-112M72-70V-112', W.woodD, 10) + R(-86, -118, 172, 16, 6, W.wood, W.woodD) + R(-86, -97, 172, 15, 6, W.wood, W.woodD), front: () => L('M-70-62L-74-3M70-62L74-3', W.woodD, 14) + L('M-70-62L-74-3M70-62L74-3', W.wood, 10) + R(-90, -76, 180, 16, 7, W.woodL, W.woodD) + L('M-78-70h50', 'shine', 4, ' opacity=".5"') },
  stump: { out: true, half: 56, top: -58, tall: 64,
    back: () => '', front: () => P('M-50-56C-48-30-52-16-68-4Q-40 6-26-3Q0 8 24-2Q42 6 68-3C52-16 48-30 50-56z', 'bark', 'bark-edge') + L('M-30-36v18M-6-30v20M20-38v18M36-26v12', 'bark-edge', 2.8) + E(0, -57, 51, 14, 'card-light', 'bark-edge') + E(0, -57, 33, 8.5, 'none', 'bark', 2.2) + E(0, -57, 15, 3.8, 'none', 'bark', 2.2) + leaf(46, -4, 40, 0.5, W.sageL) },
  bush: { out: true, half: 74, tall: 80,
    back: () => '', front: () => P('M-66 0C-92-6-90-42-64-42C-66-70-34-82-20-66C-6-90 34-86 36-60C64-70 86-44 70-30C92-22 86 0 62 0z', W.sage, W.sageD) + L('M-58-24q8-9 17-3M-28-48q9-9 18-2M14-54q9-8 17-1M36-26q9-9 18-2M-18-18q9-9 18-2', W.sageD, 3) + [[-44, -36], [2, -36], [46, -44], [22, -12], [-34, -8]].map(([x, y]) => E(x, y, 6, 6, W.blushL, W.blushD, 1.6) + E(x, y, 2, 2, W.honey)).join('') },
  umbrella: { out: true, half: 88, tall: 138, pole: true,
    back: () => L('M0-118V-4', W.woodD, 9) + L('M0-118V-4', W.woodL, 5.5) + E(0, -3, 20, 6, 'iron-pale', 'iron-light'), front: () => P('M-92-84C-86-124-44-140 0-140S86-124 92-84Q76-94 61-84Q46-94 30-84Q15-94 0-84Q-15-94-30-84Q-46-94-61-84Q-76-94-92-84z', W.cream, W.blushD) + P('M-30-84C-28-110-14-132 0-140C14-132 28-110 30-84Q15-94 0-84Q-15-94-30-84z', W.blush, W.blushD) + P('M-92-84C-86-120-50-138-14-140C-40-130-58-108-61-84Q-76-94-92-84zM92-84C86-120 50-138 14-140C40-130 58-108 61-84Q76-94 92-84z', W.blush, W.blushD) + E(0, -142, 5, 5, W.woodL, W.woodD) }
};

/** Two of one thing, a little smaller, so there's room between them. */
const twoOf = ({ back, front, tall }: ThingArt, s: number, half: number, apart: number): PairArt => ({ apart, half, tall: tall * s, one: x => G(x, 0, back() + front(), s) });

export const PAIRS: Record<PairName, PairArt> = {
  plants: { apart: 86, half: 40, close: 27, tall: 98, one: x => plant(x, x < 0 ? W.clay : W.sky, x < 0 ? W.clayD : W.skyD) },
  pillows: { apart: 90, half: 40, tall: 62, one: x => x < 0 ? pillow(x, W.honey, W.honeyD, 'butter') : pillow(x, W.blush, W.blushD, W.blushL) },
  trees: { apart: 92, half: 44, tall: 150, out: true, one: x => G(x, 0, P('M-9 0C-6-20-7-40-8-60H8C7-40 6-20 9 0z', 'bark', 'bark-edge') + P('M-36-44C-56-50-54-82-38-88C-44-116-22-134-2-134S44-118 38-90C56-84 56-50 36-44C22-34-20-34-36-44z', x < 0 ? W.sage : W.sageL, W.sageD) + L('M-26-66q8-8 16-2M6-100q8-8 16-2M8-60q8-8 16-2M-18-104q7-8 15-3', W.sageD, 3)) },
  boxes: twoOf(ART.box, 0.74, 44, 104),
  drums: twoOf(ART.drum, 0.86, 46, 94)
};

// ---------- the two rooms, 400 by 320 ----------
export const room = () => `<rect width="400" height="320" class="${tint('fill', 'room-wall')}"/>` + [40, 120, 200, 280, 360].map(x => `<path d="M${x} 0V208" class="${tint('line', 'room-wall-2')}" stroke-width="26"/>`).join('') + `<rect y="208" width="400" height="112" class="${tint('fill', 'room-floor')}"/><rect y="202" width="400" height="9" class="${tint('fill', 'room-board')}"/><path d="M0 246H400M0 286H400M70 211V246M250 211V246M150 246V286M340 246V286" class="${tint('line', 'room-floor-2')}" stroke-width="2.5"/>`;
export const garden = () => `<rect width="400" height="320" class="${tint('fill', 'room-sky')}"/><circle cx="342" cy="48" r="24" class="${tint('fill', 'room-sun')}"/><path d="M52 66c-14 0-16-18-2-19 2-15 24-16 28-3 14-4 22 13 10 22z" class="${tint('fill', 'room-cloud')}"/><path d="M0 200C70 160 150 176 214 194S340 170 400 190V320H0z" class="${tint('fill', 'room-hill')}"/><path d="M0 214C90 200 180 222 260 212S360 206 400 214V320H0z" class="${tint('fill', 'room-grass')}"/><path d="M30 246l4-11 4 11M352 240l4-11 4 11M318 296l4-11 4 11M66 300l4-11 4 11" fill="none" class="${tint('line', 'room-hill')}" stroke-width="4" stroke-linecap="round"/>`;
