#!/usr/bin/env node
// Boat Race (GAME-10a to GAME-10d): its rules, the fit of every passage, and
// whole races played as children would.
//
//   node .claude/skills/know-how/boat-race-check.mjs --rules        # no browser
//   node .claude/skills/know-how/boat-race-check.mjs [port=5199] [fit] [only=start|boxes|whirls|long|low]
//
// --rules tests race.ts in Node, thousands of times where it rolls:
//   - a saved setup is made safe (players 1 to 5, five different boats, at
//     least one kind of question, a known length and level); picking a boat
//     another player has swaps the two; the last kind of question stays on;
//   - each length lays out its special spaces (7, 9 or 13), at least one of
//     each kind and the rest by their odds, so the mix changes from race to
//     race; never on GO, space 1, the space before the flag or the flag; the
//     river winds in three rows, each space next to the one before;
//   - a move: its spaces, a star 2 more, a rocket 3, a whirlpool back 1 (a
//     shield stops one, and is used up; one that pulls a boat back is gone
//     after, one a shield stops stays, GAME-10e), a zoom never sets off the space it
//     lands on, never past the flag or back past GO, a Double Move counts
//     twice once; a box gives all five prizes at about their odds;
//   - an answer: 1, at every kind, first try or not (GAME-10e); three first
//     tries in a row add 2 and start again; a miss starts again;
//   - Luna's boat moves 1, and races only a child playing alone;
//   - the questions: only the level's passages (Mix both), each passage once
//     before any comes again, only the kinds that are on, one of each kind
//     in every round of the deck, never the same twice in a row; Supporting
//     details has two of its own
//     sentences (never the first; at Level 2 never the last; never one
//     marked notDetail, GAME-10f), the near one and the off-topic one, and
//     every passage keeps two it can pick; Off-topic puts its sentence after
//     the first.
// The browser runs (Vite on the port):
//   fit: every passage at its longest, in each kind of question, at the four
//     iPad sizes: nothing may scroll or run past the stage; answered, the
//     widest "Move my boat" and the longest move line keep the card's map
//     at its width and its row at its height;
//   races: the start screen (1 to 5 players, a boat each, never two the same,
//     the kinds, lengths and levels, kept on the device); a race alone
//     against Luna (Short) to the flag; 2 players (Medium) to the flag; 5
//     players (Long) for two rounds, then End race. On the way: "you're up!"
//     and "I'm ready!" between turns, the move, a miss's line, the hint (it
//     crosses one out; the tag names the kind alone), the second miss (no
//     move, the answer shown), Read it to me, a child's move on the card's
//     map and every boat's glide a space at a time, one Luna on the
//     screen (alone, in her boat), and the done screen (the
//     podium, each player's right answers, the passages to look at again,
//     Race again and Change players or questions).
// GAME-10e: a right answer moves 1 at every kind (no worths), Luna's boat 1;
// a box a child's boat stops on gets each prize in turn (the check sets
// Math.random for that tap) and must show it on the river, under the box, for
// over 1.2 s while the boat waits; a whirlpool that pulls a boat back is gone
// from the river after (a Short race on a river of whirlpools gets through);
// and the done screen's stars count first tries only (3 all, 2 at least
// half, 1 fewer), however quick the race.
// GAME-14: each answer says how it went in the tag's place (a Verdict:
// "Right the first time!" or "You got it!" in green, "Not quite. Try once
// more!" and "Not this time. No move." in red), and the longest keeps the
// row's height at the four iPads; each special space a move meets, and a hot
// streak, pops up its words (a whirlpool's in red), over neither map.
// It fails with a right answer's move taken out of rightAnswer (no move);
// with the old worths (the --rules steps and the tag after the hint); with
// the box's prize never shown; with the stars left to the time lift; with a
// whirlpool left in place; and with notDetail ignored in detailsOf (GAME-10f).

import { build } from 'esbuild';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { measure } from './fit-measure.mjs';
import { setTheme } from './set-theme.mjs';
import { partOf, sideBySide } from './side-by-side.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const args = process.argv.slice(2);
const results = [];
const ok = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? '✅' : '❌'} ${name}${detail !== '' ? `  (${detail})` : ''}`);
};
const finish = () => {
  const bad = results.filter(r => !r).length;
  console.log(bad ? `\n❌ ${bad} of ${results.length} failed.` : `\n✅ All ${results.length} pass.`);
  process.exit(bad ? 1 : 0);
};

// ---------------------------------------------------------------- the rules
if (args.includes('--rules')) {
  const out = mkdtempSync(join(tmpdir(), 'boat-race-'));
  await build({
    stdin: {
      contents: `export * from ${JSON.stringify(join(repo, 'src/apps/reading/games/BoatRace/race.ts'))};
        export { MAIN_IDEA_PASSAGES } from ${JSON.stringify(join(repo, 'src/data/grade34/mainIdea.ts'))};
        export { MAIN_IDEA_LEVEL_2 } from ${JSON.stringify(join(repo, 'src/data/grade34/mainIdeaLevel2.ts'))};`,
      resolveDir: repo,
      loader: 'ts'
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: join(out, 'bundle.mjs'),
    loader: { '.scss': 'empty', '.css': 'empty' },
    alias: { '@': join(repo, 'src') },
    nodePaths: [join(repo, 'node_modules')],
    jsx: 'automatic',
    logLevel: 'error'
  });
  // the deck remembers what it dealt in the browser's storage
  const saved = new Map();
  globalThis.localStorage = { getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v), removeItem: k => saved.delete(k) };
  const R = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
  rmSync(out, { recursive: true, force: true });

  // a seeded roll, so a failure can be run again
  let seed = 12345;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const racer = over => ({ ...R.racersFor({ ...R.DEFAULT_SETUP, players: 2 })[0], ...over });
  const plain = n => Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 'go' : i === n ? 'finish' : 'plain'));
  const riverWith = (n, at) => { const r = plain(n); for (const [i, k] of Object.entries(at)) r[i] = k; return r; };

  console.log('— the start screen’s choices');
  const junk = [undefined, null, 7, 'x', { players: 9, boats: ['fox', 'fox', 'cat'], asks: [], length: 'huge', level: 'level9' }, { players: 0 }, { players: 3.6, asks: ['title', 'nope'] }];
  const safe = junk.map(R.setupOf);
  ok('a saved setup is made safe', safe.every(s => s.players >= 1 && s.players <= 5 && s.boats.length === 5 && new Set(s.boats).size === 5 && s.asks.length > 0 && ['short', 'medium', 'long'].includes(s.length) && ['level1', 'level2', 'mix'].includes(s.level)), safe.map(s => `${s.players}p ${s.asks.length}k`).join(', '));
  ok('a fresh iPad: 1 player, all four kinds, Medium, Level 1', JSON.stringify(R.setupOf(undefined)) === JSON.stringify(R.DEFAULT_SETUP) && R.DEFAULT_SETUP.asks.length === 4 && R.DEFAULT_SETUP.length === 'medium' && R.DEFAULT_SETUP.level === 'level1');
  ok('a saved setup is kept', JSON.stringify(R.setupOf({ players: 4, boats: ['bear', 'duck', 'fox', 'frog', 'bunny'], asks: ['details'], length: 'long', level: 'mix' })) === JSON.stringify({ players: 4, boats: ['bear', 'duck', 'fox', 'frog', 'bunny'], asks: ['details'], length: 'long', level: 'mix' }));
  let s = R.DEFAULT_SETUP;
  s = R.pickBoat(s, 0, s.boats[2]);
  ok('picking a boat another player has swaps the two', s.boats[0] === R.DEFAULT_SETUP.boats[2] && s.boats[2] === R.DEFAULT_SETUP.boats[0] && new Set(s.boats).size === 5, s.boats.join());
  s = R.pickBoat(s, 4, 'penguin');
  ok('a boat nobody has is simply taken', s.boats[4] === 'penguin' && new Set(s.boats).size === 5, s.boats.join());
  let a = R.DEFAULT_SETUP;
  for (const k of ['about', 'title', 'details', 'offTopic']) a = R.toggleAsk(a, k);
  ok('the last kind of question stays on', a.asks.length === 1 && a.asks[0] === 'offTopic', a.asks.join());
  ok('a kind goes back on in its own place', R.toggleAsk(a, 'about').asks.join() === 'about,offTopic');

  console.log('\n— the river');
  for (const { id, spaces } of R.LENGTHS) {
    let counts = true, places = true, ends = true;
    const mixes = new Set();
    const seen = { star: 0, rocket: 0, box: 0, whirl: 0 };
    for (let t = 0; t < 2000; t++) {
      const river = R.layRiver(id, rand);
      const n = river.length - 1;
      if (n !== spaces || river[0] !== 'go' || river[n] !== 'finish') ends = false;
      const mix = ['star', 'rocket', 'box', 'whirl'].map(kind => river.filter(k => k === kind).length);
      if (mix.some(c => c < 1) || mix.reduce((a, b) => a + b, 0) !== R.SPECIALS[id]) counts = false;
      mixes.add(mix.join());
      mix.forEach((c, i) => (seen[['star', 'rocket', 'box', 'whirl'][i]] += c - 1));
      if ([1, n - 1].some(i => river[i] !== 'plain')) places = false;
    }
    // past the first of each, the kinds come at about SPECIAL_ODDS
    const extra = Object.values(seen).reduce((a, b) => a + b, 0);
    const odds = Object.values(R.SPECIAL_ODDS).reduce((a, b) => a + b, 0);
    const near = Object.entries(seen).every(([k, c]) => Math.abs(c / extra - R.SPECIAL_ODDS[k] / odds) < 0.03);
    ok(`${id}: ${spaces} spaces, GO to the flag`, ends);
    ok(`${id}: ${R.SPECIALS[id]} special spaces, at least one of each kind, the mix changing from race to race`, counts && mixes.size > 3 && near, `${mixes.size} mixes in 2000 races`);
    ok(`${id}: never on GO, space 1, the space before the flag or the flag`, places);
    const { cols, at } = R.riverGrid(spaces + 1);
    const rows = new Set(at.map(p => p.row)).size;
    const next = at.slice(1).every((p, i) => Math.abs(p.col - at[i].col) + Math.abs(p.row - at[i].row) === 1);
    const winds = at.filter(p => p.row === 1).every((p, i, row) => i === 0 || p.col < row[i - 1].col);
    ok(`${id}: three rows that wind, each space next to the one before`, rows === 3 && next && winds && at.every(p => p.col < cols), `${cols} across`);
  }

  console.log('\n— a move');
  const m = (over, n, river) => R.moveBoat(racer(over), n, river, rand);
  ok('a plain move: its spaces', m({ at: 2 }, 2, plain(20)).racer.at === 4);
  ok('a star: 2 more', m({ at: 2 }, 2, riverWith(20, { 4: 'star' })).racer.at === 6);
  ok('a rocket: 3 more', m({ at: 2 }, 2, riverWith(20, { 4: 'rocket' })).racer.at === 7);
  ok('a whirlpool: back 1', m({ at: 2 }, 2, riverWith(20, { 4: 'whirl' })).racer.at === 3);
  const shielded = m({ at: 2, shield: true }, 2, riverWith(20, { 4: 'whirl' }));
  ok('a shield stops the whirlpool, and is used up', shielded.racer.at === 4 && !shielded.racer.shield && shielded.legs.some(l => l.kind === 'shielded'));
  // GAME-10e: a whirlpool that pulls a boat back is gone after; one a shield stops stays (Alex, 2026-12-11)
  ok('a whirlpool that pulls a boat back is gone after (the move names its space); a shield leaves it', m({ at: 2 }, 2, riverWith(20, { 4: 'whirl' })).calmed === 4 && shielded.calmed === undefined && m({ at: 2 }, 2, riverWith(20, { 4: 'star' })).calmed === undefined);
  {
    // a boat moving 1 a turn from the space before a whirlpool: caught once, then past it
    let rv = riverWith(20, { 5: 'whirl' });
    let b = racer({ at: 4 });
    const path = [];
    for (let t = 0; t < 3; t++) {
      const mv = R.moveBoat(b, 1, rv, rand);
      if (mv.calmed !== undefined) rv = rv.map((k, i) => (i === mv.calmed ? 'plain' : k));
      b = mv.racer;
      path.push(b.at);
    }
    ok('moving 1 a turn from just before a whirlpool: caught once, then past it, never stuck', path.join() === '4,5,6', path.join());
  }
  ok('a zoom never sets off the space it lands on', m({ at: 2 }, 2, riverWith(20, { 4: 'star', 6: 'rocket' })).racer.at === 6 && m({ at: 2 }, 2, riverWith(20, { 4: 'whirl', 3: 'star' })).racer.at === 3);
  const won = m({ at: 18 }, 5, plain(20));
  ok('never past the flag, and reaching it wins', won.racer.at === 20 && won.won);
  ok('a star near the end stops at the flag', m({ at: 17 }, 1, riverWith(20, { 18: 'star' })).racer.at === 20);
  ok('never back past GO', R.moveBoat(racer({ at: 0 }), 0, riverWith(20, { 0: 'whirl' }), rand).racer.at === 0);
  const dbl = m({ at: 2, double: true }, 2, plain(20));
  ok('a Double Move counts twice, once', dbl.racer.at === 6 && !dbl.racer.double);
  const prizes = {};
  const N = 100000;
  for (let t = 0; t < N; t++) { const p = R.openBox(rand); prizes[p] = (prizes[p] ?? 0) + 1; }
  ok('a box gives all five prizes at about their odds', R.BOX_ODDS.every(([p, odds]) => Math.abs((prizes[p] ?? 0) / N - odds) < 0.01), R.BOX_ODDS.map(([p]) => `${p} ${(((prizes[p] ?? 0) / N) * 100).toFixed(1)}%`).join(', '));
  const box = (prize, over = {}) => {
    const fixed = { push: 0.1, boost: 0.4, mega: 0.55, double: 0.7, shield: 0.95 }[prize];
    return R.moveBoat(racer({ at: 2, ...over }), 2, riverWith(20, { 4: 'box' }), () => fixed);
  };
  ok('a box: push 1, boost 2, mega boost 4', box('push').racer.at === 5 && box('boost').racer.at === 6 && box('mega').racer.at === 8);
  ok('a box: a Double Move or a shield is held', box('double').racer.double && box('double').racer.at === 4 && box('shield').racer.shield && box('shield').racer.at === 4);
  ok('a box’s push never sets off the space it lands on', R.moveBoat(racer({ at: 2 }), 2, riverWith(20, { 4: 'box', 5: 'star' }), () => 0.1).racer.at === 5);

  console.log('\n— an answer');
  // GAME-10e: every kind moves 1, first try or not (a kid's play, 2026-12-11)
  ok('no kind of question has a worth of its own', R.ASKS.every(k => !('worth' in k)), R.ASKS.map(k => `${k.kind} ${k.worth ?? '-'}`).join(', '));
  ok('a right answer moves 1, on the first try or after a miss or the hint', R.RIGHT_SPACES === 1 && R.rightAnswer(racer(), true).spaces === 1 && R.rightAnswer(racer(), false).spaces === 1);
  let r = racer();
  const moves = [];
  for (let t = 0; t < 6; t++) { const x = R.rightAnswer(r, true); moves.push(x.spaces + (x.streak ? '🔥' : '')); r = x.racer; }
  ok('three first tries in a row add 2, and the count starts again', moves.join() === '1,1,3🔥,1,1,3🔥', moves.join());
  r = R.rightAnswer(R.rightAnswer(racer(), true).racer, true).racer;
  ok('a second try starts the streak again', R.rightAnswer(r, false).racer.streak === 0 && R.rightAnswer(R.rightAnswer(r, false).racer, true).streak === false);
  ok('a second miss starts it again, and counts the question', R.missedAnswer(r).streak === 0 && R.missedAnswer(r).asked === r.asked + 1 && R.missedAnswer(r).right === r.right);
  ok('"Move my boat" counts a Double Move twice', R.spacesShown(racer({ double: true }), 1) === 2 && R.spacesShown(racer(), 1) === 1);

  console.log('\n— Luna’s boat');
  ok('Luna’s boat moves 1 on her turn, as a right answer does', R.LUNA_SPACES === 1);
  const solo = R.racersFor({ ...R.DEFAULT_SETUP, players: 1 });
  const five = R.racersFor({ ...R.DEFAULT_SETUP, players: 5 });
  ok('alone, a child races Luna’s boat; with more, no Luna', solo.length === 2 && solo[1].name === 'Luna' && solo[1].player === undefined && five.length === 5 && five.every(x => x.player !== undefined));
  ok('the boats are the players’ picks, in order', five.map(x => x.boat.id).join() === R.DEFAULT_SETUP.boats.join());

  console.log('\n— the questions');
  const L1 = new Set(R.MAIN_IDEA_PASSAGES.map(p => p.id));
  const L2 = new Set(R.MAIN_IDEA_LEVEL_2.map(p => p.id));
  for (const [level, ids] of [['level1', L1], ['level2', L2], ['mix', new Set([...L1, ...L2])]]) {
    const qs = R.dealQuestions({ ...R.DEFAULT_SETUP, level });
    const first = qs.slice(0, ids.size).map(q => q.passage.id);
    ok(`${level}: only its passages, each once before any comes again`, qs.every(q => ids.has(q.passage.id)) && new Set(first).size === ids.size, `${ids.size} passages`);
  }
  let even = true, twice = 0;
  for (let t = 0; t < 40; t++) {
    const deck = R.dealQuestions({ ...R.DEFAULT_SETUP, asks: ['about', 'details', 'offTopic'] }, 60);
    if (deck.some(q => q.kind === 'title')) even = false;
    for (let i = 0; i + 3 <= 60; i += 3) if (new Set(deck.slice(i, i + 3).map(q => q.kind)).size !== 3) even = false;
    for (let i = 1; i < 60; i++) if (deck[i].kind === deck[i - 1].kind) twice += 1;
  }
  ok('only the kinds that are on, one of each in every round of the deck, never one twice in a row', even && twice === 0, `${twice} twice in a row`);
  let details = true, odd = true, choices = true;
  const setUp = new Set();
  for (let t = 0; t < 40; t++) {
    for (const q of R.dealQuestions({ ...R.DEFAULT_SETUP, level: 'mix' }, 60)) {
      const lines = q.passage.lines.map(l => l.text);
      const two = R.MAIN_IDEA_LEVEL_2.includes(q.passage);
      if (q.kind === 'details') {
        const own = q.details.filter(d => d.kind === 'own');
        if (q.details.length !== 4 || own.length !== 2 || q.details.filter(d => d.supports).length !== 2 || !own.every(d => d.supports && lines.includes(d.text))) details = false;
        if (own.some(d => d.text === lines[0] || (two && d.text === lines[lines.length - 1]))) details = false;
        // never a set-up sentence (GAME-10f)
        if (own.some(d => q.passage.lines.find(l => l.text === d.text)?.notDetail)) { details = false; setUp.add(q.passage.id); }
        if (!q.details.some(d => d.kind === 'near' && d.text === q.passage.near.text) || !q.details.some(d => d.kind === 'offTopic' && d.text === q.passage.offTopic.text)) details = false;
      }
      if (q.kind === 'offTopic') {
        const i = q.sentences.findIndex(x => x.odd);
        if (q.sentences.length !== lines.length + 1 || q.sentences.filter(x => x.odd).length !== 1 || i < 1 || q.sentences[i].text !== q.passage.offTopic.text) odd = false;
      }
      if ((q.kind === 'about' || q.kind === 'title') && (q.choices.length !== 4 || q.choices.filter(c => c.kind === 'right').length !== 1)) choices = false;
    }
  }
  ok('Main idea and Best title: four choices, one right', choices);
  ok('Supporting details: two of its own (never the first; at Level 2 never the last; never set-up), the near one and the off-topic one', details, setUp.size ? `set-up picked in ${[...setUp].join(', ')}` : '');
  // every passage keeps at least two it can pick, and the set-up sentences are marked (GAME-10f)
  const pickable = p => p.lines.slice(1, R.MAIN_IDEA_LEVEL_2.includes(p) && p.lines.length > 3 ? -1 : undefined).filter(l => !l.notDetail).length;
  const all = [...R.MAIN_IDEA_PASSAGES, ...R.MAIN_IDEA_LEVEL_2];
  const short = all.filter(p => pickable(p) < 2).map(p => p.id);
  const leaks = all
    .filter(p => p.lines.some(l => l.notDetail))
    .filter(p => Array.from({ length: 60 }, () => R.detailsOf(p, R.MAIN_IDEA_LEVEL_2.includes(p))).some(ds => ds.some(d => d.kind === 'own' && p.lines.find(l => l.text === d.text)?.notDetail)))
    .map(p => p.id);
  ok('a passage with set-up, dealt 60 times: its set-up is never one of the two', leaks.length === 0, leaks.join(', '));
  ok('every passage keeps at least two sentences Supporting details can pick', short.length === 0, short.join(', ') || `${all.length} passages, ${all.reduce((n, p) => n + p.lines.filter(l => l.notDetail).length, 0)} set-up sentences marked`);
  ok('Off-topic: its sentence put in after the first', odd);
  ok('the right answer, for the list at the end', R.dealQuestions({ ...R.DEFAULT_SETUP, level: 'mix' }, 60).every(q => R.answerOf(q).length > 0));
  const places = R.placesOf([racer({ at: 3 }), racer({ at: 9 }), racer({ at: 9 }), racer({ at: 1 })]);
  ok('places: the farthest first, a tie to the earlier turn', places.join() === '1,2,0,3', places.join());
  finish();
}

// ---------------------------------------------------------------- in a browser
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const fitOnly = args.includes('fit');
const PRIZES = ['push', 'boost', 'mega', 'double', 'shield'];
// the races, side by side (OPS-27): the start screen and one alone, a river of
// boxes and one of whirlpools, and five players on a long one
if (!fitOnly && !partOf()) {
  const { ok: fine, tallies } = await sideBySide(['boxes', 'start', 'whirls', 'long', 'low'], { atOnce: 4 });
  const all = k => [...new Set(tallies.flatMap(t => t[k]))], sum = k => tallies.reduce((n, t) => n + t[k], 0);
  console.log('\n=== over the races');
  ok('every part ran', fine && tallies.length === 5);
  ok('all four kinds came up', all('kinds').length === 4, all('kinds').join(', '));
  // the boxes a child's boat stopped on, each prize picked in turn (the river decides how many)
  ok('all five prizes opened and shown (each box’s picked in turn)', PRIZES.every(p => all('prizes').includes(p)), `${sum('boxes')} opened: ${all('prizes').join(', ') || 'none'}`);
  console.log(`   special spaces met: ${all('specials').join(' · ') || 'none'}`);
  console.log(`   pop-ups checked (GAME-14): ${sum('lunaPops')} on Luna's turns, ${sum('streakPops')} hot streaks`);
  finish();
}
const SIZES = [[1180, 820], [1024, 768], [820, 1180], [744, 1133]];
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));

/** "Start the race!", then past how to play (GAME-18a), straight to the race. */
const startRace = async () => {
  await page.click(at('race-go'));
  await page.waitForSelector(`${at('howto-skip')}, ${at('shell-play')}`);
  if (await page.$(at('howto-skip'))) await page.click(at('howto-skip'));
};
async function until(fn, ms = 15000, step = 100) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const v = await fn();
    if (v) return v;
    await wait(step);
  }
  return null;
}

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
// a line with no clip yet falls back to the device's voice: end it at once
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});
page.on('pageerror', e => ok('no error on the page', false, e.message));

/** What Luna is asked to say, and Read it to me's sequences, by wrapping the module the page loaded. */
const hook = () =>
  page.evaluate(async () => {
    const src = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/pronunciation.ts')) ?? '/src/utils/pronunciation.ts';
    const { pronunciation } = await import(src);
    window.__said = window.__said ?? [];
    window.__sequences = window.__sequences ?? [];
    if (pronunciation.__wrapped) return;
    pronunciation.__wrapped = true;
    const say = pronunciation.say.bind(pronunciation);
    pronunciation.say = (req, text, opts) => {
      window.__said.push(text);
      return say(req, text, opts);
    };
    const sequence = pronunciation.speakSequence.bind(pronunciation);
    pronunciation.speakSequence = (parts, opts) => {
      window.__sequences.push(parts.map(p => p.text ?? ''));
      return sequence(parts, opts);
    };
  });
const said = () => page.evaluate(() => window.__said ?? []);
const clearSaid = () => page.evaluate(() => { window.__said = []; window.__sequences = []; });

await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
const L = await page.evaluate(async () => {
  const m = await import('/src/apps/reading/games/BoatRace/lines.ts');
  const r = await import('/src/apps/reading/games/BoatRace/race.ts');
  return { lines: JSON.parse(JSON.stringify(m)), names: Object.fromEntries(r.ASKS.map(a => [a.kind, a.name])) };
});

/** A fresh iPad, at 3rd & 4th, on Boat Race's start screen. */
async function openStart(fresh = true) {
  if (fresh) {
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => localStorage.clear());
    await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
    await page.click(at('open-reading'));
    await page.waitForSelector(at('grade-card'));
    let picked = false;
    for (const c of await page.$$(at('grade-card'))) {
      if (/3\s*&\s*4|3rd/.test(await c.evaluate(e => e.textContent))) { await c.click(); picked = true; break; }
    }
    if (!picked) throw new Error('no 3rd & 4th card on Grade Select');
  } else if (fresh === false) {
    await page.click(at('shell-back'));
  }
  await page.waitForSelector(at('game-tile'));
  await hook();
  let tile = null;
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes('Boat Race')) tile = t;
  if (!tile) throw new Error('no Boat Race tile on the 3rd & 4th shelf');
  await tile.click();
  await page.waitForSelector(at('race-start'));
  await wait(300);
}

/** The start screen's picks: players, a length, a level and only these kinds of question. */
async function choose({ players = 1, length = 'medium', level = 'level1', asks = ['about', 'title', 'details', 'offTopic'] }) {
  // a beat between taps, as a child's: each tap's change is drawn before the next
  await page.evaluate(async ({ players, length, level, asks }) => {
    const beat = () => new Promise(r => setTimeout(r, 60));
    const all = n => [...document.querySelectorAll(`[data-shot="${n}"]`)];
    all('race-player-count')[players - 1].click();
    await beat();
    all('race-length-pick').find(b => b.getAttribute('aria-label').toLowerCase().startsWith(length)).click();
    await beat();
    all('race-level-pick').find(b => b.getAttribute('aria-label').toLowerCase().replace(/\s/g, '').startsWith(level)).click();
    await beat();
    const chip = k => all('race-ask').find(b => b.dataset.ask === k);
    for (const k of asks) if (chip(k).getAttribute('aria-pressed') !== 'true') { chip(k).click(); await beat(); }
    for (const k of ['about', 'title', 'details', 'offTopic']) if (!asks.includes(k) && chip(k).getAttribute('aria-pressed') === 'true') { chip(k).click(); await beat(); }
  }, { players, length, level, asks });
  await wait(200);
}

/** Answers the question on the card right, as a child who knows it would. */
async function answerRight() {
  const kind = await page.$eval(at('race-card'), c => c.dataset.ask);
  if (kind === 'details') {
    for (const b of await page.$$(`${at('race-detail')}[data-detail="own"]`)) { await b.click(); await wait(120); }
    await page.click(at('race-check'));
  } else if (kind === 'offTopic') await page.click(`${at('race-sentence')}[data-odd]`);
  else await page.click(`${at('race-choice')}[data-choice="right"]`);
  return kind;
}

// ---------------------------------------------------------------- fit
/** The longest line a special space says, shown beside the card's map as a boat moves. */
const LONGEST_LEG = [...Object.values(L.lines.SPACE), ...Object.values(L.lines.BOX)].map(l => l.text).sort((a, b) => b.length - a.length)[0];
/** The longest words of how an answer went, in the tag's place beside whose turn (GAME-14). */
const LONGEST_VERDICT = Object.values(L.lines.VERDICT).sort((a, b) => b.length - a.length)[0];
/** In the page: every passage at its longest in the card showing now, measured as fit-check does. */
async function fitEveryPassage() {
  await page.evaluate(`window.__measure = ${measure.toString()}`);
  return page.evaluate(async () => {
    const at = n => `[data-shot="${n}"]`;
    const m1 = await import('/src/data/grade34/mainIdea.ts');
    const m2 = await import('/src/data/grade34/mainIdeaLevel2.ts');
    const all = [...m1.MAIN_IDEA_PASSAGES.map(p => ({ ...p, lv: 1 })), ...m2.MAIN_IDEA_LEVEL_2.map(p => ({ ...p, lv: 2 }))];
    const card = document.querySelector(at('race-card'));
    const kind = card.dataset.ask;
    const inner = b => { let e = b; while (e.children.length === 1) e = e.children[0]; return e; };
    const passage = document.querySelector(at('race-passage'));
    const buttons = [...document.querySelectorAll(kind === 'details' ? at('race-detail') : at('race-choice'))];
    const idea = document.querySelector(`${at('race-main-idea')} p`);
    const keep = { b: buttons.map(b => inner(b).innerHTML), i: idea?.innerHTML };
    // the passage's own text (and its sentence buttons) hidden while a stand-in is measured, so the page's own stay working
    const own = passage ? [...passage.childNodes] : [];
    const standIn = document.createElement('span');
    if (passage) {
      own.forEach(n => { if (n.nodeType === 1) n.style.display = 'none'; else { n.__text = n.textContent; n.textContent = ''; } });
      passage.append(standIn);
    }
    const longest = list => [...list].sort((a, b) => b.length - a.length);
    const bad = [];
    let spare = Infinity;
    for (const p of all) {
      const lines = p.lines.map(l => l.text);
      if (kind === 'about' || kind === 'title') {
        standIn.textContent = lines.join(' ');
        p[kind].forEach((c, i) => { inner(buttons[i]).textContent = c.text; });
      } else if (kind === 'details') {
        idea.textContent = p.mainIdea.text;
        const pool = lines.slice(1, p.lv === 2 && lines.length > 3 ? -1 : undefined);
        [...longest(pool).slice(0, 2), p.near.text, p.offTopic.text].forEach((t, i) => { inner(buttons[i]).textContent = t; });
      } else {
        standIn.textContent = [...lines, p.offTopic.text].join(' ');
      }
      const problems = window.__measure();
      const room = card.parentElement.clientHeight;
      const h = card.getBoundingClientRect().height;
      spare = Math.min(spare, Math.round(room - h));
      if (h > room + 1) problems.push(`the card is ${Math.round(h - room)}px taller than the stage`);
      if (problems.length) bad.push(`${p.id}: ${problems.join(', ')}`);
    }
    if (passage) {
      standIn.remove();
      own.forEach(n => { if (n.nodeType === 1) n.style.display = ''; else n.textContent = n.__text; });
    }
    buttons.forEach((b, i) => { inner(b).innerHTML = keep.b[i]; });
    if (idea) idea.innerHTML = keep.i;
    return { kind, bad, spare };
  });
}

/** In the page: does what's on the screen fit (no scrolling, nothing past the screen or its box)? */
const fitsHere = box =>
  page.evaluate(box => {
    const out = [];
    if (document.scrollingElement.scrollHeight > innerHeight + 1) out.push(`the page scrolls by ${document.scrollingElement.scrollHeight - innerHeight}px`);
    for (const el of document.querySelectorAll('*')) {
      if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1 && !el.closest('[data-shot="race-review"]')) out.push(`something scrolls by ${el.scrollHeight - el.clientHeight}px`);
    }
    const frame = document.querySelector(`[data-shot="${box}"]`)?.getBoundingClientRect();
    if (!frame) return [`no ${box}`];
    for (const el of document.querySelectorAll(`[data-shot="${box}"] button, [data-shot="${box}"] li, [data-shot="${box}"] h2, [data-shot="${box}"] h3`)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      if (b.bottom > Math.min(innerHeight, frame.bottom) + 1 || b.right > innerWidth + 1) { out.push(`"${(el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 24)}" runs past`); break; }
    }
    // a button's words spilling out of it, over the next one (the done
    // screen's three, 2026-12-08)
    for (const el of document.querySelectorAll(`[data-shot="${box}"] button`)) {
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      const words = document.createRange();
      words.selectNodeContents(el);
      const t = words.getBoundingClientRect();
      if (t.left < b.left - 1 || t.right > b.right + 1) out.push(`"${el.textContent.trim().slice(0, 24)}" spills out of its button`);
    }
    return [...new Set(out)];
  }, box);

if (fitOnly) {
  console.log('— the fit, at each iPad size');
  let first = true;
  for (const [w, h] of SIZES) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: true });
    await openStart(first);
    first = false;
    await choose({ players: 5, length: 'long', level: 'level2' });
    const start = await fitsHere('own-start');
    ok(`${w}×${h}: the start screen fits with 5 players`, start.length === 0, start.join('; '));
    await startRace();
    await page.waitForSelector(at('race-ready-go'));
    await wait(500);
    const river = await fitsHere('stage');
    ok(`${w}×${h}: the Long river fits with 5 boats`, river.length === 0, river.join('; '));
    for (const kind of ['about', 'title', 'details', 'offTopic']) {
      await openStart(false);
      await choose({ players: 1, level: 'level2', asks: [kind] });
      await startRace();
      await page.waitForSelector(at('race-card'));
      await wait(500);
      const { bad, spare } = await fitEveryPassage();
      ok(`${w}×${h}: ${L.names[kind]}, every passage at its longest fits`, bad.length === 0, bad.length ? bad.slice(0, 3).join(' · ') : `${spare}px to spare`);
      // answered: "Move my boat" at its widest (8, with a hot streak and a
      // Double Move), then the longest special space's line as the boat
      // moves, in the same place beside the card's map. The row keeps its
      // height, and the map its width, so a boat never slides because the
      // words changed (Alex, 2026-12-08)
      const row = () => page.evaluate(() => ({
        h: Math.round(document.querySelector('[data-shot="race-card"]').firstElementChild.getBoundingClientRect().height),
        river: Math.round(document.querySelector('[data-shot="race-mini"]').getBoundingClientRect().width)
      }));
      const asked = await row();
      await answerRight();
      await page.waitForSelector(at('race-move'));
      await wait(300);
      const { widest, moving, worded } = await page.evaluate(async (longest, longestVerdict) => {
        const s = (await import('/src/apps/reading/games/BoatRace/BoatRace.module.scss')).default;
        const q = n => document.querySelector(`[data-shot="${n}"]`);
        const right = q('race-right');
        const walker = document.createTreeWalker(q('race-move'), NodeFilter.SHOW_TEXT);
        for (let t = walker.nextNode(); t; t = walker.nextNode()) if (/Move my boat/.test(t.textContent)) t.textContent = 'Move my boat 8!';
        for (const text of ['×2', '🔥 +2']) {
          const e = document.createElement('span');
          e.className = s.extra;
          e.textContent = text;
          right.prepend(e);
        }
        const measure = () => {
          const side = q('race-side');
          const out = [...side.querySelectorAll('button, span')].filter(e => {
            const b = e.getBoundingClientRect();
            const r = side.getBoundingClientRect();
            return b.width > 0 && (b.left < r.left - 1 || b.right > r.right + 1);
          });
          const move = q('race-move');
          let spills = false;
          if (move) {
            const words = document.createRange();
            words.selectNodeContents(move);
            spills = words.getBoundingClientRect().right > move.getBoundingClientRect().right + 1 || words.getBoundingClientRect().left < move.getBoundingClientRect().left - 1;
          }
          return {
            h: Math.round(q('race-card').firstElementChild.getBoundingClientRect().height),
            river: Math.round(q('race-mini').getBoundingClientRect().width),
            out: out.length > 0 || spills
          };
        };
        const widest = measure();
        // the longest words of how it went, in the tag's place: one line, inside the aside (GAME-14)
        const v = q('race-verdict');
        let worded = null;
        if (v) {
          const was = v.textContent;
          v.textContent = longestVerdict;
          const aside = q('race-card').firstElementChild.children[1].getBoundingClientRect();
          const b = v.getBoundingClientRect();
          worded = { ...measure(), oneLine: b.height < 2 * parseFloat(getComputedStyle(v).lineHeight), inside: b.left >= aside.left - 1 && b.right <= aside.right + 1 };
          v.textContent = was;
        }
        // the longest special space's line, where "Move my boat" was
        const leg = document.createElement('span');
        leg.className = s.leg;
        leg.textContent = longest;
        const own = [...right.children];
        own.forEach(e => { e.style.display = 'none'; });
        right.append(leg);
        const moving = measure();
        leg.remove();
        own.forEach(e => { e.style.display = ''; });
        return { widest, moving, worded };
      }, LONGEST_LEG, LONGEST_VERDICT);
      const left = Math.round(spare - (widest.h - asked.h));
      ok(`${w}×${h}: ${L.names[kind]} answered, at its widest, still fits`, left >= 0 && !widest.out, `${left}px to spare${widest.out ? ', but something runs out of its place' : ''}`);
      ok(`${w}×${h}: ${L.names[kind]}: the card's map keeps its width, and its row its height, from the question to "Move my boat" to the longest move line`,
        widest.river === asked.river && moving.river === asked.river && widest.h === asked.h && moving.h <= asked.h && !moving.out,
        `river ${asked.river} → ${widest.river} → ${moving.river}px, row ${asked.h} → ${widest.h} → ${moving.h}px`);
      ok(`${w}×${h}: ${L.names[kind]}: how it went, at its longest ("${LONGEST_VERDICT}"), fits the tag's place on one line, the row its height (GAME-14)`,
        !!worded && worded.oneLine && worded.inside && worded.h === asked.h && worded.river === asked.river,
        worded ? `row ${asked.h} → ${worded.h}px, ${worded.oneLine ? 'one line' : 'wraps'}, ${worded.inside ? 'inside' : 'runs out'}` : 'no verdict shown');
    }
    // the done screen: End race at once, with 5 boats on the podium and the rest
    await openStart(false);
    await choose({ players: 5, length: 'short' });
    await startRace();
    await page.waitForSelector(at('race-end'));
    await page.click(at('race-end'));
    await page.waitForSelector(at('race-podium'), { timeout: 20000 });
    await wait(1200);
    const done = await fitsHere('shell-reward');
    ok(`${w}×${h}: the done screen fits with 5 boats`, done.length === 0, done.join('; '));
    await page.click(at('play-again'));
    await page.waitForSelector(at('race-ready-go'));
  }
  await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
}

// ---------------------------------------------------------------- races
/** Where things stand on the screen now. */
const stateNow = () =>
  page.evaluate(() => {
    const q = n => document.querySelector(`[data-shot="${n}"]`);
    if (q('shell-reward')) return 'done';
    if (q('race-winner')) return 'over';
    if (q('race-move')) return 'right';
    if (q('race-next')) return 'shown';
    if (q('race-luna')) return 'luna';
    if (q('race-ready-go')) return 'ready';
    if (q('race-moving')) return 'moving';
    if (q('race-card')) return 'ask';
    return 'other';
  });
/** Each boat's chip under the river: its space, and what it holds. */
const chips = () =>
  page.$$eval(at('race-chip'), cs =>
    cs.map(c => {
      const [, name, space] = c.textContent.match(/(Player \d|Luna): (\d+)/);
      return {
        name,
        at: Number(space),
        current: /\bcurrent\b/.test(c.dataset.state ?? ''),
        double: !!c.querySelector('[data-shot="race-double"]'),
        shield: !!c.querySelector('[data-shot="race-shield"]'),
        flames: [...(c.querySelector('[data-shot="race-flames"]')?.textContent ?? '')].length
      };
    })
  );
const states = () =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-shot="race-choice"], [data-shot="race-detail"], [data-shot="race-sentence"]')].map(b => ({
      what: b.dataset.choice ?? b.dataset.detail ?? (b.dataset.odd ? 'odd' : 'own'),
      state: b.dataset.state ?? ''
    }))
  );
const lastSaid = async () => (await said()).at(-1) ?? '';

/** A wrong answer, as a child might give it: a too-small choice, the near detail with one of its own, or a sentence that belongs. */
async function answerWrong(kind) {
  if (kind === 'details') {
    const pick = async what => { for (const b of await page.$$(`${at('race-detail')}[data-detail="${what}"]`)) if ((await b.evaluate(e => e.dataset.state ?? '')) !== 'faded') { await b.click(); await wait(120); return; } };
    await pick('near');
    await pick('own');
    await page.click(at('race-check'));
    return 'near';
  }
  const sel = kind === 'offTopic' ? `${at('race-sentence')}:not([data-odd]):not(:disabled)` : `${at('race-choice')}:not([data-choice="right"])`;
  for (const b of await page.$$(sel)) {
    const st = await b.evaluate(e => e.dataset.state ?? '');
    if (st === 'faded' || st === 'crossed') continue;
    const what = await b.evaluate(e => e.dataset.choice ?? 'own');
    await b.click();
    return what;
  }
  throw new Error('no wrong answer left to tap');
}
/** A miss's wobble, until the answers take a tap again. */
const settle = async () => {
  await until(async () => !(await states()).some(c => c.state === 'wrong'), 4000, 50);
  await wait(250);
};

/** What a move should end on, from its start, its spaces and the river (a box's prize is a roll, unless the check picked it). */
function landsOn(river, from, n, shield, prize) {
  const end = river.length - 1;
  const land = Math.min(end, from + n);
  const kind = river[land];
  if (kind === 'star') return [Math.min(end, land + 2)];
  if (kind === 'rocket') return [Math.min(end, land + 3)];
  if (kind === 'whirl') return shield ? [land] : [Math.max(0, land - 1)];
  if (kind === 'box' && prize) return [Math.min(end, land + (BOX_SPACES[prize] ?? 0))];
  if (kind === 'box') return [land, land + 1, land + 2, land + 4].map(x => Math.min(end, x));
  return [land];
}

/**
 * The mystery box's five prizes (GAME-10e), in the order the check picks them,
 * each with the roll that gives it and the spaces it sails.
 */
const PRIZE_ROLL = { push: 0.1, boost: 0.4, mega: 0.55, double: 0.7, shield: 0.95 };
const BOX_SPACES = { push: 1, boost: 2, mega: 4, double: 0, shield: 0 };
/** The next tap's box rolls this prize: Math.random gives its roll until the click is handled. */
const rollNextBox = prize =>
  page.evaluate(roll => {
    const real = Math.random;
    Math.random = () => roll;
    document.addEventListener('click', () => setTimeout(() => { Math.random = real; }, 0), { once: true, capture: true });
  }, PRIZE_ROLL[prize]);

/**
 * While a boat moves: the chips, read until the move is over (the last read
 * is where everyone ended), every space its boat showed on, and the spaces
 * it showed on on the question card's map.
 */
async function watchMove(moving, name) {
  let last = await chips();
  const legs = new Set();
  const path = [];
  const onCard = [];
  // a mystery box's prize on the river: which, for how long, and where the boat was meanwhile
  const prize = { shown: null, from: 0, to: 0, boatAt: new Set() };
  // each pop-up of what the move won or lost (GAME-14): its words, its tone, and whether it covers a map
  const pops = new Map();
  const end = Date.now() + 30000;
  while (Date.now() < end) {
    // the chips first: the river shows them as the next turn or the winner comes
    if (await page.$(at('race-chip'))) last = await chips();
    // the boat, and whether it's on the card's map, in one read
    const seen = await page.evaluate(name => {
      const mini = document.querySelector('[data-shot="race-mini"]');
      const boat = document.querySelector(`[data-shot="race-boat"][data-name="${name}"]`);
      return { at: boat ? Number(boat.dataset.at) : null, onCard: !!(mini && boat && mini.contains(boat)) };
    }, name);
    if (seen.at !== null && path.at(-1) !== seen.at) path.push(seen.at);
    if (seen.onCard && onCard.at(-1) !== seen.at) onCard.push(seen.at);
    const leg = await page.$eval(at('race-leg'), e => e.textContent).catch(() => null);
    if (leg) legs.add(leg);
    const pop = await page.evaluate(() => {
      const p = document.querySelector('[data-shot="race-popped"]');
      if (!p || p.dataset.state === 'gone') return null;
      const r = p.getBoundingClientRect();
      // neither map, nor whose turn it is, how it went, Luna's line, a box's prize, the chips or End race
      const covers = ['race-mini', 'race-river', 'race-whose', 'race-verdict', 'race-luna', 'race-winner', 'race-prize', 'race-chip', 'race-end'].flatMap(n => {
        return [...document.querySelectorAll(`[data-shot="${n}"]`)].filter(e => {
          const m = e.getBoundingClientRect();
          return m.width > 0 && r.left < m.right && r.right > m.left && r.top < m.bottom && r.bottom > m.top;
        }).map(() => n);
      }).join(',') || false;
      // on the river, the pop-up takes the small line's place (at 1024×768 the two would overlap)
      const lineToo = !!document.querySelector('[data-view="river"] [data-shot="race-leg"]');
      return { said: p.textContent.trim(), tone: p.parentElement.dataset.tone, covers, lineToo };
    });
    if (pop) pops.set(pop.said, { ...pop, covers: pop.covers || pops.get(pop.said)?.covers, lineToo: pop.lineToo || pops.get(pop.said)?.lineToo });
    const shownPrize = await page.$eval(at('race-prize'), e => e.dataset.prize).catch(() => null);
    if (shownPrize) {
      if (!prize.shown) prize.from = Date.now();
      prize.shown = shownPrize;
      prize.to = Date.now();
      if (seen.at !== null) prize.boatAt.add(seen.at);
    }
    if (!moving.includes(await stateNow())) break;
    await wait(60);
  }
  // the screen can turn to the river between the reads above: read the chips there
  if (await page.$(at('race-chip'))) last = await chips();
  return { after: last, legs: [...legs], path, onCard, prize, pops: [...pops.values()] };
}
/** A boat shown on one space after another, never jumping one. */
const stepwise = path => path.every((x, i) => i === 0 || Math.abs(x - path[i - 1]) === 1);

const tally = { specials: new Set(), policies: new Set(), kinds: new Set(), prizes: new Set(), boxes: 0 };

async function race(setup, howItEnds, { held = null } = {}) {
  // a river laid with Math.random held: 0.6 makes every special space past the
  // first of each kind a box, 0.9 a whirlpool (a Short river's 5 to 8 in a row)
  const boxes = held === 0.6;
  const whirls = held === 0.9;
  console.log(`\n— ${setup.players === 1 ? 'alone against Luna' : `${setup.players} players`}, ${setup.length}, ${setup.level}${boxes ? ', a river of boxes' : whirls ? ', a river of whirlpools' : ''}`);
  await openStart(false);
  await choose(setup);
  await clearSaid();
  // a river of boxes (GAME-10e): Math.random held at 0.6 while the race is
  // laid makes every special space past the first of each kind a box (6 of a
  // Medium river's 9), so the boxes stopped on show all five prizes; held at
  // 0.9, whirlpools, which trapped a boat moving 1 before they went once hit
  if (held) await page.evaluate(roll => { const real = Math.random; Math.random = () => roll; setTimeout(() => { Math.random = real; }, 800); }, held);
  await startRace();
  const solo = setup.players === 1;
  const names = solo ? ['Player 1', 'Luna'] : Array.from({ length: setup.players }, (_, i) => `Player ${i + 1}`);
  const model = names.map(name => ({ name, at: 0, streak: 0, double: false, shield: false, asked: 0, right: 0, firstTry: 0 }));
  const missed = [];
  let river = null;
  let k = 0;
  let q = 0;
  let turns = 0;
  let readChecked = false;
  let boxesHere = 0;
  let boxesSeen = 0;
  let calmsHere = 0;
  const fails = { order: 0, marked: 0, worth: 0, line: 0, move: 0, hint: 0, miss: 0, shown: 0, luna: 0, card: 0, glide: 0, owls: 0, prize: 0, calm: 0, verdict: 0, popped: 0 };
  const note = [];
  // the river's spaces, from the river or the card's map
  const readRiver = async () => {
    if (river) return;
    const space = (await page.$(at('race-river'))) ? 'race-space' : (await page.$(at('race-mini'))) ? 'race-mini-space' : null;
    if (space) river = await page.$$eval(at(space), ls => ls.map(l => l.dataset.kind));
  };
  // one Luna on the screen: alone, she rides in her boat and leaves her perch (DES-12)
  const lunas = () =>
    page.evaluate(() => {
      const seen = [...document.querySelectorAll('[data-mood]')].filter(e => e.getBoundingClientRect().width > 0 && !e.closest('[data-shot="moon-visit"]'));
      return { count: seen.length, inBoat: seen.filter(e => e.closest('[data-shot="race-boat"][data-name="Luna"]')).length };
    });
  const oneLuna = async where => {
    const { count, inBoat } = await lunas();
    if (count !== 1 || (solo && inBoat !== 1)) fail('owls', `${where}: ${count} Lunas, ${inBoat} in her boat`);
  };
  const sync = async () => {
    if (!(await page.$(at('race-chip')))) return;
    for (const c of await chips()) {
      const m = model.find(x => x.name === c.name);
      if (m.at !== c.at) { fails.move += 1; note.push(`${c.name} at ${c.at}, expected ${m.at}`); m.at = c.at; }
      m.double = c.double;
      m.shield = c.shield;
    }
  };
  const fail = (what, detail) => { fails[what] += 1; if (note.length < 6) note.push(detail); };
  // how the answer went, in words in the tag's place (GAME-14)
  const verdict = () => page.$eval(at('race-verdict'), e => ({ text: e.textContent.trim(), tone: e.dataset.tone })).catch(() => null);
  const verdictIs = async (text, tone, where) => {
    const v = await verdict();
    if (v?.text !== text || v?.tone !== tone) fail('verdict', `${where}: ${JSON.stringify(v)}, wanted "${text}" (${tone})`);
  };
  // each special space a move met popped up its words, a whirlpool's in red, over neither map (GAME-14)
  const legPops = { ...Object.fromEntries(Object.entries(L.lines.SPACE).map(([k, l]) => [l.text, { said: L.lines.POPPED[k], tone: k === 'whirl' ? 'lost' : 'won' }])),
    ...Object.fromEntries(Object.entries(L.lines.BOX).map(([k, l]) => [l.text, { said: L.lines.POPPED_BOX[k], tone: 'won' }])) };
  const popsCheck = (legs, pops, where) => {
    for (const leg of legs) {
      const want = legPops[leg];
      const got = pops.find(p => p.said === want?.said);
      if (!want || !got || got.tone !== want.tone || got.covers) fail('popped', `${where}: "${leg}" popped ${got ? JSON.stringify(got) : 'nothing'}, wanted "${want?.said}" (${want?.tone})`);
    }
  };
  // a move that stopped on a whirlpool: one that pulled the boat back is gone
  // after, a plain stop on the screen and in the model; one a shield stopped
  // stays (GAME-10e)
  const calmCheck = async (land, shield, name) => {
    if (river?.[land] !== 'whirl') return;
    if (!shield) { river[land] = 'plain'; calmsHere += 1; }
    const space = (await page.$(at('race-river'))) ? 'race-space' : (await page.$(at('race-mini'))) ? 'race-mini-space' : null;
    if (!space) return;
    const shown = await page.$$eval(at(space), ls => ls.map(l => l.dataset.kind)).catch(() => []);
    if (shown.length && shown[land] !== river[land]) fail('calm', `${name}’s whirlpool at ${land}${shield ? ' (a shield stopped it)' : ''}: the screen shows ${shown[land]}, not ${river[land]}`);
  };

  await until(async () => ['ask', 'ready'].includes(await stateNow()));
  while (turns < 200) {
    const st = await until(async () => { const s = await stateNow(); return ['ask', 'ready', 'luna', 'over', 'done'].includes(s) ? s : null; }, 20000);
    if (!st) { ok('the next turn comes', false, `stuck after turn ${turns}`); break; }
    if (st === 'over' || st === 'done') break;
    await readRiver();
    if (boxes && river && !boxesSeen) {
      boxesSeen = river.filter(x => x === 'box').length;
      ok('a river of boxes: the held roll laid a box on every special space past the first of each kind', boxesSeen === 6, `${boxesSeen} boxes`);
    }
    const who = model[k];

    if (st === 'ready') {
      const text = await page.$eval(at('race-ready'), e => e.textContent.trim());
      if (text !== L.lines.YOU_RE_UP[k].text) fail('order', `ready: "${text}" for ${who.name}`);
      await sync();
      if (howItEnds === 'end' && turns >= names.length * 2) {
        await page.click(at('race-end'));
        break;
      }
      await page.click(at('race-ready-go'));
      await page.waitForSelector(at('race-card'));
      continue;
    }

    if (st === 'luna') {
      if (who.name !== 'Luna') fail('order', `Luna’s turn in ${who.name}’s place`);
      await sync();
      await oneLuna('Luna’s turn');
      const before = { ...model[k] };
      await until(async () => /moves \d/.test(await page.$eval(at('race-luna'), e => e.textContent).catch(() => '')), 6000, 50);
      const n = Number((await page.$eval(at('race-luna'), e => e.textContent)).match(/moves (\d)/)?.[1]);
      const { after, legs, path, prize, pops } = await watchMove(['luna'], 'Luna');
      popsCheck(legs, pops, 'Luna’s move');
      if (!stepwise(path)) fail('glide', `Luna’s boat showed on ${path.join(', ')}`);
      // her turn is short (1 space): on a slow machine the card can be back
      // before the chips are read, so where her boat was last seen stands in
      if (!after.some(c => c.name === 'Luna') && path.length) after.push({ ...model[k], at: path.at(-1) });
      const mine = after.find(c => c.name === 'Luna');
      if (!mine) { fail('luna', `Luna’s turn went by unread, from ${before.at}`); turns += 1; k = (k + 1) % names.length; continue; }
      const could = landsOn(river, before.at, before.double ? n * 2 : n, before.shield);
      const lunaLand = Math.min(river.length - 1, before.at + (before.double ? n * 2 : n));
      // what she stopped on pops up on the river, in the small line's place,
      // its kind's words, a whirlpool's in red (GAME-14)
      const landKind = river[lunaLand] === 'whirl' && before.shield ? 'shielded' : river[lunaLand];
      if (['star', 'rocket', 'whirl', 'shielded', 'box'].includes(landKind)) {
        const first = pops[0];
        const kindOf = said => Object.entries(L.lines.POPPED).find(([, t]) => t === said)?.[0] ?? (Object.values(L.lines.POPPED_BOX).includes(said) ? 'box' : null);
        if (!first || kindOf(first.said) !== landKind || first.tone !== (landKind === 'whirl' ? 'lost' : 'won') || pops.some(p => p.covers || p.lineToo))
          fail('popped', `Luna’s ${landKind} at ${lunaLand} popped ${JSON.stringify(pops)}`);
        else tally.lunaPops = (tally.lunaPops ?? 0) + 1;
        pops.forEach(p => tally.specials.add(kindOf(p.said)));
      }
      if (river[lunaLand] === 'box') boxesHere += 1;
      await calmCheck(lunaLand, before.shield, 'Luna');
      if (river[lunaLand] === 'box' && (!prize.shown || [...prize.boatAt].some(x => x !== lunaLand))) fail('prize', `Luna’s box at ${lunaLand}: prize ${prize.shown}, her boat at ${[...prize.boatAt].join(', ')} meanwhile`);
      if (n !== 1 || !could.includes(mine.at)) fail('luna', `Luna from ${before.at} moved ${n}${before.double ? '×2' : ''}: at ${mine.at}, expected ${could.join(' or ')}`);
      legs.forEach(l => tally.specials.add(l.split('!')[0]));
      for (const c of after) Object.assign(model.find(x => x.name === c.name), { at: c.at, double: c.double, shield: c.shield });
      turns += 1;
      k = (k + 1) % names.length;
      if (mine.at >= river.length - 1) break;
      continue;
    }

    // a child's question
    const kind = await page.$eval(at('race-card'), c => c.dataset.ask);
    tally.kinds.add(kind);
    const whose = await page.$eval(at('race-whose'), e => e.textContent.trim());
    if (!whose.includes(`${who.name}’s turn`)) fail('order', `the card says "${whose}" on ${who.name}’s turn`);
    if ((await states()).some(c => c.state)) fail('marked', `${kind}: an answer marked before it's answered`);
    await oneLuna(`${who.name}’s question`);
    if (!readChecked) {
      readChecked = true;
      await page.click(at('read-to-me'));
      await wait(300);
      const seq = (await page.evaluate(() => window.__sequences ?? [])).at(-1) ?? [];
      const card = await page.$eval(at('race-card'), c => c.textContent);
      ok(`Read it to me says the question, then what’s on the card (${L.names[kind]})`, seq[0] === L.lines.QUESTION[kind].text && seq.length >= 5 && seq.slice(1).every(t => card.includes(t) || t === L.lines.MAIN_IDEA_SAID.text || t === L.lines.WHICH_TWO.text), `${seq.length} parts`);
    }
    const policy = q % 7 === 3 ? 'twice' : q % 5 === 1 ? 'hint' : q % 4 === 2 ? 'once' : 'right';
    tally.policies.add(policy);
    q += 1;

    if (policy === 'hint') {
      await page.click(at('race-hint'));
      await wait(400);
      const tag = await page.$eval(at('race-tag'), e => e.textContent);
      const out = (await states()).filter(c => c.state === 'faded').map(c => c.what);
      const crossed = kind === 'offTopic' ? out.length === 0 : kind === 'details' ? out.join() === 'offTopic' : out.join() === 'notSaid';
      if (tag.trim() !== L.names[kind] || !crossed || (await lastSaid()) !== L.lines.HINT[kind].text) fail('hint', `${kind}: "${tag}", crossed out ${out.join() || 'none'}, said "${await lastSaid()}"`);
    }
    if (policy === 'once' || policy === 'twice') {
      for (let m = 0; m < (policy === 'twice' ? 2 : 1); m++) {
        const what = await answerWrong(kind);
        await wait(250);
        const line = await lastSaid();
        if (m === 0) {
          const want = kind === 'details' ? L.lines.MISS_DETAILS.near.text : kind === 'offTopic' ? L.lines.MISS_ODD.text : L.lines.MISS[kind][what]?.text;
          if (line !== want) fail('miss', `${kind} (${what}): said "${line}"`);
          await settle();
          await verdictIs(L.lines.VERDICT.miss, 'missed', `${kind}, a first miss`);
          const now = await states();
          if (now.some(c => c.state === 'right' || c.state === 'revealed')) fail('marked', `${kind}: the answer marked after one miss`);
        }
      }
    }
    if (policy === 'twice') {
      await until(async () => (await stateNow()) === 'shown', 5000, 50);
      // after the wobble: a pair of details wobbles as one, its own sentence too
      await settle();
      const now = await states();
      const shownRight = kind === 'details' ? now.filter(c => c.what === 'own').every(c => c.state === 'revealed') : kind === 'offTopic' ? now.find(c => c.what === 'odd')?.state === 'revealed' : now.find(c => c.what === 'right')?.state === 'revealed';
      if (!shownRight || (await lastSaid()) !== L.lines.SHOWN[kind].text) fail('shown', `${kind}: answer shown ${shownRight}, said "${await lastSaid()}"`);
      await verdictIs(L.lines.VERDICT.shown, 'missed', `${kind}, a second miss`);
      who.asked += 1;
      who.streak = 0;
      missed.push({ kind, who: who.name });
      await settle();
      await page.click(at('race-next'));
    } else {
      await answerRight();
      await page.waitForSelector(at('race-move'));
      const clean = policy === 'right';
      who.asked += 1;
      who.right += 1;
      let streak = false;
      if (clean) { who.firstTry += 1; who.streak += 1; if (who.streak === 3) { streak = true; who.streak = 0; } } else who.streak = 0;
      const n = (1 + (streak ? 2 : 0)) * (who.double ? 2 : 1);
      const label = await page.$eval(at('race-move'), e => e.textContent.trim());
      const shownStreak = !!(await page.$(at('race-streak')));
      if (label !== `Move my boat ${n}!` || shownStreak !== streak) fail('worth', `${kind} ${policy}${streak ? ' (3rd in a row)' : ''}${who.double ? ' ×2' : ''}: "${label}", streak shown ${shownStreak}`);
      const want = streak ? L.lines.HOT_STREAK.text : clean ? L.lines.RIGHT[n]?.text : L.lines.GOT_IT[n]?.text;
      await wait(150);
      if (!(await said()).includes(want)) fail('line', `${kind}: Luna didn’t say "${want}"`);
      await verdictIs(clean ? L.lines.VERDICT.right : L.lines.VERDICT.gotIt, 'right', `${kind} ${policy}`);
      if (streak) {
        const p = await page.evaluate(() => {
          const e = document.querySelector('[data-shot="race-popped"]');
          return e && { said: e.textContent.trim(), tone: e.parentElement.dataset.tone };
        });
        if (p?.said !== L.lines.POPPED.streak || p?.tone !== 'won') fail('popped', `a hot streak popped ${JSON.stringify(p)}`);
        else tally.streakPops = (tally.streakPops ?? 0) + 1;
      }
      const before = { ...who };
      // a move that stops on a box: the check picks its prize, the five in turn
      const land = Math.min(river.length - 1, before.at + n);
      const picked = river[land] === 'box' ? PRIZES[tally.boxes++ % PRIZES.length] : null;
      if (picked) { await rollNextBox(picked); boxesHere += 1; }
      await page.click(at('race-move'));
      // the move plays on the card, its boat a space at a time on the map
      const { after, legs, path, onCard, prize, pops } = await watchMove(['right', 'moving'], who.name);
      popsCheck(legs, pops, `${who.name}’s move`);
      if (picked) {
        // it opened there and showed its prize long enough to read, the boat waiting on the box
        const ms = prize.to - prize.from;
        if (prize.shown !== picked || ms < 1200 || [...prize.boatAt].some(x => x !== land)) fail('prize', `${who.name}’s box at ${land}: wanted ${picked}, showed ${prize.shown} for ${ms} ms, the boat at ${[...prize.boatAt].join(', ')} meanwhile`);
        else tally.prizes.add(picked);
      }
      if (!stepwise(path) || path[0] !== before.at) fail('glide', `${who.name}’s boat showed on ${path.join(', ')}, from ${before.at}`);
      legs.forEach(l => tally.specials.add(l.split('!')[0]));
      const mine = after.find(c => c.name === who.name);
      // the whole move on the card: it left its space there and landed there
      if (onCard.length < 2 || onCard.at(-1) !== mine?.at) fail('card', `${who.name}’s boat on the card showed on ${onCard.join(', ') || 'nothing'}, landing on ${mine?.at}`);
      const could = landsOn(river, before.at, n, before.shield, picked);
      await calmCheck(land, before.shield, who.name);
      if (!mine) { fail('move', `no chip for ${who.name} after the move`); break; }
      if (picked === 'double' && !mine.double) fail('prize', `${who.name}’s box gave a Double Move, but the chip has none`);
      if (picked === 'shield' && !mine.shield && river[mine.at] !== 'whirl') fail('prize', `${who.name}’s box gave a shield, but the chip has none`);
      if (!could.includes(mine.at)) fail('move', `${who.name} from ${before.at} moved ${n}: at ${mine.at}, expected ${could.join(' or ')}`);
      for (const c of after) Object.assign(model.find(x => x.name === c.name), { at: c.at, double: c.double, shield: c.shield });
      if (mine.at >= river.length - 1) { turns += 1; break; }
    }
    // after a second miss, nobody moved
    if (policy === 'twice') {
      await until(async () => ['ready', 'luna'].includes(await stateNow()), 8000);
      await sync();
    }
    turns += 1;
    k = (k + 1) % names.length;
  }

  ok('turns go round in order: “you’re up!” and “I’m ready!” between them, or Luna’s boat', fails.order === 0, note.filter(n => /ready|turn|card/.test(n)).join('; '));
  ok('no answer is marked before it’s answered, or after one miss', fails.marked === 0);
  ok('a right answer moves 1 at every kind, first try or not, and 2 more on a hot streak', fails.worth === 0 && fails.line === 0, note.filter(n => /Move|say/.test(n)).join('; '));
  ok(`a whirlpool that pulls a boat back is gone from the river after; one a shield stops stays${whirls ? ' (at least one gone)' : ''}`, fails.calm === 0 && (!whirls || calmsHere >= 1), note.filter(n => /whirlpool/.test(n)).join('; ') || `${calmsHere} gone this race`);
  ok('a mystery box opens on the river and shows its prize there, long enough to read, before the boat moves on', fails.prize === 0, note.filter(n => /box/.test(n)).join('; ') || `${boxesHere} box${boxesHere === 1 ? '' : 'es'} this race`);
  ok('every boat ends its move where the river says (stars, rockets, whirlpools, boxes, shields)', fails.move === 0 && fails.luna === 0, note.filter(n => /moved|expected/.test(n)).join('; '));
  ok('a child’s boat moves on the question card, right after “Move my boat”, and every boat glides a space at a time', fails.card === 0 && fails.glide === 0, note.filter(n => /showed/.test(n)).join('; '));
  ok(solo ? 'one Luna on the screen, riding in her boat' : 'one Luna on the screen', fails.owls === 0, note.filter(n => /Lunas/.test(n)).join('; '));
  if (tally.policies.has('hint')) ok('the hint crosses one out and gives its tip; the tag names the kind, with no worth', fails.hint === 0, note.filter(n => /crossed/.test(n)).join('; '));
  ok('a miss says what’s wrong with that answer', fails.miss === 0, note.filter(n => /said/.test(n)).join('; '));
  ok('each answer says how it went in the tag’s place: “Right the first time!” or “You got it!” in green, “Not quite. Try once more!” and “Not this time. No move.” in red (GAME-14)', fails.verdict === 0, note.filter(n => /wanted "/.test(n) && /right|missed/.test(n)).join('; '));
  ok('each star, rocket, whirlpool, shield and box a move meets pops up its words (a whirlpool’s in red), over neither map nor anything still in play; a hot streak pops up too (GAME-14)', fails.popped === 0, note.filter(n => /popped/.test(n)).join('; ') || `${tally.specials.size} kinds of space met so far`);
  if (missed.length) ok('a second miss moves nothing, and shows the answer', fails.shown === 0);
  if (solo) ok('Luna’s boat races a child playing alone, 1 space a turn', model[1].at > 0 && fails.luna === 0);

  // the end
  await until(async () => (await stateNow()) === 'over' || (await stateNow()) === 'done', 20000);
  const places = [...model.keys()].sort((a, b) => model[b].at - model[a].at || a - b);
  const winner = model[places[0]];
  if (howItEnds === 'end') {
    ok('End race ends it early, and the boat in front wins', (await said()).includes(winner.name === 'Luna' ? L.lines.LUNA_WINS.text : L.lines.RACE_OVER.text), `${winner.name} at ${winner.at}`);
  } else {
    ok('the first boat to the flag wins', winner.at === river.length - 1 && (await said()).includes(winner.name === 'Luna' ? L.lines.LUNA_WINS.text : L.lines.WINS[places[0]].text), `${winner.name}`);
  }
  await page.waitForSelector(at('race-podium'), { timeout: 30000 });
  await wait(800);
  const done = await page.evaluate(() => ({
    title: document.querySelector('[data-shot="race-podium"] h2')?.textContent.trim(),
    places: [...document.querySelectorAll('[data-shot="race-place"]')].map(p => p.textContent),
    missed: [...document.querySelectorAll('[data-shot="race-missed"]')].map(m => m.textContent),
    again: document.querySelector('[data-shot="play-again"]')?.textContent.trim(),
    change: document.querySelector('[data-shot="change-setup"]')?.textContent.trim(),
    stars: document.querySelector('[data-shot="shell-reward"] [aria-label$="of 3 stars"]')?.getAttribute('aria-label')
  }));
  // the stars count the children's first tries only, and a quick race lifts none (GAME-10e)
  const kids = model.filter(m => m.name !== 'Luna');
  const firstTries = kids.reduce((n, m) => n + m.firstTry, 0);
  const askedAll = Math.max(1, kids.reduce((n, m) => n + m.asked, 0));
  const starsWanted = firstTries >= askedAll ? 3 : firstTries * 2 >= askedAll ? 2 : 1;
  ok(`the stars count first tries only: ${firstTries} of ${askedAll} is ${starsWanted}, however quick the race`, done.stars === `${starsWanted} of 3 stars`, done.stars);
  ok('the done screen names the winner over the podium', done.title === (winner.name === 'Luna' ? 'Luna wins this time!' : `${winner.name} wins!`), done.title);
  const scores = model.every(m => done.places.some(p => p.includes(m.name) && p.includes(m.name === 'Luna' ? `${Math.min(m.at, river.length - 1)} spaces` : `${m.right} of ${m.asked} right`)));
  ok('every boat has its place, each child with their questions right', done.places.length === model.length && scores, done.places.map(p => p.replace(/\s+/g, ' ').trim()).join(' | '));
  ok('Passages to look at again lists each question missed twice', done.missed.length === missed.length && missed.every((m, i) => done.missed[i].includes(L.names[m.kind]) && done.missed[i].includes(m.who)), `${done.missed.length} of ${missed.length}`);
  ok('Race again and Change players or questions', done.again === 'Race again' && done.change === 'Change players or questions');
  return { solo };
}

if (partOf('start')) {
  console.log('\n— the start screen');
  await openStart(true);
  const counts = await page.$$eval(at('race-player-count'), bs => bs.map(b => b.textContent.trim()));
  ok('1 to 5 players; a fresh iPad starts with 1', counts.join() === '1,2,3,4,5' && (await page.$$eval(at('race-player-count'), bs => bs.findIndex(b => b.getAttribute('aria-pressed') === 'true'))) === 0);
  const soloNote = await page.$eval(at('race-solo'), e => e.textContent).catch(() => '');
  ok('alone, the note says they’ll race Luna', soloNote.includes(L.lines.SOLO_NOTE.text));
  await choose({ players: 3 });
  const boats = () => page.$$eval(at('race-player'), rows => rows.map(r => [...r.querySelectorAll('[data-shot="race-boat-pick"]')].map(b => ({ id: b.dataset.boat, on: b.getAttribute('aria-pressed') === 'true' }))));
  let rows = await boats();
  const mine = rows.map(r => r.find(b => b.on)?.id);
  ok('a boat each from 6, never two the same', rows.length === 3 && rows.every(r => r.length === 6 && r.filter(b => b.on).length === 1) && new Set(mine).size === 3, mine.join());
  await page.click(`${at('race-player')}:nth-of-type(2) [data-boat="${mine[0]}"]`).catch(async () => {
    const second = (await page.$$(at('race-player')))[1];
    await (await second.$(`[data-boat="${mine[0]}"]`)).click();
  });
  await wait(200);
  rows = await boats();
  const swapped = rows.map(r => r.find(b => b.on)?.id);
  ok('picking a boat another player has swaps the two', swapped[1] === mine[0] && swapped[0] === mine[1] && new Set(swapped).size === 3, swapped.join());
  await choose({ players: 3, length: 'long', level: 'level2', asks: ['title'] });
  const askOn = () => page.$$eval(at('race-ask'), bs => bs.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.ask));
  await page.click(`${at('race-ask')}[data-ask="title"]`);
  await wait(200);
  ok('the last kind of question stays on', (await askOn()).join() === 'title');
  const lengths = await page.$$eval(at('race-length-pick'), bs => bs.map(b => b.getAttribute('aria-label')));
  const levels = await page.$$eval(at('race-level-pick'), bs => bs.map(b => b.getAttribute('aria-label')));
  ok('Short 14, Medium 20, Long 28; Level 1 (3rd grade), Level 2 (4th grade), Mix', lengths.join() === 'Short: 14 spaces,Medium: 20 spaces,Long: 28 spaces' && levels.join() === 'Level 1: 3rd grade,Level 2: 4th grade,Mix: Both levels', `${lengths.join(' / ')} · ${levels.join(' / ')}`);
  // kept on the device: a fresh page, the same picks
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  // the iPad remembers its grade: the shelf, or Grade Select first
  await page.waitForSelector(`${at('grade-card')}, ${at('game-tile')}`);
  for (const c of await page.$$(at('grade-card'))) if (/3\s*&\s*4|3rd/.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
  await openStart(null);
  const kept = await page.evaluate(() => ({
    players: [...document.querySelectorAll('[data-shot="race-player-count"]')].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1,
    boats: [...document.querySelectorAll('[data-shot="race-player"]')].map(r => r.querySelector('[aria-pressed="true"]')?.dataset.boat),
    asks: [...document.querySelectorAll('[data-shot="race-ask"]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.ask),
    length: document.querySelector('[data-shot="race-length-pick"][aria-pressed="true"]')?.getAttribute('aria-label'),
    level: document.querySelector('[data-shot="race-level-pick"][aria-pressed="true"]')?.getAttribute('aria-label')
  }));
  ok('every pick is kept on the device', kept.players === 3 && kept.boats.join() === swapped.join() && kept.asks.join() === 'title' && /^Long/.test(kept.length) && /^Level 2/.test(kept.level), JSON.stringify(kept));

  await race({ players: 1, length: 'short', level: 'level1' }, 'flag');
  await page.click(at('play-again'));
  await page.waitForSelector(at('race-card'));
  ok('Race again starts a new race with the same choices', (await page.$eval(at('race-whose'), e => e.textContent)).includes('Player 1'));
}
if (partOf('boxes')) {
  await openStart(true);
  await race({ players: 2, length: 'medium', level: 'level2' }, 'flag', { held: 0.6 });
  await page.click(at('change-setup'));
  await page.waitForSelector(at('race-start'));
  const back = await page.evaluate(() => [...document.querySelectorAll('[data-shot="race-player-count"]')].findIndex(b => b.getAttribute('aria-pressed') === 'true') + 1);
  ok('Change players or questions goes back to the start screen, with the choices kept', back === 2);
}
if (partOf('whirls')) {
  await openStart(true);
  // a river of whirlpools (GAME-10e): a Short river's spaces 5 to 8 in a row,
  // which held a boat moving 1 for good before a whirlpool went once it hit
  await race({ players: 1, length: 'short', level: 'level1' }, 'flag', { held: 0.9 });
}
if (partOf('long')) {
  await openStart(true);
  await race({ players: 5, length: 'long', level: 'mix' }, 'end');
}
if (partOf('low')) {
  console.log('\n— a mystery box on the river’s bottom row (BUG-43)');
  // the race is served as it is, but with boxes on 11 and 12 and every boat just before them
  let from = 10;
  await page.setRequestInterception(true);
  page.on('request', async req => {
    if (!/BoatRace\/race\.ts/.test(req.url())) return req.continue();
    const code = await (await fetch(req.url())).text();
    const laid = code.replace(/base = \{\s*at: 0/, `base = { at: ${from}`).replace(/return river;/, "river[11] = river[12] = 'box'; river[13] = 'plain'; return river;");
    if (laid === code) throw new Error('race.ts reads differently: this part can’t lay its river');
    return req.respond({ status: 200, contentType: 'text/javascript', body: laid });
  });
  if (process.env.THEME) await setTheme(page, process.env.THEME);
  if (process.env.SIZE) { const [width, height] = process.env.SIZE.split('x').map(Number); await page.setViewport({ width, height, hasTouch: true }); }
  // what shows at once while the box opens: the prize, the pop-up and Luna's small line
  const watchBox = async (name, moving) => {
    const seen = { prize: 0, pop: 0, both: 0, over: new Set(), order: [] };
    const end = Date.now() + 15000;
    let last = Date.now();
    const shotOf = new Set();
    while (Date.now() < end) {
      const now = await page.evaluate(() => {
        const q = n => { const e = document.querySelector(`[data-shot="${n}"]`); return e && !['gone', 'waiting'].includes(e.dataset.state) ? e.getBoundingClientRect() : null; };
        const hit = (a, b) => a && b && b.width > 0 && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        const prize = q('race-prize'), pop = q('race-popped');
        return { prize: !!prize, pop: !!pop, over: ['race-popped', 'race-leg', 'race-luna', 'race-whose', 'race-verdict'].filter(n => hit(prize, q(n))) };
      });
      const ms = Date.now() - last;
      last = Date.now();
      for (const n of ['prize', 'pop']) if (now[n]) { seen[n] += ms; if (seen.order.at(-1) !== n) seen.order.push(n); }
      if (now.prize && now.pop) seen.both += ms;
      now.over.forEach(n => seen.over.add(n));
      for (const n of ['prize', 'pop']) if (process.env.SHOTS && now[n] && seen[n] > 700 && !shotOf.has(n)) { shotOf.add(n); await page.screenshot({ path: `${process.env.SHOTS}/${name}-${n}.png` }); last = Date.now(); }
      if (seen.prize && !moving.includes(await stateNow())) break;
      await wait(50);
    }
    ok(`${name}: the prize shows, then its pop-up, never one over the other`, seen.prize >= 1000 && seen.pop >= 1000 && !seen.both && !seen.over.size && seen.order.join() === 'prize,pop',
      `prize ${seen.prize} ms, pop-up ${seen.pop} ms, both ${seen.both} ms${seen.over.size ? `, the prize over ${[...seen.over].join(', ')}` : ''}`);
  };
  for (const [start, prize] of [[10, 'push'], [11, 'shield']]) {
    from = start;
    await openStart(true);
    await choose({ players: 1, length: 'short', level: 'level1' });
    await startRace();
    await until(async () => (await stateNow()) === 'ask');
    await wait(500);
    await answerRight();
    await page.waitForSelector(at('race-move'));
    await rollNextBox(prize);
    await page.click(at('race-move'));
    await watchBox(`Player 1’s box at ${start + 1}`, ['right', 'moving']);
    await until(async () => (await stateNow()) === 'luna', 8000);
    await watchBox(`Luna’s box at ${start + 1}`, ['luna']);
  }
}
if (partOf()) console.log(`TALLY ${JSON.stringify({ kinds: [...tally.kinds], prizes: [...tally.prizes], specials: [...tally.specials], boxes: tally.boxes, lunaPops: tally.lunaPops ?? 0, streakPops: tally.streakPops ?? 0 })}`);

await browser.close();
finish();
