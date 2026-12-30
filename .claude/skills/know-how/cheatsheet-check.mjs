#!/usr/bin/env node
// The teacher's corner (CUR-8, DES-38): is every lesson and game in it, and
// does its search find and mark them?
//
//   node .claude/skills/know-how/cheatsheet-check.mjs [port=5199]
//
// Needs Vite running on the port. With a save playing 1st Grade and a few
// lessons learned, it opens Settings past the grown-up gate, then "What they
// learn" (data-shot open-teaches), on the 1180×820 iPad, and checks:
//   - it opens on the grade being played, the list and a panel side by side,
//     the panel showing the grade's first game;
//   - at each grade, the list holds every lesson of the path (lessonsFor,
//     engine/lessons.ts) once and nothing else, under its own skill's name,
//     numbered in its skill (CUR-11), with its title; picking one shows its
//     number, grade and title, what it covers (lessonCovers, never empty),
//     its skill's name and line, and a bar of that skill's lessons learned
//     in the save;
//   - at each grade, the list holds every game for it (its `grades`,
//     GAME-11) and no other; picking one shows its title, what it practices
//     and, for each of its grades, that grade's one sentence (GAME-16);
//   - the search looks through every grade: it lists exactly the games and
//     lessons whose words hold every word typed (any case), each with its
//     grade, says how many at the list's top (scrolled back up), hides the
//     grade buttons, and marks each word typed in a listed
//     row or its panel, and only those words; a search that finds nothing
//     says so, with an empty panel; clearing it brings the grade's list back;
//   - a lesson picked from another grade's matches takes the list to that
//     grade once the search is cleared;
//   - on the portrait iPad mini (744×1133), the list stands alone, a row
//     opens its panel alone, and "All games and lessons" goes back to the
//     list (layout-audit taps the same at the phones);
//   - "Back" goes back to Settings.
// Text is read with textContent, since tags are uppercased by CSS. It fails
// with a lesson or a game left off (watched with the list dropping each
// skill's last lesson, and the last game; CUR-8, DES-38), and with the
// search's marks off (Highlight returning its text unmarked).

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };
const KEY = 'ms_luna_learning_progress_v1';
const LEARNED = ['k-ms-m-s-b-t', 'g1-ph-digraphs', 'g1-bw-magic-e', 'g1-ph-sh-ch', 'g2-wp-vowel-teams'];
// two words, one of them in no game's or lesson's own name; a lesson number
// in every grade; a word in games and lessons at several grades; nothing
const SEARCHES = ['commas SERIES', 'Lesson 3', 'short', 'zzqx'];

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820 });
await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.evaluate((key, learned) => {
  localStorage.clear();
  localStorage.setItem(key, JSON.stringify({ selectedGrade: 'grade1', completedLessons: learned }));
}, KEY, LEARNED);
await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
await page.waitForSelector(at('open-settings'));
await wait(1200);

// past the grown-up gate (SET-1): a 2.3s hold on the gear
const box = await (await page.$(at('open-settings'))).boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.down();
await wait(2300);
await page.mouse.up();
await page.waitForSelector(at('settings'));
const openSheet = async () => {
  await page.click(at('open-teaches'));
  await page.waitForSelector(at('teaches'));
  await wait(400);
};
await openSheet();

const data = await page.evaluate(async () => {
  const { GRADES, READING_CURRICULUM } = await import('/src/data/readingCurriculum.ts');
  const { lessonsFor } = await import('/src/apps/reading/engine/lessons.ts');
  const { lessonCovers } = await import('/src/apps/reading/engine/buckets.ts');
  const { GAMES } = await import('/src/apps/reading/games/index.ts');
  const title = id => GRADES.find(g => g.id === id).title;
  return {
    grades: GRADES.map(g => {
      const skills = READING_CURRICULUM[g.id];
      const skillOf = id => skills.find(s => s.lessons.some(l => l.id === id));
      const path = lessonsFor(g.id).map(l => l.lesson.id);
      return {
        id: g.id,
        title: g.title,
        lessons: path.map(id => {
          const skill = skillOf(id);
          const lesson = skill.lessons.find(l => l.id === id);
          // its number in its skill, from 1, in path order (CUR-11)
          // (a skill can be listed more than once in the curriculum, under one id)
          const ofSkill = path.filter(x => skillOf(x).id === skill.id);
          const number = ofSkill.indexOf(id) + 1;
          return {
            id, grade: g.id, gradeTitle: g.title, title: lesson.title, covers: lessonCovers(lesson), number,
            skill: skill.id, skillName: skill.name, skillLine: skill.description,
            skillSize: ofSkill.length
          };
        })
      };
    }),
    games: GAMES.map(g => ({
      id: g.id, title: g.title, objective: g.objective, grades: g.grades, tag: g.tag, area: g.area ?? '',
      sentences: g.grades.map(id => ({ grade: title(id), text: g.description?.[id] ?? '' }))
    }))
  };
});
const allLessons = data.grades.flatMap(g => g.lessons);

const panel = () => page.$eval(at('sheet-panel'), el => ({
  game: el.dataset.game ?? null,
  lesson: el.dataset.lesson ?? null,
  text: el.textContent,
  done: Number(el.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')),
  total: Number(el.querySelector('[role="progressbar"]')?.getAttribute('aria-valuemax'))
}));
const shown = sel => page.$eval(sel, el => el.offsetParent !== null);
const pressed = id => page.$eval(at(`sheet-grade-${id}`), el => el.getAttribute('aria-pressed') === 'true');

ok('it opens on the grade being played (1st Grade)', await pressed('grade1'));
const first1 = data.games.find(g => g.grades.includes('grade1'));
const opened = await panel();
ok('… the list and a panel side by side, the panel showing its first game', await shown(at('sheet-list')) && opened.game === first1.id,
  `panel: ${opened.game ?? opened.lesson}`);

for (const grade of data.grades) {
  await page.click(at(`sheet-grade-${grade.id}`));
  await wait(200);
  const groups = await page.$$eval(`${at('sheet-list')} ${at('sheet-skill')}`, gs => gs.map(g => ({
    skill: g.dataset.skill,
    head: g.querySelector('h3').textContent,
    lessons: [...g.querySelectorAll('[data-lesson]')].map(b => ({ id: b.dataset.lesson, grade: b.dataset.grade, text: b.textContent }))
  })));
  const on = groups.flatMap(g => g.lessons.map(l => ({ ...l, group: g.skill, head: g.head })));
  const ids = on.map(l => l.id);
  const path = grade.lessons.map(l => l.id);
  const missing = path.filter(id => !ids.includes(id));
  const extra = ids.filter((id, i) => !path.includes(id) || ids.indexOf(id) !== i);
  ok(`${grade.title}: all ${path.length} lessons listed, once each`, missing.length === 0 && extra.length === 0,
    [missing.length && `missing ${missing.join(', ')}`, extra.length && `extra ${extra.join(', ')}`].filter(Boolean).join('; '));
  const badRows = grade.lessons.filter(l => {
    const row = on.find(x => x.id === l.id);
    return !row || row.group !== l.skill || !row.head.includes(l.skillName) || !row.text.includes(l.title)
      || !new RegExp(`Lesson ${l.number}(?!\\d)`).test(row.text);
  }).map(l => l.id);
  ok(`${grade.title}: each under its skill's name, with its title and its number in its skill`, badRows.length === 0, badRows.join(', '));

  const badPanels = [];
  for (const l of grade.lessons) {
    // a row left off is a ❌ here, not a crash (know-how: taps that may miss)
    const row = await page.$(`${at('sheet-list')} [data-lesson="${l.id}"][data-grade="${grade.id}"]`);
    if (!row) { badPanels.push(l.id); continue; }
    await row.click();
    await wait(40);
    const p = await panel();
    const learned = allLessons.filter(x => x.grade === grade.id && x.skill === l.skill && LEARNED.includes(x.id)).length;
    const fine = p.lesson === l.id && !!l.covers && [l.title, l.covers, l.skillName, l.skillLine, l.gradeTitle].every(t => p.text.includes(t))
      && new RegExp(`Lesson ${l.number}(?!\\d)`).test(p.text) && p.done === learned && p.total === l.skillSize;
    if (!fine) badPanels.push(l.id);
  }
  ok(`${grade.title}: picking each shows its number, grade, title, what it covers, its skill and a bar of its skill's lessons learned`,
    badPanels.length === 0, badPanels.join(', '));

  // the grade's own games (GAME-11)
  const mine = data.games.filter(g => g.grades.includes(grade.id));
  const games = await page.$$eval(`${at('sheet-games')} [data-game]`, bs => bs.map(b => ({ id: b.dataset.game, text: b.textContent })));
  const wrongGames = mine.filter(g => !games.find(x => x.id === g.id && x.text.includes(g.title))).map(g => g.id);
  ok(`${grade.title}: all ${mine.length} of its games listed, and no other`, wrongGames.length === 0 && games.length === mine.length,
    wrongGames.join(', ') || `${games.length} listed`);
  const badGames = [];
  for (const g of mine) {
    const row = await page.$(`${at('sheet-games')} [data-game="${g.id}"]`);
    if (!row) { badGames.push(g.id); continue; }
    await row.click();
    await wait(40);
    const p = await panel();
    if (p.game !== g.id || ![g.title, g.objective, ...g.sentences.flatMap(s => [s.grade, s.text])].every(t => p.text.includes(t))) badGames.push(g.id);
  }
  ok(`${grade.title}: picking each game shows what it practices and its sentence at each of its grades`, badGames.length === 0, badGames.join(', '));
}

// ── the search, through every grade ──────────────────────────────────────
const typeIn = async text => {
  const input = await page.$(at('sheet-search'));
  await input.click();
  await input.evaluate(i => i.select());
  await page.keyboard.press('Backspace');
  if (text) await page.keyboard.type(text, { delay: 10 });
  await wait(200);
};
const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
const holds = (text, ws) => ws.every(w => text.toLowerCase().includes(w));
const gameWords = g => [g.title, g.tag, g.area, g.objective, ...g.sentences.flatMap(s => [s.grade, s.text])].join(' ');
const lessonWords = l => [l.title, l.covers, l.skillName, l.skillLine, `Lesson ${l.number}`, l.gradeTitle].join(' ');

await page.click(at('sheet-grade-grade1'));
for (const q of SEARCHES) {
  await typeIn(q);
  const ws = words(q);
  const wantGames = data.games.filter(g => holds(gameWords(g), ws)).map(g => g.id).sort();
  const wantLessons = allLessons.filter(l => holds(lessonWords(l), ws)).map(l => `${l.grade}/${l.id}`).sort();
  const listed = await page.$$eval(`${at('sheet-list')} ${at('sheet-row')}`, bs => bs.map(b => ({
    key: b.dataset.game ?? `${b.dataset.grade}/${b.dataset.lesson}`, game: !!b.dataset.game, text: b.textContent
  })));
  const gotGames = listed.filter(r => r.game).map(r => r.key).sort();
  const gotLessons = listed.filter(r => !r.game).map(r => r.key).sort();
  ok(`"${q}": lists exactly the ${wantGames.length} games and ${wantLessons.length} lessons, in every grade, that hold its words`,
    gotGames.join() === wantGames.join() && gotLessons.join() === wantLessons.join(),
    `listed ${gotGames.length} games, ${gotLessons.length} lessons`);
  const gradeButtons = await page.$(at('sheet-grade-grade1'));
  const found = await page.$eval(at('sheet-found'), el => el.textContent).catch(() => '');
  if (listed.length === 0) {
    const p = await panel();
    ok(`"${q}": finds nothing, says so, and the panel is empty`, /Nothing found/.test(found) && !p.game && !p.lesson && !p.text.replace('All games and lessons', '').trim(), found);
    continue;
  }
  const top = await page.$eval(at('sheet-list'), el => el.scrollTop);
  ok(`"${q}": says how many it found, at the list's top, with the grade buttons put away`, found.startsWith(`${listed.length} found`) && !gradeButtons && top === 0,
    `${found}, list scrolled ${top}px`);
  // each game row says its grades; each skill's heading, its grade
  const gradeNotes = await page.$$eval(`${at('sheet-list')} [data-game]`, bs => bs.every(b => b.textContent.length > b.querySelector('span span').textContent.length));
  const skillNotes = await page.$$eval(`${at('sheet-list')} ${at('sheet-skill')} h3`, hs => hs.map(h => h.textContent));
  ok(`"${q}": each match says its grade`, gradeNotes && skillNotes.every(h => /Kindergarten|1st Grade|2nd Grade|3rd & 4th/.test(h)), skillNotes.slice(0, 2).join(' | '));
  // each word typed is marked in a match's row or its panel, and only those words
  const unmarked = [];
  const strays = new Set();
  for (const row of listed.slice(0, 8)) {
    const sel = row.game ? `${at('sheet-list')} [data-game="${row.key}"]` : `${at('sheet-list')} [data-grade="${row.key.split('/')[0]}"][data-lesson="${row.key.split('/')[1]}"]`;
    await page.click(sel);
    await wait(40);
    const marks = await page.$$eval(`${sel} mark, ${at('sheet-panel')} mark`, ms => ms.map(m => m.textContent.toLowerCase()));
    for (const m of marks) if (!ws.includes(m)) strays.add(m);
    if (!ws.every(w => marks.includes(w))) unmarked.push(row.key);
  }
  ok(`"${q}": every word typed is marked in each match's row or panel, and nothing else is`, unmarked.length === 0 && strays.size === 0,
    [unmarked.length && `unmarked in ${unmarked.join(', ')}`, strays.size && `stray ${[...strays].join(', ')}`].filter(Boolean).join('; '));
}

// a lesson from another grade, picked from the matches, takes the list there
await typeIn('short');
const away = await page.$(`${at('sheet-list')} [data-grade="kindergarten"][data-lesson]`);
const awayId = await away?.evaluate(b => b.dataset.lesson);
await away?.click();
await wait(100);
await typeIn('');
const back = await page.$eval(`${at('sheet-list')} [data-lesson="${awayId}"]`, b => b.getAttribute('aria-current')).catch(() => null);
ok('clearing the search brings the grade buttons back, at the grade of the lesson picked from its matches (Kindergarten)',
  await pressed('kindergarten') && back === 'true', `picked ${awayId}`);

// ── the portrait iPad mini: one side at a time ────────────────────────────
await page.setViewport({ width: 744, height: 1133 });
await page.click(at('sheet-back'));
await page.waitForSelector(at('settings'));
await openSheet();
ok('the portrait iPad mini: the list stands alone', await shown(at('sheet-list')) && !(await shown(at('sheet-panel'))));
await page.click(`${at('sheet-list')} [data-game]`);
await wait(100);
ok('… a row opens its panel alone', !(await shown(at('sheet-list'))) && await shown(at('sheet-panel')) && !!(await panel()).game);
await page.click(at('sheet-to-list'));
await wait(100);
ok('… and "All games and lessons" goes back to the list', await shown(at('sheet-list')) && !(await shown(at('sheet-panel'))));

await page.click(at('sheet-back'));
await wait(300);
ok('"Back" goes back to Settings', !(await page.$(at('teaches'))) && !!(await page.$(at('open-teaches'))));

await browser.close();
const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
