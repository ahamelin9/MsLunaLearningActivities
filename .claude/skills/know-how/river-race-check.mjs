#!/usr/bin/env node
// River Race (GAME-10a): plays a race to its finish with 1 player and with 3.
//
//   node .claude/skills/know-how/river-race-check.mjs [port=5199]
//
// Needs Vite on the port. At 3rd & 4th, as children would: River Race from
// the Play Shelf, the number of players on its start screen, Play, then turn
// after turn until a boat wins. Most turns are answered right; now and then
// one is missed once (the "too small" detail) and then answered, and now and
// then one is missed three times. The passages come from
// src/data/grade34/mainIdea.ts, so the check knows the right answer without
// the screen showing it. It checks:
//   - the start screen offers 1 to 5 players, a lane a boat, and the bar says 20;
//   - the finish is ceil(20 / players) steps away: 20 alone, 7 for three;
//   - turns go round in order, whoever answered and however;
//   - a right answer moves that player's boat one step, after a miss too;
//   - a miss gets Luna's hint for what was wrong, and the same player tries
//     the same question again;
//   - the third miss shows the right answer and Luna says so, no boat moves,
//     and the next player goes;
//   - no choice is marked before the question is solved, nor after a miss
//     before the third;
//   - "Read it to me" says the passage, then the question, sentence by sentence;
//   - both kinds of question come up in a race;
//   - the first boat to the finish wins, its star fills, and the done screen
//     follows.
// It fails with the boat's step taken out of a right answer.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.slice(2).find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? '✅' : '❌'} ${name}${detail !== '' ? `  (${detail})` : ''}`);
};
async function until(fn, ms = 12000, step = 100) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const v = await fn();
    if (v) return v;
    await wait(step);
  }
  return null;
}

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
// a line with no clip yet falls back to the device's voice: end it at once
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});

// what Luna was asked to say, by wrapping the pronunciation module the page loaded (as moon-check)
const hook = () =>
  page.evaluate(async () => {
    const src = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/pronunciation.ts')) ?? '/src/utils/pronunciation.ts';
    const { pronunciation } = await import(src);
    window.__said = window.__said ?? [];
    if (pronunciation.__wrapped) return;
    pronunciation.__wrapped = true;
    const say = pronunciation.say.bind(pronunciation);
    pronunciation.say = (req, text, opts) => {
      window.__said.push(text);
      return say(req, text, opts);
    };
    // a sequence's parts, all at once: its clips play one after another
    window.__sequences = window.__sequences ?? [];
    const sequence = pronunciation.speakSequence.bind(pronunciation);
    pronunciation.speakSequence = (parts, opts) => {
      window.__sequences.push(parts.map(p => p.text ?? ''));
      return sequence(parts, opts);
    };
  });
const sequences = () => page.evaluate(() => window.__sequences ?? []);
const said = () => page.evaluate(() => window.__said ?? []);
const clearSaid = () => page.evaluate(() => { window.__said = []; });

const data = await (async () => {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  return page.evaluate(async () => {
    const m = await import('/src/data/grade34/mainIdea.ts');
    const r = await import('/src/apps/reading/games/RiverRace/race.ts');
    return {
      passages: m.MAIN_IDEA_PASSAGES,
      questions: m.MAIN_IDEA_QUESTIONS,
      boats: r.BOATS,
      hints: r.HINTS,
      shown: r.RACE_LINES.shown.text,
      labels: r.PLAYER_CHOICES.map(c => c.label)
    };
  });
})();
const passageOf = text => data.passages.find(p => p.lines.map(l => l.text).join(' ') === text);
const askOf = text => Object.keys(data.questions).find(k => data.questions[k].text === text);

/** Each lane's steps and the finish, from its label ("Fox: 3 of 7"), and whose turn it is. */
const river = () =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-shot="race-lane"]')].map(l => {
      const [, name, steps, finish] = l.getAttribute('aria-label').match(/^(\w+): (\d+) of (\d+)$/);
      return { name, steps: Number(steps), finish: Number(finish), current: /\bcurrent\b/.test(l.dataset.state ?? ''), won: /\bwon\b/.test(l.dataset.state ?? '') };
    })
  );
const choiceStates = () => page.$$eval(`${at('stage')} button[data-kind]`, bs => bs.map(b => ({ text: b.textContent.trim(), state: b.dataset.state ?? '' })));
const tap = async text => {
  for (const b of await page.$$(`${at('stage')} button[data-kind]`)) {
    if ((await b.evaluate(e => e.textContent.trim())) === text) return b.click();
  }
  throw new Error(`no choice "${text}"`);
};
/** A wrong choice's wobble, until it clears and the choices take a tap again. */
const wobbleEnds = async () => {
  await until(async () => (await choiceStates()).some(c => c.state === 'wrong'), 1500, 40);
  await until(async () => !(await choiceStates()).some(c => c.state === 'wrong'), 3000, 40);
  await wait(150);
};
const marked = async () => (await choiceStates()).some(c => c.state === 'right' || c.state === 'revealed');

async function openRace(players) {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  const cards = await page.$$(at('grade-card'));
  let picked = false;
  for (const c of cards) {
    if (/3\s*&\s*4|3rd/.test(await c.evaluate(e => e.textContent))) { await c.click(); picked = true; break; }
  }
  if (!picked) throw new Error('no 3rd & 4th card on Grade Select');
  await page.waitForSelector(at('hub'));
  await hook();
  let tile = null;
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('River Race')) tile = t;
  if (!tile) throw new Error('no River Race tile on the 3rd & 4th shelf');
  await tile.click();
  await page.waitForSelector(at('play'));
  // the number of players, on the start screen in place of "how tricky"
  const options = await page.$$eval(at('start-option'), bs => bs.map(b => b.textContent.trim()));
  ok('the start screen offers 1 to 5 players', options.join() === data.labels.join(), options.join(', '));
  await (await page.$$(at('start-option')))[players - 1].click();
  const pressed = await page.$$eval(at('start-option'), bs => bs.map(b => b.getAttribute('aria-pressed')));
  ok(`${players} picked`, pressed[players - 1] === 'true' && pressed.filter(p => p === 'true').length === 1, pressed.join());
  await page.click(at('play'));
}

async function race(players) {
  console.log(`\n— a race with ${players} player${players === 1 ? '' : 's'}`);
  await openRace(players);
  // alone, the first story opens at once; in a race, the river and the first Go
  await until(async () => (await page.$(at('race-passage'))) || (await page.$(at('race-go'))));
  const bar = await page.evaluate(() => document.body.innerText.match(/Round\s+\d+\s+of\s+(\d+)/i)?.[1]);
  ok('the bar says 20', bar === '20', `of ${bar}`);
  const finish = Math.ceil(20 / players);

  const steps = Array(players).fill(0);
  let expected = 0;
  let turnNo = 0;
  let lanesSeen = false;
  const kinds = new Set();
  let shownEarly = 0, markedAfterMiss = 0, lostTurn = 0, shownMoved = 0, notShown = 0, rightStill = 0, outOfTurn = 0, missedHint = 0, readWrong = 0;
  let misses = 0, threeMisses = 0;
  let winner = null;

  while (turnNo < 60) {
    // the river between turns: whose turn it is, then Go (alone, the first turn opens at once)
    const where = await until(async () => (await page.$(at('race-passage'))) ? 'turn' : (await page.$(`${at('race-go')}:not([disabled])`)) ? 'go' : null);
    if (where === 'go') {
      const lanes = await river();
      if (!lanesSeen) {
        lanesSeen = true;
        ok(`${players} lane${players === 1 ? '' : 's'}, each ${finish} steps to the finish`, lanes.length === players && lanes.every(l => l.finish === finish && l.steps === steps[lanes.indexOf(l)]), lanes.map(l => `${l.name} ${l.steps}/${l.finish}`).join(', '));
      }
      if (lanes.findIndex(l => l.current) !== expected) outOfTurn += 1;
      await page.click(at('race-go'));
      await page.waitForSelector(at('race-passage'));
    } else if (!where) {
      ok('the next turn comes', false, `stuck after turn ${turnNo}`);
      break;
    }
    const whoNow = async () => (players > 1 ? page.$eval(at('race-who'), e => e.textContent.trim()) : '');
    const who = await whoNow();
    if (players > 1 && !who.endsWith(data.boats[expected].name)) outOfTurn += 1;
    const text = await page.$eval(at('race-passage'), e => e.textContent.trim());
    const question = await page.$eval(at('race-question'), e => e.textContent.trim());
    const passage = passageOf(text);
    const ask = askOf(question);
    if (!passage || !ask) {
      ok('the passage and question are from the data', false, `${text.slice(0, 40)}… / ${question}`);
      break;
    }
    kinds.add(ask);
    const choices = passage[ask];
    const textOf = kind => choices.find(c => c.kind === kind).text;
    if ((await choiceStates()).some(c => c.state)) shownEarly += 1;

    // "Read it to me" on the first turn: every sentence, then the question
    if (turnNo === 0) {
      await page.evaluate(() => { window.__sequences = []; });
      await page.click(at('read-to-me'));
      const want = [...passage.lines.map(l => l.text), data.questions[ask].text];
      const heard = (await until(async () => (await sequences()).at(-1), 3000)) ?? [];
      if (heard.join('|') !== want.join('|')) readWrong += 1;
      ok('"Read it to me" says the passage, then the question', readWrong === 0, `${heard.length} parts`);
    }

    // right mostly; missed once and then right now and then; missed three times now and then
    const plan = turnNo % 6 === 2 ? 'once' : turnNo % 6 === 4 ? 'three' : 'right';
    const wrongs = plan === 'once' ? ['detail'] : plan === 'three' ? ['detail', 'big', 'notSaid'] : [];
    const mover = expected;
    for (const [i, kind] of wrongs.entries()) {
      await clearSaid();
      await tap(textOf(kind));
      misses += 1;
      const third = i === 2;
      const line = third ? data.shown : data.hints[kind].text;
      if (!(await until(async () => (await said()).includes(line), 4000))) {
        if (third) notShown += 1;
        else missedHint += 1;
      }
      if (third) break;
      await wobbleEnds();
      // never marked, and still this player's question
      if (await marked()) markedAfterMiss += 1;
      const still = (await page.$(at('race-passage'))) && (await page.$eval(at('race-passage'), e => e.textContent.trim())) === text && (await whoNow()) === who;
      if (!still) lostTurn += 1;
    }
    if (plan === 'three') {
      threeMisses += 1;
      // the right answer shows, and no other
      const states = await until(async () => {
        const s = await choiceStates();
        return s.some(c => c.state === 'revealed') ? s : null;
      }, 3000, 40);
      if (!states || states.find(c => c.state === 'revealed').text !== textOf('right') || states.some(c => c.state === 'right')) notShown += 1;
    } else {
      await tap(textOf('right'));
    }

    // the river again, the boat moved (or not), and the next player's Go, or the winner
    await until(async () => (await page.$(`${at('race-go')}:not([disabled])`)) || (await page.$(at('race-winner'))), 15000);
    await wait(900);
    const after = await river();
    if (plan !== 'three') steps[mover] += 1;
    if (after.some((l, i) => l.steps !== steps[i])) {
      if (plan === 'three') shownMoved += 1;
      else rightStill += 1;
    }
    // from where the boats are now, so one miss isn't counted again at every later turn
    after.forEach((l, i) => { steps[i] = l.steps; });
    turnNo += 1;
    if (await page.$(at('race-winner'))) {
      winner = mover;
      break;
    }
    expected = (expected + 1) % players;
  }

  ok('turns go round in order', outOfTurn === 0, `${outOfTurn} out of turn`);
  ok('a right answer moves that boat one step, after a miss too', rightStill === 0, `${rightStill} didn't`);
  ok('a miss gets Luna’s hint for what was wrong', missedHint === 0, `${misses} misses, ${missedHint} without`);
  ok('after a miss, the same player tries the same question', lostTurn === 0, `${lostTurn} lost`);
  ok('the third miss shows the right answer, and Luna says so', threeMisses > 0 && notShown === 0, `${threeMisses} turns, ${notShown} not shown`);
  ok('the third miss moves no boat, and the turn passes', shownMoved === 0, `${shownMoved} moved`);
  ok('no choice is marked before it’s solved, nor after a miss before the third', shownEarly + markedAfterMiss === 0, `${shownEarly} early, ${markedAfterMiss} after a miss`);
  ok('both kinds of question come up', kinds.size === 2, [...kinds].join(', '));
  const end = await river();
  const first = steps.findIndex(s => s >= finish);
  ok('the first boat to the finish wins', winner !== null && winner === first && end[winner].won && end.filter(l => l.steps >= finish).length === 1, `${turnNo} questions; ${end.map(l => `${l.name} ${l.steps}`).join(', ')}`);
  const star = winner === null ? false : await page.evaluate(i => document.querySelectorAll('[data-shot="race-lane"]')[i].querySelector('[data-state="reached"]') !== null, winner);
  ok('its star fills', star);
  const banner = await page.$eval(at('race-winner'), e => e.textContent.trim()).catch(() => '');
  ok('the river says who won', players === 1 ? banner.includes('You made it') : banner.includes(`${data.boats[winner ?? 0].name} wins`), banner);
  const done = await until(() => page.$(at('shell-reward')), 9000);
  ok('the done screen follows', !!done);
}

try {
  await race(1);
  await race(3);
} catch (e) {
  ok('the race plays', false, e.message);
}
await browser.close();
const failed = results.filter(r => !r).length;
console.log(failed ? `\nSOME FAILED: ${failed}` : `\nALL PASS: ${results.length} checks`);
process.exit(failed ? 1 : 0);
