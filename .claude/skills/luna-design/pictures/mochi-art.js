// GAME-22a: Mochi's Hide & Seek, drawn in code: the kitten in a pose for each
// place, the things it hides at, and its friends. One light from the top left.
// scene(thing, place, { coat }) gives a picture; friend(name) a friend.
// The rooms' colours are --m-* on the page, with a day and an evening value.
const INK = '#3B2A20';
const n1 = n => +n.toFixed(1);
const P = (d, fill, line, w = 2, more = '') => `<path d="${d}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}${more}/>`;
const E = (x, y, rx, ry, fill, line, w = 2, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${w}"` : ''}${more}/>`;
const L = (d, line, w, more = '') => `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const R = (x, y, w, h, r, fill, line, sw = 2, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${sw}"` : ''}${more}/>`;
const G = (x, y, inside, s = 1, a = 0, sx = 1) => `<g transform="translate(${n1(x)} ${n1(y)})${a ? ` rotate(${a})` : ''}${s !== 1 || sx !== 1 ? ` scale(${n1(s * 100) / 100 * sx} ${n1(s * 100) / 100})` : ''}">${inside}</g>`;
/** A limb or a tail: a thick line with an edge. */
const limb = (d, c, w) => L(d, c.edge, w + 4) + L(d, c.base, w);
let made = 0;

// ---------------------------------------------------------------- coats
const COATS = {
  patches: { name: 'Cream with patches', base: '#FFF6E8', edge: '#B08F6C', soft: '#FFFFFF', ear: '#F1C9BC', eye: INK, paw: '#FFF6E8', tail: '#D2A878',
    head: P('M-46-44H-4C-4-22-14-9-28-8S-46-4-46-4z', '#D9A766') + P('M18-44H46V-4C34-6 20-14 18-44z', '#8A6446'), body: E(24, 60, 20, 20, '#D9A766') },
  tabby: { name: 'Caramel tabby', base: '#E2AE71', edge: '#96623A', soft: '#FBEBD2', ear: '#F1C9BC', eye: INK, paw: '#FBEBD2',
    head: L('M0-36V-21M-11-35l2 12M11-35l-2 12M-42 0l10 2M42 0l-10 2M-41 10l9 0M41 10l-9 0', '#B97C45', 4.6), body: L('M-34 46l11 2M-34 58l11 1M34 46l-11 2M34 58l-11 1', '#B97C45', 4.6), bands: '#B97C45' },
  grey: { name: 'Soft gray', base: '#BDBAB6', edge: '#716C69', soft: '#F7F3EE', ear: '#F1C9BC', eye: INK, paw: '#F7F3EE',
    head: L('M0-36V-21M-11-35l2 12M11-35l-2 12M-42 0l10 2M42 0l-10 2', '#918C89', 4.6), body: L('M-34 46l11 2M-34 58l11 1M34 46l-11 2M34 58l-11 1', '#918C89', 4.6), bands: '#918C89' },
  points: { name: 'Cream with cocoa ears', base: '#F6E7CF', edge: '#A98660', soft: '#FFF9EF', ear: '#C98E7B', eye: '#3E5C6B', paw: '#7A5A45', earBase: '#7A5A45', earEdge: '#563D2E', tail: '#7A5A45',
    head: E(0, 13, 25, 17, '#8A6850', '', 0, ' opacity=".55"'), noMuzzle: true, body: '' }
};
const SCARF = { base: '#8FA37C', edge: '#5C6849' };

// ---------------------------------------------------------------- the head
const HEAD = 'M0-33C25-33 42-19 42 3S24 33 0 33-42 24-42 3-25-33 0-33z';
const catEar = s => c => P(`M${s * 37}-10L${s * 36}-44Q${s * 34}-53 ${s * 26}-47L${s * 5}-29z`, c.earBase ?? c.base, c.earEdge ?? c.edge) + P(`M${s * 31}-20L${s * 31}-40Q${s * 30}-43 ${s * 27}-40L${s * 14}-29z`, c.ear);
const eyes = (c, look = 0, mood) => mood === 'happy'
  ? L('M-24 5q7-9 14 0M10 5q7-9 14 0', c.eye, 3.4)
  : [-17, 17].map(x => E(x, 3, 6.2, 7.4, c.eye) + E(x - 2 + look, 0, 2.5, 2.8, '#fff') + E(x + 2.4 + look, 6, 1.2, 1.3, '#fff')).join('');
const catFace = (c, look, mood) => (c.noMuzzle ? '' : E(0, 15, 17, 11.5, c.soft))
  + E(-29, 14, 6.4, 4, '#E59C8A', '', 0, ' opacity=".65"') + E(29, 14, 6.4, 4, '#E59C8A', '', 0, ' opacity=".65"')
  + eyes(c, look, mood)
  + P('M-4 9.500h8c1 0 1 1.500 0 2.500l-3 2.500q-1 1-2 0l-3-2.500c-1-1-1-2.500 0-2.500z', '#B5667A') + L('M0 15v2.500M-8 17.500q4 5 8 0q4 5 8 0', INK, 2.2)
  + L('M-33 9l-16-3M-33 15l-16 2M33 9l16-3M33 15l16 2', c.edge, 1.7);
/** A head: `ears` behind it, its marks inside it, and its face. */
function head(c, { ears = catEar, face = catFace, look = 0, mood, over = '' } = {}) {
  const id = `h${made++}`;
  return ears(-1)(c) + ears(1)(c) + `<clipPath id="${id}"><path d="${HEAD}"/></clipPath>` + P(HEAD, c.base)
    + `<g clip-path="url(#${id})">${c.head ?? ''}${L('M-32-14Q-22-29-6-30', '#fff', 5, ' opacity=".45"')}</g>` + P(HEAD, 'none', c.edge) + face(c, look, mood) + over;
}
const scarf = (y, w = 19, c = SCARF) => P(`M${-w} ${y - 5}Q0 ${y + 7} ${w} ${y - 5}L${w + 2} ${y + 3}Q0 ${y + 17} ${-w - 2} ${y + 3}z`, c.base, c.edge, 1.8) + P(`M-13 ${y + 6}l-5 17 9 2 5-16z`, c.base, c.edge, 1.8);
const paw = (x, y, c, rx = 9.5, ry = 7) => E(x, y, rx, ry, c.paw ?? c.base, c.edge) + L(`M${x - 3} ${y + 1.5}v3.500M${x + 3} ${y + 1.5}v3.500`, c.edge, 1.5);
const tail = (d, c, w = 12) => limb(d, { base: c.tail ?? c.base, edge: c.earEdge ?? c.edge }, w);
const inBody = (d, c, marks) => { const id = `b${made++}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + P(d, c.base) + `<g clip-path="url(#${id})">${marks}</g>` + P(d, 'none', c.edge); };

// ---------------------------------------------------------------- a pose for each place
// each is drawn with its head at 0 0; `foot` is how far below that it stands
const SIT = 'M-17 22C-33 42-37 84-26 86H26C37 84 33 42 17 22z';
const POSES = {
  /** on: sat up straight, pleased, its tail hanging down over the edge */
  on: { foot: 86, draw: (c, o) => tail('M24 78C44 82 44 100 40 116', c) + inBody(SIT, c, E(0, 52, 13, 22, c.soft) + (c.body ?? '')) + paw(-11, 82, c) + paw(11, 82, c) + (o.neck ?? scarf(29)) + head(c, { ...o, mood: o.mood ?? 'happy' }) },
  /** in front of: sat waving at us */
  front: { foot: 86, draw: (c, o) => tail('M-22 78C-46 84-52 62-42 50', c) + inBody(SIT, c, E(0, 52, 13, 22, c.soft) + (c.body ?? '')) + paw(-11, 82, c) + (o.neck ?? scarf(29)) + head(c, o) + limb('M20 48C32 46 42 36 45 24', c, 13) + E(46, 20, 9.5, 9, c.paw ?? c.base, c.edge) + L('M42 14v3.500M46 12.500v3.500M50 14v3.500', c.edge, 1.5) },
  /** behind: leaning out to look, a paw up on the edge */
  behind: { foot: 86, draw: (c, o) => tail('M-20 76C-44 74-50 52-42 36', c) + inBody(SIT, c, E(0, 52, 13, 22, c.soft) + (c.body ?? '')) + paw(11, 82, c) + (o.neck ?? scarf(29)) + G(0, 0, head(c, { ...o, look: -2 }), 1, 9) },
  /** next to: standing side on, its tail up like a question mark */
  next: { foot: 72, draw: (c, o) => tail('M62 28C84 22 86-2 74-12C64-20 54-10 62-3', c, 11)
    + limb('M20 50V64', c, 14) + limb('M58 50V64', c, 14)
    + inBody('M-6 14C10 6 48 6 60 14C74 24 70 56 58 58H4C-12 54-16 26-6 14z', c, c.bands ? L('M26 8v15M38 8v15M50 10v14', c.bands, 5) : c.tail && !c.earBase ? E(48, 14, 19, 16, '#D9A766') : '')
    + limb('M2 50V65', c, 14) + limb('M44 50V65', c, 14) + [2, 44].map(x => paw(x - 2, 67, c, 10, 6)).join('') + (o.neck ?? '') + G(-14, 0, (o.neck ? '' : scarf(30, 17)) + head(c, { ...o, look: -2 })) },
  /** under: crouched low, looking out */
  under: { foot: 40, draw: (c, o) => tail('M50 32C80 38 84 16 66 10', c, 11) + inBody('M-10 40C-14 6 6-8 30-7S68 14 64 40z', c, (c.bands ? L('M22-10v14M36-10v15M50-6v15', c.bands, 5) : '') + (c.tail && !c.earBase ? E(40, 0, 18, 14, '#D9A766') : '')) + paw(46, 37, c, 12, 6) + G(-10, 6, head(c, { ...o, look: -1.5 })) + paw(-30, 38, c, 10.5, 6.5) + paw(4, 38, c, 10.5, 6.5) },
  /** between: up on its back legs, a paw out to each side */
  between: { foot: 88, draw: (c, o) => tail('M14 74C34 92 48 78 42 64', c, 10) + limb('M-11 72V82', c, 15) + limb('M11 72V82', c, 15) + paw(-13, 84, c, 11, 6.5) + paw(13, 84, c, 11, 6.5)
    + inBody('M-16 22C-25 40-25 76-17 78H17C25 76 25 40 16 22z', c, E(0, 52, 11, 21, c.soft) + (c.body ?? '')) + limb('M-17 38C-30 42-40 40-50 34', c, 12.5) + limb('M17 38C30 42 40 40 50 34', c, 12.5) + E(-53, 32, 8.5, 8.5, c.paw ?? c.base, c.edge) + E(53, 32, 8.5, 8.5, c.paw ?? c.base, c.edge) + (o.neck ?? scarf(29)) + head(c, { ...o, mood: 'happy' }) },
  /** above: floating on a balloon, its legs dangling */
  above: { foot: 98, draw: (c, o) => L('M0 0C-3-36 3-46 0-58', '#8A6E54', 2.4) + P('M-5-55h10l-5-9z', '#C98E7B', '#A56F60', 1.6) + E(0, -88, 27, 30, '#E9B4A3', '#B5776A') + L('M-16-95q3-13 13-16', '#fff', 5, ' opacity=".6"')
    + tail('M8 66C22 84 42 76 40 58', c, 10) + limb('M-12 66C-15 76-17 82-20 90', c, 14) + limb('M12 66C15 76 17 82 20 90', c, 14) + E(-21, 91, 9, 8, c.paw ?? c.base, c.edge) + E(21, 91, 9, 8, c.paw ?? c.base, c.edge)
    + inBody('M-16 22C-26 40-26 70-15 74H15C26 70 26 40 16 22z', c, E(0, 50, 11, 19, c.soft) + (c.body ?? '')) + limb('M-17 38C-28 38-38 30-44 22', c, 12.5) + limb('M17 38C28 38 38 30 44 22', c, 12.5) + E(-46, 18, 8.5, 8.5, c.paw ?? c.base, c.edge) + E(46, 18, 8.5, 8.5, c.paw ?? c.base, c.edge) + (o.neck ?? scarf(29)) + head(c, o) },
  /** in: only its head and its paws over the edge (the paws go in front of the thing) */
  in: { foot: 26, draw: (c, o) => inBody('M-26 20C-30 40-30 60-28 70H28C30 60 30 40 26 20z', c, c.body ?? '') + head(c, o), paws: c => [-24, 24].map(x => E(x, 0, 10.5, 9.5, c.paw ?? c.base, c.edge) + L(`M${x - 3.5} 2v4.500M${x + 3.5} 2v4.500`, c.edge, 1.6)).join('') }
};

// ---------------------------------------------------------------- the things
// each stands on 0 0, its middle at 0. `half` is half its width, `top` where a
// kitten sits on it, `rim` the edge it looks over, `tall` its height. `front`
// is drawn over a kitten in or under it, `back` behind it.
const W = { wood: '#C4996A', woodL: '#D9B587', woodD: '#8E6540', card: '#D9B587', cardL: '#E7CBA3', cardD: '#A27C50', wick: '#CFA36C', wickD: '#916236', sage: '#A9B391', sageL: '#C3CCAE', sageD: '#6B7757', blush: '#E2B9A6', blushL: '#F1D2C5', blushD: '#A8715F', sky: '#B9CFD9', skyL: '#D5E4EA', skyD: '#738F9E', cream: '#FFF6E8', creamD: '#BFA37E', clay: '#C98E6B', clayD: '#8D5A3C', lilac: '#D3C5DE', lilacL: '#E8DFEE', lilacD: '#8D7B9F', teal: '#A9D3D3', tealD: '#5E9496', honey: '#E6C47A', honeyD: '#A9832F' };
const shadow = (w, y = 0) => E(0, y, w, 9, INK, '', 0, ' opacity=".13"');
const leaf = (x, y, a, s, c = W.sage, d = W.sageD) => G(x, y, P('M0 0C-14-12-13-34 0-48C13-34 14-12 0 0z', c, d, 1.8) + L('M0-3V-36', d, 1.6), s, a);
const plant = (x, pot = W.clay, potD = W.clayD) => G(x, 0, leaf(-6, -38, -52, 0.86) + leaf(6, -38, 52, 0.86) + leaf(-4, -40, -26, 1.12, W.sageL) + leaf(4, -40, 26, 1.12, W.sageL) + leaf(0, -40, 0, 1.24) + P('M-24-42H24L18-3Q17 0 13 0H-13Q-17 0-18-3z', pot, potD) + R(-27, -48, 54, 12, 4, pot, potD) + L('M-17-30l3 20', '#fff', 4, ' opacity=".35"'));
const pillow = (x, c, d, l) => G(x, 0, P('M-34-60Q0-52 34-60Q42-61 40-52Q33-30 40-6Q42 2 33 1Q0-6-33 1Q-42 2-40-6Q-33-30-40-52Q-42-61-34-60z', c, d) + L('M-24-46q14 3 26 2', l, 5, ' opacity=".8"') + [-14, 0, 14].map(y => L(`M-14 ${y - 27}q7-6 14 0t14 0`, d, 2, ' opacity=".7"')).join(''));
const THINGS = {
  box: { the: 'the box', half: 62, rim: -66, tall: 78, places: ['in', 'behind', 'front', 'next', 'above'],
    back: () => P('M-54-70H54L46-52H-46z', '#8B6A45', W.cardD), front: () => P('M-58-68H58L54-4Q54 0 50 0H-50Q-54 0-54-4z', W.card, W.cardD) + P('M-58-68L-80-52L-72-46L-55-56z', W.cardL, W.cardD) + P('M58-68L80-52L72-46L55-56z', W.cardL, W.cardD) + P('M-12-68h24v24q-12-6-24 0z', '#F0DDBE', '', 0) + L('M-44-56l2 40', '#fff', 4, ' opacity=".35"') + L('M22-20h20M22-13h13', W.cardD, 2.6) },
  basket: { the: 'the basket', half: 60, rim: -54, tall: 62, places: ['in', 'behind', 'front', 'next', 'above'],
    back: () => E(0, -54, 57, 12, '#7F5530', W.wickD), front: () => { const id = `k${made++}`; const d = 'M-60-54Q0-36 60-54L49-6Q48 0 41 0H-41Q-48 0-49-6z'; return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + P(d, W.wick) + `<g clip-path="url(#${id})">` + [0, 1, 2, 3].map(r => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => L(`M${k * 16 + (r % 2) * 8 - 6} ${-38 + r * 12}q6-6 12 0`, W.wickD, 3)).join('')).join('') + '</g>' + P(d, 'none', W.wickD) + L('M-60-54Q0-36 60-54', W.wickD, 9) + L('M-60-54Q0-36 60-54', '#E0BD8B', 5.5); } },
  bathtub: { the: 'the bathtub', half: 78, rim: -58, tall: 80, places: ['in', 'behind', 'front', 'next', 'above'],
    back: () => E(0, -58, 74, 11, '#B9CFD9', W.creamD) + [[-40, -64, 11], [-22, -70, 13], [38, -66, 12], [22, -70, 10], [52, -62, 8]].map(([x, y, r]) => E(x, y, r, r, '#fff', '#CBD9DE', 1.6)).join(''), front: () => L('M-46-6l-6 9M46-6l6 9', W.honeyD, 9) + P('M-78-58H78C76-24 62-6 40-6H-40C-62-6-76-24-78-58z', W.cream, W.creamD) + R(-84, -64, 168, 12, 6, '#fff', W.creamD) + L('M-62-44q6 20 20 28', '#fff', 6) },
  cup: { the: 'the cup', beside: 20, half: 58, rim: -62, tall: 70, places: ['in', 'behind', 'front', 'next', 'above'],
    back: () => L('M52-46C84-54 84-14 46-18', W.skyD, 15) + L('M52-46C84-54 84-14 46-18', W.sky, 11) + E(0, -62, 55, 11, W.skyD, W.skyD), front: () => P('M-58-62Q0-44 58-62C58-24 42-2 26 0H-26C-42-2-58-24-58-62z', W.sky, W.skyD) + L('M-58-62Q0-44 58-62', W.skyD, 8) + L('M-58-62Q0-44 58-62', W.skyL, 4.5) + [[-26, -30], [2, -24], [28, -31], [-12, -12], [16, -10]].map(([x, y]) => E(x, y, 4.6, 4.6, W.cream)).join('') },
  wagon: { the: 'the wagon', out: true, beside: 28, half: 72, rim: -60, tall: 66, places: ['in', 'behind', 'front', 'next', 'above'],
    back: () => L('M66-24C92-28 96-54 100-72', '#6E5747', 6) + L('M92-74h16', '#6E5747', 7) + R(-66, -60, 132, 30, 4, '#8D4A3B', '#6F382C'), front: () => R(-70, -54, 140, 36, 6, '#C4705C', '#873F30') + L('M-60-44h70', '#fff', 5, ' opacity=".35"') + [-44, 44].map(x => E(x, -14, 16, 16, '#5E4B3B', '#3B2A20') + E(x, -14, 7, 7, '#D8CDBB', '#857864')).join('') },
  tent: { the: 'the tent', out: true, half: 84, rim: -20, tall: 112, inside: true, places: ['in', 'behind', 'front', 'next', 'above'],
    back: () => P('M0-112L84 0H-84z', '#5E4B3B', W.sageD), front: () => P('M0-112L84 0H42Q28-46 0-88z', W.sageL, W.sageD) + P('M0-112L-84 0H-42Q-28-46 0-88z', W.sage, W.sageD) + L('M0-112v-12', W.woodD, 5) + P('M0-124l20 6-20 7z', W.blush, W.blushD, 1.6) + L('M-46-28l-10 14M52-30l8 12', W.cream, 5, ' opacity=".6"') },
  table: { the: 'the table', half: 82, top: -92, tall: 94, places: ['on', 'under', 'next', 'above'],
    back: () => L('M-52-82L-50-14M52-82L50-14', W.woodD, 11) + L('M-52-82L-50-14M52-82L50-14', W.wood, 7), front: () => L('M-70-84L-74-3M70-84L74-3', W.woodD, 14) + L('M-70-84L-74-3M70-84L74-3', W.woodL, 10) + R(-84, -96, 168, 17, 7, W.woodL, W.woodD) + L('M-70-90h52', '#fff', 4, ' opacity=".5"') },
  chair: { the: 'the chair', half: 54, top: -72, tall: 142, out2: 1.3, places: ['on', 'under', 'behind', 'next'],
    back: () => P('M-44-74V-132Q-44-144-32-144H32Q44-144 44-132V-74z', W.blush, W.blushD) + P('M-31-82V-124Q-31-132-23-132H23Q31-132 31-124V-82z', W.blushL, W.blushD, 1.6) + L('M-36-66V-10M36-66V-10', W.woodD, 9), front: () => L('M-46-64L-49-3M46-64L49-3', W.woodD, 13) + L('M-46-64L-49-3M46-64L49-3', W.woodL, 9) + R(-54, -78, 108, 18, 8, W.blush, W.blushD) + L('M-44-72h34', '#fff', 4, ' opacity=".5"') },
  bed: { the: 'the bed', half: 104, top: -76, tall: 112, places: ['on', 'under', 'next', 'above'], at: -8, wide: true,
    back: () => R(-108, -120, 15, 120, 7, W.wood, W.woodD) + R(94, -90, 13, 90, 6, W.wood, W.woodD), front: () => R(-94, -64, 190, 12, 4, W.woodL, W.woodD) + R(-93, -82, 188, 22, 10, W.cream, W.creamD) + P('M-28-84H88Q96-84 96-76V-62Q96-50 90-52Q78-46 68-53Q56-46 44-53Q32-46 20-53Q8-46-4-53Q-16-46-28-53z', W.lilac, W.lilacD) + L('M-28-73H94', W.lilacL, 5) + P('M-88-82Q-90-98-78-98H-46Q-34-98-36-82z', '#fff', W.creamD) },
  sofa: { the: 'the sofa', over: true, half: 98, top: -48, tall: 92, wide: true, places: ['on', 'behind', 'front', 'next', 'above'],
    back: () => P('M-82-30V-78Q-82-94-64-94H64Q82-94 82-78V-30z', W.teal, W.tealD) + L('M0-90V-50', W.tealD, 2.4), front: () => L('M-78-8v8M78-8v8', W.woodD, 9) + R(-80, -52, 160, 40, 8, '#BFE0DF', W.tealD) + L('M0-50V-14M-78-30H78', W.tealD, 2.4) + R(-102, -66, 28, 60, 13, W.teal, W.tealD) + R(74, -66, 28, 60, 13, W.teal, W.tealD) + L('M-94-52v18', '#fff', 5, ' opacity=".5"') },
  drum: { the: 'the drum', half: 54, top: -70, tall: 74, places: ['on', 'behind', 'front', 'next', 'above'],
    back: () => '', front: () => P('M-52-66V-10Q0 12 52-10V-66z', W.clay, W.clayD) + L('M-52-58L-30-6L-6-52L18-1L40-52L52-14', W.cream, 3.6) + L('M-52-10Q0 12 52-10', W.honeyD, 9) + L('M-52-10Q0 12 52-10', W.honey, 5.5) + E(0, -66, 53, 13, W.cream, W.creamD) + L('M-52-62Q0-40 52-62', W.honeyD, 8) + L('M-52-62Q0-40 52-62', W.honey, 4.6) },
  rug: { the: 'the rug', half: 96, top: 4, tall: 26, wide: true, flat: true, places: ['on', 'under', 'next', 'above'],
    back: () => '', front: () => P('M-74-24H74L98 16H-98z', W.lilac, W.lilacD) + P('M-62-17H62L78 9H-78z', 'none', W.cream, 3) + P('M0-14l30 10-30 10-30-10z', W.lilacL, W.lilacD, 1.8) + L('M-90 17v9M-72 17v9M-54 17v9M-36 17v9M-18 17v9M0 17v9M18 17v9M36 17v9M54 17v9M72 17v9M90 17v9', W.lilacD, 3) },
  bench: { the: 'the bench', out: true, half: 88, top: -70, tall: 116, out2: 1.22, wide: true, places: ['on', 'under', 'behind', 'next'],
    back: () => L('M-72-70V-112M72-70V-112', W.woodD, 10) + R(-86, -118, 172, 16, 6, W.wood, W.woodD) + R(-86, -97, 172, 15, 6, W.wood, W.woodD), front: () => L('M-70-62L-74-3M70-62L74-3', W.woodD, 14) + L('M-70-62L-74-3M70-62L74-3', W.wood, 10) + R(-90, -76, 180, 16, 7, W.woodL, W.woodD) + L('M-78-70h50', '#fff', 4, ' opacity=".5"') },
  stump: { the: 'the stump', out: true, half: 56, top: -58, tall: 64, places: ['on', 'behind', 'front', 'next', 'above'],
    back: () => '', front: () => P('M-50-56C-48-30-52-16-68-4Q-40 6-26-3Q0 8 24-2Q42 6 68-3C52-16 48-30 50-56z', '#A97F56', '#6E4C2E') + L('M-30-36v18M-6-30v20M20-38v18M36-26v12', '#6E4C2E', 2.8) + E(0, -57, 51, 14, '#E7CBA3', '#6E4C2E') + E(0, -57, 33, 8.5, 'none', '#A27C50', 2.2) + E(0, -57, 15, 3.8, 'none', '#A27C50', 2.2) + leaf(46, -4, 40, 0.5, W.sageL) },
  bush: { the: 'the bush', out: true, half: 74, tall: 80, places: ['behind', 'front', 'next', 'above'],
    back: () => '', front: () => P('M-66 0C-92-6-90-42-64-42C-66-70-34-82-20-66C-6-90 34-86 36-60C64-70 86-44 70-30C92-22 86 0 62 0z', W.sage, W.sageD) + L('M-58-24q8-9 17-3M-28-48q9-9 18-2M14-54q9-8 17-1M36-26q9-9 18-2M-18-18q9-9 18-2', W.sageD, 3) + [[-44, -36], [2, -36], [46, -44], [22, -12], [-34, -8]].map(([x, y]) => E(x, y, 6, 6, W.blushL, W.blushD, 1.6) + E(x, y, 2, 2, W.honey)).join('') },
  umbrella: { the: 'the umbrella', out: true, half: 88, tall: 138, places: ['under', 'next', 'above'], pole: true,
    back: () => L('M0-118V-4', W.woodD, 9) + L('M0-118V-4', W.woodL, 5.5) + E(0, -3, 20, 6, '#D8CDBB', '#857864'), front: () => P('M-92-84C-86-124-44-140 0-140S86-124 92-84Q76-94 61-84Q46-94 30-84Q15-94 0-84Q-15-94-30-84Q-46-94-61-84Q-76-94-92-84z', W.cream, W.blushD) + P('M-30-84C-28-110-14-132 0-140C14-132 28-110 30-84Q15-94 0-84Q-15-94-30-84z', W.blush, W.blushD) + P('M-92-84C-86-120-50-138-14-140C-40-130-58-108-61-84Q-76-94-92-84zM92-84C86-120 50-138 14-140C40-130 58-108 61-84Q76-94 92-84z', W.blush, W.blushD) + E(0, -142, 5, 5, W.woodL, W.woodD) },
  plants: { the: 'the plants', two: 86, half: 40, close: 27, tall: 98, places: ['between', 'behind', 'front', 'above'], one: x => plant(x, x < 0 ? W.clay : W.sky, x < 0 ? W.clayD : W.skyD) },
  pillows: { the: 'the pillows', two: 90, half: 40, tall: 62, places: ['between', 'behind', 'front', 'above'], one: x => x < 0 ? pillow(x, W.honey, W.honeyD, '#F5E2A0') : pillow(x, W.blush, W.blushD, W.blushL) },
  trees: { the: 'the trees', two: 92, half: 44, tall: 150, out: true, places: ['between', 'front', 'above'], one: x => G(x, 0, P('M-9 0C-6-20-7-40-8-60H8C7-40 6-20 9 0z', '#A97F56', '#6E4C2E') + P('M-36-44C-56-50-54-82-38-88C-44-116-22-134-2-134S44-118 38-90C56-84 56-50 36-44C22-34-20-34-36-44z', x < 0 ? W.sage : W.sageL, W.sageD) + L('M-26-66q8-8 16-2M6-100q8-8 16-2M8-60q8-8 16-2M-18-104q7-8 15-3', W.sageD, 3)) }
};
// two of a thing, a little smaller, so there's room between them
const pairOf = (id, s, half, two, places) => ({ the: `the ${id}${id === 'box' ? 'es' : 's'}`, two, half, tall: THINGS[id].tall * s, places, one: x => G(x, 0, THINGS[id].back() + THINGS[id].front(), s) });
THINGS.boxes = pairOf('box', 0.74, 44, 104, ['between', 'behind', 'front', 'above']);
THINGS.drums = pairOf('drum', 0.86, 46, 94, ['between', 'behind', 'front', 'above']);
const PLACES = { in: 'in', on: 'on', under: 'under', behind: 'behind', front: 'in front of', next: 'next to', between: 'between', above: 'above' };

// ---------------------------------------------------------------- a whole picture
const room = () => `<rect width="400" height="320" fill="var(--m-wall)"/>` + [40, 120, 200, 280, 360].map(x => `<path d="M${x} 0V208" stroke="var(--m-wall-2)" stroke-width="26"/>`).join('') + `<rect y="208" width="400" height="112" fill="var(--m-floor)"/><rect y="202" width="400" height="9" fill="var(--m-board)"/><path d="M0 246H400M0 286H400M70 211V246M250 211V246M150 246V286M340 246V286" stroke="var(--m-floor-2)" stroke-width="2.500"/>`;
const garden = () => `<rect width="400" height="320" fill="var(--m-sky)"/><circle cx="342" cy="48" r="24" fill="var(--m-sun)"/><path d="M52 66c-14 0-16-18-2-19 2-15 24-16 28-3 14-4 22 13 10 22z" fill="var(--m-cloud)"/><path d="M0 200C70 160 150 176 214 194S340 170 400 190V320H0z" fill="var(--m-hill)"/><path d="M0 214C90 200 180 222 260 212S360 206 400 214V320H0z" fill="var(--m-grass)"/><path d="M30 246l4-11 4 11M352 240l4-11 4 11M318 296l4-11 4 11M66 300l4-11 4 11" fill="none" stroke="var(--m-hill)" stroke-width="4" stroke-linecap="round"/>`;
const FLOOR = 262;

/** The picture of Mochi at a place of a thing. */
function scene(thing, place, { coat = COATS.patches, label = true } = {}) {
  const t = THINGS[thing], pose = POSES[place], at = 200 + (t.at ?? 0);
  const me = (x, y, s = 1, a = 0, flip = 1) => G(x, y - pose.foot * s, pose.draw(coat, {}), s, a, flip);
  const thingAt = (x, back, front) => G(x, FLOOR, shadow((t.half ?? 60) * 1.08) + (back ? t.back() : '') + (front ? t.front() : ''));
  let art;
  if (t.two) {
    const gap = place === 'between' ? t.two : (t.close ?? t.half + 1);
    const pair = shadowed => G(200, FLOOR, G(-gap, 0, shadow(t.half * 1.1)) + G(gap, 0, shadow(t.half * 1.1)) + (shadowed ?? '') + t.one(-gap) + t.one(gap));
    art = place === 'between' ? pair() + me(200, FLOOR + 6)
      : place === 'behind' ? me(200 + (t.tall > 120 ? 34 : 4), FLOOR - (t.tall > 80 ? 26 : 16), 0.96, 0) + pair()
        : place === 'front' ? G(0, -22, pair()) + me(200, FLOOR + 42, 0.92)
          : G(0, 26, pair()) + me(200, FLOOR + 16 - t.tall, t.tall > 120 ? 0.54 : 0.74);
  } else if (place === 'in') {
    const y = FLOOR + t.rim;
    art = t.inside ? thingAt(at, true, false) + G(at, FLOOR - 10, G(0, -34, POSES.on.draw(coat, { mood: 'open' }), 0.6)) + G(at, FLOOR, t.front())
      : thingAt(at, true, false) + G(at, y - 30, pose.draw(coat, {})) + G(at, FLOOR, t.front()) + G(at, y + (thing === 'box' || thing === 'wagon' || thing === 'bathtub' ? 3 : 14), pose.paws(coat));
  } else if (place === 'on') art = thingAt(at, true, true) + me(at + (t.wide && !t.flat ? 22 : 0), FLOOR + t.top + 2);
  else if (place === 'under') {
    if (t.flat) art = G(at, FLOOR, shadow(100)) + G(at + 4, FLOOR, G(-66, -20, head(coat, { look: -1.5 }), 0.92, -8)) + G(at, FLOOR, P('M-60-8C-48-58-4-66 34-52C62-42 70-24 78-24L98 16H-98L-82-8z', W.lilac, W.lilacD) + L('M-34-30C-20-46 6-50 28-42', W.lilacL, 6) + P('M-70 0C-50 4-30-2 0-3S60 2 80 7', 'none', W.cream, 3) + L('M-90 17v9M-72 17v9M-54 17v9M-36 17v9M-18 17v9M0 17v9M18 17v9M36 17v9M54 17v9M72 17v9M90 17v9', W.lilacD, 3)) + G(at, FLOOR + 10, paw(-88, 4, coat, 11, 7) + paw(-56, 6, coat, 11, 7)) + G(at + 90, FLOOR - 4, tail('M0 4C22 6 34-8 24-22', coat, 11));
    else { const s = t.pole ? 0.98 : Math.min(1, (Math.abs(t.top ?? -90) - 12) / 78); art = thingAt(at, true, false) + me(at + (t.pole ? 26 : -12), FLOOR + 4, s) + G(at, FLOOR, t.front()); }
  } else if (place === 'behind') {
    // a sofa: it looks over the top, paws up; a tall thing: out from the side
    if (t.over) art = G(at + 26, FLOOR - t.tall - 28, POSES.in.draw(coat, {})) + thingAt(at, true, true) + G(at + 26, FLOOR - t.tall + 4, POSES.in.paws(coat));
    else art = me(at + t.half * (t.out2 ?? (t.tall > 95 ? 1.02 : 0.78)), FLOOR - 20, 0.96) + thingAt(at, true, true);
  } else if (place === 'front') art = G(0, -22, thingAt(at + 10, true, true)) + me(at - 14, FLOOR + 42, 0.92);
  else if (place === 'next') { const s = t.wide ? 0.86 : 0.96, x = Math.max(at - (t.wide ? 74 : 58), t.half + 14); art = thingAt(x, true, true) + me(x + t.half + (t.beside ?? 0) + 66 * s, FLOOR + 6, s); }
  else { const s = t.tall > 120 ? 0.56 : t.tall > 100 ? 0.6 : 0.74; art = G(0, 26, thingAt(at, true, true)) + me(at, FLOOR + 14 - t.tall, s); }
  return `<svg viewBox="0 0 400 320"${label ? ` role="img" aria-label="The kitten is ${PLACES[place]} ${t.the}"` : ' aria-hidden="true"'}>${t.out ? garden() : room()}${art}</svg>`;
}
/** The kitten alone, in one pose. */
const kitten = (coat, pose = 'on', box = '-62 -62 124 184') => `<svg viewBox="${box}" aria-hidden="true">${POSES[pose].draw(coat, {})}</svg>`;


// ---------------------------------------------------------------- the friends
const both = one => one(-1) + one(1);
const EARS = {
  none: () => () => '',
  cat: catEar,
  round: (r = 13, y = -27, x = 28) => k => c => E(k * x, y, r, r, c.earBase ?? c.base, c.earEdge ?? c.edge) + E(k * x, y + 1, r * 0.55, r * 0.55, c.ear),
  long: k => c => P(`M${k * 5}-28C${k * 0}-62 ${k * 8}-90 ${k * 18}-90C${k * 31}-90 ${k * 31}-58 ${k * 27}-24z`, c.base, c.edge) + P(`M${k * 12}-32C${k * 9}-58 ${k * 13}-78 ${k * 18}-78C${k * 24}-78 ${k * 24}-54 ${k * 21}-30z`, c.ear),
  fox: k => c => P(`M${k * 39}-8L${k * 41}-50Q${k * 40}-59 ${k * 31}-53L${k * 4}-29z`, c.base, c.edge) + P(`M${k * 40.500}-38L${k * 41}-50Q${k * 40}-59 ${k * 31}-53L${k * 23}-46z`, c.tip ?? INK, c.edge, 1.4) + P(`M${k * 32}-20L${k * 34}-42L${k * 14}-29z`, c.ear),
  fluffy: k => c => P(`M${k * 24}-28C${k * 30}-46 ${k * 52}-46 ${k * 55}-30C${k * 64}-22 ${k * 58}-4 ${k * 46}-4C${k * 38}-2 ${k * 34}-6 ${k * 32}-8z`, c.base, c.edge) + E(k * 44, -22, 9.5, 11, c.soft),
  side: k => c => G(k * 46, -4, E(0, 0, 14, 7.500, c.base, c.edge) + E(k * 2, 1, 8, 3.800, c.ear), 1, k * 18),
  pig: k => c => P(`M${k * 36}-18C${k * 42}-36 ${k * 38}-46 ${k * 34}-46C${k * 24}-44 ${k * 14}-38 ${k * 10}-30z`, c.base, c.edge) + P(`M${k * 38}-42Q${k * 24}-42 ${k * 24}-24Q${k * 34}-26 ${k * 38}-42z`, c.ear, c.edge, 1.4)
};
/** Floppy ears hang in front of the head. */
const floppy = c => both(k => P(`M${k * 20}-30C${k * 42}-40 ${k * 58}-16 ${k * 54} 12Q${k * 49} 25 ${k * 41} 15C${k * 37} 4 ${k * 36}-10 ${k * 20}-30z`, c.earBase ?? c.base, c.earEdge ?? c.edge));
const cheeks = E(-29, 14, 6.4, 4, '#E59C8A', '', 0, ' opacity=".65"') + E(29, 14, 6.4, 4, '#E59C8A', '', 0, ' opacity=".65"');
const smileAt = y => L(`M0 ${y}v2.500M-8 ${y + 2.5}q4 5 8 0q4 5 8 0`, INK, 2.2);
const face = ({ muzzle = [17, 11.5], nose = [6.5, 4.6], under = '', noseC = INK } = {}) => (c, look, mood) => under + (muzzle ? E(0, 15, ...muzzle, c.soft) : '') + cheeks + eyes(c, look, mood) + E(0, 10.5, ...nose, noseC) + E(-1.5, 9.5, nose[0] * 0.3, nose[1] * 0.3, '#fff', '', 0, ' opacity=".7"') + smileAt(15);
const beak = (c, look, mood) => cheeks + eyes(c, look, mood) + P('M-9 10Q0 5 9 10Q7 17 0 18Q-7 17-9 10z', '#E8A65C', '#A86D2E', 1.8);
const frogEyes = (c, look, mood) => cheeks + both(k => E(k * 21, -30, 13.5, 13.5, c.base, c.edge) + E(k * 21, -29, 8.500, 8.500, '#fff') + E(k * 21, -28.500, 5.400, 6.200, INK) + E(k * 21 - 2, -31, 2.100, 2.300, '#fff')) + L('M-15 9q15 12 30 0', INK, 2.6) + L('M-4 2v1M4 2v1', c.edge, 2.4);
const bumps = (n, r, R0, y0, from, to) => Array.from({ length: n }, (_, i) => { const a = from + (to - from) * i / (n - 1); return [Math.cos(a) * R0, y0 + Math.sin(a) * R0 * 0.84]; }).map(([x, y]) => [n1(x), n1(y), r]);
const TAILS = { none: () => '', cat: c => tail('M-22 78C-46 84-52 62-42 50', c), stub: c => E(-28, 72, 9, 9, c.soft, c.edge), puff: c => limb('M-22 78C-52 84-60 56-44 38', c, 20) + L('M-50 50C-50 44-47 41-44 38', c.soft, 15), curl: c => limb('M-24 74c-10 2-15-6-9-10', c, 4), ringed: c => limb('M-22 78C-52 84-58 58-46 42', c, 17) + L('M-37 75l3-12M-50 64l10-5M-54 50l11 1', c.bands ?? c.edge, 5) };
const HATS = {
  daisies: () => [[-26, -26], [-9, -34], [9, -34], [26, -26]].map(([x, y]) => [0, 72, 144, 216, 288].map(a => E(n1(x + 5.5 * Math.cos(a / 57.3)), n1(y + 5.5 * Math.sin(a / 57.3)), 4.3, 4.3, '#fff', '#C9AE8B', 1)).join('') + E(x, y, 3.8, 3.8, '#E6C47A', '#A9832F', 1)).join(''),
  tulip: () => L('M0-32V-44', '#5C6849', 3.4) + P('M0-40C-12-42-12-56-10-62L-4-56L0-64L4-56L10-62C12-56 12-42 0-40z', '#E8A9A0', '#A8615A', 1.8),
  sunhat: () => E(0, -26, 50, 11, '#EBD3A2', '#A9832F') + P('M-28-28C-28-56 28-56 28-28Q0-18-28-28z', '#F3E0B5', '#A9832F') + P('M-28-32Q0-22 28-32L28-27Q0-16-28-27z', '#D98F7D', '#A8615A', 1.4),
  shades: () => L('M-42-1L-28 1M42-1L28 1', INK, 3) + both(k => R(k * 17 - 12, -6, 24, 17, 7, '#4A3A30', INK)) + L('M-6 0q6-4 12 0', INK, 3) + L('M-24-1l5 6M10-1l5 6', '#fff', 2.4, ' opacity=".6"'),
  leaf: () => G(24, -34, P('M0 0L-4-12-14-10-10-19-18-26-8-27-8-36 0-30 8-36 8-27 18-26 10-19 14-10 4-12z', '#D98A4A', '#96562A', 1.8) + L('M0 2V-22', '#96562A', 1.8), 0.95, 24),
  acorn: () => G(0, 50, P('M-9-2c0 9 4 13 9 17 5-4 9-8 9-17z', '#C98A45', '#7A4C22', 1.8) + P('M-12-2c0-8 24-8 24 0q0 3-3 3H-9q-3 0-3-3z', '#7A5236', '#4F3425', 1.8) + L('M0-8v-5', '#4F3425', 3)),
  beanie: () => P('M-34-20C-34-58 34-58 34-20z', '#B9CFD9', '#738F9E') + L('M-14-46v22M0-49v25M14-46v22', '#738F9E', 2.2, ' opacity=".7"') + R(-38, -28, 76, 13, 6.5, '#FFF6E8', '#BFA37E') + E(0, -54, 9, 9, '#FFF6E8', '#BFA37E'),
  muffs: () => L('M-40-6C-40-50 40-50 40-6', '#8D5A3C', 6) + both(k => E(k * 42, 2, 10, 13, '#E2A999', '#A8615A')),
  bow: () => G(24, -30, P('M0 0C-6-12-18-12-17-2S-6 8 0 0C6-12 18-12 17-2S6 8 0 0z', '#E2B9A6', '#A8715F', 1.8) + E(0, -1, 4, 4.5, '#F1D2C5', '#A8715F', 1.6), 1, 18),
  crown: () => P('M-16-30L-19-48L-8-40L0-52L8-40L19-48L16-30Q0-25-16-30z', '#E6C47A', '#A9832F') + E(0, -36, 2.6, 2.6, '#FFF6E8')
};
const coat = (base, edge, soft, ear, more) => ({ base, edge, soft, ear, eye: INK, paw: base, ...more });
const F = (name, kind, c, more) => ({ name, kind, coat: c, rare: 'usual', ...more });
const mane = P(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832, b = (i + 0.5) / 14 * 6.2832, e = (i + 1) / 14 * 6.2832, at2 = (t, r) => `${n1(Math.cos(t) * r)} ${n1(Math.sin(t) * r * 0.92 - 1)}`; return `${i ? '' : 'M' + at2(a, 46)}Q${at2(b, 66)} ${at2(e, 46)}`; }).join('') + 'z', '#C4803F', '#80501F');
const spikes = P('M-40 20L-54 12L-47 2L-58-10L-46-15L-50-30L-37-30L-34-45L-22-39L-13-52L-3-42L8-53L16-41L28-47L33-32L47-33L45-18L57-12L47 0L55 12L41 20z', '#8A6446', '#5E4130');
const FRIENDS = [
  F('Waffles', 'puppy', coat('#EBC891', '#966B3C', '#FFF6E8', '#C98E7B', { earBase: '#A97247', earEdge: '#6E4626' }), { ears: 'none', over: floppy, face: face(), tail: 'cat' }),
  F('Clover', 'bunny', coat('#EFE3D1', '#A98E6B', '#FFFFFF', '#F1C9BC'), { ears: 'long', face: face({ nose: [4.6, 3.4], noseC: '#B5667A' }), tail: 'stub' }),
  F('Button', 'mouse', coat('#C9C5C1', '#78726E', '#F7F3EE', '#F1C9BC'), { ears: EARS.round(20, -27, 33), face: face({ muzzle: [15, 10], nose: [5, 4], noseC: '#C97F86' }), tail: 'curl' }),
  F('Truffle', 'bear', coat('#8F6A4C', '#553A28', '#D9B98F', '#C99B78'), { ears: EARS.round(), face: face({ muzzle: [18, 13], nose: [7, 5] }), tail: 'stub' }),
  F('Gumdrop', 'koala', coat('#B9BEC2', '#6D747A', '#F7F3EE', '#F1C9BC'), { ears: 'fluffy', face: face({ muzzle: false, nose: [8, 11] }), tail: 'none' }),
  F('Dumpling', 'piglet', coat('#F1C2B4', '#B0705F', '#FBE2D9', '#E3A08D'), { ears: 'pig', face: (c, l, m) => cheeks + eyes(c, l, m) + E(0, 13, 13, 9.5, '#E3A08D', '#B0705F') + E(-4.5, 13, 2.2, 3.2, '#8E4F41') + E(4.5, 13, 2.2, 3.2, '#8E4F41') + L('M-6 25q6 4 12 0', INK, 2.2), tail: 'curl' }),
  F('Cotton', 'lamb', coat('#F3DDC4', '#A98660', '#FBEBD2', '#E3A08D', { wool: true }), { ears: 'side', face: face({ muzzle: false, nose: [4.6, 3.6], noseC: '#A8715F' }), tail: 'stub', wool: true }),
  F('Sprout', 'frog', coat('#B5C498', '#5F6F47', '#E7ECD4', '#CFD8BE'), { ears: 'none', face: frogEyes, tail: 'none' }),
  F('Juniper', 'fox', coat('#DE9455', '#8E5426', '#FFF6E8', '#F1D2C5', { paw: '#6B4632', tip: '#4F3425' }), { rare: 'rare', ears: 'fox', face: face({ muzzle: false, under: P('M-44 2C-30 4-16 4-8 12Q0 16 8 12C16 4 30 4 44 2C44 26 24 35 0 35S-44 26-44 2z', '#FFF6E8') }), clip: true, tail: 'puff' }),
  F('Domino', 'panda', coat('#FFFBF5', '#6B5A4E', '#FFFFFF', '#6B5A4E', { earBase: '#4F413A', earEdge: '#2F2621', paw: '#4F413A', eye: '#1E1916' }), { rare: 'rare', ears: EARS.round(14), face: face({ muzzle: [14, 9.5], under: both(k => G(k * 18, 5, E(0, 0, 11, 13, '#4F413A'), 1, k * -24)) }), tail: 'stub', arms: '#4F413A' }),
  F('Pocket', 'raccoon', coat('#B4AEA8', '#5F5852', '#F7F3EE', '#E2D8CE', { bands: '#5F5852' }), { rare: 'rare', ears: 'cat', face: face({ muzzle: [15, 10], under: P('M-43 0C-34-12-20-12-6-1L0 4L6-1C20-12 34-12 43 0C40 14 26 18 12 13L0 8L-12 13C-26 18-40 14-43 0z', '#6B625B') }), clip: true, tail: 'ringed' }),
  F('Marigold', 'lion', coat('#EFC27A', '#97661F', '#FFF0D2', '#F1D2C5'), { rare: 'super', behind: mane, ears: EARS.round(12, -30, 27), face: face({ muzzle: [17, 12], nose: [6.5, 5] }), hat: 'crown', tail: 'cat' }),
  F('Tulip', 'duckling', coat('#F5DE93', '#B08A2E', '#FFF4CC', '#F5DE93', { paw: '#E8A65C' }), { season: 'spring', ears: 'none', face: beak, hat: 'tulip', tail: 'none', wings: true }),
  F('Petal', 'bunny', coat('#DCCFE6', '#8D7B9F', '#FBF7FD', '#F1C9BC'), { season: 'spring', rare: 'rare', ears: 'long', face: face({ nose: [4.6, 3.4], noseC: '#B5667A' }), hat: 'daisies', tail: 'stub' }),
  F('Coral', 'kitten', coat('#F6E7CF', '#A98660', '#FFFFFF', '#F1C9BC'), { season: 'summer', ears: 'cat', face: catFace, hat: 'sunhat', tail: 'cat' }),
  F('Splash', 'otter', coat('#A67C5A', '#5F4128', '#E9D3AE', '#C99B78'), { season: 'summer', rare: 'rare', ears: EARS.round(9, -24, 33), face: face({ muzzle: [20, 13], nose: [7, 5] }), hat: 'shades', tail: 'cat' }),
  F('Hazel', 'hedgehog', coat('#EBCFA6', '#8E6540', '#FFF6E8', '#C99B78'), { season: 'fall', behind: spikes, ears: EARS.round(8, -22, 32), face: face({ muzzle: false, nose: [6, 5] }), hold: 'acorn', tail: 'none' }),
  F('Maple', 'red panda', coat('#C8703F', '#73391A', '#FFF6E8', '#FFF6E8', { paw: '#5E3A28', bands: '#8E4A24' }), { season: 'fall', rare: 'rare', ears: 'cat', face: face({ muzzle: [15, 11], under: both(k => E(k * 33, 14, 14, 11, '#FFF6E8') + E(k * 17, -9, 6, 4, '#FFF6E8')) }), clip: true, hat: 'leaf', tail: 'ringed' }),
  F('Flurry', 'penguin', coat('#6F8294', '#3F4E5C', '#FFFBF5', '#6F8294', { paw: '#E8A65C' }), { season: 'winter', ears: 'none', face: (c, l, m) => P('M0-14C-10-26-34-18-33 6C-32 24-16 31 0 31S32 24 33 6C34-18 10-26 0-14z', '#FFFBF5') + beak(c, l, m), hat: 'muffs', tail: 'none', wings: true }),
  F('Marshmallow', 'polar bear', coat('#FFFFFF', '#93A5AF', '#FFFFFF', '#CADBE4'), { season: 'winter', rare: 'rare', ears: EARS.round(), face: face({ muzzle: [18, 13], nose: [7, 5] }), hat: 'beanie', tail: 'stub' })
];
/** One of Mochi's friends, sat waving; `gone` is one not met yet, a plain shape. */
function friend(name, { gone = false, label = true } = {}) {
  const f = FRIENDS.find(x => x.name === name), c = f.coat, id = `f${made++}`;
  const ears = typeof f.ears === 'string' ? EARS[f.ears] : f.ears;
  const earArt = f.ears === 'none' ? '' : ears(-1)(c) + ears(1)(c);
  const wool = f.wool ? bumps(9, 13, 34, -4, Math.PI * 1.04, Math.PI * 1.96) : [];
  const faceArt = f.face(c, 0);
  const body = f.wool ? [[-20, 40], [20, 40], [-26, 58], [26, 58], [-22, 74], [22, 74], [0, 78]].map(([x, y]) => E(x, y, 14, 13, '#FFFBF5', '#BFA37E')).join('') + E(0, 56, 26, 28, '#FFFBF5') : inBody(SIT, c, E(0, 54, 14, 24, c.soft));
  const arms = f.wings ? P('M-20 34C-40 42-42 58-36 66C-28 62-22 54-20 48z', c.base, c.edge) + P('M20 40C38 34 46 22 44 14C34 14 24 24 18 32z', c.base, c.edge)
    : limb('M20 46C32 45 42 35 45 24', { base: f.arms ?? c.base, edge: c.edge }, 13) + E(46, 20, 9.5, 9, c.paw, c.edge);
  const art = TAILS[f.tail](c) + (f.behind ?? '') + body + paw(-11, 82, c, f.wings ? 11 : 9.5, 6.5) + (f.wings ? paw(11, 82, c, 11, 6.5) : paw(11, 82, c)) + (f.hold ? HATS[f.hold]() : '') + arms + earArt
    + `<clipPath id="${id}"><path d="${HEAD}"/></clipPath>` + P(HEAD, c.base) + `<g clip-path="url(#${id})">${L('M-32-14Q-22-29-6-30', '#fff', 5, ' opacity=".4"')}${f.clip ? '' : ''}${f.clip ? faceArt : ''}</g>` + P(HEAD, 'none', c.edge) + (f.clip ? '' : faceArt)
    + (wool.length ? wool.map(([x, y, r]) => E(x, y - 6, r, r, '#FFFBF5', '#BFA37E')).join('') + E(0, -20, 28, 9, '#FFFBF5') : '') + (f.over ? f.over(c) : '') + (f.hat ? HATS[f.hat]() : '');
  const box = '-66 -96 132 192';
  return gone ? `<svg viewBox="${box}" class="gone" aria-hidden="true">${art}</svg>` : `<svg viewBox="${box}"${label ? ` role="img" aria-label="${name} the ${f.kind}"` : ' aria-hidden="true"'}>${E(0, 87, 40, 6, INK, '', 0, ' opacity=".13"')}${art}</svg>`;
}
