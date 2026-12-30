// Mochi's 20 friends, drawn (GAME-22g), as on the look page: each sits waving,
// its head at 0 0. Who they are is in ../friends.ts.

import { E, G, HEAD, L, P, R, SIT, catEar, catFace, eyes, inBody, limb, n1, paw, tail, within, type Coat, type Ear, type Face, type Ink } from './pen';

interface FriendArt {
  coat: Coat;
  ears?: keyof typeof EARS | Ear;
  face: Face;
  tail: keyof typeof TAILS;
  hat?: keyof typeof HATS;
  /** held in its paws */
  hold?: keyof typeof HATS;
  /** behind its head: a mane, spikes */
  behind?: string;
  /** over its head: floppy ears */
  over?: (c: Coat) => string;
  /** its face's marks stay inside its head's edge */
  clip?: boolean;
  wool?: boolean;
  /** wings, in place of paws and a waving arm */
  wings?: boolean;
  /** arms of their own colour */
  arms?: Ink;
}

const both = (one: (side: number) => string) => one(-1) + one(1);
/** A round ear, sized and placed. */
const round = (r = 13, y = -27, x = 28): Ear => k => c => E(k * x, y, r, r, c.earBase ?? c.base, c.earEdge ?? c.edge) + E(k * x, y + 1, r * 0.55, r * 0.55, c.ear);
const EARS = {
  cat: catEar,
  long: k => c => P(`M${k * 5}-28C${k * 0}-62 ${k * 8}-90 ${k * 18}-90C${k * 31}-90 ${k * 31}-58 ${k * 27}-24z`, c.base, c.edge) + P(`M${k * 12}-32C${k * 9}-58 ${k * 13}-78 ${k * 18}-78C${k * 24}-78 ${k * 24}-54 ${k * 21}-30z`, c.ear),
  fox: k => c => P(`M${k * 39}-8L${k * 41}-50Q${k * 40}-59 ${k * 31}-53L${k * 4}-29z`, c.base, c.edge) + P(`M${k * 40.5}-38L${k * 41}-50Q${k * 40}-59 ${k * 31}-53L${k * 23}-46z`, c.tip ?? 'line', c.edge, 1.4) + P(`M${k * 32}-20L${k * 34}-42L${k * 14}-29z`, c.ear),
  fluffy: k => c => P(`M${k * 24}-28C${k * 30}-46 ${k * 52}-46 ${k * 55}-30C${k * 64}-22 ${k * 58}-4 ${k * 46}-4C${k * 38}-2 ${k * 34}-6 ${k * 32}-8z`, c.base, c.edge) + E(k * 44, -22, 9.5, 11, c.soft),
  side: k => c => G(k * 46, -4, E(0, 0, 14, 7.5, c.base, c.edge) + E(k * 2, 1, 8, 3.8, c.ear), 1, k * 18),
  pig: k => c => P(`M${k * 36}-18C${k * 42}-36 ${k * 38}-46 ${k * 34}-46C${k * 24}-44 ${k * 14}-38 ${k * 10}-30z`, c.base, c.edge) + P(`M${k * 38}-42Q${k * 24}-42 ${k * 24}-24Q${k * 34}-26 ${k * 38}-42z`, c.ear, c.edge, 1.4)
} satisfies Record<string, Ear>;
/** Floppy ears hang in front of the head. */
const floppy = (c: Coat) => both(k => P(`M${k * 20}-30C${k * 42}-40 ${k * 58}-16 ${k * 54} 12Q${k * 49} 25 ${k * 41} 15C${k * 37} 4 ${k * 36}-10 ${k * 20}-30z`, c.earBase ?? c.base, c.earEdge ?? c.edge));
const cheeks = E(-29, 14, 6.4, 4, 'cheek', '', 0, ' opacity=".65"') + E(29, 14, 6.4, 4, 'cheek', '', 0, ' opacity=".65"');
const smileAt = (y: number) => L(`M0 ${y}v2.5M-8 ${y + 2.5}q4 5 8 0q4 5 8 0`, 'line', 2.2);
interface FaceOf {
  /** half its width and height; false for none */
  muzzle?: readonly [number, number] | false;
  nose?: readonly [number, number];
  noseC?: Ink;
  /** a mask or cheeks, under the rest */
  under?: string;
}
const face = ({ muzzle = [17, 11.5], nose = [6.5, 4.6], under = '', noseC = 'line' }: FaceOf = {}): Face => (c, look, mood) => under + (muzzle ? E(0, 15, muzzle[0], muzzle[1], c.soft) : '') + cheeks + eyes(c, look, mood) + E(0, 10.5, nose[0], nose[1], noseC) + E(-1.5, 9.5, n1(nose[0] * 0.3), n1(nose[1] * 0.3), 'shine', '', 0, ' opacity=".7"') + smileAt(15);
const beak: Face = (c, look, mood) => cheeks + eyes(c, look, mood) + P('M-9 10Q0 5 9 10Q7 17 0 18Q-7 17-9 10z', 'beak', 'beak-edge', 1.8);
const frogEyes: Face = c => cheeks + both(k => E(k * 21, -30, 13.5, 13.5, c.base, c.edge) + E(k * 21, -29, 8.5, 8.5, 'shine') + E(k * 21, -28.5, 5.4, 6.2, 'line') + E(k * 21 - 2, -31, 2.1, 2.3, 'shine')) + L('M-15 9q15 12 30 0', 'line', 2.6) + L('M-4 2v1M4 2v1', c.edge, 2.4);
/** A row of bumps round a head: a lamb's wool. */
const bumps = (n: number, r: number, R0: number, y0: number, from: number, to: number) => Array.from({ length: n }, (_, i) => { const a = from + (to - from) * i / (n - 1); return [Math.cos(a) * R0, y0 + Math.sin(a) * R0 * 0.84]; }).map(([x, y]) => [n1(x), n1(y), r]);
const TAILS = { none: () => '', cat: (c: Coat) => tail('M-22 78C-46 84-52 62-42 50', c), stub: (c: Coat) => E(-28, 72, 9, 9, c.soft, c.edge), puff: (c: Coat) => limb('M-22 78C-52 84-60 56-44 38', c, 20) + L('M-50 50C-50 44-47 41-44 38', c.soft, 15), curl: (c: Coat) => limb('M-24 74c-10 2-15-6-9-10', c, 4), ringed: (c: Coat) => limb('M-22 78C-52 84-58 58-46 42', c, 17) + L('M-37 75l3-12M-50 64l10-5M-54 50l11 1', c.bands ?? c.edge, 5) };
const HATS = {
  daisies: () => [[-26, -26], [-9, -34], [9, -34], [26, -26]].map(([x, y]) => [0, 72, 144, 216, 288].map(a => E(n1(x + 5.5 * Math.cos(a / 57.3)), n1(y + 5.5 * Math.sin(a / 57.3)), 4.3, 4.3, 'shine', 'cream-edge', 1)).join('') + E(x, y, 3.8, 3.8, 'honey', 'honey-edge', 1)).join(''),
  tulip: () => L('M0-32V-44', 'leaf-edge', 3.4) + P('M0-40C-12-42-12-56-10-62L-4-56L0-64L4-56L10-62C12-56 12-42 0-40z', 'balloon', 'rose-edge', 1.8),
  sunhat: () => E(0, -26, 50, 11, 'card-light', 'honey-edge') + P('M-28-28C-28-56 28-56 28-28Q0-18-28-28z', 'sand', 'honey-edge') + P('M-28-32Q0-22 28-32L28-27Q0-16-28-27z', 'cheek', 'rose-edge', 1.4),
  shades: () => L('M-42-1L-28 1M42-1L28 1', 'line', 3) + both(k => R(k * 17 - 12, -6, 24, 17, 7, 'panda', 'line')) + L('M-6 0q6-4 12 0', 'line', 3) + L('M-24-1l5 6M10-1l5 6', 'shine', 2.4, ' opacity=".6"'),
  leaf: () => G(24, -34, P('M0 0L-4-12-14-10-10-19-18-26-8-27-8-36 0-30 8-36 8-27 18-26 10-19 14-10 4-12z', 'amber', 'amber-edge', 1.8) + L('M0 2V-22', 'amber-edge', 1.8), 0.95, 24),
  acorn: () => G(0, 50, P('M-9-2c0 9 4 13 9 17 5-4 9-8 9-17z', 'acorn', 'acorn-edge', 1.8) + P('M-12-2c0-8 24-8 24 0q0 3-3 3H-9q-3 0-3-3z', 'bark-edge', 'cocoa', 1.8) + L('M0-8v-5', 'cocoa', 3)),
  beanie: () => P('M-34-20C-34-58 34-58 34-20z', 'sky', 'sky-edge') + L('M-14-46v22M0-49v25M14-46v22', 'sky-edge', 2.2, ' opacity=".7"') + R(-38, -28, 76, 13, 6.5, 'cream', 'cream-edge') + E(0, -54, 9, 9, 'cream', 'cream-edge'),
  muffs: () => L('M-40-6C-40-50 40-50 40-6', 'clay-edge', 6) + both(k => E(k * 42, 2, 10, 13, 'balloon', 'rose-edge')),
  bow: () => G(24, -30, P('M0 0C-6-12-18-12-17-2S-6 8 0 0C6-12 18-12 17-2S6 8 0 0z', 'blush', 'blush-edge', 1.8) + E(0, -1, 4, 4.5, 'ear', 'blush-edge', 1.6), 1, 18),
  crown: () => P('M-16-30L-19-48L-8-40L0-52L8-40L19-48L16-30Q0-25-16-30z', 'honey', 'honey-edge') + E(0, -36, 2.6, 2.6, 'cream')
};
const coat = (base: Ink, edge: Ink, soft: Ink, ear: Ink, more?: Partial<Coat>): Coat => ({ base, edge, soft, ear, eye: 'line', paw: base, ...more });
const mane = P(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832, b = (i + 0.5) / 14 * 6.2832, e = (i + 1) / 14 * 6.2832, at2 = (t: number, r: number) => `${n1(Math.cos(t) * r)} ${n1(Math.sin(t) * r * 0.92 - 1)}`; return `${i ? '' : 'M' + at2(a, 46)}Q${at2(b, 66)} ${at2(e, 46)}`; }).join('') + 'z', 'acorn', 'acorn-edge');
const spikes = P('M-40 20L-54 12L-47 2L-58-10L-46-15L-50-30L-37-30L-34-45L-22-39L-13-52L-3-42L8-53L16-41L28-47L33-32L47-33L45-18L57-12L47 0L55 12L41 20z', 'wood-edge', 'cocoa');
/** Each friend's coat, face and what it wears, by id. */
const FRIEND_ART: Record<string, FriendArt> = {
  waffles: { coat: coat('puppy', 'wicker-edge', 'cream', 'balloon-knot', { earBase: 'ear-brown', earEdge: 'bark-edge' }), over: floppy, face: face(), tail: 'cat' },
  clover: { coat: coat('piglet-light', 'coat-edge', 'shine', 'ear'), ears: 'long', face: face({ nose: [4.6, 3.4], noseC: 'nose' }), tail: 'stub' },
  button: { coat: coat('mouse', 'mouse-edge', 'shine', 'ear'), ears: round(20, -27, 33), face: face({ muzzle: [15, 10], nose: [5, 4], noseC: 'pink-nose' }), tail: 'curl' },
  truffle: { coat: coat('wood-edge', 'cocoa', 'wood-light', 'wood'), ears: round(), face: face({ muzzle: [18, 13], nose: [7, 5] }), tail: 'stub' },
  gumdrop: { coat: coat('stone', 'stone-edge', 'shine', 'ear'), ears: 'fluffy', face: face({ muzzle: false, nose: [8, 11] }), tail: 'none' },
  dumpling: { coat: coat('ear', 'blush-edge', 'piglet-light', 'cheek'), ears: 'pig', face: (c, l, m) => cheeks + eyes(c, l, m) + E(0, 13, 13, 9.5, 'cheek', 'blush-edge') + E(-4.5, 13, 2.2, 3.2, 'plum-brown') + E(4.5, 13, 2.2, 3.2, 'plum-brown') + L('M-6 25q6 4 12 0', 'line', 2.2), tail: 'curl' },
  cotton: { coat: coat('sand', 'coat-edge', 'sand', 'cheek'), ears: 'side', face: face({ muzzle: false, nose: [4.6, 3.6], noseC: 'blush-edge' }), tail: 'stub', wool: true },
  sprout: { coat: coat('frog', 'leaf-edge', 'frog-light', 'leaf-light'), face: frogEyes, tail: 'none' },
  juniper: { coat: coat('amber', 'amber-edge', 'cream', 'ear', { paw: 'bark-edge', tip: 'cocoa' }), ears: 'fox', face: face({ muzzle: false, under: P('M-44 2C-30 4-16 4-8 12Q0 16 8 12C16 4 30 4 44 2C44 26 24 35 0 35S-44 26-44 2z', 'cream') }), clip: true, tail: 'puff' },
  domino: { coat: coat('shine', 'iron', 'shine', 'iron', { earBase: 'panda', earEdge: 'line', paw: 'panda', eye: 'eye' }), ears: round(14), face: face({ muzzle: [14, 9.5], under: both(k => G(k * 18, 5, E(0, 0, 11, 13, 'panda'), 1, k * -24)) }), tail: 'stub', arms: 'panda' },
  pocket: { coat: coat('ash', 'ash-edge', 'shine', 'iron-pale', { bands: 'ash-edge' }), ears: 'cat', face: face({ muzzle: [15, 10], under: P('M-43 0C-34-12-20-12-6-1L0 4L6-1C20-12 34-12 43 0C40 14 26 18 12 13L0 8L-12 13C-26 18-40 14-43 0z', 'ash-edge') }), clip: true, tail: 'ringed' },
  marigold: { coat: coat('honey', 'beak-edge', 'butter-light', 'ear'), behind: mane, ears: round(12, -30, 27), face: face({ muzzle: [17, 12], nose: [6.5, 5] }), hat: 'crown', tail: 'cat' },
  tulip: { coat: coat('butter', 'honey-edge', 'butter-light', 'butter', { paw: 'beak' }), face: beak, hat: 'tulip', tail: 'none', wings: true },
  petal: { coat: coat('lilac', 'lilac-edge', 'shine', 'ear'), ears: 'long', face: face({ nose: [4.6, 3.4], noseC: 'nose' }), hat: 'daisies', tail: 'stub' },
  coral: { coat: coat('sand', 'coat-edge', 'shine', 'ear'), ears: 'cat', face: catFace, hat: 'sunhat', tail: 'cat' },
  splash: { coat: coat('bark', 'bark-edge', 'card-light', 'wood'), ears: round(9, -24, 33), face: face({ muzzle: [20, 13], nose: [7, 5] }), hat: 'shades', tail: 'cat' },
  hazel: { coat: coat('card-light', 'wood-edge', 'cream', 'wood'), behind: spikes, ears: round(8, -22, 32), face: face({ muzzle: false, nose: [6, 5] }), hold: 'acorn', tail: 'none' },
  maple: { coat: coat('maple', 'maple-edge', 'cream', 'cream', { paw: 'cocoa', bands: 'amber-edge' }), ears: 'cat', face: face({ muzzle: [15, 11], under: both(k => E(k * 33, 14, 14, 11, 'cream') + E(k * 17, -9, 6, 4, 'cream')) }), clip: true, hat: 'leaf', tail: 'ringed' },
  flurry: { coat: coat('sky-edge', 'slate-edge', 'shine', 'sky-edge', { paw: 'beak' }), face: (c, l, m) => P('M0-14C-10-26-34-18-33 6C-32 24-16 31 0 31S32 24 33 6C34-18 10-26 0-14z', 'shine') + beak(c, l, m), hat: 'muffs', tail: 'none', wings: true },
  marshmallow: { coat: coat('shine', 'snow-edge', 'shine', 'sky-light'), ears: round(), face: face({ muzzle: [18, 13], nose: [7, 5] }), hat: 'beanie', tail: 'stub' }
};

/** Its body, its head and all it wears, without a shadow. */
export function friendArt(id: string): string {
  const f = FRIEND_ART[id];
  if (!f) return '';
  const c = f.coat;
  const ears = typeof f.ears === 'string' ? EARS[f.ears] : f.ears;
  const itsFace = f.face(c, 0);
  const body = f.wool
    ? [[-20, 40], [20, 40], [-26, 58], [26, 58], [-22, 74], [22, 74], [0, 78]].map(([x, y]) => E(x, y, 14, 13, 'shine', 'cream-edge')).join('') + E(0, 56, 26, 28, 'shine')
    : inBody(SIT, c, E(0, 54, 14, 24, c.soft));
  const arms = f.wings
    ? P('M-20 34C-40 42-42 58-36 66C-28 62-22 54-20 48z', c.base, c.edge) + P('M20 40C38 34 46 22 44 14C34 14 24 24 18 32z', c.base, c.edge)
    : limb('M20 46C32 45 42 35 45 24', { base: f.arms ?? c.base, edge: c.edge }, 13) + E(46, 20, 9.5, 9, c.paw, c.edge);
  const feet = f.wings ? 11 : 9.5;
  const wool = f.wool ? bumps(9, 13, 34, -10, Math.PI * 1.04, Math.PI * 1.96).map(([x, y, r]) => E(x, y, r, r, 'shine', 'cream-edge')).join('') + E(0, -20, 28, 9, 'shine') : '';
  return (
    TAILS[f.tail](c) + (f.behind ?? '') + body + paw(-11, 82, c, feet, 6.5) + paw(11, 82, c, feet, f.wings ? 6.5 : 7) + (f.hold ? HATS[f.hold]() : '') + arms +
    (ears ? ears(-1)(c) + ears(1)(c) : '') +
    P(HEAD, c.base) + within(HEAD, L('M-32-14Q-22-29-6-30', 'shine', 5, ' opacity=".4"') + (f.clip ? itsFace : '')) + P(HEAD, 'none', c.edge) + (f.clip ? '' : itsFace) +
    wool + (f.over?.(c) ?? '') + (f.hat ? HATS[f.hat]() : '')
  );
}
