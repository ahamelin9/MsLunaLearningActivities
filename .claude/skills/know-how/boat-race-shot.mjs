#!/usr/bin/env node
// Boat Race's review shots (GAME-10a to GAME-10d), at 3rd & 4th from a fresh
// save. Needs Vite on the port.
//
//   node .claude/skills/know-how/boat-race-shot.mjs <port> <outDir> <light|dark> <WxH> [name=game10] [only=box|whirl]
//
// only=box takes the mystery box's shots alone, only=whirl the whirlpool's
// (whirl-popped: its red pop-up, GAME-14);
// motion=reduce takes them as an iPad set to Reduce Motion. Each box shot
// prints the prize's animation and the box's (none under Reduce Motion).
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
//   box-<prize>.png    a mystery box opened on the card's map, its prize
//                  picked (boost, double, shield, mega; GAME-10e)
//   box-luna.png   one opened on the river, on Luna's turn
//   whirl-before.png   alone on a river of whirlpools: Luna's turn, a
//                  whirlpool on the space ahead of her (GAME-10e)
//   whirl-gone.png     it pulled her back, and it's gone: a plain stop
//   whirl-past.png     her next turn: she sails onto where it was

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { setTheme } from './set-theme.mjs';

// the label as name=…, as the usage says, or as the fifth word
const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820', fifth] = process.argv.slice(2).filter(a => !/^only=/.test(a));
const label = process.argv.find(a => a.startsWith('name='))?.slice(5) ?? (fifth && !fifth.includes('=') ? fifth : 'game10');
const [W, H] = size.split('x').map(Number);
const dir = join(outDir, `${label}-${theme}`, size);
mkdirSync(dir, { recursive: true });
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));

/** "Start the race!", then past how to play (GAME-18a), straight to the race. */
const startRace = async () => {
  await page.click(at('race-go'));
  await page.waitForSelector(`${at('howto-skip')}, ${at('shell-play')}`);
  if (await page.$(at('howto-skip'))) await page.click(at('howto-skip'));
};
const shot = n => page.screenshot({ path: join(dir, `${n}.png`) });

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1, hasTouch: true });
const reduce = process.argv.includes('motion=reduce');
await setTheme(page, theme, [...(reduce ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [])]);
// a line with no clip yet falls back to the device's voice: end it at once
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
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
  await startRace();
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

const only = process.argv.find(a => a.startsWith('only='))?.slice(5);
if (!only) {
// the start screen and the first turn, 3 players
await open();
await choose(3, 'level1', ['about', 'title', 'details', 'offTopic']);
await wait(500);
await shot('start');
await startRace();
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

// a miss, then right: "You got it!" in the tag's place (GAME-14)
await card('title');
for (const b of await page.$$(`${at('race-choice')}:not([data-choice="right"])`)) { await b.click(); break; }
await wait(1400);
await right();
await page.waitForSelector(at('race-move'));
await wait(700);
await shot('late');
}

// a mystery box opening (GAME-10e): Medium races alone on a river of boxes
// (Math.random held at 0.6 as it's laid, as boat-race-check's), each box the
// child's boat stops on rolling the next prize wanted, and one of Luna's on
// the river
const PRIZE_ROLL = { push: 0.1, boost: 0.4, mega: 0.55, double: 0.7, shield: 0.95 };
const want = ['boost', 'double', 'shield', 'mega'];
let lunaShot = false;
/** Math.random gives this roll until the next tap is handled, or for a while. */
const rollAs = (prize, ms) =>
  page.evaluate(
    (roll, ms) => {
      const real = Math.random;
      Math.random = () => roll;
      if (ms) setTimeout(() => { Math.random = real; }, ms);
      else document.addEventListener('click', () => setTimeout(() => { Math.random = real; }, 0), { once: true, capture: true });
    },
    PRIZE_ROLL[prize],
    ms
  );
const where = name =>
  page.evaluate(name => {
    const space = document.querySelector('[data-shot="race-mini"]') ? 'race-mini-space' : 'race-space';
    return {
      kinds: [...document.querySelectorAll(`[data-shot="${space}"]`)].map(l => l.dataset.kind),
      at: Number(document.querySelector(`[data-shot="race-boat"][data-name="${name}"]`)?.dataset.at ?? -1)
    };
  }, name);
const phase = () =>
  page.evaluate(() => {
    const q = n => document.querySelector(`[data-shot="${n}"]`);
    return q('shell-reward') || q('race-winner') ? 'end' : q('race-move') ? 'right' : q('race-luna') ? 'luna' : q('race-ready-go') ? 'ready' : q('race-moving') ? 'moving' : q('race-card') ? 'ask' : 'other';
  });
if (!only || only === 'box') {
  for (let n = 0; n < 4 && (want.length || !lunaShot); n++) {
    await open();
    await choose(1, 'level1', ['about', 'title', 'details', 'offTopic']);
    await page.click(`${at('race-length-pick')}[aria-label^="Medium"]`);
    await wait(200);
    await page.evaluate(() => { const real = Math.random; Math.random = () => 0.6; setTimeout(() => { Math.random = real; }, 800); });
    await startRace();
    let last = 'other';
    for (let t = 0; t < 400 && (want.length || !lunaShot); t++) {
      const now = await phase();
      if (now === 'end') break;
      if (now === 'ready') await page.click(at('race-ready-go')).catch(() => {});
      if (now === 'ask' && last !== 'ask') {
        await wait(300);
        await right();
        await page.waitForSelector(at('race-move'));
        const spaces = Number((await page.$eval(at('race-move'), e => e.textContent)).match(/\d+/)[0]);
        const { kinds, at: from } = await where('Player 1');
        const prize = kinds[Math.min(kinds.length - 1, from + spaces)] === 'box' ? want.shift() : undefined;
        if (prize) await rollAs(prize);
        await page.click(at('race-move'));
        if (prize) {
          await page.waitForSelector(at('race-prize'), { timeout: 15000 });
          console.log(`${prize}: the pop is "${await page.$eval(at('race-prize'), e => getComputedStyle(e).animationName)}", the box's wobble "${await page.$eval('[data-state~="opened"] > *', e => getComputedStyle(e).animationName)}"`);
          await wait(700);
          await shot(`box-${prize}`);
        }
      }
      if (now === 'luna' && last !== 'luna') {
        const { kinds, at: from } = await where('Luna');
        if (!lunaShot && kinds[Math.min(kinds.length - 1, from + 1)] === 'box') {
          await rollAs('boost', 4000);
          await page.waitForSelector(at('race-prize'), { timeout: 15000 });
          await wait(700);
          await shot('box-luna');
          lunaShot = true;
        }
      }
      last = now;
      await wait(150);
    }
  }
  if (want.length || !lunaShot) console.log(`no box shot for ${[...want, ...(lunaShot ? [] : ['luna'])].join(', ')}`);
}

// a whirlpool that's gone once it pulls a boat back (GAME-10e, Alex's
// soft lock): a Short race alone on a river of whirlpools (Math.random held
// at 0.9 as it's laid: spaces 5 to 8), shot on Luna's turn before, after and
// the turn after
if (!only || only === 'whirl') {
  await open();
  await choose(1, 'level1', ['about', 'title', 'details', 'offTopic']);
  await page.click(`${at('race-length-pick')}[aria-label^="Short"]`);
  await wait(200);
  await page.evaluate(() => { const real = Math.random; Math.random = () => 0.9; setTimeout(() => { Math.random = real; }, 800); });
  await startRace();
  let last = 'other';
  let caughtAt = -1;
  let taken = 0;
  for (let t = 0; t < 400 && taken < 3; t++) {
    const now = await phase();
    if (now === 'end') break;
    if (now === 'ready') await page.click(at('race-ready-go')).catch(() => {});
    if (now === 'ask' && last !== 'ask') {
      await wait(300);
      await right();
      await page.waitForSelector(at('race-move'));
      await page.click(at('race-move'));
    }
    if (now === 'luna' && last !== 'luna') {
      const { kinds, at: from } = await where('Luna');
      if (caughtAt < 0 && kinds[from + 1] === 'whirl') {
        await shot('whirl-before');
        taken = 1;
        // what the whirlpool did, popped up in the try-again red as it happens (GAME-14)
        for (let w = 0; w < 80; w++) {
          if (await page.$eval(at('race-popped'), e => e.dataset.state === 'in').catch(() => false)) {
            await wait(400);
            await shot('whirl-popped');
            break;
          }
          await wait(50);
        }
        // her move: onto the whirlpool, back, and the whirlpool gone
        for (let w = 0; w < 80; w++) {
          const h = await where('Luna');
          if (h.at === from && h.kinds[from + 1] === 'plain') break;
          await wait(100);
        }
        await wait(300);
        await shot('whirl-gone');
        taken = 2;
        caughtAt = from;
      } else if (caughtAt >= 0) {
        for (let w = 0; w < 80; w++) {
          if ((await where('Luna')).at === caughtAt + 1) break;
          await wait(100);
        }
        await wait(300);
        await shot('whirl-past');
        taken = 3;
      }
    }
    last = now;
    await wait(150);
  }
  if (taken < 3) console.log(`whirlpool shots: ${taken} of 3`);
}

await browser.close();
console.log('shots in', dir);
