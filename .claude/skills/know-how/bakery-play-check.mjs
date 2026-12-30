#!/usr/bin/env node
// Does Sentence Bakery play as GAME-23 says? In a browser, as a child would:
//
//   node .claude/skills/know-how/bakery-play-check.mjs [port=5199] [only=<part>,<part>]
//
// Needs Vite running on the port. Its parts run side by side, each on a page
// of its own with a fresh save. `npm run check` runs it in three, side by side,
// about a minute each (scripts/check.mjs):
// - start: each way, length and size is said when picked, kept after a reload,
//   and Build it, Short and 20 are picked first; the case under the awning
//   shows the six newest treats in one row, however many are baked, and opens;
// - cookies: every word's cookie has some chips (Alex's pick), none beside the
//   word, where it would read as a period, nor under a letter's tail;
// - round (Build it, Kindergarten): the sentence is read as a round opens and
//   isn't on screen before it's built, "Put the words in order." said the
//   first round only; a belt still filling isn't checked and a tap takes a
//   cookie back; a full wrong one is read back word by word, then says how
//   many are right, in red, keeping those and sending the rest back; the
//   second miss reads the sentence again; only the third shows the next word;
//   solved, it's green, read whole, and waits for "Next sentence", and nothing
//   moved the belt; a star in the batch for the first time, a check for more;
//   a cookie glides, and under Reduce Motion it doesn't;
// - other: another right order of the same cookies is right too, and read
//   whole as it was built;
// - fix (Build & fix): no capital and no end mark on the cookies, and nothing
//   says one is missing; the tracker says which step it is, the capital's and
//   the end mark's each in its own colour, as a miss names it; the capital step's
//   line shows alone, its cookies dead, then every cookie hops in turn; a wrong
//   tap says why and marks nothing; the letter becomes its capital; a telling
//   sentence takes "." and an asking one "?", the one the built order asks for;
//   each step's third miss lights its answer; a miss in any one step costs the
//   star; a sentence that starts with "I" skips the capital and says why; the
//   countdown is full again at each step;
// - which (Which is right?): every round one right and two with different
//   mistakes, by this check's own reading of them; a wrong pick stays red, says
//   what's wrong, marks its place and names it in that part's colour, and can't
//   be picked again; the right one is never marked;
// - case: the rules (none twice before it's full, a seasonal treat only in its
//   season, then the fewest again), and a play of 20: 4 treats, on the end page,
//   in the case, there after a reload and after leaving part-way, gone with the
//   progress reset;
// - timer: 30 seconds at 1st and 2nd, full again each round, gone once it runs
//   out, which costs the star; none at Kindergarten;
// - plays: nine whole plays, every grade with every length and every way: the
//   right number of rounds and batches, sentences of the right length, none
//   twice;
// - end: how many were right the first time, the treats, the sentences to look
//   at again; "Bake again" keeps the picks and "Change the bake" goes back;
// - front: the start page fits at the iPad sizes and a phone with 3, 12 or all
//   36 baked, every treat's name whole on its shelf;
// - fit: how to play's steps, a miss and a solved round in each way, and the
//   case stay inside their place, and every one of the 360 sentences fits on
//   the belt, the counter and the three answers, at the iPad sizes and a phone.
// The sentences are the game's own data and rules, imported in the page
// (bakery-page.mjs). What Luna is asked to say is logged and ends at once, so
// it's silent and quick.

import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { at, bakeryPage } from './bakery-page.mjs';

const args = process.argv.slice(2);
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const only = args.find(a => a.startsWith('only='))?.slice(5);
const wait = ms => new Promise(r => setTimeout(r, ms));
const GRADES = ['kindergarten', 'grade1', 'grade2'];
const WAYS = ['build', 'fix', 'which'];
/** The iPads, and a phone. */
const SIZES = [[1180, 820], [1024, 768], [820, 1180], [744, 1133], [390, 844, true]];

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
});
const open = (report, options) => bakeryPage(browser, port, report, options);

/** The same words in a wrong order whose first `keep` words are right. */
const wrongFrom = (order, keep) => [...order.slice(0, keep), ...order.slice(keep).reverse()];

/** Runs a part's own pages side by side; one that stops doesn't hide the rest. */
const each = (report, jobs) =>
  Promise.all(Object.entries(jobs).map(([name, job]) => job().catch(e => report(false, `${name} stopped: ${e.message.split('\n')[0]}`))));

const PARTS = {
  async start(report) {
    const g = await open(report);
    const picked = async () => (await Promise.all(['way', 'length', 'size'].map(p => g.page.$eval(`${at(`bakery-${p}`)}[aria-pressed="true"]`, e => e.textContent)))).join(', ');
    report((await picked()) === 'Build it, Short, 20', 'a fresh save starts on Build it, Short and 20', await picked());
    const tap = (shot, i) => g.page.evaluate((s, i) => document.querySelectorAll(s)[i].click(), at(shot), i);
    for (const [shot, i, line] of [['bakery-way', 0, 'Build it!'], ['bakery-way', 1, 'Build and fix!'], ['bakery-way', 2, 'Which is right?'], ['bakery-length', 1, 'five or six words'], ['bakery-length', 2, 'A mix of short'], ['bakery-size', 0, 'Ten sentences'], ['bakery-size', 2, 'Thirty sentences']]) {
      await tap(shot, i);
      report(await g.heard(line), `the start page says what a pick is ("${line}")`);
    }
    await g.enter();
    report((await picked()) === 'Which is right?, A mix, 30', 'the picks are kept after a reload', await picked());
    await g.close();

    // the case in the shop front (GAME-23h): 3 baked, 12, and all 36
    const front = async (baked, options, want) => {
      const g = await open(report, options);
      const shelf = await g.page.$$eval(at('front-treat'), e => e.map(t => ({ id: t.dataset.treat, baked: 'baked' in t.dataset, says: t.textContent, top: Math.round(t.getBoundingClientRect().top) })));
      const count = (await g.text('bakery-case')).match(/\d+ of \d+/)?.[0];
      const six = shelf.length === 6 && new Set(shelf.map(t => t.top)).size === 1;
      report(six && count === `${baked} of 36` && want(shelf), `the start page's case, ${baked} baked: the six newest in one row, and the count`, { count, shelf });
      await g.tap('bakery-case');
      report(await g.page.waitForSelector(at('bakery-case-panel'), { timeout: 4000 }).then(() => true, () => false), '… and a tap opens the whole case');
      await g.close();
    };
    const twelve = ['oatmeal-raisin', 'lemon-cloud', 'apple-pie', 'mint-chip', 'acorn', 'honey-bee', 'red-velvet', 'lime-pie', 'night-sky'];
    const newest = shelf => shelf.map(t => t.id).join() === twelve.slice(-6).reverse().join() && shelf.every(t => t.baked && t.says !== '?');
    await each(report, {
      three: () => front(3, {}, shelf => shelf.filter(t => t.baked).length === 3 && shelf.slice(0, 3).every(t => t.baked) && shelf.slice(3).every(t => t.says === '?')),
      twelve: () => front(12, { setup: { inCase: Object.fromEntries(twelve.map(id => [id, 1])) } }, newest),
      full: () => front(36, { unlockAll: true }, shelf => shelf.every(t => t.baked))
    });
  },

  async cookies(report) {
    const g = await open(report);
    const r = await g.page.evaluate(async () => {
      const { BAKERY_SENTENCES: B } = await import('/src/data/bakerySentences.ts');
      const { doughArt } = await import('/src/apps/reading/games/SentenceBakery/Dough/doughArt.ts');
      const words = [...new Set(Object.values(B).flatMap(l => Object.values(l).flat()).flatMap(s => s.text.slice(0, -1).split(' ')))];
      const [h, out] = [72, { words: words.length, few: [], beside: [], tail: [], same: 0, counts: {} }];
      const places = new Set();
      for (const word of words) {
        const w = Math.max(h, 32 + word.length * 20);
        // each letter as wide as the next is near enough to place a tail
        const tails = [...word].flatMap((c, i) => ('gjpqy'.includes(c) ? [[16 + i * 20, 36 + i * 20]] : []));
        const { chips } = doughArt(word, w, h, false, tails);
        out.counts[chips.length] = (out.counts[chips.length] ?? 0) + 1;
        if (chips.length < 3 || chips.length > 14) out.few.push(`${word} ${chips.length}`);
        if (chips.some(c => c.y + c.size > h * 0.31 && c.y - c.size < h * 0.73)) out.beside.push(word);
        if (chips.some(c => c.y > h / 2 && tails.some(([a, b]) => c.x + c.size * 0.9 > a && c.x - c.size * 0.9 < b))) out.tail.push(word);
        places.add(JSON.stringify(chips));
      }
      out.same = words.length - places.size;
      for (const mark of ['.', '?']) {
        const { chips } = doughArt(mark, h, h, true);
        if (chips.length < 3 || chips.some(c => Math.hypot(c.x - h / 2, c.y - h / 2) < h * 0.26 + c.size)) out.beside.push(mark);
      }
      return out;
    });
    report(r.words > 200 && r.few.length === 0, `all ${r.words} words' cookies have some chips, not too many`, [r.few.slice(0, 6), r.counts]);
    report(r.beside.length === 0, 'no chip is beside a word or on an end mark, where it would read as a period', r.beside.slice(0, 6));
    report(r.tail.length === 0, 'no chip is under a letter\'s tail', r.tail.slice(0, 6));
    report(r.same === 0, 'no two words have their chips in the same places', r.same);
    await g.close();
  },

  async round(report) {
    const g = await open(report, { setup: { length: 'short', size: 10 }, sentences: ['I see a frog.', 'A hen lays eggs.'] });
    await g.start();
    let r = await g.now();
    report((await g.heard(r.text)) && (await g.heard('Put the words in order.')), 'the first round reads its sentence, then says what to do', await g.says());
    const shown = await g.page.evaluate(t => document.body.innerText.includes(t.slice(0, -1)), r.text);
    report(!shown, 'the sentence is not written on screen before it is built');
    report((await g.pie()) === null, 'no countdown at Kindergarten');

    // still filling, and taking one back
    const order = r.order;
    await g.forget();
    await g.build([order[3], order[2], order[1]]);
    report((await g.glides()) > 0, 'a cookie glides to its place');
    await wait(1100);
    report(!(await g.page.$('[data-tone="missed"]')) && (await g.now()).belt.length === 3, 'a belt still filling is not checked, even in a wrong order');
    await g.page.click(`${at('bakery-belt')} button[data-cookie]`);
    await wait(100);
    r = await g.now();
    report(r.belt.join(' ') === [order[2], order[1]].join(' ') && r.counter.includes(order[3]), 'a tap on the belt takes a cookie back', r);
    for (let i = 0; i < 4 && (await g.now()).belt.length; i += 1) await g.page.click(`${at('bakery-belt')} button[data-cookie]`);

    // three misses
    const glow = () => g.page.$$eval(`${at('bakery-counter')} [data-state="revealed"]`, e => e.map(x => x.textContent));
    const missed = () => g.page.waitForFunction(() => document.querySelector('[data-tone="missed"]') && window.__now().counter.length, { timeout: 8000, polling: 50 }).then(() => wait(250));
    for (const [n, keep, words] of [[1, 2, 'The first 2 words are right'], [2, 2, 'The first 2 words are right'], [3, 2, 'glowing']]) {
      await g.forget();
      const wrong = wrongFrom(order, keep);
      await g.page.waitForFunction(() => !document.querySelector('[data-shot="bakery-counter"] button[disabled]'), { polling: 50 });
      await g.build(wrong);
      await missed();
      await wait(500);
      const said = await g.says();
      const belt = (await g.now()).belt;
      const readBack = said.join('|').includes((n === 1 ? wrong : wrong.slice(keep)).join('|'));
      const from = said.lastIndexOf(wrong[0]);
      report(readBack && said.slice(from, from + 4).join(' ') === wrong.join(' '), `miss ${n}: the child's own order is read back, word by word`, said);
      report(belt.join(' ') === order.slice(0, keep).join(' '), `miss ${n}: the words that are right stay, the rest go back`, belt);
      report((await g.text('bakery-said')).includes(words), `miss ${n}: it says so on screen, in the try-again red`, await g.text('bakery-said'));
      if (n === 1) report(said.some(s => s.startsWith('Does that sound right?')), 'miss 1: Luna asks if it sounds right', said);
      if (n < 3) report((await glow()).length === 0, `miss ${n}: nothing is shown`, await glow());
      if (n === 2) report(said.includes('Listen to it one more time.') && said.includes(r.text), 'miss 2: the sentence is read again', said);
      if (n === 3) report((await glow()).join() === order[keep], 'miss 3: the next word glows, and only it', await glow());
    }

    // solved
    const beltTop = () => g.page.$eval(at('bakery-line'), e => Math.round(e.getBoundingClientRect().top));
    const top = await beltTop();
    await g.forget();
    await g.build(order);
    report(await g.solved(), 'built right, it is solved');
    report((await g.says()).includes(r.text), 'solved: Luna reads the whole sentence', await g.says());
    const green = await g.page.$$eval(`${at('bakery-belt')} [data-cookie]`, e => e.every(x => x.dataset.state === 'right'));
    report(green && (await g.text('bakery-said')) === 'You built it!', 'solved: every cookie is green, and it says so');
    report((await beltTop()) === top, 'solved: the belt has not moved', [top, await beltTop()]);
    await wait(2600);
    report(Boolean(await g.page.$(at('bakery-next'))), 'solved: it waits for "Next sentence"');
    report((await g.spots())[0] === 'done', 'a sentence that took more than one try gets a check, not a star', await g.spots());

    // the next round, right the first time
    await g.forget();
    await g.next();
    r = await g.now();
    const reads = await g.heard(r.text);
    await wait(400); // long enough for a second line after it
    report(reads && !(await g.says()).includes('Put the words in order.'), 'the next round reads its sentence, and leaves out what to do');
    await g.build(r.order);
    await g.solved();
    report((await g.spots()).slice(0, 2).join() === 'done,star', 'right the first time gets a star', await g.spots());
    await g.close();

    const still = await open(report, { setup: { length: 'short', size: 10 }, reduced: true });
    await still.start();
    await still.build((await still.now()).order.slice(0, 1));
    const moves = await still.glides();
    report(moves === 0, 'under Reduce Motion a cookie is just there', moves);
    await still.close();
  },

  async other(report) {
    // two adjectives that swap, the capital and the end mark still fitting
    const page = await open(report);
    const swaps = await page.page.evaluate(async () => {
      const { BAKERY_SENTENCES: B } = await import('/src/data/bakerySentences.ts');
      const { rightOrders } = await import('/src/apps/reading/games/SentenceBakery/rounds.ts');
      return Object.values(B).flatMap(l => Object.values(l).flat()).filter(s => rightOrders(s, 'build').length > 1).map(s => s.text);
    });
    await page.close();
    if (!swaps.length) return report(false, 'a sentence with another right order in Build it');
    const g = await open(report, { setup: { length: 'short', size: 10 }, sentences: [swaps[0]] });
    await g.start();
    const r = await g.now();
    await g.heard(r.text);
    await g.forget();
    await g.build(r.orders[1].words);
    report(await g.solved(), `another right order is right ("${r.orders[1].text}")`);
    const said = await g.says();
    report(said.includes(r.orders[1].text) && !said.includes(r.text), '… and is read whole, as it was built', said);
    await g.close();
  },

  async fix(report) {
    const SETUP = { way: 'fix', length: 'short', size: 10 };
    const spotsOf = async g => (await g.spots())[0];
    const missed = (g, words) => g.page.waitForFunction(w => document.querySelector('[data-tone="missed"]')?.textContent.includes(w), { timeout: 8000, polling: 50 }, words).then(() => true, () => false);
    // taps are taken once Luna is done with the miss before
    const ready = g => g.page.waitForFunction(() => window.__said.at(-1) !== undefined, { timeout: 8000, polling: 50 }).then(() => wait(1300));

    const steps = async () => {
      const g = await open(report, { setup: SETUP, sentences: ['A hen lays eggs.'] });
      await g.start();
      let r = await g.now();
      const cookies = r.counter;
      report(cookies.every(w => w === w.toLowerCase()) && !(await g.page.$(`${at('bakery-belt')} [data-mark]`)), 'fix: no cookie has a capital, and no end mark is on the belt', cookies);
      let t = await g.tracker();
      report(t.line === 'Step 1 of 3' && t.states.join() === 'now,next,next' && t.current === 0, 'fix: the tracker starts at step 1 of 3', t);
      const colour = part => g.page.evaluate(p => getComputedStyle(document.documentElement).getPropertyValue(`--part-${p}`).trim(), part);
      // once its color has faded in: on a busy machine it was read halfway (2026-12-26)
      const drawn = s => g.page.$eval(s, async e => {
        await Promise.all(e.getAnimations().map(a => a.finished.catch(() => {})));
        return getComputedStyle(e).backgroundColor;
      });
      const same = (rgb, hex) => rgb === `rgb(${hex.match(/\w\w/g).map(n => parseInt(n, 16)).join(', ')})`;
      const step = n => `${at('bakery-tracker')} li:nth-child(${n})`;
      const tag = () => g.page.$$eval(`${at('bakery-said')} ${at('part-tag')}`, e => e.map(x => x.dataset.part).join());
      // a wrong order, its first word wrong
      await g.forget();
      await g.miss(0);
      report((await g.text('bakery-said')).startsWith('The first word isn’t right yet') && (await g.says()).some(s => s.includes('Which word did you hear first?')), 'fix: a wrong first word says so, and nothing of a capital', [await g.text('bakery-said'), await g.says()]);
      report(!(await g.says()).join().includes('capital'), 'fix: … Luna neither', await g.says());

      // the capital
      await g.forget();
      // watched by the page from before it starts to when it ends: it's over in
      // two seconds, and a second trip to read it came too late on a busy Mac
      const watching = g.page.waitForFunction(() => {
        const q = s => document.querySelectorAll(s);
        if (q('[data-shot="bakery-round"]')[0].dataset.state !== 'alone') return window.__alone;
        const was = window.__alone ?? { buttons: 0, hops: 0 };
        window.__alone = {
          said: q('[data-shot="bakery-said"]')[0].textContent,
          buttons: Math.max(was.buttons, q('[data-shot="bakery-belt"] button, [data-shot="bakery-counter"] button').length),
          hops: Math.max(was.hops, window.__hops.length)
        };
        return false;
      }, { timeout: 20000, polling: 20 }).then(h => h.jsonValue(), () => null);
      await g.build(r.order);
      const alone = await watching ?? {};
      report(Boolean(alone.said), 'fix: the capital step\'s line shows alone');
      report(alone.said === 'Tap the word that needs a capital letter.' && alone.buttons === 0 && alone.hops === 0, 'fix: … nothing can be tapped yet, and nothing hops', alone);
      t = await g.tracker();
      report(t.line === 'Step 2 of 3' && t.states.join() === 'done,now,next', 'fix: the tracker shows step 1 done and step 2 now', t);
      await g.phase('capital');
      await g.page.waitForFunction(n => new Set(window.__hops).size >= n, { timeout: 12000, polling: 50 }, r.order.length).catch(() => {});
      const hops = await g.hops();
      const inTurn = hops.every((h, i) => !h.includes(',') && (i === 0 || Number(h) === (Number(hops[i - 1]) + 1) % r.order.length));
      report(same(await drawn(step(2)), await colour('capital')), 'fix: the capital\'s step is in the capital\'s colour', await drawn(step(2)));
      report(new Set(hops).size === r.order.length && inTurn, 'fix: every cookie hops, one at a time, in turn', hops);
      report((await g.belt()).every(c => c.state === '' || c.state === 'hop'), 'fix: no cookie is marked as the one', await g.belt());
      for (const [n, i] of [[1, 1], [2, 2], [3, 1]]) {
        await g.forget();
        await g.tapBelt(i);
        const says = await missed(g, n < 3 ? `Not “${r.order[i]}”. It doesn’t start the sentence.` : 'The first word is glowing');
        report(says, `fix: capital miss ${n} says ${n < 3 ? 'why' : 'what to tap'}`, await g.text('bakery-said'));
        report((await tag()) === 'capital', 'fix: … and names the capital, in its colour', await tag());
        await ready(g);
        const belt = await g.belt();
        const lit = belt.findIndex(c => c.state === 'revealed');
        report(n < 3 ? lit === -1 && !belt.some(c => c.state === 'wrong' || c.state === 'right') : lit === 0, n < 3 ? `fix: … and marks no cookie` : 'fix: … and lights the first cookie', belt);
        if (n === 2) report((await g.says()).includes('A sentence starts with a capital letter. Which word starts this one?'), 'fix: the second miss gives the rule', await g.says());
      }
      await g.tapBelt(0);
      await g.phase('end');
      const first = (await g.belt())[0].text;
      report(first === r.text.split(' ')[0], 'fix: the first letter turns into its capital', first);

      // the end mark
      t = await g.tracker();
      report(t.line === 'Step 3 of 3' && t.states.join() === 'done,done,now', 'fix: the tracker is on step 3', t);
      const marks = await g.page.$$eval(`${at('bakery-counter')} button[data-mark]`, e => e.map(m => m.getAttribute('aria-label')));
      report(marks.join() === 'Period,Question mark', 'fix: the end is a period or a question mark, each named', marks);
      for (const n of [1, 2, 3]) {
        await g.forget();
        await g.tapEnd(false);
        report(await missed(g, n < 3 ? 'A question mark is for asking' : 'The right one is glowing'), `fix: end mark miss ${n} says ${n < 3 ? 'why' : 'what to tap'}`, await g.text('bakery-said'));
        report((await tag()) === 'end' && same(await drawn(step(3)), await colour('end')), 'fix: … and names the end mark, in its step\'s colour', [await tag(), await drawn(step(3))]);
        await ready(g);
        const lit = await g.page.$$eval(`${at('bakery-counter')} [data-state="revealed"]`, e => e.map(m => m.dataset.mark));
        report(n < 3 ? lit.length === 0 : lit.join() === '.', n < 3 ? 'fix: … and gives nothing away' : 'fix: … and lights the right one', lit);
        if (n === 2) report((await g.says()).includes(r.text), 'fix: the second miss reads the sentence again', await g.says());
      }
      await g.tapEnd(true);
      report(await g.solved(), 'fix: the right end mark bakes the sentence');
      report((await g.belt()).map(c => c.text).join(' ').replace(/ (\S)$/, '$1') === r.text && (await g.belt()).every(c => c.state === 'right'), 'fix: solved, it is written the right way, in green', await g.belt());
      t = await g.tracker();
      report(t.line === 'All 3 steps done!' && t.states.join() === 'done,done,done', 'fix: the tracker says all 3 steps are done', t);
      await g.next();
      r = await g.now();
      t = await g.tracker();
      report(t.line === 'Step 1 of 3' && r.belt.length === 0, 'fix: the next sentence starts at step 1', t);
      await g.close();
    };

    // one miss in each step on its own, and none at all
    const stars = () =>
      Promise.all(
        ['no', 'words', 'capital', 'end'].map(async where => {
          const g = await open(report, { setup: SETUP, sentences: ['A hen lays eggs.'] });
          await g.start();
          const { order } = await g.now();
          if (where === 'words') await g.miss(2);
          await g.build(order);
          await g.phase('capital');
          if (where === 'capital') {
            await g.tapBelt(2);
            await missed(g, 'Not');
            await ready(g);
          }
          await g.tapBelt(0);
          await g.phase('end');
          if (where === 'end') {
            await g.tapEnd(false);
            await missed(g, 'asking');
            await ready(g);
          }
          await g.tapEnd(true);
          await g.solved();
          const spot = await spotsOf(g);
          report(spot === (where === 'no' ? 'star' : 'done'), `fix: ${where === 'no' ? 'no miss earns the star' : `one miss in the ${where} step costs the star`}`, spot);
          await g.close();
        })
      );

    // an asking sentence, and an order that asks with the same cookies as one that tells
    const asks = async () => {
      const g = await open(report, { setup: SETUP });
      const both = await g.page.evaluate(async () => {
        const { BAKERY_SENTENCES: B } = await import('/src/data/bakerySentences.ts');
        const { rightOrders } = await import('/src/apps/reading/games/SentenceBakery/rounds.ts');
        const all = [...new Set(Object.values(B).flatMap(l => Object.values(l).flat()))];
        return all.map(s => rightOrders(s, 'fix')).find(o => new Set(o.map(x => x.end)).size > 1);
      });
      report(Boolean(both), 'fix: a sentence whose cookies can tell or ask', both);
      if (both) {
        for (const order of both) {
          const p = await open(report, { setup: SETUP, sentences: [both[0].text] });
          await p.start();
          await p.build(order.words);
          await p.phase('capital');
          await p.tapBelt(0);
          await p.phase('end');
          const wrong = order.end === '?' ? '.' : '?';
          await p.page.click(`${at('bakery-counter')} button[data-mark="${wrong}"]`);
          report(await missed(p, wrong === '?' ? 'A question mark is for asking' : 'A period is for telling'), `fix: "${order.text}" doesn't take "${wrong}"`);
          await ready(p);
          await p.forget();
          await p.page.click(`${at('bakery-counter')} button[data-mark="${order.end}"]`);
          report((await p.solved()) && (await p.says()).includes(order.text), `fix: … it takes "${order.end}", and is read as it was built`, await p.says());
          await p.close();
        }
      }
      await g.close();
    };

    const startsWithI = async () => {
      const g = await open(report, { setup: SETUP, sentences: ['I see a frog.'] });
      await g.start();
      const { order } = await g.now();
      report(order[0] === 'I', 'fix: "I" keeps its capital on the cookie', order);
      await g.build(order);
      const straight = await g.phase('end');
      report(straight && (await g.hops()).length === 0 && (await g.lines()).some(l => l.includes('always a capital letter')) && (await g.says()).some(s => s.includes('The word I is always a capital letter')), 'fix: a sentence that starts with "I" goes on to the end mark, and says why', [await g.lines(), await g.says()]);
      report((await g.tracker()).states.join() === 'done,done,now', 'fix: … with the capital step done', await g.tracker());
      await g.tapEnd(true);
      report(await g.solved(), 'fix: … and bakes');
      await g.close();
    };

    const timed = async () => {
      const g = await open(report, { grade: 'grade1', setup: SETUP, sentences: ['A hen lays eggs.'] });
      await g.start();
      const drain = async () => {
        await g.page.evaluate(() => { window.__skip += 15000; });
        await wait(400);
        const low = await g.pie();
        await g.forgetPie();
        return low;
      };
      const lows = [await drain()];
      await g.build((await g.now()).order);
      await g.phase('capital');
      const full = [await g.pieMost()];
      lows.push(await drain());
      await g.tapBelt(0);
      await g.phase('end');
      full.push(await g.pieMost());
      report(lows.every(n => n < 17) && full.every(n => n >= 29), 'fix: the countdown is full again at each step', { lows, full });
      await g.close();
    };

    const still = async () => {
      const g = await open(report, { setup: SETUP, sentences: ['A hen lays eggs.'], reduced: true });
      await g.start();
      await g.build((await g.now()).order);
      await g.phase('capital');
      await g.page.waitForFunction(() => new Set(window.__hops).size >= 4, { timeout: 12000, polling: 50 }).catch(() => {});
      const moving = await g.page.$$eval(`${at('bakery-belt')} [data-cookie]`, e => e.flatMap(x => x.getAnimations({ subtree: true })).filter(a => a.playState === 'running').length);
      report(new Set(await g.hops()).size === 4 && moving === 0, 'fix: under Reduce Motion each cookie is ringed in turn, and none moves', [await g.hops(), moving]);
      await g.close();
    };
    await each(report, { steps, stars, asks, startsWithI, timed, still });
  },

  async which(report) {
    // this check's own reading of what's wrong with a way it's written
    const wrongWith = (way, text) => (way === text ? 'nothing' : !way.includes(' ') ? 'spaces' : !/[.?]$/.test(way) ? 'end' : way[0] !== text[0] ? 'capital' : '?');
    const WHY = {
      capital: ['It starts with a little letter.', 'A sentence starts with a capital letter.'],
      spaces: ['It has no spaces.', 'A sentence needs a space between them.'],
      end: ['It has no end mark.', 'A sentence needs an end mark.']
    };
    const g = await open(report, { setup: { way: 'which', length: 'mix', size: 10 } });
    await g.start();
    const seen = { rounds: 0, places: new Set(), pairs: new Set(), bad: [] };
    for (let i = 0; i < 9; i += 1) {
      await g.page.waitForSelector(at('bakery-way'));
      const r = await g.now();
      const kinds = r.ways.map(w => wrongWith(w, r.text));
      if (kinds.filter(k => k === 'nothing').length !== 1 || new Set(kinds).size !== 3 || kinds.includes('?')) seen.bad.push(r.ways);
      seen.places.add(kinds.indexOf('nothing'));
      seen.pairs.add(kinds.filter(k => k !== 'nothing').sort().join('+'));
      seen.rounds += 1;
      if (i === 0) {
        report((await g.heard(r.text)) && (await g.heard('Which one is written the right way?')), 'which: the first round reads the sentence, then asks which is right', await g.says());
        for (const kind of kinds.filter(k => k !== 'nothing')) {
          await g.forget();
          await g.page.evaluate(n => document.querySelectorAll('[data-shot="bakery-way"]')[n].click(), kinds.indexOf(kind));
          await g.page.waitForFunction(n => document.querySelectorAll('[data-shot="bakery-way"]')[n].dataset.state === 'wrong', { timeout: 5000, polling: 50 }, kinds.indexOf(kind)).catch(() => {});
          await wait(1300);
          const after = await g.page.$$eval(at('bakery-way'), e => e.map(w => ({ state: w.dataset.state, off: w.getAttribute('aria-disabled'), text: w.textContent, parts: [...w.querySelectorAll('[data-part]')].map(p => `${p.dataset.shot} ${p.dataset.part}`) })));
          const it = after[kinds.indexOf(kind)];
          const marks = it.parts.filter(p => p === `part-mark ${kind}`).length;
          report(it.parts.filter(p => p === `part-tag ${kind}`).length === 1 && marks === (kind === 'spaces' ? r.text.split(' ').length - 1 : 1) && it.parts.length === marks + 1, `which: … its mistake marked where it is, and named, in the ${kind} colour`, it);
          report(after[kinds.indexOf('nothing')].parts.length === 0, 'which: … and nothing marked on the right one', after);
          report(it.state === 'wrong' && it.off === 'true' && it.text.includes(WHY[kind][0]), `which: a wrong pick (${kind}) stays red, with what's wrong beside it`, it);
          report((await g.text('bakery-said')).includes(WHY[kind][1]) && (await g.says()).some(s => s.includes(WHY[kind][1])), 'which: … and the line and Luna say it', [await g.text('bakery-said'), await g.says()]);
          await g.forget();
          await g.page.evaluate(n => document.querySelectorAll('[data-shot="bakery-way"]')[n].click(), kinds.indexOf(kind));
          await wait(400);
          report((await g.says()).length === 0, 'which: … and it can\'t be picked again', await g.says());
        }
        const right = await g.page.$$eval(at('bakery-way'), (e, n) => e[n].dataset.state, kinds.indexOf('nothing'));
        report(!/right|revealed/.test(right ?? ''), 'which: the right one is never given away', right);
      }
      await g.forget();
      await g.pick(true);
      const done = await g.solved();
      if (i === 0) {
        const left = await g.page.$$eval(at('bakery-way'), e => e.map(w => [w.dataset.state, w.textContent].join(' ')));
        report(done && left.join() === `right ${r.text}` && (await g.says()).includes(r.text), 'which: the right one turns green and is read', [left, await g.says()]);
        report((await g.spots())[0] === 'done', 'which: a miss costs the star', await g.spots());
      }
      if (i === 1) report((await g.spots())[1] === 'star', 'which: right the first time earns it', await g.spots());
      await g.next();
    }
    report(seen.bad.length === 0, `which: all ${seen.rounds} rounds have one right and two different mistakes`, seen.bad);
    report(seen.pairs.size === 3 && seen.places.size > 1, 'which: every two mistakes come up, and the right one moves about', [[...seen.pairs], [...seen.places]]);
    await g.close();
  },

  async case(report) {
    const rules = async () => {
      const g = await open(report);
      const r = await g.page.evaluate(async () => {
        const { FIRST_CASE, TREATS, nextTreat, withTreat } = await import('/src/apps/reading/games/SentenceBakery/treats.ts');
        const SEASONS = { winter: new Date(2026, 11, 24), spring: new Date(2026, 3, 10), summer: new Date(2026, 6, 10), fall: new Date(2026, 9, 10) };
        const out = {};
        for (const [season, date] of Object.entries(SEASONS)) {
          const can = TREATS.filter(t => !t.season || t.season === season).length;
          let inCase = FIRST_CASE;
          let twice = 0;
          let wrongSeason = 0;
          for (let i = Object.keys(FIRST_CASE).length; i < can; i += 1) {
            const t = nextTreat(inCase, date);
            if (inCase[t.id]) twice += 1;
            if (t.season && t.season !== season) wrongSeason += 1;
            inCase = withTreat(inCase, t.id);
          }
          // full for the season: it goes on, the fewest first
          const full = Object.keys(inCase).length;
          for (let i = 0; i < can; i += 1) inCase = withTreat(inCase, nextTreat(inCase, date).id);
          out[season] = { can, full, twice, wrongSeason, counts: [...new Set(Object.values(inCase))].join() };
        }
        return { out, treats: TREATS.length };
      });
      const all = Object.values(r.out);
      report(r.treats === 36 && all.every(s => s.can === 27), 'the case has 36 treats, 27 of them baked in any one season', r);
      report(all.every(s => s.twice === 0 && s.full === s.can), 'none is baked twice before the case is full', r.out);
      report(all.every(s => s.wrongSeason === 0), 'a seasonal treat is baked only in its season', r.out);
      report(all.every(s => s.counts === '2'), 'a full case bakes the fewest again', r.out);
      await g.close();
    };

    const kept = async () => {
      const g = await open(report, { grade: 'grade1', setup: { way: 'which', length: 'short', size: 20 } });
      const count = async () => (await g.text('bakery-case'))?.match(/\d+ of \d+/)?.[0];
      report((await count()) === '3 of 36', 'a new case has the first 3 treats', await count());
      await g.start();
      const said = [];
      for (let i = 0; i < 20; i += 1) {
        await g.page.waitForSelector(at('bakery-way'));
        await g.forget();
        await g.solve();
        if (i % 5 === 4) said.push((await g.heard('Fresh from the oven', 3000)) && (await g.says()).find(s => s.startsWith('Fresh from the oven')));
        await g.next();
      }
      await g.page.waitForSelector(at('bakery-summary'), { timeout: 10000 });
      const fresh = await g.page.$$eval(at('bakery-new-treat'), e => e.map(x => x.textContent.trim()));
      report(fresh.length === 4 && new Set(fresh).size === 4 && fresh.every((name, i) => said[i] && said[i].includes(name)), 'a play of 20 bakes 4 treats, each said fresh from the oven, all on the end page', { fresh, said });
      const save = await g.save();
      report(Object.keys(save.inCase).length === 7, 'the 4 are in the case', save.inCase);
      await g.tap('bakery-case');
      await g.page.waitForSelector(at('bakery-case-panel'));
      const baked = await g.page.$$eval(`${at('case-treat')}[data-baked]`, e => e.length);
      report(baked === 7, 'the end page opens the case, with 7 baked', baked);
      const names = await g.page.$$eval(`${at('case-treat')}:not([data-baked])`, e => e.length);
      report(names === 29, '… and the 29 to come', names);
      await g.enter();
      report((await count()) === '7 of 36', 'the case is there after a reload, on the start page', await count());
      // part-way out, the batch that was done stays
      await g.start();
      for (let i = 0; i < 5; i += 1) {
        await g.page.waitForSelector(at('bakery-way'));
        await g.solve();
        if (i < 4) await g.next();
      }
      await g.enter();
      report((await count()) === '8 of 36', 'a batch baked before leaving part-way is kept', await count());
      await g.page.evaluate(async () => (await import('/src/utils/storage.ts')).storageService.resetProgress());
      const after = await g.save();
      report(!after?.inCase, 'the progress reset empties the case', after);
      await g.close();
    };
    await each(report, { rules, kept });
  },

  async timer(report) {
    for (const grade of ['grade1', 'grade2']) {
      const g = await open(report, { grade, setup: { length: 'short', size: 10 } });
      await g.start();
      const first = await g.pieMost();
      report(first === 30 || first === 29, `${grade}: 30 seconds a round`, first);
      await g.page.evaluate(() => { window.__skip += 12000; });
      await wait(400);
      const later = await g.pie();
      report(later < 20, `${grade}: it counts down`, later);
      await g.build((await g.now()).order);
      await g.solved();
      await g.forgetPie();
      await g.next();
      report((await g.pieMost()) >= 29, `${grade}: full again the next round`, await g.pieMost());
      await g.page.evaluate(() => { window.__skip += 31000; });
      await wait(700);
      report((await g.pie()) === null, `${grade}: gone once it runs out, and the round goes on`, await g.pie());
      await g.build((await g.now()).order);
      await g.solved();
      report((await g.spots()).slice(0, 2).join() === 'star,done', `${grade}: running out costs the star`, await g.spots());
      await g.close();
    }
  },

  async plays(report) {
    const lengths = ['short', 'longer', 'mix'];
    const plays = GRADES.flatMap((grade, a) => lengths.map((length, b) => {
      const way = WAYS[(a + b) % 3];
      // Build & fix's steps take their time, so its plays are the short ones
      return { grade, length, way, size: way === 'fix' ? 10 : way === 'build' ? 20 : 30 };
    }));
    const play = async ({ grade, length, way, size }) => {
      // the countdown stands still: `timer` checks it, and on a busy machine it
      // once ran out here, so a play of right answers lost a star (2026-12-24)
      const g = await open(report, { grade, setup: { way, length, size }, stopClock: true });
      await g.start();
      const seen = await g.page.evaluate(async size => {
        const until = async f => {
          for (let i = 0; i < 400; i += 1) {
            if (f()) return true;
            await new Promise(r => setTimeout(r, 40));
          }
          return false;
        };
        const q = s => document.querySelector(`[data-shot="${s}"]`);
        const flat = t => t.replaceAll(' ', '').toLowerCase();
        const texts = [];
        const batches = [];
        // a sentence that lost its star: what Luna said in it, and how long it took
        const lost = [];
        // the treat at the end of the batch row: the rounds that open with one, and each batch's
        const early = [];
        const shown = [];
        for (let i = 0; i < size; i += 1) {
          const from = { said: window.__said.length, t: performance.now() };
          if (!(await until(() => q('bakery-counter')?.querySelector('button[data-cookie], [data-shot="bakery-way"]')))) return { texts, batches, stuck: i };
          const now = window.__now();
          texts.push(now.text);
          batches.push(q('bakery-batch').textContent.trim());
          if (q('bakery-batch').dataset.treat) early.push(i + 1);
          if (now.way === 'which') [...document.querySelectorAll('[data-shot="bakery-way"]')].find(w => w.querySelector('[data-shot="bakery-written"]').textContent === now.text).click();
          else await window.__build(now.order);
          if (now.way === 'fix') {
            const marks = () => q('bakery-counter').querySelectorAll('button[data-mark]');
            const ready = () => marks().length || (q('bakery-round').dataset.state !== 'alone' && document.querySelectorAll('[data-shot="bakery-tracker"] li')[1].dataset.state === 'now' && q('bakery-belt').querySelector('button'));
            if (!(await until(ready))) return { texts, batches, stuck: i };
            if (!marks().length) q('bakery-belt').querySelector('button').click();
            if (!(await until(() => marks().length))) return { texts, batches, stuck: i };
            const end = window.__ends[flat(q('bakery-belt').textContent)];
            [...marks()].find(m => m.dataset.mark === end).click();
          }
          if (!(await until(() => q('bakery-next')))) return { texts, batches, stuck: i };
          const spots = [...q('bakery-spots').children].map(e => e.dataset.state);
          if (i % 5 === 4 && (await until(() => q('bakery-batch').dataset.treat))) shown.push(q('bakery-batch').dataset.treat);
          if (spots[i % 5] !== 'star') lost.push({ round: i + 1, text: now.text, seconds: Math.round((performance.now() - from.t) / 1000), said: window.__said.slice(from.said) });
          const last = q('bakery-next').textContent.trim();
          q('bakery-next').click();
          await until(() => !q('bakery-next'));
          if (i === size - 1) batches.push(last);
        }
        return { texts, batches, lost, early, shown, done: await until(() => q('bakery-summary')) };
      }, size);
      const counts = new Set(seen.texts.map(t => t?.split(' ').length));
      const fits = [...counts].every(n => (length === 'short' ? n === 3 || n === 4 : length === 'longer' ? n === 5 || n === 6 : n >= 3 && n <= 6));
      const name = `${grade}, ${way}, ${length}, ${size}`;
      report(seen.done === true && seen.texts.length === size, `${name}: plays through`, { ...seen, texts: seen.texts.length });
      report(fits && (length !== 'mix' || (counts.has(3) || counts.has(4)) && (counts.has(5) || counts.has(6))), `${name}: sentences of the right length`, [...counts]);
      report(new Set(seen.texts).size === size, `${name}: none twice`, new Set(seen.texts).size);
      report(seen.batches[0] === 'Batch 1' && seen.batches[size - 1] === `Batch ${size / 5}` && seen.batches[size] === 'See what you baked', `${name}: ${size / 5} batches of 5`, seen.batches);
      report(seen.early?.length === 0 && seen.shown?.length === size / 5, `${name}: each batch's row ends in its treat once five are baked, and not before`, [seen.early, seen.shown]);
      report((await g.text('bakery-first')) === `${size} of ${size} right the first time`, `${name}: the end counts them all`, [await g.text('bakery-first'), seen.lost]);
      const fresh = await g.page.$$eval(at('bakery-new-treat'), e => e.map(x => x.textContent));
      report(fresh.length === size / 5 && new Set(fresh).size === size / 5, `${name}: ${size / 5} treats, none twice`, fresh);
      await g.close();
    };
    await each(report, Object.fromEntries(plays.map(p => [`${p.grade}, ${p.way}`, () => play(p)])));
  },

  async end(report) {
    const g = await open(report, { setup: { length: 'short', size: 10 } });
    await g.start();
    const missed = [];
    for (let i = 0; i < 10; i += 1) {
      await g.page.waitForSelector(`${at('bakery-counter')} button[data-cookie]`);
      const r = await g.now();
      if (i % 4 === 1) {
        missed.push(r.text);
        await g.miss(0);
      }
      await g.build(r.order);
      if (!(await g.solved())) return report(false, `the end: round ${i + 1} solved`);
      await g.next();
    }
    await g.page.waitForSelector(at('bakery-summary'), { timeout: 8000 });
    report((await g.text('bakery-first')) === '7 of 10 right the first time', 'the end: how many were right the first time', await g.text('bakery-first'));
    report((await g.page.$$(at('bakery-new-treat'))).length === 2, 'the end: a treat for each of its 2 batches');
    const again = await g.page.$$eval(at('bakery-again'), e => e.map(x => x.textContent));
    report(again.join('|') === missed.join('|'), 'the end: the sentences to look at again, written right', { again, missed });
    await g.page.click(at('change-setup'));
    await g.page.waitForSelector(at('bakery-start'));
    report((await g.save()).size === 10, '"Change the bake" goes back to the start page, its picks as they were', await g.save());
    await g.close();

    const same = await open(report, { setup: { length: 'longer', size: 10 } });
    await same.start();
    for (let i = 0; i < 10; i += 1) {
      await same.page.waitForSelector(`${at('bakery-counter')} button[data-cookie]`);
      await same.build((await same.now()).order);
      await same.solved();
      await same.next();
    }
    await same.page.waitForSelector(at('play-again'), { timeout: 8000 });
    await same.page.click(at('play-again'));
    await same.page.waitForSelector(at('bakery-round'));
    await same.page.waitForSelector(`${at('bakery-counter')} button[data-cookie]`);
    const r = await same.now();
    report(r.text.split(' ').length >= 5 && (await same.text('bakery-batch')) === 'Batch 1' && (await same.spots()).filter(s => s === 'star').length === 0, '"Bake again" starts a new bake with the same picks', r.text);
    await same.close();
  },

  async front(report) {
    // its case with the longest names there are, at each size
    const front = async ([width, height, phone], [baked, more]) => {
      const g = await open(report, { width, height, phone, ...more });
      await wait(300);
      const bad = await g.page.evaluate(() => {
        const start = document.querySelector('[data-shot="bakery-start"]');
        const box = start.parentElement.getBoundingClientRect();
        const past = [...start.querySelectorAll('button, span, h3')].filter(e => {
          const r = e.getBoundingClientRect();
          return r.width && (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom - 8);
        });
        const shelf = [...document.querySelectorAll('[data-shot="front-treat"]')].filter(t => t.offsetWidth);
        const names = shelf.map(t => t.lastElementChild);
        // its words against its own place: what runs past the left isn't in scrollWidth, and the next place covers it
        const cut = names.filter(n => {
          const [words, place] = [document.createRange(), n.getBoundingClientRect()];
          words.selectNodeContents(n.firstElementChild);
          return [...words.getClientRects()].some(r => r.left < place.left + 1 || r.right > place.right - 1 || r.bottom > place.bottom);
        });
        const uneven = new Set(names.map(n => Math.round(n.getBoundingClientRect().top))).size > 1;
        const parts = [...start.querySelectorAll('[data-part]:not([data-part] [data-part])')].filter(e => e.tagName === 'SECTION').map(e => e.getBoundingClientRect());
        const under = document.querySelector('[data-shot="bakery-case"]').getBoundingClientRect().bottom > Math.min(...parts.map(r => r.top));
        return [...past.map(e => `${e.dataset.shot ?? e.className} runs out`), ...cut.map(n => `${n.textContent} is cut`), ...(uneven ? ['the shelf is uneven'] : []), ...(under ? ['the case is over the choices'] : [])].slice(0, 4);
      });
      report(bad.length === 0, `the start page fits at ${width}×${height}, ${baked} baked`, bad);
      await g.close();
    };
    // the last six are on the shelf
    const long = ['oatmeal-raisin', 'pretzel-crunch', 'strawberry-jam', 'blueberry-crumb', 'waffle-and-butter', 'raspberry-ripple', 'double-chocolate', 'cookies-and-cream', 'marshmallow-campfire'];
    const FRONTS = [[3, {}], [12, { setup: { inCase: Object.fromEntries(long.map(id => [id, 1])) } }], [36, { unlockAll: true }]];
    await each(report, Object.fromEntries(SIZES.flatMap(s => FRONTS.map(f => [`the start page at ${s[0]}×${s[1]}, ${f[0]} baked`, () => front(s, f)]))));
  },

  async fit(report) {
    // nothing runs out of the stage, or under anything else in it, as a round goes
    const out = g =>
      g.page.evaluate(() => {
        const box = document.querySelector('[data-shot="stage"]').getBoundingClientRect();
        const round = document.querySelector('[data-shot="bakery-round"]');
        const name = e => e.dataset.shot ?? e.className;
        const past = [...round.querySelectorAll('*')]
          .filter(e => !(e instanceof SVGElement))
          .map(e => [e, e.getBoundingClientRect()])
          .filter(([, r]) => r.width && (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1))
          .map(([e]) => `${name(e)} runs out`);
        const parts = [...round.children].map(e => [e, e.getBoundingClientRect()]);
        const under = (c, r) => {
          const b = c.getBoundingClientRect();
          return b.height && (b.top < r.top - 8 || b.bottom > r.bottom + 8);
        };
        const inside = parts.flatMap(([e, r]) => [...e.querySelectorAll('*')].filter(c => !c.closest('[data-state="hop"]') && under(c, r)).map(c => `${name(c)} past its part`));
        // Luna's clue under the stage, whole, its words inside it
        const clue = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Hear my clue');
        const pad = clue && Math.min(parseFloat(getComputedStyle(clue).paddingLeft), parseFloat(getComputedStyle(clue).paddingRight));
        const text = clue && document.createRange();
        text?.selectNodeContents(clue);
        const tight = clue && text.getBoundingClientRect().width > clue.clientWidth - pad * 2 + 1;
        return [...past, ...inside, ...(tight ? ['the clue button is squeezed'] : [])].slice(0, 4);
      });
    const words = async g => {
      await g.page.waitForSelector(`${at('bakery-counter')} button[data-cookie]`);
      return (await g.now()).order;
    };
    const ROUNDS = {
      async build(g, see) {
        await see('as it opens');
        const order = await words(g);
        await g.miss(1);
        await see('after a miss');
        await g.build(order);
        await g.solved();
        await wait(400);
        await see('solved');
        await g.next();
        await words(g);
      },
      async fix(g, see) {
        await g.build(await words(g));
        await g.phase('alone');
        // grown and settled: measured sooner, it was always still its small self
        await g.page.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelector('[data-shot="bakery-said"]')).transform).a > 1.2 && !document.querySelector('[data-shot="bakery-said"]').getAnimations().length, { timeout: 8000, polling: 20 }).catch(() => report(false, 'fix: the capital step\'s line was never seen grown'));
        await see('the capital step, its line alone');
        await g.phase('capital');
        await g.tapBelt(2);
        await wait(1500);
        await see('a wrong cookie tapped');
        await g.tapBelt(0);
        await g.phase('end');
        await see('the end marks');
        await g.tapEnd(false);
        await wait(1500);
        await see('a wrong end mark');
        await g.tapEnd(true);
        await g.solved();
        await wait(400);
        await see('solved');
      },
      async which(g, see) {
        await see('as it opens');
        for (let n = 1; n < 3; n += 1) {
          await g.pick(false);
          await wait(1500);
          await see(`${n} wrong`);
        }
      }
    };
    // every sentence there is, in the game's own row and at its own sizes
    const all = {
      build: g =>
        g.page.evaluate(async () => {
          const { BAKERY_SENTENCES: B } = await import('/src/data/bakerySentences.ts');
          const { cookieSize } = await import('/src/apps/reading/games/SentenceBakery/Bakery.tsx');
          await document.fonts.ready;
          const shop = document.querySelector('[data-shot="bakery-round"]');
          const row = document.querySelector('[data-shot="bakery-belt"]');
          const line = document.querySelector('[data-shot="bakery-line"]');
          const counter = document.querySelector('[data-shot="bakery-counter"]');
          const cookie = counter.querySelector('[data-cookie]').cloneNode(true);
          const mark = row.querySelector('[data-mark]').cloneNode(true);
          const bad = [];
          for (const { text } of Object.values(B).flatMap(l => Object.values(l).flat())) {
            const words = text.slice(0, -1).split(' ');
            const size = cookieSize(words);
            shop.dataset.wide = size.wide;
            shop.dataset.narrow = size.narrow;
            const cookies = words.map(w => {
              const c = cookie.cloneNode(true);
              c.lastChild.textContent = w; // the word; its dough is before it
              return c;
            });
            row.replaceChildren(...cookies, mark);
            // the stage already stands off the screen's edge; 8px more each side
            const room = line.clientWidth - 16;
            const wide = row.offsetWidth;
            const squeezed = cookies.some(c => c.scrollWidth > c.clientWidth + 1);
            counter.replaceChildren(...cookies.map(c => c.cloneNode(true)));
            const low = Math.max(...[...counter.children].map(c => c.getBoundingClientRect().bottom)) > counter.getBoundingClientRect().bottom;
            if (wide > room || squeezed || low) bad.push(`${text} ${wide} in ${room}${squeezed ? ' squeezed' : ''}${low ? ' off the counter' : ''}`);
          }
          return bad;
        }),
      // with both wrong ones picked, the longest reason beside each: nothing may grow
      which: g =>
        g.page.evaluate(async () => {
          const { BAKERY_SENTENCES: B } = await import('/src/data/bakerySentences.ts');
          await document.fonts.ready;
          const counter = document.querySelector('[data-shot="bakery-counter"]');
          const tall = counter.getBoundingClientRect().height;
          const ways = [...document.querySelectorAll('[data-shot="bakery-way"]')];
          const written = ways.map(w => w.querySelector('[data-shot="bakery-written"]'));
          // each sentence as its own mistake is marked, beside the longest reason there is
          const marks = written.map(w => w.querySelector('[data-part]')?.cloneNode(true));
          const write = (w, mark, text) => {
            const kind = mark?.dataset.part;
            const at = () => mark.cloneNode(true);
            if (!kind) w.textContent = text;
            else if (kind === 'end') w.replaceChildren(text.slice(0, -1), at());
            else if (kind === 'capital') w.replaceChildren(Object.assign(at(), { textContent: text[0].toLowerCase() }), text.slice(1));
            else w.replaceChildren(...text.split(' ').flatMap((word, i) => (i ? [at(), word] : [word])));
          };
          for (const w of written) if (w.nextElementSibling) w.nextElementSibling.innerHTML = '<span>a → A</span>It starts with a little letter.';
          const least = Math.min(...ways.map(w => w.getBoundingClientRect().height));
          const bad = [];
          for (const { text } of Object.values(B).flatMap(l => Object.values(l).flat())) {
            written.forEach((w, i) => write(w, marks[i], text));
            const boxes = ways.map(w => w.getBoundingClientRect());
            const cut = ways.some(w => w.scrollWidth > w.clientWidth + 1 || w.scrollHeight > w.clientHeight + 1);
            const grew = boxes.some(b => b.height > least + 1) || counter.getBoundingClientRect().height > tall + 1;
            if (cut || grew) bad.push(`${text}${cut ? ' cut' : ''}${grew ? ' grows' : ''}`);
          }
          return bad;
        })
    };
    // what's past the stage of the how-to step that's open, over its whole loop
    const stepCuts = (g, i) =>
      g.page.evaluate(async i => {
        document.querySelectorAll('[data-shot="howto-section"]')[i].click();
        await new Promise(r => setTimeout(r, 200));
        const seen = new Set();
        const frames = new Set();
        const end = performance.now() + 6000;
        while (performance.now() < end) {
          const stage = document.querySelector('[data-shot="howto-stage"]');
          const frame = stage.querySelector('[data-frame]')?.dataset.frame;
          await new Promise(r => setTimeout(r, frames.has(frame) ? 60 : 450)); // what lands has landed
          if (frames.has(frame)) continue;
          frames.add(frame);
          const s = stage.getBoundingClientRect();
          for (const el of stage.querySelectorAll('*')) {
            if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) continue;
            const b = el.getBoundingClientRect();
            if (b.height && (b.top < s.top - 1 || b.bottom > s.bottom + 1 || b.left < s.left - 1 || b.right > s.right + 1)) {
              seen.add(`step ${i + 1}: ${el.dataset?.shot ?? el.getAttribute('class') ?? el.tagName} ${Math.round(b.top - s.top)} to ${Math.round(b.bottom - s.top)} of ${Math.round(s.height)}`);
            }
          }
        }
        return [...seen].slice(0, 2);
      }, i);
    const size = async ([width, height, phone], way) => {
      const where = `${way} at ${width}×${height}`;
      const g = await open(report, { grade: 'grade2', setup: { way, length: 'longer', size: 10 }, width, height, phone });
      await g.tap('bakery-go');
      await g.page.waitForSelector(at('howto-begin'));
      await g.tap('howto-begin');
      await g.page.waitForSelector(at('howto-stage'));
      const steps = (await g.page.$$(at('howto-section'))).length;
      const cut = [];
      for (let i = 0; i < steps; i += 1) cut.push(...(await stepCuts(g, i)));
      report(cut.length === 0, `how to play, ${where}: all ${steps} steps fit their stage`, cut);
      await g.tap('howto-skip');
      await g.page.waitForSelector(at('bakery-round'));
      await wait(500);
      const off = [];
      await ROUNDS[way](g, async what => {
        const bad = await out(g);
        if (bad.length) off.push([what, bad]);
      });
      report(off.length === 0, `${where}: a round stays inside the stage`, off);
      if (all[way]) {
        const bad = await all[way](g);
        report(bad.length === 0, `${where}: every sentence fits`, `${bad.length}: ${bad.slice(0, 4).join('; ')}`);
      }
      await g.close();
    };
    await each(report, Object.fromEntries(SIZES.flatMap(s => WAYS.map(way => [`${way} at ${s[0]}×${s[1]}`, () => size(s, way)]))));
  }
};

let failed = 0;
let ran = 0;
const fails = [];
// `plays` is nine pages on its own, so the rest go first, side by side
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
      try {
        await PARTS[name](report);
      } catch (e) {
        report(false, `${name} stopped: ${e.message.split('\n')[0]}`);
      }
      console.log(`${name}\n  ${lines.join('\n  ')}`);
    })
  );
const wanted = Object.keys(PARTS).filter(n => !only || only.split(',').includes(n));
// … and so does `front`, whose 15 pages beside fit's 15 were too many to load in time
const ALONE = ['front', 'plays'];
await run(wanted.filter(n => n === 'front'));
await run(wanted.filter(n => !ALONE.includes(n)));
await run(wanted.filter(n => n === 'plays'));
await browser.close();
console.log(failed ? `\n${failed} of ${ran} FAILED\n${fails.join('\n')}` : `\nALL PASS (${ran})`);
process.exit(failed ? 1 : 0);
