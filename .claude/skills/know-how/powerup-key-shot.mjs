#!/usr/bin/env node
// The power-up key's review shots (GAME-17), at 3rd & 4th from a fresh save.
// Needs Vite on the port.
//
//   node .claude/skills/know-how/powerup-key-shot.mjs <port> <outDir> <light|dark> <WxH> [name=game17] [phone]
//
// "phone" shoots the size as a phone (touch, a mobile browser, scaled as on a
// real one: scripts/ui/sizes.mjs). Writes <outDir>/<name>-<theme>/<WxH>/,
// for each game (race, quest, train):
//   <game>-start.png   its start page, with "See all power-ups!"
//   <game>-key.png     the key, opened from the start page
//   <game>-inside.png  scrolled to the row that holds others (Boat Race's box)
//   <game>-heard.png   its second row tapped: the row Luna is saying
//   <game>-perch.png   playing: the key on Luna's perch
//   <game>-perch-key.png  the key, opened from the perch: the round waits

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { setTheme } from './set-theme.mjs';

const words = process.argv.slice(2).filter(a => !a.includes('=') && a !== 'phone');
const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820'] = words;
const label = process.argv.find(a => a.startsWith('name='))?.slice(5) ?? 'game17';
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
];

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
  await wait(900);
  await shot(`${game.id}-start`);

  await page.click(at('key-open-start'));
  await page.waitForSelector(at('key-table'));
  await wait(700);
  await shot(`${game.id}-key`);
  // a row that holds others (Boat Race's box), scrolled to it
  if (await page.$(at('key-inside'))) {
    await page.$eval('[data-key="box"]', e => e.scrollIntoView({ block: 'start' }));
    await wait(200);
    await shot(`${game.id}-inside`);
  }
  await page.click(`${at('key-table')} li:nth-child(2) ${at('key-row')}`);
  await wait(300);
  await shot(`${game.id}-heard`);
  await page.click(`${at('key-table')} ${at('modal-close')}`);
  await page.waitForSelector(at('key-table'), { hidden: true });
  await wait(300);

  await page.click(at(game.go));
  // past how to play (GAME-18a), if the game has it
  await page.waitForSelector(`${at('howto-skip')}, ${at('shell-play')}`, { timeout: 5000 }).catch(() => {});
  if (await page.$(at('howto-skip'))) await page.click(at('howto-skip'));
  await page.waitForSelector(at('key-open'));
  await wait(1500);
  await shot(`${game.id}-perch`);
  await page.click(at('key-open'));
  await page.waitForSelector(at('key-table'));
  await wait(700);
  await shot(`${game.id}-perch-key`);
}

// closing can hang for minutes with other Chromes about: five seconds, then end it
await Promise.race([browser.close(), wait(5000)]);
browser.process()?.kill('SIGKILL');
console.log(`shots in ${dir}`);
process.exit(0);
