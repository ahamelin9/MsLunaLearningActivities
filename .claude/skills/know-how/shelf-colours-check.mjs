#!/usr/bin/env node
// Shelf colours check (DES-37): each colour of a squishy that's been found
// can be shown on the shelf, and the shelf fits at any window size or zoom.
//
//   node .claude/skills/know-how/shelf-colours-check.mjs [port=5199]
//
// Needs Vite on the port. Alex (2026-12-10): "someone should be able to see
// all the variations they have unlocked", by its colour dots (option B), "but
// also keep in mind the zoom": at 120% the shelf's sixth column ran out of the
// cabinet, over Luna and the key. It checks:
//   - the dots: under a squishy, each colour found is a button and each still
//     to find isn't; a kind not found has none; a ring marks the colour
//     showing, the rarest found until one is picked; each zone at most 32px
//     wide;
//   - a pick: a tap on a dot shows the squishy in it and moves the ring, kept
//     in the save (`shelfColours`) and after a reload;
//   - Word Quest: the explorer, on the start screen's map and in My
//     Explorers, wears the colour picked on the shelf, and a new pick too;
//     and the other way (GAME-12f): a colour picked by its dot in My
//     Explorers is worn by the explorer and shown on the shelf, and with
//     "Unlock all" on every colour of every kind is a dot button there;
//   - a game's done screen: its shelf shows the colours picked;
//   - a new squishy won (through the app's own storage) shows in its own
//     colour, over the one picked before;
//   - a colour picked while "Unlock all" is on (OPS-17) but never found shows
//     the rarest found once it's off;
//   - fit: at the four iPads and at sizes between and beyond them (910×770
//     is Alex's 120% zoom), no squishy or dot runs past the cabinet, over
//     another kind or under the side panel; the same for My Explorers.
// It fails with the pick ignored, with the squishies kept at their full size
// (no `fit`) and with a new squishy keeping the colour picked before (each
// tried through a Vite config outside the repo that edits the served source;
// know-how, checking.md).

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const url = `http://localhost:${port}/`;
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

// ball all 3, cat 2, frog and bear 1, penguin 2: the rest still to find
const STICKERS = ['ball:oat', 'ball:blush', 'ball:honey', 'cat:caramel', 'cat:butter', 'frog:oat', 'bear:toffee', 'penguin:cocoa', 'penguin:sky'];

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820 });
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
await page.goto(url, { waitUntil: 'networkidle0' });
await page.evaluate(async stickers => {
  const { DEFAULT_PROGRESS } = await import('/src/utils/storage.ts');
  localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({
    ...DEFAULT_PROGRESS, selectedGrade: 'kindergarten', stickers, settings: { ...DEFAULT_PROGRESS.settings, reducedMotion: true }
  }));
}, STICKERS);
await page.goto(url, { waitUntil: 'networkidle0' });

/** The app's own save, as it holds it. */
const progress = () => page.evaluate(async () => JSON.parse(JSON.stringify((await import('/src/utils/storage.ts')).storageService.getProgress())));
/** Through the app's own storage, so its next save doesn't put the old one back. */
const store = (method, ...args) => page.evaluate(async (m, a) => (await import('/src/utils/storage.ts')).storageService[m](...a), method, args);

const library = async () => {
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector(at('open-reading'));
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(600);
};
const toShelf = async () => {
  await library();
  await page.click(at('open-shelf'));
  await page.waitForSelector(at('shelf'));
  await wait(500);
};
/** One kind on the shelf (or `within` a panel): its squishy's label and colour, and its dots. */
const kind = (name, within = at('shelf')) => page.evaluate((name, within) => {
  const k = [...document.querySelectorAll(`${within} [data-shot="shelf-kind"]`)].find(el => el.querySelector(`button[aria-label^="${name}"], button[aria-label="Not found yet: ${name}"]`));
  if (!k) return null;
  const sq = k.querySelector('button');
  const dots = [...k.querySelectorAll('[data-shot="squishy-dot"]')];
  return {
    label: sq.getAttribute('aria-label'),
    colour: sq.dataset.colour ?? null,
    buttons: dots.length,
    ringed: dots.findIndex(d => d.getAttribute('aria-pressed') === 'true'),
    ring: dots.map(d => getComputedStyle(d.firstElementChild).outlineStyle).join(','),
    widest: Math.max(0, ...dots.map(d => d.getBoundingClientRect().width)),
    names: dots.map(d => d.getAttribute('aria-label'))
  };
}, name, within);
const tapDot = async (name, said) => {
  await page.evaluate((name, said) => {
    const k = [...document.querySelectorAll('[data-shot="shelf"] [data-shot="shelf-kind"]')].find(el => el.querySelector(`button[aria-label^="${name}"]`));
    k.querySelector(`[data-shot="squishy-dot"][aria-label$="${said}"]`).click();
  }, name, said);
  await wait(300);
};

// ---- the dots ----
await toShelf();
const ball = await kind('Squish Ball');
ok('all 3 found: 3 dot buttons, the super rare showing and ringed', ball.buttons === 3 && ball.ringed === 2 && ball.colour === 'honey' && ball.ring === 'none,none,solid', JSON.stringify(ball));
ok('each dot says what it shows', ball.names.join(' | ') === 'Show Squish Ball in its usual color | Show Squish Ball in its rare color | Show Squish Ball in super rare', ball.names.join(' | '));
const cat = await kind('Mochi Cat');
ok('2 found: 2 dot buttons, the rare one showing; the one still to find is no button', cat.buttons === 2 && cat.ringed === 1 && cat.colour === 'butter', JSON.stringify(cat));
const frog = await kind('Frog');
ok('1 found: 1 dot button, ringed', frog.buttons === 1 && frog.ringed === 0 && frog.colour === 'oat', JSON.stringify(frog));
const donut = await kind('Donut');
ok('a kind not found has no dot buttons', donut && donut.buttons === 0 && donut.colour === null, JSON.stringify(donut));
ok('a dot\'s zone is at most 32px wide', ball.widest > 0 && ball.widest <= 32.5, String(ball.widest));

// ---- a pick ----
await tapDot('Squish Ball', 'its usual color');
const picked = await kind('Squish Ball');
ok('a tap on a dot shows the squishy in it and moves the ring', picked.colour === 'oat' && picked.ringed === 0 && picked.label === 'Squish Ball, oat', JSON.stringify(picked));
ok('the pick is saved', (await progress()).shelfColours.ball === 'oat', JSON.stringify((await progress()).shelfColours));
await toShelf();
const kept = await kind('Squish Ball');
ok('a reload keeps it', kept.colour === 'oat' && kept.ringed === 0, JSON.stringify(kept));
ok('the other kinds still show their rarest', (await kind('Mochi Cat')).colour === 'butter' && (await kind('Penguin')).colour === 'sky');

// ---- Word Quest's explorer ----
const questStart = async () => {
  await store('setGrade', 'grade34');
  await library();
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Word Quest')) { await t.click(); break; }
  await page.waitForSelector(at('quest-explorer'));
  await wait(600);
};
const explorerColour = () => page.$eval(`${at('quest-explorer')} button`, b => b.dataset.colour);
await questStart();
await page.click(at('quest-explorers'));
await page.waitForSelector(at('quest-explorers-panel'));
await wait(400);
const inPanel = await kind('Squish Ball', at('quest-explorers-panel'));
ok('My Explorers shows the ball in the colour picked', inPanel?.colour === 'oat', JSON.stringify(inPanel));
await page.evaluate(() => [...document.querySelectorAll('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"] button')].find(b => b.getAttribute('aria-label').startsWith('Squish Ball')).click());
await wait(400);
await page.keyboard.press('Escape');
await wait(400);
ok('the explorer picked wears the colour picked on the shelf', (await explorerColour()) === 'oat', await explorerColour());
await toShelf();
await tapDot('Squish Ball', 'its rare color');
await questStart();
ok('and a new pick on the shelf too', (await explorerColour()) === 'blush', await explorerColour());
// the other way (GAME-12f): a colour picked by its dot in My Explorers shows on the shelf
await page.click(at('quest-explorers'));
await page.waitForSelector(at('quest-explorers-panel'));
await wait(400);
await page.evaluate(() => [...document.querySelectorAll('[data-shot="quest-explorers-panel"] [data-shot="squishy-dot"]')].find(d => d.getAttribute('aria-label') === 'Show Squish Ball in super rare')?.click());
await wait(400);
await page.keyboard.press('Escape');
await wait(400);
ok('a colour picked in My Explorers: the explorer wears it', (await explorerColour()) === 'honey', await explorerColour());
await toShelf();
const fromQuest = await kind('Squish Ball');
ok('and the Squishy Shelf shows it, ringed', fromQuest.colour === 'honey' && fromQuest.ringed === 2, JSON.stringify(fromQuest));
await tapDot('Squish Ball', 'its rare color');

// ---- a game's done screen ----
await store('setGrade', 'kindergarten');
await library();
for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Letter Cookies')) { await t.click(); break; }
await page.waitForSelector(at('play'));
await page.click(at('play'));
await page.waitForSelector(at('shell-play'));
const round = () => page.evaluate(() => document.querySelector('[data-shot="round-pips"]')?.getAttribute('aria-label') ?? null);
for (let r = 0; r < 25 && !(await page.$(at('shell-reward'))); r++) {
  await page.waitForSelector(at('cookie'));
  await wait(1000);
  const now = await round();
  const answer = await page.evaluate(() => {
    const el = document.querySelector('[data-shot="cookie"]');
    const key = Object.keys(el).find(k => k.startsWith('__reactFiber'));
    for (let f = el[key]; f; f = f.return) if (f.memoizedProps?.round?.answer) return f.memoizedProps.round.answer;
    return null;
  });
  await page.evaluate(a => document.querySelector(`[data-shot="cookie"][aria-label="letter ${a}"]`)?.click(), answer);
  for (let t = 0; t < 80 && !(await page.$(at('shell-reward'))) && (await round()) === now; t++) await wait(200);
}
await page.waitForSelector(at('done-shelf'), { timeout: 20000 });
await wait(800);
const doneBall = await kind('Squish Ball', at('done-shelf'));
ok('a game\'s done screen shows the colours picked', doneBall?.colour === 'blush', JSON.stringify(doneBall));

// ---- a new squishy won shows in its own colour ----
await store('setShelfColour', 'bear', 'toffee');
// the bear's rare colour is butter (a made-up id would be read as an old sticker)
await store('recordGameCompletion', { gameId: 'shelf-colours-check', starsEarned: 3, squishyId: 'bear:butter' });
await toShelf();
const bear = await kind('Bear');
ok('a new squishy won shows in its own colour, over the one picked before', bear.colour === 'butter' && bear.ringed === 1 && (await progress()).shelfColours.bear === 'butter', JSON.stringify(bear));

// ---- a colour picked while "Unlock all" is on, never found ----
await store('updateSettings', { unlockAll: true });
await toShelf();
const frogOn = await kind('Frog');
ok('Unlock all on: every colour is a dot button', frogOn.buttons === 3, JSON.stringify(frogOn));
await tapDot('Frog', 'super rare');
ok('a colour not found can be picked while it\'s on', (await kind('Frog')).colour === 'honey');
await store('updateSettings', { unlockAll: false });
await toShelf();
const frogOff = await kind('Frog');
ok('off again, it shows the rarest found, ringed', frogOff.colour === 'oat' && frogOff.ringed === 0 && frogOff.buttons === 1, JSON.stringify(frogOff));

// ---- fit ----
/**
 * Each kind's pieces (its squishy, its dots and their zones) as one box, in
 * `within`: those past the box `inside`, those over another kind, and those
 * over the side panel.
 */
const fit = (within, inside) => page.evaluate((within, inside) => {
  const box = document.querySelector(inside).getBoundingClientRect();
  const side = document.querySelector(`${within} aside`)?.getBoundingClientRect();
  const kinds = [...document.querySelectorAll(`${within} [data-shot="shelf-kind"]`)].map(k => {
    const parts = [...k.querySelectorAll('button, [role="img"], [role="group"]')].map(p => p.getBoundingClientRect()).filter(r => r.width);
    const name = k.querySelector('button').getAttribute('aria-label');
    return { name, l: Math.min(...parts.map(r => r.left)), r: Math.max(...parts.map(r => r.right)), t: Math.min(...parts.map(r => r.top)), b: Math.max(...parts.map(r => r.bottom)) };
  });
  const cross = (a, c) => Math.min(a.r, c.r) - Math.max(a.l, c.l) > 1 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 1;
  const past = kinds.filter(k => k.l < box.left - 1 || k.r > box.right + 1 || k.t < box.top - 1 || k.b > box.bottom + 1).map(k => k.name);
  const over = [];
  for (let i = 0; i < kinds.length; i++) for (let j = i + 1; j < kinds.length; j++) if (cross(kinds[i], kinds[j])) over.push(`${kinds[i].name} × ${kinds[j].name}`);
  const under = side ? kinds.filter(k => cross(k, { l: side.left, r: side.right, t: side.top, b: side.bottom })).map(k => k.name) : [];
  return { past, over, under, n: kinds.length };
}, within, inside);
const SIZES = [[1180, 820], [1024, 768], [820, 1180], [744, 1133], [910, 770], [960, 640], [1100, 700], [1280, 720], [1366, 1024], [860, 600], [700, 1000]];
await store('updateSettings', { unlockAll: true }); // every kind with its 3 dots: the widest the shelf gets
await toShelf();
for (const [width, height] of SIZES) {
  await page.setViewport({ width, height });
  await wait(400);
  const f = await fit(at('shelf'), `${at('shelf')} > div:first-child > *`);
  ok(`the shelf fits at ${width}×${height}`, f.n === 18 && !f.past.length && !f.over.length && !f.under.length,
    `${f.n} kinds; past the cabinet: ${f.past.join(', ') || 'none'}; over another: ${f.over.slice(0, 3).join(', ') || 'none'}; under the side: ${f.under.join(', ') || 'none'}`);
}
await page.setViewport({ width: 1180, height: 820 });
await questStart();
await page.click(at('quest-explorers'));
await page.waitForSelector(at('quest-explorers-panel'));
await wait(400);
const pickable = await page.$$eval('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"]', ks => ks.map(k => k.querySelectorAll('[data-shot="squishy-dot"]').length));
ok('Unlock all on: in My Explorers too, every colour of every kind is a dot button (GAME-12f)', pickable.length === 18 && pickable.every(n => n === 3), pickable.join(''));
for (const [width, height] of [[1180, 820], [1024, 768], [820, 1180], [744, 1133], [910, 770], [960, 640]]) {
  await page.setViewport({ width, height });
  await wait(400);
  const f = await fit(at('quest-explorers-panel'), at('quest-explorers-panel'));
  ok(`My Explorers fits at ${width}×${height}`, f.n === 18 && !f.past.length && !f.over.length,
    `${f.n} kinds; past the panel: ${f.past.join(', ') || 'none'}; over another: ${f.over.slice(0, 3).join(', ') || 'none'}`);
}
await store('updateSettings', { unlockAll: false });

await browser.close();
const failed = results.filter(r => !r).length;
console.log(failed ? `\n${failed} of ${results.length} FAILED` : `\nALL PASS (${results.length})`);
process.exit(failed ? 1 : 0);
