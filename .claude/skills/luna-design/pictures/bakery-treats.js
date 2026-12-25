// GAME-23a: Sentence Bakery's 36 treats, drawn in code. One light from the top
// left; every cookie is a thick slab (its shape, pushed down 12) with a
// topping. Colours are the app's own drawing colours (_illustration.scss).
// treat(name, { face }) gives the SVG; TREATS lists them with their season.
const C = {
  dough: ['#E8B978', '#F0CB93', '#B97C45'], brown: ['#C98F5C', '#D9A675', '#8A5A35'],
  cocoa: ['#7A5236', '#8F6547', '#4F3425'], pale: ['#F2DDB4', '#F9EACB', '#CBA56C'],
  velvet: ['#A9604F', '#BC7563', '#743B30'],
  cream: ['#FFF6E8', '#D9C4A6'], blush: ['#F1C9BC', '#C98E7B'], butter: ['#F5E2A0', '#C9A94F'],
  honey: ['#E6C47A', '#A9832F'], sage: ['#CFD8BE', '#8E9A74'], sky: ['#CADBE4', '#8AA5B4'],
  lilac: ['#DCCFE6', '#A393B5'], choc: ['#6B4632', '#46291B'], caramel: ['#C98A45', '#8E5A28'],
  orange: ['#EDB57C', '#BF7B3C'], berry: ['#B5667A', '#7F3F52'], blue: ['#7F93B8', '#54658A'],
  red: ['#CC7363', '#8F4336'], leaf: ['#A9B391', '#5C6849']
};
const LINE = '#3B2A20';
const rng = seed => { let a = 0; for (const c of seed) a = (a * 31 + c.charCodeAt(0)) | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const f = n => +n.toFixed(1);
const at = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
/** A smooth closed line through points. */
const smooth = p => { const n = p.length; let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < n; i++) { const [a, b, c, e] = [p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]]; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + 'Z'; };
const blob = (r, R, wob = 1.6, cx = 60, cy = 52, n = 14) => smooth(Array.from({ length: n }, (_, i) => at(cx, cy, R + (r() - 0.5) * 2 * wob, (i / n) * Math.PI * 2)));
/** A frilled ring, as piped icing. */
const frill = (R, n, deep, cx = 60, cy = 52, turn = 0) => smooth(Array.from({ length: n * 2 }, (_, i) => at(cx, cy, R - (i % 2 ? deep : 0), turn + (i / (n * 2)) * Math.PI * 2)));
const P = (d, fill, line, w = 1.5, more = '') => `<path d="${d}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''}${more}/>`;
const O = (x, y, r, fill, line, w = 1.2) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${w}"` : ''}/>`;
const L = (d, line, w, more = '') => `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
/** n spots, spread out, between two distances from the middle. */
const spots = (r, n, from, to, gap = 8, cx = 60, cy = 52) => { const s = []; for (let k = 0; s.length < n && k < 900; k++) { const p = at(cx, cy, from + Math.sqrt(r()) * (to - from), r() * 6.283); if (s.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > gap)) s.push(p); } return s; };

// ---- toppings: each takes the treat's own chance and gives SVG
const swirl = (c, R = 33) => () => P(frill(R, 11, 4), c[0], c[1]) + P(frill(R * 0.7, 9, 3.2, 59, 49, 0.3), c[0], c[1]) + P(frill(R * 0.42, 7, 2.4, 59, 46, 0.6), c[0], c[1])
  + P(`M53 46c0-6 5-6 6-13 4 5 8 8 7 13-1 5-13 5-13 0z`, c[0], c[1]) + L(`M36 45c2-7 7-12 13-15M46 47c1-4 3-6 6-8`, '#fff', 2.6, ' opacity=".75"');
const icing = (c, R = 35, wob = 1.7) => r => P(blob(r, R, wob), c[0], c[1]) + L('M34 42c3-8 9-13 17-15', '#fff', 3.2, ' opacity=".7"');
const drizzle = (c, w = 4, turn = -28, gap = 7.5) => r => { let d = 'M10 24'; for (let i = 0; i < 66 / gap; i++) d += `Q${i % 2 ? 4 : 116} ${f(24 + i * gap)} ${i % 2 ? 12 : 108} ${f(30 + i * gap + r() * 2)}`; return `<g clip-path="url(#in)" transform="rotate(${turn} 60 52)">${L(d, c[1], w + 1.6)}${L(d, c[0], w)}</g>`; };
const chips = (c, n = 11, s = 5, to = 34) => r => spots(r, n, 0, to, 13).map(([x, y]) => { const a = f(r() * 180); return `<g transform="translate(${f(x)} ${f(y)}) rotate(${a})">${P(`M${-s} 1Q${-s} ${-s} 0 ${-s}T${s} 1Q${s - 1} ${s - 1} 0 ${s - 1}T${-s} 1z`, c[0], c[1], 1.1)}<path d="M${-s + 2} -1q1-2 3-2" stroke="#fff" stroke-width="1.2" fill="none" opacity=".45" stroke-linecap="round"/></g>`; }).join('');
const crumbs = (c, n = 22, from = 0, to = 33) => r => spots(r, n, from, to, 6).map(([x, y]) => `<rect x="${f(x - 2.6)}" y="${f(y - 2)}" width="${f(3.6 + r() * 2.6)}" height="${f(3 + r() * 2)}" rx="1.2" fill="${c[0]}" stroke="${c[1]}" stroke-width=".9" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`).join('');
const sprinkles = (cs, n = 24, to = 31) => r => spots(r, n, 0, to, 7.5).map(([x, y], i) => { const a = r() * 3.14; const c = cs[i % cs.length]; const d = `M${f(x - 2.6 * Math.cos(a))} ${f(y - 2.6 * Math.sin(a))}L${f(x + 2.6 * Math.cos(a))} ${f(y + 2.6 * Math.sin(a))}`; return L(d, c[1], 4) + L(d, c[0], 2.6); }).join('');
const pool = (c, R = 20) => r => P(blob(r, R, 1.6), c[0], c[1], 2) + L('M48 46c2-5 6-8 11-9', '#fff', 3, ' opacity=".65"');
const berries = (c, pts, s = 6) => () => pts.map(([x, y]) => O(x, y, s, c[0], c[1], 1.4) + L(`M${x - s * 0.5} ${y - s * 0.2}q${s * 0.2}-${s * 0.5} ${s * 0.6}-${s * 0.5}`, '#fff', 1.5, ' opacity=".7"')).join('');
const dust = (c, n = 40, to = 40) => r => spots(r, n, 0, to, 4).map(([x, y]) => O(x, y, f(0.8 + r() * 0.8), c)).join('');
const cracks = c => r => spots(r, 6, 8, 34, 14).map(([x, y]) => L(`M${f(x - 6)} ${f(y)}q3-${f(2 + r() * 3)} 6 0t6 ${f(r() * 3)}`, c, 1.8, ' opacity=".55"')).join('');
const raw = s => () => s;
const spiral = c => () => { let d = ''; for (let i = 0; i <= 66; i++) { const [x, y] = at(60, 52, 3 + i * 0.52, i * 0.29); d += `${i ? 'L' : 'M'}${f(x)} ${f(y)}`; } return L(d, c[1], 7.5) + L(d, c[0], 5); };
const petals = (n, R, w, h, c, cx = 60, cy = 52) => () => Array.from({ length: n }, (_, i) => `<ellipse cx="${cx}" cy="${cy - R}" rx="${w}" ry="${h}" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.4" transform="rotate(${f((i * 360) / n)} ${cx} ${cy})"/>`).join('');

// ---- cut shapes, for the seasons
const petalShape = (n, R, deep) => smooth(Array.from({ length: n * 4 }, (_, i) => at(60, 52, R - (i % 4 === 0 ? deep : i % 4 === 2 ? 0 : 2.4), -Math.PI / 2 + (i / (n * 4)) * Math.PI * 2)));
const S = {
  flower: petalShape(6, 45, 11), sun: petalShape(11, 45, 7),
  butterfly: 'M60 36C54 16 22 10 17 26c-4 13 4 24 17 27-10 3-15 13-9 24 7 11 26 5 35-14 9 19 28 25 35 14 6-11 1-21-9-24 13-3 21-14 17-27C98 10 66 16 60 36z',
  cloud: 'M34 82C17 82 11 60 27 54c-3-17 17-25 27-14 7-17 36-13 35 8 17 1 19 34-3 34z',
  melon: 'M14 34c-3-5 4-8 9-6 24 6 50 6 74 0 5-2 12 1 9 6C96 68 78 88 60 88S24 68 14 34z',
  pop: 'M36 34C36 2 84 2 84 34v34c0 5-3 7-7 7H67v13c0 9-14 9-14 0V75H43c-4 0-7-2-7-7z',
  leaf: 'M60 6l9 14 13-6-2 17 20-3-7 14 13 7-19 13 4 10-25-3 1 20h-12l1-20-25 3 4-10L16 49l13-7-7-14 20 3-2-17 13 6z',
  pumpkin: 'M52 20c-1-6 0-9 3-13l10 3c-3 4-3 6-3 9 30-10 50 11 46 36-4 27-28 36-48 30-20 6-44-3-48-30-4-25 13-44 40-35z',
  acorn: 'M56 14V6h9v8c22 1 38 12 38 27 0 5-3 7-7 7-1 21-14 33-36 43-22-10-35-22-36-43-4 0-7-2-7-7 0-15 16-26 39-27z',
  flake: smooth(Array.from({ length: 24 }, (_, i) => at(60, 52, [46, 34, 22, 34][i % 4], -Math.PI / 2 + (i / 24) * Math.PI * 2))),
  mitten: 'M36 88V60C22 58 10 46 16 36c6-9 17-2 22 6 0-22 6-36 26-36s28 14 28 34v48z',
  mug: 'M24 20c0-8 62-8 62 0v10c26-4 26 40-3 38-4 13-9 18-28 18S24 80 24 60z'
};
const T = (name, dough, tops, season = 'all', shape) => ({ name, dough: C[dough], tops, season, shape });
const milk = '#FFFBF5';
const TREATS = [
  T('Chocolate Chip', 'dough', [cracks('#B97C45'), chips(C.choc, 12, 5.4, 36)]),
  T('Pink Sugar Swirl', 'pale', [swirl(C.blush)]),
  T('Double Chocolate', 'cocoa', [cracks('#4F3425'), chips(C.choc, 7, 5.6, 35), chips(C.cream, 5, 4.6, 32)]),
  T('Cinnamon Roll', 'brown', [spiral(C.caramel), drizzle(C.cream, 3.2)]),
  T('Birthday Cake', 'pale', [swirl(C.cream), sprinkles([C.blush, C.sky, C.butter, C.lilac, C.sage], 22, 29)]),
  T('Cookies and Cream', 'cocoa', [icing(C.cream), crumbs(C.choc, 22, 4, 30)]),
  T('Strawberry Jam', 'pale', [dust(milk, 34), raw(P(frill(28, 13, 3), '#F9EACB', '#CBA56C')), pool(C.red, 20)]),
  T('Blueberry Crumb', 'dough', [icing(C.lilac), crumbs(C.dough, 16, 18, 32), berries(C.blue, [[52, 48], [66, 45], [60, 58]], 7)]),
  T('Lemon Cloud', 'pale', [swirl(C.butter), dust(milk, 16, 28)]),
  T('Caramel Drizzle', 'dough', [icing(C.honey, 33), drizzle(C.caramel, 4.2, -24, 11)]),
  T('Marshmallow Campfire', 'brown', [pool(C.choc, 33), raw([[47, 44, -14], [71, 42, 12], [59, 62, 4]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 10}" y="${y - 8}" width="20" height="17" rx="6.5" fill="${milk}" stroke="#CDB592" stroke-width="1.5"/><path d="M${x - 6} ${y - 4}h9" stroke="#C98A45" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`).join('')), crumbs(C.dough, 9, 24, 33)]),
  T('Apple Pie', 'dough', [pool(C.honey, 34), raw(`<g clip-path="url(#in)">${[-24, -8, 8, 24].map(k => L(`M${60 + k} 12V92`, '#B97C45', 9.6) + L(`M${60 + k} 12V92`, '#F0CB93', 7)).join('')}${[-24, -8, 8, 24].map(k => L(`M20 ${52 + k}H100`, '#B97C45', 9.6) + L(`M20 ${52 + k}H100`, '#F0CB93', 7)).join('')}</g>`), raw(`<path d="${frill(44, 20, 3)}" fill="none" stroke="#B97C45" stroke-width="9"/><path d="${frill(44, 20, 3)}" fill="none" stroke="#F0CB93" stroke-width="6.4"/>`)]),
  T('Mint Chip', 'cocoa', [swirl(C.sage), chips(C.choc, 7, 3.8, 27)]),
  T('Banana Cream', 'pale', [icing(C.cream), raw([[46, 44], [72, 42], [60, 63]].map(([x, y]) => O(x, y, 11, '#F9EDB8', '#C9A94F', 1.6) + O(x, y, 5.5, '#F5E2A0') + [0, 2.1, 4.2].map(a => O(...at(x, y, 2.6, a), 1, '#A9832F')).join('')).join('')), crumbs(C.dough, 8, 26, 33)]),
  T('Oatmeal Raisin', 'brown', [crumbs(C.pale, 20, 0, 37), chips(C.berry, 9, 4.2, 34)]),
  T('Orange Dream', 'pale', [swirl(C.orange), raw(`<g transform="translate(74 34) rotate(18)">${O(0, 0, 11, '#EDB57C', '#BF7B3C', 1.8)}${O(0, 0, 8, '#FBE3C3')}${[0, 60, 120].map(a => `<path d="M-8 0H8" stroke="#EDB57C" stroke-width="1.8" transform="rotate(${a})"/>`).join('')}</g>`)]),
  T('Red Velvet', 'velvet', [cracks('#743B30'), chips(C.cream, 8, 5, 34), drizzle(C.cream, 3, 32, 9)]),
  T('Coconut Snow', 'pale', [icing(C.cream), r => spots(r, 34, 0, 32, 6).map(([x, y]) => L(`M${f(x - 3)} ${f(y)}q3-3 6 0`, '#CDB592', 3.4, ` transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"`) + L(`M${f(x - 3)} ${f(y)}q3-3 6 0`, '#fff', 2, ` transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"`)).join('')]),
  T('Raspberry Ripple', 'pale', [icing(C.blush), raw(L('M38 40q11-12 22 0t22 0M36 54q12-12 24 0t24 0M42 68q9-10 18 0t18 0', '#B5667A', 4.6))]),
  T('Honey Bee', 'dough', [pool(C.honey, 34), raw(`<g clip-path="url(#in)" fill="none" stroke="#C9A045" stroke-width="2.4">${[0, 1, 2, 3, 4].flatMap(y => [0, 1, 2, 3, 4].map(x => `<path d="M${22 + x * 17 + (y % 2) * 8.5} ${20 + y * 15}l8.5-5 8.5 5v10l-8.5 5-8.5-5z"/>`)).join('')}</g><g transform="translate(66 46) rotate(-14)"><ellipse cx="-3" cy="-11" rx="6" ry="8" fill="#FFFBF5" stroke="#BDB3C9" stroke-width="1.3"/><ellipse cx="7" cy="-10" rx="5" ry="7" fill="#FFFBF5" stroke="#BDB3C9" stroke-width="1.3"/><ellipse rx="14" ry="9.5" fill="#F5E2A0" stroke="#3B2A20" stroke-width="1.6"/><path d="M-4-9v18M3-9.300v18.600" stroke="#3B2A20" stroke-width="3.6"/><circle cx="-9" cy="-1.500" r="1.500" fill="#3B2A20"/></g>`)]),
  T('Waffle and Butter', 'dough', [raw(`<g clip-path="url(#in)">${[-26, -13, 0, 13, 26].map(k => L(`M${60 + k} 12V92M20 ${52 + k}H100`, '#B97C45', 3.6)).join('')}</g>`), pool(C.caramel, 17), raw(`<g transform="rotate(-10 60 50)"><path d="M49 46l11-5 11 5v8l-11 6-11-6z" fill="#F5E2A0" stroke="#C9A94F" stroke-width="1.600" stroke-linejoin="round"/><path d="M49 46l11 6 11-6M60 52v8" fill="none" stroke="#C9A94F" stroke-width="1.400"/></g>`)]),
  T('Pretzel Crunch', 'dough', [icing(C.choc, 34), raw(`${['#6B4632', '#B97C45'].map((c, i) => L('M60 54C46 34 34 36 36 50s20 20 34 4M60 54C74 34 86 36 84 50S64 70 50 54M46 66q14 9 28 0', c, i ? 5.4 : 8.4)).join('')}`), r => spots(r, 12, 6, 27, 8).map(([x, y]) => `<rect x="${f(x)}" y="${f(y)}" width="2.800" height="2.800" rx=".6" fill="#FFFBF5"/>`).join('')]),
  T('Lime Pie', 'brown', [icing(C.sage, 34), crumbs(C.dough, 16, 25, 33), raw(P(frill(15, 8, 2.6), C.cream[0], C.cream[1]) + `<g transform="translate(62 46)">${O(0, 0, 9, '#A9B391', '#5C6849', 1.6)}${O(0, 0, 6.4, '#EEF2DD')}${[0, 60, 120].map(a => `<path d="M-6.400 0H6.400" stroke="#A9B391" stroke-width="1.500" transform="rotate(${a})"/>`).join('')}</g>`)]),
  T('Night Sky', 'cocoa', [icing(C.blue, 35), raw([[42, 38, 5], [74, 36, 4], [48, 66, 4], [80, 58, 5], [60, 50, 7]].map(([x, y, s]) => P(Array.from({ length: 10 }, (_, i) => { const [a, b] = at(x, y, i % 2 ? s * 0.48 : s, -Math.PI / 2 + i * 0.628); return `${i ? 'L' : 'M'}${f(a)} ${f(b)}`; }).join('') + 'Z', '#F5E2A0', '#C9A94F', 1)).join('')), dust(milk, 14, 32)]),
  // ---- three a season, each cut in its own shape
  T('Spring Daisy', 'pale', [petals(6, 25, 11, 16, C.cream), raw(O(60, 52, 12, '#E6C47A', '#A9832F', 1.8)), r => spots(r, 8, 0, 8, 4).map(([x, y]) => O(x, y, 1.1, '#A9832F')).join('')], 'spring', S.flower),
  T('Butterfly', 'pale', [raw(P('M55 42C48 24 28 20 25 30c-2 9 6 17 19 19zM65 42c7-18 27-22 30-12 2 9-6 17-19 19z', C.lilac[0], C.lilac[1]) + P('M54 62c-8 12-20 16-23 10s4-14 14-15zM66 62c8 12 20 16 23 10s-4-14-14-15z', C.blush[0], C.blush[1]) + L('M60 34V74', '#6B4632', 7) + [[34, 34], [86, 34]].map(([x, y]) => O(x, y, 3.6, '#FFFBF5')).join('') + [[37, 68], [83, 68]].map(([x, y]) => O(x, y, 2.8, '#FFFBF5')).join(''))], 'spring', S.butterfly),
  T('Rain Cloud', 'pale', [raw(P('M37 74C26 74 23 61 34 59c-2-13 15-18 21-8 6-12 27-9 26 6 12 1 13 17-1 17z', C.sky[0], C.sky[1]) + L('M41 61q2-5 7-5M60 52q4-5 9-3', '#fff', 2.6, ' opacity=".8"') + [[42, 67], [58, 64], [74, 67]].map(([x, y]) => P(`M${x} ${y - 6}q6 8 0 10q-6-2 0-10z`, C.blue[0], C.blue[1], 1.1)).join(''))], 'spring', S.cloud),
  T('Sunshine', 'pale', [raw(P(petalShape(11, 38, 6), C.butter[0], C.butter[1]) + O(60, 52, 20, '#E6C47A', '#A9832F', 1.8) + L('M47 45q4-7 11-8', '#fff', 3, ' opacity=".7"'))], 'summer', S.sun),
  T('Watermelon', 'pale', [raw(P('M22 38c25 6 51 6 76 0-8 27-23 43-38 43S30 65 22 38z', C.red[0], C.red[1]) + L('M20 34c26 7 54 7 80 0', C.leaf[1], 8) + L('M20 34c26 7 54 7 80 0', C.leaf[0], 5) + [[42, 52], [60, 50], [78, 52], [51, 64], [69, 64]].map(([x, y]) => P(`M${x} ${y - 4}q5 6 0 8q-5-2 0-8z`, LINE)).join(''))], 'summer', S.melon),
  T('Ice Pop', 'pale', [raw(P('M42 35C42 9 78 9 78 35v32c0 2-1 3-3 3H45c-2 0-3-1-3-3z', C.blush[0], C.blush[1]) + P('M42 35C42 9 78 9 78 35v3q-6 6-12 0t-12 0-12 0z', C.orange[0], C.orange[1]) + L('M52 46v16M66 46v16', '#fff', 3.4, ' opacity=".6"'))], 'summer', S.pop),
  T('Maple Leaf', 'brown', [raw(`<g transform="translate(60 50) scale(.78) translate(-60 -52)">${P(S.leaf, C.orange[0], C.orange[1], 2)}</g>` + L('M60 24v56M60 50l19-14M60 50L41 36M60 62l20-6M60 62l-20-6', '#BF7B3C', 2.6))], 'fall', S.leaf),
  T('Pumpkin', 'dough', [raw(P('M60 28c26-8 41 8 38 27-3 20-22 27-38 22-16 5-35-2-38-22-3-19 12-35 38-27z', C.orange[0], C.orange[1]) + L('M60 28c-14 12-14 38 0 49M60 28c14 12 14 38 0 49M46 28c-19 10-19 38-4 48M74 28c19 10 19 38 4 48', '#BF7B3C', 2.4) + P('M54 27q0-8 4-13l7 2q-3 6-1 11z', C.leaf[0], C.leaf[1]))], 'fall', S.pumpkin),
  T('Acorn', 'pale', [raw(P('M33 47c0 17 11 27 27 35 16-8 27-18 27-35z', C.caramel[0], C.caramel[1]) + P('M60 21c-20 0-34 9-34 20 0 4 2 6 6 6h56c4 0 6-2 6-6 0-11-14-20-34-20z', C.choc[0], C.choc[1]) + L('M36 40l8-9M50 41l10-13M66 41l10-10M80 41l5-6', '#8F6547', 2.6) + L('M42 56q2 9 9 14', '#fff', 3, ' opacity=".5"'))], 'fall', S.acorn),
  T('Snowflake', 'pale', [raw([0, 60, 120].map(a => `<g transform="rotate(${a} 60 52)">${L('M60 16V88M52 24l8 8 8-8M52 80l8-8 8 8', '#8AA5B4', 7)}${L('M60 16V88M52 24l8 8 8-8M52 80l8-8 8 8', '#FFFBF5', 4.4)}</g>`).join('') + O(60, 52, 6, '#CADBE4', '#8AA5B4', 1.6))], 'winter', S.flake),
  T('Warm Mitten', 'brown', [raw(P('M42 72V54C30 54 20 45 22 39c4-6 14 1 20 12 0-26 5-38 22-38s22 12 22 28v31z', C.red[0], C.red[1]) + P('M39 70h50v13H39z', C.cream[0], C.cream[1]) + L('M47 73v7M55 73v7M64 73v7M73 73v7M81 73v7', '#D9C4A6', 2.4) + L('M50 40l6 6 6-6 6 6 6-6 6 6', '#FFF6E8', 3.4))], 'winter', S.mitten),
  T('Hot Cocoa', 'pale', [raw(P('M31 26c0-6 48-6 48 0v34c0 15-8 19-24 19S31 75 31 60z', C.red[0], C.red[1]) + L('M80 37c14-3 14 24 0 22', '#8F4336', 9) + L('M80 37c14-3 14 24 0 22', '#CC7363', 6) + `<ellipse cx="55" cy="26" rx="24" ry="7" fill="#6B4632" stroke="#46291B" stroke-width="1.500"/>` + [[47, 24], [58, 22], [64, 28]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 4}" width="10" height="8" rx="3" fill="#FFFBF5" stroke="#CDB592" stroke-width="1.200"/>`).join('') + P('M55 64c-13-8-8-18-1-13l1 1 1-1c7-5 12 5-1 13z', C.cream[0], C.cream[1]))], 'winter', S.mug)
];

let uid = 0;
function treat(name, { face = false, gone = false } = {}) {
  const t = TREATS.find(x => x.name === name); const r = rng(name); const id = `t${uid++}`;
  const shape = t.shape ?? blob(r, 47, 1.7);
  const slab = (c, dys) => dys.map(dy => `<path d="${shape}" transform="translate(0 ${dy})" fill="${c}"/>`).join('');
  if (gone) return `<svg viewBox="0 0 120 120" aria-hidden="true"><g class="gone">${slab('currentColor', [12, 9, 6, 3])}<path d="${shape}" fill="currentColor"/></g><path d="${shape}" fill="var(--well)" opacity=".45"/></svg>`;
  const [mid, light, deep] = t.dough;
  const tops = t.tops.map(top => top(r)).join('').replaceAll('url(#in)', `url(#${id})`);
  const smile = face ? `<g fill="${LINE}"><circle cx="50" cy="54" r="3.400"/><circle cx="70" cy="54" r="3.400"/><circle cx="51.200" cy="52.800" r="1.100" fill="#fff"/><circle cx="71.200" cy="52.800" r="1.100" fill="#fff"/><path d="M55 59q5 5.500 10 0" fill="none" stroke="${LINE}" stroke-width="2.200" stroke-linecap="round"/></g><g fill="#E59C8A" opacity=".75"><circle cx="43.500" cy="60" r="3.600"/><circle cx="76.500" cy="60" r="3.600"/></g>` : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${name}"><defs><clipPath id="${id}">${t.shape ? `<path d="${shape}"/>` : '<circle cx="60" cy="52" r="42"/>'}</clipPath></defs>
<ellipse cx="60" cy="103" rx="42" ry="7" fill="#3B2A20" opacity=".16"/>${slab(deep, [12, 10.500, 9, 7.500, 6, 4.500, 3, 1.500])}<path d="${shape}" fill="${mid}" stroke="${deep}" stroke-width="1.600"/><path d="${shape}" fill="${light}" transform="translate(60 51) scale(.93) translate(-60.800 -52.800)"/>${tops}${smile}</svg>`;
}
