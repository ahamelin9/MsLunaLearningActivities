// The 36 treats' drawings (GAME-23f), as on the look page Alex picked from
// (GAME-23a; .claude/skills/luna-design/pictures/bakery-treats.js). One light,
// from the top left; every cookie is a thick slab, its shape pushed down 12,
// with toppings over it. Each treat has its own dice, seeded by its name, so
// its chips and crumbs land in the same spots every time.
//
// A drawing is SVG text, since it's a few hundred small shapes that never
// change once drawn. Its colours are names (`Ink`), set through the module's
// classes: `--illo-treat-*` in src/styles/tokens/_illustration.scss.

import styles from './Treat.module.scss';

type Ink =
  | 'dough' | 'dough-light' | 'dough-edge'
  | 'brown' | 'brown-light' | 'brown-edge'
  | 'cocoa' | 'cocoa-light' | 'cocoa-edge'
  | 'pale' | 'pale-light' | 'pale-edge'
  | 'velvet' | 'velvet-light' | 'velvet-edge'
  | 'cream' | 'cream-edge' | 'blush' | 'blush-edge' | 'butter' | 'butter-edge' | 'honey' | 'honey-edge'
  | 'sage' | 'sage-edge' | 'sky' | 'sky-edge' | 'lilac' | 'lilac-edge' | 'choc' | 'choc-edge'
  | 'caramel' | 'caramel-edge' | 'orange' | 'orange-light' | 'orange-edge' | 'berry' | 'berry-edge'
  | 'blue' | 'blue-edge' | 'red' | 'red-edge' | 'leaf' | 'leaf-edge'
  | 'milk' | 'milk-edge' | 'wing-edge' | 'banana' | 'lime' | 'comb' | 'cheek' | 'line' | 'shine';

/** A topping's colour and its outline. */
type Pair = readonly [Ink, Ink];
type Dough = 'dough' | 'brown' | 'cocoa' | 'pale' | 'velvet';
export type Point = [number, number];
export type Dice = () => number;
/** A layer over the slab: it takes the treat's dice and gives SVG. */
type Topping = (r: Dice) => string;

const pair = (name: 'cream' | 'blush' | 'butter' | 'honey' | 'sage' | 'sky' | 'lilac' | 'choc' | 'caramel' | 'orange' | 'berry' | 'blue' | 'red' | 'leaf'): Pair => [name, `${name}-edge`];
const CREAM = pair('cream');
const BLUSH = pair('blush');
const BUTTER = pair('butter');
const HONEY = pair('honey');
const SAGE = pair('sage');
const SKY = pair('sky');
const LILAC = pair('lilac');
const CHOC = pair('choc');
const CARAMEL = pair('caramel');
const ORANGE = pair('orange');
const BERRY = pair('berry');
const BLUE = pair('blue');
const RED = pair('red');
const LEAF = pair('leaf');
/** crumbs of the cookie itself */
const DOUGH_CRUMB: Pair = ['dough', 'dough-light'];
const PALE_CRUMB: Pair = ['pale', 'pale-light'];

// ---------- the pen ----------

const className = (part: 'fill' | 'line', ink: Ink) => styles[`${part}-${ink}`.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())];
/** A shape's colours, as its attributes. */
const ink = (fill?: Ink, line?: Ink) =>
  `class="${[fill && className('fill', fill), line && className('line', line)].filter(Boolean).join(' ')}"${fill ? '' : ' fill="none"'}`;

/** A drawing's own dice, always the same for the same name. */
export function diceOf(name: string): Dice {
  let a = 0;
  for (const c of name) a = (a * 31 + c.charCodeAt(0)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** To one decimal place. */
export const f = (n: number) => +n.toFixed(1);
const around = (cx: number, cy: number, radius: number, angle: number): Point => [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
const times = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
const each = <T>(list: readonly T[], draw: (item: T, i: number) => string) => list.map(draw).join('');

/** A smooth closed line through points. */
export function smooth(p: Point[]): string {
  const n = p.length;
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const [a, b, c, e] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
}
/** A round that isn't quite, as a cookie or a pool of icing is. */
const blob = (r: Dice, radius: number, wobble = 1.6) =>
  smooth(times(14, i => around(60, 52, radius + (r() - 0.5) * 2 * wobble, (i / 14) * Math.PI * 2)));
/** A frilled ring, as piped icing. */
const frill = (radius: number, n: number, deep: number, cx = 60, cy = 52, turn = 0) =>
  smooth(times(n * 2, i => around(cx, cy, radius - (i % 2 ? deep : 0), turn + (i / (n * 2)) * Math.PI * 2)));

/** A filled path. */
const P = (d: string, fill: Ink, line?: Ink, w = 1.5) =>
  `<path d="${d}" ${ink(fill, line)}${line ? ` stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`;
/** A dot. */
const O = (x: number, y: number, radius: number, fill: Ink, line?: Ink, w = 1.2) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${radius}" ${ink(fill, line)}${line ? ` stroke-width="${w}"` : ''}/>`;
/** A line. */
const L = (d: string, line: Ink, w: number, more = '') =>
  `<path d="${d}" ${ink(undefined, line)} stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
/** A rounded box. */
const B = (x: number, y: number, w: number, h: number, rx: number, fill: Ink, line?: Ink, lineW = 1, more = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" ${ink(fill, line)}${line ? ` stroke-width="${lineW}"` : ''}${more}/>`;
const group = (transform: string, inside: string) => `<g transform="${transform}">${inside}</g>`;
/** Kept inside the cookie's own edge. */
const inside = (drawing: string, transform = '') => `<g clip-path="url(#in)"${transform && ` transform="${transform}"`}>${drawing}</g>`;

/** n spots, spread out, between two distances from the middle. */
function spots(r: Dice, n: number, from: number, to: number, gap = 8): Point[] {
  const out: Point[] = [];
  for (let k = 0; out.length < n && k < 900; k += 1) {
    const p = around(60, 52, from + Math.sqrt(r()) * (to - from), r() * 6.283);
    if (out.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > gap)) out.push(p);
  }
  return out;
}

// ---------- toppings ----------

const swirl =
  (c: Pair, radius = 33): Topping =>
  () =>
    P(frill(radius, 11, 4), ...c) +
    P(frill(radius * 0.7, 9, 3.2, 59, 49, 0.3), ...c) +
    P(frill(radius * 0.42, 7, 2.4, 59, 46, 0.6), ...c) +
    P('M53 46c0-6 5-6 6-13 4 5 8 8 7 13-1 5-13 5-13 0z', ...c) +
    L('M36 45c2-7 7-12 13-15M46 47c1-4 3-6 6-8', 'shine', 2.6, ' opacity=".75"');
const icing =
  (c: Pair, radius = 35): Topping =>
  r =>
    P(blob(r, radius, 1.7), ...c) + L('M34 42c3-8 9-13 17-15', 'shine', 3.2, ' opacity=".7"');
const pool =
  (c: Pair, radius = 20): Topping =>
  r =>
    P(blob(r, radius), ...c, 2) + L('M48 46c2-5 6-8 11-9', 'shine', 3, ' opacity=".65"');
const drizzle =
  (c: Pair, w = 4, turn = -28, gap = 7.5): Topping =>
  r => {
    let d = 'M10 24';
    for (let i = 0; i < 66 / gap; i += 1) d += `Q${i % 2 ? 4 : 116} ${f(24 + i * gap)} ${i % 2 ? 12 : 108} ${f(30 + i * gap + r() * 2)}`;
    return inside(L(d, c[1], w + 1.6) + L(d, c[0], w), `rotate(${turn} 60 52)`);
  };
const chips =
  (c: Pair, n = 11, s = 5, to = 34): Topping =>
  r =>
    each(spots(r, n, 0, to, 13), ([x, y]) =>
      group(
        `translate(${f(x)} ${f(y)}) rotate(${f(r() * 180)})`,
        P(`M${-s} 1Q${-s} ${-s} 0 ${-s}T${s} 1Q${s - 1} ${s - 1} 0 ${s - 1}T${-s} 1z`, ...c, 1.1) + L(`M${-s + 2} -1q1-2 3-2`, 'shine', 1.2, ' opacity=".45"')
      )
    );
const crumbs =
  (c: Pair, n = 22, from = 0, to = 33): Topping =>
  r =>
    each(spots(r, n, from, to, 6), ([x, y]) => {
      const w = 3.6 + r() * 2.6;
      const h = 3 + r() * 2;
      return B(x - 2.6, y - 2, w, h, 1.2, ...c, 0.9, ` transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"`);
    });
const sprinkles =
  (colours: Pair[], n = 24, to = 31): Topping =>
  r =>
    each(spots(r, n, 0, to, 7.5), ([x, y], i) => {
      const a = r() * 3.14;
      const c = colours[i % colours.length];
      const d = `M${f(x - 2.6 * Math.cos(a))} ${f(y - 2.6 * Math.sin(a))}L${f(x + 2.6 * Math.cos(a))} ${f(y + 2.6 * Math.sin(a))}`;
      return L(d, c[1], 4) + L(d, c[0], 2.6);
    });
const berries =
  (c: Pair, at: Point[], s: number): Topping =>
  () =>
    each(at, ([x, y]) => O(x, y, s, ...c, 1.4) + L(`M${x - s * 0.5} ${y - s * 0.2}q${s * 0.2}-${s * 0.5} ${s * 0.6}-${s * 0.5}`, 'shine', 1.5, ' opacity=".7"'));
const dust =
  (n = 40, to = 40): Topping =>
  r =>
    each(spots(r, n, 0, to, 4), ([x, y]) => O(x, y, f(0.8 + r() * 0.8), 'milk'));
const cracks =
  (c: Ink): Topping =>
  r =>
    each(spots(r, 6, 8, 34, 14), ([x, y]) => L(`M${f(x - 6)} ${f(y)}q3-${f(2 + r() * 3)} 6 0t6 ${f(r() * 3)}`, c, 1.8, ' opacity=".55"'));
const spiral =
  (c: Pair): Topping =>
  () => {
    const d = each(times(67, i => around(60, 52, 3 + i * 0.52, i * 0.29)), ([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`);
    return L(d, c[1], 7.5) + L(d, c[0], 5);
  };
const petals =
  (n: number, out: number, w: number, h: number, c: Pair): Topping =>
  () =>
    each(times(n, i => (i * 360) / n), turn => `<ellipse cx="60" cy="${52 - out}" rx="${w}" ry="${h}" ${ink(...c)} stroke-width="1.4" transform="rotate(${f(turn)} 60 52)"/>`);
const drawn =
  (drawing: string): Topping =>
  () =>
    drawing;

/** A slice of fruit: its rind, its flesh and the lines between its segments. */
const slice = (rind: Pair, radius: number, flesh: Ink, fleshRadius: number, w: number, segmentW: number) =>
  O(0, 0, radius, ...rind, w) +
  O(0, 0, fleshRadius, flesh) +
  each([0, 60, 120], a => `<path d="M${-fleshRadius} 0H${fleshRadius}" ${ink(undefined, rind[0])} stroke-width="${segmentW}" transform="rotate(${a})"/>`);
const star = ([x, y, s]: number[]) =>
  P(`${each(times(10, i => around(x, y, i % 2 ? s * 0.48 : s, -Math.PI / 2 + i * 0.628)), ([a, b], i) => `${i ? 'L' : 'M'}${f(a)} ${f(b)}`)}Z`, ...BUTTER, 1);

// ---------- cut shapes, for the seasons ----------

const petalShape = (n: number, radius: number, deep: number) =>
  smooth(times(n * 4, i => around(60, 52, radius - (i % 4 === 0 ? deep : i % 4 === 2 ? 0 : 2.4), -Math.PI / 2 + (i / (n * 4)) * Math.PI * 2)));
const LEAF_SHAPE = 'M60 6l9 14 13-6-2 17 20-3-7 14 13 7-19 13 4 10-25-3 1 20h-12l1-20-25 3 4-10L16 49l13-7-7-14 20 3-2-17 13 6z';

// ---------- the treats ----------

interface Art {
  dough: Dough;
  tops: Topping[];
  /** cut in its own shape; the rest are round */
  shape?: string;
}

const ART: Record<string, Art> = {
  'chocolate-chip': { dough: 'dough', tops: [cracks('dough-edge'), chips(CHOC, 12, 5.4, 36)] },
  'pink-sugar-swirl': { dough: 'pale', tops: [swirl(BLUSH)] },
  'double-chocolate': { dough: 'cocoa', tops: [cracks('cocoa-edge'), chips(CHOC, 7, 5.6, 35), chips(CREAM, 5, 4.6, 32)] },
  'cinnamon-roll': { dough: 'brown', tops: [spiral(CARAMEL), drizzle(CREAM, 3.2)] },
  'birthday-cake': { dough: 'pale', tops: [swirl(CREAM), sprinkles([BLUSH, SKY, BUTTER, LILAC, SAGE], 22, 29)] },
  'cookies-and-cream': { dough: 'cocoa', tops: [icing(CREAM), crumbs(CHOC, 22, 4, 30)] },
  'strawberry-jam': { dough: 'pale', tops: [dust(34), drawn(P(frill(28, 13, 3), 'pale-light', 'pale-edge')), pool(RED)] },
  'blueberry-crumb': {
    dough: 'dough',
    tops: [icing(LILAC), crumbs(DOUGH_CRUMB, 16, 18, 32), berries(BLUE, [[52, 48], [66, 45], [60, 58]], 7)]
  },
  'lemon-cloud': { dough: 'pale', tops: [swirl(BUTTER), dust(16, 28)] },
  'caramel-drizzle': { dough: 'dough', tops: [icing(HONEY, 33), drizzle(CARAMEL, 4.2, -24, 11)] },
  'marshmallow-campfire': {
    dough: 'brown',
    tops: [
      pool(CHOC, 33),
      drawn(
        each([[47, 44, -14], [71, 42, 12], [59, 62, 4]], ([x, y, a]) =>
          group(`rotate(${a} ${x} ${y})`, B(x - 10, y - 8, 20, 17, 6.5, 'milk', 'milk-edge', 1.5) + L(`M${x - 6} ${y - 4}h9`, 'caramel', 3, ' opacity=".55"'))
        )
      ),
      crumbs(DOUGH_CRUMB, 9, 24, 33)
    ]
  },
  'apple-pie': {
    dough: 'dough',
    tops: [
      pool(HONEY, 34),
      // a lattice, then the crust round the edge
      drawn(
        inside(
          each([-24, -8, 8, 24].map(k => `M${60 + k} 12V92`).concat([-24, -8, 8, 24].map(k => `M20 ${52 + k}H100`)), d => L(d, 'dough-edge', 9.6) + L(d, 'dough-light', 7))
        )
      ),
      drawn(L(frill(44, 20, 3), 'dough-edge', 9) + L(frill(44, 20, 3), 'dough-light', 6.4))
    ]
  },
  'mint-chip': { dough: 'cocoa', tops: [swirl(SAGE), chips(CHOC, 7, 3.8, 27)] },
  'banana-cream': {
    dough: 'pale',
    tops: [
      icing(CREAM),
      drawn(
        each([[46, 44], [72, 42], [60, 63]], ([x, y]) =>
          O(x, y, 11, 'banana', 'butter-edge', 1.6) + O(x, y, 5.5, 'butter') + each([0, 2.1, 4.2], a => O(...around(x, y, 2.6, a), 1, 'honey-edge'))
        )
      ),
      crumbs(DOUGH_CRUMB, 8, 26, 33)
    ]
  },
  'oatmeal-raisin': { dough: 'brown', tops: [crumbs(PALE_CRUMB, 20, 0, 37), chips(BERRY, 9, 4.2, 34)] },
  'orange-dream': { dough: 'pale', tops: [swirl(ORANGE), drawn(group('translate(74 34) rotate(18)', slice(ORANGE, 11, 'orange-light', 8, 1.8, 1.8)))] },
  'red-velvet': { dough: 'velvet', tops: [cracks('velvet-edge'), chips(CREAM, 8, 5, 34), drizzle(CREAM, 3, 32, 9)] },
  'coconut-snow': {
    dough: 'pale',
    tops: [
      icing(CREAM),
      r =>
        each(spots(r, 34, 0, 32, 6), ([x, y]) => {
          const flake = `M${f(x - 3)} ${f(y)}q3-3 6 0`;
          const turned = () => ` transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"`;
          return L(flake, 'milk-edge', 3.4, turned()) + L(flake, 'shine', 2, turned());
        })
    ]
  },
  'raspberry-ripple': { dough: 'pale', tops: [icing(BLUSH), drawn(L('M38 40q11-12 22 0t22 0M36 54q12-12 24 0t24 0M42 68q9-10 18 0t18 0', 'berry', 4.6))] },
  'honey-bee': {
    dough: 'dough',
    tops: [
      pool(HONEY, 34),
      // a honeycomb, and a bee on it
      drawn(
        `<g clip-path="url(#in)" ${ink(undefined, 'comb')} stroke-width="2.4">${each(times(5, y => y), y =>
          each(times(5, x => x), x => `<path d="M${22 + x * 17 + (y % 2) * 8.5} ${20 + y * 15}l8.5-5 8.5 5v10l-8.5 5-8.5-5z"/>`)
        )}</g>` +
          group(
            'translate(66 46) rotate(-14)',
            `<ellipse cx="-3" cy="-11" rx="6" ry="8" ${ink('milk', 'wing-edge')} stroke-width="1.3"/><ellipse cx="7" cy="-10" rx="5" ry="7" ${ink('milk', 'wing-edge')} stroke-width="1.3"/><ellipse rx="14" ry="9.5" ${ink('butter', 'line')} stroke-width="1.6"/><path d="M-4-9v18M3-9.3v18.6" ${ink(undefined, 'line')} stroke-width="3.6"/><circle cx="-9" cy="-1.5" r="1.5" ${ink('line')}/>`
          )
      )
    ]
  },
  'waffle-and-butter': {
    dough: 'dough',
    tops: [
      drawn(inside(each([-26, -13, 0, 13, 26], k => L(`M${60 + k} 12V92M20 ${52 + k}H100`, 'dough-edge', 3.6)))),
      pool(CARAMEL, 17),
      drawn(
        group(
          'rotate(-10 60 50)',
          `<path d="M49 46l11-5 11 5v8l-11 6-11-6z" ${ink(...BUTTER)} stroke-width="1.6" stroke-linejoin="round"/><path d="M49 46l11 6 11-6M60 52v8" ${ink(undefined, 'butter-edge')} stroke-width="1.4"/>`
        )
      )
    ]
  },
  'pretzel-crunch': {
    dough: 'dough',
    tops: [
      icing(CHOC, 34),
      drawn(
        each<[Ink, number]>([['choc', 8.4], ['dough-edge', 5.4]], ([c, w]) => L('M60 54C46 34 34 36 36 50s20 20 34 4M60 54C74 34 86 36 84 50S64 70 50 54M46 66q14 9 28 0', c, w))
      ),
      r => each(spots(r, 12, 6, 27, 8), ([x, y]) => B(x, y, 2.8, 2.8, 0.6, 'milk'))
    ]
  },
  'lime-pie': {
    dough: 'brown',
    tops: [icing(SAGE, 34), crumbs(DOUGH_CRUMB, 16, 25, 33), drawn(P(frill(15, 8, 2.6), ...CREAM) + group('translate(62 46)', slice(LEAF, 9, 'lime', 6.4, 1.6, 1.5)))]
  },
  'night-sky': {
    dough: 'cocoa',
    tops: [icing(BLUE), drawn(each([[42, 38, 5], [74, 36, 4], [48, 66, 4], [80, 58, 5], [60, 50, 7]], star)), dust(14, 32)]
  },

  // three a season, each cut in its own shape
  'spring-daisy': {
    dough: 'pale',
    shape: petalShape(6, 45, 11),
    tops: [petals(6, 25, 11, 16, CREAM), drawn(O(60, 52, 12, ...HONEY, 1.8)), r => each(spots(r, 8, 0, 8, 4), ([x, y]) => O(x, y, 1.1, 'honey-edge'))]
  },
  butterfly: {
    dough: 'pale',
    shape: 'M60 36C54 16 22 10 17 26c-4 13 4 24 17 27-10 3-15 13-9 24 7 11 26 5 35-14 9 19 28 25 35 14 6-11 1-21-9-24 13-3 21-14 17-27C98 10 66 16 60 36z',
    tops: [
      drawn(
        P('M55 42C48 24 28 20 25 30c-2 9 6 17 19 19zM65 42c7-18 27-22 30-12 2 9-6 17-19 19z', ...LILAC) +
          P('M54 62c-8 12-20 16-23 10s4-14 14-15zM66 62c8 12 20 16 23 10s-4-14-14-15z', ...BLUSH) +
          L('M60 34V74', 'choc', 7) +
          each([[34, 34, 3.6], [86, 34, 3.6], [37, 68, 2.8], [83, 68, 2.8]], ([x, y, s]) => O(x, y, s, 'milk'))
      )
    ]
  },
  'rain-cloud': {
    dough: 'pale',
    shape: 'M34 82C17 82 11 60 27 54c-3-17 17-25 27-14 7-17 36-13 35 8 17 1 19 34-3 34z',
    tops: [
      drawn(
        P('M37 74C26 74 23 61 34 59c-2-13 15-18 21-8 6-12 27-9 26 6 12 1 13 17-1 17z', ...SKY) +
          L('M41 61q2-5 7-5M60 52q4-5 9-3', 'shine', 2.6, ' opacity=".8"') +
          each([[42, 67], [58, 64], [74, 67]], ([x, y]) => P(`M${x} ${y - 6}q6 8 0 10q-6-2 0-10z`, ...BLUE, 1.1))
      )
    ]
  },
  sunshine: {
    dough: 'pale',
    shape: petalShape(11, 45, 7),
    tops: [drawn(P(petalShape(11, 38, 6), ...BUTTER) + O(60, 52, 20, ...HONEY, 1.8) + L('M47 45q4-7 11-8', 'shine', 3, ' opacity=".7"'))]
  },
  watermelon: {
    dough: 'pale',
    shape: 'M14 34c-3-5 4-8 9-6 24 6 50 6 74 0 5-2 12 1 9 6C96 68 78 88 60 88S24 68 14 34z',
    tops: [
      drawn(
        P('M22 38c25 6 51 6 76 0-8 27-23 43-38 43S30 65 22 38z', ...RED) +
          L('M20 34c26 7 54 7 80 0', 'leaf-edge', 8) +
          L('M20 34c26 7 54 7 80 0', 'leaf', 5) +
          each([[42, 52], [60, 50], [78, 52], [51, 64], [69, 64]], ([x, y]) => P(`M${x} ${y - 4}q5 6 0 8q-5-2 0-8z`, 'line'))
      )
    ]
  },
  'ice-pop': {
    dough: 'pale',
    shape: 'M36 34C36 2 84 2 84 34v34c0 5-3 7-7 7H67v13c0 9-14 9-14 0V75H43c-4 0-7-2-7-7z',
    tops: [
      drawn(
        P('M42 35C42 9 78 9 78 35v32c0 2-1 3-3 3H45c-2 0-3-1-3-3z', ...BLUSH) +
          P('M42 35C42 9 78 9 78 35v3q-6 6-12 0t-12 0-12 0z', ...ORANGE) +
          L('M52 46v16M66 46v16', 'shine', 3.4, ' opacity=".6"')
      )
    ]
  },
  'maple-leaf': {
    dough: 'brown',
    shape: LEAF_SHAPE,
    tops: [
      drawn(
        group('translate(60 50) scale(.78) translate(-60 -52)', P(LEAF_SHAPE, ...ORANGE, 2)) +
          L('M60 24v56M60 50l19-14M60 50L41 36M60 62l20-6M60 62l-20-6', 'orange-edge', 2.6)
      )
    ]
  },
  pumpkin: {
    dough: 'dough',
    shape: 'M52 20c-1-6 0-9 3-13l10 3c-3 4-3 6-3 9 30-10 50 11 46 36-4 27-28 36-48 30-20 6-44-3-48-30-4-25 13-44 40-35z',
    tops: [
      drawn(
        P('M60 28c26-8 41 8 38 27-3 20-22 27-38 22-16 5-35-2-38-22-3-19 12-35 38-27z', ...ORANGE) +
          L('M60 28c-14 12-14 38 0 49M60 28c14 12 14 38 0 49M46 28c-19 10-19 38-4 48M74 28c19 10 19 38 4 48', 'orange-edge', 2.4) +
          P('M54 27q0-8 4-13l7 2q-3 6-1 11z', ...LEAF)
      )
    ]
  },
  acorn: {
    dough: 'pale',
    shape: 'M56 14V6h9v8c22 1 38 12 38 27 0 5-3 7-7 7-1 21-14 33-36 43-22-10-35-22-36-43-4 0-7-2-7-7 0-15 16-26 39-27z',
    tops: [
      drawn(
        P('M33 47c0 17 11 27 27 35 16-8 27-18 27-35z', ...CARAMEL) +
          P('M60 21c-20 0-34 9-34 20 0 4 2 6 6 6h56c4 0 6-2 6-6 0-11-14-20-34-20z', ...CHOC) +
          L('M36 40l8-9M50 41l10-13M66 41l10-10M80 41l5-6', 'cocoa-light', 2.6) +
          L('M42 56q2 9 9 14', 'shine', 3, ' opacity=".5"')
      )
    ]
  },
  snowflake: {
    dough: 'pale',
    shape: smooth(times(24, i => around(60, 52, [46, 34, 22, 34][i % 4], -Math.PI / 2 + (i / 24) * Math.PI * 2))),
    tops: [
      drawn(
        each([0, 60, 120], a =>
          group(`rotate(${a} 60 52)`, L('M60 16V88M52 24l8 8 8-8M52 80l8-8 8 8', 'sky-edge', 7) + L('M60 16V88M52 24l8 8 8-8M52 80l8-8 8 8', 'milk', 4.4))
        ) + O(60, 52, 6, ...SKY, 1.6)
      )
    ]
  },
  'warm-mitten': {
    dough: 'brown',
    shape: 'M36 88V60C22 58 10 46 16 36c6-9 17-2 22 6 0-22 6-36 26-36s28 14 28 34v48z',
    tops: [
      drawn(
        P('M42 72V54C30 54 20 45 22 39c4-6 14 1 20 12 0-26 5-38 22-38s22 12 22 28v31z', ...RED) +
          P('M39 70h50v13H39z', ...CREAM) +
          L('M47 73v7M55 73v7M64 73v7M73 73v7M81 73v7', 'cream-edge', 2.4) +
          L('M50 40l6 6 6-6 6 6 6-6 6 6', 'cream', 3.4)
      )
    ]
  },
  'hot-cocoa': {
    dough: 'pale',
    shape: 'M24 20c0-8 62-8 62 0v10c26-4 26 40-3 38-4 13-9 18-28 18S24 80 24 60z',
    tops: [
      drawn(
        P('M31 26c0-6 48-6 48 0v34c0 15-8 19-24 19S31 75 31 60z', ...RED) +
          L('M80 37c14-3 14 24 0 22', 'red-edge', 9) +
          L('M80 37c14-3 14 24 0 22', 'red', 6) +
          `<ellipse cx="55" cy="26" rx="24" ry="7" ${ink(...CHOC)} stroke-width="1.5"/>` +
          each([[47, 24], [58, 22], [64, 28]], ([x, y]) => B(x - 5, y - 4, 10, 8, 3, 'milk', 'milk-edge', 1.2)) +
          P('M55 64c-13-8-8-18-1-13l1 1 1-1c7-5 12 5-1 13z', ...CREAM)
      )
    ]
  }
};

/** The slab: the shape again and again, a little lower each time. */
const slab = (shape: string, steps: number[], colours: string) => each(steps, dy => `<path d="${shape}" transform="translate(0 ${dy})" ${colours}/>`);
const shapeOf = (art: Art, r: Dice) => art.shape ?? blob(r, 47, 1.7);

const FACE =
  each([50, 70], x => O(x, 54, 3.4, 'line') + O(x + 1.2, 52.8, 1.1, 'shine')) +
  L('M55 59q5 5.5 10 0', 'line', 2.2) +
  `<g opacity=".75">${each([43.5, 76.5], x => O(x, 60, 3.6, 'cheek'))}</g>`;

/** A treat's drawing, for a 120 by 120 SVG; `id` names its clip, once a page. */
export function treatArt(treat: { id: string; name: string }, id: string): string {
  const art = ART[treat.id];
  if (!art) return '';
  const r = diceOf(treat.name);
  const shape = shapeOf(art, r);
  const [mid, light, edge]: [Ink, Ink, Ink] = [art.dough, `${art.dough}-light`, `${art.dough}-edge`];
  return (
    `<defs><clipPath id="${id}">${art.shape ? `<path d="${shape}"/>` : '<circle cx="60" cy="52" r="42"/>'}</clipPath></defs>` +
    `<ellipse cx="60" cy="103" rx="42" ry="7" class="${styles.shadow}"/>` +
    slab(shape, [12, 10.5, 9, 7.5, 6, 4.5, 3, 1.5], ink(edge)) +
    P(shape, mid, edge, 1.6) +
    `<path d="${shape}" ${ink(light)} transform="translate(60 51) scale(.93) translate(-60.8 -52.8)"/>` +
    each(art.tops, top => top(r)).replaceAll('url(#in)', `url(#${id})`) +
    FACE
  );
}

/** One not baked yet: its shape alone. */
export function treatShape(treat: { id: string; name: string }): string {
  const art = ART[treat.id];
  if (!art) return '';
  const shape = shapeOf(art, diceOf(treat.name));
  return slab(shape, [12, 9, 6, 3, 0], `class="${styles.gone}"`) + `<path d="${shape}" class="${styles.goneTop}"/>`;
}
