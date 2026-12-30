#!/usr/bin/env node
// The teacher's corner, shot (DES-33, DES-38): ui:shots doesn't open "What
// they learn", behind the grown-up gate.
//
//   node .claude/skills/know-how/cheatsheet-shot.mjs <outDir> [port=5199] [sizes=ipad|phone,…] [grade=kindergarten|grade1|grade2|grade34] [search=comma]
//
// Needs Vite on the port. With a save at Kindergarten (or `grade=`'s grade,
// GAME-11), it opens Settings past the gate (a 2.3s hold on the gear), then
// "What they learn", and saves in light and dark, in <outDir>:
//   sheet-<theme>-<WxH>.png          opened: the list, and its first game's
//                                    panel beside it on a wide screen
//   sheet-game-…                     narrow screens: that game's panel alone
//   sheet-lesson-…                   its first lesson picked
//   sheet-search-…                   `search=`'s words typed (default "comma")
//   sheet-search-panel-…             narrow screens: the first match's panel
// The sizes come from scripts/ui/sizes.mjs: iPad landscape and portrait
// unless sizes= names a set.

import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { sizesFrom, viewportFor } from '../../../scripts/ui/sizes.mjs';
import { setTheme } from './set-theme.mjs';

const outDir = process.argv[2];
if (!outDir) throw new Error('usage: cheatsheet-shot.mjs <outDir> [port] [sizes=ipad|phone,…]');
const port = process.argv.slice(3).find(a => /^\d{4,}$/.test(a)) ?? '5199';
const named = process.argv.some(a => a.startsWith('sizes='));
const grade = process.argv.find(a => a.startsWith('grade='))?.slice('grade='.length) ?? 'kindergarten';
const search = process.argv.find(a => a.startsWith('search='))?.slice('search='.length) ?? 'comma';
const SIZES = named ? sizesFrom(process.argv) : sizesFrom([]).filter(s => [1180, 820].includes(s.width));
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
for (const theme of ['light', 'dark']) {
  for (const size of SIZES) {
    const page = await browser.newPage();
    await page.setViewport(viewportFor(size));
    await setTheme(page, theme);
    await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
    await page.evaluate(g => {
      localStorage.clear();
      localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ selectedGrade: g }));
    }, grade);
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector(at('open-settings'));
    await wait(1200);
    // past the grown-up gate (SET-1)
    const gear = await (await page.$(at('open-settings'))).boundingBox();
    await page.mouse.move(gear.x + gear.width / 2, gear.y + gear.height / 2);
    await page.mouse.down();
    await wait(2300);
    await page.mouse.up();
    await page.waitForSelector(at('settings'));
    await page.click(at('open-teaches'));
    await page.waitForSelector(at('teaches'));
    await wait(600);
    const name = state => `${outDir}/sheet${state ? `-${state}` : ''}-${theme}-${size.width}x${size.height}.png`;
    const shoot = async state => {
      await wait(300);
      await page.screenshot({ path: name(state) });
      console.log(`saved ${name(state)}`);
    };
    const narrow = !(await page.$eval(at('sheet-panel'), el => el.offsetParent !== null));
    // opened: the grade's list, and beside it the panel of its first game
    // (on a narrow screen, the list alone)
    await shoot('');
    // the first game's panel (on a narrow screen, it stands alone)
    if (narrow) {
      await page.click(`${at('sheet-row')}[data-game]`);
      await shoot('game');
      await page.click(at('sheet-to-list'));
      await wait(200);
    }
    // a lesson picked
    const lesson = await page.$(`${at('sheet-row')}[data-lesson]`);
    if (lesson) {
      await lesson.click();
      await shoot('lesson');
      if (narrow) {
        await page.click(at('sheet-to-list'));
        await wait(200);
      }
    }
    // a search through every grade, its words marked
    await page.click(`${at('sheet-search')}`);
    await page.keyboard.type(search, { delay: 20 });
    await shoot('search');
    if (narrow) {
      await page.click(at('sheet-row'));
      await shoot('search-panel');
    }
    await page.close();
  }
}
await browser.close();
