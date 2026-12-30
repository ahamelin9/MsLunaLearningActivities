// How Mochi and friends are drawn (GAME-22c), as on the look page Alex picks
// from (GAME-22a; .claude/skills/luna-design/pictures/mochi-art.js): SVG text,
// one light from the top left. Its colours are names (`Ink`), set through the
// module's classes: `--illo-mochi-*` in src/styles/tokens/_illustration.scss.

import styles from './Mochi.module.scss';

export type Ink =
  | 'eye' | 'cocoa' | 'panda' | 'barn-edge' | 'maple-edge' | 'slate-edge' | 'bark-edge' | 'barn' | 'acorn-edge'
  | 'ash-edge' | 'iron' | 'plum-brown' | 'leaf-edge' | 'clay-edge' | 'amber-edge' | 'wood-edge' | 'wicker-edge'
  | 'gray' | 'gray-edge' | 'gray-stripe' | 'stone-edge' | 'mouse-edge' | 'rose-edge' | 'iron-light' | 'beak-edge' | 'nose' | 'ear-brown' | 'blush-edge'
  | 'lilac-edge' | 'bark' | 'wagon' | 'maple' | 'honey-edge' | 'sky-edge' | 'teal-edge' | 'pink-nose' | 'coat-edge'
  | 'acorn' | 'clay' | 'balloon-knot' | 'amber' | 'scarf' | 'snow-edge' | 'wood' | 'cream-edge' | 'cheek' | 'leaf'
  | 'ash' | 'patch' | 'beak' | 'wood-light' | 'frog' | 'balloon' | 'blush' | 'mouse' | 'stone' | 'honey'
  | 'leaf-light' | 'lilac' | 'teal' | 'teal-light' | 'sky' | 'puppy' | 'iron-pale' | 'card-light' | 'ear' | 'butter'
  | 'sand' | 'sky-light' | 'lilac-light' | 'piglet-light' | 'frog-light' | 'butter-light' | 'cream' | 'line'
  | 'shine';
/** No colour: `none` draws nothing there, and '' leaves the line out. */
type Fill = Ink | 'none';
type Line = Ink | '';

/** A colour's class, for a fill or a line. */
export const tint = (part: 'fill' | 'line', name: string) => styles[`${part}-${name}`.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())];
const ink = (fill?: Fill, line?: Line) => {
  const names = [fill && fill !== 'none' && tint('fill', fill), line && tint('line', line)].filter(Boolean);
  return `${names.length ? `class="${names.join(' ')}"` : ''}${fill === 'none' || !fill ? ' fill="none"' : ''}`;
};
/** To one decimal place. */
export const n1 = (n: number) => +n.toFixed(1);

/** A path. */
export const P = (d: string, fill: Fill, line?: Line, w = 2, more = '') =>
  `<path d="${d}" ${ink(fill, line)}${line ? ` stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}${more}/>`;
/** An ellipse. */
export const E = (x: number, y: number, rx: number, ry: number, fill: Fill, line?: Line, w = 2, more = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${ink(fill, line)}${line ? ` stroke-width="${w}"` : ''}${more}/>`;
/** A line. */
export const L = (d: string, line: Ink, w: number, more = '') =>
  `<path d="${d}" ${ink('none', line)} stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
/** A box with round corners. */
export const R = (x: number, y: number, w: number, h: number, r: number, fill: Fill, line?: Line, sw = 2, more = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${ink(fill, line)}${line ? ` stroke-width="${sw}"` : ''}${more}/>`;
/** A group, moved, sized, turned and flipped. */
export const G = (x: number, y: number, inside: string, s = 1, turn = 0, flip = 1) =>
  `<g transform="translate(${n1(x)} ${n1(y)})${turn ? ` rotate(${turn})` : ''}${s !== 1 || flip !== 1 ? ` scale(${(n1(s * 100) / 100) * flip} ${n1(s * 100) / 100})` : ''}">${inside}</g>`;

let made = 0;
/** Drawn inside a shape's own edge. Each has an id of its own, as many of these share a page. */
export const within = (d: string, drawing: string) => {
  const id = `mochi-${(made += 1)}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${drawing}</g>`;
};

/** What an animal is coloured in. */
export interface Coat {
  base: Ink;
  edge: Ink;
  soft: Ink;
  ear: Ink;
  eye: Ink;
  paw: Ink;
  /** ears and tail of their own colour */
  earBase?: Ink;
  earEdge?: Ink;
  tail?: Ink;
  /** a fox's dark ear tips, and a ringed tail's rings */
  tip?: Ink;
  bands?: Ink;
  /** marks on its head and its body */
  head?: string;
  body?: string;
}
type TwoTone = Pick<Coat, 'base' | 'edge'>;
export type Mood = 'happy' | 'open';
export type Face = (c: Coat, look: number, mood?: Mood) => string;
/** One ear: -1 on the left, 1 on the right. */
export type Ear = (side: number) => (c: Coat) => string;

/** A limb or a tail: a thick line with an edge. */
export const limb = (d: string, c: TwoTone, w: number) => L(d, c.edge, w + 4) + L(d, c.base, w);

// ---------- a kitten's head, and what every animal has ----------
export const HEAD = 'M0-33C25-33 42-19 42 3S24 33 0 33-42 24-42 3-25-33 0-33z';
export const catEar: Ear = s => c => P(`M${s * 37}-10L${s * 36}-44Q${s * 34}-53 ${s * 26}-47L${s * 5}-29z`, c.earBase ?? c.base, c.earEdge ?? c.edge) + P(`M${s * 31}-20L${s * 31}-40Q${s * 30}-43 ${s * 27}-40L${s * 14}-29z`, c.ear);
export const eyes: Face = (c, look, mood) => mood === 'happy'
  ? L('M-24 5q7-9 14 0M10 5q7-9 14 0', c.eye, 3.4)
  : [-17, 17].map(x => E(x, 3, 6.2, 7.4, c.eye) + E(x - 2 + look, 0, 2.5, 2.8, 'shine') + E(x + 2.4 + look, 6, 1.2, 1.3, 'shine')).join('');
export const catFace: Face = (c, look, mood) => E(0, 15, 17, 11.5, c.soft)
  + E(-29, 14, 6.4, 4, 'cheek', '', 0, ' opacity=".65"') + E(29, 14, 6.4, 4, 'cheek', '', 0, ' opacity=".65"')
  + eyes(c, look, mood)
  + P('M-4 9.5h8c1 0 1 1.5 0 2.5l-3 2.5q-1 1-2 0l-3-2.5c-1-1-1-2.5 0-2.5z', 'nose') + L('M0 15v2.5M-8 17.5q4 5 8 0q4 5 8 0', 'line', 2.2)
  + L('M-33 9l-16-3M-33 15l-16 2M33 9l16-3M33 15l16 2', c.edge, 1.7);
/** A kitten's head: its ears behind it, its marks inside it, and its face. */
export const head = (c: Coat, { look = 0, mood }: { look?: number; mood?: Mood } = {}) =>
  catEar(-1)(c) + catEar(1)(c) + P(HEAD, c.base) + within(HEAD, (c.head ?? '') + L('M-32-14Q-22-29-6-30', 'shine', 5, ' opacity=".45"')) + P(HEAD, 'none', c.edge) + catFace(c, look, mood);
const SCARF: TwoTone = { base: 'scarf', edge: 'leaf-edge' };
export const scarf = (y: number, w = 19, c = SCARF) => P(`M${-w} ${y - 5}Q0 ${y + 7} ${w} ${y - 5}L${w + 2} ${y + 3}Q0 ${y + 17} ${-w - 2} ${y + 3}z`, c.base, c.edge, 1.8) + P(`M-13 ${y + 6}l-5 17 9 2 5-16z`, c.base, c.edge, 1.8);
export const paw = (x: number, y: number, c: Coat, rx = 9.5, ry = 7) => E(x, y, rx, ry, c.paw, c.edge) + L(`M${x - 3} ${y + 1.5}v3.5M${x + 3} ${y + 1.5}v3.5`, c.edge, 1.5);
export const tail = (d: string, c: Coat, w = 12) => limb(d, { base: c.tail ?? c.base, edge: c.earEdge ?? c.edge }, w);
export const inBody = (d: string, c: Coat, marks: string) => P(d, c.base) + within(d, marks) + P(d, 'none', c.edge);
/** Every sitting animal's body. */
export const SIT = 'M-17 22C-33 42-37 84-26 86H26C37 84 33 42 17 22z';
