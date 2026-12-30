#!/usr/bin/env node
// The layout audit (DES-10): at the four iPad sizes, visits Grade Select
// (DES-9c), the library, the teacher's cheat sheet past the grown-up gate
// (CUR-8: its buttons, and nothing wider than its window at each grade),
// this week's words beside it (CUR-9, the same),
// every game's start screen and first round, the
// first question of every lesson of one grade, and Lesson 1's done screen,
// played through (DES-22d), and reports:
//   - more than one Luna on a screen (DES-12);
//   - anything that scrolls on a game or lesson screen (nothing may, mid-round),
//     or runs past the screen: the shell clips what overflows, so a stage too
//     tall for the screen is cut off rather than scrolled;
//   - on the library, whether the next lesson shows without
//     scrolling, and Play Shelf titles that sit on their pictures (since
//     DES-21 a failure: every game is a kit Tile, its name under its picture);
//   - tap targets that overlap, are under their target role (48px chrome, 64px
//     an answer, `data-shot="lesson-choice"`), or sit in the 16px band at the
//     screen's sides and bottom. The header's buttons are left out: they sit
//     8px from the top, as on the boards. So is the bottom band on the
//     library, which scrolls: a card at the fold isn't hugging the edge;
//   - a pressable card that clips what runs past it (a kit Tile: the Play
//     Shelf, Grade Select, this week's words) with words or a chip running
//     past its edge, so cut off (BUG-37: "about 15 min" on the iPad mini).
//     Its picture is left out (aria-hidden): a drawing may be cropped on
//     purpose. So is anything clipped away for a screen reader alone.
// Lessons open in order (PRG-7), so before the lessons it marks every lesson
// of the grade done, which keeps them all open. 3rd & 4th (grade 3, GAME-11)
// has no lessons: no next lesson to find, and no lesson or done screen; and
//
//   node .claude/skills/know-how/layout-audit.mjs [port=5199] [grade=0|1|2|3]
//
// A game still being built isn't on the shelf (src/dev/unfinished.ts): add
// `game=sentence-bakery` to look at only its start page and first round.
//
// OPS-21: the sizes run at once, each on its own page, and each size's report
// says how many screens it checked. Playing Lesson 1 through, a choice counts
// as answered as soon as it shows wrong or right, so a wrong one costs a
// moment, not an 8-second wait (Kindergarten took 26 minutes before).
//
// It needs Vite already running on the port (5199 is Claude's; 5173 is Alex's).
// Exits 1 on any problem outside a game's stage, or anything that scrolls
// mid-round. Problems inside the stage (`data-shot="stage"`: the games' and
// lessons' own pieces) are listed but don't fail: they belong to DES-22b/c,
// DES-23 and GAME-3.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { sizesFrom, viewportFor } from '../../../scripts/ui/sizes.mjs';
import { allLessonCards, lessonCard, lessonCount, startGame } from './library.mjs';

// DES-32: `sizes=phone` (or `ipad,phone,big`, …) from scripts/ui/sizes.mjs;
// the four iPads without it. A phone turned sideways may scroll (its scrolling
// is listed, not failed), but nothing may be cut off.
const positional = process.argv.slice(2).filter(a => !a.includes('='));
const port = positional[0] ?? '5199';
const grade = Number(positional[1] ?? 0);
const GRADE_IDS = ['kindergarten', 'grade1', 'grade2', 'grade34'];
const GRADE_NAMES = ['K', '1st', '2nd', '3rd & 4th'];
if (!GRADE_IDS[grade]) throw new Error(`grade ${positional[1]}: use 0 (K), 1, 2 or 3 (3rd & 4th)`);
const url = `http://localhost:${port}/`;
const unfinished = process.argv.find(a => a.startsWith('game='))?.slice(5);
const SIZES = sizesFrom(process.argv);
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));

/**
 * In the page: what this screen gets wrong, each marked as in the stage or not.
 * `within`: a window's selector, so only its own tap targets count, not the
 * screen dimmed behind it.
 */
function audit({ screen, midRound, scrolls = false, within = null, must = null, mayScroll = false }) {
  const W = innerWidth;
  const H = innerHeight;
  const name = el =>
    (el.getAttribute('data-shot') || el.getAttribute('aria-label') || el.textContent || el.tagName)
      .toString()
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 28);
  const visible = el => {
    const b = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && b.bottom > 0 && b.top < H;
  };
  const inStage = el => Boolean(el.closest('[data-shot="stage"]'));
  const problems = [];
  const add = (el, text) => problems.push({ text, stage: el ? inStage(el) : false });

  // DES-32: the screen's main action (Start, the done screen's buttons) is on
  // screen as it opens, without scrolling: on a phone the done screen's
  // "Next lesson" was below the fold
  if (must) {
    for (const el of document.querySelectorAll(must)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 && b.height === 0) continue;
      if (b.top < -1 || b.left < -1 || b.bottom > H + 1 || b.right > W + 1)
        problems.push({ text: `off screen: ${name(el)} at ${Math.round(b.left)},${Math.round(b.top)}–${Math.round(b.right)},${Math.round(b.bottom)}`, stage: false });
    }
  }

  if (midRound) {
    for (const el of document.querySelectorAll('*')) {
      const s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1)
        problems.push({ text: `scrolls: ${name(el)} by ${el.scrollHeight - el.clientHeight}px`, stage: mayScroll, scroll: true });
    }
    if (document.scrollingElement.scrollHeight > H + 1)
      problems.push({ text: `scrolls: the page by ${document.scrollingElement.scrollHeight - H}px`, stage: mayScroll, scroll: true });
    const shown = ['shell-play', 'stage', 'shell-reward'].map(n => document.querySelector(`[data-shot="${n}"]`)).filter(Boolean);
    // a how-to step's pieces only show (GAME-18a): inert, they can't be tapped
    const taps = [...document.querySelectorAll('button, [role="button"]')].filter(visible).filter(el => !el.closest('[inert]'));
    for (const el of [...shown, ...taps]) {
      const b = el.getBoundingClientRect();
      if (b.bottom > H + 1 || b.right > W + 1)
        // a game's own piece can come in from off screen (Bubble Sounds' bubbles rise from below)
        problems.push({ text: `cut off: ${name(el)} runs to ${Math.round(b.right)},${Math.round(b.bottom)}`, stage: el.matches('[data-shot="stage"]') ? false : inStage(el) });
    }
  }

  const taps = [...(within ? document.querySelector(within) : document).querySelectorAll('button, a[href], [role="button"], input, select')]
    .filter(visible)
    .filter(el => !el.closest('[inert]'));
  for (const el of taps) {
    const b = el.getBoundingClientRect();
    const answer = el.matches('[data-shot="lesson-choice"]');
    const min = answer ? 64 : 48;
    // a word in a sentence is only as wide as itself, its tap area an
    // invisible ::before reaching past it (CUR-26): the target is the wider
    const reach = parseFloat(getComputedStyle(el, '::before').width) || 0;
    if (Math.max(b.width, reach) < min - 0.5 || b.height < min - 0.5)
      add(el, `small: ${name(el)} ${Math.round(b.width)}×${Math.round(b.height)}${answer ? ' (an answer)' : ''}`);
    // only what's wholly on screen: a list running off the bottom isn't hugging the edge
    if (!el.closest('header') && b.bottom <= H && (b.left < 16 || b.right > W - 16 || (!scrolls && b.bottom > H - 16)))
      add(el, `near the edge: ${name(el)} at ${Math.round(b.left)},${Math.round(b.top)}–${Math.round(b.right)},${Math.round(b.bottom)}`);
  }
  for (let i = 0; i < taps.length; i++)
    for (let j = i + 1; j < taps.length; j++) {
      if (taps[i].contains(taps[j]) || taps[j].contains(taps[i])) continue;
      const a = taps[i].getBoundingClientRect();
      const c = taps[j].getBoundingClientRect();
      if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2)
        add(taps[i], `overlapping: ${name(taps[i])} × ${name(taps[j])}`);
    }

  // BUG-37: a card that clips (a Tile) cuts off whatever runs past its edge,
  // and nothing above catches it: the card itself is on screen. Every card on
  // the page counts, not only what's in view, since the library scrolls. One
  // line per card for the outermost piece past its edge (a chip, not also its
  // words), named by the card's first line of words.
  const words = el => (el.getAttribute('aria-label') || el.innerText.trim().split('\n')[0] || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 28);
  const cards = [...(within ? document.querySelector(within) : document).querySelectorAll('button, [role="button"]')].filter(el => {
    const b = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && /(hidden|clip)/.test(s.overflowX + s.overflowY);
  });
  for (const card of cards) {
    const b = card.getBoundingClientRect();
    // inside its border: the edge a child is cut off at
    const left = b.left + card.clientLeft;
    const top = b.top + card.clientTop;
    const right = left + card.clientWidth;
    const bottom = top + card.clientHeight;
    const past = [];
    for (const el of card.querySelectorAll('*')) {
      if (el.closest('[aria-hidden="true"]') || past.some(p => p.contains(el))) continue;
      // clipped away for a screen reader alone (a phone's "about", DES-32a)
      let hidden = false;
      for (let up = el; up && up !== card && !hidden; up = up.parentElement) hidden = getComputedStyle(up).clipPath !== 'none';
      if (hidden) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const by = Math.max(left - r.left, r.right - right, top - r.top, r.bottom - bottom);
      if (by > 1) {
        past.push(el);
        add(el, `past its card's edge: "${words(el)}" by ${Math.round(by)}px in "${words(card)}"`);
      }
    }
  }

  // one Luna per screen (DES-12): the kit's Luna (her root carries data-mood),
  // and no second one beside her. The milestone moon also
  // has moods, and her visit is meant to share the screen with Luna.
  const lunas = [...document.querySelectorAll('[data-mood]')].filter(el => visible(el) && !el.closest('[data-shot="moon-visit"]')).length;
  if (lunas > 1) problems.push({ text: `${lunas} Lunas on one screen`, stage: false });
  return { screen, problems };
}

/** In the page: the library's first screenful, and the Play Shelf's titles. */
function library() {
  const H = innerHeight;
  const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  const whole = el => {
    if (!el) return 'missing';
    const b = el.getBoundingClientRect();
    return b.top >= header - 1 && b.bottom <= H + 1 ? null : `cut off at ${Math.round(b.top)}–${Math.round(b.bottom)}`;
  };
  const rug = [...document.querySelectorAll('[data-shot="game-tile"]')]
    .filter(t => {
      const title = t.querySelector('[data-shot="tile-title"]').getBoundingClientRect();
      // the drawn pieces of the tile's scenery (its first child), not its whole box
      return [...t.firstElementChild.querySelectorAll('*')]
        .map(el => el.getBoundingClientRect())
        .some(p => p.width > 0 && Math.min(title.right, p.right) - Math.max(title.left, p.left) > 2 && Math.min(title.bottom, p.bottom) - Math.max(title.top, p.top) > 2);
    })
    .map(t => t.querySelector('[data-shot="tile-title"]').textContent.trim());
  // the lesson up next (its skill is the one open, CUR-7)
  const next = document.querySelector('[data-shot="lesson-tile"]:not([data-state~="done"]):not([data-state~="locked"])');
  return { nextLesson: whole(next), rug };
}

// OPS-21: each size runs in its own Chrome, all at once, and its report is
// printed in the sizes' order when all are done: the same screens, in a
// fraction of the time (Alex, 2026-12-14: Kindergarten took 26 minutes).
// One page per Chrome, so each is the page in front: four pages in one
// Chrome left three in the background, slowed until a call timed out. The
// switches keep a page that Chrome counts as hidden running at full speed.
async function auditSize(size) {
  const out = [];
  let failing = 0;
  const { width, height } = size;
  const mayScroll = size.set === 'phone-landscape';
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: [
      '--mute-audio',
      '--autoplay-policy=no-user-gesture-required',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding'
    ]
  });
  // a crash in one size would leave the others' browsers running (2026-12-26)
  process.on('exit', () => browser.process()?.kill());
  const page = await browser.newPage();
  await page.setViewport(viewportFor(size));
  // the macOS voice stays quiet if a line ever falls back to it
  await page.evaluateOnNewDocument(() => {
    window.speechSynthesis.speak = () => {};
  });
  if (unfinished) {
    await page.evaluateOnNewDocument(g => localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ selectedGrade: g })), GRADE_IDS[grade]);
    await page.goto(`${url}?game=${unfinished}`, { waitUntil: 'networkidle0' });
    await page.click(at('open-reading'));
    const go = `${at('own-start')} [data-shot$="-go"]`;
    await page.waitForSelector(go);
    await wait(900);
    const screens = [await page.evaluate(audit, { screen: `${unfinished}, start`, midRound: true, must: go })];
    await startGame(page); // past how to play, which comes first
    await wait(1200);
    screens.push(await page.evaluate(audit, { screen: `${unfinished}, round 1`, midRound: true, mayScroll }));
    await browser.close();
    out.push(`\n=== ${width}×${height}, grade ${GRADE_NAMES[grade]}`);
    for (const { screen, problems } of screens) {
      failing += problems.filter(p => !p.stage).length;
      out.push(`${problems.some(p => !p.stage) ? '❌' : problems.length ? '  ' : '✅'} ${screen}`, ...problems.map(p => `     ${p.stage ? '(stage) ' : ''}${p.text}`));
    }
    return { out, failing };
  }
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  await wait(500);
  const results = [await page.evaluate(audit, { screen: 'Grade Select', midRound: false })];
  await (await page.$$(at('grade-card')))[grade].click();
  await page.waitForSelector(at('hub'));
  await wait(900);

  results.push(await page.evaluate(audit, { screen: 'library', midRound: false, scrolls: true }));
  const lib = await page.evaluate(library);
  // what the grade has (GAME-11: 3rd & 4th has no lessons, and no games yet)
  const has = await page.evaluate(async g => {
    const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
    const { gamesFor } = await import('/src/apps/reading/games/index.ts');
    return { lessons: lessonsFor(g).length, games: gamesFor(g).length };
  }, GRADE_IDS[grade]);

  // the teacher's cheat sheet (CUR-8), past the grown-up gate: its own buttons,
  // and at each grade, nothing wider than its window (it scrolls down: it's
  // for grown-ups, not mid-round)
  const gear = await (await page.$(at('open-settings'))).boundingBox();
  await page.mouse.move(gear.x + gear.width / 2, gear.y + gear.height / 2);
  await page.mouse.down();
  await wait(2300);
  await page.mouse.up();
  await page.waitForSelector(at('settings'));
  await page.click(at('open-teaches'));
  await page.waitForSelector(at('teaches'));
  await wait(500);
  const sheet = await page.evaluate(audit, { screen: 'cheat sheet', midRound: false, scrolls: true, within: at('teaches') });
  // the list and the panel scroll on their own (DES-38), so each is measured
  // too, with the grade's first game and then its first lesson tapped; on a
  // narrow screen the panel shows alone once a row is tapped, and goes back
  const past = async (id, what) => {
    for (const part of ['teaches', 'sheet-list', 'sheet-panel']) {
      const wide = await page.$eval(at(part), el => (el.offsetParent === null ? 0 : el.scrollWidth - el.clientWidth));
      if (wide > 1) sheet.problems.push({ text: `runs past its ${part === 'teaches' ? 'window' : part}: ${id}, ${what}, by ${wide}px`, stage: false });
    }
  };
  for (const id of GRADE_IDS) {
    await page.click(at(`sheet-grade-${id}`));
    await wait(300);
    for (const [what, row] of [['its first game', '[data-game]'], ['its first lesson', '[data-lesson]']]) {
      const tap = await page.$(`${at('sheet-list')} ${row}`);
      if (!tap) continue;
      await tap.click();
      await wait(200);
      await past(id, what);
      const back = await page.$(at('sheet-to-list'));
      if (await back.evaluate(el => el.offsetParent !== null)) {
        await back.click();
        await wait(200);
      }
    }
  }
  results.push(sheet);
  // this week's words (CUR-9), from Settings the same way: its buttons and word
  // tiles, and at each grade's words, nothing wider than its window
  await page.click(at('sheet-back'));
  await page.waitForSelector(at('settings'));
  await page.click(at('open-week-words'));
  await page.waitForSelector(at('week-words'));
  await wait(500);
  const picker = await page.evaluate(audit, { screen: 'week words', midRound: false, scrolls: true, within: at('week-words') });
  for (const id of ['kindergarten', 'grade1', 'grade2']) {
    await page.click(at(`week-grade-${id}`));
    await wait(300);
    const wide = await page.$eval(at('week-words'), el => el.scrollWidth - el.clientWidth);
    if (wide > 1) picker.problems.push({ text: `runs past its window: ${id} by ${wide}px`, stage: false });
  }
  results.push(picker);
  await page.click(at('modal-close'));
  await page.waitForSelector(at('week-words'), { hidden: true });
  await wait(400);

  const open = async (shot, i) => openCard((await page.$$(at(shot)))[i]);
  const openCard = async el => {
    await el.evaluate(e => e.scrollIntoView({ block: 'center' }));
    await el.click();
    await page.waitForSelector(at('shell-intro'));
    await wait(700);
  };
  // a game's own start screen (GAME-10a, GAME-12a) has its own Start button,
  // its data-shot ending in "-go" (race-go, quest-go), in place of the shell's
  const PLAY = `${at('play')}, ${at('own-start')} [data-shot$="-go"]`;
  const play = async (title = '') => {
    await page.click(PLAY);
    await page.waitForSelector(`${at('shell-play')}, ${at('howto-opening')}`);
    // the page before the steps (GAME-20): it mustn't scroll either
    if (await page.$(at('howto-opening'))) {
      await wait(600);
      results.push(await page.evaluate(audit, {
        screen: `${title}, learn how to play first`,
        midRound: true,
        must: [at('howto-line'), at('howto-skip'), at('howto-begin')].join(', ')
      }));
      await page.click(at('howto-begin'));
      await page.waitForSelector(at('howto'));
    }
    // how to play (GAME-18a): each step as a screen that mustn't scroll, then Skip
    if (await page.$(at('howto'))) {
      const steps = (await page.$$(at('howto-section'))).length;
      for (let i = 0; i < steps; i++) {
        if (i > 0) await page.click(at('howto-next'));
        await wait(600);
        const step = await page.evaluate(audit, {
          screen: `${title}, how to play ${i + 1}`,
          midRound: true,
          must: [at('howto-section'), at('howto-skip'), at('howto-back'), at('howto-next')].join(', ')
        });
        // its stage clips what doesn't fit (a turn's chip under the river was
        // cut off on the 1024 iPad): every piece of the step inside it
        const cut = await page.evaluate(() => {
          const stage = document.querySelector('[data-shot="howto-stage"]');
          const s = stage.getBoundingClientRect();
          return [...stage.querySelectorAll('*')]
            .filter(el => !(el instanceof SVGElement) || el instanceof SVGSVGElement)
            .map(el => [el, el.getBoundingClientRect()])
            .filter(([, b]) => b.height > 0 && (b.top < s.top - 1 || b.bottom > s.bottom + 1 || b.left < s.left - 1 || b.right > s.right + 1))
            .map(([el, b]) => `${el.dataset.shot ?? el.getAttribute('class')?.split('_')[1] ?? el.tagName.toLowerCase()} at ${Math.round(b.top - s.top)}–${Math.round(b.bottom - s.top)} of ${Math.round(s.height)}`);
        });
        for (const piece of cut.slice(0, 3)) step.problems.push({ text: `cut off in the step's stage: ${piece}`, stage: false });
        results.push(step);
      }
      await (await page.$$(at('howto-section')))[0].click();
      await wait(200);
      await page.click(at('howto-skip'));
    }
    await page.waitForSelector(at('shell-play'));
    await wait(1200);
  };
  const back = async () => {
    await page.click(at('shell-back'));
    await page.waitForSelector(at('hub'));
    await wait(400);
  };

  const games = await page.$$eval(`${at('game-tile')} ${at('tile-title')}`, els => els.map(el => el.textContent.trim()));
  for (const [i, title] of games.entries()) {
    await open('game-tile', i);
    results.push(await page.evaluate(audit, { screen: `${title}, start`, midRound: false, must: PLAY }));
    // the power-up key (GAME-17), opened from the start page, then shut
    if (await page.$(at('key-open-start'))) {
      await page.click(at('key-open-start'));
      await page.waitForSelector(at('key-table'));
      await wait(500);
      // a window that may scroll, as the week words' does: only its own taps
      // count, and its close and first row are on screen as it opens
      results.push(await page.evaluate(audit, {
        screen: `${title}, power-up key`,
        midRound: false,
        scrolls: true,
        within: at('key-table'),
        must: `${at('key-table')} ${at('modal-close')}, ${at('key-table')} li:first-child ${at('key-row')}`
      }));
      await page.click(`${at('key-table')} ${at('modal-close')}`);
      await page.waitForSelector(at('key-table'), { hidden: true });
      await wait(300);
    }
    await play(title);
    results.push(await page.evaluate(audit, { screen: `${title}, round 1`, midRound: true, mayScroll }));
    await back();
  }
  // Lessons open in order (PRG-7), so a fresh save opens only the first. Mark
  // every lesson of this grade done (done lessons stay open), then come back
  // in from home, so each one can be visited.
  await page.evaluate(async g => {
    const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
    const key = 'ms_luna_learning_progress_v1';
    const saved = JSON.parse(localStorage.getItem(key));
    saved.completedLessons = lessonsFor(g).map(l => l.lesson.id);
    localStorage.setItem(key, JSON.stringify(saved));
  }, GRADE_IDS[grade]);
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(400);
  // one skill's lessons show at a time (CUR-7): library.mjs opens each one's skill
  const lessons = await lessonCount(page);
  const locked = (await allLessonCards(page, el => el.getAttribute('data-state') ?? '')).filter(s => /\blocked\b/.test(s)).length;
  if (locked) throw new Error(`${locked} lesson(s) still locked after marking every lesson done`);
  for (let i = 0; i < lessons; i++) {
    await openCard(await lessonCard(page, i));
    if (i === 0) results.push(await page.evaluate(audit, { screen: 'Lesson 1, start', midRound: false, must: at('play') }));
    await play();
    results.push(await page.evaluate(audit, { screen: `Lesson ${i + 1}, question 1`, midRound: true, mayScroll }));
    await back();
  }

  // the done screen (DES-22d): Lesson 1 played through, each choice tried in
  // turn until the round moves on (as lesson-order-check.mjs does); a grade
  // with no lessons has none (GAME-11)
  if (lessons > 0) {
    await openCard(await lessonCard(page, 0));
    await play();
    const shownNow = sel => page.evaluate(q => !!document.querySelector(q), sel);
    const round = () => page.evaluate(() => document.querySelector('[data-shot="round-pips"]')?.getAttribute('aria-label') ?? null);
    for (let guard = 0; guard < 40 && !(await shownNow(at('shell-reward'))); guard++) {
      const now = await round();
      const count = (await page.$$(at('lesson-choice'))).length;
      let moved = false;
      for (let c = 0; c < count && !moved; c++) {
        // OPS-21: tap until the tap registers (a tap while Luna says the last
        // choice's name is ignored), then go by what the choice says: wrong
        // is the next choice at once, not an 8-second wait for a round that
        // a wrong answer never moves; right waits for the round to move
        let answered = '';
        for (let t = 0; t < 40 && !answered && !moved; t++) {
          const choice = (await page.$$(at('lesson-choice')))[c];
          if (!choice) break;
          if (t % 3 === 0) await choice.click().catch(() => {});
          await wait(150);
          const state = await choice.evaluate(el => el.getAttribute('data-state') ?? '').catch(() => '');
          answered = /\bwrong\b/.test(state) ? 'wrong' : /\bright\b/.test(state) ? 'right' : '';
          moved = (await shownNow(`${at('win-garden')}, ${at('shell-reward')}`)) || (await round()) !== now;
        }
        for (let t = 0; t < 40 && answered === 'right' && !moved; t++) {
          await wait(200);
          moved = (await shownNow(`${at('win-garden')}, ${at('shell-reward')}`)) || (await round()) !== now;
        }
      }
      for (let t = 0; t < 60 && !(await shownNow(at('shell-reward'))) && (await round()) === now; t++) await wait(200);
    }
    await wait(1500);
    results.push(
      (await shownNow(at('shell-reward')))
        ? await page.evaluate(audit, { screen: 'Lesson 1, done screen', midRound: true, mayScroll, must: `${at('shell-reward')} button` })
        : { screen: 'Lesson 1, done screen', problems: [{ text: 'never reached it', stage: false }] }
    );
  }
  if (lessons !== has.lessons) results.push({ screen: 'library', problems: [{ text: `${lessons} lessons on it, ${has.lessons} in lessonsFor`, stage: false }] });

  out.push(`\n=== ${width}×${height}, grade ${GRADE_NAMES[grade]}`);
  // a grade with no lessons has no next lesson (GAME-11); one that shows anyway is a problem
  const libraryProblems = [
    has.lessons ? lib.nextLesson && `next lesson ${lib.nextLesson}` : lib.nextLesson !== 'missing' && 'a next lesson at a grade with none',
    lib.rug.length && `Play Shelf titles on their pictures: ${lib.rug.join(', ')}`
  ].filter(Boolean);
  failing += libraryProblems.length;
  const fine = has.lessons ? 'the next lesson shows without scrolling' : 'no lessons, so no next lesson';
  out.push(`${libraryProblems.length ? '❌' : '✅'} library: ${libraryProblems.join('; ') || fine}`);
  // OPS-21: how many screens it looked at, so a faster run is seen to cover the same
  out.push(`   ${new Set(results.map(r => r.screen)).size} screens checked: ${has.games} games, ${has.lessons} lessons${has.lessons ? ', and Lesson 1 played to its done screen' : ''}`);
  for (const r of results) {
    const hard = r.problems.filter(p => !p.stage);
    const soft = r.problems.filter(p => p.stage);
    failing += hard.length;
    if (!hard.length && !soft.length) continue;
    out.push(`${hard.length ? '❌' : '  '} ${r.screen}`);
    for (const p of hard) out.push(`     ${p.text}`);
    for (const p of soft) out.push(`     (stage) ${p.text}`);
  }
  await browser.close();
  return { out, failing };
}

const started = Date.now();
const reports = await Promise.all(SIZES.map(auditSize));
let failing = 0;
for (const r of reports) {
  console.log(r.out.join('\n'));
  failing += r.failing;
}
console.log(`\n(${SIZES.length} sizes at once, in ${Math.round((Date.now() - started) / 1000)}s)`);

console.log(
  failing
    ? `\n❌ ${failing} problem(s) outside the games' stages, or something scrolls mid-round.`
    : '\n✅ Outside the stages: no scrolling mid-round, no overlaps, no small or edge-hugging targets, nothing past its card\'s edge, and one Luna per screen. (stage) lines are for DES-22b/c, DES-23 and GAME-3.'
);
process.exit(failing ? 1 : 0);
