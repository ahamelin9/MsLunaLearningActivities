#!/usr/bin/env node
// Does the library's Squishy Shelf card show as many squishies as fit (DES-44)?
//
//   node .claude/skills/know-how/plank-check.mjs [port=5199] [shots=<dir>] [label=after] [--no-check]
//
// Needs Vite running on the port. At the four iPads, a laptop and a big screen,
// at Kindergarten (with the lessons done beside it) and 3rd & 4th (without),
// with 0, 2, 8 and all 18 kinds found:
//   - as many of the latest as fit stand on the plank, the newest first;
//   - none is cut off, and none is drawn where nobody sees it (a hidden one
//     could still be reached with the keyboard);
//   - with fewer than three found, empty spots make up three, where they fit;
//   - turning the iPad or resizing the window changes how many.
// shots=<dir> also saves the welcome row with 8 found, in light and dark.
import { mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { chromePath } from '../../../scripts/chrome-path.cjs';
import { setTheme } from './set-theme.mjs';

const args = process.argv.slice(2);
const port = args.find(a => /^\d+$/.test(a)) ?? '5199';
const shots = args.find(a => a.startsWith('shots='))?.slice(6);
const label = args.find(a => a.startsWith('label='))?.slice(6) ?? 'after';
const SIZES = [[744, 1133], [820, 1180], [1024, 768], [1180, 820], [1440, 900], [1920, 1080]];
const GRADES = ['kindergarten', 'grade34'];
const at = n => `[data-shot="${n}"]`;
const wait = ms => new Promise(r => setTimeout(r, ms));
let failed = 0;
const ok = (name, pass, detail = '') => { if (!pass) failed++; console.log(`${pass ? '✅' : '❌'} ${name}${detail ? `  (${detail})` : ''}`); };

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--mute-audio'] });
const page = await browser.newPage();
// an iPad from the start: 800×600, puppeteer's own, opens the page as a phone (index.html)
await page.setViewport({ width: 1180, height: 820 });
await page.evaluateOnNewDocument(() => { window.speechSynthesis.speak = () => {}; });

const open = async (grade, found) => {
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  const newest = await page.evaluate(async (g, n) => {
    const { SQUISHY_KINDS } = await import('/src/apps/reading/engine/squishies.ts');
    const kinds = SQUISHY_KINDS.slice(0, n);
    localStorage.clear();
    localStorage.setItem('ms_luna_learning_progress_v1', JSON.stringify({ selectedGrade: g, stickers: kinds.map(k => `${k.kind}:${k.usual}`) }));
    return kinds.map(k => k.name).reverse();
  }, grade, found);
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle0' });
  await page.click(at('open-reading'));
  await page.waitForSelector(at('hub'));
  await wait(400);
  return newest;
};
/** What stands on the plank, and the room left on it. */
const plank = () => page.evaluate(() => {
  const row = document.querySelector('[data-shot="hub-tin"] [data-shot="hub-plank"]');
  if (!row || !row.getClientRects().length) return null;
  const box = row.getBoundingClientRect();
  const css = getComputedStyle(row);
  const inner = row.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  const all = [...row.children].map(e => ({ r: e.getBoundingClientRect(), name: (e.getAttribute('aria-label') ?? e.querySelector('[aria-label]')?.getAttribute('aria-label') ?? '').split(',')[0], slot: e.getAttribute('aria-hidden') === 'true' }));
  const cut = all.filter(({ r }) => r.left < box.left - 0.5 || r.right > box.right + 0.5 || r.bottom > box.bottom + 0.5).length;
  const one = all[0]?.r.width ?? 0;
  const gap = parseFloat(css.columnGap);
  return { names: all.filter(a => !a.slot).map(a => a.name), slots: all.filter(a => a.slot).length, cut, spare: inner - all.length * one - (all.length - 1) * gap, need: 64 + gap };
});

if (!args.includes('--no-check')) {
  for (const grade of GRADES) {
    const counts = [];
    for (const found of [0, 2, 8, 18]) {
      const newest = await open(grade, found);
      for (const [width, height] of SIZES) {
        await page.setViewport({ width, height });
        await wait(150);
        const p = await plank();
        const name = `${grade} ${width}×${height}, ${found} found`;
        if (!p) { ok(name, false, 'no plank'); continue; }
        const n = p.names.length;
        const inOrder = p.names.every((x, i) => newest[i] === x);
        const full = n + p.slots >= Math.max(found, 3) || p.spare < p.need;
        const slotsRight = p.slots === 0 || n + p.slots <= 3;
        const runsOver = await page.evaluate(() => { const h = document.querySelector('[data-shot="hub"]'); return h.scrollWidth > h.clientWidth; });
        ok(name, p.cut === 0 && inOrder && full && slotsRight && !runsOver && n + p.slots > 0, `${n} squishies${p.slots ? `, ${p.slots} empty` : ''}${p.cut ? `, ${p.cut} CUT OFF` : ''}${inOrder ? '' : `, not the newest: ${p.names}`}${full ? '' : `, room for more: ${Math.round(p.spare)}px`}`);
        if (found === 18) counts.push(n);
      }
    }
    ok(`${grade}: a wider screen shows more`, counts.at(-1) > counts[2] && counts[3] > counts[2] && counts[1] >= counts[0], counts.join(', '));
  }
}

if (shots) {
  mkdirSync(shots, { recursive: true });
  for (const theme of ['light', 'dark']) for (const grade of GRADES) for (const [width, height] of [...SIZES.slice(0, 5), [927, 614]]) {
    await setTheme(page, theme);
    await page.setViewport({ width, height, deviceScaleFactor: 1 });
    await open(grade, 8);
    if (theme === 'dark') await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await wait(600);
    await page.screenshot({ path: `${shots}/${label}-${theme}-${grade}-${width}.png`, clip: { x: 0, y: 0, width, height: Math.min(height, 460) } });
  }
}
await browser.close();
if (!args.includes('--no-check')) console.log(failed ? `\n❌ ${failed} failed` : '\nALL PASS');
process.exit(failed ? 1 : 0);
