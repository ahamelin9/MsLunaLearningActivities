#!/usr/bin/env node
// Word Quest in a browser (GAME-12a to 12d): plays trips as a child would, from a
// fresh save at 3rd & 4th, and holds each to hers.
//
//   node .claude/skills/know-how/word-quest-check.mjs [port=5199] [fit] [only=trips|runs|worlds4|worlds7]
//
// Needs Vite on the port.
// - The shelf and the start screen call it Word Quest, and nothing on screen
//   says Word Trail. The start screen lists all 8 worlds, two across, only
//   world 1 open and picked; a locked one can't be picked.
// - A perfect trip in world 1: 8 questions, every one right the first time;
//   each asks only nouns and verbs, a "What part of speech?" one offers
//   exactly those, a "Tap it" one has just one word of its kind, nothing marks
//   the answer before it's answered, "Read it to me" is there, and each right
//   answer moves the explorer one stop. Luna says what a kind is after its
//   first right answer only, not every time (Alex, 2026-12-11: "every time is
//   a bit much"). "Reach the landmark!" ends it: "You
//   reached the Reading Tree!", 3 stars, "A perfect trip!", a box per kind,
//   no words to look at again, "New world unlocked!", and Try again, Go to the
//   next world and Pick a world. The save keeps world 2 open and 3 stars.
// - Late answers (world 2, from "Go to the next world"): a first miss greys
//   out the kind's button (as hers: in a world of two kinds the answer is all
//   that's left) or wobbles the word, and Luna says what to look at; a late
//   answer still walks a stop, and 8 questions is still 3 stars, as hers.
// - A trip of misses (world 3, three kinds): a second miss shows the answer
//   and the explorer stays put. After the 12th, "See how far you got": "So
//   close!", no stars, every word to look at again, and no next world.
// - A trip that runs out (world 3): right, then two misses, and so on: 6 stops
//   in 12 questions, "made it 6 of 8 stops", no stars; then the landmark in 10
//   questions earns 2 stars, and world 4 stays shut until it can be played.
// - Pick a world keeps the open worlds and each one's best stars; End trip
//   ends a trip on its end screen.
// - Squishies and My Explorers (GAME-12d): 2 or 3 stars win a squishy, "A new
//   squishy joined you!"; none or 1 star (the landmark in 11) win none. The
//   panel counts the shelf out of 18 and shows all 18; a found one tapped
//   walks the trail at once and is kept, one still to find can't be picked;
//   Escape, a tap outside and its close button close it. Start over asks
//   first; Keep them keeps it all; Yes leaves world 1 only and no stars, at
//   once on the start screen, and the shelf and the explorer as they were.
// - The explorer's colour (GAME-12f): My Explorers shows each squishy's colour
//   dots as the shelf does, a button for each colour found and none for one
//   still to find; a colour tapped makes that squishy, in it, the explorer on
//   the trail and on the button, kept in the shelf's one colour a kind
//   (`shelfColours`). A second colour is added through the app's storage.
// - My Explorers' place (GAME-12e): on the start screen only, beside "Start
//   the trip!", never in the header, wearing the trail explorer's face, which
//   changes with a pick; none mid-trip or at a trip's end.
// - Worlds 4 to 8 (GAME-12b, 12c): world 3's landmark opens Willow River.
//   From a save with them open, a perfect trip in each asks only its kinds,
//   offers them all on "What part of speech?", and opens the next; world 8,
//   the last, opens nothing and offers only Try again and Pick a world. Their
//   newest kinds come up often, as hers.
// - How each answer went, said where it is (GAME-14; screens.md, rule 10): a
//   right one in a green Verdict, "Yes!" or "You got it!", what the word is
//   and "Your explorer walks on!"; a first miss "Not quite. Try again!" and a
//   second "Not this time." and what it is, both in the try-again red.
// With `fit`, it also holds the start screen, every question and the end
// screen to the stage at each iPad size (light only), in world 8, the one with
// the most kinds: nothing scrolls, runs past or spills out of its button.
// About 12 minutes; 18 with `fit`.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { partOf, sideBySide } from './side-by-side.mjs';

const args = process.argv.slice(2);
const port = args.find(a => /^\d{4,}$/.test(a)) ?? '5199';
const fitToo = args.includes('fit');
// four parts side by side (OPS-27): trips in worlds 1 to 3; trips that run out,
// My Explorers and Start over, from a save with world 3 open; worlds 4 to 6; 7 and 8
if (!partOf()) {
  const { ok: fine, tallies } = await sideBySide(['runs', 'trips', 'worlds4', 'worlds7', ...(fitToo ? ['fit'] : [])], { atOnce: 4 });
  const newest = tallies.reduce((n, t) => n + t.newest, 0), tap = tallies.reduce((n, t) => n + t.taps, 0), asked = tallies.reduce((n, t) => n + t.asked, 0);
  const steps = [
    ['every part ran', fine && tallies.length >= 4, ''],
    ['worlds 4 to 8: their newest kind often, as hers (4 in 10, and its share of the rest: about half; at least 12 of 40 here)', newest >= 12, `${newest} of 40`],
    ['both kinds of question come up', tap > 0 && tap < asked, `${tap} "Tap it" of ${asked}`]
  ];
  console.log('\n=== over the parts');
  for (const [name, pass, detail] of steps) console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`);
  process.exit(steps.every(s => s[1]) ? 0 : 1);
}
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
// a line with no clip yet falls back to the device's voice: end it at once
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
// the words shown, never said, of how an answer went (GAME-14)
const WQ = await page.evaluate(async () => {
  const m = await import('/src/apps/reading/games/WordQuest/lines.ts');
  return { MISS_SHOWN: m.MISS_SHOWN, WALKS_ON: m.WALKS_ON };
});
await page.evaluate(() => localStorage.clear());
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });

// ---- to the game, at 3rd & 4th
await page.click(at('open-reading'));
await page.waitForSelector(at('grade-card'));
for (const c of await page.$$(at('grade-card'))) if (/3\s*&\s*4/.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
await page.waitForSelector(at('game-tile'));
const tiles = await page.$$eval(at('game-tile'), ts => ts.map(t => t.textContent));
ok('Word Quest is on the 3rd & 4th shelf, and no tile says Word Trail', tiles.some(t => t.includes('Word Quest')) && !tiles.some(t => t.includes('Word Trail')));
const openGame = async () => {
  if (await page.$(at('shell-back'))) await page.click(at('shell-back'));
  await page.waitForSelector(at('game-tile'));
  for (const t of await page.$$(at('game-tile')))
    if ((await t.evaluate(e => e.textContent)).includes('Word Quest')) {
      await t.evaluate(e => e.scrollIntoView({ block: 'center' }));
      await t.click();
      break;
    }
  await page.waitForSelector(at('quest-start'));
  await wait(300);
};
await openGame();

/** The start screen's worlds: name, open, picked. */
const worlds = () =>
  page.$$eval(at('quest-world'), bs => bs.map(b => ({ text: b.textContent.trim(), open: b.dataset.open === 'true', picked: b.getAttribute('aria-pressed') === 'true' })));
const first = await worlds();
ok('the start screen lists all 8 worlds, only world 1 open and picked',
  first.length === 8 && first[0].open && first[0].picked && first.slice(1).every(w => !w.open && !w.picked),
  first.map(w => `${w.text.slice(0, 18)}${w.open ? '' : ' 🔒'}${w.picked ? ' ✓' : ''}`).join(' | '));
const columns = await page.$$eval(at('quest-world'), bs => new Set(bs.map(b => Math.round(b.getBoundingClientRect().left))).size);
ok('the worlds are two across', columns === 2, `${columns} columns`);
const screenText = () => page.evaluate(() => document.body.innerText);
ok('the start screen says Word Quest, never Word Trail', /Word Quest/.test(await screenText()) && !/Word Trail/.test(await screenText()));
// a locked world can't be picked
(await page.$$(at('quest-world')))[3].click();
await wait(300);
ok('a locked world can\'t be picked', (await worlds())[0].picked && !(await worlds())[3].picked);

// ---- reading a question, matched to its sentence in the data

/** The question on the stage: its sentence, its mode, its kind, and the answer's place. */
const readQuestion = () =>
  page.evaluate(async () => {
    const { SENTENCES, canTap } = await import('/src/data/grade34/kindsOfWords.ts');
    const q = s => document.querySelector(`[data-shot="${s}"]`);
    const bare = t => t.replace(/\s/g, '');
    const box = q('quest-sentence');
    const shown = bare(box.textContent);
    const sentence = SENTENCES.find(s => bare(s.text) === shown);
    const prompt = q('quest-question').textContent.trim();
    const tap = box.dataset.mode === 'tap';
    let kind = null;
    let answer = -1;
    if (sentence) {
      if (tap) {
        kind = /Tap the (\w+) in this sentence\./.exec(prompt)?.[1] ?? null;
        answer = sentence.words.findIndex(w => w.kind === kind);
      } else {
        const marked = q('quest-marked');
        // the marked word's place: the words before it in the sentence
        const range = document.createRange();
        range.setStart(box, 0);
        range.setEndBefore(marked);
        answer = range.toString().split(/\s+/).filter(Boolean).length;
        kind = sentence.words[answer]?.kind ?? null;
      }
    }
    const pieces = [...document.querySelectorAll('[data-shot="quest-word"], [data-shot="quest-kind"]')];
    const counts = q('quest-counts').textContent;
    return {
      text: sentence?.text ?? shown,
      found: Boolean(sentence),
      mode: tap ? 'tap' : 'which',
      kind,
      answer,
      word: sentence?.words[answer]?.word ?? null,
      prompt,
      oneOfKind: sentence && kind ? sentence.words.filter(w => w.kind === kind).length === 1 && canTap(sentence, kind) : null,
      choices: [...document.querySelectorAll('[data-shot="quest-kind"]')].map(b => b.textContent.trim()),
      marked: pieces.some(b => /\b(right|revealed)\b/.test(b.dataset.state ?? '')) || q('quest-marked')?.dataset.state === 'right',
      readToMe: Boolean(q('read-to-me')) && !q('read-to-me').disabled,
      question: Number(/Question (\d+)/.exec(counts)?.[1]),
      stop: Number(/Stop (\d+)/.exec(counts)?.[1]),
      walked: document.querySelectorAll('[data-shot="quest-stop"][data-state~="walked"]').length
    };
  });

/** Taps the right answer, or a wrong one (the first wrong one not greyed out); returns the state the piece took. */
const answer = (question, right) =>
  page.evaluate(
    ({ mode, kind, answer }, right) => {
      const kinds = [...document.querySelectorAll('[data-shot="quest-kind"]')];
      const words = [...document.querySelectorAll('[data-shot="quest-word"]')];
      const piece =
        mode === 'which'
          ? kinds.find(b => (b.textContent.trim() === kind) === right && !b.disabled)
          : words.find((_, i) => (i === answer) === right);
      piece.click();
      return new Promise(r => setTimeout(() => r(piece.dataset.state ?? ''), 150));
    },
    question,
    right
  );

// Luna's bubble has no hook of its own: what she says is on the page
const bubble = () => page.evaluate(() => document.body.innerText);
const nextReady = () => until(() => page.evaluate(() => Boolean(document.querySelector('[data-shot="quest-next"]:not([disabled])'))), 8000);
const nextLabel = () => page.$eval(at('quest-next'), b => b.textContent.trim());
const startTrip = async () => {
  await page.click(at('quest-go'));
  // 3rd & 4th games show how to play first (GAME-18a, 18c): step past it
  await page.waitForSelector(`${at('howto-skip')}, ${at('quest-question')}`, { timeout: 5000 }).catch(() => {});
  if (await page.$(at('howto-skip'))) await page.click(at('howto-skip'));
  await page.waitForSelector(at('quest-question'));
  await wait(700);
};

/** Logs every line Luna says (the shell's `soundManager.speak`), in the page's own copy of the module. */
const hookLuna = () => page.evaluate(async () => {
  const src = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/audio.ts')) ?? '/src/utils/audio.ts';
  const { soundManager } = await import(src);
  window.__lunaSaid = window.__lunaSaid ?? [];
  if (soundManager.__hooked) return;
  soundManager.__hooked = true;
  const speak = soundManager.speak.bind(soundManager);
  soundManager.speak = (text, ...rest) => { window.__lunaSaid.push(String(text)); return speak(text, ...rest); };
});

/**
 * Plays a trip: `plan(i)` says how each question goes: 'right', 'late' (two
 * misses don't end it: one miss, then right), 'shown' (two misses). Returns
 * what each question was.
 */
async function trip(name, kinds, plan, checks = {}) {
  const asked = [];
  for (let i = 0; i < 12; i++) {
    const up = await until(async () => (await page.$(at('quest-question'))) && (await readQuestion()).question === i + 1);
    if (!up) {
      ok(`${name}: question ${i + 1} comes up`, false, 'timed out');
      return asked;
    }
    await wait(250);
    const q = await readQuestion();
    asked.push(q);
    const heard = checks.lines ? await page.evaluate(() => window.__lunaSaid?.length ?? 0) : 0;
    const how = plan(i);
    q.how = how;
    if (how === 'right') {
      await answer(q, true);
    } else {
      const state = await answer(q, false);
      if (checks.firstMiss && i === 0) {
        ok(`${name}: a first miss wobbles`, /\bwrong\b/.test(state), state);
        await wait(900);
        const greyed = await page.evaluate(m => (m === 'which' ? [...document.querySelectorAll('[data-shot="quest-kind"]')].some(b => b.disabled) : true), q.mode);
        ok(`${name}: on "What part of speech?", the wrong kind greys out`, greyed);
        const line = await bubble();
        ok(`${name}: and Luna says what to look at`, /Not quite/.test(line), line);
        // and it says so where the answer is, in the try-again red (GAME-14)
        const said = await page.$eval(at('quest-result'), e => ({ text: e.textContent.trim(), tone: e.dataset.tone })).catch(() => null);
        ok(`${name}: and a first miss says "${WQ.MISS_SHOWN}" where the answer is, in red (GAME-14)`, said?.text === WQ.MISS_SHOWN && said?.tone === 'missed', JSON.stringify(said));
      } else await wait(1200);
      if (how === 'late') {
        await answer(q, true);
      } else {
        await until(() => page.evaluate(() => !document.querySelector('[data-shot="quest-kind"][data-state="wrong"], [data-shot="quest-word"][data-state~="wrong"]')), 3000);
        await answer(q, false);
        if (checks.firstMiss && i === 0) {
          const shown = await until(() =>
            page.evaluate(() => [...document.querySelectorAll('[data-shot="quest-word"], [data-shot="quest-kind"]')].some(b => /\brevealed\b/.test(b.dataset.state ?? ''))),
          4000);
          ok(`${name}: a second miss shows the answer`, shown);
          const result = await page.$eval(at('quest-result'), e => e.textContent).catch(() => '');
          ok(`${name}: and says what it was`, /Not this time/.test(result), result);
        }
      }
    }
    if (!(await nextReady())) {
      ok(`${name}: question ${i + 1} gives the way on`, false, `no Next: ${q.mode} ${q.kind} at ${q.answer} in "${q.text}"`);
      return asked;
    }
    if (checks.lines) {
      await wait(400);
      q.luna = await page.evaluate(n => (window.__lunaSaid ?? []).slice(n), heard);
    }
    // how it went, in words where the answer is (GAME-14)
    q.verdict = await page.$eval(at('quest-result'), e => ({ text: e.textContent.trim(), tone: e.dataset.tone })).catch(() => null);
    const after = await readQuestion();
    q.moved = after.stop - q.stop;
    q.walkedAfter = after.walked;
    q.label = await nextLabel();
    if (fitToo) {
      q.misfit = await misfits('stage');
      q.fits = q.misfit.length === 0;
    }
    const end = q.label !== 'Next question';
    await page.click(at('quest-next'));
    if (end) break;
  }
  const done = await until(() => page.$(at('shell-reward')).then(Boolean), 15000);
  ok(`${name}: the trip ends on its end screen`, done);
  await wait(800);

  const wrongKinds = asked.filter(x => !kinds.includes(x.kind));
  ok(`${name}: every question is from the list and asks only ${kinds.join(' and ')}`,
    asked.every(x => x.found) && wrongKinds.length === 0, wrongKinds.map(x => `${x.kind}: ${x.text}`).join(' · '));
  const whiches = asked.filter(x => x.mode === 'which');
  const badChoices = whiches.filter(x => x.choices.join(',') !== kinds.join(','));
  ok(`${name}: "What part of speech?" offers ${kinds.join(', ')}`, badChoices.length === 0, badChoices[0]?.choices.join(','));
  ok(`${name}: "Tap it" only where the sentence has just one word of its kind`, asked.filter(x => x.mode === 'tap').every(x => x.oneOfKind));
  ok(`${name}: nothing marks the answer before it's answered`, asked.every(x => !x.marked));
  ok(`${name}: "Read it to me" is there from the start`, asked.every(x => x.readToMe));
  const prompts = asked.filter(x => (x.mode === 'tap' ? x.prompt !== `Tap the ${x.kind} in this sentence.` : !/^What part of speech is \w+\?$/.test(x.prompt)));
  ok(`${name}: each question asks as hers`, prompts.length === 0, prompts[0]?.prompt);
  // how each went, said where the answer is (GAME-14; screens.md, rule 10):
  // right in green, with the explorer walking on; a second miss in red
  const saidWrong = asked.filter(x => {
    const v = x.verdict;
    if (!v) return true;
    const what = `“${x.word}” is ${/^[aeiou]/.test(x.kind) ? 'an' : 'a'} ${x.kind}.`;
    if (x.how === 'shown') return v.tone !== 'missed' || v.text !== `Not this time. ${what}`;
    return v.tone !== 'right' || v.text !== `${x.how === 'right' ? 'Yes!' : 'You got it!'} ${what} ${WQ.WALKS_ON}`;
  });
  ok(`${name}: each answer says how it went where it is: right in green, "${WQ.WALKS_ON}"; a second miss in red (GAME-14)`, saidWrong.length === 0,
    saidWrong.slice(0, 2).map(x => `${x.how} ${x.word}: ${JSON.stringify(x.verdict)}`).join(' · '));
  if (checks.lines) {
    const defs = await page.evaluate(async () =>
      Object.fromEntries(Object.entries((await import('/src/data/grade34/kindsOfWords.ts')).KINDS).map(([k, v]) => [k, v.definition.text])));
    const seen = new Set();
    const wrong = [];
    asked.forEach((x, i) => {
      const said = (x.luna ?? []).includes(defs[x.kind]);
      const first = !seen.has(x.kind);
      seen.add(x.kind);
      if (said !== first) wrong.push(`question ${i + 1}, a ${x.kind}: ${said ? 'said again' : 'not said the first time'}`);
    });
    ok(`${name}: Luna says what a kind is after its first right answer, and not again`, wrong.length === 0 && seen.size >= 2, wrong.join(' · ') || [...seen].join(', '));
  }
  if (fitToo) ok(`${name}: every question fits the stage`, asked.every(x => x.fits), asked.filter(x => !x.fits).map(x => `${x.text} (${x.mode}: ${x.misfit.join('; ')})`).join(' · '));
  return asked;
}

/** The end screen: its words, its stars, its buttons. */
const readEnd = () =>
  page.evaluate(() => {
    const q = s => document.querySelector(`[data-shot="${s}"]`);
    return {
      title: q('quest-summary')?.querySelector('h2')?.textContent ?? '',
      text: q('quest-summary')?.textContent ?? '',
      stars: document.querySelectorAll('[data-shot="shell-reward"] [data-earned="true"], [data-shot="shell-reward"] [data-state~="earned"]').length,
      boxes: [...document.querySelectorAll('[data-shot="quest-box"]')].map(b => b.textContent.trim()),
      opened: q('quest-opened')?.textContent ?? '',
      missed: document.querySelectorAll('[data-shot="quest-missed"]').length,
      buttons: [...document.querySelectorAll('[data-shot="shell-reward"] button')].map(b => b.textContent.trim()),
      squishy: q('done-squishy')?.textContent ?? ''
    };
  });

/** The device's save: worlds open and Word Quest's own record. */
const save = () =>
  page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      try {
        const v = JSON.parse(localStorage.getItem(localStorage.key(i)));
        if (v?.gameLevels) return { open: v.gameLevels['word-quest'] ?? 1, record: v.gameSetups?.['word-quest'] };
      } catch {
        // not the save
      }
    }
    return { open: 1 };
  });

/**
 * What doesn't fit in the box with this data-shot, as Boat Race's check
 * measures it: nothing scrolls, nothing runs past the box or the screen, and
 * no button's words spill out of it. Empty when it all fits.
 */
const misfits = box =>
  page.evaluate(box => {
    const out = [];
    if (document.scrollingElement.scrollHeight > innerHeight + 1) out.push(`the page scrolls by ${document.scrollingElement.scrollHeight - innerHeight}px`);
    for (const el of document.querySelectorAll('*')) {
      if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1 && !el.closest('[data-shot="quest-review"]'))
        out.push(`something scrolls by ${el.scrollHeight - el.clientHeight}px`);
    }
    const stage = document.querySelector('[data-shot="stage"]');
    if (stage?.scrollTop > 0) out.push(`the stage is scrolled by ${stage.scrollTop}px`);
    const frame = document.querySelector(`[data-shot="${box}"]`)?.getBoundingClientRect();
    if (!frame) return [`no ${box}`];
    for (const el of document.querySelectorAll(`[data-shot="${box}"] button, [data-shot="${box}"] li, [data-shot="${box}"] h2, [data-shot="${box}"] h3, [data-shot="${box}"] p`)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      if (b.bottom > Math.min(innerHeight, frame.bottom) + 1 || b.top < frame.top - 1 || b.right > innerWidth + 1) {
        out.push(`"${(el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 24)}" runs past`);
        break;
      }
    }
    for (const el of document.querySelectorAll(`[data-shot="${box}"] button`)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      const words = document.createRange();
      words.selectNodeContents(el);
      const t = words.getBoundingClientRect();
      if (t.left < b.left - 1 || t.right > b.right + 1) out.push(`"${el.textContent.trim().slice(0, 24)}" spills out of its button`);
    }
    return [...new Set(out)];
  }, box);

/** Every question asked, for the tally; and worlds 4 to 8's own. */
const all = [], far = [];
const nextWorldButton = () => page.$$eval('[data-shot="shell-reward"] button', bs => bs.find(b => b.textContent.includes('Go to the next world')).click());
const tryAgain = () => page.$$eval('[data-shot="shell-reward"] button', bs => bs.find(b => b.textContent.includes('Try again')).click());
const newTrip = async () => {
  await page.waitForSelector(at('quest-question'));
  await wait(700);
};

if (partOf('trips')) {
// ---- 1. a perfect trip in world 1
await startTrip();
await hookLuna();
const perfect = await trip('a perfect trip (world 1)', ['noun', 'verb'], () => 'right', { lines: true });
ok('a perfect trip: 8 questions, each right answer one stop on', perfect.length === 8 && perfect.every(x => x.moved === 1),
  perfect.map(x => x.moved).join(','));
ok('a perfect trip: "Reach the landmark!" at the 8th stop', perfect[7]?.label === 'Reach the landmark!', perfect[7]?.label);
const end1 = await readEnd();
ok('the end: "You reached the Reading Tree!", 3 stars, "A perfect trip!"',
  end1.title === 'You reached the Reading Tree!' && end1.stars === 3 && /A perfect trip!/.test(end1.text), `${end1.title} · ${end1.stars} stars · ${end1.text}`);
ok('the end: a box for each kind asked, right the first time of how many', end1.boxes.length > 0 && end1.boxes.every(b => /^(\d+)\/\1(nouns|verbs)$/.test(b.replace(/\s/g, ''))), end1.boxes.join(' | '));
ok('the end: no words to look at again', end1.missed === 0);
ok('the end: "New world unlocked!", Pip\'s Meadow', /New world unlocked!.*Pip’s Meadow/.test(end1.opened), end1.opened);
ok('the end: Try again, Go to the next world, Pick a world', ['Try again', 'Go to the next world', 'Pick a world'].every(b => end1.buttons.some(x => x.includes(b))), end1.buttons.join(' | '));
ok('the end: 3 stars win a squishy, "A new squishy joined you!" (GAME-12d)', /A new squishy joined you!/.test(end1.squishy), end1.squishy || 'none');
const s1 = await save();
ok('the save: world 2 open, 3 stars on world 1', s1.open === 2 && s1.record?.stars?.[0] === 3, JSON.stringify(s1));

// ---- 2. world 2, every answer after a miss: a wrong kind greys out (as hers,
// so in a world of two kinds the right one is all that's left), and a late
// answer still walks a stop
await nextWorldButton();
await newTrip();
const late = await trip('late answers (world 2)', ['noun', 'verb'], () => 'late', { firstMiss: true });
ok('late answers: 8 questions, each one stop on', late.length === 8 && late.every(x => x.moved === 1), late.map(x => x.moved).join(','));
const end2 = await readEnd();
ok('the end: the landmark in 8 questions is 3 stars, as hers, even after misses', end2.title === 'You reached Pip’s house!' && end2.stars === 3, `${end2.title} · ${end2.stars}`);
ok('the end: every word to look at again, and none right the first time', end2.missed === 8 && end2.boxes.every(b => /^0\//.test(b.replace(/\s/g, ''))), `${end2.missed} · ${end2.boxes.join(' | ')}`);
ok('it opens world 3', /Honey Hills/.test(end2.opened), end2.opened);

// ---- 3. world 3 (three kinds), a trip of misses: two misses show the answer, and the explorer stays put
await nextWorldButton();
await newTrip();
const misses = await trip('a trip of misses (world 3)', ['noun', 'verb', 'adjective'], () => 'shown', { firstMiss: true });
ok('a trip of misses: 12 questions, and the explorer never moves', misses.length === 12 && misses.every(x => x.moved === 0 && x.walkedAfter === 0),
  `${misses.length} questions; moved ${misses.map(x => x.moved).join(',')}`);
ok('a trip of misses: "See how far you got" after the 12th', misses[11]?.label === 'See how far you got', misses[11]?.label);
const end3 = await readEnd();
ok('the end: "So close!", no stars, 0 of 8 stops', end3.title === 'So close!' && end3.stars === 0 && /made it 0 of 8 stops/.test(end3.text), `${end3.title} · ${end3.stars} · ${end3.text}`);
ok('the end: every word to look at again', end3.missed === 12, `${end3.missed}`);
ok('the end: no stars win no squishy', !end3.squishy, end3.squishy);
ok('the end: no unlock, Try again and Pick a world, and no next world',
  !end3.opened && end3.buttons.some(x => x.includes('Try again')) && end3.buttons.some(x => x.includes('Pick a world')) && !end3.buttons.some(x => x.includes('next world')),
  end3.buttons.join(' | '));

all.push(...perfect, ...late, ...misses);
}

if (partOf('runs')) {
// worlds 1 and 2 won already, at 3 stars and a squishy each, and world 3 open
await page.evaluate(async () => {
  const { storageService } = await import('/src/utils/storage.ts');
  const { SQUISHY_KINDS, coloursOf } = await import('/src/apps/reading/engine/squishies.ts');
  // not the Squish Ball, who's on the trail already: picking them changes no face
  for (const { kind } of SQUISHY_KINDS.filter(k => k.name !== 'Squish Ball').slice(0, 2)) storageService.recordGameCompletion({ gameId: 'word-quest-check', starsEarned: 3, squishyId: `${kind}:${coloursOf(kind)[0]}` });
});
await openWorlds(3, 3, [3, 3, 0]);

// ---- 4. a trip that runs out: right, then shown, …: 6 stops in 12
await startTrip();
const short = await trip('a trip that runs out (world 3)', ['noun', 'verb', 'adjective'], i => (i % 2 === 0 ? 'right' : 'shown'));
const end4 = await readEnd();
ok('a trip that runs out: 6 stops in 12 questions, "made it 6 of 8 stops", no stars',
  short.length === 12 && end4.title === 'So close!' && /made it 6 of 8 stops/.test(end4.text) && end4.stars === 0, `${short.length} · ${end4.text}`);
ok('only the words not right the first time are to look at again', end4.missed === 6, `${end4.missed}`);

// ---- 5. the landmark in 10 questions: 2 stars, and it opens world 4 (GAME-12b)
await tryAgain();
await newTrip();
const ten = await trip('the landmark in 10 (world 3)', ['noun', 'verb', 'adjective'], i => (i < 2 ? 'shown' : 'right'));
const end5 = await readEnd();
ok('the landmark in 10 questions: 2 stars, "You made it in 10 questions."', ten.length === 10 && end5.stars === 2 && /made it in 10 questions\./.test(end5.text), `${ten.length} · ${end5.stars} · ${end5.text}`);
ok('the end: "New world unlocked!", Willow River, and Go to the next world', /New world unlocked!.*Willow River/.test(end5.opened) && end5.buttons.some(x => x.includes('Go to the next world')), end5.opened || end5.buttons.join(' | '));
const s5 = await save();
ok("the save: world 3's best 2 stars", s5.record?.stars?.[2] === 2, JSON.stringify(s5));
ok('the end: 2 stars win a squishy', /A new squishy joined you!/.test(end5.squishy), end5.squishy || 'none');

// ---- 6. Pick a world: the start screen keeps it all; End trip ends a trip
await page.$$eval('[data-shot="shell-reward"] button', bs => bs.find(b => b.textContent.includes('Pick a world')).click());
await page.waitForSelector(at('quest-start'));
await wait(300);
const back = await worlds();
ok('Pick a world: worlds 1 to 4 open, world 3 picked, world 5 shut', back.slice(0, 4).every(w => w.open) && !back[4].open && back[2].picked,
  back.slice(0, 5).map(w => `${w.text.slice(0, 16)}${w.open ? '' : ' 🔒'}${w.picked ? ' ✓' : ''}`).join(' | '));
const cardStars = await page.$$eval(at('quest-world'), bs => bs.slice(0, 3).map(b => b.querySelectorAll('[data-state~="earned"]').length));
ok("each world's card shows its best stars", cardStars.join() === '3,3,2', cardStars.join());
(await page.$$(at('quest-world')))[1].click();
await wait(300);
ok('world 2 can be picked', (await worlds())[1].picked);
await startTrip();
for (let i = 0; i < 4; i++) {
  await until(async () => (await readQuestion()).question === i + 1);
  await wait(250);
  await answer(await readQuestion(), true);
  await nextReady();
  await page.click(at('quest-next'));
}
await until(async () => (await readQuestion()).question === 5);
await page.click(at('quest-end'));
const ended = await until(() => page.$(at('shell-reward')).then(Boolean), 15000);
const end6 = await readEnd();
ok('End trip ends it on its end screen: "So close!", 4 of 8 stops', ended && end6.title === 'So close!' && /4 of 8 stops/.test(end6.text), end6.text);

// ---- 7. My Explorers and Start over (GAME-12d)

/** The panel as it shows: its count, the kinds found, who wears "Explorer", and Start over. */
const panel = () =>
  page.evaluate(() => {
    const box = document.querySelector('[data-shot="quest-explorers-panel"]');
    if (!box) return null;
    const kinds = [...box.querySelectorAll('[data-shot="shelf-kind"]')];
    return {
      count: box.querySelector('[data-shot="quest-explorers-count"]')?.textContent ?? '',
      kinds: kinds.length,
      found: kinds.filter(k => !/Not found yet/.test(k.querySelector('button')?.getAttribute('aria-label') ?? '')).map(k => k.querySelector('button').getAttribute('aria-label')),
      explorer: kinds.find(k => /Explorer/.test(k.textContent))?.querySelector('button')?.getAttribute('aria-label') ?? null,
      startOver: Boolean(box.querySelector('[data-shot="quest-start-over-ask"], [data-shot="quest-start-over-yes"]'))
    };
  });
/** The kinds on the shelf, from the save: two trips can win the same kind, so the count is read, not reckoned. */
const shelfKinds = () =>
  page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('ms_luna_learning_progress_v1') ?? '{}');
    return new Set((p.stickers ?? []).map(x => x.split(':')[0])).size;
  });
const openPanel = async () => {
  await page.click(at('quest-explorers'));
  await page.waitForSelector(at('quest-explorers-panel'));
  await wait(300);
};
const shut = () => until(async () => !(await page.$(at('quest-explorers-panel'))), 3000);
const walker = () => page.$eval(`${at('quest-explorer')} button`, b => b.getAttribute('aria-label')).catch(() => '');
/** Every My Explorers button on the page, and whether any is in the header (GAME-12e). */
const explorersButtons = () =>
  page.evaluate(() => ({
    all: document.querySelectorAll('[data-shot="quest-explorers"]').length,
    inHeader: document.querySelectorAll('header [data-shot="quest-explorers"]').length
  }));
/** Where My Explorers sits on the start screen, and its face beside the trail's explorer (GAME-12e). */
const place = () =>
  page.evaluate(() => {
    const q = s => document.querySelector(`[data-shot="${s}"]`);
    const b = q('quest-explorers');
    const go = q('quest-go');
    if (!b || !go) return null;
    const r = b.getBoundingClientRect();
    const g = go.getBoundingClientRect();
    // a drawing's own ids differ between two of it: compare it without them
    const drawn = el => el?.querySelector('svg')?.outerHTML.replace(/\s(id|href)="[^"]*"|url\(#[^)]*\)/g, '') ?? null;
    const face = q('quest-explorers-face');
    return {
      inHeader: Boolean(b.closest('header')),
      inRow: go.parentElement.contains(b),
      sameLine: Math.abs(r.top + r.height / 2 - (g.top + g.height / 2)) <= 2,
      after: r.left >= g.right,
      face: drawn(face),
      faceColour: face?.querySelector('[data-colour]')?.dataset.colour ?? null,
      walker: drawn(q('quest-explorer')),
      walkerColour: q('quest-explorer')?.querySelector('[data-colour]')?.dataset.colour ?? null,
      faceHidden: face?.querySelector('[aria-hidden="true"]') !== null && !face?.querySelector('button'),
      name: b.textContent.trim()
    };
  });

// a trip that reaches the landmark in 11 questions: 1 star, and no squishy
await page.$$eval('[data-shot="shell-reward"] button', bs => bs.find(b => b.textContent.includes('Pick a world')).click());
await page.waitForSelector(at('quest-start'));
await (await page.$$(at('quest-world')))[2].click();
await wait(300);
ok('world 3 picked for the next trip', (await worlds())[2].picked);
await startTrip();
const eleven = await trip('the landmark in 11 (world 3)', ['noun', 'verb', 'adjective'], i => (i % 3 === 2 ? 'shown' : 'right'));
const end7 = await readEnd();
ok('the landmark in 11 questions: 1 star, and 1 star wins no squishy, as hers', eleven.length === 11 && end7.stars === 1 && !end7.squishy, `${eleven.length} · ${end7.stars} · ${end7.squishy || 'no squishy'}`);
const atEnd = await explorersButtons();
ok('at a trip\'s end, no My Explorers, in the header or anywhere (Start over would leave a world just closed; GAME-12e)', atEnd.all === 0, JSON.stringify(atEnd));

await page.$$eval('[data-shot="shell-reward"] button', bs => bs.find(b => b.textContent.includes('Pick a world')).click());
await page.waitForSelector(at('quest-start'));
await wait(300);
ok('the Squish Ball walks until a squishy is picked', /Squish Ball/.test(await walker()), await walker());
// GAME-12e: out of the header, beside "Start the trip!", wearing the explorer's face
const onStart = await explorersButtons();
const at1 = await place();
ok('on the start screen, one My Explorers and none in the header', onStart.all === 1 && onStart.inHeader === 0 && !at1.inHeader, JSON.stringify(onStart));
ok('My Explorers sits beside "Start the trip!": in its row, on its line, after it', at1.inRow && at1.sameLine && at1.after, JSON.stringify({ ...at1, face: undefined, walker: undefined }));
ok('it says "My Explorers" and wears the explorer\'s face: the trail\'s Squish Ball, drawn alone (no button, hidden from a screen reader)',
  at1.name === 'My Explorers' && at1.face && at1.face === at1.walker && at1.faceColour === at1.walkerColour && at1.faceHidden,
  `${at1.name} · same drawing ${at1.face === at1.walker} · ${at1.faceColour}/${at1.walkerColour} · hidden ${at1.faceHidden}`);
await openPanel();
const p1 = await panel();
const onShelf = await shelfKinds();
ok('My Explorers: the squishies on the shelf out of 18, all 18 shown', onShelf >= 2 && p1.count === `${onShelf} of 18` && p1.kinds === 18 && p1.found.length === onShelf, `${p1.count} · ${p1.kinds} shown · found ${p1.found.join(', ')} · ${onShelf} kinds on the shelf`);
ok('My Explorers: no explorer marked until one is picked, and Start over at the foot', p1.explorer === null && p1.startOver, `${p1.explorer} · ${p1.startOver}`);
await page.$$eval('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"] button', bs => bs.find(b => /Not found yet/.test(b.getAttribute('aria-label'))).click());
await wait(300);
ok('a squishy still to find can\'t be picked', (await panel()).explorer === null);
const pickedName = p1.found.find(f => !f.startsWith('Squish Ball')).split(',')[0];
await page.$$eval('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"] button', (bs, name) => bs.find(b => b.getAttribute('aria-label').startsWith(name)).click(), pickedName);
await wait(400);
const p2 = await panel();
ok(`a found one tapped becomes the explorer: ${pickedName} wears "Explorer"`, p2.explorer?.startsWith(pickedName), p2.explorer);
ok(`and walks the trail at once`, (await walker()).includes(pickedName), await walker());
await page.keyboard.press('Escape');
ok('Escape closes the panel', await shut());
const at2 = await place();
ok(`and My Explorers wears ${pickedName}'s face now, as the trail does`, at2.face && at2.face !== at1.face && at2.face === at2.walker && at2.faceColour === at2.walkerColour, `changed ${at2.face !== at1.face} · same as the trail ${at2.face === at2.walker} · ${at2.faceColour}/${at2.walkerColour}`);
await openPanel();
await page.mouse.click(5, 400);
ok('a tap outside it closes it', await shut());
await openPanel();
await page.click(at('modal-close'));
ok('its close button closes it', await shut());
const kept = (await save()).record?.explorer;
ok('the explorer is kept on the device', Boolean(kept) && p2.explorer.toLowerCase().includes(kept), `${kept} · ${p2.explorer}`);

// ---- 7b. the explorer's colour (GAME-12f): the shelf's colour dots in My Explorers
/** Every kind in the panel, in the shelf's order: its colours found (from the save), its dot buttons, the one ringed, the colour it shows. */
const panelKinds = () =>
  page.evaluate(async () => {
    const { SQUISHY_KINDS, coloursOf } = await import('/src/apps/reading/engine/squishies.ts');
    const p = (await import('/src/utils/storage.ts')).storageService.getProgress();
    const els = [...document.querySelectorAll('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"]')];
    return SQUISHY_KINDS.map((def, i) => {
      const dots = [...(els[i]?.querySelectorAll('[data-shot="squishy-dot"]') ?? [])];
      const colourOf = d => d.querySelector('[data-colour]').dataset.colour;
      return {
        kind: def.kind,
        name: def.name,
        found: coloursOf(def.kind).filter(c => p.stickers.includes(`${def.kind}:${c}`)),
        dots: dots.map(colourOf),
        ringed: dots.filter(d => d.getAttribute('aria-pressed') === 'true').map(colourOf),
        shows: els[i]?.querySelector('button')?.dataset.colour ?? null,
        chosen: p.shelfColours[def.kind] ?? null
      };
    });
  });
const tapColour = (kind, colour) =>
  page.evaluate(async (kind, colour) => {
    const { SQUISHY_KINDS } = await import('/src/apps/reading/engine/squishies.ts');
    const i = SQUISHY_KINDS.findIndex(k => k.kind === kind);
    const el = document.querySelectorAll('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"]')[i];
    [...el.querySelectorAll('[data-shot="squishy-dot"]')].find(d => d.querySelector('[data-colour]').dataset.colour === colour)?.click();
  }, kind, colour);
const walkerColour = () => page.$eval(`${at('quest-explorer')} button`, b => b.dataset.colour).catch(() => null);
// a second colour of the explorer's kind, through the app's own storage (a trip wins one squishy at a time)
const second = await page.evaluate(async kind => {
  const { coloursOf } = await import('/src/apps/reading/engine/squishies.ts');
  const { storageService } = await import('/src/utils/storage.ts');
  const colour = coloursOf(kind).find(c => !storageService.getProgress().stickers.includes(`${kind}:${c}`));
  storageService.recordGameCompletion({ gameId: 'word-quest-check', starsEarned: 3, squishyId: `${kind}:${colour}` });
  return colour;
}, kept);
await openPanel();
const k1 = await panelKinds();
const mine = k1.find(k => k.kind === kept);
ok('My Explorers shows each squishy\'s colour dots as the shelf does: a button for each colour found, none for a colour or a kind still to find',
  k1.every(k => k.dots.join() === k.found.join()) && mine.found.length === 2 && k1.some(k => !k.found.length),
  k1.filter(k => k.found.length).map(k => `${k.kind} ${k.dots.join('/')}`).join(' · '));
ok(`the colour showing is ringed: ${mine.name} in ${second}, just won`, mine.shows === second && mine.ringed.join() === second, `${mine.shows} · ringed ${mine.ringed.join()}`);
const earlier = mine.found.find(c => c !== second);
await tapColour(kept, earlier);
await wait(400);
const mine2 = (await panelKinds()).find(k => k.kind === kept);
ok(`a colour found tapped (${earlier}): ${mine2.name} shows it, ringed, and is still the explorer`, mine2.shows === earlier && mine2.ringed.join() === earlier && (await panel()).explorer?.startsWith(mine2.name), `${mine2.shows} · ringed ${mine2.ringed.join()} · ${(await panel()).explorer}`);
ok('it walks the trail in that colour at once', (await walkerColour()) === earlier, await walkerColour());
ok('one colour a kind, shared with the shelf, and kept on the device', mine2.chosen === earlier && (await save()).record?.explorer === kept, `${mine2.chosen} · ${(await save()).record?.explorer}`);
const another = k1.find(k => k.kind !== kept && k.found.length);
await tapColour(another.kind, another.found[0]);
await wait(400);
ok(`another squishy's colour tapped makes it the explorer: ${another.name} in ${another.found[0]}`,
  (await panel()).explorer?.startsWith(another.name) && (await walker()).includes(another.name) && (await walkerColour()) === another.found[0] && (await save()).record?.explorer === another.kind,
  `${(await panel()).explorer} · ${await walker()} · ${await walkerColour()}`);
await tapColour(kept, earlier);
await wait(400);
await page.keyboard.press('Escape');
await shut();
const at3 = await place();
ok(`back to ${mine2.name} in ${earlier}: the button wears it, as the trail does`, (await walker()).includes(mine2.name) && at3.faceColour === earlier && at3.walkerColour === earlier, `${await walker()} · ${at3.faceColour}/${at3.walkerColour}`);

// Start over asks first; Keep them keeps it all
await openPanel();
await page.click(at('quest-start-over-ask'));
await page.waitForSelector(at('quest-start-over-yes'));
ok('Start over asks first: "Remove all stars and worlds?"', /Remove all stars and worlds\?/.test(await page.$eval(at('quest-start-over'), e => e.textContent)));
await page.click(at('quest-start-over-keep'));
await wait(300);
ok('Keep them keeps the worlds open', (await save()).open === 4, JSON.stringify(await save()));
await page.click(at('quest-start-over-ask'));
await page.waitForSelector(at('quest-start-over-yes'));
await page.click(at('quest-start-over-yes'));
ok('Yes, start over closes the panel', await shut());
await wait(400);
const reset = await worlds();
const resetStars = await page.$$eval(at('quest-world'), bs => bs.map(b => b.querySelectorAll('[data-state~="earned"]').length).join(''));
const s7 = await save();
ok('Start over: only world 1 open and picked, no stars anywhere, at once on the start screen',
  reset[0].open && reset[0].picked && reset.slice(1).every(w => !w.open) && /^0+$/.test(resetStars) && s7.open === 1,
  `${reset.map(w => (w.open ? 'open' : '🔒')).join(' ')} · stars ${resetStars} · save ${JSON.stringify(s7)}`);
await openPanel();
const p3 = await panel();
ok('Start over leaves the shelf and the explorer alone', p3.found.length === onShelf && (await shelfKinds()) === onShelf && p3.explorer?.startsWith(pickedName) && (await walker()).includes(pickedName), `${p3.count} · ${p3.explorer}`);
await page.keyboard.press('Escape');
await shut();

// mid-trip: no My Explorers, in the header or anywhere (GAME-12e: it's on the start screen)
await startTrip();
const mid = await explorersButtons();
ok('mid-trip, no My Explorers, in the header or anywhere', mid.all === 0, JSON.stringify(mid));
all.push(...short, ...ten, ...eleven);
}

// ---- 8. worlds 4 to 8 (GAME-12b, GAME-12c): adverbs, pronouns, prepositions, conjunctions and
// interjections, each world asking only its kinds

/** Opens worlds 1 to `n` on the device, world `pick` picked, and comes back to the start screen. */
async function openWorlds(n, pick, stars) {
  await page.evaluate(
    async (n, pick, stars) => {
      const key = 'ms_luna_learning_progress_v1';
      // a fresh device has saved nothing yet: the app's own empty progress, then
      const p = JSON.parse(localStorage.getItem(key)) ?? (await import('/src/utils/storage.ts')).storageService.getProgress();
      p.gameLevels = { ...p.gameLevels, 'word-quest': n };
      p.gameSetups = { ...p.gameSetups, 'word-quest': { ...p.gameSetups?.['word-quest'], world: pick - 1, ...(stars && { stars }) } };
      localStorage.setItem(key, JSON.stringify(p));
    },
    n,
    pick,
    stars ?? null
  );
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await until(() => page.$(`${at('grade-card')}, ${at('game-tile')}`).then(Boolean));
  if (await page.$(at('grade-card')))
    for (const c of await page.$$(at('grade-card'))) if (/3\s*&\s*4/.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
  await openGame();
}

const KINDS8 = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection'];
const WORLD_NAMES = ['Willow River', 'Seashell Shore', 'Mossy Rocks', 'Cloud Peaks', 'Moon Castle'];
for (const n of [4, 5, 6, 7, 8].filter(n => partOf(n < 7 ? 'worlds4' : 'worlds7'))) {
  await openWorlds(n, n);
  const card = (await worlds())[n - 1];
  ok(`world ${n}, ${WORLD_NAMES[n - 4]}: open and picked`, card.open && card.picked && card.text.includes(WORLD_NAMES[n - 4]), card.text);
  await startTrip();
  const kinds = KINDS8.slice(0, n);
  const played = await trip(`a perfect trip (world ${n})`, kinds, () => 'right');
  far.push(...played);
  const end = await readEnd();
  const next = WORLD_NAMES[n - 3];
  ok(`world ${n}: 8 questions, 3 stars${next ? `, and it opens ${next}` : ''}`,
    played.length === 8 && end.stars === 3 && (next ? new RegExp(`New world unlocked!.*${next}`).test(end.opened) : true),
    `${played.length} · ${end.stars} · ${end.opened || 'nothing opens'}`);
  if (n === 8)
    // the done screen's other buttons are the shell's: the squishy won, and See my shelf
    ok('world 8, the last: nothing opens, and only Try again and Pick a world',
      !end.opened && !end.buttons.some(x => /next world/.test(x)) && end.buttons.some(x => x.includes('Try again')) && end.buttons.some(x => x.includes('Pick a world')),
      end.opened || end.buttons.join(' | '));
}
all.push(...far);
// over every part's questions: each world's newest kind, and both kinds of question
const from = partOf('worlds7') ? 6 : 3;
console.log(`TALLY ${JSON.stringify({
  newest: far.filter((x, i) => x.kind === KINDS8[Math.floor(i / 8) + from]).length,
  taps: all.filter(x => x.mode === 'tap').length,
  asked: all.length
})}`);
ok('Word Trail is nowhere on the screens', !/Word Trail/.test(await screenText()));

// ---- fit: each iPad size, a trip in world 8 (eight kinds, the most buttons and chips) and its end
if (partOf('fit')) {
  for (const [w, h] of [[1180, 820], [1024, 768], [820, 1180], [744, 1133]]) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: true });
    await openWorlds(8, 8);
    const start = await misfits('quest-start');
    ok(`${w}×${h}: the start screen fits`, start.length === 0, start.join('; '));
    await startTrip();
    await trip(`${w}×${h}, world 8`, KINDS8, i => (i % 3 === 2 ? 'shown' : 'right'));
    const end = await misfits('shell-reward');
    ok(`${w}×${h}: the end fits`, end.length === 0, end.join('; '));
  }
}

ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
