// npm run know: finds what we've already written down, and keeps it connected.
//
//   npm run know -- luna robot voice                 by words: skills, docs, tickets, the changelog
//   npm run know -- src/apps/reading/games/BoatRace  by path: what's written about it, and its checks
//   npm run know -- BUG-44                           by ticket
//   npm run know -- --all luna voice                 every match (the best 8 is the default)
//   npm run know -- --index                          after adding or renaming an entry or a file:
//                                                    rewrites the know-how index and each skill's contents
//   npm run know -- --check                          fails on what would make things hard to find
//                                                    (part of `npm run check`)
//
// Nothing here is kept by hand: a new `## ` entry or topic file is found at
// once, and joins the index with --index.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, normalize } from 'node:path';

const SKILLS = '.claude/skills', KNOW = `${SKILLS}/know-how`;
const MAX_LINES = 300; // Alex, 2026-12-30: "nothing is over 300 lines or so"
const MAX_CLAUDE = 100;
const MAX_DESCRIPTION = 1024; // the Agent Skills spec's limit
const args = process.argv.slice(2);
const flag = f => args.includes(f);
const read = f => readFileSync(f, 'utf8');
const walk = (dir, keep) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : []).flatMap(e => {
  const p = join(dir, e.name);
  return e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(p, keep)) : keep.test(e.name) ? [p] : [];
});
const skillFiles = walk(SKILLS, /\.md$/), docFiles = [...walk('docs', /\.md$/), 'README.md'];
const skillNames = readdirSync(SKILLS, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
const topics = readdirSync(KNOW).filter(f => f.endsWith('.md') && f !== 'SKILL.md').sort();

/** A heading's anchor, as GitHub makes it. */
const slug = h => h.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
/** A file's headings, with their line numbers; a line in fenced code isn't one. */
function headings(text) {
  let fenced = false;
  return text.split('\n').flatMap((l, i) => {
    if (/^\s*```/.test(l)) fenced = !fenced;
    const m = !fenced && l.match(/^(#{1,4}) (.+)$/);
    return m ? [{ depth: m[1].length, name: m[2].trim(), line: i + 1 }] : [];
  });
}

// ---- The parts written from the files, between markers
const between = (text, name, body) => {
  const [a, b] = [`<!-- ${name}: npm run know -- --index -->`, `<!-- /${name} -->`];
  const i = text.indexOf(a), j = text.indexOf(b);
  return i < 0 || j < 0 ? text : `${text.slice(0, i + a.length)}\n${body}\n${text.slice(j)}`;
};
function indexed(file) {
  const text = read(file);
  if (file === `${KNOW}/SKILL.md`) {
    return between(text, 'index', topics.map(f => {
      const hs = headings(read(`${KNOW}/${f}`));
      const title = hs[0].name.replace(/^Know-how: /, '');
      return `- **[${f}](${f}), ${title}:** ${hs.filter(h => h.depth === 2).map(h => h.name).join(' · ')}`;
    }).join('\n'));
  }
  return between(text, 'contents', headings(text).filter(h => h.depth === 2).map(h => `[${h.name}](#${slug(h.name)})`).join(' · '));
}
const indexFiles = skillNames.map(n => `${SKILLS}/${n}/SKILL.md`).filter(f => existsSync(f));

if (flag('--index')) {
  const changed = indexFiles.filter(f => indexed(f) !== read(f));
  for (const f of changed) writeFileSync(f, indexed(f));
  console.log(changed.length ? `know: rewrote ${changed.join(', ')}` : 'know: the index is up to date');
  process.exit(0);
}

// ---- What would make something hard to find
if (flag('--check')) {
  const bad = [];
  const flat = t => t.replace(/\s+/g, ' ');
  for (const n of skillNames) {
    const f = `${SKILLS}/${n}/SKILL.md`;
    if (!existsSync(f)) { bad.push(`${SKILLS}/${n} has no SKILL.md`); continue; }
    const front = read(f).match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
    const field = k => front.match(new RegExp(`^${k}: (.+)$`, 'm'))?.[1] ?? '';
    if (field('name') !== n) bad.push(`${f}: its front matter's name isn't "${n}"`);
    const d = field('description');
    if (!d) bad.push(`${f}: no description in its front matter`);
    else {
      if (d.length > MAX_DESCRIPTION) bad.push(`${f}: a ${d.length}-character description (at most ${MAX_DESCRIPTION})`);
      if (!/\b(use|read) (it |this )?(when|before|whenever)\b/i.test(d)) bad.push(`${f}: the description doesn't say when to use it`);
    }
    if (!read('CLAUDE.md').includes(`\`${n}\``)) bad.push(`CLAUDE.md doesn't mention the ${n} skill`);
    if (indexed(f) !== read(f)) bad.push(`${f}: its index is behind; run npm run know -- --index`);
    // every other file of the skill's is named in one of its files
    const own = walk(`${SKILLS}/${n}`, /\.md$/);
    for (const other of own.filter(o => o !== f)) {
      const called = other.split('/').slice(basename(other) === 'README.md' ? -2 : -1).join('/');
      if (!own.some(from => from !== other && read(from).includes(called))) bad.push(`${other}: nothing in its skill links to it`);
    }
  }
  for (const f of skillFiles) {
    const lines = read(f).trimEnd().split('\n').length;
    if (lines > MAX_LINES) bad.push(`${f}: ${lines} lines (at most ${MAX_LINES}); move a topic to a file of its own`);
  }
  const seen = new Map();
  for (const f of topics) {
    if (!/^Related: .*\]\(/m.test(read(`${KNOW}/${f}`))) bad.push(`${KNOW}/${f}: no "Related:" line linking it to another file`);
    for (const h of headings(read(`${KNOW}/${f}`)).filter(h => h.depth === 2)) {
      if (seen.has(h.name)) bad.push(`"${h.name}" is in both ${seen.get(h.name)} and ${f}`);
      seen.set(h.name, f);
    }
  }
  // links land, on a heading when they name one
  for (const f of [...skillFiles, ...docFiles, 'CLAUDE.md']) {
    for (const [, to] of read(f).replace(/```[\s\S]*?```/g, '').matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|<)/.test(to)) continue;
      const [path, anchor] = to.split('#');
      const file = path ? normalize(join(dirname(f), decodeURIComponent(path))) : f;
      if (!existsSync(file)) bad.push(`${f}: a link to ${to}, which isn't there`);
      else if (anchor && /\.md$/.test(file) && !headings(read(file)).some(h => slug(h.name) === anchor)) bad.push(`${f}: a link to ${to}, but no such heading`);
    }
  }
  // the app map: every folder and game on it, and nothing on it that's gone
  const MAP = `${SKILLS}/app-map/SKILL.md`, map = read(MAP);
  const dirs = d => readdirSync(d, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
  const READING = 'src/apps/reading';
  // a file git leaves out is on Alex's Mac and not in a fresh copy
  const ignored = p => { try { execFileSync('git', ['check-ignore', '-q', p]); return true; } catch { return false; } };
  for (const [where, names, mark] of [
    ['src', dirs('src'), n => new RegExp(`^ +${n}/`, 'm')],
    [READING, dirs(READING), n => new RegExp(`^ +${n}/`, 'm')],
    [`${READING}/games`, dirs(`${READING}/games`), n => new RegExp(n === 'shared' ? '`shared/`' : `^\\| \`${n}\` \\|`, 'm')]
  ]) for (const n of names) if (!(n === 'apps' ? /^ +apps\/reading\//m : mark(n)).test(map)) bad.push(`${MAP}: ${where}/${n} isn't on it`);
  for (const f of [MAP, 'CLAUDE.md', 'README.md', ...skillFiles.filter(f => f !== MAP)]) {
    for (const [, p] of read(f).matchAll(/`((?:src|scripts|worker|docs|\.claude)\/[^`\s*<>{}$…:#]+)`/g)) {
      if (!existsSync(p.replace(/[.,]$/, '')) && !ignored(p)) bad.push(`${f}: names ${p}, which isn't there`);
    }
  }
  // entries named in words: (know-how, "The site stopped updating")
  const written = flat(topics.map(f => read(`${KNOW}/${f}`)).join('\n'));
  const mentions = [...skillFiles, ...docFiles, 'CLAUDE.md', ...walk('src', /\.(tsx?|scss)$/), ...walk('scripts', /\.(mjs|cjs)$/), ...walk(KNOW, /\.(mjs|cjs)$/)];
  for (const f of mentions.filter(f => f !== 'scripts/know.mjs')) {
    for (const [, name] of flat(read(f).replace(/\n\s*(\/\/|\*) ?/g, ' ')).matchAll(/know-how(?: skill)?(?: entry)?[,:]? "([A-Z][^"]{6,90})"/g)) {
      if (!written.includes(name.replace(/[.,]$/, ''))) bad.push(`${f}: names a know-how entry "${name}", which isn't there`);
    }
  }
  // CLAUDE.md is read by every session, before anything is asked
  const claudeLines = read('CLAUDE.md').trimEnd().split('\n').length;
  if (claudeLines > MAX_CLAUDE) bad.push(`CLAUDE.md: ${claudeLines} lines (at most ${MAX_CLAUDE}, since every session loads it); move a part to its skill`);
  // a hook hides its errors so it never stops Alex, so a broken one would only go quiet
  const settings = read('.claude/settings.json');
  const errorIn = run => run.stderr.split('\n').find(l => /Error/.test(l));
  for (const f of walk('.claude/hooks', /\.mjs$/)) {
    const run = spawnSync('node', ['--check', f], { encoding: 'utf8' });
    if (run.status !== 0) bad.push(`${f} doesn't run: ${errorIn(run)}`);
    if (!/-lib\.mjs$/.test(f) && !settings.includes(basename(f))) bad.push(`${f}: .claude/settings.json never runs it`);
  }
  for (const [, f] of settings.matchAll(/CLAUDE_PROJECT_DIR\/([^"\\]+)/g)) if (!existsSync(f)) bad.push(`.claude/settings.json runs ${f}, which isn't there`);
  const agenda = spawnSync('node', ['.claude/hooks/backlog-focus.mjs'], { input: '{"prompt":"hello"}', encoding: 'utf8' });
  if (!/Backlog agenda/.test(agenda.stdout)) bad.push(`.claude/hooks/backlog-focus.mjs gives no agenda: ${errorIn(agenda) ?? 'it says nothing'}`);
  for (const b of bad) console.log(`❌ ${b}`);
  if (!bad.length) console.log(`✅ ${skillNames.length} skills, ${seen.size} know-how entries in ${topics.length} files: all found, linked and under ${MAX_LINES} lines`);
  process.exit(bad.length ? 1 : 0);
}

// ---- Find
const query = args.filter(a => !a.startsWith('--'));
if (!query.length) { console.error('know: say what to look for, or --index, --check'); process.exit(2); }
const paths = query.filter(q => q.includes('/') || /\.\w{2,5}$/.test(q));
const COMMON = new Set(['src', 'apps', 'reading', 'components', 'index', 'the', 'and', 'for', 'with', 'how', 'does', 'what', 'when', 'why', 'our', 'module']);
const terms = [...new Set(query
  .flatMap(q => {
    // BoatRace is also "Boat Race" and boat-race-check
    if (paths.includes(q)) return q.split('/').filter(Boolean).slice(-2).map(p => p.replace(/\..*$/, '').replace(/([a-z])([A-Z])/g, '$1 $2'));
    return /^[A-Z]+-\d+/.test(q) ? [q] : q.split(/[^\p{L}\p{N}-]+/u);
  })
  .map(t => t.toLowerCase())
  .filter(t => t.length > 1 && !COMMON.has(t)))];
if (!terms.length) { console.error('know: only common words; add a more telling one'); process.exit(2); }

/** Every place something is written: { where, name, body, weight }. */
const places = [];
// Claude's own notes, on the Mac only
const memory = join(homedir(), '.claude/projects', process.cwd().replace(/[^a-zA-Z0-9]/g, '-'), 'memory');
for (const f of [...skillFiles, ...docFiles, 'CLAUDE.md', ...walk('kanban/epics', /\.md$/), ...walk(memory, /^(?!MEMORY).*\.md$/)]) {
  const text = read(f).replace(/<!-- (index|contents):[\s\S]*?<!-- \/\1 -->/g, m => m.replace(/[^\n]/g, ''));
  const lines = text.split('\n'), hs = headings(text);
  const cuts = [{ line: 1, name: hs[0]?.name ?? basename(f, '.md') }, ...hs.filter(h => h.depth > 1)];
  cuts.forEach((h, i) => places.push({
    where: `${f}:${h.line}`,
    name: h.name,
    body: lines.slice(h.line, (cuts[i + 1]?.line ?? lines.length + 1) - 1).join('\n'),
    // a file's opening names its topics without answering anything
    weight: (f.startsWith(KNOW) ? 1.3 : 1) * (i === 0 && cuts.length > 1 ? 0.4 : 1)
  }));
}
// each row of the app map: the screen, game or thing asked for, and its file
read(`${SKILLS}/app-map/SKILL.md`).split('\n').forEach((l, i) => {
  const cells = l.match(/^\| (.+) \|$/)?.[1].split(' | ');
  if (cells?.length === 3) places.push({ where: `${SKILLS}/app-map/SKILL.md:${i + 1}`, name: `${cells[0]} → ${cells[1]}`, body: cells[2], weight: 1.5 });
});
read('kanban/CHANGELOG.md').split('\n').forEach((l, i) => {
  const m = l.match(/^- \*\*(\d{4}-\d{2}-\d{2})\*\* — (.+)$/);
  if (m) places.push({ where: `kanban/CHANGELOG.md:${i + 1}`, name: `${m[1]} ${m[2].split(/ — |: /)[0].slice(0, 90)}`, body: m[2], weight: 0.6 });
});
// a match starts where a word does ("fit" isn't in "outfit"), and a rare word counts for more
const hit = Object.fromEntries(terms.map(t => [t, new RegExp(`(?<![\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ -]?')}${/\d$/.test(t) ? '(?!\\d)' : ''}`, 'giu')]));
const rarity = Object.fromEntries(terms.map(t => [t, Math.log(1 + places.length / (1 + places.filter(p => `${p.name}\n${p.body}`.search(hit[t]) >= 0).length))]));
const found = places.map(p => {
  const got = terms.map(t => (p.name.search(hit[t]) >= 0 ? 5 : 0) + Math.min(3, (p.body.match(hit[t]) ?? []).length));
  const share = got.filter(Boolean).length / terms.length;
  return { ...p, score: got.reduce((s, g, i) => s + g * rarity[terms[i]], 0) * share * share * p.weight };
}).filter(p => p.score > 0).sort((a, b) => b.score - a.score);

for (const p of flag('--all') ? found : found.slice(0, 8)) {
  const line = p.body.match(/\*\*(?:Symptom|Why):?\*\*:?\s*([\s\S]*?)(?:\n- |\n\n|$)/)?.[1]
    ?? p.body.split('\n').find(l => /\w/.test(l) && !/^(\*\d|<!--|---|```|Part of|Related:|name:)/.test(l.trim())) ?? '';
  console.log(`${p.where}  ${p.name}\n    ${line.replace(/\s+/g, ' ').trim().slice(0, 150)}`);
}
if (!found.length) console.log('know: nothing written about that yet');
else if (!flag('--all') && found.length > 8) console.log(`… and ${found.length - 8} more (--all)`);
if (paths.length) console.log(`checks it wakes: ${execFileSync('node', ['scripts/check.mjs', '--which', ...paths], { encoding: 'utf8' }).trim()}`);
