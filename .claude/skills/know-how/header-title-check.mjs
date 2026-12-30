#!/usr/bin/env node
// Header title check (DES-35): every game's name fits its header on the
// portrait iPads, with Library and Again as icons there.
//
//   node .claude/skills/know-how/header-title-check.mjs [port=5199] [grade=0|1|2]
//        [sizes=ipad|…] [games=Mochi,Boat…] [shots=<dir>]
//
// grade=, sizes= and games= check fewer (every grade, the four iPads and
// every game by default; a game by its folder, HideAndSeek, as check.mjs
// passes the ones that changed);
// shots= also saves each game's header as <dir>/<W>x<H>-<grade>-<n>.png, for a
// review sheet.
//
// Needs Vite already running on the port (5199 is Claude's; 5173 is Alex's).
// At the four iPads, at each grade, it opens every game on the Play Shelf into
// its first round (a game's header is fullest then: the rounds bar, Again,
// the full-screen button and, at 1st and 2nd, the countdown) and reads:
//   - the title: cut short when the <h1> is wider than its box (the header
//     ends a long name with "…" by design, so layout-audit lets it pass);
//   - Library and Again: their words shown, or clipped to an icon in a square
//     button, and their names, which a screen reader says either way.
// It fails at 744×1133 and 820×1180 on a cut name, Library or Again showing
// words, or either one losing its name; at 1180×820 and 1024×768 on Library
// or Again losing their words. A name cut at 1024 or 1180 is listed, not
// failed: DES-35 doesn't cover the landscape iPads.
// Each grade runs in a browser of its own, side by side, and opens each game
// once: the round is then resized through the iPads (OPS-27). Opening it afresh
// at every size took four times as long, and grew with each game. A phone's
// page is scaled as it loads, so a phone size still gets a page of its own.

import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { startGame } from './library.mjs';
import { sizesFrom, viewportFor } from '../../../scripts/ui/sizes.mjs';

const args = process.argv.slice(2);
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const url = `http://localhost:${port}/`;
const KEY = 'ms_luna_learning_progress_v1';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const ALL_GRADES = ['kindergarten', 'grade1', 'grade2'];
const gradeArg = args.find(a => a.startsWith('grade='))?.slice('grade='.length);
const GRADES = gradeArg === undefined ? ALL_GRADES : [ALL_GRADES[Number(gradeArg)]];
const shotsDir = args.find(a => a.startsWith('shots='))?.slice('shots='.length);
if (shotsDir) mkdirSync(shotsDir, { recursive: true });
const PORTRAIT = new Set([744, 820]);

const launch = () => puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']
});
const onlyGames = args.find(a => a.startsWith('games='))?.slice('games='.length).split(',').filter(Boolean);
if (onlyGames && !onlyGames.length) { console.error('❌ games= names no game'); process.exit(2); }

/** The names on a grade's shelf, in order, and which are to be checked: a folder's game is the one its module exports. */
const shelfAt = (page, grade) => page.evaluate(async (g, only) => {
  const { gamesFor } = await import('/src/apps/reading/games/index.ts');
  const wanted = only && new Set((await Promise.all(only.map(async f => Object.values(await import(`/src/apps/reading/games/${f}/${f}.tsx`))))).flat().map(v => v?.id).filter(Boolean));
  return gamesFor(g).map(game => ({ id: game.id, title: game.title, wanted: !wanted || wanted.has(game.id) }));
}, grade, onlyGames ?? null);

/** In the page: the header's title and its Library and Again buttons. */
function readHeader() {
  const header = document.querySelector('header');
  const h1 = header?.querySelector('h1');
  const button = word => [...(header?.querySelectorAll('button') ?? [])].find(b => b.textContent.trim() === word);
  const words = b => {
    if (!b) return null;
    const span = [...b.querySelectorAll('span')].find(s => s.textContent.trim() === b.textContent.trim());
    const style = span && getComputedStyle(span);
    const clipped = Boolean(style && style.clipPath !== 'none' && style.position === 'absolute');
    const r = b.getBoundingClientRect();
    return { name: b.textContent.trim(), shown: !clipped, square: Math.abs(r.width - r.height) < 2, width: Math.round(r.width) };
  };
  return {
    title: h1?.textContent ?? null,
    cut: h1 ? h1.scrollWidth > h1.clientWidth + 1 : null,
    over: h1 ? h1.scrollWidth - h1.clientWidth : null,
    library: words(button('Library')),
    again: words(button('Again'))
  };
}

/** A page at a size, from a save at a grade (kept across reloads). */
async function open(browser, size, grade) {
  const page = await browser.newPage();
  await page.setViewport(viewportFor(size));
  await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate((key, g) => {
    localStorage.clear();
    localStorage.setItem(key, JSON.stringify({ selectedGrade: g }));
  }, KEY, grade);
  return page;
}

/** One game, from a fresh load of home into its first round: how many games the shelf shows. */
async function visit(page, index) {
  await page.goto(url, { waitUntil: 'networkidle0' });
  await wait(600);
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(800);
  const tiles = await page.$$(at('game-tile'));
  if (index >= tiles.length) return { count: tiles.length, opened: false };
  await tiles[index].evaluate(e => e.scrollIntoView({ block: 'center' }));
  await tiles[index].click();
  await page.waitForSelector(at('shell-intro'));
  await wait(600);
  await startGame(page);
  await wait(1200);
  return { count: tiles.length, opened: true };
}

/** The header once it has stopped moving: the same twice running. */
async function settledHeader(page) {
  let last = '';
  for (let i = 0; i < 20; i++) {
    const read = await page.evaluate(readHeader);
    const now = JSON.stringify(read);
    if (now === last) return read;
    last = now;
    await wait(150);
  }
  return JSON.parse(last);
}

const failures = [];
const listed = [];
let steps = 0;

/** What a game's header must be at a size. */
function judge(size, grade, { title, cut, over, library, again }) {
  const portrait = PORTRAIT.has(size.width);
  const where = `${size.width}×${size.height} ${grade} "${title}"`;
  steps += 1;
  if (cut) (portrait ? failures : listed).push(`${where}: cut short by ${over}px`);
  for (const [word, b] of [['Library', library], ['Again', again]]) {
    if (!b) { failures.push(`${where}: no ${word} button`); continue; }
    if (b.name !== word) failures.push(`${where}: ${word} lost its name ("${b.name}")`);
    if (portrait && (b.shown || !b.square)) failures.push(`${where}: ${word} shows its words (${b.width}px wide)`);
    if (!portrait && !b.shown) failures.push(`${where}: ${word} lost its words`);
  }
}

/** A grade's games, each opened once and read at every one of these sizes, in a browser of its own. */
async function checkGrade(grade, sizes) {
  const browser = await launch();
  const page = await open(browser, sizes[0], grade);
  const shelf = await shelfAt(page, grade);
  for (let i = 0; i < shelf.length; i++) {
    if (!shelf[i].wanted) continue;
    await page.setViewport(viewportFor(sizes[0]));
    const { count, opened } = await visit(page, i);
    if (count !== shelf.length || !opened) { failures.push(`${grade}: the shelf shows ${count} games, not ${shelf.length}`); break; }
    for (const size of sizes) {
      await page.setViewport(viewportFor(size));
      await wait(250);
      judge(size, grade, await settledHeader(page));
      if (shotsDir) await (await page.$('header')).screenshot({ path: `${shotsDir}/${size.width}x${size.height}-${grade}-${i + 1}.png` });
    }
  }
  await browser.close();
}
const sizes = sizesFrom(args);
const groups = [sizes.filter(s => !s.phone), ...sizes.filter(s => s.phone).map(s => [s])].filter(g => g.length);
for (const group of groups) await Promise.all(GRADES.map(g => checkGrade(g, group)));
// looking at nothing is a pass only when the games asked for are all 3rd & 4th's
if (!steps && !failures.length && !onlyGames) failures.push('no game header was read');
for (const l of listed) console.log(`ℹ️  ${l} (a landscape iPad: listed, not failed)`);
for (const f of failures) console.log(`❌ ${f}`);
console.log(failures.length
  ? `❌ header-title-check: ${failures.length} problems in ${steps} game headers`
  : `✅ header-title-check: ${steps} game headers; every name fits at 744 and 820, Library and Again icons there, with their words at 1024 and 1180`);
process.exit(failures.length ? 1 : 0);
