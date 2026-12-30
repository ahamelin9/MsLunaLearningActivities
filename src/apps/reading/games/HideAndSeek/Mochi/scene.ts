// A whole picture (GAME-22c): Mochi at one place of a thing, in the room it
// stands in, 400 by 320. The small numbers were set by eye on the look page, so
// that no picture could be read as another place.

import type { Spot } from '@/data/hideAndSeek';
import type { Hideout } from '../rounds';
import { E, G, L, P, R, head, paw, tail, tint, within } from './pen';
import { MOCHI, POSES, pawsOver } from './poses';
import { ART, PAIRS, garden, room, shadow, type PairArt, type ThingArt } from './things';
import styles from './Mochi.module.scss';

const FLOOR = 262;

/** Mochi in a place's pose, standing at x, y. */
const mochi = (place: Spot['place'], x: number, y: number, s = 1) => G(x, y - POSES[place].foot * s, POSES[place].draw(MOCHI), s);

/** … with two of a thing. */
function withPair(t: PairArt, place: Spot['place']): string {
  const x = place === 'between' ? t.apart : (t.close ?? t.half + 1);
  const pair = G(200, FLOOR, G(-x, 0, shadow(t.half * 1.1)) + G(x, 0, shadow(t.half * 1.1)) + t.one(-x) + t.one(x));
  if (place === 'between') return pair + mochi(place, 200, FLOOR + 6);
  if (place === 'behind') return mochi(place, 204, FLOOR - (t.tall > 80 ? 26 : 16), 0.96) + pair;
  if (place === 'front') return G(0, -22, pair) + mochi(place, 200, FLOOR + 42, 0.92);
  return G(0, 26, pair) + mochi(place, 200, FLOOR + 16 - t.tall, t.tall > 120 ? 0.54 : 0.74);
}

/** Under a rug's edge: its head and paws out one side, its tail out the other. */
const underRug = (at: number) =>
  G(at, FLOOR, shadow(100)) +
  G(at + 4, FLOOR, G(-66, -20, head(MOCHI, { look: -1.5 }), 0.92, -8)) +
  G(
    at,
    FLOOR,
    P('M-60-8C-48-58-4-66 34-52C62-42 70-24 78-24L98 16H-98L-82-8z', 'lilac', 'lilac-edge') +
      L('M-34-30C-20-46 6-50 28-42', 'lilac-light', 6) +
      P('M-70 0C-50 4-30-2 0-3S60 2 80 7', 'none', 'cream', 3) +
      L('M-90 17v9M-72 17v9M-54 17v9M-36 17v9M-18 17v9M0 17v9M18 17v9M36 17v9M54 17v9M72 17v9M90 17v9', 'lilac-edge', 3)
  ) +
  G(at, FLOOR + 10, paw(-88, 4, MOCHI, 11, 7) + paw(-56, 6, MOCHI, 11, 7)) +
  G(at + 90, FLOOR - 4, tail('M0 4C22 6 34-8 24-22', MOCHI, 11));

/** … with one thing. */
function withThing(t: ThingArt, place: Spot['place'], edge: number): string {
  const at = 200 + (t.at ?? 0);
  const back = (x = at) => G(x, FLOOR, shadow(t.half * 1.08) + t.back());
  const front = (x = at) => G(x, FLOOR, t.front());
  const whole = (x = at) => G(x, FLOOR, shadow(t.half * 1.08) + t.back() + t.front());
  switch (place) {
    case 'in': {
      if (t.inside) return back() + G(at, FLOOR - 44, POSES.on.draw(MOCHI, { mood: 'open' }), 0.6) + front();
      const y = FLOOR + (t.rim ?? 0);
      return back() + G(at, y - 30, POSES.in.draw(MOCHI)) + front() + G(at, y + edge, pawsOver(MOCHI));
    }
    case 'on':
      return whole() + mochi(place, at + (t.wide && !t.flat ? 22 : 0), FLOOR + (t.top ?? 0) + 2);
    case 'under':
      if (t.flat) return underRug(at);
      return back() + mochi(place, at + (t.pole ? 26 : -12), FLOOR + 4, t.pole ? 0.98 : Math.min(1, (Math.abs(t.top ?? -90) - 12) / 78)) + front();
    case 'behind':
      if (t.over) return G(at + 26, FLOOR - t.tall - 28, POSES.in.draw(MOCHI)) + whole() + G(at + 26, FLOOR - t.tall + 4, pawsOver(MOCHI));
      return mochi(place, at + t.half * (t.leans ?? (t.tall > 95 ? 1.02 : 0.78)), FLOOR - 20, 0.96) + whole();
    case 'front':
      return G(0, -22, whole(at + 10)) + mochi(place, at - 14, FLOOR + 42, 0.92);
    case 'next': {
      const s = t.wide ? 0.86 : 0.96;
      const x = Math.max(at - (t.wide ? 74 : 58), t.half + 14);
      return whole(x) + mochi(place, x + t.half + (t.beside ?? 0) + 66 * s, FLOOR + 6, s);
    }
    default:
      return G(0, 26, whole()) + mochi(place, at, FLOOR + 14 - t.tall, t.tall > 120 ? 0.56 : t.tall > 100 ? 0.6 : 0.74);
  }
}

/** The things with a straight edge, where paws sit higher than on a round one. */
const STRAIGHT = ['box', 'wagon', 'bathtub'];

export function sceneArt({ thing, place }: Spot): string {
  if (thing in PAIRS) {
    const t = PAIRS[thing as keyof typeof PAIRS];
    return (t.out ? garden() : room()) + withPair(t, place);
  }
  const t = ART[thing as keyof typeof ART];
  return (t.out ? garden() : room()) + withThing(t, place, STRAIGHT.includes(thing) ? 3 : 14);
}

/** Two eyes, looking out of the dark of the tent. */
const EYES = [-9, 9].map(x => E(x, -31, 6, 6, 'shine') + E(x + 1, -30, 3, 3, 'line')).join('');
/** What's behind whoever hides there: the tent's eyes are the only sign of them. */
const hideoutBack = (at: Hideout) => shadow(ART[at].half * 1.08) + ART[at].back() + (at === 'tent' ? EYES : '');

/** Somewhere a friend hides (GAME-22g), small, for the end of the paw prints. The tent is taller, so it's drawn smaller. */
export const hidingPlace = (at: Hideout) => G(0, 0, hideoutBack(at) + ART[at].front(), at === 'tent' ? 0.76 : 1);

/** Where a friend's feet are once it's out, and how large it is: the box and the bush hide its feet. */
const OUT: Record<Hideout, { feet: number; s: number }> = { bush: { feet: 196, s: 1.04 }, box: { feet: 200, s: 1.04 }, tent: { feet: 268, s: 1 } };

/** … and large, in its room, as on the look page; `friend`: the drawing of who comes out of it. */
export function hideoutArt(at: Hideout, friend?: string): string {
  const { feet, s } = OUT[at];
  const who = friend ? G(200, feet - 86 * s, `<g class="${at === 'tent' ? styles.stepOut : styles.rise}">${friend}</g>`, s) : '';
  const front = G(200, FLOOR, ART[at].front(), 1.15);
  return (
    (ART[at].out ? garden() : room()) +
    G(200, FLOOR, hideoutBack(at), 1.15) +
    // out of the tent it stands in front; else it's behind the front, and none of it shows under the floor
    (at === 'tent' ? front + who : within(`M0-200H400V${FLOOR}H0z`, who) + front)
  );
}

/** One bay of the farm's fence: a post and its two rails. */
const bay = (x: number) => L(`M${x} 76H${x + 40}M${x} 86H${x + 40}`, 'wood-edge', 6) + L(`M${x} 76H${x + 40}M${x} 86H${x + 40}`, 'wood-light', 3.4) + R(x - 4, 66, 8, 28, 3, 'wood-light', 'wood-edge', 1.6);
const barn =
  P('M-46 0V-40L-32-66 0-80 32-66 46-40V0z', 'wagon', 'barn') +
  L('M-52-36L-35-69 0-84 35-69 52-36', 'barn-edge', 7) +
  R(-17, -36, 34, 36, 2, 'barn', 'cream', 3) + L('M-15-34L15-2M15-34L-15-2', 'cream', 2.6) +
  E(0, -56, 8, 8, 'barn-edge', 'cream', 2.6);
/**
 * The farm Mochi's friends live on (Alex, 2026-12-29), empty: 1200 by 170,
 * its barn and fence behind where they stand. An upright screen's frame cuts its sides.
 */
export const farmArt = () =>
  `<rect width="1200" height="170" class="${tint('fill', 'room-sky')}"/>` +
  `<circle cx="860" cy="26" r="14" class="${tint('fill', 'room-sun')}"/>` +
  [[120, 34], [480, 30], [1010, 34]].map(([x, y]) => `<path d="M${x} ${y}c-14 0-16-18-2-19 2-15 24-16 28-3 14-4 22 13 10 22z" class="${tint('fill', 'room-cloud')}"/>`).join('') +
  `<path d="M0 66C130 34 250 44 380 60S620 36 760 54 1010 36 1200 58V170H0z" class="${tint('fill', 'room-hill')}"/>` +
  `<rect y="84" width="1200" height="86" class="${tint('fill', 'room-grass')}"/>` +
  Array.from({ length: 31 }, (_, i) => bay(i * 40 - 10)).join('') +
  G(650, 98, barn, 1.15);
/** The ground under a friend. */
export const friendShadow = () => E(0, 87, 40, 6, 'line', '', 0, ' opacity=".13"');
