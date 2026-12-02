#!/usr/bin/env node
// The cheat sheet's games, shot (DES-33): ui:shots doesn't open "What they
// learn", behind the grown-up gate.
//
//   node .claude/skills/know-how/cheatsheet-shot.mjs <outDir> [port=5199] [sizes=ipad|phone,…] [grade=kindergarten|grade1|grade2|grade34]
//
// Needs Vite on the port. With a save at Kindergarten (or `grade=`'s grade,
// GAME-11), it opens Settings past the gate (a 2.3s hold on the gear), then
// "What they learn", scrolls its games table to the top of the window (a
// grade with no games yet has none: the sheet stays at its top), and saves
// <outDir>/sheet-<theme>-<WxH>.png in light and dark. The sizes come from
// scripts/ui/sizes.mjs: iPad landscape and portrait unless sizes= names a set.

import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { sizesFrom, viewportFor } from '../../../scripts/ui/sizes.mjs';

const outDir = process.argv[2];
if (!outDir) throw new Error('usage: cheatsheet-shot.mjs <outDir> [port] [sizes=ipad|phone,…]');
const port = process.argv.slice(3).find(a => /^\d{4,}$/.test(a)) ?? '5199';
const named = process.argv.some(a => a.startsWith('sizes='));
const grade = process.argv.find(a => a.startsWith('grade='))?.slice('grade='.length) ?? 'kindergarten';
const SIZES = named ? sizesFrom(process.argv) : sizesFrom([]).filter(s => [1180, 820].includes(s.width));
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
for (const theme of ['light', 'dark']) {
  for (const size of SIZES) {
    const page = await browser.newPage();
    await page.setViewport(viewportFor(size));
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
    await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
    await page.evaluate(g => {
      localStorage.clear();
      localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ selectedGrade: g }));
    }, grade);
    await page.reload({ waitUntil: 'networkidle0' });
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
    if (await page.$(at('sheet-games'))) {
      await page.$eval(at('sheet-games'), el => el.scrollIntoView({ block: 'start' }));
      await wait(300);
    }
    const file = `${outDir}/sheet-${theme}-${size.width}x${size.height}.png`;
    await page.screenshot({ path: file });
    console.log(`saved ${file}`);
    await page.close();
  }
}
await browser.close();
