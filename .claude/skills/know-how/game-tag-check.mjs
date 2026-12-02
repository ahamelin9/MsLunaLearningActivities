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
//   - the cheat sheet ("What they learn") shows the same tag for each game.
// It fails on the commit before DES-33, which had no tags (root=).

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
  const tags = GAMES.filter(g => g.grades.includes('kindergarten')).map(g => ({ id: g.id, title: g.title, tag: g.tag }));
  const SIZES = sizesFrom(['sizes=ipad,phone']).filter(s => [1180, 744, 390].includes(s.width));
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });

  const fresh = async size => {
    const page = await browser.newPage();
    await page.setViewport(viewportFor(size));
    await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });
    await page.goto(url, { waitUntil: 'networkidle0' });
    await page.evaluate(key => { localStorage.clear(); localStorage.setItem(key, JSON.stringify({ selectedGrade: 'kindergarten' })); }, KEY);
    await page.reload({ waitUntil: 'networkidle0' });
    return page;
  };
  const openLibrary = async page => {
    await page.click(at('open-reading'));
    await page.waitForSelector(at('hub'));
    await wait(900);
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
