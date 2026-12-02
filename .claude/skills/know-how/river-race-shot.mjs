#!/usr/bin/env node
// River Race's review shots (GAME-10a): its start screen with the players
// picked, a turn, the river mid-race, a third miss's shown answer, and the
// finish, at 3rd & 4th from a fresh save. Needs Vite on the port.
//
//   node .claude/skills/know-how/river-race-shot.mjs <port> <outDir> <light|dark> <WxH> [players=3] [name=game10a]
//
// writes <outDir>/<name>-<theme>/<WxH>/{setup,turn,river,shown,finish}.png

import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const [port = '5199', outDir = 'screenshots', theme = 'light', size = '1180x820', playersArg = '3', label = 'game10a'] = process.argv.slice(2);
const players = Number(playersArg);
const [W, H] = size.split('x').map(Number);
const dir = join(outDir, `${label}-${theme}`, size);
mkdirSync(dir, { recursive: true });
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const name = n => join(dir, `${n}.png`);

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
await page.waitForSelector(at('hub'));
for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('River Race')) { await t.click(); break; }
await page.waitForSelector(at('play'));
await (await page.$$(at('start-option')))[players - 1].click();
await wait(900);
await page.screenshot({ path: name('setup') });

// the passages, so the right answer is known without the screen showing it
const data = await page.evaluate(async () => import('/src/data/grade34/mainIdea.ts').then(m => ({ passages: m.MAIN_IDEA_PASSAGES })));
const tap = async text => {
  for (const b of await page.$$(`${at('stage')} button[data-kind]`)) if ((await b.evaluate(e => e.textContent.trim())) === text) return b.click();
};
await page.click(at('play'));
let shotTurn = false, shotRiver = false, shotShown = false;
for (let n = 0; n < 60; n++) {
  await page.waitForFunction(() => document.querySelector('[data-shot="race-passage"]') || document.querySelector('[data-shot="race-go"]:not([disabled])') || document.querySelector('[data-shot="race-winner"]'), { timeout: 20000 });
  if (await page.$(at('race-winner'))) break;
  if (await page.$(at('race-go'))) {
    if (n >= 3 && !shotRiver) { await wait(800); await page.screenshot({ path: name('river') }); shotRiver = true; }
    await page.click(at('race-go'));
    await page.waitForSelector(at('race-passage'));
  }
  await wait(700);
  if (!shotTurn && n >= 3) { await page.screenshot({ path: name('turn') }); shotTurn = true; }
  const text = await page.$eval(at('race-passage'), e => e.textContent.trim());
  const q = await page.$eval(at('race-question'), e => e.textContent.trim());
  const passage = data.passages.find(x => x.lines.map(l => l.text).join(' ') === text);
  const choices = passage[q.includes('title') ? 'title' : 'about'];
  const of = kind => choices.find(c => c.kind === kind).text;
  if (n === 4 && !shotShown) {
    // three misses: the right answer shows
    for (const kind of ['detail', 'big', 'notSaid']) {
      await tap(of(kind));
      await wait(900);
    }
    await page.waitForSelector(`${at('stage')} button[data-state="revealed"]`, { timeout: 5000 });
    await wait(300);
    await page.screenshot({ path: name('shown') });
    shotShown = true;
  } else {
    await tap(of('right'));
  }
  await page.waitForFunction(() => document.querySelector('[data-shot="race-go"]:not([disabled])') || document.querySelector('[data-shot="race-winner"]'), { timeout: 20000 });
}
await wait(1600);
await page.screenshot({ path: name('finish') });
await browser.close();
console.log('shots in', dir);
