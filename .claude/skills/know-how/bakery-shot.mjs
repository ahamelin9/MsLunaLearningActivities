#!/usr/bin/env node
// Review shots of Sentence Bakery (GAME-23): its start page and its case, and
// every state of a round in each way to play, with the batch's treat and the
// end.
//
//   node .claude/skills/know-how/bakery-shot.mjs <outDir> [port=5199] [size=1024x768] [theme=light|dark] [grade=0|1|2] [only=start|build|fix|which|howto]
//
// Needs Vite on the port. Luna is silent and quick, as in bakery-play-check.
// Its parts run side by side, about 25 seconds in all.
// Files: <theme>-<width>-<part>-<state>.png.

import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { bakeryPage } from './bakery-page.mjs';

const args = process.argv.slice(2);
const out = args.find(a => !a.includes('=') && !/^\d+$/.test(a));
if (!out) throw new Error('give a folder for the shots');
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const given = (name, or) => args.find(a => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? or;
const [width, height] = given('size', '1024x768').split('x').map(Number);
const theme = given('theme', 'light');
const grade = ['kindergarten', 'grade1', 'grade2'][Number(given('grade', '1'))];
const only = given('only');
const wait = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
});
const failed = (ok, what) => ok || console.log('❌', what);
const open = more => bakeryPage(browser, port, failed, { grade, width, height, phone: width < 600, theme, ...more });
const shooter = (g, part) => async (state, ms = 700) => {
  await wait(ms);
  await g.page.screenshot({ path: `${out}/${theme}-${width}-${part}-${state}.png` });
};

const PARTS = {
  async start() {
    const g = await open({ setup: { way: 'fix' } });
    const shot = shooter(g, 'start');
    await shot('1-page');
    await g.tap('bakery-case');
    await shot('2-case');
    await g.close();
    const some = ['oatmeal-raisin', 'lemon-cloud', 'apple-pie', 'mint-chip', 'marshmallow-campfire', 'honey-bee', 'red-velvet', 'lime-pie', 'night-sky'];
    const twelve = await open({ setup: { inCase: Object.fromEntries(some.map(id => [id, 1])) } });
    await shooter(twelve, 'start')('4-12-baked');
    await twelve.close();
    const full = await open({ unlockAll: true, setup: { inCase: { 'honey-bee': 3 } } });
    await shooter(full, 'start')('5-36-baked');
    await full.tap('bakery-case');
    await shooter(full, 'start')('3-case-full');
    await full.close();
  },
  async build() {
    const g = await open({ setup: { length: 'longer', size: 10 } });
    const shot = shooter(g, 'build');
    await g.start();
    await shot('1-round');
    await g.build((await g.now()).order.slice(0, 3));
    await shot('2-partway');
    await g.solve();
    await g.next();
    await g.miss(2);
    await shot('3-miss');
    await g.miss(2);
    await g.miss(2);
    await shot('4-third-miss');
    await g.solve();
    await shot('5-solved');
    await g.next();
    for (let i = 2; i < 10; i += 1) {
      if (i === 6) await g.miss(1);
      await g.solve();
      if (i === 4) await shot('6-batch', 1000);
      await g.next();
    }
    await g.page.waitForSelector('[data-shot="bakery-summary"]');
    await shot('7-end', 2500);
    await g.close();
  },
  async fix() {
    const g = await open({ setup: { way: 'fix', length: 'longer', size: 10 }, sentences: ['My grandpa wore his favorite sweater.', 'Many children ride the bus.'] });
    const shot = shooter(g, 'fix');
    await g.start();
    await shot('1-words');
    await g.build((await g.now()).order);
    await g.phase('alone');
    await shot('2-capital-alone', 500);
    await g.phase('capital');
    await g.page.waitForFunction(() => document.querySelectorAll('[data-shot="bakery-belt"] [data-cookie]')[2]?.dataset.state === 'hop', { polling: 20 });
    await shot('3-capital-hop', 170);
    await g.tapBelt(2);
    await shot('4-capital-miss');
    await g.tapBelt(0);
    await shot('5-capital-grows', 300);
    await g.phase('end');
    await shot('6-end-mark', 300);
    await g.tapEnd(false);
    await shot('7-end-mark-miss');
    await g.tapEnd(true);
    await g.solved();
    await shot('8-solved');
    await g.close();
    const i = await open({ setup: { way: 'fix', length: 'short', size: 10 }, sentences: ['I see a frog.'] });
    await i.start();
    await i.build((await i.now()).order);
    await i.phase('end');
    await shooter(i, 'fix')('9-I-skips');
    await i.close();
  },
  async which() {
    const g = await open({ setup: { way: 'which', length: 'longer', size: 10 } });
    const shot = shooter(g, 'which');
    await g.start();
    await shot('1-round');
    await g.pick(false);
    await shot('2-miss');
    await g.pick(false);
    await shot('3-second-miss');
    await g.pick(true);
    await g.solved();
    await shot('4-solved');
    await g.close();
  },
  async howto() {
    for (const way of ['build', 'fix', 'which']) {
      // Reduce Motion holds each step still on its point, so every shot shows it
      const g = await open({ setup: { way }, reduced: true });
      await g.tap('bakery-go');
      await g.page.waitForSelector('[data-shot="howto-begin"]');
      await g.tap('howto-begin');
      const steps = await g.page.$$eval('[data-shot="howto-section"]', e => e.length);
      for (let i = 0; i < steps; i += 1) {
        await shooter(g, `howto-${way}`)(`${i + 1}`, 500);
        if (i < steps - 1) await g.tap('howto-next');
      }
      await g.close();
    }
  }
};

await Promise.all(
  Object.entries(PARTS)
    .filter(([name]) => (only ? only === name : true))
    .map(([name, run]) => run().catch(e => console.log(`❌ ${name}: ${e.message}`)))
);
// close() can hang with several of these running at once (2026-12-24)
browser.process()?.kill('SIGKILL');
process.exit(0);
