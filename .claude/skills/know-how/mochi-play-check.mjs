#!/usr/bin/env node
// Does Mochi's Hide & Seek play as GAME-22 says? In a browser, as a child would:
//
//   node .claude/skills/know-how/mochi-play-check.mjs [port=5199] [only=<part>,<part>]
//
// Needs Vite on the port. Its parts run side by side, each page with a fresh
// save. `npm run check` runs it in two (scripts/check.mjs):
// - start: every grade has all six levels, its own first one and 20 picked;
//   another grade's say whose they are; one or more can be picked, and none can't start; every pick is
//   said, and kept for that grade alone after a reload; Start opens how to
//   play, with the picked levels' steps only;
// - deal (the rules, no play): every mix of the levels at every grade, at 10, 20 and
//   30: the levels as often as each other, nothing twice, three places a round
//   of which one is right and none is true of the picture too, level 5 half and
//   half; without level 5 the rest deal as before; sentences with this week's
//   words come first;
// - places (levels 1 and 2), words (3), steps (4), here (5), story (6): what to do is said
//   the first round a level comes up and not again; the sentences to read are
//   never said before their speaker is tapped or the round is solved; a miss is
//   marked with a cross, says why, on screen and by Luna, and can't be picked
//   again; nothing points at the right one before the third miss; solved, the
//   sentence is read, and "Next" waits;
//   words: each kind of word has its reason, and none names the preposition;
//   steps: the tracker says which step it is; step 2's misses start again at
//   none; each step's third miss shows that step's answer;
//   here: a miss doesn't say the answer;
//   story: its question is said every round, the story never; another of its
//   prepositions has its own reason, and the sentence that answers is read;
// - tiles (GAME-28), levels 3, 4 and 6: at rest no word has a tile; a mouse, a
//   finger and the keyboard each bring one up, and only one; its neighbours
//   slide there, and no word changes line; no tile is over another word; a tap
//   on a word's first or last letter is that word's; Reduce Motion doesn't slide;
// - friends: the rules (none twice before all are met, a seasonal one only in
//   its season); someone waits after every tenth question and not before, taps
//   out, is in the club at once and after a reload; a play left part-way keeps
//   them; one not met is a plain shape with no name; all 20 with unlock all;
//   the progress reset empties it. The start page's farm has the newest first,
//   then shapes of some still to meet. They hide in a bush, a box or a tent, by
//   chance, none twice in a play; the place at the end of the paw prints, on
//   the button and in the picture is the same one; and every friend's drawing
//   fits in the picture of every place;
// - plays: a whole play at each grade: 10, 20 and 30 questions bring 1, 2 and 3
//   friends, every picked level comes up, nothing comes twice;
// - end: how many were right the first time, the friends, the sentences to look
//   at again; "Play again" keeps the picks, "Change levels" goes back;
// - timer: 1st and 2nd have the countdown, full again at level 4's next step
//   and gone once it runs out, which costs the star;
// - still: under Reduce Motion nothing keeps moving;
// - wide, upright (the iPad sizes) and phone: the start page, the club, how to play,
//   each level as it opens, after a miss and solved, a friend out and the end
//   page all stay inside their place; every sentence fits at levels 3 and 4,
//   every story at 6, and the longest at 1, 2 and 5.
// What Luna is asked to say is logged and ends at once (mochi-page.mjs), so it's
// silent and quick. What's right is read from the game's own round.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { at, mochiPage } from './mochi-page.mjs';

const args = process.argv.slice(2);
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const only = args.find(a => a.startsWith('only='))?.slice(5);
const wait = ms => new Promise(r => setTimeout(r, ms));
/** The levels Alex picked for each grade (2026-12-25). */
const LEVELS = { grade1: [1, 2], grade2: [1, 2, 3], grade34: [3, 4, 5, 6] };
const SIZES = [[1180, 820], [1024, 768], [820, 1180], [768, 1024], [744, 1133], [390, 844, true]];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// a style or import error keeps the whole game from loading: say so at once
const probe = await fetch(`http://localhost:${port}/src/apps/reading/games/index.ts`).catch(() => null);
if (!probe?.ok) throw new Error(`Vite on ${port} can't serve the game; its log says why`);

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
});
const open = (report, options) => mochiPage(browser, port, report, options);
const each = (report, jobs) =>
  Promise.all(Object.entries(jobs).map(([name, job]) => job().catch(e => report(false, `${name} stopped: ${e.message.split('\n')[0]}`))));

/** What every level keeps to: a round from its opening to solved, with `misses` misses first. */
async function round(g, report, name, { misses = 1, first = false } = {}) {
  const r = await g.now();
  // level 2's other places are only pictures: a miss may say where Mochi is in one
  const toRead = r.level === 1 || r.level === 6 ? r.texts : [r.text];
  const saidBefore = async what => {
    const says = await g.says();
    const read = says.filter(s => toRead.some(t => s.includes(t)));
    report(read.length === 0, `${name}: ${what}, no sentence has been read out`, read);
    return says;
  };
  if (first) report(await g.heard({ 1: 'Where is Mochi hiding?', 2: 'Which picture is it?', 3: 'Tap the preposition.', 4: 'First, tap the preposition.', 5: 'Is this word a preposition here?', 6: 'Read the little story.' }[r.level], 3000), `${name}: what to do is said as it opens`);
  await saidBefore('as it opens');
  const reveals = await g.page.evaluate(async () => (await window.__mod('/src/apps/reading/engine/luna.ts')).GENERAL.reveal.map(l => l.text));
  for (let n = 1; n <= misses; n += 1) {
    await g.forget();
    const i = await g.miss();
    const tiles = await g.tiles();
    const said = await g.text('mochi-said');
    report(tiles[i].state.includes('wrong') && tiles[i].off, `${name}: miss ${n} stays marked and can't be picked again`, tiles[i]);
    const says = await saidBefore(`after miss ${n}`);
    // Luna's line names no word ("That word …"); the screen's puts the word in its place
    const why = said?.replace(/^“.+?” /, '').replace(' Tap the one with the dashed edge.', '');
    // from the third on Luna says to look at the one that shows (FB-2)
    report(Boolean(why) && says.some(s => (n < 3 ? s.includes(why) : reveals.some(r => s.includes(r)))), `${name}: miss ${n} says why, on screen${n < 3 ? ' and aloud' : ''}`, { said, says });
    const glows = tiles.map((t, j) => (t.state.includes('revealed') ? j : -1)).filter(j => j >= 0);
    report(n < 3 ? glows.length === 0 : same(glows, [r.right]), `${name}: ${n < 3 ? `nothing points at the answer after miss ${n}` : 'the third miss shows the right one'}`, glows);
    await g.tapTile(i);
    await g.settled();
    report((await g.tiles()).filter(t => t.state.includes('wrong')).length === n, `${name}: tapping it again counts for nothing`);
  }
  return r;
}
/** Solved: the sentence is read, why is on screen, and it waits for "Next". */
async function solved(g, report, name, r) {
  report(await g.heard(r.text, 3000), `${name}: solved, the sentence is read`);
  report(await g.page.$eval(at('mochi-said'), e => e.dataset.tone === 'right').catch(() => false), `${name}: solved, a line says what the word tells`, await g.text('mochi-said'));
  await wait(1500);
  report((await g.now())?.text === r.text && (await g.has('mochi-next')), `${name}: solved, it waits for "Next"`);
}

const PARTS = {
  async start(report) {
    const levels = g => g.page.$$eval(at('mochi-level'), e => e.map(b => ({ level: Number(b.dataset.level), on: b.getAttribute('aria-pressed') === 'true', whose: b.textContent.match(/^Level \d(.+ grade)$/)?.[1], back: b.dataset.variant === 'quiet' })));
    const all = [1, 2, 3, 4, 5, 6];
    const WHOSE = { 1: '1st & 2nd grade', 2: '1st & 2nd grade', 3: '2nd to 4th grade', 4: '3rd & 4th grade', 5: '3rd & 4th grade', 6: '3rd & 4th grade' };
    const size = g => g.page.$eval(`${at('mochi-size')}[aria-pressed="true"]`, e => Number(e.textContent.slice(0, 2)));
    const tap = (g, shot, i) => g.page.evaluate((s, i) => document.querySelectorAll(s)[i].click(), at(shot), i);
    await each(report, Object.fromEntries(Object.entries(LEVELS).map(([grade, want]) => [grade, async () => {
      const g = await open(report, { grade });
      const shown = await levels(g);
      report(same(shown.map(l => l.level), all), `${grade}: all six levels are there`, shown);
      report(shown.every(l => (want.includes(l.level) ? !l.back && !l.whose : l.back && l.whose === WHOSE[l.level])), `${grade}: the others stand back and say whose they are; ${want.join(', ')} don't`, shown);
      report(same(shown.filter(l => l.on).map(l => l.level), [want[0]]) && (await size(g)) === 20, `${grade}: its first level and 20 are picked`, shown);
      // one example, and no list of the answers (Alex, 2026-12-29)
      const about = await g.page.$eval(`${at('mochi-start')} section`, e => e.textContent);
      report(about.includes('Mochi is under the chair.') && !/\b(behind|in front of|next to|between|above)\b/.test(about), `${grade}: the start page shows one preposition, not the rest`, about);

      // the first off: nothing to start
      await tap(g, 'mochi-level', want[0] - 1);
      const go = () => g.page.$eval(at('mochi-go'), e => ({ off: e.disabled, says: e.textContent.trim() }));
      report((await go()).off && /Pick a level/.test((await go()).says) && (await g.heard('Pick a level to play')), `${grade}: with none picked there's nothing to start, and it says so`, await go());
      for (const level of all) {
        await g.forget();
        await tap(g, 'mochi-level', level - 1);
        report(await g.heard(`Level ${['one', 'two', 'three', 'four', 'five', 'six'][level - 1]}.`), `${grade}: level ${level} is said when it's picked`);
      }
      for (const [i, says] of [[0, 'Ten questions'], [1, 'Twenty questions'], [2, 'Thirty questions']]) {
        await tap(g, 'mochi-size', i);
        report(await g.heard(says), `${grade}: "${says}" is said when it's picked`);
      }
      await g.enter();
      report((await levels(g)).every(l => l.on) && (await size(g)) === 30, `${grade}: every level and 30 are kept after a reload`, await levels(g));
      report(same(Object.keys((await g.save()).picks), [grade]), `${grade}: … for this grade alone`, (await g.save()).picks);

      // how to play: the picked levels' steps only
      await tap(g, 'mochi-level', 4);
      await tap(g, 'mochi-level', 5);
      await g.tap('mochi-go');
      await g.page.waitForSelector(at('howto-begin'));
      await g.tap('howto-begin');
      const steps = [];
      for (let i = 0; i < 12 && (await g.has('howto-stage')); i += 1) {
        steps.push(await g.page.$eval(at('howto-stage'), e => e.dataset.howto));
        await g.tap('howto-next');
        await wait(150);
      }
      report(same(steps, ['what', ...[1, 2, 3, 4].map(l => `level-${l}`), 'paws', 'club']), `${grade}: how to play has the picked levels' steps only`, steps);
      report(await g.page.waitForSelector(at('mochi-round'), { timeout: 5000 }).then(() => true, () => false), `${grade}: … and then the first question`);
      await g.close();
    }])));
  },

  async deal(report) {
    const g = await open(report);
    const bad = await g.page.evaluate(async () => {
      const R = await window.__mod('/src/apps/reading/games/HideAndSeek/rounds.ts');
      const D = await window.__mod('/src/data/hideAndSeek.ts');
      const wrong = [];
      let deals = 0;
      const mixes = levels => levels.reduce((all, l) => [...all, ...all.map(m => [...m, l])], [[]]).filter(m => m.length);
      const check = (grade, levels, size) => {
        const rounds = R.dealHunt(grade, { levels, size });
        const name = `${grade}, levels ${levels}, ${size}`;
        deals += 1;
        if (rounds.length !== size) wrong.push(`${name}: ${rounds.length} rounds`);
        const count = levels.map(l => rounds.filter(r => r.level === l).length);
        if (Math.max(...count) - Math.min(...count) > 1) wrong.push(`${name}: levels ${count}`);
        const keys = rounds.map(r => (r.spot ? `${r.spot.thing}-${r.spot.place}` : (r.sentence ?? r.here ?? r.asked.story).text));
        if (new Set(keys).size !== size) wrong.push(`${name}: something comes twice`);
        for (const r of rounds) {
          if (r.level <= 2) {
            const others = r.places.filter(p => p !== r.spot.place);
            if (r.places.length !== 3 || others.length !== 2 || new Set(r.places).size !== 3) wrong.push(`${name}: places ${r.places}`);
            if (others.some(o => D.CLASH.some(c => c.includes(o) && c.includes(r.spot.place)))) wrong.push(`${name}: ${others} could be ${r.spot.place} too`);
            if (others.some(o => !D.THINGS[r.spot.thing].places.includes(o))) wrong.push(`${name}: no picture of ${others}`);
            if (r.spot.thing === D.DEMO_THING) wrong.push(`${name}: how to play's own thing`);
          }
          if (r.sentence && !(grade === 'grade34' ? D.GRADE34_SENTENCES : D.GRADE2_SENTENCES).includes(r.sentence)) wrong.push(`${name}: another grade's sentence`);
        }
        const here = rounds.filter(r => r.here);
        const are = here.filter(r => !r.here.why).length;
        if (Math.abs(are - (here.length - are)) > 1) wrong.push(`${name}: ${are} of ${here.length} are prepositions`);
      };
      for (const grade of Object.keys(R.GRADE_LEVELS))
        for (const mix of mixes(R.LEVELS)) for (const size of R.SIZES) for (let i = 0; i < 6; i += 1) check(grade, mix, size);
      return { wrong: [...new Set(wrong)], deals };
    });
    report(bad.wrong.length === 0 && bad.deals > 400, `${bad.deals} plays dealt, every mix of the levels at every grade, at 10, 20 and 30: the levels even, nothing twice, two wrong places that aren't true too`, bad.wrong.slice(0, 6));

    // level 6 alone, 20 at a time: six plays in a row with no story coming back,
    // and then its other question (Alex, 2027-01-01: "enough stories where they
    // won't be running into the same ones")
    const row = await g.page.evaluate(async () => {
      const R = await window.__mod('/src/apps/reading/games/HideAndSeek/rounds.ts');
      const { forgetDecks } = await window.__mod('/src/apps/reading/engine/deck.ts');
      forgetDecks();
      const play = () => R.dealHunt('grade34', { levels: [6], size: 20 }).map(r => r.asked);
      const first = Array.from({ length: 6 }, play).flat();
      const again = play();
      return { stories: new Set(first.map(a => a.story.text)).size, other: again.filter(a => first.some(f => f.story === a.story && f.ask.text !== a.ask.text)).length };
    });
    report(row.stories === 120 && row.other === 20, 'level 6: six plays of 20 with no story twice, and then each has its other question', row);

    // level 5 may come out (Alex): a save that has it picked still starts
    const without = await g.page.evaluate(async () => {
      const R = await window.__mod('/src/apps/reading/games/HideAndSeek/rounds.ts');
      const S = await window.__mod('/src/apps/reading/games/HideAndSeek/save.ts');
      const had = R.GRADE_LEVELS.grade34;
      R.GRADE_LEVELS.grade34 = [3, 4];
      R.LEVELS.splice(4, 1);
      const picked = S.setupOf({ levels: [4, 5], size: 10 }, 'grade34');
      const alone = S.setupOf({ levels: [5], size: 10 }, 'grade34');
      const dealt = R.dealHunt('grade34', picked).map(r => r.level);
      R.GRADE_LEVELS.grade34 = had;
      R.LEVELS.splice(4, 0, 5);
      return { picked: picked.levels, alone: alone.levels, dealt: [...new Set(dealt)] };
    });
    report(same(without, { picked: [4], alone: [3], dealt: [4] }), 'with level 5 taken out, a save that had it picked still starts, on the rest', without);

    // five plays of 20 in a row before anything comes again (Alex, 2026-12-29); the pictures last four
    const again = await g.page.evaluate(async () => {
      const R = await window.__mod('/src/apps/reading/games/HideAndSeek/rounds.ts');
      const { storageService } = await window.__mod('/src/utils/storage.ts');
      const out = [];
      for (const grade of Object.keys(R.GRADE_LEVELS)) for (const level of R.LEVELS) {
        storageService.resetProgress();
        const seen = [];
        for (let play = 0; play < (level <= 2 || level === 6 ? 4 : 5); play += 1) for (const r of R.dealHunt(grade, { levels: [level], size: 20 })) seen.push(r.spot ? R.spotKey(r.spot) : r.asked ? r.asked.ask.text + r.asked.story.text : (r.sentence ?? r.here).text);
        if (new Set(seen).size < seen.length) out.push(`${grade}, level ${level}: ${seen.length - new Set(seen).size} came again`);
      }
      return out;
    });
    report(again.length === 0, 'nothing comes again for five plays of 20 at levels 3 to 5, and four at 1, 2 and 6', again);

    // this week's words (CUR-9): the sentences with one come first, at levels 3 and 4
    const week = await g.page.evaluate(async () => {
      const R = await window.__mod('/src/apps/reading/games/HideAndSeek/rounds.ts');
      const D = await window.__mod('/src/data/hideAndSeek.ts');
      const { storageService } = await window.__mod('/src/utils/storage.ts');
      const words = ['cat', 'dog', 'rain'];
      storageService.updateSettings({ weekWords: words });
      const has = s => words.some(w => new RegExp(`\\b${w}(?:e?s)?\\b`, 'i').test(s.text));
      const want = D.GRADE2_SENTENCES.filter(has).map(s => s.text);
      const first = R.dealHunt('grade2', { levels: [3], size: 20 }).slice(0, want.length).map(r => r.sentence.text);
      storageService.updateSettings({ weekWords: [] });
      return { want: want.sort(), first: first.sort() };
    });
    report(week.want.length > 0 && same(week.want, week.first), 'the sentences with this week\'s words come first', week);
    await g.close();
  },

  async places(report) {
    await each(report, Object.fromEntries([1, 2].map(level => [`level ${level}`, async () => {
      const g = await open(report, { grade: 'grade1', picks: { levels: [level], size: 10 } });
      await g.start();
      let r = await round(g, report, `level ${level}`, { misses: 2, first: true });
      // a speaker reads its own sentence, and picks nothing
      await g.forget();
      await g.tap('mochi-hear');
      const reads = level === 1 ? r.texts[0] : r.text;
      report(await g.heard(reads), `level ${level}: a speaker reads its sentence`, await g.says());
      report(!(await g.now()).solved, `level ${level}: … and picks nothing`);
      await g.forget();
      report(await g.solve(), `level ${level}: solved after two misses`);
      await solved(g, report, `level ${level}`, r);
      report((await g.paws()).slice(0, 2).join() === 'done,', `level ${level}: its paw print is the pale one, for more than one try`, await g.paws());
      await g.forget();
      await g.next();
      r = await g.now();
      await wait(900);
      report((await g.says()).length === 0, `level ${level}: what to do isn't said again the next round`, await g.says());
      await g.solve();
      report((await g.paws())[1] === 'first', `level ${level}: found the first time, its paw print is green`, await g.paws());
      await g.close();
    }])));
  },

  async tiles(report) {
    const read = g => g.page.evaluate(() => window.__tapWords(document.querySelector('[data-shot="mochi-round"]')));
    const one = async (level, width, height) => {
      const name = `level ${level} at ${width}×${height}`;
      const g = await open(report, { grade: 'grade34', width, height, picks: { levels: [level], size: 10 }, stopClock: true });
      await g.start();
      await g.page.mouse.move(2, 2);
      await wait(600);
      const rest = await read(g);
      const texts = rest.words.map(w => w.text);
      report(rest.words.length > 5 && rest.words.every(w => !w.up), `${name}: at rest no word has a tile`, rest.words.filter(w => w.up).map(w => w.text));
      report(rest.words.every(w => w.mine), `${name}: a tap on a word's first or last letter is its own`, rest.words.filter(w => !w.mine).map(w => w.text));
      const bad = [];
      for (let i = 0; i < texts.length; i += 1) {
        const { letters } = (await read(g)).words[i];
        await g.page.mouse.move((letters.left + letters.right) / 2, (letters.top + letters.bottom) / 2);
        await wait(470);
        const now = await read(g);
        if (now.words.filter(w => w.up).map(w => w.text).join() !== texts[i] || !now.words[i].up) bad.push(`${texts[i]}: up are ${now.words.filter(w => w.up).map(w => w.text)}`);
        if (now.words.some((w, j) => w.line !== rest.words[j].line)) bad.push(`${texts[i]}: a word changed line`);
        if (now.words.some(w => !w.mine)) bad.push(`${texts[i]}: a tap goes to another word`);
        bad.push(...now.clash);
      }
      report(bad.length === 0, `${name}: the mouse brings up each word's own tile, clear of the others, and none changes line`, bad.slice(0, 5));
      // the second word's tile: its neighbours slide there, they don't jump
      await g.page.mouse.move(2, 2);
      await wait(600);
      const slide = await g.page.evaluate(async () => {
        const words = [...document.querySelectorAll('[data-shot="mochi-word"]')];
        const r = words[1].getBoundingClientRect();
        const seen = [];
        const left = () => words[0].getBoundingClientRect().left;
        const from = left();
        words[1].dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch', clientX: r.left + 5, clientY: r.top + 5 }));
        const t0 = performance.now();
        while (performance.now() - t0 < 600) {
          await new Promise(requestAnimationFrame);
          seen.push(left());
        }
        return { from, to: left(), between: new Set(seen.map(x => Math.round(x * 4)).filter(x => x < Math.round(from * 4) && x > Math.round(left() * 4))).size };
      });
      report(slide.to < slide.from - 5 && slide.between >= 3, `${name}: its neighbours slide apart`, slide);
      // found and wrong ones keep their tiles, clear of each other
      for (let n = 0; n < 3; n += 1) await g.miss();
      await wait(500);
      report((await read(g)).clash.length === 0, `${name}: three misses stand clear of each other`, (await read(g)).clash);
      await g.solve();
      await wait(600);
      const solved = await read(g);
      report(solved.clash.length === 0 && solved.words.every((w, i) => w.line === rest.words[i].line), `${name}: solved, its phrase too, and no word has changed line`, solved.clash);
      await g.close();
    };
    await each(report, Object.fromEntries([3, 4, 6].flatMap(l => [[1024, 768], [744, 1133]].map(([w, h]) => [`level ${l} at ${w}×${h}`, () => one(l, w, h)]))));
    const g = await open(report, { grade: 'grade34', picks: { levels: [3], size: 10 }, stopClock: true });
    await g.start();
    await wait(400);
    const ups = async () => (await read(g)).words.flatMap((w, i) => (w.up ? [i] : []));
    // a finger: up while it's down
    const { letters } = (await read(g)).words[2];
    const cdp = await g.page.createCDPSession();
    const right = (await g.now()).right;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: letters.left + 4, y: letters.top + 8 }] });
    await wait(400);
    report(same(await ups(), [2]), 'a finger on a word brings its tile up', await ups());
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await wait(400);
    report(same(await ups(), []), '… and it goes when the finger does', await ups());
    await g.page.focus(at('mochi-hear'));
    await g.page.keyboard.press('Tab');
    await wait(400);
    report(same(await ups(), [0]), 'so does the keyboard', { up: await ups(), right });
    await g.page.evaluate(() => document.documentElement.toggleAttribute('data-reduced-motion', true));
    const still = await g.page.evaluate(async () => {
      const w = document.querySelectorAll('[data-shot="mochi-word"]');
      document.activeElement.blur();
      await new Promise(go => setTimeout(go, 300));
      const from = w[0].getBoundingClientRect().left;
      w[1].dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
      await new Promise(go => requestAnimationFrame(() => requestAnimationFrame(go)));
      const soon = w[0].getBoundingClientRect().left;
      await new Promise(go => setTimeout(go, 500));
      return { from, soon, end: w[0].getBoundingClientRect().left };
    });
    report(Math.abs(still.soon - still.end) < 0.5 && still.end < still.from, 'under Reduce Motion the room is there at once', still);
    await g.close();
  },
  async words(report) {
    // one sentence for each kind of word, found by the check, and every word but the preposition tapped
    const g0 = await open(report);
    const picks = await g0.page.evaluate(async () => {
      const D = await window.__mod('/src/data/hideAndSeek.ts');
      const left = new Set([...D.GRADE2_SENTENCES, ...D.GRADE34_SENTENCES].flatMap(s => s.words.filter((_, i) => i !== s.prep).map(w => w.tag)));
      const all = [...left];
      const texts = [];
      for (const s of D.GRADE34_SENTENCES) {
        const has = s.words.filter((w, i) => i !== s.prep && left.has(w.tag));
        if (has.length) texts.push(s.text);
        has.forEach(w => left.delete(w.tag));
      }
      return { all, left: [...left], texts };
    });
    await g0.close();
    report(picks.left.length === 0, `sentences with every kind of word there is (${picks.all.join(', ')})`, picks.left);
    const met = new Set();
    await each(report, Object.fromEntries(picks.texts.map(text => [text, async () => {
      const g = await open(report, { grade: 'grade34', picks: { levels: [3], size: 10 }, only: [text] });
      await g.start();
      const n = (await g.now()).words.length - 1;
      const r = await round(g, report, `level 3, "${text}"`, { misses: n, first: true });
      r.words.forEach((w, i) => i !== r.prep && met.add(w.tag));
      const prep = r.words[r.prep].word.toLowerCase();
      const named = (await g.says()).filter(s => new RegExp(`\\b${prep}\\b`, 'i').test(s) && !/tells|reveal/.test(s));
      report(named.length === 0, `level 3, "${text}": no miss names the preposition`, named);
      await g.forget();
      report(await g.solve(), `level 3, "${text}": solved`);
      await solved(g, report, `level 3, "${text}"`, r);
      const tiles = await g.tiles();
      const phrase = tiles.map((t, i) => (t.state === 'found' ? i : -1)).filter(i => i >= 0);
      report(same(phrase, r.words.map((_, i) => i).filter(i => i >= r.prep && i <= r.object)) && tiles[r.prep].colour === 'blue' && /preposition/.test(tiles[r.prep].text), `level 3, "${text}": its phrase is marked, the preposition named`, tiles);
      await g.close();
    }])));
    report(picks.all.every(t => met.has(t)), 'every kind of word was tapped and gave its reason', [...met]);
  },

  async steps(report) {
    const g = await open(report, { grade: 'grade34', picks: { levels: [4], size: 10 }, only: ['During the movie, my sister ate popcorn.'].concat(await longPhrase(report)) });
    await g.start();
    const line = () => g.text('mochi-steps-line');
    report((await line()) === 'Step 1 of 2', 'level 4 opens on step 1 of 2', await line());
    let r = await round(g, report, 'level 4, step 1', { misses: 2, first: true });
    await g.forget();
    await g.tapTile(r.right);
    await g.until(() => window.__now().step === 2);
    await g.settled();
    report((await line()) === 'Step 2 of 2', '… the preposition found, step 2 of 2', await line());
    report(await g.heard('Now tap its object.'), '… and Luna says what to do now');
    const tiles = await g.tiles();
    report(tiles[r.prep].colour === 'blue' && tiles.every(t => !t.state.includes('wrong')), '… the preposition stays marked, step 1\'s misses gone', tiles);
    // step 2's own: two misses in step 1 don't make its first the third
    r = await round(g, report, 'level 4, step 2', { misses: 3 });
    await g.forget();
    await g.tapTile(r.object);
    await g.until(() => window.__now().solved && document.querySelector('[data-shot="mochi-next"]'));
    await solved(g, report, 'level 4', r);
    report((await line()) === 'Both steps done!', 'level 4: both steps done', await line());
    const end = await g.tiles();
    report(end[r.object].colour === 'purple' && /object/.test(end[r.object].text) && end[r.prep].colour === 'blue', 'level 4: the preposition and its object each in their own color, and named', end);
    await g.close();

    // step 2's reasons: a word before the preposition, one that leads up to the object, one after the phrase
    const h = await open(report, { grade: 'grade34', picks: { levels: [4], size: 10 } });
    const reasons = await h.page.evaluate(async () => {
      const D = await window.__mod('/src/data/hideAndSeek.ts');
      const L = await window.__mod('/src/apps/reading/games/HideAndSeek/lines.ts');
      const missing = new Set();
      for (const s of [...D.GRADE2_SENTENCES, ...D.GRADE34_SENTENCES]) s.words.forEach((w, i) => {
        if (i !== s.prep && !L.NOT_PREPOSITION[w.tag]) missing.add(`step 1 ${w.tag}`);
        if (i > s.prep && i < s.object && !L.LEADS_UP[w.tag]) missing.add(`step 2 ${w.tag}`);
      });
      return [...missing];
    });
    report(reasons.length === 0, 'both steps have a reason for every word that can be tapped', reasons);
    await h.close();
  },

  async here(report) {
    const g = await open(report, { grade: 'grade34', picks: { levels: [5], size: 10 } });
    await g.start();
    const seen = new Set();
    for (let i = 0; i < 6; i += 1) {
      const r = await round(g, report, `level 5, "${(await g.now()).text}"`, { misses: 1, first: i === 0 });
      const tells = (await g.says()).filter(s => /it is (not )?a preposition/.test(s));
      report(tells.length === 0, 'level 5: a miss doesn\'t say the answer', tells);
      await g.forget();
      await g.solve();
      seen.add(r.why ?? 'is');
      if (i < 2) await solved(g, report, 'level 5', r);
      const marks = await g.page.$$eval(at('mochi-mark'), e => e.map(m => m.dataset.part));
      report(same(marks, [r.why ? 'asked' : 'prep']), `level 5: the word is marked as a preposition only where it is one`, { marks, why: r.why });
      await g.next();
    }
    report(seen.has('is') && seen.size > 1, 'level 5: some are and some aren\'t', [...seen]);
    await g.close();
  },

  async story(report) {
    const g = await open(report, { grade: 'grade34', picks: { levels: [6], size: 10 } });
    await g.start();
    let other = 0;
    for (let i = 0; i < 4; i += 1) {
      const name = `level 6, "${(await g.now()).ask}"`;
      report(await g.heard((await g.now()).ask, 3000), `${name}: the question is said`, await g.says());
      if (i) report(!(await g.says()).includes('Read the little story.'), `${name}: … without what to do again`);
      // from the third miss on Luna points at the answer instead of saying why
      const misses = i === 3 ? 3 : 1;
      const r = await round(g, report, name, { misses, first: i === 0 });
      // another of its prepositions, told apart from a word that isn't one
      const wrongPrep = r.words.findIndex((w, j) => w.tag === 'prep' && j !== r.prep);
      if (misses === 1 && !(await g.tiles())[wrongPrep].state.includes('wrong')) {
        await g.forget();
        await g.tapTile(wrongPrep);
        report(await g.heard('tells about another part of the story', 3000), `${name}: another preposition has its own reason`, await g.says());
        await g.settled();
        other += 1;
      }
      await g.forget();
      await g.solve();
      await solved(g, report, name, r);
      const says = await g.says();
      report(!says.some(s => s.includes(r.texts[0])), `${name}: … and not the whole story`, says);
      const found = (await g.tiles()).map((t, j) => (t.state === 'found' ? j : -1)).filter(j => j >= 0);
      report(same(found, r.words.map((_, j) => j).filter(j => j >= r.prep && j <= r.object)), `${name}: its phrase is marked, and no other`, found);
      await g.forget();
      await g.next();
    }
    report(other > 0, 'level 6: another preposition was tapped', other);
    await g.forget();
    const r = await g.now();
    await g.tap('mochi-hear');
    report(await g.heard(r.texts[0]), 'level 6: its speaker reads the whole story', await g.says());
    await g.close();
  },

  async friends(report) {
    const g = await open(report, { grade: 'grade1', picks: { levels: [1, 2], size: 20 }, club: { waffles: 1 }, date: '2027-01-15T10:00:00', stopClock: true });
    const rules = await g.page.evaluate(async () => {
      const F = await window.__mod('/src/apps/reading/games/HideAndSeek/friends.ts');
      const wrong = [];
      for (const [month, season] of [[0, 'winter'], [3, 'spring'], [6, 'summer'], [9, 'fall']]) {
        const date = new Date(2027, month, 15);
        const can = F.FRIENDS.filter(f => !f.season || f.season === season).length;
        for (let t = 0; t < 40; t += 1) {
          let club = {};
          for (let i = 0; i < can * 2; i += 1) {
            const f = F.nextFriend(club, date);
            if (f.season && f.season !== season) wrong.push(`${f.name} in ${season}`);
            if (i < can && club[f.id]) wrong.push(`${f.name} twice before all are met`);
            club = F.withFriend(club, f.id);
          }
          if (Object.values(club).some(n => n !== 2)) wrong.push('someone came a third time before the rest came twice');
        }
      }
      const seasons = Object.values(Object.groupBy(F.FRIENDS.filter(f => f.season), f => f.season)).map(f => f.length);
      return { wrong: [...new Set(wrong)], all: F.FRIENDS.length, seasons };
    });
    const hides = await g.page.evaluate(async () => {
      const { dealHunt, HIDEOUTS } = await window.__mod('/src/apps/reading/games/HideAndSeek/rounds.ts');
      const { hideoutArt } = await window.__mod('/src/apps/reading/games/HideAndSeek/Mochi/scene.ts');
      const { friendArt } = await window.__mod('/src/apps/reading/games/HideAndSeek/Mochi/friendArt.ts');
      const { FRIENDS } = await window.__mod('/src/apps/reading/games/HideAndSeek/friends.ts');
      const wrong = [];
      const first = Object.fromEntries(HIDEOUTS.map(h => [h, 0]));
      for (let t = 0; t < 300; t += 1) {
        const size = [10, 20, 30][t % 3];
        const { hideouts } = dealHunt('grade1', { levels: [1], size })[0].hunt;
        if (hideouts.length !== size / 10 || new Set(hideouts).size !== hideouts.length) wrong.push(`${size} questions: ${hideouts.join(', ')}`);
        first[hideouts[0]] += 1;
      }
      // each friend's drawing, out of each place, against the picture's own edges
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '60 0 280 312');
      svg.style.cssText = 'position:fixed;left:0;top:0;width:280px;height:312px';
      document.body.append(svg);
      const cut = [];
      for (const at of HIDEOUTS) for (const f of FRIENDS) {
        svg.innerHTML = hideoutArt(at, `<g id="who">${friendArt(f.id)}</g>`);
        for (const a of document.getAnimations()) if (svg.contains(a.effect.target)) a.finish();
        const [b, all] = [svg.querySelector('#who').getBoundingClientRect(), svg.getBoundingClientRect()];
        if (b.top < all.top || b.left < all.left || b.right > all.right) cut.push(`${f.name}, ${at}`);
      }
      svg.remove();
      return { all: [...HIDEOUTS], wrong: [...new Set(wrong)], first, cut };
    });
    report(same([...hides.all].sort(), ['box', 'bush', 'tent']) && hides.wrong.length === 0, 'a bush, a box and a tent: one for each friend, none twice in a play', hides.wrong);
    report(Object.values(hides.first).every(n => n > 60), '… each as likely to be the first', hides.first);
    report(hides.cut.length === 0, 'every friend fits in the picture of every place', hides.cut);
    report(rules.wrong.length === 0 && rules.all === 20 && same(rules.seasons, [2, 2, 2, 2]), '20 friends, 2 a season: none twice before all are met, a seasonal one only in its season', rules);

    await g.start();
    for (let i = 0; i < 9; i += 1) { await g.solve(); if (await g.has('mochi-someone')) report(false, `someone came out after ${i + 1}`); await g.next(); }
    report(Object.keys((await g.save()).club).length === 1, 'no one new before ten', (await g.save()).club);
    await g.solve();
    report((await g.has('mochi-someone')) && !(await g.has('mochi-next')), 'after ten someone is hiding, and "Next" waits for them');
    const club = Object.keys((await g.save()).club);
    report(club.length === 2, '… and is in the club already', club);
    await g.forget();
    await g.tap('mochi-someone');
    await g.page.waitForSelector(at('mochi-met'));
    const friend = await g.page.$eval(at('mochi-met'), e => ({ id: e.dataset.friend, text: e.textContent }));
    report(friend.id === club[1] && friend.id !== 'waffles' && /A new friend!/.test(friend.text), '… a tap brings them out, someone new', friend);
    report(await g.heard('It’s '), '… and Luna says who it is', await g.says());
    await g.next();
    // left part-way: the friend stays
    await g.enter();
    const farm = page => page.$$eval(at('farm-friend'), e => e.map(x => ({ id: x.dataset.friend, waiting: x.dataset.state === 'waiting', named: Boolean(x.querySelector('[aria-label]')) })));
    const stands = await farm(g.page);
    report(stands.length === 8 && same(stands.slice(0, 2).map(f => f.id), [...club].reverse()) && stands.every((f, i) => f.waiting === i > 1), 'the farm has both, the newest first, and six shapes still to meet', stands);
    report(stands.every(f => f.named !== f.waiting), '… and a shape is not named', stands);
    await g.tap('mochi-club');
    await g.page.waitForSelector(at('mochi-club-panel'));
    const places = await g.page.$$eval(at('club-friend'), e => e.map(x => ({ id: x.dataset.friend, met: x.dataset.met !== undefined, text: x.textContent })));
    report(places.length === 20 && same(places.filter(p => p.met).map(p => p.id).sort(), [...club].sort()), 'left part-way and reloaded, the club has both, of 20', places.filter(p => p.met));
    report(places.filter(p => !p.met).every(p => p.text.startsWith('?')), 'one not met yet has no name');
    await g.page.evaluate(async () => (await window.__mod('/src/utils/storage.ts')).storageService.resetProgress());
    await wait(300);
    report((await g.page.$$(`${at('club-friend')}[data-met]`)).length === 0, 'the progress reset empties the club');
    report((await farm(g.page)).every(f => f.waiting), '… and the farm');
    await g.close();

    const all = await open(report, { grade: 'grade2', unlockAll: true });
    await all.tap('mochi-club');
    await all.page.waitForSelector(at('mochi-club-panel'));
    report((await all.page.$$(`${at('club-friend')}[data-met]`)).length === 20 && !(await all.save())?.club, 'unlock everything shows all 20, and saves none', await all.save());
    await all.close();
  },

  async plays(report) {
    const play = async (grade, levels, size) => {
      const g = await open(report, { grade, picks: { levels, size }, stopClock: true });
      await g.start();
      const seen = [];
      let out = 0;
      const hid = [];
      for (let i = 0; i < size; i += 1) {
        const r = await g.now();
        seen.push(r);
        if (!(await g.solve())) return report(false, `${grade}, ${size}: question ${i + 1} solved`, r);
        if (await g.has('mochi-someone')) {
          out += 1;
          const at3 = [await g.hideout(), await g.page.$eval(`${at('mochi-someone')} ${at('mochi-hideout')}`, e => e.dataset.at)];
          await g.tap('mochi-someone');
          await g.page.waitForSelector(at('mochi-met'));
          const met = await g.page.$eval(at('mochi-comes-out'), e => ({ at: e.dataset.at, friend: e.dataset.friend }));
          hid.push(met.at);
          report(new Set([...at3, met.at]).size === 1 && met.friend === (await g.now()).friends.at(-1), `${grade}, ${size}: friend ${out} comes out of the place that was shown, the ${met.at}`, { at3, met });
          report(!(await g.hideout()), `${grade}, ${size}: … and stands where it was, at the end of the paw prints`);
        }
        if (i === size - 1) report(out === size / 10, `${grade}, ${size}: the last one brings a friend`, out);
        await g.next();
      }
      await g.page.waitForSelector(at('mochi-summary'), { timeout: 8000 });
      const name = `${grade}, levels ${levels.join(', ')}, ${size} questions`;
      report(new Set(seen.map(r => r.key ?? r.text)).size === size, `${name}: nothing comes twice`);
      report(levels.every(l => seen.some(r => r.level === l)) && seen.every(r => levels.includes(r.level)), `${name}: every picked level comes up, and no other`, seen.map(r => r.level).join(''));
      const friends = await g.page.$$eval(at('mochi-new-friend'), e => e.map(x => x.textContent));
      report(out === size / 10 && friends.length === size / 10 && new Set(friends).size === friends.length, `${name}: ${size / 10} new ${size === 10 ? 'friend' : 'friends'}`, friends);
      report(new Set(hid).size === size / 10, `${name}: no place twice`, hid);
      report((await g.text('mochi-first')) === `${size} of ${size} right the first time`, `${name}: all right the first time`, await g.text('mochi-first'));
      await g.close();
    };
    await each(report, {
      ten: () => play('grade2', [1, 2, 3], 10),
      twenty: () => play('grade1', [1, 2], 20),
      thirty: () => play('grade34', [3, 4, 5, 6], 30)
    });
  },

  async end(report) {
    const g = await open(report, { grade: 'grade2', picks: { levels: [1, 3], size: 10 }, stopClock: true });
    await g.start();
    const missed = [];
    for (let i = 0; i < 10; i += 1) {
      if (i % 4 === 1) {
        missed.push((await g.now()).text);
        await g.miss();
      }
      await g.solve();
      await g.next();
    }
    await g.page.waitForSelector(at('mochi-summary'), { timeout: 8000 });
    report((await g.text('mochi-first')) === '7 of 10 right the first time', 'the end: how many were right the first time', await g.text('mochi-first'));
    const again = await g.page.$$eval(at('mochi-again'), e => e.map(x => x.textContent));
    report(again.join('|') === missed.join('|'), 'the end: the sentences to look at again, whole', { again, missed });
    report((await g.page.$$(`${at('mochi-again')} ${at('mochi-mark')}`)).length === missed.length, 'the end: … each with its preposition marked');
    report(await g.has('mochi-club'), 'the end: the club is there to open');
    await g.tap('play-again');
    await g.page.waitForSelector(at('mochi-round'));
    await g.settled();
    report([1, 3].includes((await g.now()).level) && (await g.paws()).every(p => p === '' || p === 'now'), '"Play again" starts a new play, its paw prints empty', await g.paws());
    await g.enter();
    report(same((await g.save()).picks.grade2, { levels: [1, 3], size: 10 }), 'the picks are as they were', await g.save());
    await g.start();
    for (let i = 0; i < 10; i += 1) { await g.solve(); await g.next(); }
    await g.page.waitForSelector(at('change-setup'), { timeout: 8000 });
    await g.tap('change-setup');
    report(await g.page.waitForSelector(at('mochi-start'), { timeout: 5000 }).then(() => true, () => false), '"Change levels" goes back to the start page');
    await g.close();
  },

  async timer(report) {
    await each(report, {
      ...Object.fromEntries([['grade1', [1]], ['grade2', [3]]].map(([grade, levels]) => [grade, async () => {
        const g = await open(report, { grade, picks: { levels, size: 10 } });
        await g.start();
        await g.until(() => document.querySelector('[data-shot="countdown-pie"]'));
        const full = await g.pie();
        report(full >= 25, `${grade}: there's a countdown`, full);
        await g.skip(12000);
        await wait(400);
        report((await g.pie()) <= full - 10, `${grade}: it counts down`, await g.pie());
        await g.solve();
        await g.next();
        await g.until(() => document.querySelector('[data-shot="countdown-pie"]'));
        report((await g.pie()) >= 25, `${grade}: full again the next question`, await g.pie());
        await g.skip(61000);
        await wait(700);
        report((await g.pie()) === null && !(await g.now()).solved, `${grade}: gone once it runs out, and the question goes on`, await g.pie());
        await g.solve();
        report((await g.paws()).slice(0, 2).join() === 'first,done', `${grade}: running out costs the first-time paw print`, await g.paws());
        await g.close();
      }])),
      grade34: async () => {
        const g = await open(report, { grade: 'grade34', picks: { levels: [4], size: 10 } });
        await g.start();
        await wait(1000);
        report((await g.pie()) === null, '3rd & 4th has no countdown, as its other games', await g.pie());
        await g.close();
      }
    });
  },

  async still(report) {
    const g = await open(report, { grade: 'grade34', picks: { levels: [3, 4, 5, 6], size: 10 }, reduced: true, stopClock: true });
    const moving = () => g.page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.getTiming().iterations === Infinity).map(a => a.animationName));
    report((await moving()).length === 0, 'Reduce Motion: the start page is still', await moving());
    await g.start();
    for (let i = 0; i < 10; i += 1) {
      if (i < 3) await g.miss();
      const m = await moving();
      if (m.length) report(false, `Reduce Motion: question ${i + 1} is still`, m);
      await g.solve();
      if (i < 9) await g.next();
    }
    await g.tap('mochi-someone');
    await wait(500);
    report((await moving()).length === 0, 'Reduce Motion: a play and a friend coming out are still', await moving());
    const there = await g.page.$eval(`${at('mochi-comes-out')} [class*="rise"], ${at('mochi-comes-out')} [class*="step"]`, e => ({ opacity: getComputedStyle(e).opacity, transform: getComputedStyle(e).transform }));
    report(there.opacity === '1' && ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(there.transform), 'Reduce Motion: … and the friend is out at once', there);
    await g.close();
  },

  wide: report => fits(report, SIZES.filter(([w, h]) => w > h)),
  upright: report => fits(report, SIZES.filter(([w, h, phone]) => w < h && !phone)),
  phone: report => fits(report, SIZES.filter(s => s[2]))
};

async function fits(report, sizes) {
  // nothing runs out of its place, and nothing shows a scrollbar
  const out = (g, box) =>
    g.page.evaluate(async box => {
      // a shake or a pop is over first; what goes round and round isn't waited for
      for (let i = 0; i < 60 && document.getAnimations().some(a => a.playState === 'running' && a.effect.getComputedTiming().endTime < 3000); i += 1) await new Promise(go => setTimeout(go, 50));
      const el = document.querySelector(box);
      const b = el.getBoundingClientRect();
      const W = document.documentElement.clientWidth;
      const H = document.documentElement.clientHeight;
      const lim = { left: Math.max(b.left, 0), right: Math.min(b.right, W), top: Math.max(b.top, 0), bottom: Math.min(b.bottom, H) };
      const name = e => e.dataset.shot ?? (e.getAttribute('class') || e.tagName);
      // a drawing counts by its own edges, not by what's drawn in it
      const skip = e => (e.closest('svg') && !(e.tagName === 'svg' && e.dataset.shot)) || getComputedStyle(e).visibility === 'hidden' || e.className?.includes?.('sr-only');
      // the garden and petals of a won round stand at the stage's edge, on purpose
      const all = [...(document.querySelector('[data-shot="mochi-round"]') ?? el).querySelectorAll('*')].filter(e => !skip(e)).map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width && r.height);
      const past = all.filter(([, r]) => r.left < lim.left - 1 || r.right > lim.right + 1 || r.top < lim.top - 1 || r.bottom > lim.bottom + 1).map(([e]) => `${name(e)} runs out`);
      // words cut off inside their own button or tile
      const cut = all.filter(([e, b]) => {
        if (!e.matches('button, p') || !e.textContent.trim()) return false;
        // a word in a sentence is as wide as its tile, which reaches past it (GAME-28)
        const own = e.matches('[data-plain]') ? parseFloat(e.style.getPropertyValue('--tap-own')) || 0 : 0;
        b = { left: b.left - own, right: b.right + own, top: b.top, bottom: b.bottom };
        const words = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        while (words.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(words.currentNode);
          if ([...range.getClientRects()].some(w => w.width && (w.left < b.left - 1 || w.right > b.right + 1 || (e.matches('button') && (w.top < b.top - 4 || w.bottom > b.bottom + 4))))) return true;
        }
        return false;
      }).map(([e]) => `${name(e)}'s words run out of it`);
      // the round's parts, none over the next
      const round = document.querySelector('[data-shot="mochi-round"]');
      const parts = round ? [...round.children].map(e => [name(e), e.getBoundingClientRect()]).filter(([, r]) => r.height) : [];
      const over = parts.slice(1).flatMap(([n, r], i) => (r.top < parts[i][1].bottom - 1 ? [`${n} over ${parts[i][0]}`] : []));
      const clash = window.__tapWords(el).clash;
      return [...new Set([...past, ...cut, ...over, ...clash])].slice(0, 5);
    }, box);
  const [longest, phrases] = await (async () => {
    const g = await open(report);
    const r = await g.page.evaluate(async () => {
      const D = await window.__mod('/src/data/hideAndSeek.ts');
      const long = list => [...list].sort((a, b) => b.length - a.length);
      const spots = long(D.ASKED_SPOTS.map(D.sentenceOf)).slice(0, 12);
      return [
        { 1: spots, 2: spots, 3: long(D.GRADE2_SENTENCES.map(s => s.text)).slice(0, 12), 4: long(D.GRADE34_SENTENCES.map(s => s.text)).slice(0, 12), 5: long(D.HERE_SENTENCES.map(s => s.text)).slice(0, 12), 6: long([...new Set(D.STORY_ASKS.map(a => a.story.text))]).slice(0, 12) },
        Object.fromEntries([['grade2', D.GRADE2_SENTENCES], ['grade34', D.GRADE34_SENTENCES]].map(([k, l]) => [k, l.map(s => s.words.map(w => w.word + w.after))]))
      ];
    });
    await g.close();
    return r;
  })();
  const size = async ([width, height, phone], what) => {
    const where = `${what} at ${width}×${height}`;
    const off = [];
    if (what === 'pages') {
      const g = await open(report, { grade: 'grade2', width, height, phone, unlockAll: true, picks: { levels: [1, 2, 3], size: 10 } });
      await wait(300);
      off.push(['start', await out(g, at('mochi-start'))]);
      // Start is all there: not under the screen's edge, nor cut off by the stage's
      const go = await g.page.$eval(at('mochi-go'), e => {
        const b = e.getBoundingClientRect();
        return [b.top + 3, b.bottom - 3].every(y => e.contains(document.elementFromPoint(b.left + b.width / 2, y)));
      });
      if (!go) off.push(['start', ['Start is cut off']]);
      // the farm holds everyone on it, from ears to feet
      const outside = await g.page.$eval(at('mochi-club'), farm => {
        const f = farm.getBoundingClientRect();
        return [...farm.querySelectorAll('[data-shot="farm-friend"] svg')].map(e => [e.dataset.friend, e.getBoundingClientRect()]).filter(([, b]) => b.height && (b.top < f.top - 1 || b.bottom > f.bottom + 1)).map(([id]) => `${id} is cut off by the farm`);
      });
      if (outside.length) off.push(['start', outside]);
      await g.tap('mochi-go');
      await g.page.waitForSelector(at('howto-begin'));
      await g.tap('howto-begin');
      for (let i = 0; i < 12 && (await g.has('howto-stage')); i += 1) {
        await wait(400);
        const id = await g.page.$eval(at('howto-stage'), e => e.dataset.howto);
        off.push([`how to play, ${id}`, await out(g, at('howto-stage'))]);
        await g.tap('howto-next');
        await wait(100);
      }
      await g.close();
      const o = await open(report, { grade: 'grade34', width, height, phone, picks: { levels: [3, 4, 5, 6], size: 10 } });
      await o.tap('mochi-go');
      await o.page.waitForSelector(at('howto-begin'));
      await o.tap('howto-begin');
      for (let i = 0; i < 12 && (await o.has('howto-stage')); i += 1) {
        await wait(400);
        const id = await o.page.$eval(at('howto-stage'), e => e.dataset.howto);
        off.push([`how to play, ${id}`, await out(o, at('howto-stage'))]);
        await o.tap('howto-next');
        await wait(100);
      }
      await o.close();
    } else {
      const level = Number(what.at(-1));
      const grade = level <= 2 ? 'grade1' : level === 3 ? 'grade2' : 'grade34';
      const g = await open(report, { grade, width, height, phone, picks: { levels: [level], size: 10 }, only: longest[level], stopClock: true });
      await g.start();
      await wait(300);
      // every sentence, put on the tiles: the most a level 3 or 4 round has to hold
      if (level === 3 || level === 4) {
        const bad = await g.page.evaluate(async sentences => {
          const tiles = window.__tiles();
          const row = tiles[0].parentElement;
          const stage = document.querySelector('[data-shot="mochi-round"]').children;
          const box = [...stage].find(e => e.contains(row)).getBoundingClientRect();
          const label = t => [...t.childNodes].flatMap(n => (n.nodeType === 3 ? [n] : [...n.childNodes].filter(c => c.nodeType === 3)));
          const spare = tiles[0].cloneNode(true);
          const bad = [];
          const kept = [...row.childNodes];
          for (const words of sentences) {
            row.replaceChildren(...words.map(w => {
              const t = spare.cloneNode(true);
              const [first, ...rest] = label(t);
              first.data = w;
              rest.forEach(n => { n.data = ''; });
              return t;
            }));
            const r = [...row.children].map(c => c.getBoundingClientRect());
            if (r.some(c => c.right > box.right + 1 || c.left < box.left - 1 || c.bottom > box.bottom + 1 || c.top < box.top - 1)) bad.push(words.join(' '));
          }
          row.replaceChildren(...kept);
          return bad;
        }, phrases[grade]);
        report(bad.length === 0, `${where}: all ${phrases[grade].length} sentences fit`, `${bad.length}: ${bad.slice(0, 3).join(' | ')}`);
      }
      // every story, on the tiles of this one
      if (level === 6) {
        const bad = await g.page.evaluate(() => {
          const told = document.querySelector('[data-shot="mochi-story"]');
          const box = told.parentElement.getBoundingClientRect();
          const spare = window.__tiles()[0].cloneNode(true);
          const kept = [...told.children].map(row => [...row.childNodes]);
          const all = window.__stories;
          const bad = [];
          for (const { text, sentences } of all) {
            [...told.children].forEach((row, s) => row.replaceChildren(...sentences[s].map(w => {
              const t = spare.cloneNode(true);
              t.querySelector('span').textContent = w.word + w.after;
              return t;
            })));
            const r = [...told.querySelectorAll('button')].map(c => c.getBoundingClientRect());
            if (r.some(c => c.right > box.right + 1 || c.left < box.left - 1 || c.bottom > box.bottom + 1 || c.top < box.top - 1)) bad.push(text);
          }
          [...told.children].forEach((row, s) => row.replaceChildren(...kept[s]));
          return { bad, all: all.length };
        });
        report(bad.bad.length === 0 && bad.all >= 120, `${where}: all ${bad.all} stories fit`, `${bad.bad.length}: ${bad.bad.slice(0, 2).join(' | ')}`);
      }
      for (let i = 0; i < (level === 1 ? 10 : 3); i += 1) {
        const see = async state => off.push([`question ${i + 1} ${state}`, await out(g, at('stage'))]);
        await see('as it opens');
        if (i < 3) {
          await g.miss();
          await see('after a miss');
        }
        await g.solve();
        await wait(250);
        await see('solved');
        if (i === 9) {
          await g.tap('mochi-someone');
          await wait(700);
          await see('with a friend out');
        }
        if (i < 9) await g.next();
        else {
          await g.tap('mochi-next');
          await g.page.waitForSelector(at('mochi-summary'), { timeout: 8000 });
        }
      }
      await g.close();
    }
    const bad = off.filter(([, b]) => b.length);
    report(bad.length === 0 && off.length > 0, `${where}: everything stays inside its place`, bad.slice(0, 5));
  };
  await each(report, Object.fromEntries(sizes.flatMap(s => ['pages', 'level 1', 'level 2', 'level 3', 'level 4', 'level 5', 'level 6'].map(what => [`${what} at ${s[0]}×${s[1]}`, () => size(s, what)]))));
}

/** A 3rd & 4th sentence with two words between its preposition and its object, so step 2 has three misses to make. */
async function longPhrase(report) {
  const g = await open(report);
  const text = await g.page.evaluate(async () => {
    const D = await window.__mod('/src/data/hideAndSeek.ts');
    return D.GRADE34_SENTENCES.filter(s => s.prep > 0).sort((a, b) => b.object - b.prep - (a.object - a.prep))[0].text;
  });
  await g.close();
  return [text];
}

let failed = 0;
let ran = 0;
const fails = [];
const run = names =>
  Promise.all(
    names.map(async name => {
      const lines = [];
      const report = (ok, what, detail) => {
        ran += 1;
        if (!ok) failed += 1;
        const line = `${ok ? '✅' : '❌'} ${what}${ok || detail === undefined ? '' : `  (${typeof detail === 'string' ? detail : JSON.stringify(detail)})`}`;
        lines.push(line);
        if (!ok) fails.push(`${name}: ${line}`);
      };
      const from = Date.now();
      try {
        await PARTS[name](report);
      } catch (e) {
        report(false, `${name} stopped: ${e.message.split('\n')[0]}`);
      }
      console.log(`${name} (${Math.round((Date.now() - from) / 1000)}s)\n  ${lines.join('\n  ')}`);
    })
  );
await run(Object.keys(PARTS).filter(n => !only || only.split(',').includes(n)));
await browser.close();
console.log(failed ? `\n${failed} of ${ran} FAILED\n${fails.join('\n')}` : `\nALL PASS (${ran})`);
process.exit(failed ? 1 : 0);
