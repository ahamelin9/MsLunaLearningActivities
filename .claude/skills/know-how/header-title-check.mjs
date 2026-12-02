#!/usr/bin/env node
// Header title check (DES-35): every game's name fits its header on the
// portrait iPads, with Library and Again as icons there.
//
//   node .claude/skills/know-how/header-title-check.mjs [port=5199] [grade=0|1|2]
//        [sizes=ipad|…] [shots=<dir>]
//
// grade= and sizes= check fewer (every grade and the four iPads by default);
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
// About 7 minutes for all 96 games, one page at a time: four pages at once,
// beside two layout audits, timed out.

import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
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

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']
});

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
async function open(size, grade) {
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

/** One game, from a fresh load of home into its first round: how many games, and its header. */
async function visit(page, index, shot) {
  await page.goto(url, { waitUntil: 'networkidle0' });
  await wait(600);
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(800);
  const tiles = await page.$$(at('game-tile'));
  if (index >= tiles.length) return { count: tiles.length, read: null };
  await tiles[index].evaluate(e => e.scrollIntoView({ block: 'center' }));
  await tiles[index].click();
  await page.waitForSelector(at('shell-intro'));
  await wait(600);
  await page.click(at('play'));
  await page.waitForSelector(at('shell-play'));
  await wait(1200);
  const read = await page.evaluate(readHeader);
  if (shot) await (await page.$('header')).screenshot({ path: shot });
  return { count: tiles.length, read };
}

const failures = [];
const listed = [];
let steps = 0;

for (const size of sizesFrom(args)) {
  const portrait = PORTRAIT.has(size.width);
  for (const grade of GRADES) {
    const page = await open(size, grade);
    let count = 1;
    for (let i = 0; i < count; i++) {
      const r = await visit(page, i, shotsDir && `${shotsDir}/${size.width}x${size.height}-${grade}-${i + 1}.png`);
      count = r.count;
      if (!r.read) continue;
      const { title, cut, over, library, again } = r.read;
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
    await page.close();
  }
}

await browser.close();
for (const l of listed) console.log(`ℹ️  ${l} (a landscape iPad: listed, not failed)`);
for (const f of failures) console.log(`❌ ${f}`);
console.log(failures.length
  ? `❌ header-title-check: ${failures.length} problems in ${steps} game headers`
  : `✅ header-title-check: ${steps} game headers; every name fits at 744 and 820, Library and Again icons there, with their words at 1024 and 1180`);
process.exit(failures.length ? 1 : 0);
