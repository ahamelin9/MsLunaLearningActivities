#!/usr/bin/env node
// Does Comma Train play as GAME-13a, 13b and 13c say? In a browser, as a
// child would:
//
//   node .claude/skills/know-how/comma-train-check.mjs [port=5199]
//
// Needs Vite running on the port. With a fresh save, at 3rd & 4th:
// - the start screen: the rule box, four level cards all open, level 1
//   picked, the comma before "and" needed, "Start Level 1!" and "10 sentences
//   a round", a welcome line first, above the tickets bar (GAME-13f), the
//   tickets bar and the class train with its first car; a level
//   and "Either way is fine" picked are kept after a reload;
// - level 1: "Which sentence uses commas correctly?" on screen and said
//   (GAME-13f); "Sentence 1 of 10" and 10 dots, plain dots with no ticket,
//   the round's tickets apart from them, and the tickets bar over them,
//   filling as each ticket is won and emptying at 10, with no ticket counted
//   twice as the round ends; the two rows a grid, each dot under its ticket
//   and the words lined up, on one line, at every iPad size, a window between
//   them and a narrow one, the buttons beside or under by the room, and with
//   every car on; three sentences, one right; a wrong one greys out, says
//   what's wrong and "Try another one!"; the right one then wins 1 ticket,
//   pops up "+1 ticket!" at the top and lets it go, and shows what happened
//   in green ("Right on the second try! +1 ticket"), the why and the train,
//   a car a thing, and Luna says the why (after a miss, or the first time in
//   a round; a first-try answer after that gets only a cheer);
// - level 2: a wrong Check colours each thing and marks the wrong comma, and
//   says so; the second says "Last try"; the third puts the right commas in;
//   the list's cars and words are sky, lilac, caramel, teal and stone (GAME-13g);
//   right the first time wins 2 tickets, in green; a missed one says "Not
//   this time" in red, with its dot red and no pop-up; a pick right on the
//   third try says so, in red; from 9 tickets, a first-try right pops up a
//   new car; with the comma before "and" needed, leaving it out is "So
//   close!", and either way it's right;
// - "Read it to me" says the sentence with its commas;
// - a comma never starts a line apart from its word, at widths from 700
//   to 1180 (each word and its space are kept together);
// - level 3: a sentence of two things is right with no comma;
// - level 4: every sentence starts with a mistake and a comma in it; Start
//   over puts the mistakes back; only the right commas win;
// - a round's end: the title, "N/10 right the first time", the tickets, the
//   stars from right answers only (9 of 10, played quickly, is 2 stars and a
//   good round's title, not the top one's), the sentences to look at again,
//   Play again and Pick a different level; from 9 tickets, a new car's
//   pop-up, the car on the train and the rest of the tickets kept; a
//   seasonal car only in its season;
// - the class train: the cars won named, the rest "???", the seasonal ones
//   marked; Start a new train asks first, Keep my train keeps it, and Yes
//   leaves the first car and no tickets;
// - level 2's spaces are dashed slots about as tall as the words, a comma
//   put in sits inside its slot, drawn solid, until Check, and each new
//   sentence has Luna ask its question again;
// - the train rolls in after an answer, and under Reduce Motion stands still
//   with its words shown.
// It fails with first-try tickets at 2 and with level 4 dealt already right
// (2026-12-11), and on GAME-13f's code before (8 sentences, the old
// question, no welcome, a ticket for each dot). The right answers come from
// the game's own rule and data, imported in the page. What Luna is asked to
// say is logged where the app says it (pronunciation.say), clip or not, so
// the check holds once lines are rendered.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.slice(2).find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'ms_luna_learning_progress_v1';

let failed = false;
const report = (ok, what, detail) => {
  if (!ok) failed = true;
  console.log(`${ok ? '✅' : '❌'} ${what}${ok || detail === undefined ? '' : `  (${typeof detail === 'string' ? detail : JSON.stringify(detail)})`}`);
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
const saidSoon = (text, ms = 6000) => page.waitForFunction(t => window.__said.some(s => s.includes(t)), { timeout: ms }, text).then(() => true, () => false);

/** Into the Reading app at 3rd & 4th, then Comma Train's start screen. */
async function openGame() {
  if (await page.$(at('shell-back'))) await page.click(at('shell-back'));
  if (!(await page.$(at('game-tile')))) {
    await page.click(at('open-reading'));
    await page.waitForSelector(`${at('grade-card')}, ${at('game-tile')}`);
    for (const c of await page.$$(at('grade-card'))) if (/3\s*&\s*4/.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
  }
  await page.waitForSelector(at('game-tile'));
  let tile = null;
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Comma Train')) tile = t;
  if (!tile) return false;
  await tile.click();
  await page.waitForSelector(at('train-start'));
  await wait(600);
  await listen();
  return true;
}

/** Comma Train's save, as the device keeps it. */
const save = () => page.evaluate(k => JSON.parse(localStorage.getItem(k))?.gameSetups?.['comma-train'], KEY);
/** Writes Comma Train's save, then reloads into its start screen. */
async function withSave(setup) {
  await page.evaluate((k, setup) => {
    const p = JSON.parse(localStorage.getItem(k));
    p.gameSetups = { ...p.gameSetups, 'comma-train': setup };
    localStorage.setItem(k, JSON.stringify(p));
  }, KEY, setup);
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await openGame();
}

const start = async () => {
  await page.click(at('train-go'));
  // 3rd & 4th games show how to play first (GAME-18a, 18d): step past it
  await page.waitForSelector(`${at('howto-skip')}, ${at('train-question')}`, { timeout: 5000 }).catch(() => {});
  if (await page.$(at('howto-skip'))) {
    // the step's line isn't the round's: forget it, so what the round opened with is all that's kept
    await page.evaluate(() => { window.__said = []; });
    await page.click(at('howto-skip'));
  }
  await page.waitForSelector(at('train-question'));
  await wait(900);
  // what Luna said as the round opened (its question), kept before the log is cleared
  await page.evaluate(() => { window.__saidAtStart = window.__said.slice(); });
  await forget();
};

/** The sentence on the stage, from the game's own rule and data. */
const now = () =>
  page.evaluate(async () => {
    const { LISTS } = await import('/src/data/grade34/commas.ts');
    const R = await import('/src/apps/reading/games/CommaTrain/commaRules.ts');
    const all = Object.values(LISTS).flat().map(s => R.parseList(s.marked));
    const q = s => [...document.querySelectorAll(`[data-shot="${s}"]`)];
    const options = q('train-option').map(o => o.getAttribute('aria-label'));
    const words = q('train-word').map(w => w.textContent).join(' ');
    const list = options.length ? all.find(l => options.includes(l.said)) : all.find(l => l.words.join(' ') === words);
    return {
      said: list.said,
      n: list.items.length,
      words: list.words,
      right: R.rightCommas(list),
      last: list.last,
      why: R.whyOf(list),
      joiner: list.joiner,
      options,
      placed: q('train-gap').map((g, i) => (g.getAttribute('aria-pressed') === 'true' ? i : -1)).filter(i => i >= 0),
      mistakes: options.map(o => R.mistakeOf(list, R.commasOf(o).commas, 'needed'))
    };
  });

/** Taps the gaps to these commas (from wherever they are), then Check. */
const place = commas =>
  page.evaluate(async commas => {
    document.querySelectorAll('[data-shot="train-gap"]').forEach((gap, i) => {
      if ((gap.getAttribute('aria-pressed') === 'true') !== commas.includes(i)) gap.click();
    });
    await new Promise(r => setTimeout(r, 150));
  }, commas);
const check = () => page.click(at('train-check'));
/** The game takes taps again (Luna has finished answering), or the sentence is over and Next is awake. */
const settle = () =>
  page
    .waitForFunction(
      () => !document.querySelector('[data-shot="train-play"]')?.dataset.busy || document.querySelector('[data-shot="train-next"]:not([disabled])'),
      { timeout: 30000 }
    )
    .then(() => wait(300));
const next = async () => {
  await page.waitForSelector(`${at('train-next')}:not([disabled])`, { timeout: 20000 });
  await page.evaluate(() => document.querySelector('[data-shot="train-next"]').click());
  await wait(500);
  await forget();
};
const text = s => page.$eval(at(s), e => e.textContent.trim()).catch(() => null);
const tickets = async () => Number((await text('train-round-tickets'))?.match(/\d+/)?.[0]);
/** The tickets bar over a round's counts: its "N of 10" (GAME-13f). */
const playBar = () => page.$eval('[data-shot="train-play"] [data-shot="tickets-bar"]', e => e.textContent.match(/\d+ of 10/)?.[0]).catch(() => null);
// the play's bar just after the round's last answer, before the end screen
let lastPlayBar = null;
/** The pop-up for what was won (GAME-13f): its words, its state, and whether it can take a tap. */
const popUp = () =>
  page.evaluate(() => {
    const p = document.querySelector('[data-shot="train-won"]');
    return p ? { said: p.textContent.trim(), state: p.dataset.state, font: getComputedStyle(p).fontFamily.split(',')[0].replace(/["']/g, ''), taps: getComputedStyle(p.parentElement).pointerEvents !== 'none', top: Math.round(p.getBoundingClientRect().top - document.querySelector('[data-shot="train-play"]').getBoundingClientRect().top) } : null;
  });
/** The answer box once a sentence is over (GAME-13f): what happened, its colour, and the why. */
const answerBox = () =>
  page.evaluate(() => {
    const box = document.querySelector('[data-shot="train-why"]');
    if (!box) return null;
    const happened = box.querySelector('[data-shot="train-happened"]');
    const role = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const probe = document.createElement('i');
    document.body.append(probe);
    const colour = name => {
      probe.style.color = role(name);
      return getComputedStyle(probe).color;
    };
    const out = {
      happened: happened?.textContent,
      // what a child reads is in the reading font, Andika (foundations.md)
      font: happened ? getComputedStyle(happened).fontFamily.split(',')[0].replace(/["']/g, '') : null,
      whyFont: getComputedStyle(box).fontFamily.split(',')[0].replace(/["']/g, ''),
      why: box.textContent.slice(happened?.textContent.length ?? 0),
      state: box.dataset.state,
      edge: getComputedStyle(box).borderTopColor,
      green: colour('--right-edge'),
      red: colour('--try-again-edge')
    };
    probe.style.display = 'none';
    return out;
  });
/** Answers the sentence right: the right option, or the right commas and Check. */
const solve = async () => {
  const s = await now();
  if (s.options.length) await page.evaluate(said => [...document.querySelectorAll('[data-shot="train-option"]')].find(o => o.getAttribute('aria-label') === said).click(), s.said);
  else {
    await place(s.right);
    await check();
  }
  await settle();
  return s;
};
/** The rest of the round, every sentence right, to the end screen. */
const finishRound = async () => {
  for (let guard = 0; guard < 30; guard += 1) {
    if (await page.$(at('train-summary'))) break;
    if (await page.$(at('train-next'))) {
      const last = (await text('train-next')).includes('results');
      await next();
      if (last) lastPlayBar = await playBar();
      if (last) break;
    } else await solve();
  }
  await page.waitForSelector(at('train-summary'), { timeout: 20000 });
  await wait(1500);
};

await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });

const opened = await openGame();
report(opened, 'Comma Train is on the 3rd & 4th shelf, and opens on its own start screen');
if (!opened) {
  await browser.close();
  process.exit(1);
}

// ---- the start screen (GAME-13a, 13c)
const startScreen = () =>
  page.evaluate(() => {
    const q = s => [...document.querySelectorAll(`[data-shot="${s}"]`)];
    return {
      rule: q('train-rule')[0]?.textContent ?? '',
      levels: q('train-level').map(b => ({ name: b.textContent.trim(), picked: b.getAttribute('aria-pressed') === 'true', locked: b.disabled || b.getAttribute('aria-disabled') === 'true' })),
      needed: q('train-comma-needed')[0]?.getAttribute('aria-pressed'),
      either: q('train-comma-either')[0]?.getAttribute('aria-pressed'),
      go: q('train-go')[0]?.textContent.trim(),
      body: document.querySelector('[data-shot="train-start"]').textContent,
      // the welcome line, and whether it comes before the tickets bar
      welcome: q('train-welcome')[0]?.textContent ?? '',
      welcomeFirst: q('train-start')[0]?.firstElementChild === q('train-welcome')[0] && !!(q('train-welcome')[0]?.compareDocumentPosition(q('tickets-bar')[0]) & Node.DOCUMENT_POSITION_FOLLOWING),
      bar: q('tickets-bar')[0]?.textContent ?? '',
      train: q('class-train')[0]?.textContent.match(/\d+ of \d+/)?.[0]
    };
  });
let s0 = await startScreen();
report(/three or more things/.test(s0.rule) && /Only two things\? No comma/.test(s0.rule), 'the start screen shows the rule box, with an example of each', s0.rule);
report(s0.levels.length === 4 && s0.levels.every(l => !l.locked) && s0.levels[0].picked && s0.levels.filter(l => l.picked).length === 1, 'four level cards, all open, level 1 picked', s0.levels);
report(s0.needed === 'true' && s0.either === 'false', 'the comma before "and" is needed at first', s0);
report(s0.go === 'Start Level 1!' && /\b10 sentences a round/.test(s0.body), '"Start Level 1!" and "10 sentences a round"', s0.go);
report(
  s0.welcomeFirst && /^All aboard!/.test(s0.welcome) && /tickets/.test(s0.welcome) && /right/.test(s0.welcome),
  'the start screen opens with a welcome line, above the tickets bar, saying tickets come from right answers (GAME-13f)',
  { welcome: s0.welcome, first: s0.welcomeFirst }
);
report(/0 of 10 tickets/.test(s0.bar) && s0.train === '1 of 16', 'the tickets bar at 0 of 10, the class train with its first car', { bar: s0.bar, train: s0.train });
await (await page.$$(at('train-level')))[2].click();
await page.click(at('train-comma-either'));
await wait(400);
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await openGame();
s0 = await startScreen();
report(s0.levels[2].picked && s0.either === 'true' && s0.go === 'Start Level 3!', 'level 3 and "Either way is fine", picked, are kept after a reload', s0);

// ---- level 1 (GAME-13a)
await withSave({ level: 1, lastComma: 'needed', tickets: 0, cars: [] });
await start();
const counts = await page.evaluate(() => ({
  sentence: document.querySelector('[data-shot="train-counts"]').textContent,
  dots: document.querySelectorAll('[data-shot="train-dot"]').length,
  // a dot is a dot, not a ticket, and nothing in the row of dots is one (GAME-13f)
  ticketsInDots: document.querySelectorAll('[data-shot="train-dots"] svg').length + [...document.querySelectorAll('[data-shot="train-dot"]')].filter(d => d.tagName.toLowerCase() === 'svg').length,
  question: document.querySelector('[data-shot="train-question"]')?.textContent.trim()
}));
report(/Sentence 1 of 10/.test(counts.sentence) && counts.dots === 10, 'a round: "Sentence 1 of 10" and 10 dots', counts);
report(counts.ticketsInDots === 0, 'the dots are plain dots: no ticket among them (GAME-13f)', counts);
// the round's top is a grid (Alex, 2026-12-13: "line up the spacing in a
// better grid"): each dot centred under its ticket, the two rows' words
// starting at one line, each on one line, and this round's count on the
// tickets' row. It goes by its width (Alex, same day, on a browser window
// between the iPads' sizes: "first picture looks great but second not so
// much"): the buttons beside it while they fit, else under it on the left,
// and in a narrow box each row's words above its graphic
const topGrid = () =>
  page.evaluate(() => {
    const q = s => document.querySelector(`[data-shot="train-play"] [data-shot="${s}"]`);
    const mid = e => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; };
    const tickets = [...q('tickets-bar').querySelectorAll('svg')];
    const dots = [...q('train-dots').querySelectorAll('[data-shot="train-dot"]')];
    const words = [...document.querySelectorAll('[data-shot="train-play"] [data-shot="tickets-bar"] > :last-child, [data-shot="train-play"] [data-shot="train-counts"] > :last-child')];
    const line = e => parseFloat(getComputedStyle(e).lineHeight) || 24;
    return {
      pairs: tickets.length === 10 && dots.length === 10,
      offCentre: Math.max(...dots.map((d, i) => Math.abs(mid(d) - mid(tickets[i])))),
      wordsLeft: words.map(w => Math.round(w.getBoundingClientRect().left)),
      lines: words.map(w => Math.round(w.getBoundingClientRect().height / line(w))),
      roundOnTicketsRow: q('tickets-bar').contains(q('train-round-tickets')),
      ...(() => {
        const p = q('train-progress').getBoundingClientRect();
        const top = q('train-progress').parentElement.getBoundingClientRect();
        const b = q('read-to-me').parentElement.getBoundingClientRect();
        const under = b.top >= p.bottom - 1 && Math.abs(b.left - p.left) <= 1;
        return {
          buttons: under ? 'under, on the left' : b.left >= p.right && b.top < p.bottom ? 'beside' : 'elsewhere',
          stacked: words[0].getBoundingClientRect().bottom <= tickets[0].getBoundingClientRect().top + 1 && words[1].getBoundingClientRect().bottom <= dots[0].getBoundingClientRect().top + 1,
          inside: p.right <= top.right + 1 && b.right <= top.right + 1
        };
      })()
    };
  });
const gridAt = async (width, height, buttons, stacked, what) => {
  await page.setViewport({ width, height, deviceScaleFactor: 1, hasTouch: true });
  await wait(400);
  const g = await topGrid();
  report(
    g.pairs && g.offCentre <= 1 && g.wordsLeft.length === 2 && g.wordsLeft[0] === g.wordsLeft[1] && g.lines.every(n => n === 1) && g.roundOnTicketsRow && g.inside && g.buttons === buttons && g.stacked === stacked,
    `${width}×${height}${what}: each dot under its ticket, the words lined up on one line each${stacked ? ', above them' : ''}, the buttons ${buttons} (GAME-13f)`,
    g
  );
};
await gridAt(1180, 820, 'beside', false, '');
await gridAt(1024, 768, 'beside', false, '');
await gridAt(960, 820, 'under, on the left', false, ', a window between the iPads');
await gridAt(820, 1180, 'under, on the left', false, '');
await gridAt(744, 1133, 'under, on the left', false, '');
await gridAt(620, 1000, 'under, on the left', true, ', a narrow window');
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
await wait(400);
report((await playBar()) === '0 of 10', 'the tickets bar shows over the counts, at the save\'s 0 of 10 (GAME-13f)', await playBar());
const askedAtStart = await page.evaluate(() => window.__saidAtStart ?? []);
report(counts.question === 'Which sentence uses commas correctly?' && askedAtStart.includes('Which sentence uses commas correctly?'), 'level 1 asks "Which sentence uses commas correctly?", on screen and said (GAME-13f)', { question: counts.question, said: askedAtStart });
let s = await now();
report(s.options.length === 3 && s.mistakes.filter(m => m === null).length === 1, 'level 1: three sentences, one right', s.options);
const wrongAt = s.mistakes.findIndex(m => m !== null);
await (await page.$$(at('train-option')))[wrongAt].click();
// it wobbles first, then greys out
await page.waitForFunction(i => document.querySelectorAll('[data-shot="train-option"]')[i]?.disabled, { timeout: 5000 }, wrongAt).catch(() => {});
await settle();
const afterMiss = await page.evaluate(i => ({ faded: document.querySelectorAll('[data-shot="train-option"]')[i].disabled, line: document.querySelector('[data-shot="train-wrong"]')?.textContent }), wrongAt);
const tryAnother = await saidSoon('Try another one!');
const wrongSaid = await page.evaluate(async (m, j) => (await import('/src/apps/reading/games/CommaTrain/lines.ts')).whatsWrong(m, j).text, s.mistakes[wrongAt], s.joiner);
report(afterMiss.faded && afterMiss.line === wrongSaid && tryAnother && (await said()).includes(wrongSaid), 'a wrong pick greys out, says what\'s wrong and "Try another one!"', { afterMiss, said: await said() });
await page.evaluate(said => [...document.querySelectorAll('[data-shot="train-option"]')].find(o => o.getAttribute('aria-label') === said).click(), s.said);
await wait(400);
const popped = await popUp();
report(popped?.said === '+1 ticket!' && popped.state === 'in' && !popped.taps && popped.top < 40, 'as it\'s right, a pop-up at the top says what it won, "+1 ticket!", and takes no tap (GAME-13f)', popped);
report(popped?.font === 'Andika', '… in the reading font, not the title font (GAME-13f)', popped?.font);
await settle();
const won = await page.evaluate(() => ({
  cars: document.querySelectorAll('[data-shot="train-car"]').length,
  next: document.querySelector('[data-shot="train-next"]')?.textContent
}));
const box = await answerBox();
report(box?.why === s.why && won.cars === s.n && /Next sentence/.test(won.next), 'the right one shows the why and the train, a car a thing, and Next sentence', { ...won, why: box?.why });
report(box?.happened === 'Right on the second try! +1 ticket' && box.state === 'right' && box.edge === box.green, 'the answer box says what happened, "Right on the second try! +1 ticket", in green (GAME-13f)', box);
report(box?.font === 'Andika' && box.whyFont === 'Andika', '… in the reading font, as the why, not the title font (GAME-13f)', box && { font: box.font, whyFont: box.whyFont });
report((await tickets()) === 1, 'right the second time wins 1 ticket', await tickets());
await page.waitForFunction(() => document.querySelector('[data-shot="train-won"]')?.dataset.state === 'gone', { timeout: 6000 }).catch(() => {});
report((await popUp())?.state === 'gone', 'the pop-up goes after a moment (GAME-13f)', await popUp());
report((await playBar()) === '1 of 10', 'and the tickets bar fills with it: 1 of 10', await playBar());
report(await saidSoon(s.why), 'Luna says the why after a miss', await said());

// ---- level 2: misses, "Last try", the answer shown; 3 tickets; the comma before "and"
await withSave({ level: 2, lastComma: 'needed', tickets: 0, cars: [] });
await start();
s = await now();
// each empty space is a slot to tap: a dashed rectangle about as tall as the words (Alex, 2026-12-11)
const slots = await page.$$eval(at('train-gap'), gs =>
  gs.map(g => {
    const r = g.firstElementChild.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), dashed: getComputedStyle(g.firstElementChild).borderStyle === 'dashed' };
  })
);
report(slots.every(r => r.w >= 24 && r.h >= 32 && r.h > r.w && r.dashed), 'each space to tap is a dashed slot, at least 24×32 and taller than wide', slots[0]);
// a comma put in stays in its slot until Check, drawn solid, so it still looks tappable (Alex, 2026-12-11)
await page.$eval(at('train-gap'), g => g.click());
await wait(300);
const boxed = await page.$eval(at('train-gap'), g => {
  const spot = g.firstElementChild;
  const r = spot.getBoundingClientRect();
  const c = spot.querySelector('*')?.getBoundingClientRect();
  return { comma: spot.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), edge: getComputedStyle(spot).borderStyle, inside: !!c && c.left >= r.left && c.right <= r.right };
});
report(boxed.comma === ',' && boxed.inside && boxed.w >= 24 && boxed.h >= 32 && boxed.edge === 'solid', 'a comma put in sits inside its slot, drawn solid, until Check', boxed);
await page.$eval(at('train-gap'), g => g.click());
await wait(300);
await forget();
await page.click(at('read-to-me'));
report(await saidSoon(s.said), '"Read it to me" says the sentence with its commas', await said());
// one comma in the wrong place: the first space that takes none (a list
// that starts the sentence takes one after its first word)
const stray = s.words.findIndex((_, i) => !s.right.includes(i));
await place([stray]);
await check();
await settle();
const marked = await page.evaluate(() => ({
  tints: [...document.querySelectorAll('[data-shot="train-word"]')].filter(w => w.dataset.tint).length,
  wrong: [...document.querySelectorAll('[data-shot="train-gap"]')].map((g, i) => (/wrong/.test(g.dataset.state ?? '') ? i : -1)).filter(i => i >= 0),
  filled: [...document.querySelectorAll('[data-shot="train-gap"]')].filter(g => /filled/.test(g.dataset.state ?? '')).length
}));
report(marked.tints >= s.n && marked.wrong.join() === String(stray) && marked.filled === 1, 'a wrong Check colours each thing and marks the wrong comma', { stray, ...marked });
report(await saidSoon('has its own color now'), 'and says the things are coloured to help', await said());
await check();
await settle();
report(await saidSoon('Last try'), 'the second wrong Check says "Last try"', await said());
await check();
await settle();
const shownNow = await page.evaluate(() => [...document.querySelectorAll('[data-shot="train-comma"]')].map(c => Number(c.dataset.after)));
report(shownNow.join() === s.right.join() && (await page.$(at('train-why'))) !== null && (await tickets()) === 0, 'the third puts the right commas in, with the why, and wins no ticket', { shownNow, right: s.right });
// the list's colours (GAME-13g): sky, lilac, caramel, teal, stone, in order,
// on its cars and its words, so only the answer box's green and red mean
// right and wrong
const listColours = await page.evaluate(() => {
  const probe = document.createElement('i');
  document.body.append(probe);
  const colour = v => {
    probe.style.color = `var(${v})`;
    return getComputedStyle(probe).color;
  };
  const want = ['--illo-squishy-sky', '--illo-squishy-lilac', '--illo-squishy-caramel', '--illo-train-teal', '--illo-stone'].map(colour);
  probe.style.display = 'none';
  const cars = [...document.querySelectorAll('[data-shot="train-car"]')].map(c => getComputedStyle(c.firstElementChild).backgroundColor);
  const words = [...document.querySelectorAll('[data-shot="train-word"][data-tint]')].map(w => ({ tint: Number(w.dataset.tint), fill: getComputedStyle(w).backgroundColor }));
  return { want, cars, words };
});
report(
  listColours.want.every(c => c !== 'rgba(0, 0, 0, 0)' && c !== '') &&
    listColours.cars.length >= 3 &&
    listColours.cars.every((c, k) => c === listColours.want[k]) &&
    listColours.words.length >= 3 &&
    listColours.words.every(w => w.fill === listColours.want[w.tint - 1]),
  'the list\'s cars and words are sky, lilac, caramel, teal and stone, in order: no green, pink or yellow (GAME-13g)',
  listColours
);
const missedBox = await answerBox();
report(missedBox?.happened === 'Not this time. Here’s the right way:' && missedBox.state === 'missed' && missedBox.edge === missedBox.red && missedBox.why === s.why, 'the answer box says it was missed, "Not this time. Here’s the right way:", in red (GAME-13f)', missedBox);
report((await popUp()) === null, 'a missed sentence pops up nothing: it won nothing (GAME-13f)', await popUp());
const dot = await page.$eval(at('train-dot'), d => ({ state: d.dataset.state, tag: d.tagName.toLowerCase(), fill: getComputedStyle(d).backgroundColor, roundTickets: Number(document.querySelector('[data-shot="train-round-tickets"]')?.textContent.match(/\d+/)?.[0]) }));
report(dot.state === 'missed' && dot.tag !== 'svg' && dot.roundTickets === 0, 'its dot is marked missed, a dot and not a ticket, and the round has no ticket for it (GAME-13f)', dot);
report(dot.fill === missedBox?.red, 'a missed dot is filled red, the try-again edge, as a right one is green (GAME-13f)', { fill: dot.fill, red: missedBox?.red });
// a new sentence: Luna asks its question, so her bubble no longer holds the last one's why
await page.waitForSelector(`${at('train-next')}:not([disabled])`, { timeout: 20000 });
await forget();
await page.evaluate(() => document.querySelector('[data-shot="train-next"]').click());
report(await saidSoon('Tap the spaces where the commas belong.'), 'Next sentence: Luna asks the question again', await said());
await wait(500);
await forget();
s = await now();
// the comma before "and" left out, while it's needed
if (s.last !== null) {
  await place(s.right.filter(g => g !== s.last));
  await check();
  await settle();
  report((await text('train-wrong'))?.startsWith('So close!'), 'needed: leaving out the comma before "and" is "So close!"', await text('train-wrong'));
  await place(s.right);
  await check();
  await settle();
  report((await tickets()) === 1, 'then right: 1 ticket', await tickets());
}
await next();
s = await solve();
await wait(400);
const poppedFirst = await popUp();
report((await tickets()) === 3, 'right the first time wins 2 tickets (Alex, 2026-12-13; hers 3)', await tickets());
// (solve waits for Check to be taken, so the pop-up may already be fading)
report(poppedFirst?.said === '+2 tickets!' && poppedFirst.state !== 'gone', 'and pops up "+2 tickets!" (GAME-13f)', poppedFirst);
await settle();
const firstBox = await answerBox();
report(firstBox?.happened === 'Right the first time! +2 tickets' && firstBox.state === 'right' && firstBox.edge === firstBox.green, 'the answer box says "Right the first time! +2 tickets", in green (GAME-13f)', firstBox);
// the rule was said on the sentence before (a miss), so a first-try right
// answer gets its cheer and no why (the GAME epic: Luna explains once)
await wait(2500);
report(!(await said()).includes(s.why) && (await page.$(at('train-why'))) !== null, 'right the first time, with the rule said already: a cheer, and the why only on screen', await said());

// either way: the comma before "and" left out is right
await withSave({ level: 2, lastComma: 'either', tickets: 0, cars: [] });
await start();
s = await now();
await place(s.right.filter(g => g !== s.last));
await check();
await settle();
report((await page.$(at('train-why'))) !== null && (await tickets()) === 2, 'either way: the comma before "and" left out is right the first time', await tickets());

// ---- level 3: a sentence of two things, right with no comma (GAME-13b)
await withSave({ level: 3, lastComma: 'needed', tickets: 0, cars: [] });
await start();
// a space never starts a line apart from its word (Alex, 2026-12-11: a comma
// hung alone at a line's start): the first long sentence, every space filled,
// at widths from a phone's to the big iPad's
for (let i = 0; i < 8 && (await now()).n === 2; i += 1) {
  await solve();
  await next();
}
for (const g of await page.$$(at('train-gap'))) await g.evaluate(b => b.click());
const lonely = [];
let wrapped = 0;
for (let width = 700; width <= 1180; width += 8) {
  await page.setViewport({ width, height: 820, deviceScaleFactor: 1, hasTouch: true });
  const found = await page.$$eval(at('train-gap'), gaps =>
    gaps.map(g => {
      const word = g.previousElementSibling.getBoundingClientRect();
      const gap = g.getBoundingClientRect();
      return { after: g.previousElementSibling.textContent, apart: Math.abs(gap.top + gap.height / 2 - (word.top + word.height / 2)) > word.height / 2 };
    })
  );
  const lines = new Set(await page.$$eval(at('train-word'), ws => ws.map(w => Math.round(w.getBoundingClientRect().top))));
  if (lines.size > 1) wrapped += 1;
  for (const f of found) if (f.apart) lonely.push(`${width}: after "${f.after}"`);
}
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
report(wrapped > 0 && lonely.length === 0, 'a comma never starts a line apart from its word, at 61 widths', { wrapped, lonely: lonely.slice(0, 4) });
// a fresh round for the rest: the resizes leave this one's sentence however they left it
await withSave({ level: 3, lastComma: 'needed', tickets: 0, cars: [] });
await start();
let two = false;
for (let i = 0; i < 8 && !two; i += 1) {
  s = await now();
  if (s.n === 2) {
    two = true;
    await check();
    await settle();
    report((await page.$(at('train-why'))) !== null && (await tickets()) >= 2, 'level 3: a sentence of two things is right with no comma');
  } else {
    await solve();
    await next();
  }
}
report(two, 'level 3 deals a sentence of two things');

// ---- level 4: a broken train (GAME-13b)
await withSave({ level: 4, lastComma: 'needed', tickets: 0, cars: [] });
await start();
let brokenOk = true;
let overOk = true;
for (let i = 0; i < 8; i += 1) {
  s = await now();
  const startedWith = s.placed;
  const R = await page.evaluate(async (said, placed) => {
    const { LISTS } = await import('/src/data/grade34/commas.ts');
    const M = await import('/src/apps/reading/games/CommaTrain/commaRules.ts');
    const list = Object.values(LISTS).flat().map(x => M.parseList(x.marked)).find(l => l.said === said);
    return M.mistakeOf(list, placed, 'needed');
  }, s.said, startedWith);
  if (!R || !startedWith.length) brokenOk = false;
  if (i === 0) {
    await place(s.right);
    await page.click(at('train-start-over'));
    await wait(200);
    const back = (await now()).placed;
    if (back.join() !== startedWith.join()) overOk = false;
  }
  await solve();
  if (i < 7) await next();
}
report(brokenOk, 'level 4: every sentence starts with a mistake and a comma in it');
report(overOk, 'Start over puts the mistakes back');

// ---- a round's end, a new car (GAME-13a, 13c)
await withSave({ level: 1, lastComma: 'needed', tickets: 9, cars: ['teddy'] });
await start();
s = await now();
const missWith = s.mistakes.findIndex(m => m !== null);
await (await page.$$(at('train-option')))[missWith].click();
await settle();
await (await page.$$(at('train-option')))[s.mistakes.findLastIndex(m => m !== null)].click();
await settle();
const missedSaid = s.said;
report((await playBar()) === '9 of 10', 'from 9 tickets saved, the bar shows 9 of 10 while a missed sentence wins none', await playBar());
await solve();
await settle();
const thirdBox = await answerBox();
report(thirdBox?.happened === 'Third try. No tickets this time.' && thirdBox.state === 'missed' && thirdBox.edge === thirdBox.red && (await popUp()) === null, 'a pick right only on the third try: "Third try. No tickets this time.", in red, with no pop-up (GAME-13f)', thirdBox);
await next();
await solve();
await wait(400);
const poppedCar = await popUp();
report(poppedCar?.said === '+2 tickets! A new car for your class train!', 'right the first time from 9: the pop-up says "+2 tickets! A new car for your class train!" (GAME-13f)', poppedCar);
await settle();
report((await playBar()) === '1 of 10', 'and the bar fills to 10 and empties, showing 1 of 10, as hers (GAME-13f)', await playBar());
await finishRound();
const popup = await page.$(at('new-car'));
const popupText = popup ? await popup.evaluate(e => e.textContent) : '';
report(popup && /A new car joined your train!/.test(popupText) && /All aboard!/.test(popupText), 'from 9 tickets, a new car\'s pop-up: its picture, name and "All aboard!"', popupText);
for (let n = 0; await page.$(at('new-car')) && n < 5; n += 1) {
  await page.click(at('new-car-ok'));
  await wait(300);
}
const end = await page.evaluate(() => ({
  title: document.querySelector('[data-shot="train-summary"] h2')?.textContent,
  boxes: document.querySelector('[data-shot="train-boxes"]')?.textContent,
  stars: document.querySelector('[data-shot="shell-reward"] [aria-label$="of 3 stars"]')?.getAttribute('aria-label'),
  missed: [...document.querySelectorAll('[data-shot="train-missed"]')].map(m => m.textContent),
  again: document.querySelector('[data-shot="play-again"]')?.textContent,
  change: document.querySelector('[data-shot="change-setup"]')?.textContent
}));
report(
  /What a ride!/.test(end.title ?? '') && /9\/10\s*right the first time/.test(end.boxes ?? '') && /tickets/.test(end.boxes ?? ''),
  'the end: "9/10 right the first time", the tickets, and the title of a good round, not the top one',
  end
);
// stars from right answers only (Alex, 2026-12-11): a quick play's time lifts
// none, so 9 of 10 is 2 stars, as the title says
report(end.stars === '2 of 3 stars', 'the end: 9 of 10 right, played quickly, is 2 stars', end.stars);
report(end.missed.length === 1 && end.missed[0] === missedSaid, 'the sentence missed is the one to look at again, written right', end.missed);
report(/Play again/.test(end.again ?? '') && /Pick a different level/.test(end.change ?? ''), 'Play again and Pick a different level', end);
const after = await save();
report(after.cars.length >= 2 && after.cars[0] === 'teddy' && after.tickets < 10, 'the new car is kept on the device, and the tickets left over', after);
report(lastPlayBar === `${after.tickets} of 10`, 'as the round ended, the play\'s bar showed what was kept, no ticket counted twice (GAME-13f)', { lastPlayBar, kept: after.tickets });
const season = await page.evaluate(async () => {
  const { CARS, nextCar } = await import('/src/apps/reading/games/CommaTrain/cars.ts');
  const plain = CARS.filter(c => !c.season).map(c => c.id);
  const winter = new Set();
  const summer = new Set();
  for (let i = 0; i < 200; i += 1) {
    winter.add(nextCar(plain, new Date(2026, 11, 11))?.id);
    summer.add(nextCar(plain, new Date(2026, 6, 4))?.id);
  }
  return { winter: [...winter], summer: [...summer] };
});
report(season.winter.join() === 'snowman' && season.summer.join() === 'beach', 'with every other car on, only the season\'s car can come', season);

// ---- the class train (GAME-13c)
await page.click(at('class-train'));
await page.waitForSelector(at('class-train-panel'));
const panel = await page.evaluate(() => ({
  spots: [...document.querySelectorAll('[data-shot="class-car"]')].map(c => ({ won: c.dataset.won === 'true', name: c.textContent.trim() })),
  title: document.querySelector('[data-shot="class-train-panel"]')?.textContent.match(/\d+ of 16/)?.[0]
}));
const wonSpots = panel.spots.filter(c => c.won);
const toWin = panel.spots.filter(c => !c.won);
report(
  panel.spots.length === 16 && wonSpots.every(c => / Car$/.test(c.name)) && toWin.every(c => /\?\?\?/.test(c.name)) && panel.title === `${wonSpots.length} of 16`,
  'the class train: 16 spots, the cars won named, the rest "???"',
  panel
);
report(['Fall only', 'Spring only', 'Summer only'].every(m => toWin.some(c => c.name.includes(m))), 'the seasonal cars still to win are marked with their season', toWin.map(c => c.name));
await page.click(at('class-train-reset'));
await wait(200);
report(/Uncouple every car and start over\?/.test((await text('class-train-over')) ?? ''), 'Start a new train asks first');
await page.click(at('class-train-reset-keep'));
await wait(200);
report((await save()).cars.length === after.cars.length, 'Keep my train keeps every car');
await page.click(at('class-train-reset'));
await wait(200);
await page.click(at('class-train-reset-yes'));
await wait(300);
const reset = await save();
const resetTitle = await page.$eval(at('class-train-panel'), e => e.textContent.match(/\d+ of 16/)?.[0]);
report(reset.cars.length === 0 && reset.tickets === 0 && resetTitle === '1 of 16', 'Yes, start over leaves the first car and no tickets', { reset, resetTitle });

// ---- Reduce Motion: the train stands still, its words shown at once
const moving = () =>
  page.$$eval(`${at('word-train')}, ${at('word-train')} *`, els =>
    els.filter(e => getComputedStyle(e).animationName !== 'none').map(e => `${e.tagName}.${e.className.baseVal ?? e.className}`)
  );
await withSave({ level: 1, lastComma: 'needed', tickets: 0, cars: [] });
await start();
await solve();
const rolls = await moving();
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await withSave({ level: 1, lastComma: 'needed', tickets: 0, cars: [] });
await start();
await solve();
const still = await moving();
const wordsShown = await page.$$eval(`${at('word-train')} ${at('train-car')}`, cars => cars.every(c => Number(getComputedStyle(c.firstElementChild ?? c).opacity) === 1));
report(rolls.length > 0 && still.length === 0 && wordsShown, 'the train rolls in, and under Reduce Motion stands still with its words shown', { rolls, still, wordsShown });

// every car on: the round's top says so in a few words, so the grid stays as
// with tickets (the whole sentence put the buttons under on the 1024 iPad and
// wrapped at 744)
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
const everyCar = await page.evaluate(async () => {
  const { CARS, FIRST_CAR } = await import('/src/apps/reading/games/CommaTrain/cars.ts');
  return CARS.map(c => c.id).filter(id => id !== FIRST_CAR);
});
await withSave({ level: 1, lastComma: 'needed', tickets: 10, cars: everyCar });
await start();
report(/^Every car is on!/.test((await text('tickets-bar')) ?? ''), 'every car on: the round\'s top says "Every car is on!" (GAME-13f)', await text('tickets-bar'));
await gridAt(1024, 768, 'beside', false, ', every car on');
await gridAt(744, 1133, 'under, on the left', false, ', every car on');
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });

await browser.close();
console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
