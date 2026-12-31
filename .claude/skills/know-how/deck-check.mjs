// Deck check (GAME-8): does a game keep dealing something new, about 20
// answers a play (CUR-15)? Comma Train's three decks, one a kind of list,
// at each of its levels too (GAME-13a). Plays each of
// the 8 games at every grade and dial with no browser, reads what each round is
// about, and fails if anything comes back before its whole pool has been dealt.
// Sentence Bakery, Treasure Path and Story Corner hold two plays of their own,
// so the next play is all new (CUR-17a–c; GAME-23b's 60 sentences a set).
// Then every lesson (CUR-12): 20 rounds a play (a story lesson 5 stories of 4
// questions, CUR-22a), every question once before any comes again, never the
// same one twice in a row, a question missed back in the next play, and "about
// 7 min" (a story lesson's "about 13 min": 5 stories at 150 s, CUR-22a) before
// any play is timed.
//
//   node .claude/skills/know-how/deck-check.mjs            # this tree
//   node .claude/skills/know-how/deck-check.mjs <src-root> # another copy
//   … only=memory-match runs=400   # a game's settings from 400 seeds (OPS-22)
//
// <src-root> holds a `src/` to judge, for example the last commit's:
//   mkdir -p <scratch>/head && git archive HEAD src | tar -x -C <scratch>/head
// It fails there: that is how it proves it can fail.

import { build } from 'esbuild';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const words = process.argv.slice(2);
const root = resolve(words.find(a => !/^(runs|only)=/.test(a)) ?? repo);
// each setting is dealt from a seed, so a failure repeats (OPS-22); runs=200
// deals each game's settings from that many, and names the seeds that fail
const RUNS = Number(words.find(a => a.startsWith('runs='))?.slice(5) ?? 1);
const only = words.find(a => a.startsWith('only='))?.slice(5).split(',');
const seedRandom = name => {
  let s = [...name].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  // mulberry32
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const out = mkdtempSync(join(tmpdir(), 'deck-check-'));
const deckFile = join(root, 'src/apps/reading/engine/deck.ts');
await build({
  stdin: {
    // an old copy has no deck, so nothing to forget between plays
    contents: `export { GAMES } from ${JSON.stringify(join(root, 'src/apps/reading/games/index.ts'))};
      export { lessonsFor } from ${JSON.stringify(join(root, 'src/apps/reading/engine/lessons.ts'))};
      export { estimateMinutes } from ${JSON.stringify(join(root, 'src/apps/reading/engine/times.ts'))};
      ${existsSync(deckFile) ? `export { forgetDecks } from ${JSON.stringify(deckFile)};` : 'export const forgetDecks = () => {};'}`,
    resolveDir: repo,
    loader: 'ts'
  },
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
// a little of a browser's storage, so the memory path runs too
const saved = new Map();
globalThis.localStorage = {
  getItem: k => saved.get(k) ?? null,
  setItem: (k, v) => saved.set(k, v),
  removeItem: k => saved.delete(k)
};
const { GAMES, lessonsFor, estimateMinutes, forgetDecks } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

/** What a round is about, by game: its target (several, for a board of pairs). */
const TARGETS = {
  'letter-hunt': r => [r.target],
  'bubble-sounds': r => [r.letter.letter],
  'feed-luna': r => [r.answer.toUpperCase()],
  'memory-match': r => [...new Set(r.cards.map(c => c.pair))],
  // a fresh save's setup: Build it, short sentences (GAME-23c)
  'sentence-bakery': r => [r.sentence.text],
  'whats-missing': r => [r.missing.word],
  // each stone asks two questions about one passage (CUR-15): the passage
  // counts once, on its first question
  'treasure-read': r => (r.kind === 'truefalse' ? [r.passage.id] : []),
  'story-time': r => [r.story.id],
  // a trip is one round (a fresh save's: world 1); its 12 questions, a sentence each
  'word-quest': r => r.questions.map(q => q.sentence.text),
  // a race is one round; its first 20 questions, a passage each (GAME-10a):
  // a fresh save's setup, Level 1
  'boat-race': r => r.questions.slice(0, 20).map(q => q.passage.id),
  // a round is one shell round of 8 sentences (GAME-13a), dealt from a deck
  // for each kind of list; its one-word lists here, a fresh save's level 1.
  // Each kind's deck at every level is checked below
  'comma-train': r => r.sentences.filter(s => s.kind === 'words').map(s => s.sentence.id),
  // a fresh save's first level: a picture at 1st and 2nd, a sentence at 3rd &
  // 4th (GAME-22); every mix of levels is mochi-play-check's
  'hide-and-seek': r => [r.spot ? `${r.spot.thing} ${r.spot.place}` : r.sentence.text]
};
const GRADES =['kindergarten', 'grade1', 'grade2'];
const PLAYS = 60;
let failed = false;

/**
 * How many answers a round asks for (CUR-15: about 20 a play, as a lesson): a
 * board's pairs, a story's word hunt and question; one for the rest.
 */
const ANSWERS = {
  'memory-match': r => r.pairCount,
  'story-time': () => 2,
  // a race: its length takes the place of 20 a play (Alex, 2026-12-08); a
  // fresh save's medium race is 20 spaces
  'boat-race': r => r.river.length - 1,
  // a trip: its 12 questions, as hers (GAME-12a)
  'word-quest': r => r.questions.length,
  // a round: its 10 sentences (GAME-13a; 10, not hers' 8, GAME-13f)
  'comma-train': r => r.sentences.length
};
const ABOUT_20 = [16, 24];
/** A game whose play is its own length, as hers, in place of about 20 (GAME-12a: a trip of at most 12 questions). */
const OWN_LENGTH = { 'word-quest': [12, 12], 'comma-train': [10, 10] };
/**
 * Games whose pool holds two plays of its own at every grade and dial, so the
 * next play is all new (CUR-17a–c): Sentence Bakery 60 sentences a grade and length,
 * Treasure Path 20 passages a grade, Story Corner 18 stories at a tier and
 * below, Mochi's Hide & Seek 87 pictures or 120 sentences (GAME-22b).
 */
const TWO_PLAYS = ['sentence-bakery', 'treasure-read', 'story-time', 'hide-and-seek'];

for (const game of GAMES.filter(g => !only || only.includes(g.id))) {
  const targets = TARGETS[game.id];
  if (!targets) {
    console.log(`❌ ${game.id}: no adapter in deck-check.mjs`);
    failed = true;
    continue;
  }
  // each game at its own grades (GAME-11: 3rd & 4th's never at K–2)
  for (const grade of game.grades) {
    for (const difficulty of [1, 2, 3]) for (let run = 1, bad = 0; run <= RUNS; run++) {
      const seed = `${game.id} ${grade} ${difficulty} ${run}`;
      seedRandom(seed);
      // each setting from a fresh save; what another dial dealt would count
      // as seen and look like a short first cycle here
      forgetDecks();
      // the pool, learned by playing, then each play's targets in order
      const plays = Array.from({ length: PLAYS }, () =>
        game.makeRounds({ grade, difficulty, count: game.roundsPerPlay }).flatMap(targets)
      );
      const pool = new Set(plays.flat());
      const flat = plays.flat();
      // how soon each target comes back
      const last = new Map();
      let soonest = Infinity;
      flat.forEach((t, i) => {
        if (last.has(t)) soonest = Math.min(soonest, i - last.get(t));
        last.set(t, i);
      });
      const perPlay = plays[0].length;
      // the fair gap: at least a deal's worth, if the pool has room for two
      // deals; a smaller pool has to bring something straight back
      const fair = pool.size >= 2 * perPlay ? perPlay : 1;
      // nothing twice in one play unless the pool is too small to allow it
      const repeated = plays.filter(p => new Set(p).size < Math.min(p.length, pool.size)).length;
      // the first cycle: every target seen once before any comes twice
      const firstRepeat = flat.findIndex((t, i) => flat.indexOf(t) !== i);
      const beforeRepeat = firstRepeat === -1 ? flat.length : firstRepeat;
      const whole = beforeRepeat >= Math.min(pool.size - perPlay, flat.length);
      // about 20 answers a play (CUR-15)
      const rounds = game.makeRounds({ grade, difficulty, count: game.roundsPerPlay });
      const answers = rounds.reduce((n, r) => n + (ANSWERS[game.id]?.(r) ?? 1), 0);
      const [fewest, most] = OWN_LENGTH[game.id] ?? ABOUT_20;
      const long = answers >= fewest && answers <= most;
      // Treasure Path's stones: each passage asked true-or-false, then its missing word
      const stones =
        game.id !== 'treasure-read' ||
        rounds.every((r, i) => r.kind === (i % 2 ? 'cloze' : 'truefalse') && (i % 2 === 0 || r.passage.id === rounds[i - 1].passage.id));
      // two plays of its own: the next play is all new (CUR-17a–c)
      const roomy = !TWO_PLAYS.includes(game.id) || pool.size >= 2 * perPlay;
      const ok = repeated === 0 && soonest >= fair && whole && long && stones && roomy;
      if (!ok) { failed = true; bad++; }
      if (RUNS > 1 && run === RUNS) console.log(`${bad ? '❌' : '✅'} ${game.id}, ${grade}, dial ${difficulty}: ${bad} of ${RUNS} runs failed`);
      if (RUNS > 1 && ok) continue;
      console.log(
        `${ok ? '✅' : '❌'} ${RUNS > 1 ? `run ${run}: ` : ''}${game.id}, ${grade}, dial ${difficulty}: pool ${pool.size}, ${perPlay} a play, ` +
          `${beforeRepeat} dealt before the first repeat, soonest back after ${soonest}${repeated ? `, ${repeated} plays repeated within` : ''}, ` +
          `${answers} answers${long ? '' : ` (want ${fewest} to ${most})`}${stones ? '' : ', a stone not asked twice about one passage'}` +
          `${roomy ? '' : ` (want a pool of two plays, ${2 * perPlay})`}`
      );
    }
  }
}

// ---- Comma Train's three decks (GAME-13a, GAME-13b) ----
// each level deals each kind of list from that kind's deck: every sentence of
// a kind once before any comes again (a round shuffles its 8, so it's judged
// by rounds: one that brings one back brings every one not yet dealt), and
// none back sooner than the next round, whichever level dealt it
const train = GAMES.find(g => g.id === 'comma-train');
if (train && !only) {
  seedRandom('comma-train');
  for (const level of [1, 2, 3, 4]) {
    forgetDecks();
    const rounds = {};
    let wrongLevel = false;
    for (let n = 0; n < PLAYS; n += 1) {
      const [round] = train.makeRounds({ grade: 'grade34', difficulty: 1, count: 1, setup: { level, lastComma: 'needed' } });
      if (round.level !== level) wrongLevel = true;
      const byKind = {};
      for (const s of round.sentences) (byKind[s.kind] ??= []).push(s.sentence.id);
      for (const [kind, ids] of Object.entries(byKind)) (rounds[kind] ??= []).push(ids);
    }
    for (const [kind, list] of Object.entries(rounds)) {
      const pool = new Set(list.flat()).size;
      let seen = new Set();
      let early = 0;
      let twiceIn = 0;
      let backNext = 0;
      list.forEach((ids, r) => {
        if (new Set(ids).size < ids.length) twiceIn += 1;
        const unseen = pool - seen.size;
        const again = ids.filter(id => seen.has(id));
        const fresh = ids.length - again.length;
        // a round with any already dealt must deal every one not yet dealt
        if (fresh < Math.min(unseen, ids.length)) early += 1;
        if (r > 0 && ids.some(id => list[r - 1].includes(id))) backNext += 1;
        ids.forEach(id => seen.add(id));
        // the cycle is done. A round that ran past its end counts whole as
        // the next cycle's first deal (engine/deck.ts keeps the deal it
        // made); one that ended it exactly leaves the next cycle empty
        if (seen.size === pool) seen = new Set(again.length ? ids : []);
      });
      const ok = !wrongLevel && early === 0 && twiceIn === 0 && backNext === 0;
      if (!ok) failed = true;
      console.log(
        `${ok ? '✅' : '❌'} comma-train, level ${level}, ${kind}: pool ${pool}, ${list[0].length} a round` +
          `${early ? `, ${early} rounds bringing one back before the deck ran out` : ''}${twiceIn ? `, ${twiceIn} rounds with one twice` : ''}` +
          `${backNext ? `, ${backNext} rounds bringing back one of the round before` : ''}${wrongLevel ? ', a round of another level' : ''}`
      );
    }
  }
}

// ---- lessons (CUR-12) ----
const LESSON_PLAYS = 20;
seedRandom('lessons');
for (const grade of only ? [] : GRADES) {
  for (const lesson of lessonsFor(grade)) {
    forgetDecks();
    const story = lesson.makeRounds({ count: 1 })[0]?.type === 'story-read';
    // a story lesson deals 5 stories, each asking 4 questions: 20 (CUR-22a)
    const want = story ? 5 : 20;
    const pool = new Set(Array.from({ length: 10 }, () => lesson.makeRounds({ count: 50 }).map(q => q.id)).flat()).size;
    forgetDecks();
    const plays = [];
    let missedBack = true;
    let sharedIds = false;
    for (let n = 0; n < LESSON_PLAYS; n++) {
      const play = lesson.makeRounds({ count: lesson.roundsPerPlay });
      const ids = play.map(q => q.id);
      // two questions with one id are one to the deck (k-rh-pairs had two "sun"s)
      if (new Set(play).size !== new Set(ids).size) sharedIds = true;
      // the play before missed its first question: it's back, and asked
      // twice if this play goes round the lesson a second time
      if (n > 0) {
        const missed = plays[n - 1][0];
        const times = ids.filter(id => id === missed).length;
        if (times < (pool < want ? 2 : 1)) missedBack = false;
      }
      lesson.lesson.missed(play[0]);
      plays.push(ids);
    }
    const sizes = new Set(plays.map(p => p.length));
    const inARow = plays.filter(p => p.some((id, i) => i > 0 && id === p[i - 1])).length;
    // every question once before any comes twice, within a play
    const early = plays.filter(p => {
      const firstTwice = p.findIndex((id, i) => p.indexOf(id) !== i);
      return firstTwice !== -1 && firstTwice < Math.min(pool, p.length);
    }).length;
    const minutes = estimateMinutes(lesson);
    const ok = lesson.roundsPerPlay === want && sizes.size === 1 && sizes.has(want) && inARow === 0 && early === 0 && missedBack && !sharedIds && minutes === (story ? 13 : 7);
    if (!ok) failed = true;
    console.log(
      `${ok ? '✅' : '❌'} lesson ${lesson.id}: pool ${pool}, ${[...sizes].join('/')} a play (want ${want}), about ${minutes} min` +
        `${inARow ? `, ${inARow} plays with one twice in a row` : ''}${early ? `, ${early} plays repeating before the lesson ran out` : ''}${missedBack ? '' : ', a missed one not back'}${sharedIds ? ', two questions share an id' : ''}`
    );
  }
}

// the memory is saved, so it lasts across a reload, and the reset clears it
const after = saved.has('ms_luna_seen_v1');
console.log(after ? '✅ the deck saves under its own key' : '❌ nothing saved under ms_luna_seen_v1');
forgetDecks();
const cleared = !saved.has('ms_luna_seen_v1');
console.log(cleared ? '✅ the reset forgets it' : '❌ the reset left the deck saved');
if (!after || !cleared) failed = true;

console.log(failed ? '\nSOME FAILED' : '\nALL PASS');
process.exit(failed ? 1 : 0);
