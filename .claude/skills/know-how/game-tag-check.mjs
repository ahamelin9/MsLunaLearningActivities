#!/usr/bin/env node
// Game tag check (DES-33): every game says what skill it practises.
//
//   node .claude/skills/know-how/game-tag-check.mjs [port=5199]
//   node .claude/skills/know-how/game-tag-check.mjs root=<a copy of the repo>   # the data rules alone
//
// The data, without a browser (GAMES and the library's skills, bundled):
//   - every game in GAMES has a `tag`, a few words (at most 4);
//   - it names a skill, never a target: no letter on its own ("Letter m";
//     "a" before a word is a word), no sound in slashes, no quotes, unless it
//     is a library skill's own name ("Magic E");
//   - a tag that is a library skill's name in another case or spacing is
//     written exactly as the library writes it, so a game and a lesson pair
//     up ("Letter sounds", not "Letter Sounds");
//   - a self-test plants a game with no tag, a mis-cased skill, a target and
//     a long tag first, so a rule that stops working fails too.
// Then, with Vite on the port (not with root=), as a child and a grown-up see
// it, from a save at Kindergarten:
//   - at iPad landscape, iPad mini and an iPhone: each Play Shelf tile shows
//     its game's tag from the data, in a skill Chip under its name and above
//     its time, inside the tile;
//   - the tag is no button of its own: a tap on it starts the game;
//   - GAME-15: each tile shows its game's area (an area Chip) before its
//     skill, and its description under them, above its time, inside the
//     tile, then the shelf's grade's focus line; no lesson shows one; and
//     the same at 2nd grade's shelf and 3rd & 4th's;
//   - the cheat sheet ("What they learn") shows the same tag for each game.
// It fails on the commit before DES-33, which had no tags (root=), and on the
// one before GAME-15, which had no areas or descriptions.
// The data (GAME-15): every game has an area from the list below and a
// description of 150 to 400 letters, two sentences or more, ending a
// sentence, naming no target; and a "Focuses on" line for each of its
// grades, naming no grade or target. A self-test plants each way to break it.

import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const rootArg = process.argv.find(a => a.startsWith('root='))?.slice(5);
const root = resolve(rootArg ?? repo);
const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

// ---- the data
const out = mkdtempSync(join(tmpdir(), 'game-tag-check-'));
const entry = `
  export { GAMES } from ${JSON.stringify(join(root, 'src/apps/reading/games/index.ts'))};
  export { READING_CURRICULUM } from ${JSON.stringify(join(root, 'src/data/readingCurriculum.ts'))};
`;
await build({
  stdin: { contents: entry, resolveDir: repo, loader: 'ts' },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(out, 'bundle.mjs'),
  loader: { '.scss': 'empty', '.css': 'empty' },
  alias: { '@': join(root, 'src') },
  nodePaths: [join(repo, 'node_modules')],
  jsx: 'automatic',
  logLevel: 'error'
});
const { GAMES, READING_CURRICULUM } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

const SKILLS = [...new Set(Object.values(READING_CURRICULUM).flat().map(s => s.name))];
const plain = t => t.toLowerCase().replace(/\s+/g, ' ').trim();
const MAX_WORDS = 4;

/** Every broken rule in a list of games, as lines. */
function tagProblems(games) {
  const problems = [];
  for (const g of games) {
    const tag = g.tag;
    if (typeof tag !== 'string' || !tag.trim()) { problems.push(`${g.title}: no tag`); continue; }
    if (tag !== tag.trim()) problems.push(`${g.title}: "${tag}" has spaces at its ends`);
    if (tag.trim().split(/\s+/).length > MAX_WORDS) problems.push(`${g.title}: "${tag}" is more than ${MAX_WORDS} words`);
    const skill = SKILLS.find(s => plain(s) === plain(tag));
    if (skill && skill !== tag) problems.push(`${g.title}: "${tag}" is the library's "${skill}", written differently`);
    // a letter on its own is a target, but "a" before another word is a word
    const words = tag.trim().split(/\s+/);
    const letter = words.some((w, i) => /^[A-Za-z]$/.test(w) && !(w === 'a' && i < words.length - 1));
    if (!skill && (letter || /[/"“”‘]/.test(tag))) {
      problems.push(`${g.title}: "${tag}" names a target (a letter on its own, a sound or a quote)`);
    }
  }
  return problems;
}

// the self-test: each planted game must be caught
const planted = [
  { title: 'Planted, no tag' },
  { title: 'Planted, mis-cased', tag: 'Letter Sounds' },
  { title: 'Planted, a target', tag: 'Letter m' },
  { title: 'Planted, a target at the end', tag: 'Finding a' },
  { title: 'Planted, a sound', tag: 'The /m/ sound' },
  { title: 'Planted, long', tag: 'Hears a letter and finds it' }
];
const caught = planted.filter(g => tagProblems([g]).length === 1);
ok('self-test: a game with no tag, a mis-cased skill, two targets, a sound and a long tag are each caught',
  caught.length === planted.length, `${caught.length} of ${planted.length}`);
ok('self-test: the library\'s own "Magic E" passes', SKILLS.includes('Magic E') && tagProblems([{ title: 'Planted', tag: 'Magic E' }]).length === 0);

// GAME-15: an area from the list, and a description, as each game's card on
// the teacher's site has (hers run about 220 to 380 letters)
const AREAS = ['Letters', 'Phonics', 'Vocabulary', 'Grammar', 'Reading'];
// A word that names letters, so a target: a letter on its own (but "I", and
// "a" before a word) or a letter pair with no vowel, as a digraph is ("sh").
const namesLetters = (w, next = '') =>
  (/^[A-Za-z]$/.test(w) && w !== 'I' && !(/^[aA]$/.test(w) && /^[a-z]/.test(next))) || /^[b-df-hj-np-tv-xzB-DF-HJ-NP-TV-XZ]{2}$/.test(w);

function aboutProblems(games) {
  const problems = [];
  for (const g of games) {
    if (!AREAS.includes(g.area)) problems.push(`${g.title}: area ${JSON.stringify(g.area)} isn't one of ${AREAS.join(', ')}`);
    const d = g.description;
    if (typeof d !== 'string' || !d.trim()) { problems.push(`${g.title}: no description`); continue; }
    if (d.length < 150 || d.length > 400) problems.push(`${g.title}: its description is ${d.length} letters, not 150 to 400`);
    if ((d.match(/[.!?](\s|$)/g) ?? []).length < 2) problems.push(`${g.title}: its description is under two sentences`);
    if (!/[.!?]$/.test(d)) problems.push(`${g.title}: its description doesn't end a sentence`);
    // a target: a letter on its own, a sound or a quote. "I" is a word, and
    // so is "a" or "A" with a word after it ("A round needs…"), as in a tag
    const ws = d.split(/[\s,;:.!?]+/).filter(Boolean);
    const lone = ws.some((w, i) => namesLetters(w, ws[i + 1]));
    if (lone || /[/"“”]/.test(d)) problems.push(`${g.title}: its description names a target (a letter on its own, a letter pair, a sound or a quote)`);
    // a focus line for each of its grades, naming no grade
    for (const grade of g.grades ?? []) {
      const f = g.focus?.[grade];
      if (typeof f !== 'string' || !f.startsWith('Focuses on ')) { problems.push(`${g.title}: no "Focuses on" line for ${grade}`); continue; }
      if (f.length > 140 || !/\.$/.test(f)) problems.push(`${g.title}: ${grade}'s focus is over 140 letters or doesn't end a sentence`);
      if (/kindergarten|grade|\b(1st|2nd|3rd|4th)\b/i.test(f)) problems.push(`${g.title}: ${grade}'s focus names a grade`);
      const fw = f.split(/[\s,;:.!?]+/).filter(Boolean);
      if (fw.some((w, i) => namesLetters(w, fw[i + 1])) || /[/"“”]/.test(f)) {
        problems.push(`${g.title}: ${grade}'s focus names a target`);
      }
    }
    for (const grade of Object.keys(g.focus ?? {})) {
      if (!(g.grades ?? []).includes(grade)) problems.push(`${g.title}: a focus for ${grade}, a grade it isn't on`);
    }
  }
  return problems;
}
const okAbout = 'Children hear a word and find it on the desk. It builds everyday vocabulary and memory, one desk at a time, with the words they use every day at school and at home.';
const okFocus = { grades: ['grade1'], focus: { grade1: 'Focuses on 5 things to remember.' } };
const plantedAbout = [
  { title: 'Planted, no area', description: okAbout },
  { title: 'Planted, an area not on the list', area: 'Spelling', description: okAbout },
  { title: 'Planted, no description', area: 'Reading' },
  { title: 'Planted, a short one', area: 'Reading', description: 'Children read. They answer.' },
  { title: 'Planted, a long one', area: 'Reading', description: `${okAbout} ${okAbout} ${okAbout}` },
  { title: 'Planted, one sentence', area: 'Reading', description: okAbout.replace('. It', ', and it') },
  { title: 'Planted, a target', area: 'Letters', description: okAbout.replace('find it', 'find m') },
  { title: 'Planted, a capital target', area: 'Letters', description: okAbout.replace('find it on the desk', 'find the big A') },
  { title: 'Planted, no focus', area: 'Reading', description: okAbout, grades: ['grade1'], focus: undefined },
  { title: 'Planted, a letter pair in its focus', area: 'Phonics', description: okAbout, grades: ['grade1'], focus: { grade1: 'Focuses on the sounds sh and ch.' } },
  { title: 'Planted, a focus naming its grade', area: 'Reading', description: okAbout, grades: ['grade1'], focus: { grade1: 'Focuses on what 1st grade reads.' } },
  { title: 'Planted, a focus for a grade it isn\'t on', area: 'Reading', description: okAbout, grades: ['grade1'], focus: { grade1: 'Focuses on 5 things.', grade2: 'Focuses on 6 things.' } }
].map(g => ({ ...okFocus, ...g }));
const caughtAbout = plantedAbout.filter(g => aboutProblems([g]).length === 1);
ok('self-test (GAME-15): no area, an area off the list, no description, a short one, a long one, one sentence, two targets, no focus, a letter pair in a focus, a focus naming its grade and one for a grade it isn\'t on are each caught',
  caughtAbout.length === plantedAbout.length && aboutProblems([{ ...okFocus, title: 'Planted', area: 'Reading', description: okAbout }]).length === 0,
  `${caughtAbout.length} of ${plantedAbout.length}; ${plantedAbout.filter(g => !caughtAbout.includes(g)).map(g => `${g.title}: ${aboutProblems([g]).join(' | ') || 'passed'}`).join('; ')}`);
const about = aboutProblems(GAMES);
ok(`all ${GAMES.length} games have an area from the list, a description, and a focus line for each of their grades, naming none (GAME-15)`, about.length === 0, about.join('; '));
console.log(`   the areas: ${GAMES.map(g => `${g.title} = ${g.area ?? '(none)'} · ${g.description?.length ?? 0} letters`).join(' · ')}`);

const problems = tagProblems(GAMES);
ok(`all ${GAMES.length} games have a short tag that names a skill, never a target`, problems.length === 0, problems.join('; '));
const pairs = GAMES.filter(g => SKILLS.includes(g.tag)).map(g => `${g.title}: ${g.tag}`);
ok('a tag that is a library skill is written as the library writes it', problems.every(p => !p.includes('written differently')),
  pairs.length ? `pairs with a lesson: ${pairs.join(', ')}` : 'none pairs with a lesson');
console.log(`   the tags: ${GAMES.map(g => `${g.title} = ${g.tag ?? '(none)'}`).join(' · ')}`);

// ---- on screen
if (!rootArg) {
  const { default: puppeteer } = await import('puppeteer-core');
  const { chromePath } = await import('../../../scripts/chrome-path.cjs');
  const { sizesFrom, viewportFor } = await import('../../../scripts/ui/sizes.mjs');
  const at = n => `[data-shot="${n}"]`;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const url = `http://localhost:${port}/`;
  const KEY = 'ms_luna_learning_progress_v1';
  // the games at Kindergarten, the save's grade: its shelf and its cheat sheet (GAME-11)
  const gamesOf = grade => GAMES.filter(g => g.grades.includes(grade)).map(g => ({ id: g.id, title: g.title, tag: g.tag, area: g.area, description: g.description, focus: g.focus?.[grade] }));
  const tags = gamesOf('kindergarten');
  const SIZES = sizesFrom(['sizes=ipad,phone']).filter(s => [1180, 744, 390].includes(s.width));
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });

  const fresh = async (size, grade = 'kindergarten') => {
    const page = await browser.newPage();
    await page.setViewport(viewportFor(size));
    await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
    await page.goto(url, { waitUntil: 'networkidle0' });
    await page.evaluate((key, grade) => { localStorage.clear(); localStorage.setItem(key, JSON.stringify({ selectedGrade: grade })); }, KEY, grade);
    await page.reload({ waitUntil: 'networkidle0' });
    return page;
  };
  const openLibrary = async page => {
    await page.click(at('open-reading'));
    await page.waitForSelector(at('hub'));
    await wait(900);
  };

  // GAME-15: each tile shows its game's area, then its skill, and its
  // description under them, above its time, inside the tile; and only the
  // game tiles have one (no lesson card)
  const aboutOnTiles = async (page, games, where) => {
    const tiles = await page.$$eval(at('game-tile'), ts => ts.map(t => {
      const box = t.getBoundingClientRect();
      const area = t.querySelector('[data-variant="area"]');
      const skill = t.querySelector('[data-variant="skill"]');
      const desc = t.querySelector('[data-shot="tile-description"]');
      const time = t.querySelector('[data-variant="time"]')?.getBoundingClientRect();
      const d = desc?.getBoundingClientRect();
      return {
        title: t.querySelector('[data-shot="tile-title"]')?.textContent.trim(),
        area: area?.textContent.trim(),
        first: !!(area && skill && area.compareDocumentPosition(skill) & Node.DOCUMENT_POSITION_FOLLOWING),
        description: desc?.textContent.trim(),
        focus: t.querySelector('[data-shot="tile-focus"]')?.textContent.trim(),
        focusUnder: !!(d && t.querySelector('[data-shot="tile-focus"]') && t.querySelector('[data-shot="tile-focus"]').getBoundingClientRect().top >= d.bottom - 1 && t.querySelector('[data-shot="tile-focus"]').getBoundingClientRect().bottom <= (time ? time.top + 1 : box.bottom)),
        font: desc ? getComputedStyle(desc).fontFamily.split(',')[0].replace(/['"]/g, '').trim() : null,
        under: !!(d && skill && d.top >= skill.getBoundingClientRect().bottom - 1),
        above: !!(d && time && d.bottom <= time.top + 1),
        inside: !!(d && d.left >= box.left && d.right <= box.right && d.bottom <= box.bottom)
      };
    }));
    const all = await page.$$eval('[data-shot="tile-description"]', ds => ds.length);
    const wrong = games.filter(g => {
      const t = tiles.find(x => x.title === g.title);
      return !t || t.area !== g.area || !t.first || t.description !== g.description || t.font !== 'Andika' || !t.under || !t.above || !t.inside || t.focus !== g.focus || !t.focusUnder;
    }).map(g => `${g.title}: ${JSON.stringify(tiles.find(x => x.title === g.title))}`);
    ok(`${where}: each of the ${games.length} tiles shows its area, then its skill, its description under them in the reading font, and this grade's focus line under that, above its time, inside the tile; no lesson has one (GAME-15)`,
      wrong.length === 0 && tiles.length === games.length && all === games.length, wrong.join('; ') || `${all} descriptions on the page`);
  };

  for (const size of SIZES) {
    const page = await fresh(size);
    await openLibrary(page);
    const tiles = await page.$$eval(at('game-tile'), ts => ts.map(t => {
      const box = t.getBoundingClientRect();
      const name = t.querySelector('[data-shot="tile-title"]');
      const chips = [...t.querySelectorAll('[data-variant="skill"]')];
      const chip = chips[0]?.getBoundingClientRect();
      const time = t.querySelector('[data-variant="time"]')?.getBoundingClientRect();
      return {
        title: name?.textContent.trim(),
        tags: chips.map(c => c.textContent.trim()),
        under: chip ? chip.top >= name.getBoundingClientRect().bottom - 1 : false,
        above: chip && time ? chip.bottom <= time.top + 1 : false,
        inside: chip ? chip.left >= box.left && chip.right <= box.right - 1 && chip.bottom <= box.bottom : false,
        button: chips.some(c => c.closest('button') !== t || c.querySelector('button, [role="button"]'))
      };
    }));
    const wrong = tags.filter(g => {
      const t = tiles.find(x => x.title === g.title);
      return !t || t.tags.length !== 1 || t.tags[0] !== g.tag || !t.under || !t.above || !t.inside || t.button;
    }).map(g => `${g.title}: ${JSON.stringify(tiles.find(x => x.title === g.title))}`);
    ok(`${size.what} (${size.width}x${size.height}): each of the ${tags.length} tiles shows its game's tag under its name, above its time, inside the tile`,
      wrong.length === 0 && tiles.length === tags.length, wrong.join('; ') || `${tiles.length} tiles`);
    await aboutOnTiles(page, tags, `${size.what} (${size.width}x${size.height})`);
    await page.close();
  }
  // a 2nd grade's shelf: the same games, each with 2nd grade's focus line
  {
    const page = await fresh(SIZES[0], 'grade2');
    await openLibrary(page);
    await aboutOnTiles(page, gamesOf('grade2'), `2nd grade, ${SIZES[0].what}`);
    await page.close();
  }
  // and the 3rd & 4th grade's shelf, its own games
  {
    const page = await fresh(SIZES[0], 'grade34');
    await openLibrary(page);
    await aboutOnTiles(page, gamesOf('grade34'), `3rd & 4th, ${SIZES[0].what}`);
    await page.close();
  }

  // a tap on the tag is a tap on the tile: the game opens
  {
    const page = await fresh(SIZES[0]);
    await openLibrary(page);
    const chip = await page.$(`${at('game-tile')} [data-variant="skill"]`);
    let opened = false;
    if (chip) {
      await chip.evaluate(el => el.scrollIntoView({ block: 'center' }));
      await wait(300);
      const b = await chip.boundingBox();
      await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      opened = await page.waitForSelector(at('shell-intro'), { timeout: 5000 }).then(() => true, () => false);
    }
    ok('a tap on a tile\'s tag starts its game, as a tap anywhere on the tile does', opened, chip ? '' : 'no tag on a tile to tap');
    await page.close();
  }

  // the cheat sheet, past the grown-up gate (SET-1)
  {
    const page = await fresh(SIZES[0]);
    await page.waitForSelector(at('open-settings'));
    await wait(1200);
    const gear = await (await page.$(at('open-settings'))).boundingBox();
    await page.mouse.move(gear.x + gear.width / 2, gear.y + gear.height / 2);
    await page.mouse.down();
    await wait(2300);
    await page.mouse.up();
    await page.waitForSelector(at('settings'));
    await page.click(at('open-teaches'));
    await page.waitForSelector(at('sheet-games'));
    const rows = await page.$$eval(`${at('sheet-games')} tbody tr`, trs => trs.map(tr => ({
      id: tr.dataset.game,
      tags: [...tr.querySelectorAll('[data-variant="skill"]')].map(c => c.textContent.trim())
    })));
    const wrong = tags.filter(g => {
      const r = rows.find(x => x.id === g.id);
      return !r || r.tags.length !== 1 || r.tags[0] !== g.tag;
    }).map(g => `${g.title}: ${JSON.stringify(rows.find(x => x.id === g.id)?.tags)}`);
    ok(`the cheat sheet shows each of the ${tags.length} games' tag`, wrong.length === 0, wrong.join('; '));
    await page.close();
  }
  await browser.close();
}

const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
