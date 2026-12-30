// Is everything in src watched by a check, and is the table of checks right?
// Part of `npm run check` (the row `table-check`; OPS-28).
//
//   node scripts/check-table.mjs
//
// `npm run check` skips what a change can't affect, going by the paths on each
// row of CHECKS (scripts/check.mjs). A path left out is a check that's skipped
// when it shouldn't be, and nobody sees it: a story added to src/data/stories.ts
// woke neither the story check nor the one that it fits. So this fails on:
//   - a check in the know-how folder with no row;
//   - a row's path that isn't there any more;
//   - a file in src that no check watches;
//   - a game no browser check of its own watches;
//   - a row that watches a game or the word bank, but not the content it uses.
// When one is right as it is, say why in the lists below.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const KNOW_HOW = '.claude/skills/know-how', GAMES = 'src/apps/reading/games/', BANK = 'src/apps/reading/engine/content.ts';

/** Checks with no row, and why. */
const NO_ROW = { 'speech-check.cjs': 'a template to copy' };
/** Rows on all of src that only read names, so they don't count as watching a file. */
const READS_NAMES = ['module-refs-check', 'know-check', 'table-check'];
/** Files no check needs to watch, and why. */
const UNWATCHED = {
  'src/apps/reading/index.ts': 'one line that passes ReadingApp on',
  'src/apps/reading/engine/warmup.ts': 'only fetches clips early: a slip is a slower first tap',
  'src/assets/react.svg': 'nothing uses it',
  'src/dev/unfinished.ts': 'dev only',
  'src/types/app.ts': 'types, checked by tsc',
  'src/utils/cx.ts': 'joins class names, in every piece on screen'
};
/** Content a row's game or bank pulls in that can't change the row's answer: [row, content, why]. */
const NOT_ITS_CONTENT = [
  [/^(passage-check|fit-passages-|treasure-check)/, 'src/data/stories.ts', 'stories, not passages']
];

const bad = [];
const rows = execFileSync('node', ['scripts/check.mjs', '--list'], { encoding: 'utf8' }).split(/\n(?=\S)/).map(block => {
  const on = block.match(/^ {2}wakes on: (.*)$/m)[1].split(' ').map(p => (/^\/.*\/$/.test(p) ? new RegExp(p.slice(1, -1)) : p));
  return { name: block.split(/\s/)[0], browser: /\(browser\)/.test(block.split('\n')[0]), byHand: block.match(/^ {2}by hand: (.*)$/m)[1], on };
});
const watches = (row, file) => row.on.some(p => (p instanceof RegExp ? p.test(file) : file.startsWith(p)));
const here = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'src', 'worker', 'scripts', 'docs', '.claude', 'public/fonts', '*.*'], { encoding: 'utf8', maxBuffer: 1 << 28 })
  .split('\n').filter(f => f && !/^public\/voice\/.*\.m4a$/.test(f) && existsSync(f));
const src = here.filter(f => f.startsWith('src/'));

for (const f of readdirSync(KNOW_HOW).filter(f => /-(check|audit)\.(mjs|cjs)$/.test(f))) {
  if (!NO_ROW[f] && !rows.some(r => r.byHand.includes(`/${f}`))) bad.push(`${f} has no row in CHECKS (scripts/check.mjs), so nothing runs it`);
}
for (const row of rows) for (const p of row.on) {
  if (!here.some(f => (p instanceof RegExp ? p.test(f) : f.startsWith(p))) && !existsSync(p)) bad.push(`${row.name} watches ${p}, which isn't there`);
}
const watchers = rows.filter(r => !READS_NAMES.includes(r.name));
for (const f of src) if (!UNWATCHED[f] && !watchers.some(r => watches(r, f))) bad.push(`${f}: no check watches it; add it to the row of the check that would notice (or say why not, in scripts/check-table.mjs)`);
for (const f of Object.keys(UNWATCHED)) if (!existsSync(f)) bad.push(`scripts/check-table.mjs lists ${f}, which isn't there`);

// ---- The content each game and the word bank use
const files = new Set(src);
const resolved = (from, to) => {
  const base = to.startsWith('@/') ? `src/${to.slice(2)}` : to.startsWith('.') ? normalize(join(dirname(from), to)) : null;
  return base && [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find(p => files.has(p) && statSync(p).isFile());
};
/** The content these files use, through each other. Types alone don't count, and the word bank has a line of its own below. */
function contentOf(from) {
  const own = from[0].startsWith(GAMES) ? `${dirname(from[0]).split('/').slice(0, 5).join('/')}/` : 'src/data/';
  const seen = new Set(from), todo = [...from];
  while (todo.length) {
    const f = todo.pop();
    for (const [, to] of readFileSync(f, 'utf8').matchAll(/^(?:import|export)(?! type\b)[^'"]*?from ['"]([^'"]+)['"]/gm)) {
      const file = resolved(f, to);
      if (file && !seen.has(file) && (file.startsWith('src/data/') || file.startsWith(own))) { seen.add(file); todo.push(file); }
    }
  }
  return [...seen].filter(f => f.startsWith('src/data/'));
}
const folders = [...new Set(src.filter(f => f.startsWith(GAMES)).map(f => f.slice(GAMES.length).split('/')).filter(p => p.length > 1).map(p => p[0]))].filter(f => f !== 'shared');
const pulls = [[BANK, contentOf([BANK])], ...folders.map(g => [`${GAMES}${g}/`, contentOf(src.filter(f => f.startsWith(`${GAMES}${g}/`) && /\.tsx?$/.test(f)))])];
for (const g of folders) {
  if (!rows.some(r => r.browser && r.on.includes(`${GAMES}${g}/`))) bad.push(`the game ${g} has no browser check of its own (a row in CHECKS that watches ${GAMES}${g}/)`);
}
for (const row of rows) for (const [path, content] of pulls) {
  if (!row.on.includes(path)) continue;
  for (const c of content.filter(c => !watches(row, c))) {
    if (!NOT_ITS_CONTENT.some(([name, file]) => name.test(row.name) && file === c)) bad.push(`${row.name} watches ${path} but not ${c}, which it uses`);
  }
}

for (const b of [...new Set(bad)]) console.log(`❌ ${b}`);
if (!bad.length) console.log(`✅ ${rows.length} checks: every file in src is watched, with the content each game uses`);
process.exit(bad.length ? 1 : 0);
