#!/usr/bin/env node
// The power-up key (GAME-17): in each 3rd & 4th game, a key button on Luna's
// perch and "See all power-ups!" on the start page open one table of what
// each special thing does.
//
//   node .claude/skills/know-how/powerup-key-check.mjs [port=5199]
//
// Needs Vite on the port. From a fresh save at 3rd & 4th, for Boat Race, Word
// Quest and Comma Train, it checks:
//   - the start page's "See all power-ups!" opens the table, and the perch's
//     key, once playing, opens the same one: the same rows, the same words;
//   - the table matches the game's own rules, read from its code:
//       Boat Race: a row for every kind of special space and every prize a
//       mystery box holds, each with its number (a star's ZOOM, a box's
//       BOX_ZOOM, the hot streak's STREAK_NEEDS and STREAK_BOOST), the hot
//       streak and the finish;
//       Word Quest: a stop for a right answer, STOPS of them to the
//       landmark, and the stars as tripStars gives them;
//       Comma Train: the tickets as ticketsFor gives them, and a car for
//       every TICKETS_PER_CAR;
//   - a tap on a row has Luna say that row's words, and nothing else;
//   - the game waits while the table is open: the round's first line isn't
//     said until it closes, and in Boat Race a boat set moving stays put,
//     then moves on once it closes;
//   - Boat Race's old list of the river's spaces (race-key) is gone;
//   - a K–2 game has no key on its perch.
// It fails with a row left out of a game's table (watched with Boat Race's
// shield and Comma Train's car taken out), and with the hold off.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
// a line with no clip yet falls back to the device's voice: end it at once
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});
page.on('pageerror', e => ok('no error on the page', false, e.message));

/** Everything Luna is asked to say, as one list of texts, by wrapping the module the page loaded. */
const hook = () =>
  page.evaluate(async () => {
    const src = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/pronunciation.ts')) ?? '/src/utils/pronunciation.ts';
    const { pronunciation } = await import(src);
    window.__said = window.__said ?? [];
    if (pronunciation.__keyWrapped) return;
    pronunciation.__keyWrapped = true;
    const say = pronunciation.say.bind(pronunciation);
    pronunciation.say = (req, text, opts) => {
      window.__said.push(text);
      return say(req, text, opts);
    };
    const sequence = pronunciation.speakSequence.bind(pronunciation);
    pronunciation.speakSequence = (parts, opts) => {
      window.__said.push(parts.map(p => p.text ?? '').join(' '));
      return sequence(parts, opts);
    };
  });
const said = () => page.evaluate(() => window.__said ?? []);
const clearSaid = () => page.evaluate(() => { window.__said = []; });

/** The table showing now: its rows' ids and words. */
const table = () => page.$$eval(`${at('key-table')} ${at('key-row')}`, rows => rows.map(r => ({ id: r.dataset.key, text: r.textContent.replace(/\s+/g, ' ').trim() })));
const close = async () => {
  await page.click(`${at('key-table')} ${at('modal-close')}`);
  await page.waitForSelector(at('key-table'), { hidden: true });
  await wait(150);
};

/** A fresh iPad at 3rd & 4th, on a game's start page, by its title. */
async function openStart(title, grade = '3') {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  const want = grade === '3' ? /3\s*&\s*4|3rd/ : /Kindergarten|^\s*K\b/;
  for (const c of await page.$$(at('grade-card'))) {
    if (want.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
  }
  await page.waitForSelector(at('game-tile'));
  await hook();
  let tile = null;
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes(title)) tile = t;
  if (!tile) throw new Error(`no ${title} tile`);
  await tile.click();
  // a 3rd & 4th game's own start page, or a K–2 game's
  await page.waitForSelector(`${at('own-start')}, ${at('play')}`);
  await wait(400);
}

// the rules, from the games' own code
const rules = await (async () => {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  return page.evaluate(async () => {
    const race = await import('/src/apps/reading/games/BoatRace/race.ts');
    const words = await import('/src/data/grade34/kindsOfWords.ts');
    const quest = await import('/src/apps/reading/games/WordQuest/quest.ts');
    const train = await import('/src/apps/reading/games/CommaTrain/rounds.ts');
    const cars = await import('/src/apps/reading/games/CommaTrain/cars.ts');
    // the questions that earn each number of stars, as ranges ("9 or 10")
    const stars = {};
    for (let n = 1; n <= words.MOST_QUESTIONS; n += 1) (stars[quest.tripStars(true, n)] ??= []).push(n);
    return {
      spaces: Object.keys(race.SPECIAL_ODDS),
      prizes: race.BOX_ODDS.map(([p]) => p),
      zoom: race.ZOOM,
      boxZoom: race.BOX_ZOOM,
      streak: [race.STREAK_NEEDS, race.STREAK_BOOST],
      stops: words.STOPS,
      stars,
      tickets: [train.ticketsFor(1), train.ticketsFor(2), train.ticketsFor(3)],
      perCar: cars.TICKETS_PER_CAR
    };
  });
})();
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** "9 or 10", "11 or 12", "8": the questions as the table says them, the fewest for 3 stars as "8" */
const range = ns => (ns.length === 1 ? `${ns[0]}` : ns.length === 2 ? `${ns[0]} or ${ns[1]}` : `${ns[ns.length - 1]}`);

const GAMES = [
  {
    title: 'Boat Race',
    // each row: its id, and words its line must hold, from the rules
    want: () => [
      { id: 'star', has: [`ahead ${plural(rules.zoom.star, 'space')}`] },
      { id: 'rocket', has: [`ahead ${plural(rules.zoom.rocket, 'space')}`] },
      { id: 'whirl', has: [`back ${plural(-rules.zoom.whirl, 'space')}`, 'shield'] },
      { id: 'box', has: ['surprise'] },
      { id: 'push', has: [`ahead ${plural(rules.boxZoom.push, 'space')}`] },
      { id: 'boost', has: [`ahead ${plural(rules.boxZoom.boost, 'space')}`] },
      { id: 'mega', has: [`ahead ${plural(rules.boxZoom.mega, 'space')}`] },
      { id: 'double', has: ['twice'] },
      { id: 'shield', has: ['next whirlpool'] },
      { id: 'streak', has: [`${rules.streak[0]} right on the first try in a row`, `${plural(rules.streak[1], 'more space')}`] },
      { id: 'finish', has: ['wins'] }
    ],
    // every kind of space, and every prize, has its row
    cover: () => [...rules.spaces, ...rules.prizes],
    start: async () => {
      // alone against Luna, a short race: Luna's turn comes after the child's move
      await page.evaluate(() => {
        const all = n => [...document.querySelectorAll(`[data-shot="${n}"]`)];
        all('race-player-count')[0].click();
      });
      await wait(100);
      await page.evaluate(() => [...document.querySelectorAll('[data-shot="race-length-pick"]')].find(b => /^short/i.test(b.getAttribute('aria-label'))).click());
      await wait(100);
      await page.click(at('race-go'));
    }
  },
  {
    title: 'Word Quest',
    want: () => [
      { id: 'stop', has: ['right', 'next stop'] },
      { id: 'landmark', has: [`${rules.stops} stops`] },
      // "in 8 questions for 3 stars, in 9 or 10 for 2 stars, or in 11 or 12 for 1 star"
      { id: 'stars', has: [`in ${range(rules.stars[3])} questions for 3 stars`, `in ${range(rules.stars[2])} for 2 stars`, `in ${range(rules.stars[1])} for 1 star`] }
    ],
    cover: () => [],
    start: async () => page.click(at('quest-go'))
  },
  {
    title: 'Comma Train',
    want: () => [
      { id: 'ticket', has: [`first try for ${plural(rules.tickets[0], 'ticket')}`, `second try for ${plural(rules.tickets[1], 'ticket')}`] },
      { id: 'car', has: [`Every ${rules.perCar} tickets`] }
    ],
    cover: () => [],
    start: async () => page.click(at('train-go'))
  }
];

for (const game of GAMES) {
  await openStart(game.title);
  if (game.title === 'Boat Race') ok('Boat Race: its old list of the river\'s spaces is gone from the start page', !(await page.$(at('race-key'))));

  // the start page's button
  const startButton = await page.$(at('key-open-start'));
  ok(`${game.title}: "See all power-ups!" is on the start page`, !!startButton && /See all power-ups!/.test(await startButton.evaluate(b => b.textContent)));
  await startButton?.click();
  await page.waitForSelector(at('key-table'), { timeout: 3000 }).catch(() => {});
  const fromStart = await table();
  const want = game.want();
  const wrong = want.filter(w => {
    const row = fromStart.find(r => r.id === w.id);
    return !row || !w.has.every(h => row.text.includes(h));
  }).map(w => `${w.id}: ${fromStart.find(r => r.id === w.id)?.text ?? 'no row'}`);
  const extra = fromStart.filter(r => !want.some(w => w.id === r.id)).map(r => r.id);
  ok(`${game.title}: the table has its ${want.length} rows, each matching the game's rules`, wrong.length === 0 && extra.length === 0 && fromStart.length === want.length,
    [...wrong, extra.length && `extra ${extra.join(', ')}`].filter(Boolean).join(' | '));
  if (game.title === 'Boat Race') {
    const held = await page.$$eval(`${at('key-inside')}[data-in="box"] ${at('key-row')}`, rows => rows.map(r => r.dataset.key));
    ok("Boat Race: exactly a mystery box's prizes sit inside its row, set in (GAME-19)", [...held].sort().join() === [...rules.prizes].sort().join(), held.join(', '));
  }
  const uncovered = game.cover().filter(id => !fromStart.some(r => r.id === id));
  if (game.cover().length) ok(`${game.title}: every kind of space and every prize in a box has its row`, uncovered.length === 0, uncovered.join(', '));

  // a row's tap is heard: its words, said by Luna
  const unheard = [];
  for (const row of fromStart) {
    await clearSaid();
    await page.click(`${at('key-table')} ${at('key-row')}[data-key="${row.id}"]`);
    await wait(120);
    // a sequence says its parts through say, so a line can come twice: once is what counts
    const heard = [...new Set((await said()).map(t => t.trim()))];
    const line = await page.$eval(`${at('key-table')} ${at('key-row')}[data-key="${row.id}"] [data-part="line"]`, el => el.textContent.trim());
    if (heard.length !== 1 || heard[0] !== line) unheard.push(`${row.id}: ${JSON.stringify(heard)}`);
  }
  ok(`${game.title}: a tap on each row has Luna say its words`, unheard.length === 0, unheard.join(' | '));
  if (fromStart.length) await close();

  // playing: the perch's key opens the same table, and the game waits
  await clearSaid();
  await game.start();
  // past how to play (GAME-18a), if the game has it
  await page.waitForSelector(`${at('howto-skip')}, ${at('shell-play')}`, { timeout: 5000 }).catch(() => {});
  if (await page.$(at('howto-skip'))) await page.click(at('howto-skip'));
  await page.waitForSelector(at('key-open'), { timeout: 5000 }).catch(() => {});
  await page.click(at('key-open')).catch(() => {});
  await page.waitForSelector(at('key-table'), { timeout: 3000 }).catch(() => {});
  const fromPerch = await table();
  ok(`${game.title}: the key on Luna's perch opens the same table`, fromPerch.length > 0 && JSON.stringify(fromPerch) === JSON.stringify(fromStart));
  const before = await said();
  await wait(2500);
  const during = (await said()).slice(before.length);
  ok(`${game.title}: while it's open, the round waits: Luna starts nothing`, during.length === 0, JSON.stringify(during));
  if (fromPerch.length) await close();
  await wait(2500);
  const after = (await said()).slice(before.length);
  ok(`${game.title}: once it closes, the round goes on: Luna asks the question`, after.length > 0, JSON.stringify(after).slice(0, 120));

  if (game.title === 'Boat Race') {
    // a boat set moving stays put while the table is open
    const kind = await page.$eval(at('race-card'), c => c.dataset.ask).catch(() => null);
    if (kind === 'details') {
      for (const b of await page.$$(`${at('race-detail')}[data-detail="own"]`)) { await b.click(); await wait(120); }
      await page.click(at('race-check'));
    } else if (kind === 'offTopic') await page.click(`${at('race-sentence')}[data-odd]`);
    else await page.click(`${at('race-choice')}[data-choice="right"]`);
    await page.waitForSelector(at('race-move'), { timeout: 8000 }).catch(() => {});
    const boatAt = () => page.$$eval(at('race-boat'), bs => bs.map(b => { const r = b.getBoundingClientRect(); return `${Math.round(r.x)},${Math.round(r.y)}`; }).join(' '));
    // the move and the key in one tick, as a quick child would
    await page.evaluate(() => {
      document.querySelector('[data-shot="race-move"]')?.click();
      document.querySelector('[data-shot="key-open"]')?.click();
    });
    await wait(200);
    const held = await boatAt();
    await wait(3000);
    const still = await boatAt();
    ok('Boat Race: a boat set moving stays put while the table is open', held === still && !!(await page.$(at('key-table'))), `${held} → ${still}`);
    if (await page.$(at('key-table'))) await close();
    await wait(4000);
    ok('… and moves on once it closes', (await boatAt()) !== still);
  }
}

// a K–2 game has no key
await openStart('The Letter Jar', 'K');
ok('a Kindergarten game has no "See all power-ups!"', !(await page.$(at('key-open-start'))));
await page.click(at('play')).catch(() => {});
await wait(1500);
ok('… and no key on Luna\'s perch', !(await page.$(at('key-open'))));

await browser.close();
const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
