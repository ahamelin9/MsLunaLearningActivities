#!/usr/bin/env node
// How to play's review shots (GAME-18a to 18d), at 3rd & 4th from a fresh
// save. Needs Vite on the port. Sentence Bakery's: bakery-shot.mjs only=howto.
//
//   node .claude/skills/know-how/howto-shot.mjs <port> <outDir> <light|dark> <WxH> [name=game18] [phone] [games=race,quest,train] [opening]
//
// "opening" shoots only the page before the steps.
// "phone" shoots the size as a phone (touch, a mobile browser, scaled as on a
// real one: scripts/ui/sizes.mjs). Writes <outDir>/<name>-<theme>/<WxH>/,
// for each game that has steps:
//   <game>-0-opening.png  "Let's learn how to play first!" (GAME-20)
//   <game>-<n>-start.png  step n as it opens (its animation's first frame)
//   <game>-<n>-end.png    step n on its last frame, where its point shows
//   <game>-<n>-open.png   a step where a mystery box opens: its first prize
// A game without steps is skipped, with a line saying so.

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { setTheme } from './set-theme.mjs';

const words = process.argv.slice(2).filter(a => !a.includes('=') && a !== 'phone' && a !== 'opening');
const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820'] = words;
const label = process.argv.find(a => a.startsWith('name='))?.slice(5) ?? 'game18';
const only = process.argv.find(a => a.startsWith('games='))?.slice(6).split(',');
const phone = process.argv.includes('phone');
const [W, H] = size.split('x').map(Number);
const dir = join(outDir, `${label}-${theme}`, size);
mkdirSync(dir, { recursive: true });
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: phone ? 2 : 1, hasTouch: true, isMobile: phone });
await setTheme(page, theme);
const shot = n => page.screenshot({ path: join(dir, `${n}.png`) });

const GAMES = [
  { id: 'race', title: 'Boat Race', go: 'race-go' },
  { id: 'quest', title: 'Word Quest', go: 'quest-go' },
  { id: 'train', title: 'Comma Train', go: 'train-go' }
].filter(g => !only || only.includes(g.id));

/** The step's animation frame now, and how many it has (its last shows its point). */
const frame = () => page.evaluate(() => Number(document.querySelector('[data-shot="howto-stage"] [data-frame]')?.dataset.frame ?? -1));

for (const game of GAMES) {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  for (const c of await page.$$(at('grade-card'))) if (/3\s*&\s*4|3rd/.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
  await page.waitForSelector(at('game-tile'));
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes(game.title)) { await t.click(); break; }
  await page.waitForSelector(at('own-start'));
  await wait(600);
  await page.click(at(game.go));
  await page.waitForSelector(`${at('howto-opening')}, ${at('shell-play')}`);
  if (!(await page.$(at('howto-opening')))) {
    console.log(`${game.title}: no steps yet, skipped`);
    continue;
  }
  await wait(700);
  await shot(`${game.id}-0-opening`);
  if (process.argv.includes('opening')) continue;
  await page.click(at('howto-begin'));
  await page.waitForSelector(at('howto'));
  const steps = (await page.$$(at('howto-section'))).length;
  for (let i = 0; i < steps; i++) {
    if (i > 0) await page.click(at('howto-next'));
    // its first frame, then its last (frames go round: wait for the one before 0)
    await page.waitForFunction(() => document.querySelector('[data-shot="howto-stage"] [data-frame="0"]'), { timeout: 8000 }).catch(() => {});
    await wait(250);
    await shot(`${game.id}-${i + 1}-start`);
    let last = await frame();
    // a loop can run 20s or more (Boat Race's box: each prize in turn); the
    // first frame a box shows its prize is shot too, as <game>-<n>-open
    let opened = false;
    for (let t = 0; t < 300; t++) {
      await wait(100);
      if (!opened && (await page.$(`${at('howto-stage')} [data-prize]`))) {
        opened = true;
        await wait(300);
        await shot(`${game.id}-${i + 1}-open`);
      }
      const now = await frame();
      if (now < last) break;
      last = now;
    }
    // went round to 0: wait out one less than the loop, to land on the last
    await page.waitForFunction(
      n => Number(document.querySelector('[data-shot="howto-stage"] [data-frame]')?.dataset.frame) === n,
      { timeout: 30000 },
      last
    ).catch(() => {});
    await wait(500);
    await shot(`${game.id}-${i + 1}-end`);
  }
  console.log(`${game.title}: ${steps} steps`);
}

// closing can hang for minutes with other Chromes about: five seconds, then end it
await Promise.race([browser.close(), wait(5000)]);
browser.process()?.kill('SIGKILL');
console.log(`shots in ${dir}`);
process.exit(0);
