// Mochi (GAME-22c): the kitten's coat, and a pose for each place, as Alex liked
// in hers ("change its whole structure based on where it is located"). Each is
// drawn with its head at 0 0.

import type { Place } from '@/data/hideAndSeek';
import { E, G, L, P, SIT, head, inBody, limb, paw, scarf, tail, type Coat, type Mood } from './pen';

/** Mochi's coat: a soft gray tabby's, white in front and on the paws (Alex's pick, 2026-12-26). */
export const MOCHI: KittenCoat = {
  base: 'gray', edge: 'gray-edge', soft: 'shine', ear: 'ear', eye: 'line', paw: 'shine',
  head: L('M0-36V-21M-11-35l2 12M11-35l-2 12M-42 0l10 2M42 0l-10 2', 'gray-stripe', 4.6),
  body: L('M-34 46l11 2M-34 58l11 1M34 46l-11 2M34 58l-11 1', 'gray-stripe', 4.6),
  side: L('M26 8v15M38 8v15M50 10v14', 'gray-stripe', 5),
  crouched: L('M22-10v14M36-10v15M50-6v15', 'gray-stripe', 5)
};
/** A kitten's marks as it's seen from the side, too: standing, and crouched. */
export interface KittenCoat extends Coat {
  side?: string;
  crouched?: string;
}

// each is drawn with its head at 0 0; `foot` is how far below that it stands
interface Pose {
  /** how far below its head it stands */
  foot: number;
  draw: (c: KittenCoat, more?: { mood?: Mood }) => string;
}
/** Its paws over the edge of what it's in, drawn in front of that thing. */
export const pawsOver = (c: Coat) => [-24, 24].map(x => E(x, 0, 10.5, 9.5, c.paw, c.edge) + L(`M${x - 3.5} 2v4.5M${x + 3.5} 2v4.5`, c.edge, 1.6)).join('');

export const POSES: Record<Place, Pose> = {
  /** on: sat up straight, pleased, its tail hanging down over the edge */
  on: { foot: 86, draw: (c, o) => tail('M24 78C44 82 44 100 40 116', c) + inBody(SIT, c, E(0, 52, 13, 22, c.soft) + (c.body ?? '')) + paw(-11, 82, c) + paw(11, 82, c) + scarf(29) + head(c, { ...o, mood: o?.mood ?? 'happy' }) },
  /** in front of: sat waving at us */
  front: { foot: 86, draw: (c, o) => tail('M-22 78C-46 84-52 62-42 50', c) + inBody(SIT, c, E(0, 52, 13, 22, c.soft) + (c.body ?? '')) + paw(-11, 82, c) + scarf(29) + head(c, o) + limb('M20 48C32 46 42 36 45 24', c, 13) + E(46, 20, 9.5, 9, c.paw, c.edge) + L('M42 14v3.5M46 12.5v3.5M50 14v3.5', c.edge, 1.5) },
  /** behind: leaning out to look, a paw up on the edge */
  behind: { foot: 86, draw: (c, o) => tail('M-20 76C-44 74-50 52-42 36', c) + inBody(SIT, c, E(0, 52, 13, 22, c.soft) + (c.body ?? '')) + paw(11, 82, c) + scarf(29) + G(0, 0, head(c, { ...o, look: -2 }), 1, 9) },
  /** next to: standing side on, its tail up like a question mark */
  next: { foot: 72, draw: (c, o) => tail('M62 28C84 22 86-2 74-12C64-20 54-10 62-3', c, 11)
    + limb('M20 50V64', c, 14) + limb('M58 50V64', c, 14)
    + inBody('M-6 14C10 6 48 6 60 14C74 24 70 56 58 58H4C-12 54-16 26-6 14z', c, c.side ?? '')
    + limb('M2 50V65', c, 14) + limb('M44 50V65', c, 14) + [2, 44].map(x => paw(x - 2, 67, c, 10, 6)).join('') + G(-14, 0, scarf(30, 17) + head(c, { ...o, look: -2 })) },
  /** under: crouched low, looking out */
  under: { foot: 40, draw: (c, o) => tail('M50 32C80 38 84 16 66 10', c, 11) + inBody('M-10 40C-14 6 6-8 30-7S68 14 64 40z', c, c.crouched ?? '') + paw(46, 37, c, 12, 6) + G(-10, 6, head(c, { ...o, look: -1.5 })) + paw(-30, 38, c, 10.5, 6.5) + paw(4, 38, c, 10.5, 6.5) },
  /** between: up on its back legs, a paw out to each side */
  between: { foot: 88, draw: (c, o) => tail('M14 74C34 92 48 78 42 64', c, 10) + limb('M-11 72V82', c, 15) + limb('M11 72V82', c, 15) + paw(-13, 84, c, 11, 6.5) + paw(13, 84, c, 11, 6.5)
    + inBody('M-16 22C-25 40-25 76-17 78H17C25 76 25 40 16 22z', c, E(0, 52, 11, 21, c.soft) + (c.body ?? '')) + limb('M-17 38C-30 42-40 40-50 34', c, 12.5) + limb('M17 38C30 42 40 40 50 34', c, 12.5) + E(-53, 32, 8.5, 8.5, c.paw, c.edge) + E(53, 32, 8.5, 8.5, c.paw, c.edge) + scarf(29) + head(c, { ...o, mood: 'happy' }) },
  /** above: floating on a balloon, its legs dangling */
  above: { foot: 98, draw: (c, o) => L('M0 0C-3-36 3-46 0-58', 'wood-edge', 2.4) + P('M-5-55h10l-5-9z', 'balloon-knot', 'blush-edge', 1.6) + E(0, -88, 27, 30, 'balloon', 'blush-edge') + L('M-16-95q3-13 13-16', 'shine', 5, ' opacity=".6"')
    + tail('M8 66C22 84 42 76 40 58', c, 10) + limb('M-12 66C-15 76-17 82-20 90', c, 14) + limb('M12 66C15 76 17 82 20 90', c, 14) + E(-21, 91, 9, 8, c.paw, c.edge) + E(21, 91, 9, 8, c.paw, c.edge)
    + inBody('M-16 22C-26 40-26 70-15 74H15C26 70 26 40 16 22z', c, E(0, 50, 11, 19, c.soft) + (c.body ?? '')) + limb('M-17 38C-28 38-38 30-44 22', c, 12.5) + limb('M17 38C28 38 38 30 44 22', c, 12.5) + E(-46, 18, 8.5, 8.5, c.paw, c.edge) + E(46, 18, 8.5, 8.5, c.paw, c.edge) + scarf(29) + head(c, o) },
  /** in: only its head and its paws over the edge (the paws go in front of the thing) */
  in: { foot: 26, draw: (c, o) => inBody('M-26 20C-30 40-30 60-28 70H28C30 60 30 40 26 20z', c, c.body ?? '') + head(c, o) }
};
