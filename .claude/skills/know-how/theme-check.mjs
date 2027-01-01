#!/usr/bin/env node
// Always day (DES-46, the teacher: "no night mode"): can anything turn the app
// to night?
//
//   node .claude/skills/know-how/theme-check.mjs [port=5199]
//
// Needs Vite running on the port. On an iPad set to dark, it expects:
//   - a new device, and older saves that had picked Dark or "Match the
//     system", open in day mode, from the first paint on, and the save forgets
//     the old choice once it's written again;
//   - so does the password page;
//   - home shows the sun, no moon and no stars, and has no day/night button;
//   - Settings has no light or dark to pick.
// It fails on the commit before DES-46, where all of those could be night.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820 });
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = () => {};
  // the mode before any of the app has run
  document.addEventListener('readystatechange', () => {
    if (document.readyState === 'interactive' && !window.__firstTheme) window.__firstTheme = document.documentElement.getAttribute('data-theme');
  });
});

const KEY = 'ms_luna_learning_progress_v1';
const modes = () => page.evaluate(() => ({ first: window.__firstTheme, then: document.documentElement.getAttribute('data-theme'), bg: getComputedStyle(document.body).backgroundColor }));
const open = async (path, ready) => { await page.goto(`http://localhost:${port}${path}`, { waitUntil: 'networkidle0' }); await page.waitForSelector(ready); return modes(); };
const showing = sel => page.$eval(sel, el => el.checkVisibility()).catch(() => false);

await open('/', at('home'));
await page.evaluate(() => localStorage.clear());
const day = await open('/', at('home'));
ok('a new device opens in day mode', day.first === 'light' && day.then === 'light', JSON.stringify(day));

for (const [name, settings] of [['Dark', { theme: 'dark', dayFirst: true }], ['"Match the system"', { theme: 'match', dayFirst: true }], ['an old default "match"', { theme: 'match' }]]) {
  await page.evaluate((k, st) => localStorage.setItem(k, JSON.stringify({ settings: st })), KEY, settings);
  const home = await open('/', at('home'));
  ok(`a save with ${name} opens in day mode`, home.first === 'light' && home.then === 'light' && home.bg === day.bg, JSON.stringify(home));
  const gate = await open('/gate.html', '#root > *');
  ok(`… and so does the password page`, gate.first === 'light' && gate.then === 'light', JSON.stringify(gate));
}

await open('/', at('home'));
ok('home shows the sun, no moon and no stars', (await showing(at('sun'))) && !(await showing(at('moon'))) && !(await showing(at('star'))));
const bar = await page.$$eval('header[aria-label="Status bar"] button', bs => bs.map(b => b.getAttribute('aria-label')));
ok('no day/night button', bar.length > 0 && !bar.some(l => /night|day|light|dark/i.test(l)), bar.join(', '));

const box = await (await page.$(at('open-settings'))).boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await wait(2300);
await page.mouse.up();
await page.waitForSelector(at('settings'));
await wait(500);
const settings = await page.$eval(at('settings'), el => el.textContent);
ok('Settings has no light or dark to pick', /Less motion/.test(settings) && !/Day or night|Dark|Match the system/.test(settings) && !(await page.$('[data-shot^="theme-"]')));
// a change writes the save again, without the old choice
await page.click(at('less-motion'));
await wait(300);
const saved = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).settings, KEY);
ok('the save forgets the old choice', !('theme' in saved) && !('dayFirst' in saved), Object.keys(saved).join(', '));

await browser.close();
const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
