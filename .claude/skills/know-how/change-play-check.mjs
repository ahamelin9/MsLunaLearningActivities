#!/usr/bin/env node
// Plays one round of each "Change a letter" lesson (CUR-33) at every iPad size,
// silently, and logs what Luna says. hear-check holds the words themselves.
//
//   node .claude/skills/know-how/change-play-check.mjs [5199] [shots=<folder>] [theme=dark]
//
// - Luna says the word on the tiles and the new one; the new one isn't written
//   anywhere until its letter is in;
// - the letter to change is marked, in the lesson's place, and a tile says its
//   sound;
// - a wrong letter is marked and changes nothing; the right one goes in;
// - nothing scrolls, and every tile is 64px or more.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { lessonCard } from './library.mjs';
import { setTheme } from './set-theme.mjs';

const arg = (name, or) => process.argv.find(a => a.startsWith(name + '='))?.slice(name.length + 1) ?? or;
const port = process.argv.find(a => /^\d+$/.test(a)) ?? arg('port', '5199'), shots = arg('shots'), theme = arg('theme', 'light');
if (shots) mkdirSync(shots, { recursive: true });
const url = `http://localhost:${port}/`, at = n => `[data-shot="${n}"]`, wait = ms => new Promise(r => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
let failed = 0, passed = 0;
const report = (ok, what, why) => { if (ok) passed += 1; else { failed += 1; console.log(`❌ ${what}: ${JSON.stringify(why)}`); } };

async function size(width, height) {
  const context = await browser.createBrowserContext(), page = await context.newPage();
  await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
  await setTheme(page, theme);
  await page.setViewport({ width, height });
  for (const ask of ['first', 'last', 'middle']) {
    const where = `${ask} at ${width}×${height}`;
    await page.goto(url, { waitUntil: 'networkidle0' });
    const index = await page.evaluate(async id => {
      const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
      const all = lessonsFor('grade1').map(l => l.lesson.id);
      localStorage.clear();
      localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ selectedGrade: 'grade1', completedLessons: all }));
      return all.indexOf(id);
    }, `g1-cs-${ask}`);
    await page.goto(url, { waitUntil: 'networkidle0' });
    await page.evaluate(async () => {
      const { pronunciation } = await import('/src/utils/pronunciation.ts');
      const { soundManager } = await import('/src/utils/audio.ts');
      window.__said = [];
      for (const [on, name] of [[pronunciation, 'speakSequence'], [pronunciation, 'speakLetterSound'], [soundManager, 'speak']]) {
        const say = on[name].bind(on);
        on[name] = (what, ...rest) => { window.__said.push(JSON.stringify(what)); return say(what, ...rest); };
      }
    });
    await page.click(at('open-reading'));
    await page.waitForSelector(at('hub'));
    await wait(400);
    await (await lessonCard(page, index)).click();
    await page.waitForSelector(at('play'));
    await page.evaluate(() => { window.__said.length = 0; });
    await page.click(at('play'));
    await page.waitForSelector(at('lesson-choice'));
    await page.waitForFunction(() => window.__said.some(s => s.includes('This says')), { timeout: 8000 }).catch(() => {});
    await wait(500);

    const look = () => page.evaluate(() => {
      const play = document.querySelector('[data-shot="shell-play"]');
      const all = s => [...document.querySelectorAll(`[data-shot="${s}"]`)];
      return {
        text: play.innerText.toLowerCase(),
        tiles: all('sound-tile').map(t => ({ text: t.textContent, state: t.dataset.state ?? '', w: t.offsetWidth, h: t.offsetHeight })),
        letters: all('lesson-choice').map(p => ({ text: p.textContent, state: p.dataset.state ?? '' })),
        scroll: Math.max(play.scrollHeight - play.clientHeight, document.documentElement.scrollHeight - innerHeight),
        said: window.__said
      };
    });
    const word = l => l.tiles.map(t => t.text).join('');
    const open = await look();
    const [, from, to] = /This says (\w+)\. Change the \w+ letter to make (\w+)!/.exec(open.said.join(' ')) ?? [];
    report(from && word(open) === from, `${where}: Luna says the word on the tiles, and the new one`, [open.said, word(open)]);
    if (!from) continue;
    report(!new RegExp(`\\b${to}\\b`, 'i').test(open.text) && word(open) !== to, `${where}: the new word isn't written`, open.text);
    report(open.tiles.filter(t => t.state.includes('change')).length === 1 && open.tiles.findIndex(t => t.state.includes('change')) === { first: 0, last: open.tiles.length - 1, middle: 1 }[ask], `${where}: the letter to change is marked`, open.tiles);
    report(open.scroll <= 0 && open.tiles.every(t => t.w >= 64 && t.h >= 64) && open.letters.length === 3, `${where}: it fits, and every tile is big enough`, [open.scroll, open.tiles]);
    if (shots) await page.screenshot({ path: join(shots, `change-${ask}-${width}-${theme}-1.png`) });

    await page.evaluate(() => { window.__said.length = 0; document.querySelector('[data-shot="sound-tile"]').click(); });
    await wait(150);
    report((await look()).said.length === 1, `${where}: a tile says its sound`, (await look()).said);
    const right = to[ask === 'first' ? 0 : ask === 'last' ? to.length - 1 : [...to].findIndex((c, i) => c !== from[i])];
    const tap = letter => page.evaluate(l => { window.__said.length = 0; [...document.querySelectorAll('[data-shot="lesson-choice"]')].find(p => p.textContent === l).click(); }, letter);
    await tap(open.letters.find(l => l.text !== right).text);
    await wait(150); // the mark clears once its wobble ends
    const miss = await look();
    report(miss.letters.some(l => /wrong/.test(l.state)) && word(miss) === from && !new RegExp(`\\b${to}\\b`, 'i').test(miss.text), `${where}: a wrong letter is marked, and the word stays as it was`, miss);
    if (shots) await page.screenshot({ path: join(shots, `change-${ask}-${width}-${theme}-2.png`) });
    for (let i = 0; i < 40 && !(await look()).letters.some(l => l.state === 'right'); i += 1) { await tap(right); await wait(250); }
    await wait(300);
    const won = await look();
    report(word(won) === to && won.tiles.some(t => t.state.includes('right')) && won.scroll <= 0, `${where}: the letter goes in, and the new word stands there`, won);
    if (shots) await page.screenshot({ path: join(shots, `change-${ask}-${width}-${theme}-3.png`) });
  }
  await context.close();
}
await Promise.all([[1180, 820], [1024, 768], [744, 1133]].map(s => size(...s)));
await browser.close();
console.log(failed ? `${failed} FAILED, ${passed} passed` : `ALL PASS (${passed})`);
process.exitCode = failed ? 1 : 0;
