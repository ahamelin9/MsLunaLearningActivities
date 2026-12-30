#!/usr/bin/env node
// The one answer path (FB-1, BUG-1): does every game's own line (the choice,
// "That is G", a sentence read back) play in full before Luna reacts?
//
//   node .claude/skills/know-how/answer-check.mjs [port=5199] [grade=0] [only=<title words>] [--quick]
//
// With --quick (BUG-28) it taps as soon as each round's pieces are there,
// within a few hundred ms of the round starting and before the game's own
// opening question (said on a 450–600 ms timer), for three rounds a game:
// the question must not cut the answer off.
//
// Needs Vite running on the port. In a muted Chrome of its own (three at a time), for each game
// it taps the stage's pieces in turn (Sentence Bakery's cookies in the
// sentence's own order, read from its props) until it has seen right and wrong answers, and
// logs every answer the shell says before reacting: the shell's speakSequence
// calls that carry an onEnd. An answer passes when that onEnd came (its last
// clip ended by itself; a line cut short never reports its end, and then the
// watchdog reacts instead), no clip was cut while it played, and Luna's
// reaction (a clip) started after it ended. With the shell reacting at once
// instead, the game's line still ends but Luna's line is lost or cuts it.
// Mochi's Hide & Seek isn't at Kindergarten: it's opened at 1st grade
// whatever the grade given, unless that's 2nd (GAME-22).
// It fails on the commit before FB-1, where most games spoke and reacted at
// once (no answer sequence at all, and the game's clip cut by Luna's line).

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { startGame } from './library.mjs';
import { partOf, sideBySide } from './side-by-side.mjs';

const port = process.argv.slice(2).find(a => /^\d{4,}$/.test(a)) ?? '5199';
const grade = Number(process.argv.slice(2).find(a => /^[012]$/.test(a)) ?? 0);
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

// found on the shelf by a part of each title (What’s Missing? has a curly apostrophe)
const ALL = ['Letter Jar', 'Bubble Sounds', 'Letter Cookies', 'Muddled Cards', 'Sentence Bakery', 'Missing', 'Treasure Path', 'Story Corner', 'Mochi'];
const quick = process.argv.includes('--quick');
const GAMES = ALL.filter(partOf);
if (!partOf()) {
  const { ok: fine } = await sideBySide(ALL, { atOnce: 3 });
  console.log(fine ? '\nALL PASS' : '\nSOME FAILED');
  process.exit(fine ? 0 : 1);
}
if (!GAMES.length) throw new Error(`only= takes: ${ALL.join(', ')}`);

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']
});

async function open(title) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 820, hasTouch: false });
  await page.evaluateOnNewDocument(() => {
    window.__browserSpoke = [];
    window.speechSynthesis.speak = u => window.__browserSpoke.push(u.text);
    // every clip: when it started, and whether something stopped it early
    window.__plays = [];
    const start = AudioBufferSourceNode.prototype.start;
    const stop = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (...a) {
      const rec = { t0: performance.now(), end: null, cut: false };
      window.__plays.push(rec);
      this.addEventListener('ended', () => { rec.end = rec.end ?? performance.now(); });
      this.__rec = rec;
      return start.apply(this, a);
    };
    AudioBufferSourceNode.prototype.stop = function (...a) {
      if (this.__rec && this.__rec.end == null) { this.__rec.end = performance.now(); this.__rec.cut = true; }
      return stop.apply(this, a);
    };
  });
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  // the answers: the shell's speakSequence calls with an onEnd (GameShell's sayThen)
  await page.evaluate(async () => {
    const src = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/pronunciation.ts')) ?? '/src/utils/pronunciation.ts';
    const { pronunciation } = await import(src);
    window.__answers = [];
    window.__saidLog = [];
    const say = pronunciation.say.bind(pronunciation);
    pronunciation.say = (req, text, o) => { window.__saidLog.push([Math.round(performance.now()), String(text)]); return say(req, text, o); };
    const seq = pronunciation.speakSequence.bind(pronunciation);
    pronunciation.speakSequence = (parts, opts) => {
      if (opts?.onEnd && /GameShell/.test(new Error().stack ?? '')) {
        const rec = { what: parts.map(p => p.text ?? p.name ?? p.word ?? `/${p.sound}/`).join(' '), t0: performance.now(), ended: null };
        window.__answers.push(rec);
        const onEnd = opts.onEnd;
        opts = { ...opts, onEnd: () => { rec.ended = rec.ended ?? performance.now(); onEnd(); } };
      }
      return seq(parts, opts);
    };
  });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  await (await page.$$(at('grade-card')))[title === 'Mochi' ? Math.max(1, grade) : grade].click();
  await page.waitForSelector(at('hub'));
  let found = false;
  for (const t of await page.$$(at('game-tile'))) {
    if ((await t.evaluate(e => e.textContent)).includes(title)) { await t.click(); found = true; break; }
  }
  if (!found) { await page.close(); return null; }
  await startGame(page);
  if (!quick) await wait(2500);
  return page;
}

// the pieces: the stage's buttons, but not its prompt pills ("Say it again"),
// and Story Corner's words while it hunts (spans in its lines)
const PIECES = `${at('stage')} button:not([data-variant="prompt"]):not([disabled]), ${at('stage')} [data-state="huntable"] > span`;
const answering = page => page.evaluate(() => window.__answers.some(a => a.ended == null && performance.now() - a.t0 < 8000));
const settle = async page => {
  for (let i = 0; i < 40 && (await answering(page)); i++) await wait(200);
  await wait(500);
};

/** Sentence Bakery: tap its cookies in the sentence's own order, read from the round's props. */
async function buildRight(page) {
  const words = await page.evaluate(() => {
    // from a cookie up to the game's Play, whose props hold the round
    const el = document.querySelector('[data-shot="bakery-counter"] button[data-cookie]');
    if (!el) return null;
    const key = Object.keys(el).find(k => k.startsWith('__reactFiber'));
    for (let f = el[key]; f; f = f.return) if (f.memoizedProps?.round?.sentence) return f.memoizedProps.round.sentence.text.slice(0, -1).split(' ');
    return null;
  });
  for (const w of words ?? []) {
    for (const t of await page.$$('[data-shot="bakery-counter"] button[data-cookie]')) {
      if ((await t.evaluate(e => e.textContent.trim())) === w) { await t.click(); await wait(250); break; }
    }
  }
}

/**
 * Muddled Cards: turn over two cards, a pair by their React keys (`<pair>-<side>`)
 * or two that aren't. Tapped blindly, a board took 1 to 2 minutes by luck (OPS-29).
 */
async function turnTwo(page, alike) {
  const cards = await page.$$(`${at('stage')} button[aria-label="face down card"]`);
  const pairs = [];
  for (const c of cards) {
    pairs.push(await c.evaluate(e => {
      const key = e[Object.keys(e).find(n => n.startsWith('__reactFiber$'))]?.key ?? '';
      return key.slice(0, key.lastIndexOf('-'));
    }));
  }
  const second = pairs.findIndex((p, i) => i > 0 && (p === pairs[0]) === alike);
  if (second < 0) return wait(500);
  for (const c of [cards[0], cards[second]]) {
    await c.click().catch(() => {});
    await wait(250);
    await settle(page);
  }
}

for (const title of GAMES) {
  const page = await open(title);
  if (!page) { console.log(`– ${title}: not on this grade's shelf`); results.push(true); continue; }
  const deadline = Date.now() + 120000;
  let k = 0;
  const rounds = () => page.evaluate(() => document.querySelector('[data-shot="round-pips"]')?.getAttribute('aria-label'));
  const first = await rounds();
  let changes = 0;
  while (Date.now() < deadline && !(await page.$(at('shell-reward')))) {
    const seen = await page.evaluate(() => window.__answers.length);
    if (quick ? changes >= 3 : (await rounds()) !== first && seen >= (title === 'Muddled Cards' ? 3 : 2)) break;
    if (quick && title !== 'Sentence Bakery' && title !== 'Mochi') {
      // tap the moment the round's pieces are there, then wait for the next round
      const now = await rounds();
      await page.waitForSelector(PIECES, { timeout: 10000 }).catch(() => {});
      const pieces = await page.$$(PIECES);
      if (pieces.length) await pieces[k % pieces.length].click().catch(() => {});
      k += 1;
      await wait(100);
      await settle(page);
      for (let t = 0; t < 75 && (await rounds()) === now && !(await page.$(at('shell-reward'))); t++) await wait(40);
      if ((await rounds()) !== now) changes += 1;
      continue;
    }
    if (title === 'Sentence Bakery') {
      await buildRight(page);
      await settle(page);
      await wait(2500);
      // a built sentence waits for "Next sentence"
      if (await page.$(at('bakery-next'))) await page.click(at('bakery-next'));
      await wait(300);
      continue;
    }
    // the same wrong pair three times (the first is free, so two misses), then the
    // right ones till the board's last pair, which is the win
    if (title === 'Muddled Cards') { await turnTwo(page, k++ > 2); if (k <= 3) await wait(2200); continue; }
    // a solved question of Mochi's waits for "Next"; its speakers aren't answers
    if (title === 'Mochi' && (await page.$(at('mochi-next')))) { await page.click(at('mochi-next')); await wait(400); continue; }
    const pieces = await page.$$(title === 'Mochi' ? `${at('mochi-way')}:not([aria-disabled])` : PIECES);
    if (!pieces.length) { await wait(500); continue; }
    await pieces[k % pieces.length].click().catch(() => {});
    k += 1;
    await wait(250);
    await settle(page);
  }
  await wait(1500);
  const { answers, plays, robot } = await page.evaluate(() => ({ answers: window.__answers, plays: window.__plays, robot: window.__browserSpoke }));
  const whole = answers.filter(a => a.ended != null);
  const cutDuring = answers.filter(a => plays.some(p => p.cut && p.t0 >= a.t0 - 5 && p.end <= (a.ended ?? a.t0 + 8000)));
  ok(`${title}: every answer's own line ended by itself before Luna reacted (${whole.length} of ${answers.length})`,
    answers.length > 0 && whole.length === answers.length, answers.filter(a => a.ended == null).map(a => a.what).join(' | '));
  ok(`${title}: no clip cut while an answer was said`, cutDuring.length === 0, cutDuring.map(a => a.what).join(' | '));
  // Luna's reaction: a clip that starts after the line ended (and not before)
  const reacted = whole.filter(a => plays.some(p => p.t0 >= a.ended - 5 && p.t0 <= a.ended + 2500));
  ok(`${title}: Luna's reaction started after each line (${reacted.length} of ${whole.length})`,
    whole.length > 0 && reacted.length === whole.length, whole.filter(a => !reacted.includes(a)).map(a => a.what).join(' | '));
  if (robot.length) ok(`${title}: nothing fell back to the browser voice`, false, robot.join(' | '));
  if (process.env.DEBUG) console.log(JSON.stringify({ answers, plays: plays.map(p => [Math.round(p.t0), Math.round(p.end), p.cut]), said: await page.evaluate(() => window.__saidLog ?? []) }));
  console.log(`   said first: ${[...new Set(answers.map(a => a.what))].slice(0, 6).join(' · ')}`);
  await page.close();
}

await browser.close();
const passed = results.length > 0 && results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
