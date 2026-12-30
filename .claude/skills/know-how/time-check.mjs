#!/usr/bin/env node
// Time per lesson (PRG-6): know it before, see it after.
//
//   node .claude/skills/know-how/time-check.mjs [port=5199]
//
// Needs Vite running on the port. The page's Date.now can be moved forward
// (window.__skip) and the tab can be made hidden (window.__hidden, with a
// visibilitychange), so a minute passes in a moment. From a fresh save at
// Kindergarten it checks:
//   - every lesson card shows "about N min", and every game tile too;
//   - playing Lesson 1 with 2 minutes on screen and 1 minute hidden: the done
//     screen says it took the on-screen time only ("You took N minutes",
//     N from 2 minutes plus the real seconds), and the day's saved minutes go
//     up by the same N, the library's card counts the lesson, and Lesson 1's card says "took N min";
//   - after a reload the card and Today still say so;
//   - PRG-11: Lesson 2 left after a minute and one round raises Today by 1;
//     picked up and finished after another minute, the done screen and the
//     card show the whole time (2 min), and Today has gone up by 2 in all,
//     not 3;
//   - CUR-12: a lesson not timed yet says "about 7 min" (20 rounds of about
//     20 s); times saved before CUR-12 (no rounds, 5-round plays) leave it at
//     that, and 3 plays timed since average per round (15 s: "about 5 min");
//   - a save from before PRG-6 (no times) loads with no page error and the
//     estimates showing.
// It fails on the commit before PRG-6, which kept no times.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { allLessonCards, lessonCard } from './library.mjs';
import { shortPlays } from './plays.mjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'ms_luna_learning_progress_v1';
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = () => {};
  // a clock the check can move on, and a tab it can hide
  window.__skip = 0;
  window.__hidden = false;
  const realNow = Date.now.bind(Date);
  Date.now = () => realNow() + window.__skip;
  Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => window.__hidden === true });
  Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => (window.__hidden ? 'hidden' : 'visible') });
});
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.click(at('open-reading'));
await page.waitForSelector(at('grade-card'));
await (await page.$$(at('grade-card')))[0].click();
await page.waitForSelector(at('hub'));
// a lesson is done once it's practiced (CUR-6): Lessons 1 and 2 here are on their last play
await page.evaluate(async key => {
  const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
  const saved = JSON.parse(localStorage.getItem(key));
  saved.lessonPractice = Object.fromEntries(lessonsFor('kindergarten').slice(0, 2).map(l => [l.lesson.id, { good: 2, plays: 5 }]));
  localStorage.setItem(key, JSON.stringify(saved));
}, KEY);
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.click(at('open-reading'));
await page.waitForSelector(at('hub'));
await wait(600);

// every lesson card's time, in path order, across the skills (CUR-7)
// a done lesson is a chip with no time on it since CUR-28: its label says it
const cardTimes = () =>
  allLessonCards(page, t => t.textContent.match(/(about|took) \d+ min/)?.[0] ?? t.getAttribute('aria-label').match(/took \d+ min/)?.[0] ?? null);
const tileTimes = () => page.$$eval('[data-shot="game-tile"]', ts => ts.map(t => t.textContent.match(/about \d+ min/)?.[0] ?? null));
// still kept in the save, no longer on the library (DES-40)
const today = () => page.evaluate(() => JSON.parse(localStorage.getItem('ms_luna_learning_progress_v1') || '{}').today?.minutes ?? 0);
const doneCard = () => page.$eval('[data-shot="hub-lessons-done"]', e => e.textContent).catch(() => '');

let cards = await cardTimes();
ok('every lesson card shows "about N min"', cards.length > 0 && cards.every(c => /^about \d+ min$/.test(c ?? '')), cards.join(' · '));
ok('… "about 7 min" for 20 rounds of about 20 seconds (CUR-12)', cards.every(c => c === 'about 7 min'), [...new Set(cards)].join(' · '));
const tiles = await tileTimes();
ok('every game tile shows "about N min"', tiles.length > 0 && tiles.every(Boolean), tiles.join(' · '));
const today0 = await today();
ok('the library shows the lessons done, and no minutes read', /^Lessons done0 of \d+$/.test(await doneCard()) && !(await page.$eval('[data-shot="hub"]', e => /min reading/.test(e.textContent))), await doneCard());

/** Opens the library with plays of 4 rounds: from here a play is only what's timed (OPS-29). */
const shorter = async () => {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await shortPlays(page, 4);
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(600);
};
await shorter();

// ---- Lesson 1: 2 minutes on screen, 1 hidden ----
await (await lessonCard(page, 0)).click();
await page.waitForSelector(at('play'));
await page.click(at('play'));
await page.waitForSelector(at('lesson-choice'));
const t0 = Date.now();
await page.evaluate(() => { window.__skip += 120000; });
await page.evaluate(() => { window.__hidden = true; document.dispatchEvent(new Event('visibilitychange')); });
await page.evaluate(() => { window.__skip += 60000; });
await page.evaluate(() => { window.__hidden = false; document.dispatchEvent(new Event('visibilitychange')); });

const round = () => page.evaluate(() => document.querySelector('[data-shot="round-pips"]')?.getAttribute('aria-label') ?? null);
/** answers the round on screen right, and waits for the next one (or the done screen) */
const solveRound = async () => {
  await page.waitForSelector(at('lesson-choice'));
  await wait(800);
  const now = await round();
  const right = await page.evaluate(() => {
    const el = document.querySelector('[data-shot="lesson-choice"]');
    const key = Object.keys(el).find(k => k.startsWith('__reactFiber'));
    for (let f = el[key]; f; f = f.return) {
      const list = f.memoizedProps?.question?.options;
      if (Array.isArray(list)) {
        const o = list.find(x => x.isCorrect ?? x.isRhyme);
        return o.letter ? `letter ${o.letter}` : o.text ?? o.word;
      }
    }
    return null;
  });
  await page.evaluate(l => [...document.querySelectorAll('[data-shot="lesson-choice"]')].find(e => (e.getAttribute('aria-label') ?? e.textContent).trim() === l)?.click(), right);
  for (let t = 0; t < 80 && !(await page.$(at('shell-reward'))) && (await round()) === now; t++) await wait(200);
};
for (let r = 0; r < 25 && !(await page.$(at('shell-reward'))); r++) await solveRound();
await page.waitForSelector(at('done-time'), { timeout: 20000 });
const realSeconds = (Date.now() - t0) / 1000;
const took = await page.$eval(at('done-time'), e => Number(e.textContent.match(/You took (\d+) minute/)?.[1] ?? NaN));
const onScreen = Math.max(1, Math.round((120 + realSeconds) / 60));
const withHidden = Math.max(1, Math.round((180 + realSeconds) / 60));
ok('the done screen counts only the time on screen', took === onScreen && took !== withHidden, `took ${took} min; on screen ${onScreen}, with the hidden minute ${withHidden}`);
const estimate = await page.$eval(at('done-time'), e => e.textContent.match(/about \d+ min/)?.[0] ?? null);
ok('… beside the lesson\'s "about N min"', Boolean(estimate), estimate ?? 'none');

await wait(3500);
await page.click(at('shell-back'));
await page.waitForSelector(at('hub'));
await wait(600);
const today1 = await today();
ok('… and the card counts the lesson', /^Lessons done1 of/.test(await doneCard()), await doneCard());
ok('the day\'s saved minutes go up by the same', today1 - today0 === took, `${today0} → ${today1}`);
cards = await cardTimes();
ok('Lesson 1\'s card says it took them', cards[0] === `took ${took} min`, cards[0]);

// ---- a reload ----
await shorter();
ok('after a reload Today and the card still say so', (await today()) === today1 && (await cardTimes())[0] === `took ${took} min`);

// ---- PRG-11: Lesson 2 left part-way, then picked up and finished ----
const openLesson = async n => {
  await (await lessonCard(page, n)).click();
  await page.waitForSelector(at('play'));
  await page.click(at('play'));
  await page.waitForSelector(at('lesson-choice'));
};
await openLesson(1);
let t = Date.now();
await page.evaluate(() => { window.__skip += 60000; });
await solveRound();
const part1 = (Date.now() - t) / 1000;
await page.click(at('shell-back'));
await page.waitForSelector(at('hub'));
await wait(600);
const today2 = await today();
ok('a lesson left part-way after a minute raises Today by 1', today2 - today1 === 1, `${today1} → ${today2}`);
await openLesson(1);
t = Date.now();
await page.evaluate(() => { window.__skip += 60000; });
for (let r = 0; r < 25 && !(await page.$(at('shell-reward'))); r++) await solveRound();
await page.waitForSelector(at('done-time'), { timeout: 20000 });
const part2 = (Date.now() - t) / 1000;
const whole = Math.max(1, Math.round((120 + part1 + part2) / 60));
const took2 = await page.$eval(at('done-time'), e => Number(e.textContent.match(/You took (\d+) minute/)?.[1] ?? NaN));
ok('finished later, the done screen shows the whole time', took2 === whole, `took ${took2} min, whole ${whole}`);
await wait(3500);
await page.click(at('shell-back'));
await page.waitForSelector(at('hub'));
await wait(600);
const today3 = await today();
ok('… Today has the whole time once, not the first minute twice', today3 - today1 === whole, `${today1} → ${today2} → ${today3}`);
ok('… and the card says it took the whole time', (await cardTimes())[1] === `took ${whole} min`, (await cardTimes())[1]);

// ---- CUR-12: the estimate averages per round ----
const thirdId = await page.evaluate(async () => (await import('/src/apps/reading/engine/lessons.ts')).lessonsFor('kindergarten')[2].lesson.id);
const timedAs = async t => {
  await page.evaluate((key, id, t) => {
    const saved = JSON.parse(localStorage.getItem(key));
    saved.times = { ...saved.times, [id]: t };
    localStorage.setItem(key, JSON.stringify(saved));
  }, KEY, thirdId, t);
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(600);
  return (await cardTimes())[2];
};
const oldTimes = await timedAs({ last: 150, best: 120, plays: 4, total: 600 });
ok('times from 5-round plays (no rounds saved) leave "about 7 min"', oldTimes === 'about 7 min', oldTimes);
const newTimes = await timedAs({ last: 300, best: 300, plays: 3, total: 900, rounds: 60 });
ok('3 plays timed at 15 s a round: "about 5 min"', newTimes === 'about 5 min', newTimes);

// ---- a save from before PRG-6 ----
await page.evaluate(key => {
  const saved = JSON.parse(localStorage.getItem(key));
  delete saved.times;
  delete saved.today;
  localStorage.setItem(key, JSON.stringify(saved));
}, KEY);
errors.length = 0;
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.click(at('open-reading'));
await page.waitForSelector(at('hub'));
await wait(600);
cards = await cardTimes();
// lessons 1 and 2 are done above, so the estimates are on the rest
ok('an older save loads with no error, estimates showing', errors.length === 0 && cards.slice(2).every(c => /^about \d+ min$/.test(c ?? '')), errors.join(' | ') || cards.join(' · '));

await browser.close();
const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
