// A word cookie's drawing (GAME-23h), as Alex picked it: a chocolate chip
// cookie, its baked edge a little uneven, as wide as its word. The word gives
// the dice, so a cookie looks the same on the counter and on the belt, and no
// two words have their chips in the same places.

import { diceOf, f, smooth, type Dice, type Point } from '../Treat/treatArt';

/** How many chips: on a round cookie, more for each width past its height, and the room round each. */
const CHIPS = { round: 5.4, more: 2.4, room: 11 };

/** Where a letter that goes under the line (g, y) is, from left to right. */
export type Tail = [from: number, to: number];

export interface DoughArt {
  /** its edge, the whole way round */
  edge: string;
  /** two small cracks in the top */
  cracks: string[];
  chips: { x: number; y: number; size: number; turn: number }[];
}

/** Points round a box with round ends, about `apart` from each other, each nudged by up to `nudge`. */
function round(w: number, h: number, inset: number, corner: number, apart: number, nudge: number, dice: Dice): Point[] {
  const r = Math.min(corner, h / 2 - inset, w / 2 - inset);
  const [left, right, top, bottom] = [inset + r, w - inset - r, inset + r, h - inset - r];
  const all: Point[] = [];
  const line = (from: Point, to: Point) => {
    const n = Math.floor(Math.hypot(to[0] - from[0], to[1] - from[1]) / apart);
    for (let i = 1; i < n; i += 1) all.push([from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n]);
  };
  const turn = (cx: number, cy: number, start: number) => {
    const n = Math.max(2, Math.round((r * Math.PI) / 2 / apart));
    for (let i = 0; i <= n; i += 1) {
      const angle = start + ((i / n) * Math.PI) / 2;
      all.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
    }
  };
  turn(right, top, -Math.PI / 2);
  line([right + r, top], [right + r, bottom]);
  turn(right, bottom, 0);
  line([right, bottom + r], [left, bottom + r]);
  turn(left, bottom, Math.PI / 2);
  line([left - r, bottom], [left - r, top]);
  turn(left, top, Math.PI);
  line([left, top - r], [right, top - r]);
  // where a corner meets a side there are two together, which would pinch the edge
  const near = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) < apart * 0.55;
  const kept: Point[] = [];
  for (const p of all) if (!kept.length || !near(p, kept[kept.length - 1])) kept.push(p);
  if (near(kept[0], kept[kept.length - 1])) kept.pop();
  return kept.map(([x, y]) => [x + (dice() - 0.5) * 2 * nudge, y + (dice() - 0.5) * 2 * nudge]);
}

/**
 * Chips above and below the word, never beside it, where one would read as a
 * period, nor under a letter's tail; on an end mark's cookie, round the mark
 * and clear of it.
 */
function strew(w: number, h: number, mark: boolean, tails: Tail[], unit: number, dice: Dice): DoughArt['chips'] {
  const r = Math.min(h / 2, h * 0.46 + 4);
  const want = Math.round(CHIPS.round + (w / h - 1) * CHIPS.more);
  const chips: DoughArt['chips'] = [];
  for (let i = 0; chips.length < want && i < 1400; i += 1) {
    const [x, y, size] = [dice() * w, dice() * h, (4 + dice() * 2.4) * unit];
    const onIt = Math.hypot(x - Math.min(Math.max(x, r), w - r), y - Math.min(Math.max(y, r), h - r)) < r - size * 0.75 - 1.5;
    const underTail = tails.some(([from, to]) => x > from - size && x < to + size);
    const clear = mark ? Math.hypot(x - w / 2, y - h / 2) >= h * 0.27 + size : y <= h * 0.3 - size || (y >= h * 0.74 + size && !underTail);
    if (onIt && clear && chips.every(c => Math.hypot(c.x - x, c.y - y) > c.size + size + CHIPS.room * unit)) chips.push({ x: f(x), y: f(y), size: f(size), turn: f(dice() * 180) });
  }
  return chips;
}

/** The cookie for a word, `w` by `h`, with where its letters' tails are. */
export function doughArt(word: string, w: number, h: number, mark: boolean, tails: Tail[] = []): DoughArt {
  const dice = diceOf(word);
  const unit = h / 80;
  const u = (n: number) => f(n * unit);
  return {
    edge: smooth(round(w, h, 1.5, mark ? h : h * 0.46, 19 * unit, (mark ? 0.7 : 1.2) * unit, dice)),
    cracks: [
      `M${f(w * 0.3)} ${f(h * 0.19)}q${u(5)} ${u(3)} ${u(9)} 0t${u(8)} ${u(1)}`,
      `M${f(w * 0.6)} ${f(h * 0.84)}q${u(5)} ${u(-3)} ${u(9)} 0`
    ],
    chips: strew(w, h, mark, tails, unit, dice)
  };
}
