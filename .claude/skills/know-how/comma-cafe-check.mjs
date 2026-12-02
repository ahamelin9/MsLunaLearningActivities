#!/usr/bin/env node
// Does Comma Café play as GAME-13a says? In a browser, as a child would:
//
//   node .claude/skills/know-how/comma-cafe-check.mjs [port=5199]
//
// Needs Vite running on the port. With a fresh save, at 3rd & 4th:
// - the start screen asks for a level: level 1 picked, level 2 locked, and a
//   tap on the locked one says why and picks nothing;
// - level 1 plays all 20 rounds: a wrong sentence wobbles, nothing is marked
//   right or "revealed" before the third miss, and from the third the right
//   one is shown (FB-2), and only it; the right one wins;
// - its end opens level 2: "Play again" goes back to the start screen with
//   level 2 open and picked, still open after a reload (the device's save),
//   and it deals level 2's rounds;
// - level 2 accepts only the right gaps: a check with none, with one too many
//   or with one missing is wrong and marks no gap until the third miss, which
//   shows the gaps still needing a comma; the right commas are right without
//   the comma before "and" and with it, either way;
// - "Read it to me" says the sentence with its commas.
// The right answers come from the game's own rule and data, imported in the
// page. What Luna is asked to say is logged where the app says it
// (pronunciation.say), clip or not, so the check holds once lines are rendered.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.slice(2).find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const ROUNDS = 20;
const LOCKED_LINE = 'It opens when you finish the one before it.';

let failed = false;
const report = (ok, what) => {
  if (!ok) failed = true;
  console.log(`${ok ? '✅' : '❌'} ${what}`);
};

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
// the browser voice, for a line with no clip, ends at once and says nothing
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 0);
});
page.on('pageerror', e => report(false, `page error: ${e.message}`));

/** Logs every line Luna is asked to say into window.__said (after each load). */
const listen = () =>
  page.evaluate(async () => {
    window.__said = [];
    const { pronunciation } = await import('/src/utils/pronunciation.ts');
    if (pronunciation.__logged) return;
    pronunciation.__logged = true;
    const say = pronunciation.say;
    pronunciation.say = function (r, text, o) {
      window.__said.push(String(text));
      return say.call(this, r, text, o);
    };
  });
const said = () => page.evaluate(() => window.__said.slice());
const forget = () => page.evaluate(() => { window.__said = []; });

/** From home into Comma Café's start screen, at 3rd & 4th. */
const openGame = async () => {
  await page.click(at('open-reading'));
  const where = await Promise.race([
    page.waitForSelector(at('grade-card')).then(() => 'grades'),
    page.waitForSelector(at('hub')).then(() => 'hub')
  ]);
  if (where === 'grades') {
    const cards = await page.$$(at('grade-card'));
    const names = await Promise.all(cards.map(c => c.evaluate(e => e.textContent)));
    const grade34 = names.findIndex(n => /3rd/.test(n));
    report(grade34 >= 0, 'Grade Select offers 3rd & 4th');
    await cards[Math.max(0, grade34)].click();
    await page.waitForSelector(at('hub'));
  }
  let tile = null;
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Comma Café')) tile = t;
  if (!tile) return false;
  await tile.click();
  await page.waitForSelector(at('start-choice'));
  return true;
};

/** The start screen's level options: their words, picked, locked. */
const levels = () =>
  page.$$eval(at('start-option'), bs =>
    bs.map(b => ({ label: b.textContent.trim(), picked: b.getAttribute('aria-pressed') === 'true', locked: b.getAttribute('aria-disabled') === 'true' }))
  );

await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await listen();

const opened = await openGame();
report(opened, 'Comma Café is on the 3rd & 4th shelf, and opens on its level choice');
if (!opened) {
  await browser.close();
  process.exit(1);
}

// ---- the start screen: level 1 picked, level 2 locked
let shown = await levels();
report(
  shown.length === 2 && shown[0].picked && !shown[0].locked && shown[1].locked && !shown[1].picked,
  `a fresh save: Level 1 picked, Level 2 locked (${JSON.stringify(shown)})`
);
await wait(1500);
await forget();
await (await page.$$(at('start-option')))[1].click();
// the locked line follows "Level 2"; under a full check's load it can take
// a few seconds to start, so wait for it rather than a fixed time
await page.waitForFunction(t => window.__said.includes(t), { timeout: 5000 }, LOCKED_LINE).catch(() => {});
const lockedSaid = await said();
shown = await levels();
const bubble = await page.evaluate(t => document.body.innerText.includes(t), LOCKED_LINE);
report(
  lockedSaid.join(' | ') === `Level 2 | ${LOCKED_LINE}` && bubble && shown[0].picked && !shown[1].picked,
  `a tap on locked Level 2 says why and picks nothing (${JSON.stringify(lockedSaid)})`
);
await page.click(at('play'));
await page.waitForSelector(at('stage'));

/** The round's sentence, from the game's own rule and data: its gaps, and which option or gaps are right. */
const roundNow = () =>
  page.evaluate(async () => {
    const { COMMA_LEVELS } = await import('/src/data/grade34/commas.ts');
    const { parseList, commasOf, isRight } = await import('/src/apps/reading/games/CommaCafe/commaRules.ts');
    const lists = COMMA_LEVELS.flatMap(l => l.sentences.map(s => parseList(s.marked)));
    const bare = t => commasOf(t).words.join(' ');
    const stage = document.querySelector('[data-shot="stage"]');
    const options = [...stage.querySelectorAll('button[data-kind="phrase"]')].map(b => b.getAttribute('aria-label'));
    if (options.length) {
      const list = lists.find(l => bare(l.said) === bare(options[0]));
      return { kind: 'pick', options, right: options.findIndex(o => isRight(list, commasOf(o).commas)), said: list.said };
    }
    const shown = [...stage.querySelectorAll('[data-shot="comma-page"] > span')].map(s => s.textContent).filter(Boolean).join(' ');
    const list = lists.find(l => l.words.join(' ') === shown);
    return { kind: list ? 'tap' : 'none', shown, must: list?.must, either: list?.either, said: list?.said };
  });

/** Every piece on the stage marked right or revealed, with its place among the stage's buttons. */
const marked = () =>
  page.$$eval(`${at('stage')} button`, bs =>
    bs.map((b, i) => ({ i, state: b.dataset.state ?? '' })).filter(b => /\b(right|revealed)\b/.test(b.state))
  );
/** The level 2 gaps now marked "revealed". */
const revealedGaps = () =>
  page.$$eval(at('comma-gap'), gs => gs.map((g, i) => (/\brevealed\b/.test(g.dataset.state ?? '') ? i : -1)).filter(i => i >= 0));

/** Waits for the next round: the bar's round number moves on, or the done screen. */
const nextRound = async n => {
  await page.waitForFunction(
    k => document.querySelector('[data-shot="shell-reward"]') || new RegExp(`Round\\s+${k}\\s+of`).test(document.body.innerText),
    { timeout: 30000 },
    n
  );
  await wait(300);
};

// ---- level 1, to its end
let pickOk = 0;
for (let r = 1; r <= ROUNDS; r += 1) {
  const round = await roundNow();
  if (round.kind !== 'pick') {
    report(false, `level 1 round ${r} is a ${round.kind} round`);
    break;
  }
  const buttons = await page.$$(`${at('stage')} button[data-kind="phrase"]`);
  if (r === 1) {
    const [wrongA, wrongB] = [0, 1, 2].filter(i => i !== round.right);
    await buttons[wrongA].click();
    await wait(150);
    const state = await buttons[wrongA].evaluate(e => e.dataset.state);
    report(state === 'wrong' && (await marked()).length === 0, 'level 1: a wrong sentence wobbles, and nothing is marked');
    await wait(900);
    await buttons[wrongA].click();
    await wait(150);
    report((await marked()).length === 0, 'level 1: still nothing marked after a second miss');
    await wait(3500);
    await forget();
    await page.click(at('read-to-me'));
    await wait(300);
    const read = await said();
    report(read.length === 1 && read[0] === round.said, `level 1: "Read it to me" says "${round.said}", with its commas (${JSON.stringify(read)})`);
    await wait(2500);
    await buttons[wrongB].click();
    await wait(300);
    const states = await Promise.all(buttons.map(b => b.evaluate(e => e.dataset.state ?? '')));
    report(
      states[round.right] === 'revealed' && states.filter(s => /right|revealed/.test(s)).length === 1,
      `level 1: the third miss shows the right sentence, and only it (${JSON.stringify(states)})`
    );
    await wait(3500);
  }
  await buttons[round.right].click();
  await wait(150);
  if ((await buttons[round.right].evaluate(e => e.dataset.state)) === 'right') pickOk += 1;
  await nextRound(r + 1);
}
report(pickOk === ROUNDS, `level 1: all ${ROUNDS} rounds won by the right sentence (${pickOk})`);
report(Boolean(await page.$(at('shell-reward'))), 'level 1 ends on the done screen');

// ---- level 2 is open: "Play again" goes back to the levels, level 2 picked
await page.click(at('play-again'));
await page.waitForSelector(at('start-choice'));
shown = await levels();
report(shown[1] && !shown[1].locked && shown[1].picked, `"Play again": Level 2 open and picked (${JSON.stringify(shown)})`);
await page.reload({ waitUntil: 'networkidle0' });
await listen();
await openGame();
shown = await levels();
report(shown[1] && !shown[1].locked && shown[1].picked, `after a reload, Level 2 is still open: kept on the device (${JSON.stringify(shown)})`);
await page.click(at('play'));
await page.waitForSelector(at('stage'));
await wait(600);
const first = await roundNow();
report(first.kind === 'tap', `level 2 deals tap rounds (${first.kind})`);

/** Puts commas in exactly these gaps, checks, and says what the page and the gaps show. */
const tryCommas = async gaps => {
  const buttons = await page.$$(at('comma-gap'));
  for (const [i, b] of buttons.entries()) {
    const has = (await b.evaluate(e => e.getAttribute('aria-pressed'))) === 'true';
    if (has !== gaps.includes(i)) await b.click();
  }
  await page.click(at('comma-check'));
  await wait(200);
  return {
    page: await page.$eval(at('comma-page'), e => e.dataset.state ?? ''),
    marked: await marked(),
    revealed: await revealedGaps()
  };
};

if (first.kind === 'tap') {
  for (let r = 1; r <= 3; r += 1) {
    const round = await roundNow();
    const { must, either } = round;
    const extra = [...Array(round.shown.split(' ').length - 1).keys()].find(g => !must.includes(g) && g !== either);
    // the last leaves out a comma that must be there, keeping the one before "and"
    const missing = [...must.slice(0, -1), either].filter(g => g !== null);
    const tries = [
      ['no commas', []],
      ['one too many', [...must, extra]],
      ['one missing', missing]
    ];
    for (const [n, [what, gaps]] of tries.entries()) {
      const seen = await tryCommas(gaps);
      if (n < 2) {
        report(/wrong/.test(seen.page) && seen.marked.length === 0, `level 2 round ${r}: ${what} is wrong, and no gap is marked`);
      } else {
        const expect = must.filter(g => !missing.includes(g));
        report(
          /wrong/.test(seen.page) && seen.revealed.length === expect.length && expect.every(g => seen.revealed.includes(g)),
          `level 2 round ${r}: ${what} is wrong, and the third miss shows the gap still needing a comma (${JSON.stringify(seen.revealed)})`
        );
      }
      await wait(n < 2 ? 1200 : 4000);
    }
    // the comma before "and": without it in round 1, with it after
    const right = r === 1 || either === null ? must : [...must, either];
    const seen = await tryCommas(right);
    report(/right/.test(seen.page), `level 2 round ${r}: the right commas ${r === 1 ? 'without' : 'with'} the one before "and" are right`);
    await nextRound(r + 1);
  }
}

await browser.close();
console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
