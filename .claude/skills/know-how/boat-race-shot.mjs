#!/usr/bin/env node
// Boat Race's review shots (GAME-10a to GAME-10d), at 3rd & 4th from a fresh
// save. Needs Vite on the port.
//
//   node .claude/skills/know-how/boat-race-shot.mjs <port> <outDir> <light|dark> <WxH> [name=game10]
//
// writes <outDir>/<name>-<theme>/<WxH>/:
//   start.png      the start screen, 3 players
//   ready.png      the river: "Player 1, you're up!" and "I'm ready!"
//   about.png      a Main idea question (Level 2)
//   right.png      it answered right: "Move my boat 2!" beside the card's map
//   moving.png     "Move my boat" tapped: the boat gliding on the card's map
//   luna.png       alone: Luna's turn on the river, Luna in her boat
//   details.png    Supporting details, one sentence picked
//   hover.png      Off-topic sentence, the pointer over a sentence
//   offtopic.png   Off-topic sentence, one tap missed and crossed out
//   shown.png      a second miss: no move, the answer shown
//   river.png      the river mid-race, boats spread out
//   done.png       End race: the podium and the passages to look at again

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820', label = 'game10'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const dir = join(outDir, `${label}-${theme}`, size);
mkdirSync(dir, { recursive: true });
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const shot = n => page.screenshot({ path: join(dir, `${n}.png`) });

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, hasTouch: true });
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
// a line with no clip yet falls back to the device's voice: end it at once
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await page.click(at('open-reading'));
await page.waitForSelector(at('grade-card'));
for (const c of await page.$$(at('grade-card'))) if (/3\s*&\s*4/.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }

/** Boat Race's start screen, from the shelf. */
async function open() {
  if (await page.$(at('shell-back'))) await page.click(at('shell-back'));
  await page.waitForSelector(at('game-tile'));
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Boat Race')) { await t.click(); break; }
  await page.waitForSelector(at('race-start'));
  await wait(400);
}
/** The start screen's picks, a beat between taps as a child's. */
const choose = (players, level, asks) =>
  page.evaluate(
    async ({ players, level, asks }) => {
      const beat = () => new Promise(r => setTimeout(r, 80));
      const all = n => [...document.querySelectorAll(`[data-shot="${n}"]`)];
      all('race-player-count')[players - 1].click();
      await beat();
      all('race-level-pick').find(b => b.getAttribute('aria-label').toLowerCase().replace(/\s/g, '').startsWith(level)).click();
      await beat();
      const chip = k => all('race-ask').find(b => b.dataset.ask === k);
      for (const k of asks) if (chip(k).getAttribute('aria-pressed') !== 'true') { chip(k).click(); await beat(); }
      for (const k of ['about', 'title', 'details', 'offTopic']) if (!asks.includes(k) && chip(k).getAttribute('aria-pressed') === 'true') { chip(k).click(); await beat(); }
    },
    { players, level, asks }
  );
/** Alone, at Level 2, with only this kind of question: its first card. */
async function card(kind) {
  await open();
  await choose(1, 'level2', [kind]);
  await page.click(at('race-go'));
  await page.waitForSelector(at('race-card'));
  await wait(900);
}
const right = async () => {
  const kind = await page.$eval(at('race-card'), c => c.dataset.ask);
  if (kind === 'details') {
    for (const b of await page.$$(`${at('race-detail')}[data-detail="own"]`)) { await b.click(); await wait(150); }
    await page.click(at('race-check'));
  } else if (kind === 'offTopic') await page.click(`${at('race-sentence')}[data-odd]`);
  else await page.click(`${at('race-choice')}[data-choice="right"]`);
};

// the start screen and the first turn, 3 players
await open();
await choose(3, 'level1', ['about', 'title', 'details', 'offTopic']);
await wait(500);
await shot('start');
await page.click(at('race-go'));
await page.waitForSelector(at('race-ready-go'));
await wait(900);
await shot('ready');

// the river mid-race: six turns answered right
for (let t = 0; t < 6; t++) {
  await page.waitForSelector(at('race-ready-go'), { timeout: 30000 });
  await page.click(at('race-ready-go'));
  await page.waitForSelector(at('race-card'));
  await wait(300);
  await right();
  await page.waitForSelector(at('race-move'));
  await wait(300);
  await page.click(at('race-move'));
}
await page.waitForSelector(at('race-ready-go'), { timeout: 30000 });
await wait(700);
await shot('river');

// each kind's card
await card('about');
await shot('about');
await right();
await page.waitForSelector(at('race-move'));
await wait(900);
await shot('right');
await page.click(at('race-move'));
await wait(1000);
await shot('moving');
await page.waitForSelector(at('race-luna'), { timeout: 30000 });
await wait(1000);
await shot('luna');

await card('details');
await page.click(`${at('race-detail')}[data-detail="own"]`);
await wait(500);
await shot('details');

await card('offTopic');
await page.hover(`${at('race-sentence')}:nth-of-type(2)`);
await wait(400);
await shot('hover');
await page.click(`${at('race-sentence')}:not([data-odd])`);
await wait(1400);
await shot('offtopic');
for (const b of await page.$$(`${at('race-sentence')}:not([data-odd]):not(:disabled)`)) { await b.click(); break; }
await page.waitForSelector(at('race-next'));
await wait(1200);
await shot('shown');

// End race, with that question missed: the podium and the list
await page.click(at('race-next'));
await page.waitForSelector(at('race-end'), { timeout: 30000 });
await page.click(at('race-end'));
await page.waitForSelector(at('race-podium'), { timeout: 30000 });
await wait(2500);
await shot('done');

await browser.close();
console.log('shots in', dir);
