// Would anything Ms. Luna says fall back to the robot voice?
//
// This exists because the first version of this check was written from the same
// notes as the inventory, so it shared its blind spots and passed while every
// one of Luna's own lines was quietly using the browser voice. This one does
// not enumerate anything itself: it loads the real pronunciation module against
// the real manifest, calls the real speak*() methods with every string the app
// can reach, and reports any utterance that reaches speechSynthesis.
//
//   npm run voice:audit

import { execFile, execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const tmp = join(root, '.voice-tmp');
// git ignores it, so a fresh copy of the repo has none (OPS-27)
mkdirSync(tmp, { recursive: true });
const esbuild = join(root, 'node_modules/.bin/esbuild');

// Each speed runs in a process of its own (`--speed=slow --seed=…`), started by
// the first, which bundles the app. Rounds are dealt at random, so they all deal
// from one seed, and the first process fails if any made a different list.
const given = name => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const onlySpeed = given('speed');
const seed = Number(given('seed') ?? Date.now() % 1e9);
{
  let a = seed;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const bundle = (entry, out) =>
  execFileSync(esbuild, [
    entry, '--bundle', '--platform=neutral', '--format=esm',
    `--outfile=${join(tmp, out)}`,
    `--define:import.meta.env={"BASE_URL":"/","DEV":false}`,
    // the same `@/` as vite.config.ts (BUG-24)
    `--alias:@=${join(root, 'src')}`,
    // the games come in for their rounds and missions, with their components
    // and stylesheets attached; none of that is ever rendered here
    '--jsx=automatic', '--loader:.scss=empty', '--loader:.css=empty',
    '--log-level=warning'
  ], { cwd: root });

// entry points: the voice itself, and everything that holds speakable strings
const ENTRY = join(tmp, '_audit-entry.ts');
if (!onlySpeed) execFileSync('/bin/sh', ['-c', `cat > ${JSON.stringify(ENTRY)} <<'TS'
export { pronunciation } from '../src/utils/pronunciation';
export * as curriculum from '../src/data/readingCurriculum';
export * as content from '../src/apps/reading/engine/content';
export * as luna from '../src/apps/reading/engine/luna';
export { LETTER_PHONICS, TEAM_PHONICS } from '../src/utils/phonics';
export { GAMES } from '../src/apps/reading/games';
export { lessonsFor } from '../src/apps/reading/engine/lessons';
export { SHELF_LINES, SQUISHY_KINDS } from '../src/apps/reading/engine/squishies';
export { SENTENCES as WORD_QUEST_SENTENCES } from '../src/data/grade34/kindsOfWords';
export { BAKERY_SENTENCES } from '../src/data/bakerySentences';
export * as BAKERY_LINES from '../src/apps/reading/games/SentenceBakery/lines';
export { ASKED_SPOTS, GRADE2_SENTENCES, GRADE34_SENTENCES, HERE_SENTENCES, STORY_ASKS, sentenceOf } from '../src/data/hideAndSeek';
export * as HIDE_LINES from '../src/apps/reading/games/HideAndSeek/lines';
TS`]);
if (!onlySpeed) bundle(ENTRY, '_audit-entry.mjs');

// --- the smallest browser the module will accept ---
const fellBack = [];
globalThis.AudioBuffer = class { constructor(d) { this.duration = d ?? 0.5; } };
globalThis.AudioContext = class {
  constructor() { this.state = 'running'; this.destination = {}; }
  resume() { return Promise.resolve(); }
  createBufferSource() { return { buffer: null, connect() {}, start() { this.onended && setTimeout(this.onended, 0); }, onended: null, stop() {} }; }
  createGain() { return { gain: { value: 1 }, connect() {} }; }
  decodeAudioData(b, ok) { const x = new globalThis.AudioBuffer(0.6); if (ok) { ok(x); return undefined; } return Promise.resolve(x); }
};
globalThis.window = globalThis;
globalThis.speechSynthesis = {
  cancel() {}, getVoices() { return [{ name: 'Samantha', lang: 'en-US' }]; },
  speak(u) { fellBack.push(u.text); u.onend && setTimeout(u.onend, 0); }
};
globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
globalThis.fetch = async url => {
  const path = join(root, 'public', url.replace(/^\/+/, ''));
  if (!existsSync(path)) return { ok: false, status: 404, json: async () => null, arrayBuffer: async () => new ArrayBuffer(0) };
  const buf = readFileSync(path);
  return { ok: true, status: 200, json: async () => JSON.parse(buf.toString('utf8')),
           arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) };
};

// Nothing here is heard, so nothing needs waiting for: a timer runs as soon as
// everything before it has settled, in the order the app would see (OPS-26).
// The clock jumps to each timer's time, so a pause costs nothing, and the
// app's own Date.now() reads that clock.
{
  let now = Date.now();
  let ids = 0;
  let running = false;
  const timers = new Map();
  const step = () => {
    let first;
    for (const t of timers.values()) if (!first || t.at < first.at) first = t;
    if (!first) { running = false; return; }
    timers.delete(first.id);
    now = Math.max(now, first.at);
    first.fn();
    setImmediate(step);
  };
  globalThis.setTimeout = (fn, ms = 0) => {
    const id = (ids += 1);
    timers.set(id, { id, at: now + Math.max(0, ms), fn });
    if (!running) { running = true; setImmediate(step); }
    return id;
  };
  globalThis.clearTimeout = id => { timers.delete(id); };
  Date.now = () => now;
}

const mod = await import(`${join(tmp, '_audit-entry.mjs')}?v=${Date.now()}`);
const { pronunciation, content, curriculum, luna, LETTER_PHONICS, TEAM_PHONICS, GAMES, SHELF_LINES, SQUISHY_KINDS, lessonsFor } = mod;

// --- the one mistake this audit cannot catch by running things ---
//
// A template literal handed to speech ("Tap the ${word}.") is a new sentence
// for every value, and none of them was ever rendered. The games and lessons
// built several of those, so every call site is read for the pattern. Say it
// as parts instead — [{ text: 'Tap the' }, { word }] — and each part is a clip.
const SPEECH_TEMPLATE = [
  /\b(?:speak\w*|say)\s*\(\s*`[^`]*\$\{/g,
  /\b(?:text|spoken|hint|lunaLine)\s*:\s*`[^`]*\$\{/g
];
const sourceFiles = (dir, out = []) => {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) sourceFiles(p, out);
    else if (/\.tsx?$/.test(e) && !/utils[/\\](pronunciation|speechParts|voiceClips|voiceKeys)\.ts$/.test(p)) out.push(p);
  }
  return out;
};
const sources = sourceFiles(join(root, 'src')).map(path => ({ path, src: readFileSync(path, 'utf8') }));
const templates = [];
for (const { path, src } of sources) {
  for (const re of SPEECH_TEMPLATE) {
    for (const m of src.matchAll(re)) {
      templates.push(`${path.slice(root.length + 1)}:${src.slice(0, m.index).split('\n').length}`);
    }
  }
}
if (templates.length) {
  console.error('✗ speech built from a template literal can never have a rendered clip:\n');
  for (const t of templates) console.error(`    ${t}`);
  console.error('\n  Say it as parts instead: [{ text: \'Tap the\' }, { word }].\n');
  process.exit(1);
}
console.log('• no speech is built from template literals');

if (!(await pronunciation.init())) {
  console.error('✗ no rendered voice found — run `npm run voice:render` first');
  process.exit(1);
}

// --- every string the app can reach, however it is reached ---
const calls = [];
const push = (what, how) => calls.push({ what, how });

for (const e of [...Object.values(LETTER_PHONICS), ...Object.values(TEAM_PHONICS)]) {
  push(e.letter, o => pronunciation.speakLetterSound(e.letter, o));
  push(e.letter, o => pronunciation.speakLetterName(e.letter, o));
  push(e.exampleWord, o => pronunciation.speakWord(e.exampleWord, o));
  if (e.alternate) push(`${e.letter}+alt`, o => pronunciation.speakLetterSound(e.letter, { ...o, alternate: true }));
}
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
  push(c, o => pronunciation.speakLetterSound(c, o));
  push(c, o => pronunciation.speakLetterName(c, o));
}
for (const w of content.WORDS) push(w.word, o => pronunciation.speakWord(w.word, o));
for (const st of content.MINI_STORIES) {
  if (st.title) push(st.title, o => pronunciation.speakText(st.title, o));
  if (st.question) push(st.question, o => pronunciation.speakSentence(st.question, o));
  // "Hear the answers" (CUR-23)
  for (const a of st.answers) push(a.text, o => pronunciation.speakSequence([{ text: a.text }], o));
  for (const line of st.lines ?? []) {
    push(line, o => pronunciation.speakSentence(line, o));
    for (const word of line.split(/\s+/)) {
      const v = word.replace(/[^a-zA-Z0-9']/g, '');
      if (v) push(v, o => pronunciation.speakWord(v, o));
    }
  }
}
// Word Quest (GAME-12a), every sentence, not only those a trip deals: "Read
// it to me" reads a sentence whole, and a word is said when it's tapped or
// asked about
for (const s of mod.WORD_QUEST_SENTENCES) {
  push(s.text, o => pronunciation.speakSequence([{ text: s.text }], o));
  for (const w of s.words) push(w.word, o => pronunciation.speakSequence([{ word: w.word }], o));
}
// Sentence Bakery (GAME-23): every sentence whole and every other right order
// of it, each of its words (a cookie tapped, an order read back), and each
// treat's line, made from its name; its other lines are `{ text: '…' }` literals
for (const line of Object.values(mod.BAKERY_LINES.FRESH)) push(line.text, o => pronunciation.speakText(line.text, o));
for (const s of Object.values(mod.BAKERY_SENTENCES).flatMap(lengths => Object.values(lengths).flat())) {
  for (const text of [s.text, ...(s.alsoRight ?? [])]) push(text, o => pronunciation.speakSequence([{ text }], o));
  for (const word of s.text.slice(0, -1).split(' ')) push(word, o => pronunciation.speakWord(word, o));
}
// Mochi's Hide & Seek (GAME-22): every sentence whole, as its speaker and a
// solved round read it, and every line, those made from the places and the
// friends' names too
for (const text of [...mod.ASKED_SPOTS.map(mod.sentenceOf), ...[...mod.GRADE2_SENTENCES, ...mod.GRADE34_SENTENCES, ...mod.HERE_SENTENCES].map(s => s.text), ...new Set(mod.STORY_ASKS.flatMap(a => [a.ask.text, a.story.text, a.sentence.text]))])
  push(text, o => pronunciation.speakSentence(text, o));
const everyLine = v => (typeof v?.text === 'string' ? [v.text] : v && typeof v === 'object' ? Object.values(v).flatMap(everyLine) : []);
for (const text of new Set(everyLine({ ...mod.HIDE_LINES }))) push(text, o => pronunciation.speakText(text, o));

// Luna's own dialogue, walked generically so a new bank is covered for free
const lunaLines = [];
const walk = v => {
  if (typeof v === 'string') { if (/[a-zA-Z]/.test(v) && /\s/.test(v)) lunaLines.push(v); return; }
  if (Array.isArray(v)) { v.forEach(walk); return; }
  if (v && typeof v === 'object') Object.values(v).forEach(walk);
};
walk(luna.GENERAL); walk(luna.PER_GAME); walk(luna.LUNA_PHRASES);
for (const line of new Set(lunaLines)) push(line, o => pronunciation.speakText(line, o));

// Strings the games build at runtime. Listed explicitly because the audit
// cannot see a template literal by walking data — and these were the last
// source of the half-second of robot voice before the next clip cut it off.
for (const s of ['Let\u2019s start Kindergarten!', 'Let\u2019s start First Grade!', 'Let\u2019s start Second Grade!'])
  push(s, o => pronunciation.speakText(s, o));

// Treasure Path's passages (GAME-1a): every line and each of its words, the
// true/false claims, and every blank: read with "what?" in the gap until it is
// solved, then whole, and a wrong word named in the hint
for (const passage of content.PASSAGES ?? []) {
  for (const line of passage.lines) {
    push(line, o => pronunciation.speakSentence(line, o));
    for (const word of line.split(/\s+/)) {
      for (const v of [word.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, ''), word.replace(/[^a-zA-Z0-9]/g, '')]) {
        if (v) push(v, o => pronunciation.speakWord(v, o));
      }
    }
  }
  for (const t of passage.truth) push(t.claim, o => pronunciation.speakText(t.claim, o));
  for (const blank of passage.blanks) {
    push(blank.text, o => pronunciation.speakSentence(blank.text, o));
    const parts = content.readWithGap(blank);
    push(parts.map(p => p.text ?? `(${p.pause} ms)`).join(' + '), o => pronunciation.speakSequence(parts, o));
    for (const d of blank.decoys) push(d, o => pronunciation.speakWord(d, o));
  }
}

// Squishies (PRG-5a): a kind's line on its own (tapped on the shelf, the
// library card or the done screen) and after every finish line (the end of a
// game), which the shell says as two parts; its clue, tapped still to find;
// and Luna's lines on the shelf
const finishes = new Set(
  [...(luna.GENERAL.finish ?? []), ...Object.values(luna.PER_GAME).flatMap(g => g.finish ?? [])].map(l => l.text)
);
for (const squishy of SQUISHY_KINDS) {
  push(squishy.line, o => pronunciation.speakText(squishy.line, o));
  push(squishy.hint, o => pronunciation.speakText(squishy.hint, o));
  for (const finish of finishes) {
    push(squishy.line, o => pronunciation.speakSequence([{ text: finish }, { text: squishy.line }], o));
  }
}
for (const line of Object.values(SHELF_LINES)) push(line, o => pronunciation.speakText(line, o));

// every game and lesson opens with its mission
const LESSONS = curriculum.GRADES.flatMap(g => lessonsFor(g.id));
for (const game of [...GAMES, ...LESSONS]) {
  push(game.mission, o => pronunciation.speakText(game.mission.replace(/[…]/g, '...'), o));
}

// Every spoken part a game keeps in its rounds — cues, prompts, hints — found
// by playing each game many times at every grade and difficulty. Rounds are
// random, so this samples rather than enumerates; the values in them come
// from the content lists, which are checked whole above and below.
const PART_KEYS = new Set(['text', 'sound', 'name', 'word']);
const isPart = v =>
  v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0 &&
  Object.entries(v).every(([k, x]) => PART_KEYS.has(k) && typeof x === 'string');
const partLists = (node, out) => {
  if (Array.isArray(node)) {
    if (node.length && node.every(isPart)) out.push(node);
    else node.forEach(n => partLists(n, out));
  } else if (node && typeof node === 'object') Object.values(node).forEach(n => partLists(n, out));
  return out;
};
const roundParts = new Map();
for (const game of GAMES) {
  // a start-screen choice (GAME-13a): Luna asks its question after the
  // mission and says an option's name when it's tapped; every option is
  // played, not only the one a fresh save starts on
  const options = game.startChoice ? game.startChoice.options() : [undefined];
  if (game.startChoice) {
    for (const line of [game.startChoice.label, ...options.map(o => o.said)]) push(line, o => pronunciation.speakText(line, o));
  }
  // each game at its own grades (GAME-11)
  for (const grade of game.grades) {
    for (const difficulty of [1, 2, 3]) {
      for (const option of options) {
        for (let play = 0; play < 25; play += 1) {
          for (const parts of partLists(game.makeRounds({ grade, difficulty, count: game.roundsPerPlay, choice: option?.value }), [])) {
            roundParts.set(JSON.stringify(parts), { game: game.id, parts });
          }
        }
      }
    }
  }
}
for (const { game, parts } of roundParts.values()) {
  push(`${game}: ${parts.map(p => Object.values(p)[0]).join(' + ')}`, o => pronunciation.speakSequence(parts, o));
}

// Words a hint names on its own: a letter's anchor ("like moon")
for (const l of [...content.LETTERS, ...content.DIGRAPHS]) push(l.anchor, o => pronunciation.speakWord(l.anchor, o));

// Every literal { text: '…' } part anywhere in the app: the fixed wording of
// hints and cues that games and lessons put together around a word or sound
for (const { src } of sources) {
  for (const m of src.matchAll(/\{\s*text\s*:\s*'((?:[^'\\\n]|\\.)*)'\s*\}/g)) {
    const text = m[1].replace(/\\(['"`\\])/g, '$1').trim();
    if (/[a-zA-Z]/.test(text)) push(text, o => pronunciation.speakText(text, o));
  }
  // a fixed line handed straight to speech: speakText('Read the sentence…')
  for (const m of src.matchAll(/\b(?:soundManager\.speak|speakText|speakSentence)\s*\(\s*'((?:[^'\\\n]|\\.)*)'/g)) {
    const text = m[1].replace(/\\(['"`\\])/g, '$1').trim();
    if (/[a-zA-Z]/.test(text)) push(text, o => pronunciation.speakText(text, o));
  }
  // a game's own line for Luna, handed to api.win/miss/tick and said by the shell
  for (const m of src.matchAll(/\blunaLine\s*:\s*'((?:[^'\\\n]|\\.)*)'/g)) {
    const text = m[1].replace(/\\(['"`\\])/g, '$1').trim();
    if (/[a-zA-Z]/.test(text)) push(text, o => pronunciation.speakText(text, o));
  }
}

// the guided curriculum
const seen = new Set();
const walkQ = node => {
  if (node == null) return;
  if (Array.isArray(node)) return node.forEach(walkQ);
  if (typeof node !== 'object') return;
  const q = node;
  // a story's question and its explanation are read aloud too (StoryReader)
  for (const s of [q.speechPrompt ?? q.prompt, q.sentence, q.targetSentence, q.exampleSentence, q.hint, q.question, q.explanation]) {
    if (typeof s === 'string' && s.trim() && !seen.has(s)) { seen.add(s); push(s, o => pronunciation.speakSentence(s, o)); }
  }
  if (typeof q.word === 'string' && q.word) push(q.word, o => pronunciation.speakWord(q.word, o));
  // a finished lesson is congratulated by its title
  if (typeof q.title === 'string' && 'starsToEarn' in q) push(q.title, o => pronunciation.speakText(q.title, o));
  // tapping an answer says it
  if (Array.isArray(q.options)) {
    for (const opt of q.options) {
      if (typeof opt.text === 'string') push(opt.text, o => pronunciation.speakText(opt.text, o));
      // a story question's answers are bare strings, said as sentences
      else if (typeof opt === 'string' && opt.trim()) push(opt, o => pronunciation.speakSentence(opt, o));
    }
  }
  Object.values(node).forEach(walkQ);
};
walkQ(curriculum.READING_CURRICULUM);
// a skill's name, said when its card is tapped on the library (CUR-10); the
// type makes every skill have one
for (const skill of Object.values(curriculum.READING_CURRICULUM).flat()) {
  push(skill.said.text, o => pronunciation.speakSequence([skill.said], o));
}

// --- run them, at every speed the settings screen offers ---
//
// All three matter: each speed is a separate set of files, so a gap in one of
// them is a gap a child will actually hear. Auditing only the default speed is
// how the first version of this script passed while a clip was missing.
const RATES = { slow: 0.75, normal: 0.95, quick: 1.15 };

// longer than any line, pauses and all; it costs nothing on this clock
const LINE_LIMIT_MS = 60000;

const broken = new Map();

/** Every line at one speed; what fell back goes in `broken`. */
async function runSpeed(bucket, rate) {
  pronunciation.setRate(rate);
  let bucketBroken = 0;
  for (const { what, how } of calls) {
    fellBack.length = 0;
    await new Promise(done => {
      let settled = false;
      const finish = () => { if (!settled) { settled = true; done(); } };
      how({ interrupt: false, onEnd: finish, onStart: undefined });
      setTimeout(finish, LINE_LIMIT_MS);
    });
    // let a late fallback land before the next utterance clears the buffer
    await new Promise(r => setTimeout(r, 0));
    for (const text of fellBack) {
      const id = `${bucket}  ${text}`;
      if (!broken.has(id)) { broken.set(id, what); bucketBroken += 1; }
    }
  }
  return bucketBroken;
}

const listOf = all => createHash('sha1').update(all.map(c => c.what).join('\n')).digest('hex');

if (onlySpeed) {
  await runSpeed(onlySpeed, RATES[onlySpeed]);
  await new Promise(done => process.stdout.write(`\n@@${JSON.stringify({ ran: calls.length, list: listOf(calls), broken: [...broken] })}\n`, done));
  process.exit(0);
}

console.log(`• auditing ${calls.length} utterances × ${Object.keys(RATES).length} speeds`);

// the content's own checks (below) run meanwhile; `npm run check` has a row for
// each of them, so it asks for the lines only
const linesOnly = process.argv.includes('--lines-only');
const KNOW_HOW = join(root, '.claude/skills/know-how');
const contentChecks = (linesOnly ? [] : ['distractor-check.mjs', 'passage-check.mjs', 'story-check.mjs']).map(check =>
  new Promise(done => execFile(process.execPath, [join(KNOW_HOW, check)], { cwd: root, encoding: 'utf8' }, (error, out) => done({ check, error, out }))));

/** One speed, in a process of its own. */
const runApart = bucket =>
  new Promise((done, fail) => {
    const run = spawn(process.execPath, [fileURLToPath(import.meta.url), `--speed=${bucket}`, `--seed=${seed}`], { cwd: root });
    let out = '';
    let err = '';
    run.stdout.on('data', d => { out += d; });
    run.stderr.on('data', d => { err += d; });
    run.on('close', code => {
      // no result is a failure, never a pass
      const result = out.split('\n').find(l => l.startsWith('@@'));
      if (code !== 0 || !result) return fail(new Error(`the ${bucket} speed stopped (${code}): ${err.trim().split('\n').at(-1) ?? ''}`));
      const { ran, list, broken: fell } = JSON.parse(result.slice(2));
      if (list !== listOf(calls)) return fail(new Error(`the ${bucket} speed made a different list of lines, so some may not have been played`));
      for (const [id, what] of fell) broken.set(id, what);
      done(ran);
    });
  });
await Promise.all(
  Object.keys(RATES).map(async bucket => {
    const ran = await runApart(bucket);
    if (ran !== calls.length) throw new Error(`the ${bucket} speed played ${ran} of ${calls.length} lines`);
    const fell = [...broken.keys()].filter(id => id.startsWith(`${bucket}  `)).length;
    console.log(`  ${bucket.padEnd(7)} ${fell ? `✗ ${fell} fell back` : '✓ all rendered'}`);
  })
);

let failed = false;
if (!broken.size) {
  console.log(`✓ all ${calls.length * Object.keys(RATES).length} utterances play a rendered clip`);
} else {
  failed = true;
  console.error(`\n✗ ${broken.size} utterance(s) fall back to the browser voice:\n`);
  for (const [text, what] of [...broken].slice(0, 40)) {
    console.error(`    ${JSON.stringify(text)}${what !== text ? `   (via ${JSON.stringify(what)})` : ''}`);
  }
  if (broken.size > 40) console.error(`    … and ${broken.size - 40} more`);
  console.error('\n  Add them to the inventory, then `npm run voice:render`.\n');
}

// --- what she says has to be right, too (CNT-4) ---
//
// The content rules run here, so a bad item can't come back unnoticed: the
// wrong-answer rules and every blank's also-fits list (distractor-check), the
// passages' rules, a claim never copying its passage among them
// (passage-check), Story Corner's stories, an answer never copying its story
// and no story twice in a play among them (story-check, GAME-2), and one
// picture per word (CNT-3's mismatches).
console.log('• checking the content');
for (const { check, error, out } of await Promise.all(contentChecks)) {
  if (!error) {
    console.log(`  ✓ ${check}: ${out.trim().split('\n').at(-1).replace(/^✅\s*/, '')}`);
  } else {
    failed = true;
    console.error(`  ✗ ${check}:\n${String(out).trim().split('\n').slice(-12).map(l => `      ${l}`).join('\n')}`);
  }
}

// one picture per word: two words drawn the same can't be told apart, and the
// stand-ins CNT-3 replaced stay gone (no emoji draws a mop, a table or a sleepy cat)
const WRONG_PICTURES = { mop: '🧹' };
const pictureProblems = [];
const drawnAs = new Map();
for (const w of content.WORDS) {
  if (drawnAs.has(w.emoji)) pictureProblems.push(`"${w.word}" and "${drawnAs.get(w.emoji)}" share ${w.emoji}`);
  drawnAs.set(w.emoji, w.word);
}
for (const { word, emoji } of content.WORDS) if (WRONG_PICTURES[word] === emoji) pictureProblems.push(`"${word}" is drawn as ${emoji} again (CNT-3)`);
// a lesson's words come from the bank too, with its picture and spelling (CNT-2)
const bankPicture = new Map(content.WORDS.map(w => [w.word, w.emoji]));
const checkLessonWord = (where, word, picture) => {
  if (!bankPicture.has(word)) pictureProblems.push(`${where}: "${word}" isn't in the word bank`);
  else if (bankPicture.get(word) !== picture) pictureProblems.push(`${where}: "${word}" is ${picture}, the bank's is ${bankPicture.get(word)}`);
};
for (const lesson of Object.values(curriculum.READING_CURRICULUM).flat().flatMap(skill => skill.lessons)) {
  for (const q of lesson.questions) {
    if (q.type === 'rhyme-match') {
      checkLessonWord(q.id, q.targetWord, q.targetEmoji);
      for (const o of q.options) checkLessonWord(q.id, o.word, o.emoji);
    } else if (q.type === 'blend-and-read' || q.type === 'read-and-match' || q.type === 'hear-sounds') {
      for (const o of q.options) checkLessonWord(q.id, o.word, o.imageEmoji);
    }
  }
}
if (pictureProblems.length) {
  failed = true;
  console.error(`  ✗ pictures:\n${pictureProblems.map(p => `      ${p}`).join('\n')}`);
} else {
  console.log(`  ✓ pictures: ${content.WORDS.length} words, one picture each`);
}

process.exit(failed ? 1 : 0);
