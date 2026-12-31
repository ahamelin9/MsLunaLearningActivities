#!/usr/bin/env node
// Does every done screen fit, whatever squishy it brings, and does the
// milestone moon cover nothing on it? (BUG-40, BUG-41)
//
//   node .claude/skills/know-how/done-check.mjs [port=5199] [only=<game id>,lesson] [sizes=ipad,phone]
//   SHOTS=<dir> THEME=dark …     # a picture of each: <dir>/<game>-<squishy>-<size>.png
//
// Needs Vite on the port. A squishy's rare colour comes once in 8 plays and
// the moon once a game, so a play meets neither by luck: here each game is
// opened for real, its play is ended through its own `api` with a result made
// up here, the squishy's colour is chosen, and the moon stays until told to
// go. Then the one screen is resized through the four iPads and three phones.
//   - with a usual, a rare and a super-rare squishy, every button ends on the
//     screen, clear of the panel's foot (a phone's page may be longer than its screen);
//   - the moon is over no words and no button, with nothing to look at again
//     and with a list of it.
// GAMES with a done screen of their own need a result in RESULTS.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { sizesFrom, viewportFor } from '../../../scripts/ui/sizes.mjs';
import { lessonCard, startGame } from './library.mjs';
import { shortPlays } from './plays.mjs';
import { setTheme } from './set-theme.mjs';
import { partOf, sideBySide } from './side-by-side.mjs';

const port = process.argv.slice(2).find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
/** Waits by the clock: a page behind another gets few animation frames, which waitForSelector counts on. */
async function seen(page, name, ms) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(100)) if (await page.$(at(name))) return true;
  return false;
}
const results = [];
const ok = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`);
};
const PLAIN = 'feed-luna';
/** Each game's grade, and what its play reports at its end, `again` of it to look at again. Runs in the page. */
const RESULTS = {
  'boat-race': { grade: 'grade34', result: `async again => {
    const { racersFor, DEFAULT_SETUP, BOATS } = await import('/src/apps/reading/games/BoatRace/race.ts');
    const racers = racersFor({ ...DEFAULT_SETUP, players: 5, boats: BOATS.map(b => b.id) }).map((r, i) => ({ ...r, at: 14 - i, asked: 8, right: 8 - i, firstTry: 8 - i }));
    return { racers, places: racers.map((_, i) => i), spaces: 14, missed: Array.from({ length: again }, (_, i) => ({ title: 'How a Library Works', kind: 'title', answer: 'How a Library Works', who: 'Player ' + (i + 1) })) };
  }` },
  'word-quest': { grade: 'grade34', result: `async again => ({ world: 0, reached: true, questions: 12, stops: 10, stars: 3, opened: 1, tally: [{ kind: 'noun', right: 6, asked: 7 }, { kind: 'verb', right: 5, asked: 5 }],
    missed: Array.from({ length: again }, () => ({ word: 'library', kind: 'noun', sentence: 'The library opens early on Monday.' })) })` },
  'comma-train': { grade: 'grade34', result: `async again => ({ level: 1, tickets: 10, newCars: [], done: Array.from({ length: 10 }, (_, i) => ({ went: i < again ? 'missed' : 'first', said: 'We packed apples, bread, and cheese.' })) })` },
  'sentence-bakery': { grade: 'grade2', result: `async again => {
    const { TREATS } = await import('/src/apps/reading/games/SentenceBakery/treats.ts');
    return { size: 10, treats: TREATS.slice(0, 2).map(t => t.id), done: Array.from({ length: 10 }, (_, i) => ({ text: 'My little brother feeds the hungry ducks.', first: i >= again })) };
  }` },
  'hide-and-seek': { grade: 'grade2', result: `async again => ({ size: 10, friends: ['waffles', 'clover'], hideouts: [], asked: new Set(), done: Array.from({ length: 10 }, (_, i) => ({ before: 'The kitten naps ', prep: 'under', after: ' the warm blanket.', first: i >= again })) })` },
  [PLAIN]: { grade: 'kindergarten' },
  lesson: { grade: 'kindergarten' }
};

if (!partOf()) {
  const { ok: fine } = await sideBySide(Object.keys(RESULTS), { atOnce: 4 });
  console.log(fine ? '\nALL PASS' : '\nSOME FAILED');
  process.exit(fine ? 0 : 1);
}

const SIZES = sizesFrom(process.argv.slice(2), 'ipad,phone');
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });

/** This game's done screen, with this squishy and `again` things to look at again; the moon stays. */
async function doneScreen(id, squishy, again, size) {
  // a save of its own: the moon comes once a game, so pages sharing one would miss her
  const page = await (await browser.createBrowserContext()).newPage();
  page.on('pageerror', e => ok(`${id}: no page errors`, false, e.message));
  await page.setViewport(viewportFor(size));
  if (process.env.THEME) await setTheme(page, process.env.THEME);
  await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
  // the two things luck decides, served decided
  const roll = { usual: 0.99, rare: 0.1, 'super-rare': 0 }[squishy];
  const change = [
    [/engine\/squishies\.ts/, /const roll = rand\(\);/, `const roll = ${roll};`],
    [/DoneScreen\/DoneScreen\.tsx/, /const leave = \(\) ?=> \{/, 'const leave = () => { return;']
  ];
  await page.setRequestInterception(true);
  page.on('request', async req => {
    const one = change.find(([file]) => file.test(req.url()));
    if (!one) return req.continue();
    const code = await (await fetch(req.url())).text();
    if (!one[1].test(code)) throw new Error(`${req.url()} reads differently: this check can't decide it`);
    return req.respond({ status: 200, contentType: 'text/javascript', body: code.replace(one[1], one[2]) });
  });
  const { grade, result } = RESULTS[id];
  const home = `http://localhost:${port}/`;
  await page.goto(home, { waitUntil: 'networkidle0' });
  await page.evaluate(g => {
    localStorage.clear();
    localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ selectedGrade: g }));
  }, grade);
  await page.goto(home, { waitUntil: 'networkidle0' });
  await shortPlays(page, 1);
  // one round, for a game that deals its own number of them too
  await page.evaluate(async i => {
    const game = (await import('/src/apps/reading/games/index.ts')).GAMES.find(g => g.id === i);
    if (!game) return;
    const deal = game.makeRounds;
    game.makeRounds = o => deal(o).slice(0, 1);
    if (game.playSize) game.playSize = () => 1;
  }, id);
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(300);
  if (id === 'lesson') await (await lessonCard(page, 0)).click();
  else {
    const title = await page.evaluate(async i => (await import('/src/apps/reading/games/index.ts')).GAMES.find(g => g.id === i).title, id);
    for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes(title)) { await t.evaluate(e => e.click()); break; }
  }
  await startGame(page);
  await wait(300);
  await page.evaluate(async (make, again) => {
    const from = document.querySelector('[data-shot="stage"]');
    let api = null;
    for (const el of from.querySelectorAll('*')) {
      for (let f = el[Object.keys(el).find(k => k.startsWith('__reactFiber'))]; f && !api; f = f.return) if (f.memoizedProps?.api?.report) api = f.memoizedProps.api;
      if (api) break;
    }
    if (make) api.report(await (0, eval)(`(${make})`)(again), { firstTry: 10, asked: 10, stars: 3 });
    api.answer({ correct: true });
  }, result ?? null, again);
  if (!(await seen(page, 'shell-reward', 20000))) {
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${id}-stuck.png` });
    throw new Error(`${id}: its play never ended`);
  }
  if (!(await seen(page, 'moon-visit', 15000))) throw new Error(`${id}: the moon never came`);
  return page;
}

/** Reads the screen as it stands: what hangs off it, and what the moon is over. */
const read = page =>
  page.evaluate(() => {
    for (const a of document.getAnimations()) { const { iterations, endTime } = a.effect.getComputedTiming(); if (iterations !== Infinity) a.currentTime = endTime; }
    const screen = document.querySelector('[data-shot="shell-reward"]');
    const moon = document.querySelector('[data-shot="moon-visit"]').getBoundingClientRect();
    const panel = screen.firstElementChild.getBoundingClientRect();
    const scrolls = e => { for (let p = e.parentElement; p && p !== screen.parentElement; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p; return null; };
    const buttons = [...screen.querySelectorAll('button')];
    const low = buttons.filter(b => !scrolls(b)).map(b => ({ name: (b.getAttribute('aria-label') ?? b.textContent).trim(), bottom: Math.round(b.getBoundingClientRect().bottom) })).sort((a, b) => b.bottom - a.bottom)[0];
    const under = new Set();
    const over = (r, name) => { if (r.width > 0 && r.left < moon.right - 1 && r.right > moon.left + 1 && r.top < moon.bottom - 1 && r.bottom > moon.top + 1) under.add(name.trim().replace(/\s+/g, ' ').slice(0, 40)); };
    buttons.forEach(b => over(b.getBoundingClientRect(), `button "${b.getAttribute('aria-label') ?? b.textContent}"`));
    const words = document.createTreeWalker(screen, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) {
      const n = words.currentNode;
      if (!n.textContent.trim()) continue;
      const box = scrolls(n.parentElement)?.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (!box || (r.bottom > box.top && r.top < box.bottom)) over(r, `"${n.textContent}"`);
    }
    return { low, foot: Math.round(Math.min(panel.bottom, innerHeight)), panel: Math.round(panel.bottom), under: [...under], gone: moon.right > innerWidth + 1 || moon.left < -1 || moon.top < -1 };
  });

for (const id of Object.keys(RESULTS).filter(partOf)) {
  const own = Boolean(RESULTS[id].result);
  await Promise.all([['usual', 0], ['rare', 0], ['super-rare', 0], ...(own ? [['usual', 4]] : [])].map(async ([squishy, again]) => {
    const off = [], covered = [];
    // a phone's page is a page of its own: turning an iPad's into one reloads it
    for (const sizes of [SIZES.filter(s => !s.phone), SIZES.filter(s => s.phone)].filter(s => s.length)) {
    const page = await doneScreen(id, squishy, again, sizes[0]);
    await wait(500);
    for (const size of sizes) {
      await page.setViewport(viewportFor(size));
      await wait(350);
      const { low, foot, panel, under, gone } = await read(page);
      const name = `${size.width}×${size.height}`;
      // clear of the panel's foot, not on it
      const most = (size.phone ? panel : foot) - 8;
      if (low.bottom > most) off.push(`${name}: "${low.name}" ends at ${low.bottom}, wanted ${most} at most`);
      if (under.length || gone) covered.push(`${name}: ${gone ? 'off the screen' : under.join(', ')}`);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${id}-${squishy}${again ? '-again' : ''}-${size.width}x${size.height}.png` });
    }
    await page.close();
    }
    const which = `${id}, a ${squishy} squishy${again ? `, ${again} to look at again` : ''}`;
    ok(`${which}: every button is on the screen`, !off.length, off.join('; '));
    ok(`${which}: the moon covers no words and no button`, !covered.length, covered.join('; '));
  }));
}
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
