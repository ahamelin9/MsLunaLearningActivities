#!/usr/bin/env node
// Review shots of the explorer's colours (GAME-12f): Word Quest's My Explorers
// beside Luna's Squishy Shelf, from a save with several colours found.
// Needs Vite on the port.
//
//   node .claude/skills/know-how/explorer-colours-shot.mjs <port> <outDir> <light|dark> <WxH> [name=game12f]
//
// writes <outDir>/<name>-<theme>/<WxH>/:
//   explorers.png  My Explorers open, the Squish Ball (all 3 colours found) the explorer
//   picked.png     after a tap on the ball's usual colour (once the dots are pickable; else as explorers.png)
//   walker.png     the start screen after it: the trail and the button wearing that colour
//   shelf.png      Luna's Squishy Shelf with the same save, for the look beside it

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820', label = 'game12f'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const dir = join(outDir, `${label}-${theme}`, size);
mkdirSync(dir, { recursive: true });
const url = `http://localhost:${port}/`;
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const shot = n => page.screenshot({ path: join(dir, `${n}.png`) });

// the shelf-colours-check's save: ball all 3, cat 2, frog and bear 1, penguin 2
const STICKERS = ['ball:oat', 'ball:blush', 'ball:honey', 'cat:caramel', 'cat:butter', 'frog:oat', 'bear:toffee', 'penguin:cocoa', 'penguin:sky'];

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, hasTouch: true });
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30); });
await page.goto(url, { waitUntil: 'networkidle0' });
await page.evaluate(async stickers => {
  const { DEFAULT_PROGRESS } = await import('/src/utils/storage.ts');
  localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ ...DEFAULT_PROGRESS, selectedGrade: 'grade34', stickers }));
}, STICKERS);
await page.reload({ waitUntil: 'networkidle0' });

const library = async () => {
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector(at('open-reading'));
  await page.click(at('open-reading'));
  await page.waitForSelector(at('game-tile'));
  await wait(800);
};

// Word Quest's start screen, then My Explorers
await library();
for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Word Quest')) { await t.click(); break; }
await page.waitForSelector(at('quest-explorer'));
await wait(800);
await page.click(at('quest-explorers'));
await page.waitForSelector(at('quest-explorers-panel'));
// the ball picked as the explorer (a tap on the squishy, as before GAME-12f)
await page.evaluate(() => [...document.querySelectorAll('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"] button')].find(b => b.getAttribute('aria-label').startsWith('Squish Ball')).click());
await wait(1200);
await shot('explorers');
// its usual colour, by its dot, where there are dots
const dot = await page.$('[data-shot="quest-explorers-panel"] [data-shot="squishy-dot"][aria-label="Show Squish Ball in its usual color"]');
if (dot) await dot.click();
await wait(900);
await shot('picked');
await page.keyboard.press('Escape');
await wait(900);
await shot('walker');

// the shelf, with the save as it is now
await library();
await page.click(at('open-shelf'));
await page.waitForSelector(at('shelf'));
await wait(1200);
await shot('shelf');

await browser.close();
console.log(`shots in ${dir}`);
