#!/usr/bin/env node
// Word Trail in a browser (GAME-12a): plays world 1 to its end, sees world 2
// open, and plays world 2, holding every round to the game's rules.
//
//   node .claude/skills/know-how/word-trail-check.mjs [port=5199]
//
// Needs Vite on the port. From a fresh save at 3rd & 4th, as a child would:
// - every round of a play is from the world it walks, and asks only the
//   kinds that world has met: world 1 nouns and verbs, world 2 adjectives too
//   (at least half its rounds), and a "what kind" round offers exactly those;
// - nothing marks the answer before the round is solved, and "Read it to me"
//   is there from the start;
// - the first round: a miss wobbles, and from the third the answer shows
//   (FB-2), still for the child to tap;
// - each right answer passes the round's step on the trail, and the last one
//   reaches the landmark; the play then ends on the done screen;
// - the start screen offers the worlds (GAME-13a): at first World 1, picked,
//   and World 2 locked; finishing world 1 opens world 2, kept in the device's
//   save, and "Play again" comes back to it with World 2 picked.
// The sentences themselves are held to their rules by kinds-of-words-check.mjs.
// About 7 minutes.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.slice(2).find(a => /^\d{4,}$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
let failed = false;
const ok = (name, pass, detail = '') => {
  if (!pass) failed = true;
  console.log(`${pass ? '✅' : '❌'} ${name}${detail !== '' ? `  (${detail})` : ''}`);
};
async function until(fn, ms = 15000) {
  for (let t = 0; t < ms; t += 100) {
    if (await fn()) return true;
    await wait(100);
  }
  return false;
}

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.evaluateOnNewDocument(() => (window.speechSynthesis.speak = () => {}));
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });

// ---- to the game, at 3rd & 4th
await page.click(at('open-reading'));
await page.waitForSelector(at('grade-card'));
let grade;
for (const card of await page.$$(at('grade-card'))) if ((await card.evaluate(e => e.textContent)).includes('3rd')) grade = card;
ok('Grade Select offers 3rd & 4th', Boolean(grade));
if (!grade) process.exit(1);
await grade.click();
await page.waitForSelector(at('game-tile'));
let tile;
for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Word Trail')) tile = t;
ok('Word Trail is on the 3rd & 4th shelf', Boolean(tile));
if (!tile) process.exit(1);
await tile.evaluate(e => e.scrollIntoView({ block: 'center' }));
await tile.click();

/** The worlds on the start screen: each one's words, whether it's locked, and whether it's picked. */
const startOptions = async () => {
  await page.waitForSelector(at('start-option'));
  return page.$$eval('[data-shot="start-option"]', bs =>
    bs.map(b => ({ label: b.textContent.trim(), locked: b.getAttribute('aria-disabled') === 'true', picked: b.getAttribute('aria-pressed') === 'true' }))
  );
};
const show = options => options.map(o => `${o.label}${o.locked ? ' locked' : ''}${o.picked ? ' picked' : ''}`).join(', ');
const first = await startOptions();
ok('the start screen offers World 1, picked, and World 2, locked',
  first.length === 2 && first[0].label === 'World 1' && first[0].picked && !first[0].locked && first[1].label === 'World 2' && first[1].locked,
  show(first));
await page.click(at('play'));
await page.waitForSelector(at('trail'));

/** The round on the stage, matched to its sentence in the data. */
const readRound = () =>
  page.evaluate(async () => {
    const { WORLDS, answerIndex, askedKind } = await import('/src/data/grade34/kindsOfWords.ts');
    const q = s => document.querySelector(`[data-shot="${s}"]`);
    const bare = t => t.replace(/\s/g, '');
    const shown = bare(q('trail-sentence').querySelector('p').textContent);
    const world = WORLDS.findIndex(w => w.sentences.some(s => bare(s.text) === shown));
    const sentence = WORLDS[world]?.sentences.find(s => bare(s.text) === shown);
    const pieces = [...document.querySelectorAll('[data-shot="trail-word"], [data-shot="stage"] button[data-kind]')];
    const steps = [...q('trail').querySelectorAll('circle[data-state]')];
    return {
      text: sentence?.text ?? shown,
      world,
      type: sentence?.ask.type,
      kind: sentence ? askedKind(sentence) : null,
      answer: sentence ? answerIndex(sentence) : -1,
      prompt: q('trail-question').textContent,
      choices: [...document.querySelectorAll('[data-shot="stage"] button[data-kind]')].map(b => b.textContent.trim()),
      marked: pieces.some(b => /\b(right|revealed)\b/.test(b.dataset.state ?? '')) || q('trail-marked')?.dataset.state === 'right',
      readToMe: Boolean(q('read-to-me')) && !q('read-to-me').disabled,
      passed: steps.filter(c => /\bpassed\b/.test(c.dataset.state)).length
    };
  });

/** Taps the round's right answer, or a wrong one; returns the state the piece took. */
const tapPiece = (round, right) =>
  page.evaluate(
    ({ type, kind, answer }, right) => {
      const choices = [...document.querySelectorAll('[data-shot="stage"] button[data-kind]')];
      const words = [...document.querySelectorAll('[data-shot="trail-word"]')];
      const piece =
        type === 'what'
          ? choices.find(b => (b.textContent.trim() === kind) === right)
          : words.find((_, i) => (i === answer) === right);
      piece.click();
      return new Promise(r => setTimeout(() => r(piece.dataset.state ?? ''), 150));
    },
    round,
    right
  );

/** Plays a whole world's play; returns its rounds. */
async function playWorld(n, kinds) {
  const rounds = [];
  for (let r = 0; r < 20; r++) {
    // the round is up once the trail has passed every step before it
    const ready = await until(async () => {
      const x = await page.$(at('trail'));
      if (!x) return false;
      const round = await readRound();
      return round.passed === r && !round.marked && round.world !== -1;
    });
    if (!ready) {
      ok(`world ${n}: round ${r + 1} comes up`, false, 'timed out');
      return rounds;
    }
    await wait(300);
    const round = await readRound();
    rounds.push(round);

    if (n === 1 && r === 0) {
      // three misses: the wobble, then the answer shows from the third (FB-2)
      const first = await tapPiece(round, false);
      ok('a miss wobbles', /\bwrong\b/.test(first), first);
      for (let m = 0; m < 2; m++) {
        await wait(3200);
        await tapPiece(round, false);
      }
      const shown = await until(async () =>
        page.evaluate(() => [...document.querySelectorAll('[data-shot="trail-word"], [data-shot="stage"] button[data-kind]')].some(b => /\brevealed\b/.test(b.dataset.state ?? ''))),
      5000);
      ok('from the third miss the answer shows, for the child to tap', shown);
      await wait(3200);
    }

    const last = r === 19;
    await tapPiece(round, true);
    if (last) {
      const reached = await until(() => page.evaluate(() => document.querySelector('[data-shot="trail-landmark"]')?.dataset.state === 'reached'), 3000);
      ok(`world ${n}: the last answer reaches the landmark`, reached);
    }
  }
  const done = await until(() => page.$(at('shell-reward')).then(Boolean), 15000);
  ok(`world ${n}: the play ends on the done screen`, done);

  const off = rounds.filter(x => x.world !== n - 1);
  ok(`world ${n}: every round is from world ${n}`, off.length === 0, off.map(x => x.text).join(' · '));
  const wrongKinds = rounds.filter(x => !kinds.includes(x.kind));
  ok(`world ${n}: asks only ${kinds.join(', ')}`, wrongKinds.length === 0, wrongKinds.map(x => `${x.kind}: ${x.text}`).join(' · '));
  const whats = rounds.filter(x => x.type === 'what');
  const badChoices = whats.filter(x => x.choices.join(',') !== kinds.join(','));
  ok(`world ${n}: a "what kind" round offers ${kinds.join(', ')}`, whats.length > 0 && badChoices.length === 0, `${whats.length} rounds${badChoices.length ? `; ${badChoices[0].choices.join(',')}` : ''}`);
  ok(`world ${n}: both kinds of question`, whats.length > 0 && whats.length < rounds.length, `${whats.length} "what kind", ${rounds.length - whats.length} "tap the"`);
  ok(`world ${n}: nothing marks the answer before it's solved`, rounds.every(x => !x.marked));
  ok(`world ${n}: "Read it to me" is there from the start`, rounds.every(x => x.readToMe));
  ok(`world ${n}: a "tap the" round asks for its kind`, rounds.filter(x => x.type === 'tap').every(x => x.prompt === `Tap the ${x.kind}.`));
  return rounds;
}

const world1 = await playWorld(1, ['noun', 'verb']);
// the device's save holds the worlds open (`gameLevels`)
const saved = await page.evaluate(() => {
  for (let i = 0; i < localStorage.length; i++) {
    try {
      const v = JSON.parse(localStorage.getItem(localStorage.key(i)));
      if (v?.gameLevels) return v.gameLevels['word-trail'] ?? 1;
    } catch {
      // not the save
    }
  }
  return 1;
});
ok('finishing world 1 opens world 2 on the device', saved === 2, `${saved} open in the save`);

await page.click(at('play-again'));
const again = await startOptions();
ok('"Play again" comes back to the start screen, World 2 open and picked',
  again.length === 2 && !again[1].locked && again[1].picked && !again[0].locked, show(again));
await page.click(at('play'));
await page.waitForSelector(at('trail'));
const world2 = await playWorld(2, ['noun', 'verb', 'adjective']);
const adjectives = world2.filter(x => x.kind === 'adjective').length;
ok('world 2 asks adjectives, in at least half its rounds', adjectives >= world2.length / 2, `${adjectives} of ${world2.length}`);
ok('world 1 never asks adjectives', world1.every(x => x.kind !== 'adjective'));

ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
