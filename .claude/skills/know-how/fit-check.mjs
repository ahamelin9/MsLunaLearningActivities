#!/usr/bin/env node
// Does everything we wrote fit on the screen? (CUR-4, GAME-5, GAME-9)
//
//   node .claude/skills/know-how/fit-check.mjs [port=5199] [what=all] [sizes] [grade=0|1|2] [part=1/2] [only=Words]
//     what:  lessons | stories | passages | all
//     sizes: 1180x820,820x1180,1024x768,744x1133 (the default: all four iPads)
//     grade: 0 Kindergarten, 1 or 2, alone (the default: all three)
//     part:  one share of what's opened (1/2 and 2/2 are the halves)
//     only:  just the lessons with these words in their title
//     seen=<file> stamp=<hash>: skip what passed before (from npm run check).
//            The file keeps a mark for each story, passage and round as it was
//            written when it fit; the stamp stands for how screens are drawn
//
// Needs Vite running on the port. The layout audit only meets what a play happens
// to deal first, so a long story further down a deck could scroll for months
// before anyone sees it. This shows each item on its own: in the page's own
// modules it narrows the pool to that one item, then opens it for real, once,
// and measures it at each size in turn (OPS-27).
//   - In a lesson: every story and sentence round, and the longest other round.
//   - In Story Corner: every story, at its tier, with every line on the page
//     and then with its question and answers (Sentence Bakery's sentences:
//     bakery-play-check, fit).
//   - In Treasure Path: every passage with its longest statement, as both kinds.
// It fails if anything scrolls mid-round or runs past the screen or the stage, and
// names each one, since the fix is usually a line of writing.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { lessonCard } from './library.mjs';
import { measure } from './fit-measure.mjs';

const args = process.argv.slice(2);
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const what = args.find(a => /^(lessons|stories|passages|all)$/.test(a)) ?? 'all';
const SIZES = (args.find(a => /^\d+x\d+/.test(a)) ?? '1180x820,820x1180,1024x768,744x1133').split(',').map(s => s.split('x').map(Number));
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const GRADES = ['kindergarten', 'grade1', 'grade2'];
const wants = part => what === 'all' || what === part;
// only=<words>: only the lessons whose title has these words, for trying a fix
const onlyGrade = args.find(a => /^grade=[012]$/.test(a))?.slice(6);
const only = args.find(a => a.startsWith('only='))?.slice(5);
const [part, parts] = (args.find(a => /^part=\d+\/\d+$/.test(a))?.slice(5) ?? '1/1').split('/').map(Number);

// what passed before, on screens drawn as they are now: every part's marks, since
// a lesson can move from one part to another when one is added
const seenFile = args.find(a => a.startsWith('seen='))?.slice(5);
const stamp = args.find(a => a.startsWith('stamp='))?.slice(6) ?? '';
const known = new Set();
// `afresh`: opens everything all the same, and marks what fits
if (seenFile && !args.includes('afresh') && existsSync(dirname(seenFile))) {
  const family = basename(seenFile).split('-').slice(0, 2).join('-');
  for (const f of readdirSync(dirname(seenFile)).filter(f => f.startsWith(family))) {
    const was = JSON.parse(readFileSync(join(dirname(seenFile), f), 'utf8'));
    if (was.stamp === stamp) for (const m of was.fit) known.add(m);
  }
}
/** This part's share: every second one of two parts, and so on. */
const isMine = i => i % parts === part - 1;
const mine = list => list.filter((_, i) => isMine(i));
const fit = new Set();
const mark = (...of) => createHash('sha1').update(JSON.stringify([SIZES, ...of])).digest('hex').slice(0, 16);
let skipped = 0;
/** Whether this very item fit before; it's kept as fitting, too. */
const fitBefore = m => {
  if (!known.has(m)) return false;
  fit.add(m);
  skipped++;
  return true;
};

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = () => {};
  // the seconds a game leaves for Luna to finish aren't what's measured: `__hurry` cuts them short
  const later = window.setTimeout.bind(window);
  window.setTimeout = (fn, ms, ...rest) => later(fn, window.__hurry ? Math.min(ms ?? 0, 60) : ms, ...rest);
});
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });

/** A fresh save at this grade with every lesson open, and the page's own data modules in hand. */
const enter = async grade => {
  await page.evaluate(() => localStorage.clear());
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  await (await page.$$(at('grade-card')))[grade].click();
  await page.waitForSelector(at('hub'));
  await page.evaluate(async g => {
    const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
    const key = 'ms_luna_learning_progress_v1';
    const saved = JSON.parse(localStorage.getItem(key));
    saved.completedLessons = lessonsFor(g).map(l => l.lesson.id);
    localStorage.setItem(key, JSON.stringify(saved));
  }, GRADES[grade]);
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(300);
  await page.evaluate(async () => {
    // the very instances the app runs on, whatever their URL carries
    const src = n => performance.getEntriesByType('resource').map(e => e.name).find(u => u.includes(n)) ?? n;
    window.__content = await import(src('/src/apps/reading/engine/content.ts'));
    window.__curriculum = (await import(src('/src/data/readingCurriculum.ts'))).READING_CURRICULUM;
    window.__keep = {};
  });
};

const open = async tile => {
  await tile.evaluate(e => e.scrollIntoView({ block: 'center' }));
  await tile.click();
  await page.waitForSelector(at('shell-intro'));
  await page.click(at('play'));
  await page.waitForSelector(at('stage'));
  await wait(1000);
};
const gameTile = async name => {
  for (const t of await page.$$(at('game-tile'))) {
    if (await t.evaluate((e, n) => e.textContent.includes(n), name)) return t;
  }
  throw new Error(`no game called ${name}`);
};
const back = async () => {
  await page.click(at('shell-back'));
  await page.waitForSelector(at('hub'));
  await wait(150);
};

let checked = 0;
const failures = new Set();
const sizeTo = ([width, height]) => page.setViewport({ width, height, deviceScaleFactor: 1, hasTouch: true });
/** In the page: the new size drawn, and whatever it set moving come to rest. */
const settled = async () => {
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  await frame();
  const moving = document.getAnimations().filter(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity);
  await Promise.race([Promise.allSettled(moving.map(a => a.finished)), new Promise(r => setTimeout(r, 1500))]);
  await frame();
};
/** Measures what's on screen at every size, ending on the first again; whether it fit at them all. */
const judge = async (name, again = true) => {
  try {
    return await judgeOnce(name);
  } catch (e) {
    // a busy machine can redraw the frame under a reading: read it once more (BUG-39)
    if (!again || !/detached Frame/.test(e.message)) throw e;
    console.log(`↻ ${name}: the frame was redrawn while it was read; reading it again`);
    await wait(1000);
    // only if it's still the same screen: a page that started over would "fit"
    if (!(await page.$(at('stage')))) throw e;
    return judge(name, false);
  }
};
const judgeOnce = async name => {
  let fits = true;
  for (const [i, size] of SIZES.entries()) {
    if (i) { await sizeTo(size); await page.evaluate(settled); }
    const got = await page.evaluate(measure);
    if (!got.length) continue;
    fits = false;
    failures.add(name);
    console.log(`❌ ${size.join('×')} ${name}: ${got.join('; ')}`);
  }
  if (SIZES.length > 1) await sizeTo(SIZES[0]);
  checked++;
  return fits;
};

/** Story Corner, from its first line: the whole story, then its word found and its question asked. */
const story = async name => {
  const press = words => page.$$eval(`${at('stage')} button`, (bs, w) => {
    const b = bs.find(b => new RegExp(w, 'i').test(b.textContent));
    b?.click();
    return Boolean(b);
  }, words);
  while (await press('next line')) await page.evaluate(settled);
  const whole = await judge(`${name}, the whole story`);
  await press('I have read it');
  await page.evaluate(settled);
  await page.evaluate(() => {
    window.__hurry = true;
    const stage = document.querySelector('[data-shot="stage"]');
    const round = [...stage.querySelectorAll('*')].map(el => {
      for (let f = el[Object.keys(el).find(k => k.startsWith('__reactFiber'))]; f; f = f.return) if (f.memoizedProps?.round?.hunt) return f.memoizedProps.round;
    }).find(Boolean);
    [...stage.querySelectorAll('p span')].find(s => !s.children.length && s.textContent.replace(/[^a-zA-Z]/g, '').toLowerCase() === round.hunt)?.click();
  });
  // its answers are on the page once "Hear the answers" is
  await page.waitForFunction(() => /Hear the answers/.test(document.querySelector('[data-shot="stage"]').textContent), { timeout: 8000 })
    .catch(() => { throw new Error(`${name} never asked its question`); });
  await page.evaluate(() => { window.__hurry = false; });
  await page.evaluate(settled);
  return (await judge(`${name}, its question`)) && whole;
};

/** Index of each item in an array in the page that has this field and value. */
const indexes = (list, field, value) => page.evaluate((a, f, v) => window.__content[a].map((x, i) => (x[f] === v ? i : -1)).filter(i => i >= 0), list, field, value);
const hold = list => page.evaluate(a => { window.__keep[a] = [...window.__content[a]]; }, list);
const release = list => page.evaluate(a => window.__content[a].splice(0, window.__content[a].length, ...window.__keep[a]), list);

await sizeTo(SIZES[0]);
for (let grade = 0; grade < 3; grade++) {
  if (onlyGrade && Number(onlyGrade) !== grade) continue;
  await enter(grade);
  const g = GRADES[grade];

  if (wants('lessons')) {
    const lessons = await page.evaluate(gr =>
      window.__curriculum[gr].flatMap(s => s.lessons).map(l => {
        const long = l.questions.filter(q => /^(story|sentence)/.test(q.type));
        const rest = l.questions.filter(q => !long.includes(q)).sort((a, b) => JSON.stringify(b).length - JSON.stringify(a).length);
        // a story asks its questions in turn (CUR-22a), each with its own
        // answers under the story: every one is judged, as id#n
        const ids = q => (q.type === 'story-read' ? q.questions.map((_, n) => `${q.id}#${n}`) : [q.id]);
        return { id: l.id, title: l.title, rounds: [...long, ...rest.slice(0, 1)].flatMap(q => ids(q).map(id => ({ id, text: JSON.stringify(q) }))) };
      }), g);
    for (const [i, lesson] of lessons.entries()) {
      if ((only && !lesson.title.includes(only)) || !isMine(i)) continue;
      for (const { id, text } of lesson.rounds) {
        const m = mark(g, lesson.title, id, text);
        if (fitBefore(m)) continue;
        await page.evaluate((gr, l, q) => {
          const it = window.__curriculum[gr].flatMap(s => s.lessons).find(x => x.id === l);
          it.__all = it.__all ?? it.questions;
          const [id, n] = q.split('#');
          it.questions = it.__all.filter(x => x.id === id).map(x => (n === undefined ? x : { ...x, questions: [x.questions[Number(n)]] }));
        }, g, lesson.id, id);
        // its skill first: the library shows one skill's lessons at a time (CUR-7)
        await open(await lessonCard(page, i));
        if (await judge(`${g} lesson ${i + 1} "${lesson.title}" ${id}`)) fit.add(m);
        await back();
      }
    }
  }

  // the games read these arrays when a play starts, so one item is the whole pool
  const oneByOne = async (list, game, field, value, label) => {
    await hold(list);
    for (const i of mine(await indexes(list, field, value))) {
      const { name, text } = await page.evaluate((a, n, l) => {
        const item = window.__keep[a][n];
        window.__content[a].splice(0, window.__content[a].length, item);
        return { name: item[l], text: JSON.stringify(item) };
      }, list, i, label);
      const m = mark(g, game, text);
      if (fitBefore(m)) continue;
      await open(await gameTile(game));
      if (await story(`${game} "${name}"`)) fit.add(m);
      await back();
    }
    await release(list);
  };
  if (wants('stories')) await oneByOne('MINI_STORIES', 'Story Corner', 'tier', grade + 1, 'title');

  if (wants('passages')) {
    await hold('PASSAGES');
    for (const i of mine(await indexes('PASSAGES', 'grade', g))) {
      // its longest of each kind, and a twin so a play has two passages. A
      // stone asks true or false first, then the missing word, about one
      // passage (CUR-15): it answers the claim to reach the gap
      const { id, answer, text } = await page.evaluate((a, n) => {
        const p = window.__keep[a][n];
        const longest = (list, of) => [...list].sort((x, y) => of(y).length - of(x).length)[0];
        const one = { ...p, truth: [longest(p.truth, t => t.claim)], blanks: [longest(p.blanks, b => b.text)] };
        window.__content[a].splice(0, window.__content[a].length, one, { ...one, id: `${p.id}-twin` });
        return { id: p.id, answer: one.truth[0].isTrue ? 'True' : 'False', text: JSON.stringify(p) };
      }, 'PASSAGES', i);
      const m = mark(g, 'Treasure Path', text);
      if (fitBefore(m)) continue;
      await page.evaluate(() => localStorage.removeItem('ms_luna_seen_v1'));
      await open(await gameTile('Treasure Path'));
      if (!(await page.$('[data-shot="treasure-claim"]'))) throw new Error(`Treasure Path "${id}" didn't open on its true or false`);
      const claimFits = await judge(`Treasure Path "${id}", true or false`);
      let gap = null;
      // a tap while the claim is still read out is ignored, so it tries again
      for (let tries = 0; tries < 8 && !gap; tries++) {
        await page.$$eval('[data-shot="stage"] button[aria-label]', (bs, l) => bs.find(b => b.getAttribute('aria-label') === l)?.click(), answer);
        gap = await page.waitForSelector('[data-shot="treasure-sentence"]', { timeout: 2500 }).catch(() => null);
      }
      if (!gap) throw new Error(`Treasure Path "${id}" never reached its missing word`);
      await wait(600);
      if (await judge(`Treasure Path "${id}", fill the gap`) && claimFits) fit.add(m);
      await back();
    }
    await release('PASSAGES');
  }
}

await browser.close();
if (seenFile) writeFileSync(seenFile, JSON.stringify({ stamp, fit: [...fit] }));
const before = skipped ? ` (${skipped} more fit before, and haven't changed)` : '';
console.log(failures.size ? `\n❌ ${failures.size} don't fit, in ${checked} visits.` : `\n✅ ${checked} visits at ${SIZES.length} sizes: everything fits${before}.`);
// nothing opened and nothing known is no check
process.exit(failures.size || !(checked || skipped) ? 1 : 0);
