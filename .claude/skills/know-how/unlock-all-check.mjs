#!/usr/bin/env node
// Unlock all check (OPS-17): the Teacher's corner's switch opens every lock,
// and changes no progress.
//
//   node .claude/skills/know-how/unlock-all-check.mjs [port=5199]
//
// Needs Vite on the port. Alex (2026-12-09): "a toggle to unlock all … so we
// can test things", and off again "the progress is all still there". The
// app has two kinds of lock: each skill's lessons open one at a time
// (`lessonStates`), and a game's levels or worlds open as each is finished
// (`gameLevels`: Word Quest's worlds); Sentence Bakery's case shows every treat
// (GAME-23f), Mochi's club every friend (GAME-22g), and Comma Train's class train shows every
// car (GAME-13c). It checks:
//   - the rule, read through Vite, at every grade with a few lessons done:
//     on, no lesson is locked; each one locked off is open on; done and up
//     next are the same on and off;
//   - the save, through the app's own storage: on, a game's levels read all
//     open while what its plays reached stays; finishing a level while on
//     still opens it for real (openLevel), and a lesson finished while on is
//     done once it's off;
//   - the password (Alex: "so no one can do it besides who know the
//     password"): a tap on the switch asks for it and stays off; Cancel
//     closes the box; a wrong one says so and stays off, saved off; the right
//     one (Vite's dev stand-in for the Worker, scripts/dev-unlock.mjs) turns
//     it on; turning it off asks for nothing. The Worker's own side is
//     password-check.mjs;
//   - the screens: off, the library's tray shows locked lessons; the corner's
//     switch turns it on (saved); the tray then shows no lock, the same one
//     up next, and a lesson that was locked starts on a tap; a reload keeps
//     it on; at 3rd & 4th, all of Word Quest's worlds can be picked, and
//     Comma Train's class train has all 16 cars while its start screen keeps
//     the level picked; off again, the tray, the worlds and the class train
//     show what they did before;
//   - the squishies and badges (Alex, 2026-12-10: "even the squishies"): on,
//     the library's tin and the Squishy Shelf say 18 of 18, every kind shows
//     with all 3 colours and Pearl Moon at the top, Word Quest's explorers
//     are all 18, and the Trophy room shows every badge won, the secret one
//     too; off, each shows what the save has;
//   - turning it on and off changes nothing in the save but the setting.
// It fails with the lesson rule ignoring the switch, with the levels
// ignoring it, and with the shelf and badges ignoring it (each tried through a Vite config outside the repo that edits
// the served source; know-how, checking.md).

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { devUnlockPassword } from '../../../scripts/dev-unlock.mjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const url = `http://localhost:${port}/`;
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'ms_luna_learning_progress_v1';
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820 });
await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
await page.goto(url, { waitUntil: 'networkidle0' });

const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{}'), KEY);
/**
 * The save without its settings: what turning the switch must never touch.
 * Read from the app's own copy: on load it adds the badges the save has
 * already earned (PRG-3), and writes them only on its next save, so
 * localStorage can be one write behind.
 */
const progressOf = async () => {
  const { settings: _s, ...rest } = await page.evaluate(async () =>
    JSON.parse(JSON.stringify((await import('/src/utils/storage.ts')).storageService.getProgress())));
  void _s;
  return rest;
};

// ---- the rule, at every grade
const rule = await page.evaluate(async () => {
  const { lessonsFor, lessonStates } = await import('/src/apps/reading/engine/lessons.ts');
  const { GRADES } = await import('/src/data/readingCurriculum.ts');
  const out = [];
  for (const { id } of GRADES) {
    const lessons = lessonsFor(id);
    if (!lessons.length) continue;
    // every third lesson done, so some skills have gaps
    const completed = lessons.filter((_, i) => i % 3 === 0).map(l => l.lesson.id);
    out.push({ id, off: lessonStates(lessons, completed), on: lessonStates(lessons, completed, true) });
  }
  return out;
});
for (const { id, off, on } of rule) {
  const wrong = off.map((s, i) => (s === 'locked' ? on[i] === 'open' : on[i] === s)).filter(x => !x).length;
  ok(`${id}: on, ${off.filter(s => s === 'locked').length} locked lessons are open, and done and up next stay`, !on.includes('locked') && wrong === 0 && off.includes('locked'), wrong ? `${wrong} wrong` : '');
}

// a save with the first lesson of each Kindergarten skill done, and some game progress
const seed = await page.evaluate(async () => {
  const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
  const lessons = lessonsFor('kindergarten');
  const seen = new Set();
  const firsts = lessons.filter(l => !seen.has(l.lesson.skillId) && seen.add(l.lesson.skillId)).map(l => l.lesson.id);
  return { firsts, lessons: lessons.map(l => ({ id: l.lesson.id, skill: l.lesson.skillId, title: l.title })) };
});
const SAVE = {
  selectedGrade: 'kindergarten',
  completedLessons: seed.firsts,
  totalStars: 7,
  stickers: ['ball:oat', 'cat:caramel', 'frog:sage'],
  gameLevels: { 'word-quest': 2 },
  gameSetups: {
    'word-quest': { world: 1, stars: [3, 1, 0, 0, 0, 0, 0, 0] },
    'comma-train': { level: 2, lastComma: 'needed', tickets: 4, cars: ['teddy', 'books'] },
    'sentence-bakery': { way: 'fix', length: 'short', size: 20, inCase: { 'chocolate-chip': 1, 'pink-sugar-swirl': 1, 'birthday-cake': 1, 'lemon-cloud': 2 } },
    'hide-and-seek': { picks: {}, club: { waffles: 2, clover: 1 } }
  }
};
// on top of the app's own empty save, so the first write adds no keys of its own
await page.evaluate(async (key, s) => {
  const { DEFAULT_PROGRESS } = await import('/src/utils/storage.ts');
  localStorage.clear();
  localStorage.setItem(key, JSON.stringify({ ...DEFAULT_PROGRESS, ...s }));
}, KEY, SAVE);
await page.goto(url, { waitUntil: 'networkidle0' });

/** Into the library from the home screen. */
const library = async () => {
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForSelector(at('open-reading'));
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(600);
};
/** The open skill's lesson cards (not the done chips): each one's number and state. */
const tray = () => page.$$eval(`${at('lesson-tile')}:not([data-variant="chip"])`, els =>
  els.map(el => ({ label: el.getAttribute('aria-label'), state: el.dataset.state.split(' ')[0] })));
/** The Teacher's corner, by its 1.5s hold on the apple. */
const corner = async () => {
  await page.waitForSelector(at('open-settings'));
  await wait(400);
  const apple = await (await page.$(at('open-settings'))).boundingBox();
  await page.mouse.move(apple.x + apple.width / 2, apple.y + apple.height / 2);
  await page.mouse.down();
  await wait(2300);
  await page.mouse.up();
  await page.waitForSelector(at('settings'));
  await wait(400);
};
const switchOn = () => page.$eval(at('unlock-all'), el => el.getAttribute('aria-checked'));
const flip = async () => {
  await page.click(at('unlock-all'));
  await wait(300);
};
const asking = () => page.$(at('unlock-ask')).then(Boolean);
/** Types a password in the box and taps Unlock; waits out a wrong one's second. */
const tryPassword = async password => {
  // a triple-click doesn't select a password field's text: select it outright
  await page.$eval(at('unlock-password'), el => { el.focus(); el.select(); });
  await page.keyboard.press('Backspace');
  await page.type(at('unlock-password'), password);
  await page.click(at('unlock-go'));
  await wait(1500);
};
const note = () => page.$eval(at('unlock-ask'), el => el.textContent);
const closeCorner = async () => {
  await page.keyboard.press('Escape');
  await page.waitForSelector(at('settings'), { hidden: true });
  await wait(400);
};
/**
 * The grade, through the app's own storage: written straight to localStorage,
 * the app's next save (its copy in memory) would put the old one back.
 */
const grade = g => page.evaluate(async g => (await import('/src/utils/storage.ts')).storageService.setGrade(g), g);
/** A game's start screen, from its grade's shelf. */
const startScreen = async (title, on = 'grade34') => {
  await grade(on);
  await library();
  const tiles = await page.$$(at('game-tile'));
  for (const t of tiles) if ((await t.evaluate(el => el.textContent)).includes(title)) { await t.click(); break; }
  await page.waitForSelector(at('shell-intro'));
  await wait(800);
};
const worlds = () => page.$$eval(at('quest-world'), els => els.map(el => el.dataset.open === 'true'));
/** Comma Train's start screen: the class train's count and cars on it, and the level picked. */
const classTrain = () =>
  page.evaluate(() => ({
    count: document.querySelector('[data-shot="class-train"]')?.textContent.match(/\d+ of \d+/)?.[0],
    on: document.querySelectorAll('[data-shot="class-mini-car"]:not([data-state="empty"])').length,
    level: [...document.querySelectorAll('[data-shot="train-level"]')].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1
  }));
const backToK = () => grade('kindergarten');
/** Sentence Bakery's case, from its start page: the button's count, and the treats baked and not. */
const bakeryCase = async () => {
  await startScreen('Sentence Bakery', 'kindergarten');
  const count = await page.$eval(at('bakery-case'), el => el.textContent.match(/\d+ of \d+/)?.[0]);
  await page.click(at('bakery-case'));
  await page.waitForSelector(at('bakery-case-panel'));
  const [baked, all] = await page.evaluate(() => ['[data-shot="case-treat"][data-baked]', '[data-shot="case-treat"]'].map(s => document.querySelectorAll(s).length));
  await page.keyboard.press('Escape');
  return { count, baked, all };
};
/** Mochi's friends' club, from its start page at 1st grade: the button's count, and who's met (GAME-22g). */
const mochiClub = async () => {
  await startScreen('Mochi', 'grade1');
  const count = await page.$eval(at('mochi-club'), el => el.textContent.match(/\d+ of \d+/)?.[0]);
  await page.click(at('mochi-club'));
  await page.waitForSelector(at('mochi-club-panel'));
  const met = await page.$$eval(`${at('club-friend')}[data-met]`, els => els.length);
  await page.keyboard.press('Escape');
  return { count, met };
};
/** The library's tin: "N of 18". */
const tin = () => page.$eval(at('hub-tin'), el => el.textContent.match(/(\d+) of (\d+)/)?.[0]);
/** The Squishy Shelf, from the library: its count, the kinds shown found, those with all 3 colours, and Pearl Moon. */
const shelf = async () => {
  await page.click(at('open-shelf'));
  await page.waitForSelector(at('shelf'));
  await wait(500);
  const r = await page.evaluate(() => ({
    count: document.querySelector('[data-shot="shelf-count"]').textContent.trim(),
    found: document.querySelectorAll('[data-shot="shelf-kind"] [data-state^="found"]').length,
    // the dots: a group of buttons once found (DES-37)
    allColours: [...document.querySelectorAll('[data-shot="shelf-kind"] [role="img"], [data-shot="shelf-kind"] [role="group"]')].filter(el => / 3 of 3 colors/.test(el.getAttribute('aria-label'))).length,
    pearl: Boolean(document.querySelector('[data-shot="shelf"] [aria-label="Pearl Moon"]'))
  }));
  await library();
  return r;
};
/** The Trophy room's badges, each won or locked, from the library's stars. */
const badges = async () => {
  await page.click(at('open-trophies'));
  await page.waitForSelector(at('trophies'));
  await wait(400);
  const r = await page.$$eval(`${at('trophies')} li`, els => els.map(el => el.dataset.state));
  await page.keyboard.press('Escape');
  await page.waitForSelector(at('trophies'), { hidden: true });
  await wait(300);
  return r;
};
/** Word Quest's My Explorers, on its start screen: the count and the kinds that can be picked. */
const explorers = async () => {
  await page.click(at('quest-explorers'));
  await page.waitForSelector(at('quest-explorers-panel'));
  await wait(400);
  const r = await page.evaluate(() => ({
    count: document.querySelector('[data-shot="quest-explorers-count"]').textContent.trim(),
    found: document.querySelectorAll('[data-shot="quest-explorers-panel"] [data-shot="shelf-kind"] [data-state^="found"]').length
  }));
  await page.keyboard.press('Escape');
  await wait(400);
  return r;
};
const ALL_BADGES = await page.evaluate(async () => (await import('/src/data/achievements.ts')).ACHIEVEMENTS.length);

// ---- off: what the save has
await library();
const trayOff = await tray();
const progressBefore = await progressOf();
ok('off: the library\'s tray shows locked lessons', trayOff.some(c => c.state === 'locked'), trayOff.map(c => c.state).join(', '));
ok('off: the library\'s tin says 3 of 18, the squishies the save has', (await tin()) === '3 of 18', await tin());
const shelfOff = await shelf();
ok('off: the Squishy Shelf shows the 3 found, and no Pearl Moon', shelfOff.count === '3 of 18' && shelfOff.found === 3 && !shelfOff.pearl, JSON.stringify(shelfOff));
const badgesOff = await badges();
const wonOff = (await progressOf()).unlockedAchievements;
ok('off: the Trophy room shows the badges the save has, the secret one hidden', badgesOff.filter(b => b === 'won').length === wonOff.length && badgesOff.length === ALL_BADGES - 1, badgesOff.join(', '));

await startScreen('Word Quest');
const worldsOff = await worlds();
ok('off: Word Quest has worlds 1 and 2 open, as the save has', same(worldsOff.slice(0, 3), [true, true, false]), worldsOff.map(Number).join(''));
const explorersOff = await explorers();
ok('off: My Explorers has the 3 found', explorersOff.count === '3 of 18' && explorersOff.found === 3, JSON.stringify(explorersOff));
await startScreen('Comma Train');
const trainOff = await classTrain();
ok('off: Comma Train\'s class train has the 3 cars the save has, level 2 picked', trainOff.count === '3 of 16' && trainOff.on === 3 && trainOff.level === 2, JSON.stringify(trainOff));
const caseOff = await bakeryCase();
ok('off: Sentence Bakery\'s case has the 4 treats the save has', same(caseOff, { count: '4 of 36', baked: 4, all: 36 }), JSON.stringify(caseOff));
const clubOff = await mochiClub();
ok('off: Mochi\'s club has the 2 friends the save has', same(clubOff, { count: '2 of 20', met: 2 }), JSON.stringify(clubOff));
await backToK();

// ---- on, from the Teacher's corner
await library();
await corner();
ok('the switch shows in the Teacher\'s corner, off', (await switchOn()) === 'false');
await flip();
ok('a tap asks for the password, and it stays off', (await asking()) && (await switchOn()) === 'false');
await page.click(`${at('unlock-ask')} button:not([type="submit"])`);
await wait(300);
ok('Cancel closes the box, still off', !(await asking()) && (await switchOn()) === 'false');
await flip();
await tryPassword('not-the-password');
ok('a wrong password says so and stays off, saved off', /not it/.test(await note()) && (await switchOn()) === 'false' && (await saved()).settings?.unlockAll === false);
await tryPassword(devUnlockPassword());
ok('the right password turns it on, and the save keeps it', !(await asking()) && (await switchOn()) === 'true' && (await saved()).settings?.unlockAll === true);
const progressOn = await progressOf();
await closeCorner();
const trayOn = await tray();
ok('on: the tray shows no lock', trayOn.length === trayOff.length && !trayOn.some(c => c.state === 'locked'), trayOn.map(c => c.state).join(', '));
ok('on: the same lesson is up next, and the locked ones are open', trayOn.every((c, i) => (trayOff[i].state === 'locked' ? c.state === 'open' : c.state === trayOff[i].state)));
ok('on: an open lesson has no lock or "Up next" said', trayOn.filter(c => c.state === 'open').every(c => / open/.test(c.label) && !/locked|up next/.test(c.label)), trayOn.find(c => c.state === 'open')?.label);

// a lesson that was locked starts on a tap
const last = (await page.$$(`${at('lesson-tile')}:not([data-variant="chip"])`)).at(-1);
await last.click();
const started = await page.waitForSelector(at('shell-intro'), { timeout: 5000 }).then(() => true, () => false);
ok('on: a lesson that was locked starts on a tap', started && trayOff.at(-1).state === 'locked');

// a reload keeps it
await library();
ok('a reload keeps it on: the tray still shows no lock', !(await tray()).some(c => c.state === 'locked'));
ok('on: the library\'s tin says 18 of 18', (await tin()) === '18 of 18', await tin());
const shelfOn = await shelf();
ok('on: the Squishy Shelf shows all 18 kinds in all 3 colours, with Pearl Moon', shelfOn.count === '18 of 18' && shelfOn.found === 18 && shelfOn.allColours === 18 && shelfOn.pearl, JSON.stringify(shelfOn));
const badgesOn = await badges();
ok('on: the Trophy room shows every badge won, the secret one too', badgesOn.length === ALL_BADGES && badgesOn.every(b => b === 'won'), badgesOn.join(', '));

await startScreen('Word Quest');
const worldsOn = await worlds();
ok('on: all 8 of Word Quest\'s worlds can be picked', worldsOn.length === 8 && worldsOn.every(Boolean), worldsOn.map(Number).join(''));
const explorersOn = await explorers();
ok('on: every kind can be picked in My Explorers', explorersOn.count === '18 of 18' && explorersOn.found === 18, JSON.stringify(explorersOn));
await startScreen('Comma Train');
const trainOn = await classTrain();
ok('on: Comma Train\'s class train has all 16 cars, and level 2 is still the one picked', trainOn.count === '16 of 16' && trainOn.on === 16 && trainOn.level === 2, JSON.stringify(trainOn));
const caseOn = await bakeryCase();
ok('on: Sentence Bakery\'s case has all 36 treats', same(caseOn, { count: '36 of 36', baked: 36, all: 36 }), JSON.stringify(caseOn));
const clubOn = await mochiClub();
ok('on: Mochi\'s club has all 20 friends', same(clubOn, { count: '20 of 20', met: 20 }), JSON.stringify(clubOn));
await backToK();

// ---- the save, while it's on
// the tray's last lesson, locked when it's off, is the one finished while it's on
const played = seed.lessons.find(l => trayOff.at(-1).label.includes(`, ${l.title},`));
const store = await page.evaluate(async (lessonId, skillId) => {
  const { storageService } = await import('/src/utils/storage.ts');
  const r = { openBefore: storageService.levelsOpen('word-quest') === Infinity, reachedBefore: storageService.levelsReached('word-quest') };
  r.opened = storageService.openLevel('word-quest', 3);
  r.reachedAfter = storageService.levelsReached('word-quest');
  r.openAgain = storageService.openLevel('word-quest', 3);
  // learned after 3 good plays (CUR-6)
  for (let n = 0; n < 3; n++) storageService.recordLessonCompletion(lessonId, 3, skillId, null, true);
  return r;
}, played.id, played.skill);
ok('on: levels read all open while what was reached stays 2', store.openBefore === true && store.reachedBefore === 2, JSON.stringify(store));
ok('on: finishing world 2 still opens world 3 for real, once', store.opened === true && store.reachedAfter === 3 && store.openAgain === false);
const midway = await progressOf();
ok(`on: a lesson finished while on is kept (${played.title})`, midway.completedLessons.includes(played.id));

// ---- off again
await library();
await corner();
await flip();
ok('a tap turns it off, with no password asked, and the save keeps it', !(await asking()) && (await switchOn()) === 'false' && (await saved()).settings?.unlockAll === false);
const progressOff = await progressOf();
await closeCorner();
const trayAfter = await tray();
// the lesson finished while it was on is done now, so it leaves the tray, and the one after it opens
const expectedLeft = trayOff.slice(0, -1);
ok('off again: the tray has its locks back, with the lesson finished while on done',
  trayAfter.some(c => c.state === 'locked') && trayAfter.length === expectedLeft.length && !trayAfter.some(c => c.state === 'open'),
  `${trayAfter.length} cards: ${trayAfter.map(c => c.state).join(', ')}`);
const shelfAfter = await shelf();
ok('off again: the tin and the Squishy Shelf are back to the 3 found', (await tin()) === '3 of 18' && same(shelfAfter, shelfOff), JSON.stringify(shelfAfter));
const badgesAfter = await badges();
const wonAfter = (await progressOf()).unlockedAchievements;
ok('off again: the Trophy room shows the save\'s badges, the secret one hidden', badgesAfter.filter(b => b === 'won').length === wonAfter.length && badgesAfter.length === ALL_BADGES - 1, badgesAfter.join(', '));
await startScreen('Word Quest');
const worldsAfter = await worlds();
ok('off again: Word Quest has worlds 1 to 3 open (3 was finished into while on), the rest locked', same(worldsAfter.slice(0, 4), [true, true, true, false]), worldsAfter.map(Number).join(''));
ok('off again: My Explorers has the 3 found', same(await explorers(), explorersOff));
await startScreen('Comma Train');
const trainAfter = await classTrain();
ok('off again: Comma Train\'s class train is back to its 3 cars', same(trainAfter, trainOff), JSON.stringify(trainAfter));
const caseAfter = await bakeryCase();
ok('off again: Sentence Bakery\'s case is back to its 4 treats', same(caseAfter, caseOff), JSON.stringify(caseAfter));
const clubAfter = await mochiClub();
ok('off again: Mochi\'s club is back to its 2', same(clubAfter, clubOff), JSON.stringify(clubAfter));
await backToK();

// ---- the save: only what was played changed it, never the switch
const keys = ['completedLessons', 'gameLevels', 'gameSetups', 'stickers', 'unlockedAchievements', 'totalStars', 'lessonPractice', 'skillMastery'];
const diff = (a, b) => keys.filter(k => !same(a[k], b[k]));
ok('turning it on changed nothing in the save but the setting', diff(progressBefore, progressOn).length === 0, diff(progressBefore, progressOn).join(', '));
ok('turning it off changed nothing in the save but the setting', diff(midway, progressOff).length === 0, diff(midway, progressOff).join(', '));
ok('Word Quest\'s world stars and picked world are as seeded', same((await progressOf()).gameSetups['word-quest'], SAVE.gameSetups['word-quest']));

await browser.close();
const failed = results.filter(r => !r).length;
console.log(failed ? `\n❌ ${failed} of ${results.length} failed` : `\n✅ ALL PASS (${results.length})`);
process.exit(failed ? 1 : 0);
