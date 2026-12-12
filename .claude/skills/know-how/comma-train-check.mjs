#!/usr/bin/env node
// Does Comma Train play as GAME-13a, 13b and 13c say? In a browser, as a
// child would:
//
//   node .claude/skills/know-how/comma-train-check.mjs [port=5199]
//
// Needs Vite running on the port. With a fresh save, at 3rd & 4th:
// - the start screen: the rule box, four level cards all open, level 1
//   picked, the comma before "and" needed, "Start Level 1!" and "8 sentences
//   a round", the tickets bar and the class train with its first car; a level
//   and "Either way is fine" picked are kept after a reload;
// - level 1: "Sentence 1 of 8" and 8 dots; three sentences, one right; a
//   wrong one greys out, says what's wrong and "Try another one!"; the right
//   one then wins 1 ticket and shows the why and the train, a car a thing,
//   and Luna says the why (after a miss, or the first time in a round; a
//   first-try answer after that gets only a cheer);
// - level 2: a wrong Check colours each thing and marks the wrong comma, and
//   says so; the second says "Last try"; the third puts the right commas in;
//   right the first time wins 3 tickets; with the comma before "and" needed,
//   leaving it out is "So close!", and either way it's right;
// - "Read it to me" says the sentence with its commas;
// - a comma never starts a line apart from its word, at widths from 700
//   to 1180 (each word and its space are kept together);
// - level 3: a sentence of two things is right with no comma;
// - level 4: every sentence starts with a mistake and a comma in it; Start
//   over puts the mistakes back; only the right commas win;
// - a round's end: the title, "N/8 right the first time", the tickets, the
//   stars from right answers only (7 of 8, played quickly, is 2 stars and a
//   good round's title, not the top one's), the sentences to look at again, Play again and Pick a different level; from
//   9 tickets, a new car's pop-up, the car on the train and the rest of the
//   tickets kept; a seasonal car only in its season;
// - the class train: the cars won named, the rest "???", the seasonal ones
//   marked; Start a new train asks first, Keep my train keeps it, and Yes
//   leaves the first car and no tickets;
// - level 2's spaces are dashed slots about as tall as the words, a comma
//   put in sits inside its slot, drawn solid, until Check, and each new
//   sentence has Luna ask its question again;
// - the train rolls in after an answer, and under Reduce Motion stands still
//   with its words shown.
// It fails with first-try tickets at 2 and with level 4 dealt already right
// (2026-12-11). The right answers come from the game's own rule and data, imported in the
// page. What Luna is asked to say is logged where the app says it
// (pronunciation.say), clip or not, so the check holds once lines are rendered.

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
  await page.reload({ waitUntil: 'networkidle0' });
  await openGame();
}

const start = async () => {
  await page.click(at('train-go'));
  await page.waitForSelector(at('train-question'));
  await wait(900);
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
  for (let guard = 0; guard < 20; guard += 1) {
    if (await page.$(at('train-summary'))) break;
    if (await page.$(at('train-next'))) {
      const last = (await text('train-next')).includes('results');
      await next();
      if (last) break;
    } else await solve();
  }
  await page.waitForSelector(at('train-summary'), { timeout: 20000 });
  await wait(1500);
};

await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });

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
      bar: q('tickets-bar')[0]?.textContent ?? '',
      train: q('class-train')[0]?.textContent.match(/\d+ of \d+/)?.[0]
    };
  });
let s0 = await startScreen();
report(/three or more things/.test(s0.rule) && /Only two things\? No comma/.test(s0.rule), 'the start screen shows the rule box, with an example of each', s0.rule);
report(s0.levels.length === 4 && s0.levels.every(l => !l.locked) && s0.levels[0].picked && s0.levels.filter(l => l.picked).length === 1, 'four level cards, all open, level 1 picked', s0.levels);
report(s0.needed === 'true' && s0.either === 'false', 'the comma before "and" is needed at first', s0);
report(s0.go === 'Start Level 1!' && /8 sentences a round/.test(s0.body), '"Start Level 1!" and "8 sentences a round"', s0.go);
report(/0 of 10 tickets/.test(s0.bar) && s0.train === '1 of 16', 'the tickets bar at 0 of 10, the class train with its first car', { bar: s0.bar, train: s0.train });
await (await page.$$(at('train-level')))[2].click();
await page.click(at('train-comma-either'));
await wait(400);
await page.reload({ waitUntil: 'networkidle0' });
await openGame();
s0 = await startScreen();
report(s0.levels[2].picked && s0.either === 'true' && s0.go === 'Start Level 3!', 'level 3 and "Either way is fine", picked, are kept after a reload', s0);

// ---- level 1 (GAME-13a)
await withSave({ level: 1, lastComma: 'needed', tickets: 0, cars: [] });
await start();
const counts = await page.evaluate(() => ({ sentence: document.querySelector('[data-shot="train-counts"]').textContent, dots: document.querySelectorAll('[data-shot="train-dot"]').length }));
report(/Sentence 1 of 8/.test(counts.sentence) && counts.dots === 8, 'a round: "Sentence 1 of 8" and 8 dots', counts);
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
await settle();
const won = await page.evaluate(() => ({
  why: document.querySelector('[data-shot="train-why"]')?.textContent,
  cars: document.querySelectorAll('[data-shot="train-car"]').length,
  next: document.querySelector('[data-shot="train-next"]')?.textContent
}));
report(won.why === s.why && won.cars === s.n && /Next sentence/.test(won.next), 'the right one shows the why and the train, a car a thing, and Next sentence', won);
report((await tickets()) === 1, 'right the second time wins 1 ticket', await tickets());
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
const dot = await page.$eval(at('train-dot'), d => d.dataset.state);
report(dot === 'missed', 'its dot is marked missed', dot);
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
report((await tickets()) === 4, 'right the first time wins 3 tickets', await tickets());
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
report((await page.$(at('train-why'))) !== null && (await tickets()) === 3, 'either way: the comma before "and" left out is right the first time', await tickets());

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
    report((await page.$(at('train-why'))) !== null && (await tickets()) >= 3, 'level 3: a sentence of two things is right with no comma');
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
  /What a ride!/.test(end.title ?? '') && /7\/8\s*right the first time/.test(end.boxes ?? '') && /tickets/.test(end.boxes ?? ''),
  'the end: "7/8 right the first time", the tickets, and the title of a good round, not the top one',
  end
);
// stars from right answers only (Alex, 2026-12-11): a quick play's time lifts
// none, so 7 of 8 is 2 stars, as the title says
report(end.stars === '2 of 3 stars', 'the end: 7 of 8 right, played quickly, is 2 stars', end.stars);
report(end.missed.length === 1 && end.missed[0] === missedSaid, 'the sentence missed is the one to look at again, written right', end.missed);
report(/Play again/.test(end.again ?? '') && /Pick a different level/.test(end.change ?? ''), 'Play again and Pick a different level', end);
const after = await save();
report(after.cars.length >= 2 && after.cars[0] === 'teddy' && after.tickets < 10, 'the new car is kept on the device, and the tickets left over', after);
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

await browser.close();
console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
