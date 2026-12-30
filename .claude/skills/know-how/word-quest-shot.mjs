#!/usr/bin/env node
// Word Quest's review shots (GAME-12a to 12d), at 3rd & 4th from a fresh save.
// Needs Vite on the port.
//
//   node .claude/skills/know-how/word-quest-shot.mjs <port> <outDir> <light|dark> <WxH> [name=game12a]
//
// writes <outDir>/<name>-<theme>/<WxH>/:
//   start.png      the start screen, a fresh save: world 1 picked, the rest locked
//   worlds.png     worlds 1 to 3 open, world 3 picked, best stars on the cards
//   which.png      "What part of speech is …?" in world 3, before an answer
//   right.png      it answered right: the explorer a stop on, "Yes!", Next
//   wrong.png      a first miss: the kind greyed out, Luna says what to look at
//   shown.png      a second miss: the answer shown, the explorer stays
//   tap.png        "Tap the … in this sentence."
//   landmark.png   the 8th stop: "Reach the landmark!"
//   done.png       the landmark reached: its line, the kinds' boxes, "New world unlocked!"
//   close.png      End trip after two questions: "So close!"
//   explorers.png  My Explorers (GAME-12d): the shelf, a squishy picked as the explorer
//   start-over.png its Start over, asking first
//   walker.png     the start screen with that squishy on the trail
//   world-4.png … world-8.png  each later world picked, all 8 open (GAME-12b, 12c)
//   many.png       "What part of speech?" in world 8: all eight kinds to pick from

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { setTheme } from './set-theme.mjs';

// the label as name=…, as the usage says, or as the fifth word
const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820', fifth] = process.argv.slice(2).filter(a => !/^only=/.test(a));
const label = process.argv.find(a => a.startsWith('name='))?.slice(5) ?? (fifth && !fifth.includes('=') ? fifth : 'game12a');
const [W, H] = size.split('x').map(Number);
const dir = join(outDir, `${label}-${theme}`, size);
mkdirSync(dir, { recursive: true });
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const shot = n => page.screenshot({ path: join(dir, `${n}.png`) });

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, hasTouch: true });
await setTheme(page, theme);
// a line with no clip yet falls back to the device's voice: end it at once
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });

/** Into the Reading app at 3rd & 4th, from the home screen. */
async function reading() {
  await page.click(at('open-reading'));
  await page.waitForSelector(`${at('grade-card')}, ${at('game-tile')}`);
  for (const c of await page.$$(at('grade-card'))) if (/3\s*&\s*4/.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
}
await reading();

/** Word Quest's start screen, from the shelf. */
async function open() {
  if (await page.$(at('shell-back'))) await page.click(at('shell-back'));
  await page.waitForSelector(at('game-tile'));
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Word Quest')) { await t.click(); break; }
  await page.waitForSelector(at('quest-start'));
  await wait(700);
}

/** Answers the question on the stage, right or wrong (a wrong piece not greyed out). Returns its mode. */
const answer = right =>
  page.evaluate(async right => {
    const { SENTENCES } = await import('/src/data/grade34/kindsOfWords.ts');
    const q = s => document.querySelector(`[data-shot="${s}"]`);
    const bare = t => t.replace(/\s/g, '');
    const box = q('quest-sentence');
    const sentence = SENTENCES.find(s => bare(s.text) === bare(box.textContent));
    if (box.dataset.mode === 'tap') {
      const kind = /Tap the (\w+)/.exec(q('quest-question').textContent)[1];
      const i = sentence.words.findIndex(w => w.kind === kind);
      const tiles = [...document.querySelectorAll('[data-shot="quest-word"]')];
      (right ? tiles[i] : tiles.find((t, j) => j !== i && !t.disabled)).click();
      return 'tap';
    }
    const before = document.createRange();
    before.setStart(box, 0);
    before.setEndBefore(q('quest-marked'));
    const kind = sentence.words[before.toString().split(/\s+/).filter(Boolean).length].kind;
    const kinds = [...document.querySelectorAll('[data-shot="quest-kind"]')];
    (right ? kinds.find(b => b.textContent.trim() === kind) : kinds.find(b => b.textContent.trim() !== kind && !b.disabled)).click();
    return 'which';
  }, right);
const mode = () => page.$eval(at('quest-sentence'), b => b.dataset.mode ?? 'which');
const next = async () => {
  await page.waitForSelector(`${at('quest-next')}:not([disabled])`, { timeout: 30000 });
  await page.click(at('quest-next'));
  await wait(900);
};
const start = async () => {
  await page.click(at('quest-go'));
  // 3rd & 4th games show how to play first (GAME-18a, 18c): step past it
  await page.waitForSelector(`${at('howto-skip')}, ${at('quest-question')}`, { timeout: 5000 }).catch(() => {});
  if (await page.$(at('howto-skip'))) await page.click(at('howto-skip'));
  await page.waitForSelector(at('quest-question'));
  await wait(1200);
};

// the start screen, a fresh save
await open();
await shot('start');

// worlds 1 to 3 open, world 3 picked, best stars kept: written into the save,
// then the page reloaded to read it (an import of utils/storage.ts here can
// be a second copy of it, not the app's: know-how)
await page.evaluate(() => {
  const key = 'ms_luna_learning_progress_v1';
  const p = JSON.parse(localStorage.getItem(key));
  p.gameLevels = { ...p.gameLevels, 'word-quest': 3 };
  p.gameSetups = { ...p.gameSetups, 'word-quest': { world: 2, stars: [3, 2, 0, 0, 0, 0, 0, 0] } };
  localStorage.setItem(key, JSON.stringify(p));
});
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await reading();
await open();
await shot('worlds');

// world 3: a "What part of speech?" question, then right
await start();
while ((await mode()) !== 'which') {
  await answer(true);
  await next();
}
await shot('which');
await answer(true);
await wait(1400);
await shot('right');
await next();

// a first miss, then a second: the answer shown
while ((await mode()) !== 'which') {
  await answer(true);
  await next();
}
await answer(false);
await wait(1500);
await shot('wrong');
await answer(false);
await wait(2500);
await shot('shown');
await next();

// "Tap the …"
while ((await mode()) !== 'tap') {
  await answer(true);
  await next();
}
await shot('tap');

// on to the 8th stop
for (;;) {
  await answer(true);
  await page.waitForSelector(`${at('quest-next')}:not([disabled])`, { timeout: 30000 });
  if ((await page.$eval(at('quest-next'), b => b.textContent.trim())) !== 'Next question') break;
  await next();
}
await wait(800);
await shot('landmark');
await page.click(at('quest-next'));
await page.waitForSelector(at('quest-summary'), { timeout: 30000 });
await wait(2500);
await shot('done');

// End trip after two questions: "So close!"
await page.$$eval('[data-shot="shell-reward"] button', bs => bs.find(b => b.textContent.includes('Try again')).click());
await page.waitForSelector(at('quest-question'));
await wait(1200);
for (let i = 0; i < 2; i++) {
  await answer(true);
  await next();
}
await page.click(at('quest-end'));
await page.waitForSelector(at('quest-summary'), { timeout: 30000 });
await wait(2500);
await shot('close');

// My Explorers (GAME-12d): the squishy just won picked, then Start over asking
await page.$$eval('[data-shot="shell-reward"] button', bs => bs.find(b => b.textContent.includes('Pick a world')).click());
await page.waitForSelector(at('quest-start'));
await page.click(at('quest-explorers'));
await page.waitForSelector(at('quest-explorers-panel'));
await page.$$eval('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"] button', bs =>
  bs.find(b => !/Not found yet/.test(b.getAttribute('aria-label'))).click()
);
await wait(1200);
await shot('explorers');
await page.click(at('quest-start-over-ask'));
await page.waitForSelector(at('quest-start-over-yes'));
await wait(400);
await shot('start-over');
await page.click(at('quest-start-over-keep'));
await page.keyboard.press('Escape');
await wait(700);
await shot('walker');

// worlds 4 to 8 (GAME-12b, 12c): each picked, all eight open, then world 8's eight kinds
for (const n of [4, 5, 6, 7, 8]) {
  await page.evaluate(n => {
    const key = 'ms_luna_learning_progress_v1';
    const p = JSON.parse(localStorage.getItem(key));
    p.gameLevels = { ...p.gameLevels, 'word-quest': 8 };
    p.gameSetups = { ...p.gameSetups, 'word-quest': { ...p.gameSetups['word-quest'], world: n - 1, stars: [3, 3, 2, 3, 2, 1, 0, 0] } };
    localStorage.setItem(key, JSON.stringify(p));
  }, n);
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await reading();
  await open();
  await wait(500);
  await shot(`world-${n}`);
}
await start();
while ((await mode()) !== 'which') {
  await answer(true);
  await next();
}
await shot('many');

await browser.close();
console.log('shots in', dir);
