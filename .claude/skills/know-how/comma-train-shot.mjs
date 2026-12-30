#!/usr/bin/env node
// Comma Train's review shots (GAME-13a to 13c), at 3rd & 4th from a fresh
// save. Needs Vite on the port.
//
//   node .claude/skills/know-how/comma-train-shot.mjs <port> <outDir> <light|dark> <WxH> [name=game13a]
//
// writes <outDir>/<name>-<theme>/<WxH>/:
//   start.png       the start screen, a fresh save: level 1, the comma needed, the class train's first car
//   l1.png          level 1: three sentences to pick from
//   l1-wrong.png    a wrong pick: greyed out, what's wrong under it
//   l1-won.png      as it's right: the pop-up at the top, "+1 ticket!" (GAME-13f)
//   l1-right.png    then right: what happened and the why, the train rolled in, Next sentence
//   l2.png          level 2: two commas tapped in, before Check
//   l2-wrong.png    a wrong Check: the things coloured, the wrong comma marked
//   l2-shown.png    a third wrong Check: the right commas put in, the why, the train
//   l3.png          level 3: a list of longer things
//   l3-two.png      level 3: a sentence of two things, solved with no comma
//   l4.png          level 4: a broken train to fix
//   won-car.png     from 9 tickets, a first-try right: "+2 tickets! A new car for your class train!"
//   done.png        a round's end: the title, the boxes, the tickets bar, the sentences to look at again
//   new-car.png     the round that filled the tickets bar: "A new car joined your train!"
//   class-train.png the class train, full size, with the cars won named
//   reset-ask.png   its Start a new train, asking first
//   either.png      the start screen with "Either way is fine" picked, level 4 picked

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { setTheme } from './set-theme.mjs';

const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820', label = 'game13a'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const dir = join(outDir, `${label}-${theme}`, size);
mkdirSync(dir, { recursive: true });
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const shot = n => page.screenshot({ path: join(dir, `${n}.png`) });
const KEY = 'ms_luna_learning_progress_v1';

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

/** Comma Train's start screen, from the shelf. */
async function open() {
  if (await page.$(at('shell-back'))) await page.click(at('shell-back'));
  await page.waitForSelector(at('game-tile'));
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Comma Train')) { await t.click(); break; }
  await page.waitForSelector(at('train-start'));
  await wait(700);
}

/** Writes Comma Train's save, then reloads into its start screen. */
async function withSave(setup) {
  await page.evaluate(
    (key, setup) => {
      const p = JSON.parse(localStorage.getItem(key));
      p.gameSetups = { ...p.gameSetups, 'comma-train': setup };
      localStorage.setItem(key, JSON.stringify(p));
    },
    KEY,
    setup
  );
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await reading();
  await open();
}

const start = async () => {
  await page.click(at('train-go'));
  // 3rd & 4th games show how to play first (GAME-18a, 18d): step past it
  await page.waitForSelector(`${at('howto-skip')}, ${at('train-question')}`, { timeout: 5000 }).catch(() => {});
  if (await page.$(at('howto-skip'))) {
    await page.click(at('howto-skip'));
  }
  await page.waitForSelector(at('train-question'));
  await wait(1200);
};

/**
 * Answers the sentence on the stage: picks an option, or taps the gaps to
 * the right commas (or a wrong set) and presses Check. Returns the sentence's
 * kind of list: 'two' for two things.
 */
/** Taps only once the game takes taps again: Luna has finished answering. */
const ready = () => page.waitForSelector(`${at('train-play')}:not([data-busy])`, { timeout: 30000 });
const answer = async right => {
  await ready();
  return answerNow(right);
};
const answerNow = right =>
  page.evaluate(async right => {
    const { LISTS } = await import('/src/data/grade34/commas.ts');
    const R = await import('/src/apps/reading/games/CommaTrain/commaRules.ts');
    const all = Object.values(LISTS).flat().map(s => R.parseList(s.marked));
    const q = s => [...document.querySelectorAll(`[data-shot="${s}"]`)];
    const options = q('train-option');
    if (options.length) {
      const list = all.find(l => options.some(o => o.getAttribute('aria-label') === l.said));
      (right ? options.find(o => o.getAttribute('aria-label') === list.said) : options.find(o => o.getAttribute('aria-label') !== list.said && !o.disabled)).click();
      return list.items.length === 2 ? 'two' : 'list';
    }
    const words = q('train-word').map(w => w.textContent).join(' ');
    const list = all.find(l => l.words.join(' ') === words);
    const target = right ? R.rightCommas(list) : R.wrongWays(list, 'needed')[0].commas;
    q('train-gap').forEach((gap, i) => {
      if ((gap.getAttribute('aria-pressed') === 'true') !== target.includes(i)) gap.click();
    });
    await new Promise(r => setTimeout(r, 200));
    const check = document.querySelector('[data-shot="train-check"]');
    if (!check) throw new Error(`no Check: ${words} | ${document.querySelector('[data-shot="train-counts"]')?.textContent} | after: ${!!document.querySelector('[data-shot="train-after"]')}`);
    check.click();
    return list.items.length === 2 ? 'two' : 'list';
  }, right);

const settle = () =>
  page
    .waitForFunction(() => !document.querySelector('[data-shot="train-play"]')?.dataset.busy || document.querySelector('[data-shot="train-next"]:not([disabled])'), { timeout: 30000 })
    .then(() => wait(900));
const next = async () => {
  await page.waitForSelector(`${at('train-next')}:not([disabled])`, { timeout: 30000 });
  // the train's roll-in is done
  await wait(1500);
  await page.click(at('train-next'));
  await wait(900);
};
/** The rest of the round, every sentence right, to the end screen. */
const finishRound = async () => {
  for (;;) {
    if (await page.$(at('train-summary'))) break;
    if (await page.$(at('train-next'))) {
      const last = (await page.$eval(at('train-next'), b => b.textContent)).includes('results');
      await next();
      if (last) break;
      continue;
    }
    await answer(true);
    await wait(500);
  }
  await page.waitForSelector(at('train-summary'), { timeout: 30000 });
  await wait(2500);
};

// the start screen, a fresh save
await reading();
await open();
await shot('start');

// level 1: pick, a miss, then right
await start();
await shot('l1');
await answer(false);
await wait(300);
await settle();
await shot('l1-wrong');
await answer(true);
await wait(700);
await shot('l1-won');
await page.waitForSelector(`${at('train-next')}:not([disabled])`, { timeout: 30000 });
await wait(1600);
await shot('l1-right');

// level 2: two commas tapped in; a wrong check; the third shows the answer
await withSave({ level: 2, lastComma: 'needed', tickets: 4, cars: ['teddy', 'books'] });
await start();
await page.evaluate(() => {
  const gaps = [...document.querySelectorAll('[data-shot="train-gap"]')];
  gaps[1].click();
  gaps[3].click();
});
await wait(500);
await shot('l2');
await answer(false);
await wait(300);
await settle();
await shot('l2-wrong');
await answer(false);
await settle();
await answer(false);
await page.waitForSelector(`${at('train-next')}:not([disabled])`, { timeout: 30000 });
await wait(1600);
await shot('l2-shown');

// level 3: longer things, and a sentence of two things
await withSave({ level: 3, lastComma: 'needed', tickets: 4, cars: ['teddy', 'books'] });
await start();
let kind = await page.evaluate(async () => {
  const { TWO_THINGS } = await import('/src/data/grade34/commas.ts');
  const words = [...document.querySelectorAll('[data-shot="train-word"]')].map(w => w.textContent).join(' ');
  return TWO_THINGS.some(s => s.marked.replace(/[[\],]/g, '') === words) ? 'two' : 'list';
});
if (kind === 'two') {
  await answer(true);
  await next();
}
await shot('l3');
for (let i = 0; i < 8; i += 1) {
  kind = await answer(true);
  await page.waitForSelector(`${at('train-next')}:not([disabled])`, { timeout: 30000 });
  if (kind === 'two') break;
  await next();
}
await wait(1600);
await shot('l3-two');

// level 4: a broken train
await withSave({ level: 4, lastComma: 'needed', tickets: 4, cars: ['teddy', 'books'] });
await start();
await shot('l4');

// what a right answer won pops up at the top (GAME-13f): from 9 tickets, a new car too
await withSave({ level: 3, lastComma: 'needed', tickets: 9, cars: ['teddy', 'books'] });
await start();
await answer(true);
await wait(700);
await shot('won-car');

// a round to its end, with a miss to look at again: level 1 from 9 tickets wins a car
await withSave({ level: 1, lastComma: 'needed', tickets: 9, cars: ['teddy', 'books'] });
await start();
await answer(false);
await settle();
await answer(false);
await settle();
await page.waitForSelector(`${at('train-next')}:not([disabled])`, { timeout: 30000 }).catch(() => {});
await finishRound();
// each new car's pop-up, the first shot, then "All aboard!" for each
for (let n = 0; await page.$(at('new-car')); n += 1) {
  await wait(600);
  if (n === 0) await shot('new-car');
  await page.click(at('new-car-ok'));
  await wait(400);
}
await shot('done');

// the class train full size, and Start a new train asking first
await page.click(at('class-train'));
await page.waitForSelector(at('class-train-panel'));
await wait(500);
await shot('class-train');
await page.click(at('class-train-reset'));
await wait(300);
await shot('reset-ask');
await page.click(at('class-train-reset-keep'));

// the start screen with "Either way is fine" and level 4 picked
await withSave({ level: 4, lastComma: 'either', tickets: 6, cars: ['teddy', 'books', 'garden'] });
await shot('either');

await browser.close();
console.log(`shots in ${dir}`);
