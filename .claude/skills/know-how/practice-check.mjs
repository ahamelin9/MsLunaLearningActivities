#!/usr/bin/env node
// A lesson opens the next after one play (CUR-6's rule; one play since Alex,
// 2026-12-15: "unlock after doing it one time rather than 3 times").
//
//   node .claude/skills/know-how/practice-check.mjs [port=5199] [only=good,weak,older,twenty]
//
// Needs Vite running on the port. Plays Kindergarten's lessons for real, reading
// the right answer from React each round, in plays of 5 rounds but for the last
// part, about a play of 20 (OPS-25):
//   - from a fresh save: one good play says "Lesson learned!" and opens the
//     next lesson;
//   - one weak play opens it too, saying "Lesson done!", so no child is stuck;
//   - an older save's finished lessons stay done, and replaying one says so;
//   - a play is 20 rounds (CUR-12): every question of the lesson once before any
//     comes again, never one twice in a row, and a round missed comes back in
//     the next play (once when the lesson holds 20 or more, as since CUR-13a;
//     twice when it holds fewer).
// It fails with the rule set back to 3 good plays (the next lesson stays locked).

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { allLessonCards, lessonCard } from './library.mjs';
import { partsWanted, shortPlays } from './plays.mjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const KEY = 'ms_luna_learning_progress_v1';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });

const shown = sel => page.evaluate(s => Boolean(document.querySelector(s)), sel);

/** opens the library on a save of this shape */
async function startFrom(save, rounds) {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.evaluate((key, s) => {
    localStorage.clear();
    localStorage.setItem(key, JSON.stringify({ selectedGrade: 'kindergarten', ...s }));
  }, KEY, save);
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  if (rounds) await shortPlays(page, rounds);
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(500);
}

// every lesson's card label, in path order, across the skills (CUR-7)
const cards = () => allLessonCards(page, e => e.getAttribute('aria-label'));
// Lesson n of the first lesson's skill (Letter sounds): since CUR-11 a skill's
// lessons go 1, 2, 3, and Lesson 1 opens that skill's Lesson 2
const firstSkill = () =>
  page.evaluate(async () => {
    const all = (await import('/src/apps/reading/engine/lessons.ts')).lessonsFor('kindergarten');
    return all.flatMap((l, i) => (l.lesson.skillId === all[0].lesson.skillId ? [i] : []));
  });
const stateOf = async n => {
  const label = (await cards())[(await firstSkill())[n - 1]] ?? '';
  return /, done/.test(label) ? 'done' : /, up next/.test(label) ? 'next' : /, locked/.test(label) ? 'locked' : label;
};

/** this round's question, as the lesson has it */
const question = () => page.evaluate(() => {
  const el = document.querySelector('[data-shot="lesson-choice"]');
  if (!el) return null;
  const key = Object.keys(el).find(k => k.startsWith('__reactFiber'));
  for (let f = el[key]; f; f = f.return) {
    const q = f.memoizedProps?.question;
    if (Array.isArray(q?.options)) {
      const label = o => (o.letter ? `letter ${o.letter}` : o.word ?? o.text);
      return {
        id: q.id,
        right: q.options.filter(o => o.isCorrect ?? o.isRhyme).map(label),
        wrong: q.options.filter(o => !(o.isCorrect ?? o.isRhyme)).map(label)
      };
    }
  }
  return null;
});
const tap = label => page.evaluate(l => {
  [...document.querySelectorAll('[data-shot="lesson-choice"]')]
    .find(e => (e.getAttribute('aria-label') ?? e.textContent).trim() === l)
    ?.click();
}, label);
const roundNow = () => page.evaluate(() => document.querySelector('[data-shot="round-pips"]')?.getAttribute('aria-label') ?? null);

/**
 * Plays a lesson through: `misses(id, round)` wrong taps first each round.
 * Returns the questions it asked and what the done screen says.
 */
async function play(misses, { number = 1, again = false } = {}) {
  if (again) {
    await page.click(at('play-again'));
  } else {
    await (await lessonCard(page, number - 1)).click();
    await page.waitForSelector(at('play'));
    await page.click(at('play'));
  }
  await page.waitForSelector(at('shell-play'));
  const asked = [];
  for (let r = 0; r < 25 && !(await shown(at('shell-reward'))); r++) {
    await page.waitForSelector(at('lesson-choice'));
    await wait(700);
    const now = await roundNow();
    const q = await question();
    asked.push(q.id);
    for (let m = 0; m < misses(q.id, r); m++) { await tap(q.wrong[m % q.wrong.length]); await wait(2600); }
    await tap(q.right[0]);
    for (let t = 0; t < 80; t++) {
      if ((await shown(at('shell-reward'))) || (await roundNow()) !== now) break;
      await wait(200);
    }
  }
  await page.waitForSelector(at('shell-reward'), { timeout: 20000 });
  await wait(1000);
  const done = await page.evaluate(sel => {
    const r = document.querySelector(sel);
    const buttons = [...r.querySelectorAll('button')].map(b => b.textContent.trim());
    return {
      title: r.querySelector('h2')?.textContent.trim(),
      practice: document.querySelector('[data-shot="done-practice"]')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
      opened: [...r.querySelectorAll('span')].map(s => s.textContent.trim()).find(t => /is open now$/.test(t)) ?? null,
      hasNext: buttons.includes('Next lesson'),
      primary: document.querySelector('[data-shot="play-again"]')?.textContent.trim()
    };
  }, at('shell-reward'));
  return { asked, done };
}
async function back() {
  await wait(2500); // past the moon's visit, if she came
  await page.click(at('shell-back'));
  await page.waitForSelector(at('hub'));
  await wait(500);
}
const clean = () => 0;
const weak = () => 1;

const want = partsWanted();

// a page of the app, for the parts that read its data first
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });

if (want('good')) {
  // ---- the rule ----
  const rule = await (async () => {
    await startFrom({});
    return page.evaluate(async () => (await import('/src/apps/reading/engine/practice.ts')).LEARN_RULE).catch(() => null);
  })();
  ok('the rule is one constant: 1 good play of 80%, or 1 of any kind (Alex, 2026-12-15)', rule?.goodPlays === 1 && rule?.goodShare === 0.8 && rule?.anyPlays === 1, JSON.stringify(rule));

  // ---- one good play learns it, and opens the next lesson ----
  await startFrom({}, 5);
  ok('before any play, the next lesson is locked', (await stateOf(2)) === 'locked', await stateOf(2));
  const good = await play(clean);
  ok('a good play: "Lesson learned!", and Lesson 2 opens', good.done.title === 'Lesson learned!' && good.done.opened === 'Lesson 2 is open now', JSON.stringify(good.done));
  ok('its done screen has "Next lesson" and "Play again", and no practice bar', good.done.hasNext && good.done.primary === 'Play again' && good.done.practice === null, JSON.stringify(good.done));
  await back();
  ok('the library agrees: Lesson 1 done, Lesson 2 up next', (await stateOf(1)) === 'done' && (await stateOf(2)) === 'next');
}

if (want('weak')) {
  // ---- one play of any kind moves on too: no child is stuck ----
  await startFrom({}, 5);
  const weakOne = await play(weak);
  ok('a weak play: "Lesson done!", not "learned", and Lesson 2 opens', weakOne.done.title === 'Lesson done!' && weakOne.done.opened === 'Lesson 2 is open now', JSON.stringify(weakOne.done));
  await back();
  ok('the library agrees after a weak play: Lesson 2 up next', (await stateOf(2)) === 'next', await stateOf(2));
}

if (want('older')) {
  // ---- an older save ----
  // Letter sounds' Lessons 1 and 2 done (CUR-11: one skill's lessons in a row)
  const letterSounds = await page.evaluate(async () => {
    const all = (await import('/src/apps/reading/engine/lessons.ts')).lessonsFor('kindergarten');
    return all.filter(l => l.lesson.skillId === all[0].lesson.skillId).map(l => l.lesson.id);
  });
  await startFrom({ completedLessons: letterSounds.slice(0, 2) }, 5);
  ok('an older save\'s finished lessons stay done, with no practice to do', (await stateOf(1)) === 'done' && (await stateOf(2)) === 'done' && (await stateOf(3)) === 'next');
  const replay = await play(clean);
  ok('replaying one: "Lesson done!", "Play again", no practice bar', replay.done.title === 'Lesson done!' && replay.done.primary === 'Play again' && replay.done.practice === null, JSON.stringify(replay.done));
  await back();
}

if (want('twenty')) {
  // ---- a play of 20 goes round its lesson, and what was missed comes back (CUR-12) ----
  const lesson1 = await page.evaluate(async () => {
    const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
    const { READING_CURRICULUM } = await import('/src/data/readingCurriculum.ts');
    const l = lessonsFor('kindergarten')[0];
    return { perPlay: l.roundsPerPlay, pool: READING_CURRICULUM.kindergarten.flatMap(s => s.lessons).find(x => x.id === l.id).questions.length };
  });
  ok(`a lesson's play is 20 rounds, and it holds a play's worth (${lesson1.pool})`, lesson1.perPlay === 20 && lesson1.pool >= 20, JSON.stringify(lesson1));
  await startFrom({});
  let missedId = null;
  const first = await play((id, r) => { if (r === 0) { missedId = id; return 1; } return 0; });
  const second = await play(clean, { again: true });
  const onceFirst = p => { const i = p.findIndex((id, n) => p.indexOf(id) !== n); return i === -1 || i >= lesson1.pool; };
  const inARow = p => p.some((id, n) => n > 0 && id === p[n - 1]);
  ok('each play asked 20', first.asked.length === 20 && second.asked.length === 20, `${first.asked.length}, ${second.asked.length}`);
  ok('every question once before any comes again', onceFirst(first.asked) && onceFirst(second.asked), `${first.asked.join(' ')} → ${second.asked.join(' ')}`);
  ok('never the same question twice in a row', !inARow(first.asked) && !inARow(second.asked));
  const timesBack = lesson1.pool < 20 ? 2 : 1;
  ok(`the round missed comes back in the next play, ${timesBack === 2 ? 'twice' : 'once'}`, second.asked.filter(id => id === missedId).length === timesBack, `missed ${missedId}`);
}

ok('no error on the page', errors.length === 0, errors[0] ?? '');
await browser.close();
const passed = results.length > 1 && results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
