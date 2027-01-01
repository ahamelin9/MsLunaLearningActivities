#!/usr/bin/env node
// Review shots of Mochi's Hide & Seek (GAME-22): its start page and club, every
// state of a round at each level, who comes out, the end and how to play.
//
//   node .claude/skills/know-how/mochi-shot.mjs <outDir> [port=5199] [size=1024x768] [theme=light|dark] [only=start,l1,l2,l3,l4,l5,friend,howto,drawings]
//
// Needs Vite on the port. Its parts run side by side, about 20 seconds in all.
// Files: <theme>-<width>-<part>-<state>.png.

import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { at, mochiPage } from './mochi-page.mjs';

const args = process.argv.slice(2);
const out = args.find(a => !a.includes('=') && !/^\d+$/.test(a));
if (!out) throw new Error('give a folder for the shots');
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const given = (name, or) => args.find(a => a.startsWith(`${name}=`))?.slice(name.length + 1) ?? or;
const [width, height] = given('size', '1024x768').split('x').map(Number);
const theme = given('theme', 'light');
const only = given('only')?.split(',');
const wait = ms => new Promise(r => setTimeout(r, ms));
mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
});
const failed = (ok, what) => ok || console.log('❌', what);
const open = more => mochiPage(browser, port, failed, { width, height, phone: width < 600, theme, ...more });
const shooter = (g, part) => async (state, ms = 700) => {
  await wait(ms);
  await g.page.screenshot({ path: `${out}/${theme}-${width}-${part}-${state}.png` });
};
const MET = { waffles: 1, clover: 2, juniper: 1, marigold: 1, sprout: 1, flurry: 1 };

/** One level: as it opens, a miss, a second, and solved. */
const level = (n, grade, words) => async () => {
  const g = await open({ grade, picks: { levels: [n], size: 10 }, only: words });
  const shot = shooter(g, `l${n}`);
  await g.start();
  await shot('1-asked', 900);
  // a word of a sentence under the pointer has a tile (GAME-28)
  if (n === 3 || n === 4 || n === 6) {
    const word = (await g.page.$$(at('mochi-word')))[2];
    const box = await word.boundingBox();
    await g.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await shot('1b-touched');
    await g.page.mouse.move(2, 2);
  }
  await g.miss();
  await shot('2-miss');
  if (n === 3 || n === 4) {
    await g.miss();
    await g.miss();
    await shot('3-glows');
  }
  if (n === 4) {
    await g.tapTile((await g.now()).right);
    await shot('4-step-2');
    await g.miss();
    await shot('5-step-2-miss');
  }
  await g.solve();
  await shot('6-solved', 900);
  await g.close();
};

const PARTS = {
  async start() {
    const g = await open({ grade: 'grade2', picks: { levels: [1, 3], size: 20 }, club: MET });
    const shot = shooter(g, 'start');
    await shot('1-grade2');
    await g.tap('mochi-club');
    await shot('2-club');
    await g.close();
    const older = await open({ grade: 'grade34' });
    await shooter(older, 'start')('3-grade34');
    await older.close();
    const full = await open({ grade: 'grade1', unlockAll: true });
    await shooter(full, 'start')('4-grade1');
    await full.tap('mochi-club');
    await shooter(full, 'start')('5-club-full');
    await full.close();
  },
  l1: level(1, 'grade1'),
  l2: level(2, 'grade1'),
  l3: level(3, 'grade2'),
  l4: level(4, 'grade34'),
  l5: level(5, 'grade34'),
  l6: level(6, 'grade34'),
  // 30 questions, so a friend comes out of each of the three places
  async friend() {
    const g = await open({ grade: 'grade1', picks: { levels: [1, 2], size: 30 }, club: MET });
    await g.start();
    for (let i = 1; i <= 30; i++) {
      if (i % 3 === 1) await g.miss();
      await g.solve();
      if (i % 10 === 0) {
        const where = await g.hideout();
        await shooter(g, 'friend')(`${where}-1-someone`, 900);
        await g.tap('mochi-someone');
        await shooter(g, 'friend')(`${where}-2-out`, 1600);
      }
      await g.next();
    }
    await shooter(g, 'end')('1-page', 2500);
    await g.close();
  },
  // every drawing at once: each friend out of each place, and Mochi in every picture
  async drawings() {
    const g = await open({ grade: 'grade1' });
    const sheet = async (name, cols, wide) => {
      await g.page.evaluate(async (name, cols, wide) => {
        const scene = await window.__mod('/src/apps/reading/games/HideAndSeek/Mochi/scene.ts');
        const { friendArt } = await window.__mod('/src/apps/reading/games/HideAndSeek/Mochi/friendArt.ts');
        const { FRIENDS } = await window.__mod('/src/apps/reading/games/HideAndSeek/friends.ts');
        const { HIDEOUTS } = await window.__mod('/src/apps/reading/games/HideAndSeek/rounds.ts');
        const { THINGS } = await window.__mod('/src/data/hideAndSeek.ts');
        const box = document.querySelector('[data-shot="mochi-scene"]').getAttribute('viewBox');
        const all = name === 'friends'
          ? HIDEOUTS.flatMap(at => [scene.hideoutArt(at), ...FRIENDS.map(f => scene.hideoutArt(at, friendArt(f.id)))]).map(art => ['60 0 280 312', art])
          : Object.entries(THINGS).flatMap(([thing, { places }]) => places.map(place => [box, scene.sceneArt({ thing, place })]));
        document.body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px;width:${wide}px;background:#fff">${all.map(([view, art]) => `<svg viewBox="${view}" width="100%">${art}</svg>`).join('')}</div>`;
      }, name, cols, wide);
      await wait(1600);
      await g.page.setViewport({ width: wide, height: 600, hasTouch: true });
      await (await g.page.$('body > div')).screenshot({ path: `${out}/${theme}-drawings-${name}.png` });
    };
    await sheet('friends', 21, 2400);
    await g.enter();
    await sheet('places', 13, 2000);
    await g.close();
  },
  async howto() {
    const all = await open({ grade: 'grade34', picks: { levels: [3, 4, 5, 6], size: 20 } });
    const some = await open({ grade: 'grade1', picks: { levels: [1, 2], size: 20 } });
    await Promise.all([[all, 'howto-34'], [some, 'howto-1']].map(async ([g, part]) => {
      await g.tap('mochi-go');
      await g.page.waitForSelector(at('howto-begin'));
      await shooter(g, part)('0-opening');
      await g.tap('howto-begin');
      for (let i = 1; await g.has('howto-stage'); i++) {
        const id = await g.page.$eval(at('howto-stage'), e => e.dataset.howto);
        // each late in its animation, where its point shows
        await shooter(g, part)(`${i}-${id}`, { paws: 5300, club: 4200, what: 1000 }[id] ?? 4200);
        await g.tap('howto-next');
        await wait(100);
      }
      await g.close();
    }));
  }
};
// a style or import error keeps the whole game from loading: say so at once
const probe = await fetch(`http://localhost:${port}/src/apps/reading/games/index.ts`).catch(() => null);
if (!probe?.ok) throw new Error(`Vite on ${port} can't serve the game; its log says why`);
const from = Date.now();
await Promise.all(Object.entries(PARTS).filter(([name]) => !only || only.includes(name)).map(([name, run]) => run().catch(e => failed(false, `${name}: ${e.message}`))));
await browser.close();
console.log(`${Math.round((Date.now() - from) / 1000)}s`);
// a page still closing would keep it waiting
process.exit(0);
