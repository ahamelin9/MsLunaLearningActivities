#!/usr/bin/env node
// Grade shelf check (GAME-11): each grade shows only its own games.
//
//   node .claude/skills/know-how/grade-shelf-check.mjs [port=5199]
//
// Needs Vite on the port. The teacher (2026-11-30): 3rd & 4th gets only its
// own games (grammar, writing, main idea), none of the 8 K–2 games, and no
// lessons; Kindergarten to 2nd grade never see its games. Each game says
// which grades it's for (`grades`, engine/types.ts). It checks:
//   - the data, read through Vite: every game has `grades`, only known grade
//     ids, and none is for both a K–2 grade and 3rd & 4th; the 8 K–2 games
//     are for Kindergarten, 1st and 2nd; 3rd & 4th has no lessons; gamesFor
//     and Luna's Pick (surprisePick, many tries) give only a grade's own
//     games, never the one just played, and nothing where there's none;
//   - a self-test plants a game for both kinds of grade, one with no grades
//     and one with an unknown grade first, so a rule that stops working fails;
//   - Grade Select offers "3rd & 4th", and picking it opens its Reading
//     screen: Luna, the Squishy Shelf and the Play Shelf, and no lessons (no
//     skill cards, lesson cards, "Luna's Lessons" or "lessons done");
//   - at each grade, the Play Shelf shows exactly the games for it, and
//     Luna's Pick opens only those, even when every other game has been
//     played less (she leans to the least played, so one let through would
//     win); a grade with no games has an empty shelf note and no Luna's Pick;
//   - the cheat sheet ("What they learn") lists, at each grade, exactly its
//     games, and at 3rd & 4th no lessons; the Teacher's corner's grade list
//     offers "3rd & 4th" and picks it.
// It fails with a K–2 game marked for 3rd & 4th too, and with the library
// showing every game at every grade (GAME-11, through a Vite config outside
// the repo that edits the served source; know-how, checking.md).

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const url = `http://localhost:${port}/`;
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'ms_luna_learning_progress_v1';
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const K2 = ['kindergarten', 'grade1', 'grade2'];
const G34 = 'grade34';
const K2_GAMES = ['letter-hunt', 'bubble-sounds', 'feed-luna', 'memory-match', 'build-sentence', 'whats-missing', 'treasure-read', 'story-time'];
const PICKS = 3;

/** Every broken grade rule in a list of games, as lines. */
function gradeProblems(games, gradeIds) {
  const problems = [];
  for (const g of games) {
    if (!Array.isArray(g.grades) || g.grades.length === 0) { problems.push(`${g.id}: no grades`); continue; }
    const unknown = g.grades.filter(id => !gradeIds.includes(id));
    if (unknown.length) problems.push(`${g.id}: unknown grade ${unknown.join(', ')}`);
    if (g.grades.includes(G34) && g.grades.some(id => K2.includes(id))) problems.push(`${g.id}: for 3rd & 4th and for K–2 (${g.grades.join(', ')})`);
  }
  return problems;
}

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const fresh = async save => {
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 820 });
  await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate((key, s) => { localStorage.clear(); if (s) localStorage.setItem(key, JSON.stringify(s)); }, KEY, save);
  await page.reload({ waitUntil: 'networkidle0' });
  return page;
};
const saved = page => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? '{}'), KEY);

// ---- the data, as the app gets it from Vite
const page0 = await fresh(null);
const data = await page0.evaluate(async (G34, tries) => {
  const { GAMES, gamesFor, surprisePick } = await import('/src/apps/reading/games/index.ts');
  const { GRADES, READING_CURRICULUM } = await import('/src/data/readingCurriculum.ts');
  const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
  const grades = GRADES.map(g => g.id);
  const forGrade = {};
  const picked = {};
  for (const grade of grades) {
    forGrade[grade] = gamesFor(grade).map(g => g.id);
    // many tries, with plays counted at random, and each game excluded in turn
    const seen = new Set();
    let excludedBack = 0;
    for (let i = 0; i < tries; i++) {
      const plays = Object.fromEntries(GAMES.map(g => [g.id, Math.floor(Math.random() * 3)]));
      const exclude = GAMES[i % GAMES.length].id;
      const pick = surprisePick(plays, grade, exclude);
      if (pick?.id === exclude) excludedBack++;
      seen.add(pick ? pick.id : '(none)');
    }
    picked[grade] = { seen: [...seen], excludedBack, none: surprisePick({}, grade) === undefined };
  }
  return {
    grades: GRADES.map(g => ({ id: g.id, title: g.title })),
    games: GAMES.map(g => ({ id: g.id, title: g.title, grades: g.grades })),
    forGrade,
    picked,
    lessons34: lessonsFor(G34).length,
    curriculum34: (READING_CURRICULUM[G34] ?? []).length
  };
}, G34, 400);
await page0.close();

const gradeIds = data.grades.map(g => g.id);
const gamesAt = grade => data.games.filter(g => g.grades?.includes(grade));
const titleOf = id => data.games.find(g => g.id === id)?.title ?? id;

// the self-test: each planted game must be caught
const planted = [
  { id: 'planted-both', grades: ['kindergarten', G34] },
  { id: 'planted-none', grades: [] },
  { id: 'planted-missing' },
  { id: 'planted-unknown', grades: ['grade5'] }
];
const caught = planted.filter(g => gradeProblems([g], gradeIds).length === 1);
ok('self-test: a game for K–2 and 3rd & 4th, one with no grades, one missing them and one with an unknown grade are each caught',
  caught.length === planted.length, `${caught.length} of ${planted.length}`);

ok('the grades are Kindergarten, 1st, 2nd and "3rd & 4th" (one choice)',
  JSON.stringify(gradeIds) === JSON.stringify([...K2, G34]) && data.grades.find(g => g.id === G34)?.title === '3rd & 4th',
  data.grades.map(g => `${g.id}=${g.title}`).join(', '));
const problems = gradeProblems(data.games, gradeIds);
ok(`all ${data.games.length} games say their grades, and none is for both K–2 and 3rd & 4th`, problems.length === 0, problems.join('; '));
const k2Wrong = K2_GAMES.filter(id => {
  const g = data.games.find(x => x.id === id);
  return !g || JSON.stringify([...(g.grades ?? [])].sort()) !== JSON.stringify([...K2].sort());
});
ok('the 8 K–2 games are for Kindergarten, 1st and 2nd grade only', k2Wrong.length === 0, k2Wrong.map(id => `${id}: ${JSON.stringify(data.games.find(g => g.id === id)?.grades)}`).join('; '));
ok('3rd & 4th has no lessons', data.lessons34 === 0 && data.curriculum34 === 0, `${data.lessons34} lessons, ${data.curriculum34} skills`);
for (const grade of gradeIds) {
  const want = gamesAt(grade).map(g => g.id);
  const got = data.forGrade[grade];
  ok(`${grade}: gamesFor gives its ${want.length} games, in shelf order`, JSON.stringify(got) === JSON.stringify(want), `got ${got.join(', ') || 'none'}`);
  const { seen, excludedBack, none } = data.picked[grade];
  const stray = seen.filter(id => id !== '(none)' && !want.includes(id));
  const nothing = want.length <= 1 ? true : !seen.includes('(none)');
  ok(`${grade}: Luna's Pick, 400 tries, picks only its games and never the one just played`,
    stray.length === 0 && excludedBack === 0 && nothing && none === (want.length === 0),
    [stray.length && `stray ${stray.join(', ')}`, excludedBack && `${excludedBack} picked the one just played`,
      none !== (want.length === 0) && (none ? 'picked nothing at a grade with games' : 'picked a game at a grade with none')].filter(Boolean).join('; ') || `picked ${seen.join(', ')}`);
}

// ---- Grade Select, and 3rd & 4th's Reading screen
{
  const page = await fresh(null);
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  await wait(400);
  const cards = await page.$$eval(at('grade-card'), els => els.map(el => ({ grade: el.dataset.grade, text: el.textContent.trim() })));
  ok('Grade Select offers all four grades, "3rd & 4th" last', cards.length === 4 && cards[3]?.grade === G34 && cards[3].text.includes('3rd & 4th'),
    cards.map(c => `${c.grade}: ${c.text}`).join(' | '));
  await page.click(`${at('grade-card')}[data-grade="${G34}"]`);
  await page.waitForSelector(at('hub'));
  await wait(900);
  const save = await saved(page);
  const header = await page.$eval(at('change-grade'), el => el.textContent.trim()).catch(() => null);
  ok('picking it opens its Reading screen, the header\'s grade saying "3rd & 4th"', save.selectedGrade === G34 && header === '3rd & 4th',
    `saved ${save.selectedGrade}, header ${header}`);
  const screen = await page.evaluate(() => {
    const hub = document.querySelector('[data-shot="hub"]');
    const text = hub.textContent;
    return {
      lunas: hub.querySelectorAll('[data-mood]').length,
      shelfCard: !!hub.querySelector('[data-shot="hub-tin"]'),
      playShelf: !!hub.querySelector('[data-shot="hub-rug"]'),
      skills: hub.querySelectorAll('[data-shot="skill-card"]').length,
      lessonCards: hub.querySelectorAll('[data-shot="lesson-tile"]').length,
      lessonWords: ['Luna’s Lessons', 'lessons done', 'Up next'].filter(w => text.includes(w))
    };
  });
  ok('its Reading screen has Luna, the Squishy Shelf card and the Play Shelf', screen.lunas === 1 && screen.shelfCard && screen.playShelf, JSON.stringify(screen));
  ok('… and no lessons: no skill cards, lesson cards, "Luna’s Lessons", "lessons done" or "Up next"',
    screen.skills === 0 && screen.lessonCards === 0 && screen.lessonWords.length === 0,
    `${screen.skills} skills, ${screen.lessonCards} lesson cards${screen.lessonWords.length ? `, says ${screen.lessonWords.join(', ')}` : ''}`);
  await page.close();
}

// ---- each grade's Play Shelf and Luna's Pick
for (const grade of gradeIds) {
  const mine = gamesAt(grade);
  // every game for this grade played 5 times and the rest never, so a pick
  // that let another grade's game through would choose it
  const gamePlays = Object.fromEntries(data.games.map(g => [g.id, g.grades?.includes(grade) ? 5 : 0]));
  const page = await fresh({ selectedGrade: grade, gamePlays });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(900);
  const tiles = await page.$$eval(`${at('game-tile')} ${at('tile-title')}`, els => els.map(el => el.textContent.trim()));
  const stray = tiles.filter(t => !mine.some(g => g.title === t));
  const missing = mine.filter(g => !tiles.includes(g.title)).map(g => g.title);
  ok(`${grade}: the Play Shelf shows exactly its ${mine.length} games`, stray.length === 0 && missing.length === 0 && tiles.length === mine.length,
    [stray.length && `not for ${grade}: ${stray.join(', ')}`, missing.length && `missing ${missing.join(', ')}`].filter(Boolean).join('; ') || tiles.join(', ') || 'none');

  const pickButton = () => page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('Luna’s Pick')) ?? null);
  if (mine.length === 0) {
    const empty = await page.$(at('play-shelf-empty'));
    const pick = (await pickButton()).asElement();
    ok(`${grade}: no games yet, so a quiet note on the shelf and no Luna's Pick`, !!empty && !pick, `${empty ? 'a note' : 'no note'}, ${pick ? 'a Luna\'s Pick' : 'no Luna\'s Pick'}`);
  } else {
    const opened = [];
    for (let i = 0; i < PICKS; i++) {
      const pick = (await pickButton()).asElement();
      if (!pick) { opened.push('(no Luna\'s Pick)'); break; }
      await pick.click();
      const into = await page.waitForSelector(`${at('shell-play')}, ${at('shell-intro')}`, { timeout: 8000 }).then(() => true, () => false);
      if (!into) { opened.push('(nothing opened)'); break; }
      await wait(300);
      opened.push(await page.$eval('header h1', el => el.textContent.trim()));
      await page.click(at('shell-back'));
      await page.waitForSelector(at('hub'));
      await wait(500);
    }
    const wrong = opened.filter(t => !mine.some(g => g.title === t));
    ok(`${grade}: Luna's Pick opens only its games (${PICKS} picks, the others played less)`, wrong.length === 0, opened.join(', '));
  }
  await page.close();
}

// ---- the Teacher's corner: its grade list, and the cheat sheet at each grade
{
  const page = await fresh({ selectedGrade: 'grade1' });
  await page.waitForSelector(at('open-settings'));
  await wait(1200);
  const gear = await (await page.$(at('open-settings'))).boundingBox();
  await page.mouse.move(gear.x + gear.width / 2, gear.y + gear.height / 2);
  await page.mouse.down();
  await wait(2300);
  await page.mouse.up();
  await page.waitForSelector(at('settings'));
  const offered = await page.$$eval(`${at('settings')} [role="group"][aria-label="Grade"] button`, els => els.map(el => el.textContent.trim()));
  ok('the Teacher\'s corner\'s grade list offers "3rd & 4th"', JSON.stringify(offered) === JSON.stringify(data.grades.map(g => g.title)), offered.join(', '));

  await page.click(at('open-teaches'));
  await page.waitForSelector(at('teaches'));
  await wait(400);
  for (const grade of gradeIds) {
    await page.click(at(`sheet-grade-${grade}`));
    await wait(300);
    const sheet = await page.evaluate(() => ({
      games: [...document.querySelectorAll('[data-shot="sheet-games"] tbody tr')].map(tr => tr.dataset.game),
      lessons: document.querySelectorAll('[data-shot="sheet-lessons"] [data-lesson]').length
    }));
    const want = gamesAt(grade).map(g => g.id);
    const stray = sheet.games.filter(id => !want.includes(id));
    const missing = want.filter(id => !sheet.games.includes(id));
    ok(`${grade}: the cheat sheet lists exactly its ${want.length} games`, stray.length === 0 && missing.length === 0 && sheet.games.length === want.length,
      [stray.length && `not for ${grade}: ${stray.map(titleOf).join(', ')}`, missing.length && `missing ${missing.map(titleOf).join(', ')}`].filter(Boolean).join('; ') || `${sheet.games.length} games`);
    if (grade === G34) ok('… and at 3rd & 4th no lessons', sheet.lessons === 0, `${sheet.lessons} lessons`);
  }
  await page.click(at('sheet-back'));
  await page.waitForSelector(at('open-teaches'));
  await wait(300);
  const button = await page.evaluateHandle(() =>
    [...document.querySelectorAll('[data-shot="settings"] [role="group"][aria-label="Grade"] button')].find(b => b.textContent.trim() === '3rd & 4th') ?? null);
  if (button.asElement()) {
    await button.asElement().click();
    await wait(300);
  }
  const save = await saved(page);
  const pressed = await page.evaluate(() =>
    [...document.querySelectorAll('[data-shot="settings"] [role="group"][aria-label="Grade"] button')].find(b => b.getAttribute('aria-pressed') === 'true')?.textContent.trim());
  ok('… and picking it there sets the grade to 3rd & 4th', save.selectedGrade === G34 && pressed === '3rd & 4th', `saved ${save.selectedGrade}, picked ${pressed}`);
  await page.close();
}

await browser.close();
const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
