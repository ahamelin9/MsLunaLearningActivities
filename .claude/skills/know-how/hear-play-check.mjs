#!/usr/bin/env node
// Plays one round of each "Sounds in words" lesson (CUR-32) at every iPad
// size, silently, and logs what Luna says. hear-check holds the questions.
//
//   node .claude/skills/know-how/hear-play-check.mjs [5199] [shots=<folder>] [theme=dark]
//
// - as it opens: the question, its sounds as sounds (never letter names), and
//   the three pictures' names, but for blending, where a name would tell;
// - before it's found, no picture's name is written anywhere, and the tap on
//   Luna's ear says only the sounds;
// - a wrong picture is named and marked; the right one is found, and named;
// - nothing scrolls, and every picture is 64px or more.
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
  for (const ask of ['blend', 'first', 'last', 'middle']) {
    const where = `${ask} at ${width}×${height}`;
    await page.goto(url, { waitUntil: 'networkidle0' });
    const index = await page.evaluate(async id => {
      const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
      const all = lessonsFor('kindergarten').map(l => l.lesson.id);
      localStorage.clear();
      localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ selectedGrade: 'kindergarten', completedLessons: all }));
      return all.indexOf(id);
    }, `k-hs-${ask}`);
    await page.goto(url, { waitUntil: 'networkidle0' });
    await page.evaluate(async () => {
      const { pronunciation } = await import('/src/utils/pronunciation.ts');
      window.__said = [];
      const say = pronunciation.speakSequence.bind(pronunciation);
      pronunciation.speakSequence = (parts, ...rest) => { window.__said.push(parts); return say(parts, ...rest); };
    });
    await page.click(at('open-reading'));
    await page.waitForSelector(at('hub'));
    await wait(400);
    await (await lessonCard(page, index)).click();
    await page.waitForSelector(at('play'));
    await page.evaluate(() => { window.__said.length = 0; });
    await page.click(at('play'));
    await page.waitForSelector(at('lesson-choice'));
    await page.waitForFunction(() => window.__said.some(p => p.some(x => x.sound)), { timeout: 8000 }).catch(() => {});
    await wait(500);

    const look = () => page.evaluate(() => {
      const play = document.querySelector('[data-shot="shell-play"]');
      const pics = [...document.querySelectorAll('[data-shot="lesson-choice"]')];
      return {
        text: play.innerText.toLowerCase(),
        pics: pics.map(p => ({ word: p.getAttribute('aria-label'), state: p.dataset.state ?? '', w: p.offsetWidth, h: p.offsetHeight })),
        scroll: Math.max(play.scrollHeight - play.clientHeight, document.documentElement.scrollHeight - innerHeight),
        said: window.__said
      };
    });
    const open = await look();
    const words = open.pics.map(p => p.word);
    const first = open.said.find(p => p.some(x => x.sound)) ?? [];
    const q = await page.evaluate(async ([id, words, sounds]) => {
      const { READING_CURRICULUM } = await import('/src/data/readingCurriculum.ts');
      const all = READING_CURRICULUM.kindergarten.flatMap(s => s.lessons).find(l => l.id === id).questions;
      const same = all.filter(q => q.options.every(o => words.includes(o.word)) && q.sounds.join() === sounds);
      return same.length === 1 ? { word: same[0].word, prompt: same[0].prompt, sounds: same[0].sounds } : null;
    }, [`k-hs-${ask}`, words, first.filter(x => x.sound).map(x => x.sound).join()]);
    report(q, `${where}: the question is one of the lesson's, its sounds said as sounds`, first);
    if (!q) continue;
    report(first[0]?.text?.startsWith(q.prompt), `${where}: the question is said first`, first);
    const named = first.filter(x => x.word).map(x => x.word);
    report(ask === 'blend' ? named.length === 0 && !first.some(x => x.text && words.some(w => new RegExp(`\\b${w}\\b`, 'i').test(x.text))) : named.join() === words.join(), `${where}: the pictures are ${ask === 'blend' ? 'never ' : ''}named`, first);
    const shown = words.filter(w => new RegExp(`\\b${w}\\b`, 'i').test(open.text));
    report(!shown.length && !/\/\w+\//.test(open.text), `${where}: no name or sound is written`, open.text);
    report(open.scroll <= 0, `${where}: nothing scrolls`, open.scroll);
    report(open.pics.length === 3 && open.pics.every(p => p.w >= 64 && p.h >= 64), `${where}: three pictures, big enough`, open.pics);
    if (shots) await page.screenshot({ path: join(shots, `${ask}-${width}-${theme}-1.png`) });

    const tap = word => page.evaluate(w => { window.__said.length = 0; [...document.querySelectorAll('[data-shot="lesson-choice"]')].find(p => p.getAttribute('aria-label') === w).click(); }, word);
    await page.evaluate(() => { window.__said.length = 0; document.querySelector('[aria-label="Hear it again"]').click(); });
    await wait(150);
    const again = (await look()).said.flat();
    report(again.length === q.sounds.length && again.every(x => x.sound), `${where}: her ear says only the sounds`, again);
    await tap(words.find(w => w !== q.word));
    await wait(150); // the mark clears once its wobble ends
    const miss = await look();
    report(miss.pics.some(p => /wrong/.test(p.state)) && !new RegExp(`\\b${q.word}\\b`, 'i').test(miss.text), `${where}: a wrong one is marked, and the answer stays unwritten`, miss);
    if (shots && ask !== 'last') await page.screenshot({ path: join(shots, `${ask}-${width}-${theme}-2.png`) });
    // a tap waits until Luna has named the wrong one and said so
    for (let i = 0; i < 40 && !(await look()).pics.some(p => p.state === 'right'); i += 1) { await tap(q.word); await wait(250); }
    await wait(300);
    const won = await look();
    report(new RegExp(`\\b${q.word}\\b`, 'i').test(won.text) && won.scroll <= 0, `${where}: found, and written`, [won.text, won.scroll]);
    if (shots) await page.screenshot({ path: join(shots, `${ask}-${width}-${theme}-3.png`) });
  }
  await context.close();
}
await Promise.all([[1180, 820], [1024, 768], [744, 1133]].map(s => size(...s)));
await browser.close();
console.log(failed ? `${failed} FAILED, ${passed} passed` : `ALL PASS (${passed})`);
process.exitCode = failed ? 1 : 0;
