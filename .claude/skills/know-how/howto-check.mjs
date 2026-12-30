#!/usr/bin/env node
// How to play, step by step (GAME-18a): between a game's start page and its
// first round.
//
//   node .claude/skills/know-how/howto-check.mjs [port=5199] [--reduced-motion] [only=boat|word|comma|build|fix|which|mochi]
//
// Needs Vite on the port. From a fresh save, for each game with steps (3rd &
// 4th's three, and each of Sentence Bakery's three ways to play), it checks:
//   - Start opens the steps, not the round;
//   - the bar has a section for each step, and the first is current;
//   - each step shows its line large at the top, and Luna says it; her
//     bubble stays away, so the line isn't on screen twice;
//   - Next goes on, Back goes back (none on the first step), a section's tap
//     goes to it, and the last step's Next is "Let's play!", which starts
//     the round;
//   - "Skip to game" starts the round from the first step;
//   - each step's animation plays (its frame changes) and, with
//     --reduced-motion, holds still on its last frame;
//   - nothing in a step is one of the game's own questions or answers
//     (heard, never shown), and nothing in it can be tapped (inert);
//   - Boat Race's power-ups (GAME-18b): each step's move, as the river draws
//     it, is race.ts's (a star's and a rocket's zoom, a whirlpool's pull and
//     a shield, every prize a box holds, the hot streak), and each line is
//     the power-up key's;
//   - Word Quest's (GAME-18c): the explorer steps on a stop and reaches the
//     landmark at the last, the stars' bands are quest.ts's tripStars, and
//     the map's lines are the power-up key's;
//   - Sentence Bakery's (GAME-23g): the words go on in the sentence's order,
//     every cookie hops before the first gets its capital, the end mark is the
//     sentence's, and of the three ways one is right and two wrong by its rules.
// It fails with the bar's taps off, with Back on the first step, and with
// the loop running under Reduce Motion (watched with each planted).

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const port = process.argv.find(a => /^\d+$/.test(a)) ?? '5199';
const reduced = process.argv.includes('--reduced-motion');
// boat, word or comma: that 3rd & 4th game's; build, fix or which: that way of Sentence Bakery's;
// mochi: Mochi's Hide & Seek's, every level; none: all of them
const PARTS = ['boat', 'word', 'comma', 'build', 'fix', 'which', 'mochi'];
const only = process.argv.find(a => a.startsWith('only='))?.slice(5);
if (only !== undefined && !PARTS.includes(only)) { console.error(`❌ only= takes ${PARTS.join(', ')}`); process.exit(2); }
const wants = set => !only || only === set;
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const ok = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true });
if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.evaluateOnNewDocument(() => {
  window.speechSynthesis.speak = u => setTimeout(() => u.onend?.(), 30);
});
page.on('pageerror', e => ok('no error on the page', false, e.message));

/** Everything Luna is asked to say, by wrapping the module the page loaded. */
const hook = () =>
  page.evaluate(async () => {
    const src = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/pronunciation.ts')) ?? '/src/utils/pronunciation.ts';
    const { pronunciation } = await import(src);
    window.__said = window.__said ?? [];
    if (pronunciation.__howWrapped) return;
    pronunciation.__howWrapped = true;
    for (const name of ['speakText', 'say', 'speakSequence']) {
      const real = pronunciation[name].bind(pronunciation);
      pronunciation[name] = (...args) => {
        const text = name === 'say' ? args[1] : name === 'speakSequence' ? args[0].map(p => p.text ?? '').join(' ') : args[0];
        window.__said.push(String(text ?? '').trim());
        return real(...args);
      };
    }
  });
const said = () => page.evaluate(() => [...new Set(window.__said ?? [])]);
const clearSaid = () => page.evaluate(() => { window.__said = []; });

/** A game's start page from a fresh save; `way`: which of Sentence Bakery's ways to pick there; `levels`: Mochi's all picked. */
async function openStart(title, { grade = /3\s*&\s*4|3rd/, way, levels } = {}) {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('grade-card'));
  for (const c of await page.$$(at('grade-card'))) if (grade.test(await c.evaluate(e => e.textContent))) { await c.click(); break; }
  await page.waitForSelector(at('game-tile'));
  await hook();
  for (const t of await page.$$(at('game-tile'))) if ((await t.evaluate(e => e.textContent)).includes(title)) { await t.click(); break; }
  await page.waitForSelector(at('own-start'));
  await wait(400);
  if (way !== undefined) await (await page.$$(at('bakery-way')))[way].click();
  if (levels) for (const b of await page.$$(`${at('mochi-level')}[aria-pressed="false"]`)) await b.click();
}

/** Past the page before the steps (GAME-20), to the first step. */
const begin = async () => {
  await page.waitForSelector(at('howto-begin'), { timeout: 5000 }).catch(() => {});
  await page.click(at('howto-begin')).catch(() => {});
  await page.waitForSelector(at('howto'), { timeout: 5000 }).catch(() => {});
};

/** The step showing now. */
const now = () =>
  page.evaluate(() => {
    const q = n => document.querySelector(`[data-shot="${n}"]`);
    const sections = [...document.querySelectorAll('[data-shot="howto-section"]')];
    return {
      step: Number(q('howto')?.dataset.step ?? -1),
      line: q('howto-line')?.textContent.trim() ?? null,
      sections: sections.map(s => s.dataset.state ?? ''),
      current: sections.findIndex(s => s.getAttribute('aria-current') === 'step'),
      back: !!q('howto-back'),
      next: q('howto-next')?.textContent.trim() ?? null,
      bubble: !!document.querySelector('[aria-label^="Hear Ms. Luna again"]'),
      frame: q('howto-stage')?.querySelector('[data-frame]')?.dataset.frame ?? null,
      inert: !!q('howto-stage')?.querySelector('[inert]'),
      words: q('howto-stage')?.textContent ?? ''
    };
  });

// each game with steps: where they are, and every list of content it deals from
const BAKERY = '/src/apps/reading/games/SentenceBakery/BakeryHowTo.tsx';
const WAYS = ['build', 'fix', 'which'];
const GAMES = [
  ...WAYS.map((id, way) => ({
    title: 'Sentence Bakery',
    at: { grade: /Kinder/, way },
    go: 'bakery-go',
    module: BAKERY,
    key: 'BAKERY_HOW_TO',
    part: id,
    content: [['/src/data/bakerySentences.ts', 'BAKERY_SENTENCES']]
  })),
  // Mochi's: a step for each level picked. Every grade has all five since
  // 2026-12-29, with the same steps, so one grade covers them; that a level
  // left out has no step is mochi-play-check's
  {
    title: 'Mochi',
    name: 'Mochi\'s Hide & Seek, every level',
    at: { levels: true },
    go: 'mochi-go',
    module: '/src/apps/reading/games/HideAndSeek/MochiHowTo.tsx',
    key: 'MOCHI_HOW_TO',
    part: 'mochi',
    content: [
      ['/src/data/hideAndSeek.ts', 'GRADE2_SENTENCES'],
      ['/src/data/hideAndSeek.ts', 'GRADE34_SENTENCES'],
      ['/src/data/hideAndSeek.ts', 'HERE_SENTENCES']
    ]
  },
  {
    title: 'Boat Race',
    only: 'boat',
    go: 'race-go',
    module: '/src/apps/reading/games/BoatRace/RaceHowTo.tsx',
    key: 'RACE_HOW_TO',
    content: [
      ['/src/data/grade34/mainIdea.ts', 'MAIN_IDEA_PASSAGES'],
      ['/src/data/grade34/mainIdeaLevel2.ts', 'MAIN_IDEA_LEVEL_2']
    ]
  },
  {
    title: 'Word Quest',
    only: 'word',
    go: 'quest-go',
    module: '/src/apps/reading/games/WordQuest/QuestHowTo.tsx',
    key: 'QUEST_HOW_TO',
    content: [['/src/data/grade34/kindsOfWords.ts', 'SENTENCES']]
  },
  {
    title: 'Comma Train',
    only: 'comma',
    go: 'train-go',
    module: '/src/apps/reading/games/CommaTrain/TrainHowTo.tsx',
    key: 'TRAIN_HOW_TO',
    content: [['/src/data/grade34/commas.ts', 'LISTS']]
  }
].filter(g => wants(g.only ?? g.part));

for (const game of GAMES) {
  if (game.part) console.log(`\n${game.name ?? `Sentence Bakery, ${game.part}`}:`);
  await openStart(game.title, game.at);
  const steps = await page.evaluate(async (m, k, part, every) => {
    const all = (await import(m))[k];
    const own = every || !part ? all : all[part];
    return own.map(s => ({ id: s.id, line: s.line }));
  }, game.module, game.key, game.part, game.at?.levels);
  // the game's own questions and answers, to hold the steps' words out of:
  // every string in every passage of every level, whatever its field
  const own = await page.evaluate(async sources => {
    const all = [];
    const walk = v => (typeof v === 'string' ? all.push(v) : v && typeof v === 'object' && Object.values(v).forEach(walk));
    for (const [module, key] of sources) walk((await import(module))[key]);
    return all;
  }, game.content);

  await clearSaid();
  await page.click(at(game.go));
  // the page before the steps (GAME-20): its line shown and said, no step yet
  await page.waitForSelector(at('howto-opening'), { timeout: 5000 }).catch(() => {});
  await wait(400);
  const opening = (await page.$(at('howto-line'))) ? await page.$eval(at('howto-line'), e => e.textContent.trim()) : null;
  ok(
    `${game.title}: Start opens "learn how to play first", not a step or the round`,
    /learn how to play first/.test(opening ?? '') && !(await page.$(at('howto'))) && !(await page.$(at('shell-play'))),
    `${opening}`
  );
  ok('… Luna says it, and her bubble stays away', (await said()).includes(opening) && !(await now()).bubble);
  await clearSaid();
  await begin();
  ok('… "Show me how" opens the first step', !!(await page.$(at('howto'))) && !(await page.$(at('shell-play'))));
  await wait(400);
  let s = await now();
  ok(`… a section for each of its ${steps.length} steps, the first current`, s.sections.length === steps.length && s.current === 0 && s.step === 0, `${s.sections.length} sections, current ${s.current}`);
  ok('… no Back on the first step', !s.back);

  // every step in turn, by Next
  const seen = [];
  for (let i = 0; i < steps.length; i++) {
    if (i > 0) {
      await clearSaid();
      await page.click(at('howto-next'));
      await wait(400);
    }
    s = await now();
    const heard = await said();
    const f1 = s.frame;
    await wait(2000);
    const f2 = (await now()).frame;
    seen.push({ i, s, heard, f1, f2 });
  }
  const wrong = seen.filter(({ i, s }) => s.step !== i || s.line !== steps[i].line || s.current !== i || s.sections.slice(0, i).some(x => !/done/.test(x))).map(({ i, s }) => `${i}: ${s.line} @${s.step}`);
  ok('Next goes on a step at a time, each with its line at the top, the bar filled up to it', wrong.length === 0, wrong.join(' | '));
  const unheard = seen.filter(({ i, heard }) => !heard.includes(steps[i].line)).map(({ i, heard }) => `${steps[i].id}: heard ${JSON.stringify(heard)}`);
  ok('… Luna says each step\'s line as it opens', unheard.length === 0, unheard.join(' | '));
  ok('… and her bubble stays away, so the line shows once', seen.every(({ s }) => !s.bubble));
  ok('… Back shows from the second step on', seen.slice(1).every(({ s }) => s.back));
  ok('… the last step\'s Next is "Let\'s play!"', seen.at(-1).s.next === 'Let’s play!' && seen.slice(0, -1).every(({ s }) => s.next === 'Next'));
  if (reduced) {
    const moving = seen.filter(({ f1, f2 }) => f1 === null || f1 !== f2 || Number(f1) === 0).map(({ i, f1, f2 }) => `${steps[i].id}: ${f1}→${f2}`);
    ok('with Reduce Motion, each step\'s animation holds still on its last frame', moving.length === 0, moving.join(' | '));
  } else {
    const still = seen.filter(({ f1, f2 }) => f1 === null || f1 === f2).map(({ i, f1, f2 }) => `${steps[i].id}: ${f1}→${f2}`);
    ok('each step\'s animation plays', still.length === 0, still.join(' | '));
  }
  // letters only, so a sentence still matches when the stage splits it into
  // pieces (Word Quest's tiles, Comma Train's page) or the content marks it
  // up (Comma Train's [brackets])
  const letters = t => t.toLowerCase().replace(/[^a-z]/g, '');
  const ownLetters = [...new Set(own.map(letters))].filter(t => t.length > 12);
  const shown = seen.flatMap(({ s }) => ownLetters.filter(t => letters(s.words).includes(t)));
  ok(
    'nothing in the steps is one of the game\'s own questions or answers',
    shown.length === 0 && ownLetters.length > 50,
    shown.length ? shown.slice(0, 3).join(' | ') : `against ${ownLetters.length} sentences and lines of its content`
  );
  ok('… and nothing in them can be tapped: each stage is inert', seen.every(({ s }) => s.inert));

  // Back, and a section's tap
  await page.click(at('howto-back'));
  await wait(300);
  s = await now();
  ok('Back goes back a step', s.step === steps.length - 2 && s.line === steps[steps.length - 2].line, `step ${s.step}`);
  const sections = await page.$$(at('howto-section'));
  await sections[0].click();
  await wait(300);
  s = await now();
  ok('a section\'s tap goes to its step', s.step === 0 && s.line === steps[0].line && !s.back, `step ${s.step}`);
  await (await page.$$(at('howto-section')))[steps.length - 1].click();
  await wait(300);
  await page.click(at('howto-next'));
  await page.waitForSelector(at('shell-play'), { timeout: 5000 }).catch(() => {});
  ok('"Let\'s play!" starts the round', !!(await page.$(at('shell-play'))) && !(await page.$(at('howto'))));

  // Skip, from the first step
  await openStart(game.title, game.at);
  await page.click(at(game.go));
  await begin();
  await page.click(at('howto-skip')).catch(() => {});
  await page.waitForSelector(at('shell-play'), { timeout: 5000 }).catch(() => {});
  ok('"Skip to game" starts the round from the first step', !!(await page.$(at('shell-play'))) && !(await page.$(at('howto'))));

  // … and from the page before it
  await openStart(game.title, game.at);
  await page.click(at(game.go));
  await page.waitForSelector(at('howto-opening'), { timeout: 5000 }).catch(() => {});
  await page.click(`${at('howto-opening')} ${at('howto-skip')}`).catch(() => {});
  await page.waitForSelector(at('shell-play'), { timeout: 5000 }).catch(() => {});
  ok('… and from the page before the steps', !!(await page.$(at('shell-play'))) && !(await page.$(at('howto-opening'))));
}

// ── Boat Race's power-ups (GAME-18b) ──────────────────────────────────────
// Each power-up's step watched through one whole loop, read from what the
// river draws (the boat's data-at, the spaces' data-kind, an opened box's
// data-prize, the chip's holds), against the rules read from race.ts; and
// each line against the power-up key's (GAME-17), so the two can't disagree.
if (wants('boat')) {
  await openStart('Boat Race');
  const steps = await page.evaluate(async () => (await import('/src/apps/reading/games/BoatRace/RaceHowTo.tsx')).RACE_HOW_TO.map(s => ({ id: s.id, line: s.line })));
  const rules = await page.evaluate(async () => {
    const race = await import('/src/apps/reading/games/BoatRace/race.ts');
    const { RACE_KEY } = await import('/src/apps/reading/games/BoatRace/raceKey.ts');
    return {
      ZOOM: race.ZOOM,
      BOX_ZOOM: race.BOX_ZOOM,
      prizes: race.BOX_ODDS.map(([p]) => p),
      STREAK_NEEDS: race.STREAK_NEEDS,
      STREAK_BOOST: race.STREAK_BOOST,
      RIGHT_SPACES: race.RIGHT_SPACES,
      key: Object.fromEntries(RACE_KEY.flatMap(r => [r, ...(r.inside?.items ?? [])]).map(r => [r.id, r.line]))
    };
  });
  const mismatched = ['star', 'rocket', 'whirl', 'streak'].filter(id => steps.find(s => s.id === id)?.line !== rules.key[id]);
  ok('the star\'s, rocket\'s, whirlpool\'s and hot streak\'s steps say their line in the power-up key', mismatched.length === 0, mismatched.join(', '));
  const boxLine = steps.find(s => s.id === 'box')?.line ?? '';
  const prizeNames = { push: 'push', boost: 'boost', mega: 'mega boost', double: 'Double Move', shield: 'shield' };
  const unnamed = rules.prizes.filter(p => !boxLine.includes(prizeNames[p]));
  ok('… and the mystery box\'s names every prize a box holds', unnamed.length === 0, `missing: ${unnamed.join(', ')}`);

  await page.click(at('race-go'));
  await begin();
  const open = async id => {
    const i = steps.findIndex(s => s.id === id);
    await (await page.$$(at('howto-section')))[i].click();
    await page.waitForSelector(reduced ? `[data-shot="howto-${id}"]` : `[data-shot="howto-${id}"][data-frame="0"]`, { timeout: 5000 }).catch(() => {});
  };
  /** Every frame of a step's loop, as drawn. */
  const watch = (id, ms) =>
    page.evaluate(
      async (id, ms) => {
        const seen = [];
        const end = performance.now() + ms;
        let last = null;
        while (performance.now() < end) {
          const stage = document.querySelector(`[data-shot="howto-${id}"]`);
          if (stage && stage.dataset.frame !== last) {
            last = stage.dataset.frame;
            const kinds = [...stage.querySelectorAll('[data-kind]')].map(s => s.dataset.kind);
            const special = kinds.findIndex(k => !['go', 'plain', 'finish'].includes(k));
            seen.push({
              frame: Number(last),
              at: Number(stage.querySelector('[data-shot="race-boat"]')?.dataset.at),
              special,
              kind: special === -1 ? null : kinds[special],
              prize: stage.querySelector('[data-prize]')?.dataset.prize ?? null,
              shield: !!stage.querySelector('[data-shot="race-shield"]'),
              double: !!stage.querySelector('[data-shot="race-double"]'),
              flames: [...(stage.querySelector('[data-shot="race-flames"]')?.textContent ?? '')].length,
              streak: !!stage.querySelector('[data-shot="howto-streak"]')
            });
          }
          await new Promise(r => setTimeout(r, 50));
        }
        return seen;
      },
      id,
      ms
    );

  // with Reduce Motion, each holds still on its last frame: what the power-up did
  const still = seen => seen.length === 1 ? seen[0] : null;
  const shown = seen => JSON.stringify(seen.map(({ at, kind, prize, shield, double, flames, streak }) => ({ at, kind, prize, shield, double, flames, streak })));

  for (const kind of ['star', 'rocket']) {
    await open(kind);
    const seen = await watch(kind, reduced ? 2500 : 5000);
    if (reduced) {
      const s = still(seen);
      ok(`the ${kind}'s step holds still, the boat ${rules.ZOOM[kind]} past it`, !!s && s.kind === kind && s.at === s.special + rules.ZOOM[kind], shown(seen));
      continue;
    }
    const on = seen.find(s => s.kind === kind && s.at === s.special);
    const after = on && seen.find(s => s.frame > on.frame && s.at === on.at + rules.ZOOM[kind]);
    ok(`the ${kind}'s step: a boat lands on it, then goes ahead ${rules.ZOOM[kind]}, as race.ts says`, !!after, JSON.stringify(seen.map(s => s.at)));
  }

  await open('whirl');
  {
    const seen = await watch('whirl', reduced ? 2500 : 9500);
    if (reduced) {
      const s = still(seen);
      ok('the whirlpool\'s step holds still, a boat on it, its shield spent', !!s && s.kind === 'whirl' && s.at === s.special && !s.shield, shown(seen));
    } else {
      const on = seen.find(s => s.kind === 'whirl' && s.at === s.special && !s.shield);
      const back = on && seen.find(s => s.frame > on.frame && s.at === on.at + rules.ZOOM.whirl && s.kind === null);
      const shielded = seen.find(s => s.shield && s.kind === 'whirl');
      const safe = shielded && seen.find(s => s.frame > shielded.frame && !s.shield && s.kind === 'whirl' && s.at === s.special);
      ok(
        `the whirlpool's step: a boat on it goes back ${-rules.ZOOM.whirl} and it calms; a shielded boat stays on it, its shield spent`,
        !!back && !!safe,
        JSON.stringify(seen.map(s => [s.at, s.kind, s.shield]))
      );
    }
  }

  await open('box');
  {
    const seen = await watch('box', reduced ? 2500 : 18500);
    const does = (s, prize) => (prize in rules.BOX_ZOOM ? s.at === s.special + rules.BOX_ZOOM[prize] : s[prize]);
    if (reduced) {
      const s = still(seen);
      ok('the mystery box\'s step holds still, a prize open and done', !!s && !!s.prize && does(s, s.prize), shown(seen));
    } else {
      const wrong = rules.prizes.filter(prize => !seen.some(s => s.prize === prize && does(s, prize)));
      ok('the mystery box\'s step: each prize a box holds opens in turn and does what race.ts says', wrong.length === 0, `wrong: ${wrong.join(', ')}`);
    }
  }

  await open('streak');
  {
    const seen = await watch('streak', reduced ? 2500 : 6000);
    const start = seen.find(s => s.frame === 0)?.at;
    const paid = seen.find(s => s.streak);
    const want = start + rules.STREAK_NEEDS * rules.RIGHT_SPACES + rules.STREAK_BOOST;
    if (reduced) {
      const s = still(seen);
      ok('the hot streak\'s step holds still, its 2 more paid', !!s && s.streak && s.flames === 0, shown(seen));
    } else {
      ok(
        `the hot streak's step: ${rules.STREAK_NEEDS - 1} flames build, then the boat goes ${rules.STREAK_BOOST} more, as race.ts says`,
        seen.some(s => s.flames === rules.STREAK_NEEDS - 1) && !!paid && paid.at === want && paid.flames === 0,
        JSON.stringify(seen.map(s => [s.at, s.flames, s.streak]))
      );
    }
  }
}

// ── Word Quest's map and stars (GAME-18c) ─────────────────────────────────
// The explorer's walk and the landmark as the map draws them (data-at), the
// stars' bands against quest.ts's tripStars, and the three lines against the
// power-up key's (GAME-17).
if (wants('word')) {
  await openStart('Word Quest');
  const steps = await page.evaluate(async () => (await import('/src/apps/reading/games/WordQuest/QuestHowTo.tsx')).QUEST_HOW_TO.map(s => ({ id: s.id, line: s.line })));
  const rules = await page.evaluate(async () => {
    const quest = await import('/src/apps/reading/games/WordQuest/quest.ts');
    const { QUEST_KEY } = await import('/src/apps/reading/games/WordQuest/questKey.tsx');
    const stars = {};
    for (let q = quest.STOPS; q <= quest.MOST_QUESTIONS; q++) (stars[quest.tripStars(true, q)] ??= []).push(q);
    return { STOPS: quest.STOPS, stars, key: Object.fromEntries(QUEST_KEY.map(r => [r.id, r.line])) };
  });
  const lineOf = id => steps.find(s => s.id === id)?.line;
  const off = [['walk', 'stop'], ['landmark', 'landmark'], ['stars', 'stars']].filter(([step, key]) => lineOf(step) !== rules.key[key]).map(([step]) => step);
  ok('Word Quest: the walk\'s, the landmark\'s and the stars\' steps say their line in the power-up key', off.length === 0, off.join(', '));

  await page.click(at('quest-go'));
  await begin();
  const open = async id => {
    await (await page.$$(at('howto-section')))[steps.findIndex(s => s.id === id)].click();
    await page.waitForSelector(`[data-shot="howto-${id}"]`, { timeout: 5000 }).catch(() => {});
  };
  /** Each frame of a map step: where the explorer stands, and whether the landmark is reached. */
  const walkOf = (id, ms) =>
    page.evaluate(
      async (id, ms) => {
        const seen = [];
        const end = performance.now() + ms;
        let last = null;
        while (performance.now() < end) {
          const stage = document.querySelector(`[data-shot="howto-${id}"]`);
          const label = stage?.querySelector('[data-shot="quest-map"]')?.getAttribute('aria-label') ?? '';
          const key = `${stage?.dataset.frame}|${label}`;
          if (stage && key !== last) {
            last = key;
            seen.push({ frame: Number(stage.dataset.frame), at: Number(stage.dataset.at), label, explorer: !!stage.querySelector('[data-shot="quest-explorer"]') });
          }
          await new Promise(r => setTimeout(r, 50));
        }
        return seen;
      },
      id,
      ms
    );

  await open('walk');
  {
    const seen = await walkOf('walk', reduced ? 2000 : 4500);
    const ats = [...new Set(seen.map(s => s.at))];
    const pass = reduced ? ats.length === 1 && seen.every(s => s.explorer) : ats.length === 2 && ats[1] === ats[0] + 1 && seen.every(s => s.explorer);
    ok(reduced ? 'Word Quest\'s walk holds still, the explorer a stop on' : 'Word Quest\'s walk: the explorer steps on one stop, as a right answer does', pass, JSON.stringify(seen.map(s => s.at)));
  }
  await open('landmark');
  {
    const seen = await walkOf('landmark', reduced ? 2000 : 4500);
    const there = seen.filter(s => s.at === rules.STOPS);
    ok(
      `Word Quest's landmark: the explorer reaches it at stop ${rules.STOPS}`,
      there.length > 0 && there.every(s => /at the landmark/.test(s.label)) && (reduced || seen.some(s => s.at === rules.STOPS - 1)),
      JSON.stringify(seen.map(s => [s.at, s.label]))
    );
  }
  await open('stars');
  {
    // the loop's last frame (where Reduce Motion holds it)
    await page.waitForSelector(`${at('howto-stars')}[data-frame="4"]`, { timeout: 8000 }).catch(() => {});
    const bands = await page.$$eval(at('howto-band'), els => els.map(e => ({ stars: Number(e.dataset.stars), questions: e.dataset.questions, shown: /shown/.test(e.dataset.state ?? ''), said: e.textContent.trim() })));
    const want = Object.entries(rules.stars).map(([stars, qs]) => ({ stars: Number(stars), questions: qs.join(',') })).sort((a, b) => b.stars - a.stars);
    const wrong = want.filter((w, i) => bands[i]?.stars !== w.stars || bands[i]?.questions !== w.questions || !w.questions.split(',').every(q => bands[i].said.includes(q)));
    ok('Word Quest\'s stars: a row for each band of trip lengths, as tripStars gives them, all shown at the loop\'s end', wrong.length === 0 && bands.length === want.length && bands.every(b => b.shown), JSON.stringify(bands));
  }
}

// ── Comma Train's (GAME-18d) ──────────────────────────────────────────────
// The three ways against commaRules (one right, two wrong), the page's
// commas a tap at a time to the right ones, the tickets and the new car
// against rounds.ts's ticketsFor and cars.ts's TICKETS_PER_CAR, and the two
// lines against the power-up key's (GAME-17).
if (wants('comma')) {
  await openStart('Comma Train');
  const steps = await page.evaluate(async () => (await import('/src/apps/reading/games/CommaTrain/TrainHowTo.tsx')).TRAIN_HOW_TO.map(s => ({ id: s.id, line: s.line })));
  const rules = await page.evaluate(async () => {
    const how = await import('/src/apps/reading/games/CommaTrain/TrainHowTo.tsx');
    const c = await import('/src/apps/reading/games/CommaTrain/commaRules.ts');
    const { ticketsFor } = await import('/src/apps/reading/games/CommaTrain/rounds.ts');
    const { TICKETS_PER_CAR } = await import('/src/apps/reading/games/CommaTrain/cars.ts');
    const { TRAIN_KEY } = await import('/src/apps/reading/games/CommaTrain/trainKey.tsx');
    const list = c.parseList(how.DEMO_MARKED);
    window.__mistake = text => c.mistakeOf(list, c.commasOf(text).commas, 'needed');
    return { right: c.rightCommas(list).join(','), first: ticketsFor(1), second: ticketsFor(2), perCar: TICKETS_PER_CAR, key: Object.fromEntries(TRAIN_KEY.map(r => [r.id, r.line])) };
  });
  const lineOf = id => steps.find(s => s.id === id)?.line;
  const off = [['tickets', 'ticket'], ['car', 'car']].filter(([step, key]) => lineOf(step) !== rules.key[key]).map(([step]) => step);
  ok('Comma Train: the tickets\' and the new car\'s steps say their line in the power-up key', off.length === 0, off.join(', '));

  await page.click(at('train-go'));
  await begin();
  const open = async id => {
    await (await page.$$(at('howto-section')))[steps.findIndex(s => s.id === id)].click();
    await page.waitForSelector(`[data-shot="howto-${id}"]`, { timeout: 5000 }).catch(() => {});
  };
  /** Each frame of a step: its stage's data, and what it shows. */
  const framesOf = (id, ms) =>
    page.evaluate(
      async (id, ms) => {
        const seen = [];
        const end = performance.now() + ms;
        let last = null;
        while (performance.now() < end) {
          const stage = document.querySelector(`[data-shot="howto-${id}"]`);
          if (stage && stage.dataset.frame !== last) {
            last = stage.dataset.frame;
            const options = [...stage.querySelectorAll('[data-shot="howto-option"]')].map(o => ({ text: o.textContent.trim(), state: o.dataset.state ?? '', wrong: window.__mistake(o.textContent.trim()) !== null }));
            seen.push({ ...stage.dataset, options, why: !!stage.querySelector('[data-shot="howto-why"]'), won: stage.querySelector('[data-shot="howto-won"]')?.textContent.trim() ?? null });
          }
          await new Promise(r => setTimeout(r, 50));
        }
        return seen;
      },
      id,
      ms
    );
  const long = reduced ? 2000 : 7500;

  await open('pick');
  {
    const seen = await framesOf('pick', long);
    const all = seen.find(s => s.options.length === 3);
    const end = seen.at(-1);
    const pass = reduced
      ? seen.length === 1 && end.options.length === 1 && !end.options[0].wrong && /right/.test(end.options[0].state) && end.why
      : !!all && all.options.filter(o => !o.wrong).length === 1 && seen.some(s => s.options.length === 1 && !s.options[0].wrong && /right/.test(s.options[0].state) && s.why);
    ok('Comma Train\'s pick: three ways, one right and two wrong by its rules; the right one stays, green, with why', pass, JSON.stringify(seen.map(s => s.options.map(o => `${o.wrong ? '✗' : '✓'}${o.state}`))));
  }
  for (const id of ['tap', 'fix']) {
    await open(id);
    const seen = await framesOf(id, long);
    // one loop: from the first frame to the first solved one
    const loop = seen.slice(0, Math.max(seen.findIndex(s => s.solved), 0));
    const commas = loop.map(s => (s.commas ? s.commas.split(',').map(Number) : []));
    const solved = seen.filter(s => s.solved);
    // one comma put in or taken away at a time, ending on the right ones
    const steps1 = commas.slice(1).every((c, i) => Math.abs(c.length - commas[i].length) <= 1 && c.filter(g => !commas[i].includes(g)).length + commas[i].filter(g => !c.includes(g)).length <= 1);
    const startWrong = commas.length > 0 && commas[0].join(',') !== rules.right;
    const pass = reduced
      ? seen.length === 1 && solved.length === 1 && solved[0].commas === rules.right
      : startWrong && steps1 && solved.length > 0 && solved.every(s => s.commas === rules.right) && commas.some(c => c.join(',') === rules.right);
    ok(`Comma Train's ${id}: the commas change a tap at a time to the right ones, then it's solved`, pass, JSON.stringify(seen.map(s => (s.solved ? `solved ${s.commas}` : s.commas))));
  }
  await open('tickets');
  {
    const seen = await framesOf('tickets', reduced ? 2000 : 6000);
    const counts = [...new Set(seen.map(s => Number(s.tickets)))];
    const pass = reduced
      ? seen.length === 1 && counts.length === 1
      : counts.length >= 3 && counts[1] - counts[0] === rules.first && counts[2] - counts[1] === rules.second;
    ok(`Comma Train's tickets: a first try wins ${rules.first}, a second ${rules.second}, as rounds.ts's ticketsFor`, pass, JSON.stringify(seen.map(s => [s.tickets, s.won])));
  }
  await open('car');
  {
    const seen = await framesOf('car', reduced ? 2000 : 6000);
    const before = seen.find(s => Number(s.tickets) === rules.perCar - 1);
    const after = seen.find(s => Number(s.tickets) === 0 && s.won);
    const pass = reduced ? seen.length === 1 && !!after : !!before && !!after && Number(after.cars) === Number(before.cars) + 1;
    ok(`Comma Train's new car: the ${rules.perCar}th ticket empties the bar and a car joins the train`, pass, JSON.stringify(seen.map(s => [s.tickets, s.cars, s.won])));
  }
}

// ── Sentence Bakery's (GAME-23g) ──────────────────────────────────────────
// Each step watched through a loop, against the game's own rules.
if (['build', 'fix', 'which'].some(wants)) {
  const rules = await page.evaluate(async m => {
    const { DEMO } = await import(m);
    const { MISWRITTEN } = await import('/src/apps/reading/games/SentenceBakery/rounds.ts');
    const { FIRST_TREATS, TREATS } = await import('/src/apps/reading/games/SentenceBakery/treats.ts');
    return { demo: DEMO, wrong: Object.values(MISWRITTEN).map(f => f(DEMO)), first: FIRST_TREATS.length, treats: TREATS.map(t => t.id) };
  }, BAKERY);
  /** Each frame of a step: its stage's data, and the cookies and answers it shows. */
  const framesOf = async (way, id) => {
    await openStart('Sentence Bakery', { grade: /Kinder/, way: WAYS.indexOf(way) });
    await page.click(at('bakery-go'));
    await begin();
    const i = await page.evaluate(async (m, way, id) => (await import(m)).BAKERY_HOW_TO[way].findIndex(s => s.id === id), BAKERY, way, id);
    await (await page.$$(at('howto-section')))[i].click();
    return page.evaluate(
      async (id, ms) => {
        const seen = [];
        const end = performance.now() + ms;
        let last = null;
        while (performance.now() < end) {
          const stage = document.querySelector(`[data-shot="howto-${id}"]`);
          // what pops in this frame: a treat, or a thing with a ground of its own
          for (const a of (seen.length && stage?.getAnimations({ subtree: true })) || [])
            if (a.animationName === 'luna-pop') seen.at(-1).popped.push(getComputedStyle(a.effect.target).backgroundColor === 'rgba(0, 0, 0, 0)' && a.effect.target.tagName !== 'LI' ? 'treat' : 'shelf');
          if (stage && stage.dataset.frame !== last) {
            last = stage.dataset.frame;
            seen.push({
              ...stage.dataset,
              popped: [],
              belt: [...stage.querySelectorAll('[data-shot="bakery-belt"] [data-cookie]')].map(c => c.textContent),
              hops: [...stage.querySelectorAll('[data-shot="bakery-belt"] [data-cookie]')].findIndex(c => c.dataset.state === 'hop'),
              ways: [...stage.querySelectorAll('[data-shot="howto-way"]')].map(w => ({ text: w.textContent, state: w.dataset.state ?? '' }))
            });
          }
          await new Promise(r => setTimeout(r, 40));
        }
        return seen;
      },
      id,
      reduced ? 1200 : 7000
    );
  };
  const words = rules.demo.slice(0, -1).split(' ');
  const bare = [words[0].toLowerCase(), ...words.slice(1)];
  for (const [way, want] of [['build', words], ['fix', bare]].filter(([w]) => wants(w))) {
    const seen = await framesOf(way, 'order');
    const inOrder = seen.every(s => want.join(' ').startsWith(s.words));
    ok(`Sentence Bakery's ${way}: the words go on in the sentence's order, then they're right`, inOrder && seen.some(s => s.right && s.words === want.join(' ')) && (reduced || seen.some(s => s.words === want[0])), JSON.stringify(seen.map(s => s.words)));
  }
  if (wants('build')) {
    const seen = await framesOf('build', 'again');
    const kept = seen.find(s => s.words === words.slice(0, 2).join(' '));
    ok('… its second step: a wrong order, the words that are right stay, then it\'s right', (reduced || (Boolean(kept) && seen.some(s => s.words.split(' ').length === 4 && s.words !== words.join(' ')))) && seen.some(s => s.right && s.words === words.join(' ')), JSON.stringify(seen.map(s => s.words)));
  }
  if (wants('fix')) {
    const seen = await framesOf('fix', 'capital');
    const hops = new Set(seen.map(s => s.hops).filter(i => i >= 0));
    ok('… the capital: every cookie hops, never only the right one, then the first word gets its capital', (reduced || hops.size === words.length) && seen.some(s => s.capital && s.belt[0] === words[0]) && seen.every(s => s.capital || s.belt[0] === bare[0]), JSON.stringify(seen.map(s => [s.hops, s.belt[0]])));
  }
  if (wants('fix')) {
    const seen = await framesOf('fix', 'end');
    ok('… the end mark: the sentence\'s own', seen.some(s => s.right && s.belt.at(-1) === rules.demo.slice(-1)), JSON.stringify(seen.map(s => s.belt.join(' '))));
  }
  if (wants('which')) {
    const seen = await framesOf('which', 'pick');
    const three = seen[0]?.ways.map(w => w.text) ?? [];
    ok('… three ways: one right and two wrong by its rules, the right one green', three.filter(t => t === rules.demo).length === 1 && three.filter(t => rules.wrong.some(w => t.startsWith(w))).length >= 2 && seen.at(-1).ways.concat(seen.flatMap(s => s.ways)).some(w => w.state === 'right' && w.text === rules.demo) && !seen.some(s => s.ways.some(w => w.state === 'right' && w.text !== rules.demo)), JSON.stringify(three));
  }
  if (wants('build')) {
    const seen = await framesOf('build', 'batch');
    ok('… a batch: a treat once five are done, and not before', seen.some(s => s.treat && rules.treats.includes(s.treat)) && seen.every(s => !s.treat || s.done === '5'), JSON.stringify(seen.map(s => [s.done, s.treat])));
  }
  if (wants('build')) {
    // its picture, before the steps: cookies that roll, turning as they go, and don't bob (GAME-23h)
    await openStart('Sentence Bakery', { grade: /Kinder/, way: 0 });
    await page.click(at('bakery-go'));
    await page.waitForSelector(at('howto-begin'));
    const moves = await page.evaluate(() => {
      const page = document.querySelector('[data-shot="howto-opening"]');
      return page.getAnimations({ subtree: true }).map(a => a.animationName).sort().join();
    });
    ok('… its picture: three cookies roll along the belt, and stand still under Reduce Motion', moves === (reduced ? '' : 'luna-ride,luna-ride,luna-ride,luna-turn,luna-turn,luna-turn'), moves);
  }
  if (wants('build')) {
    const seen = await framesOf('build', 'case');
    // the shelf popping with it showed as a pale frame round the place (GAME-23h)
    const popped = [...new Set(seen.flatMap(s => s.popped))].join();
    ok('… it lands in the case with a pop, and the shelf it stands on stays still', popped === (reduced ? '' : 'treat'), popped);
    const counts = seen.map(s => Number(s.baked));
    ok(`… the case: the ${rules.first} it starts with, then one more`, counts.includes(rules.first + 1) && (reduced || counts.includes(rules.first)), counts.join(', '));
  }
}

await browser.close();
const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
