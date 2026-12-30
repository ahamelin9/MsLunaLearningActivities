#!/usr/bin/env node
// Full-screen check (DES-34): the header's full-screen button.
//
//   node .claude/skills/know-how/fullscreen-check.mjs [port=5199]
//
// Needs Vite already running on the port (5199 is Claude's; 5173 is Alex's).
// From a save at 1st grade (so a game's header has its countdown too):
//   - at a laptop (1366×650) and the whiteboard (1920×970): the button is on
//     the home screen (just before day/night), the library and a game (after
//     the rounds bar, before Again); a tap fills the screen with the page
//     (`document.fullscreenElement` is <html>) and turns its label and icon to
//     "Leave full screen"; a second tap leaves, and so does
//     `document.exitFullscreen()`, standing in for Esc, with the button
//     following each time; full screen stays on from home to the library to
//     a game;
//   - on each of those headers no two controls overlap, each is at least
//     48px and on screen, and what sits after the button (day/night and the
//     apple, the stars, Again and the countdown) is where it is with the
//     button taken out, so only what's before it gives way;
//   - at the iPad mini (744×1133) the button is a square icon with no words;
//   - at iPad landscape with only Safari's webkit forms (the unprefixed API
//     and its event taken away before the page loads, as on an iPad before
//     iPadOS 16.4): the button shows, fills and leaves, and follows
//     `webkitExitFullscreen()`;
//   - at an iPhone (390×660) with full screen unsupported (`fullscreenEnabled`
//     false before the page loads): no button on home, the library or a game,
//     and the status bar has only day/night and the apple.
// It fails on a header with no button, a button that doesn't change with the
// page (its label or icon left behind after a tap or Esc), one shown where
// the browser can't, or one that moves or overlaps the header's other
// controls. Safari's own exit control on a real iPad can't be checked here.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { sizesFrom, viewportFor } from '../../../scripts/ui/sizes.mjs';

const port = process.argv.slice(2).find(a => /^\d+$/.test(a)) ?? '5199';
const url = `http://localhost:${port}/`;
const KEY = 'ms_luna_learning_progress_v1';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`);
};
const SIZES = sizesFrom(['sizes=ipad,phone,big']);
const size = width => SIZES.find(s => s.width === width);
const BUTTON = at('full-screen');

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']
});

/** A fresh page at a size, from a save at 1st grade; `before` runs before the app loads. */
async function fresh(s, before) {
  const page = await browser.newPage();
  await page.setViewport(viewportFor(s));
  await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
  if (before) await page.evaluateOnNewDocument(before);
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(key => {
    localStorage.clear();
    localStorage.setItem(key, JSON.stringify({ selectedGrade: 'grade1' }));
  }, KEY);
  await page.goto(url, { waitUntil: 'networkidle0' });
  await wait(800);
  return page;
}

const toLibrary = async page => {
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(900);
};
// the first game on the Play Shelf, into its first round
const toGame = async page => {
  const tile = (await page.$$(at('game-tile')))[0];
  await tile.evaluate(e => e.scrollIntoView({ block: 'center' }));
  await tile.click();
  await page.waitForSelector(at('shell-intro'));
  await wait(700);
  await page.click(at('play'));
  await page.waitForSelector(at('shell-play'));
  await wait(1500);
};

/** The button as it stands: its label, its icon's drawing, and the page's full screen. */
const state = page => page.evaluate(sel => {
  const b = document.querySelector(sel);
  const d = document;
  return {
    shown: Boolean(b),
    label: b?.getAttribute('aria-label') ?? null,
    icon: b?.querySelector('svg')?.innerHTML ?? null,
    full: (d.fullscreenElement ?? d.webkitFullscreenElement ?? null) === d.documentElement
  };
}, BUTTON);

/** Runs `act`, then waits for the page's full screen to become `want` (and a frame for the button). */
async function until(page, want, act) {
  await act();
  for (let i = 0; i < 40; i++) {
    const s = await state(page);
    if (s.full === want) {
      await wait(150);
      return state(page);
    }
    await wait(50);
  }
  return state(page);
}
const tap = page => page.click(BUTTON);
const esc = page => page.evaluate(() => document.exitFullscreen());

/**
 * In the page: the header's controls (buttons, the rounds bar, the countdown),
 * which overlap, which are small or off screen, and where the ones after the
 * full-screen button sit with it and with it taken out.
 */
function header({ sel, after }) {
  const button = document.querySelector(sel);
  const bar = button?.closest('header');
  if (!bar) return { found: false };
  const name = el => el.getAttribute('data-shot') || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 20);
  const controls = [...bar.querySelectorAll('button, [data-shot="round-pips"], [data-shot="countdown-pie"]')]
    .filter(el => !el.parentElement.closest('button') && el.getBoundingClientRect().width > 0);
  const box = el => el.getBoundingClientRect();
  const overlaps = [];
  for (let i = 0; i < controls.length; i++)
    for (let j = i + 1; j < controls.length; j++) {
      if (controls[i].contains(controls[j]) || controls[j].contains(controls[i])) continue;
      const a = box(controls[i]), c = box(controls[j]);
      if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1)
        overlaps.push(`${name(controls[i])} × ${name(controls[j])}`);
    }
  const small = controls.filter(el => el.tagName === 'BUTTON' && (box(el).width < 47.5 || box(el).height < 47.5)).map(name);
  const off = controls.filter(el => box(el).left < 0 || box(el).right > innerWidth || box(el).top < 0).map(name);
  // order along the bar
  const xs = controls.map(el => ({ name: name(el), x: Math.round(box(el).left) })).sort((p, q) => p.x - q.x).map(p => p.name);
  // the controls after the button, with it and without it
  const later = controls.filter(el => box(el).left >= box(button).right - 1);
  const where = () => later.map(el => `${name(el)}@${Math.round(box(el).left)}`).join(' ');
  const withIt = where();
  button.style.display = 'none';
  const without = where();
  button.style.display = '';
  return { found: true, overlaps, small, off, order: xs, later: later.map(name), after, withIt, without };
}

/** The header steps for one screen: in place, nothing overlapping, the rest where it was. */
async function checkHeader(page, where, expect) {
  const h = await page.evaluate(header, { sel: BUTTON });
  if (!h.found) return ok(`${where}: the button sits in a header`, false, 'no button or no header');
  const i = h.order.indexOf('full-screen');
  ok(`${where}: the button is ${expect.text}`, expect.test(h.order, i), h.order.join(' · '));
  ok(`${where}: no two header controls overlap, each is 48px or more and on screen`,
    !h.overlaps.length && !h.small.length && !h.off.length,
    [h.overlaps.length && `overlap: ${h.overlaps.join(', ')}`, h.small.length && `small: ${h.small}`, h.off.length && `off screen: ${h.off}`].filter(Boolean).join('; ') || `${h.order.length} controls`);
  ok(`${where}: what's after it stays put without it (${h.later.join(', ') || 'nothing'})`,
    h.later.length > 0 && h.withIt === h.without, h.withIt === h.without ? '' : `with ${h.withIt}; without ${h.without}`);
}

/** Tap on, tap off, tap on, Esc off: the page and the button agree each time. */
async function checkToggle(page, where) {
  const start = await state(page);
  ok(`${where}: the button shows "Full screen", the page not full screen`, start.shown && start.label === 'Full screen' && !start.full, JSON.stringify({ label: start.label, full: start.full }));
  if (!start.shown) return;
  const on = await until(page, true, () => tap(page));
  ok(`${where}: a tap fills the screen, and the button turns to "Leave full screen" with the other icon`,
    on.full && on.label === 'Leave full screen' && on.icon !== start.icon, JSON.stringify({ full: on.full, label: on.label, iconChanged: on.icon !== start.icon }));
  const off = await until(page, false, () => tap(page));
  ok(`${where}: a second tap leaves, and the button is back`, !off.full && off.label === 'Full screen' && off.icon === start.icon,
    JSON.stringify({ full: off.full, label: off.label, iconBack: off.icon === start.icon }));
  await until(page, true, () => tap(page));
  const left = await until(page, false, () => esc(page));
  ok(`${where}: Esc (exitFullscreen) leaves, and the button follows`, !left.full && left.label === 'Full screen' && left.icon === start.icon,
    JSON.stringify({ full: left.full, label: left.label, iconBack: left.icon === start.icon }));
}

const beforeDayNight = { text: 'just before day/night', test: (o, i) => i >= 0 && o[i + 1] === 'day-night' };
const beforeStars = { text: 'just before the stars and the apple', test: (o, i) => i >= 0 && o[i + 1] === 'open-trophies' && o[i + 2] === 'open-settings' };
const afterRounds = { text: 'just after the rounds bar, before Again', test: (o, i) => i > 0 && o[i - 1] === 'round-pips' && /Again/.test(o[i + 1] ?? '') };

try {
  // ---- a laptop and the whiteboard
  for (const s of [size(1366), size(1920)]) {
    const tag = `${s.width}×${s.height}`;
    const page = await fresh(s);
    await checkHeader(page, `${tag} home`, beforeDayNight);
    await checkToggle(page, `${tag} home`);

    // full screen stays on from screen to screen (the app never reloads)
    await until(page, true, () => tap(page));
    await toLibrary(page);
    const lib = await state(page);
    ok(`${tag}: full screen stays on into the library, its button saying so`, lib.full && lib.label === 'Leave full screen', JSON.stringify({ full: lib.full, label: lib.label }));
    await toGame(page);
    const game = await state(page);
    ok(`${tag}: … and into a game`, game.full && game.label === 'Leave full screen', JSON.stringify({ full: game.full, label: game.label }));
    await until(page, false, () => esc(page));
    await page.click(at('shell-back'));
    await page.waitForSelector(at('hub'));
    await wait(600);

    await checkHeader(page, `${tag} library`, beforeStars);
    await checkToggle(page, `${tag} library`);
    await toGame(page);
    await checkHeader(page, `${tag} game`, afterRounds);
    await checkToggle(page, `${tag} game`);
    await page.close();
  }

  // ---- the iPad mini: a square icon, no words
  {
    const s = size(744);
    const page = await fresh(s);
    await toLibrary(page);
    await toGame(page);
    const look = await page.$eval(BUTTON, b => {
      const r = b.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height), words: b.textContent.trim() };
    }).catch(() => null);
    ok(`${s.width}×${s.height} (${s.what}) game: the button is a square icon with no words`, Boolean(look) && look.w === look.h && look.words === '', JSON.stringify(look));
    await checkHeader(page, `${s.width}×${s.height} game`, afterRounds);
    await page.close();
  }

  // ---- an iPad's Safari before 16.4: only the webkit forms and event
  {
    const s = size(1180);
    const page = await fresh(s, () => {
      for (const k of ['fullscreenEnabled', 'fullscreenElement'])
        Object.defineProperty(Document.prototype, k, { get: () => undefined, configurable: true });
      Element.prototype.requestFullscreen = undefined;
      Document.prototype.exitFullscreen = undefined;
      const add = EventTarget.prototype.addEventListener;
      EventTarget.prototype.addEventListener = function (type, ...rest) {
        if (type === 'fullscreenchange') return undefined;
        return add.call(this, type, ...rest);
      };
    });
    const tag = `${s.width}×${s.height} with only the webkit forms`;
    const start = await state(page);
    ok(`${tag}: the button shows on home`, start.shown && start.label === 'Full screen', JSON.stringify({ label: start.label }));
    if (start.shown) {
      const on = await until(page, true, () => tap(page));
      ok(`${tag}: a tap fills the screen (webkitRequestFullscreen), the button following`, on.full && on.label === 'Leave full screen', JSON.stringify({ full: on.full, label: on.label }));
      const off = await until(page, false, () => tap(page));
      ok(`${tag}: a second tap leaves (webkitExitFullscreen)`, !off.full && off.label === 'Full screen', JSON.stringify({ full: off.full, label: off.label }));
      await until(page, true, () => tap(page));
      const left = await until(page, false, () => page.evaluate(() => document.webkitExitFullscreen()));
      ok(`${tag}: Safari's own exit (webkitExitFullscreen from outside) turns the button back`, !left.full && left.label === 'Full screen', JSON.stringify({ full: left.full, label: left.label }));
    }
    await page.close();
  }

  // ---- an iPhone, where full screen is unsupported: nothing new
  {
    const s = size(390);
    const page = await fresh(s, () => {
      for (const k of ['fullscreenEnabled', 'webkitFullscreenEnabled'])
        Object.defineProperty(Document.prototype, k, { get: () => false, configurable: true });
    });
    const tag = `${s.width}×${s.height} (${s.what}), full screen unsupported`;
    const home = await page.$$eval(`header[aria-label="Status bar"] button`, bs => bs.map(b => b.getAttribute('data-shot')));
    ok(`${tag}: no button on home; the status bar has day/night and the apple only`,
      !(await page.$(BUTTON)) && home.join(',') === 'day-night,open-settings', home.join(', '));
    await toLibrary(page);
    ok(`${tag}: no button on the library`, !(await page.$(BUTTON)));
    await toGame(page);
    ok(`${tag}: no button in a game`, !(await page.$(BUTTON)));
    await page.close();
  }
} catch (e) {
  ok('the check ran to the end', false, e.message.split('\n')[0]);
}

await browser.close();
const failed = results.filter(r => !r).length;
console.log(failed ? `\n${failed} of ${results.length} failed` : `\nall ${results.length} passed`);
process.exit(failed ? 1 : 0);
