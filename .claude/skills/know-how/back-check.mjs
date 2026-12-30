#!/usr/bin/env node
// Does the browser's Back do what each screen's own back button does? (DES-45)
//
//   node .claude/skills/know-how/back-check.mjs [port=5199] [only=screens,windows,…]
//
// Needs Vite on the port. Back, Forward and a reload are the browser's own
// (page.goBack, page.goForward, page.reload); every tap is a real one. Each
// part has its own browser profile, and they run side by side:
//   screens   a game, a lesson, the shelf and the library go back to where
//             their own button does, by Back and by the button, one entry each;
//             Forward returns, on the start page, and a reload stays
//   windows   an open window closes first, on every screen that has one, the
//             home screen too; What they learn goes back to the Teacher's
//             corner; the X leaves no entry behind; neither Forward nor a
//             reload opens the Teacher's corner
//   gameWindows  the same inside a game
//   chain     Another game and See my shelf: one Back to the library
//   steps     in the five games with how to play, Back goes from a round to it,
//             a step at a time to the start page, then the library; the Library
//             button goes straight there; a finished play goes there too
//   guards    a locked lesson, a game from another grade, a made-up address
//             and no grade picked: the library, or Grade Select; an address
//             opened cold has the screens it would have come through under it
//   lesson    a lesson left by Back keeps its rounds, as by its button
//   quiet     Luna stops as Back leaves each screen, the robot voice is never
//             used, and after a reload no line plays over the first tap's
//   taps      two quick taps on a back button go back once
// On the app before DES-45 it fails at the first Back, which leaves the site.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { startGame } from './library.mjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const only = process.argv.find(a => a.startsWith('only='))?.slice(5).split(',');
const site = `http://localhost:${port}`;
const KEY = 'ms_luna_learning_progress_v1';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
let failed = 0;

/** A page of its own, with this save; `t` has the moves a part makes. */
async function newChild(part, save = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: 1180, height: 820 });
  const lines = [];
  const ok = (what, pass, got = '') => {
    lines.push(`${pass ? '✅' : '❌'} ${part}: ${what}${pass || got === '' ? '' : `  (got ${got})`}`);
    if (!pass) failed += 1;
  };
  page.on('pageerror', e => ok(`page error: ${e.message}`, false));
  page.on('console', m => m.type() === 'error' && /React|Warning|router/i.test(m.text()) && ok(`the console: ${m.text().slice(0, 160)}`, false));
  await page.evaluateOnNewDocument((key, save) => {
    window.__robot = [];
    window.speechSynthesis.speak = u => { window.__robot.push(u.text); setTimeout(() => u.onend?.(), 0); };
    // every clip that starts, and whether it is still going
    window.__clips = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) {
      const clip = { at: performance.now(), length: this.buffer?.duration ?? 0, ctx: this.context, over: false };
      this.addEventListener('ended', () => { clip.over = true; });
      window.__clips.push(clip);
      return start.apply(this, a);
    };
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(save));
  }, KEY, save);
  /** The screen showing, by what's on it. */
  const screen = () => page.evaluate(() => {
    const has = n => Boolean(document.querySelector(`[data-shot="${n}"]`));
    if (!document.querySelector('#root')) return `off the site: ${location.href}`;
    if (has('open-reading')) return 'home';
    if (has('hub')) return 'library';
    if (has('shelf')) return 'shelf';
    if (has('grade-card')) return 'grades';
    if (has('shell-howto')) return 'how to play';
    if (has('shell-back')) return has('shell-reward') ? 'done' : has('shell-play') ? 'playing' : 'start page';
    return 'nothing';
  });
  const path = () => page.evaluate(() => location.pathname);
  const until = async (want, ms = 5000) => {
    for (const end = Date.now() + ms; Date.now() < end; await wait(40)) {
      if (await screen().catch(() => '') === want) return true;
    }
    return false;
  };
  const shows = async (what, want, address) => {
    await until(want);
    await wait(120);
    const got = `${await screen()} at ${await path()}`;
    ok(what, address === undefined ? got.startsWith(`${want} at`) : got === `${want} at ${address}`, got);
  };
  const has = n => page.evaluate(s => Boolean(document.querySelector(s)), at(n));
  const tap = async n => { await page.waitForSelector(at(n), { timeout: 5000 }); await page.click(at(n)); await wait(120); };
  const hold = async n => {
    const el = await page.waitForSelector(at(n), { timeout: 5000 });
    const box = await el.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await wait(1700);
    await page.mouse.up();
    await wait(200);
  };
  // the browser's own moves; with nothing to go to, goBack returns null and stays
  const back = async () => { await page.goBack({ timeout: 4000 }).catch(() => {}); await wait(250); };
  const forward = async () => { await page.goForward({ timeout: 4000 }).catch(() => {}); await wait(250); };
  const reload = async () => { await page.reload({ waitUntil: 'load' }); await wait(500); };
  const open = async (to = '/') => { await page.goto(site + to, { waitUntil: 'load' }); await wait(300); };
  const library = async () => { await open(); await tap('open-reading'); await until('library'); };
  const openGame = async () => { await tap('game-tile'); await until('start page'); };
  const openLesson = async () => {
    await tap('lesson-tile');
    await until('start page');
  };
  const entry = () => page.evaluate(() => history.state?.__TSR_index);
  return { page, ok, shows, has, tap, hold, back, forward, reload, open, library, openGame, openLesson, screen, path, until, entry, lines };
}

/** Plays the game on its start page to its done screen, in one round won by the game's own answer. */
async function finish(t) {
  await t.page.evaluate(async id => {
    const { getGame } = await import('/src/apps/reading/games/index.ts');
    getGame(id).roundsPerPlay = 1;
    if (getGame(id).playSize) getGame(id).playSize = () => 1;
  }, (await t.path()).split('/').pop());
  await startGame(t.page);
  await wait(800);
  await t.page.evaluate(() => {
    const stage = document.querySelector('[data-shot="stage"]');
    const walk = fiber => {
      for (let f = fiber; f; f = f.sibling) {
        if (f.memoizedProps?.api?.answer) return f.memoizedProps.api;
        const below = walk(f.child);
        if (below) return below;
      }
      return null;
    };
    walk(stage[Object.keys(stage).find(k => k.startsWith('__reactFiber'))].child).answer({ correct: true, delay: 100 });
  });
  await t.until('done', 15000);
}

/** Back through each game's pages, from its round. */
async function steps(t, games) {
  const go = '[data-shot="play"], [data-shot="own-start"] [data-shot$="-go"]';
  const step = () => t.page.evaluate(() => (document.querySelector('[data-shot="howto-opening"]') ? 'opening' : document.querySelector('[data-shot="howto"]')?.dataset.step ?? 'none'));
  for (const id of games) {
    const address = `/play/${id}`;
    await t.open(address);
    await t.shows(`${id} opens`, 'start page', address);
    // a pick that isn't the first, to see it kept
    const picks = () => t.page.evaluate(() => [...document.querySelectorAll('[data-shot="own-start"] [aria-pressed="true"]')].map(b => b.textContent.trim()).join(' | '));
    await t.page.evaluate(() => [...document.querySelectorAll('[data-shot="own-start"] [aria-pressed="false"]:not([aria-disabled="true"])')].at(-1)?.click());
    await wait(200);
    const picked = await picks();
    await startGame(t.page);
    await t.shows(`${id}, playing`, 'playing', address);
    await t.back();
    await t.shows(`${id}: Back from a round is how to play`, 'how to play', address);
    t.ok('… its first page', (await step()) === 'opening', await step());
    await t.tap('howto-begin');
    await t.page.click('[data-shot="howto-section"]:not([aria-current])');
    await wait(200);
    t.ok('two steps in', (await step()) === '1', await step());
    await t.back();
    t.ok('Back is the step before, as its own Back', (await step()) === '0', await step());
    await t.tap('howto-skip');
    await t.shows('Skip to game from there: a round', 'playing', address);
    await t.back();
    await t.shows('Back again: how to play', 'how to play', address);
    await t.back();
    await t.shows('then its start page', 'start page', address);
    t.ok('… with what was picked', (await picks()) === picked, `${await picks()}, was ${picked}`);
    await t.forward();
    await t.shows('Forward leaves nothing odd: the start page', 'start page', address);
    t.ok('… and no entry in the way', (await t.entry()) === 2, await t.entry());
    // nothing from the round left behind may start later
    await t.page.waitForSelector(go);
    await wait(2500);
    await t.shows('still there after a wait', 'start page', address);
    await startGame(t.page);
    await t.tap('shell-back');
    await t.shows('the Library button from a round: straight to the library', 'library', '/library');
    await wait(300);
    t.ok('… leaving nothing behind it', (await t.entry()) === 1, await t.entry());
    await t.back();
    await t.shows('… so Back is home', 'home', '/');
    // a reload in a round is its start page, one Back from the library
    await t.open(address);
    await startGame(t.page);
    await t.reload();
    await t.shows('a reload in a round: its start page', 'start page', address);
    await t.back();
    await t.shows('Back from there: the library', 'library', '/library');
  }
}

const KINDER = { selectedGrade: 'kindergarten' };
const SAVES = { gameWindows: { selectedGrade: 'grade34' }, steps34: { selectedGrade: 'grade34' } };

const PARTS = {
  async screens(t) {
    await t.library();
    await t.shows('home opens the library', 'library', '/library');
    for (const [what, open, want] of [['a game', t.openGame, 'start page'], ['a lesson', t.openLesson, 'start page'], ['the shelf', () => t.tap('open-shelf'), 'shelf']]) {
      await open();
      const address = await t.path();
      await t.shows(`${what} has an address`, want);
      t.ok(`${what}'s address is its own`, /^\/(play|lesson)\/.|^\/shelf$/.test(address), address);
      await t.back();
      await t.shows(`Back from ${what}: the library`, 'library', '/library');
      await t.forward();
      await t.shows(`Forward: ${what} again`, want, address);
      await t.reload();
      await t.shows(`a reload stays on ${what}`, want, address);
      await t.tap('shell-back');
      await t.shows(`${what}'s own button: the library`, 'library', '/library');
      t.ok('… back through the same history, adding nothing', (await t.entry()) === 1, await t.entry());
    }
    // in the middle of a round: straight to the library, as the button (Alex, 2026-12-29)
    await t.openGame();
    await startGame(t.page);
    await t.shows('a game under way', 'playing');
    await t.back();
    await t.shows('Back in the middle of a game: the library', 'library', '/library');
    await t.forward();
    await t.shows('Forward then: its start page', 'start page');
    await t.back();
    await t.reload();
    await t.shows('a reload stays on the library', 'library', '/library');
    await t.back();
    await t.shows('Back from the library: home', 'home', '/');
    await t.forward();
    await t.shows('Forward: the library', 'library', '/library');
    await t.tap('app-home');
    await t.shows('the library\'s own button: home', 'home', '/');
    t.ok('… and home is the first entry', (await t.entry()) === 0, await t.entry());
  },

  async windows(t) {
    const closed = async (what, shot, screen, address) => {
      t.ok(`${what}: it closes`, !(await t.has(shot)));
      await t.shows(`${what}: the screen stays`, screen, address);
    };
    await t.open();
    await t.hold('open-settings');
    t.ok('the Teacher’s corner opens on the home screen', await t.has('settings'));
    await t.back();
    await closed('Back on the home screen, the Teacher’s corner open', 'settings', 'home', '/');
    await t.forward();
    await closed('Forward doesn’t open it again (the grown-up gate)', 'settings', 'home', '/');
    t.ok('… and leaves no entry in the way', (await t.entry()) === 0, await t.entry());

    await t.tap('open-reading');
    await t.until('library');
    await t.hold('open-settings');
    await t.back();
    await closed('Back in the library, the Teacher’s corner open', 'settings', 'library', '/library');
    await t.hold('open-settings');
    await t.tap('modal-close');
    await wait(200);
    t.ok('its X leaves no entry behind', (await t.entry()) === 1, await t.entry());
    await t.hold('open-settings');
    await t.reload();
    await closed('a reload with it open', 'settings', 'library', '/library');
    t.ok('… leaves no entry behind either', (await t.entry()) === 1, await t.entry());

    for (const [opens, shot, name] of [['open-teaches', 'teaches', 'What they learn'], ['open-week-words', 'week-words', 'This week’s words']]) {
      await t.hold('open-settings');
      await t.tap(opens);
      t.ok(`${name} opens`, await t.has(shot));
      await t.back();
      t.ok(`Back from ${name}: the Teacher’s corner, as its own Back`, (await t.has('settings')) && !(await t.has(shot)));
      await t.back();
      await closed('Back again', 'settings', 'library', '/library');
      await t.hold('open-settings');
      await t.tap(opens);
      await t.tap('modal-close');
      await wait(200);
      await closed(`${name}'s X`, shot, 'library', '/library');
      t.ok('… leaves no entry behind', (await t.entry()) === 1, await t.entry());
    }
    await t.tap('open-trophies');
    t.ok('the Trophy room opens', await t.has('trophies'));
    await t.back();
    await closed('Back with the Trophy room open', 'trophies', 'library', '/library');
    // changing the grade has no address: Back does what its Home button does
    await t.hold('change-grade');
    await t.shows('changing the grade', 'grades', '/library');
    await t.back();
    await t.shows('Back while changing the grade: home, as its own button', 'home', '/');
  },

  async gameWindows(t) {
    // a window inside a game, and Back again after it
    await t.library();
    await (await t.page.evaluateHandle(() => [...document.querySelectorAll('[data-shot="game-tile"]')].find(e => e.textContent.includes('Comma Train')))).asElement().click();
    await t.until('start page');
    for (const [opens, shot] of [['class-train', 'class-train-panel'], ['key-open-start', 'key-table']]) {
      await t.tap(opens);
      t.ok(`${shot} opens`, await t.has(shot));
      await t.back();
      t.ok(`Back closes ${shot}`, !(await t.has(shot)));
      await t.shows('… and stays in the game', 'start page', '/play/comma-train');
    }
    await t.back();
    await t.shows('Back again: the library', 'library', '/library');
  },

  async guards(t) {
    const goes = async (what, to, want, address) => {
      await t.open(to);
      await t.shows(what, want, address);
    };
    const locked = await (async () => {
      await t.library();
      const ids = await t.page.evaluate(async () => {
        const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
        return lessonsFor('kindergarten').map(l => l.id);
      });
      return ids[3];
    })();
    await goes('a locked lesson: the library', `/lesson/${locked}`, 'library', '/library');
    await goes('a lesson that doesn’t exist: the library', '/lesson/nope', 'library', '/library');
    await goes('a game from another grade: the library', '/play/comma-train', 'library', '/library');
    await goes('a game that doesn’t exist: the library', '/play/nope', 'library', '/library');
    await goes('an address that doesn’t exist: the library', '/maths/1', 'library', '/library');
    await t.back();
    await t.shows('… and Back from there: home', 'home', '/');
    // opened cold, from a bookmark: a tab of its own, with nothing under it
    await goes('a game’s address opens it', '/play/letter-hunt', 'start page', '/play/letter-hunt');
    await t.back();
    await t.shows('Back from a bookmarked game: the library', 'library', '/library');
    await t.back();
    await t.shows('… then home', 'home', '/');
    // one that was open and no longer is, by Forward and by a reload
    const grade = g => t.page.evaluate(async g => (await import('/src/utils/storage.ts')).storageService.setGrade(g), g);
    await t.library();
    await t.openGame();
    await t.back();
    await grade('grade34');
    await t.forward();
    await t.shows('Forward to a game the new grade hasn’t got: the library', 'library', '/library');
    await grade('kindergarten');
    await t.openGame();
    await grade('grade34');
    await t.reload();
    await t.shows('a reload on one: the library', 'library', '/library');
    await t.tap('app-home');
    await t.shows('… whose button still goes home', 'home', '/');
    await t.page.evaluate(key => localStorage.setItem(key, '{}'), KEY);
    await goes('no grade picked: Grade Select', '/shelf', 'grades', '/library');
    await goes('no grade picked, a game’s address: Grade Select', '/play/letter-hunt', 'grades', '/library');
  },

  steps: t => steps(t, ['sentence-bakery']),
  steps34: t => steps(t, ['boat-race', 'word-quest', 'comma-train', 'hide-and-seek']),

  async lesson(t) {
    // a lesson won in part, left by Back: the save keeps its place (PRG-8, PRG-11)
    await t.library();
    await t.openLesson();
    await startGame(t.page);
    await t.until('playing');
    const id = (await t.path()).split('/').pop();
    // the round is won through the shell's own save, as the check isn't about reading
    const before = await t.page.evaluate(key => JSON.parse(localStorage.getItem(key)).today ?? null, KEY);
    await t.page.evaluate(async () => {
      const { storageService } = await import('/src/utils/storage.ts');
      window.__left = [];
      const leave = storageService.leaveLesson.bind(storageService);
      storageService.leaveLesson = (...a) => { window.__left.push(a); return leave(...a); };
    });
    await t.back();
    await t.shows('Back in the middle of a lesson: the library', 'library', '/library');
    const left = await t.page.evaluate(() => window.__left);
    t.ok('… its place is kept, once, as its button does', left.length === 1 && left[0][0] === id, JSON.stringify({ left, before }));
    await t.openLesson();
    await startGame(t.page);
    await t.until('playing');
    await t.tap('shell-back');
    await t.until('library');
    t.ok('its own button keeps it once too', (await t.page.evaluate(() => window.__left.length)) === 2, await t.page.evaluate(() => window.__left.length));
  },

  async quiet(t) {
    const talking = () => t.page.evaluate(() => window.__clips.filter(c => c.ctx.state === 'running' && !c.over && c.length > 0.4).length);
    const speaks = async () => { for (let i = 0; i < 60; i++) { if (await talking()) return true; await wait(50); } return false; };
    await t.library();
    for (const [what, open] of [['a game', t.openGame], ['a lesson', t.openLesson], ['the shelf', async () => { await t.tap('open-shelf'); await t.page.click('[data-shot="shelf"] button'); }], ['the library', async () => { await t.tap('app-home'); await t.tap('open-reading'); }]]) {
      await open();
      t.ok(`Luna talks on ${what}`, await speaks());
      await t.back();
      await wait(150);
      t.ok(`she's quiet after Back from ${what}`, (await talking()) === 0, await talking());
      if (what === 'the library') continue;
      await t.until('library');
    }
    // a reload on a game: no sound is allowed before a tap, and what she'd
    // have said mustn't start later, over the tap's own line
    await t.tap('open-reading');
    await t.openGame();
    await t.reload();
    await t.shows('a reload on a game', 'start page');
    await wait(7000);
    await t.page.click(at('shell-back'));
    await t.until('library');
    await wait(400);
    t.ok('after a reload, nothing old plays at the first tap', (await talking()) === 0, await talking());
    t.ok('the robot voice is never used', (await t.page.evaluate(() => window.__robot.length)) === 0, await t.page.evaluate(() => JSON.stringify(window.__robot)));
  },

  async taps(t) {
    const twice = n => t.page.evaluate(s => { const b = document.querySelector(s); b.click(); b.click(); }, at(n));
    await t.library();
    await t.openGame();
    await twice('shell-back');
    await wait(400);
    await t.shows('two quick taps on Library go back once', 'library', '/library');
    // closing a window and opening a game in the same moment
    await t.tap('open-trophies');
    await t.page.evaluate(() => {
      document.querySelector('[data-shot="modal-close"]').click();
      document.querySelector('[data-shot="game-tile"]').click();
    });
    await wait(500);
    await t.shows('a window closed and a game opened at once: the game', 'start page');
    await t.back();
    await t.shows('… and one Back to the library', 'library', '/library');
    await twice('app-home');
    await wait(400);
    await t.shows('two quick taps on Home stay on the site', 'home', '/');
  },

  async chain(t) {
    // the done screen's buttons take the game's place (Alex, 2026-12-25: Back never walks through old games)
    await t.library();
    await t.openGame();
    const first = await t.path();
    await finish(t);
    await t.shows('a finished game', 'done', first);
    await (await t.page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Another game'))).asElement().click();
    await t.until('playing');
    const second = await t.path();
    t.ok('Another game has its own address', second !== first && second.startsWith('/play/'), second);
    await t.shows('… and starts at once', 'playing');
    await t.reload();
    await t.shows('a reload there: its start page', 'start page', second);
    await t.back();
    await t.shows('two games in a row, one Back: the library', 'library', '/library');
    await t.back();
    await t.shows('… and the next is home', 'home', '/');
    await t.open('/play/sentence-bakery');
    await finish(t);
    await t.shows('a finished game with how to play', 'done', '/play/sentence-bakery');
    await t.back();
    await t.shows('Back from its end: the library', 'library', '/library');
    await t.openGame();
    await finish(t);
    await t.tap('see-shelf');
    await t.shows('See my shelf', 'shelf', '/shelf');
    await t.back();
    await t.shows('Back from it: the library, as its own button', 'library', '/library');
  }
};

const run = Object.keys(PARTS).filter(part => !only || only.includes(part));
await Promise.all(run.map(async part => {
  const t = await newChild(part, SAVES[part] ?? KINDER);
  try {
    await PARTS[part](t);
  } catch (e) {
    t.ok(`it got to the end`, false, `${e.message.split('\n')[0]}; at ${await t.screen().catch(() => '?')}`);
  }
  console.log(t.lines.join('\n'));
}));
await browser.close();
console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);
