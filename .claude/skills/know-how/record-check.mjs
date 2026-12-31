#!/usr/bin/env node
// Does the recording page save a take where git ignores it? (VOX-7)
//
//   node .claude/skills/know-how/record-check.mjs <stand-in.wav>
//
// It starts its own dev server, whose takes go to an empty temporary folder
// (LUNA_TAKES_DIR, scripts/voice/takes-server.mjs): Alex's own takes are never
// read, written or dropped, and a hash of them before and after proves it
// (BUG-39). The page's microphone is a stand-in that plays the given WAV on a
// loop, so no one has to speak: headless Chrome on the Mac hangs on any
// microphone request, even its own fake one (2026-11-22), so `getUserMedia` is
// replaced with a stream of the clip. The real microphone is Alex's to try.
// It checks:
//   - the page shows every group in its list (src/dev/RecordPage/sounds.ts),
//     each with its bar, and every sound and letter name once, all its slots;
//   - a take recorded and stopped is saved as a WAV that isn't silent, the
//     page says so, and its Hear button plays it back from the dev server;
//   - git ignores the takes folder;
//   - the save refuses a name that isn't a take, and a body that isn't a WAV.

import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromePath } from '../../../scripts/chrome-path.cjs';

const standIn = process.argv.slice(2).find(a => a.endsWith('.wav'));
if (!standIn) {
  console.error('usage: node .claude/skills/know-how/record-check.mjs <stand-in.wav>');
  process.exit(1);
}
const ALEXS = resolve('scripts/voice/takes');
const hashOfAlexs = () => {
  const h = createHash('sha256');
  const files = existsSync(ALEXS) ? readdirSync(ALEXS, { recursive: true, withFileTypes: true }).filter(f => f.isFile()) : [];
  for (const path of files.map(f => join(f.parentPath, f.name)).sort()) h.update(path).update(readFileSync(path));
  return h.digest('hex');
};
const alexsBefore = hashOfAlexs();
const TAKES = mkdtempSync(join(tmpdir(), 'record-check-'));
process.env.LUNA_TAKES_DIR = TAKES;
const { createServer } = await import('vite');
const server = await createServer({ server: { port: 5260, strictPort: false }, logLevel: 'error' });
await server.listen();
const port = server.httpServer.address().port;
const results = [];
const ok = (name, pass, detail = '') => {
  results.push(pass);
  console.log(`${pass ? '✅' : '❌'} ${name}${detail !== '' ? `  (${detail})` : ''}`);
};
const wait = ms => new Promise(r => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: chromePath(),
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required']
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(clip => {
  navigator.mediaDevices.getUserMedia = async () => {
    const context = new AudioContext();
    const bytes = Uint8Array.from(atob(clip), c => c.charCodeAt(0));
    const source = context.createBufferSource();
    source.buffer = await context.decodeAudioData(bytes.buffer);
    source.loop = true;
    const out = context.createMediaStreamDestination();
    source.connect(out);
    source.start();
    return out.stream;
  };
}, readFileSync(standIn).toString('base64'));
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(`http://localhost:${port}/?record`, { waitUntil: 'networkidle0' });
await page.waitForSelector('[data-shot="record-card"]');

// every group in the page's own list, with a progress bar each, one shown at a time
const want = await page.evaluate(async () => {
  const { GROUPS, RECORD_SOUNDS, slotsOf, takeName } = await import('/src/dev/RecordPage/sounds.ts');
  return {
    groups: GROUPS.map(g => g.label),
    // every sound, by the group it says it's in: one whose group is gone is never shown
    takes: RECORD_SOUNDS.flatMap(s => slotsOf(s).map(slot => takeName(s, slot))).sort(),
    sounds: RECORD_SOUNDS.length
  };
});
const groups = await page.$$('[data-shot="record-group"]');
const bars = await page.$$('[data-shot="record-group"] [role="progressbar"]');
ok('every group is there, each with its progress bar', want.groups.length > 0 && groups.length === want.groups.length && bars.length === groups.length, `${groups.length} of ${want.groups.length} groups, ${bars.length} bars`);
const counts = [];
const shown = [];
for (const g of groups) {
  await (await g.$('button')).click();
  await wait(100);
  counts.push((await page.$$('[data-shot="record-card"]')).length);
  shown.push(...await page.$$eval('[data-shot="record-take"]', els => els.map(e => e.getAttribute('data-take'))));
}
ok('the groups hold every sound and letter name once, with all its slots', counts.reduce((a, b) => a + b, 0) === want.sounds && shown.sort().join() === want.takes.join(), `${counts.join(' + ')} of ${want.sounds} cards, ${shown.length} of ${want.takes.length} slots`);

const before = await page.evaluate(() => fetch('/__takes').then(r => r.json()));
ok('the takes folder here is empty, not Alex’s', before.length === 0, before.length);
const name = await page.$eval('[data-shot="record-take"]', e => e.getAttribute('data-take'));
if (before.length === 0) {
  await (await page.$(`[data-take="${name}"]`)).click();
  await wait(2500);
  const live = await page.$(`[data-take="${name}"]`);
  ok('… it records: the button says Stop', (await live.evaluate(e => e.textContent)).includes('Stop'));
  // the space bar stops it, as Alex would
  await page.keyboard.press('Space');
  let saved = false;
  for (let t = 0; t < 40 && !saved; t++) {
    await wait(100);
    saved = (await page.evaluate(() => fetch('/__takes').then(r => r.json()))).includes(name);
  }
  ok(`the space bar stops it and it's saved as ${name}`, saved);
  const path = join(TAKES, name);
  if (saved && existsSync(path)) {
    const wav = readFileSync(path);
    const rate = wav.readUInt32LE(24);
    let peak = 0;
    for (let i = 44; i + 1 < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
    const seconds = (wav.length - 44) / 2 / rate;
    ok('… a 16-bit mono WAV, not silent', wav.readUInt16LE(22) === 1 && wav.readUInt16LE(34) === 16 && peak > 1000, `${rate} Hz, ${seconds.toFixed(1)} s, peak ${peak}`);
  }
  const note = await page.evaluate(n => document.querySelector(`[data-take="${n}"]`).closest('li').textContent, name);
  ok('… the page says it was saved', /Saved|Too loud|Very quiet/.test(note), note.replace(/\s+/g, ' ').trim());
  const heard = await page.evaluate(async n => {
    const r = await fetch(`/__takes/${n}`);
    return r.ok && r.headers.get('content-type') === 'audio/wav';
  }, name);
  ok('… and the dev server plays it back', heard);
  await page.evaluate(n => fetch(`/__takes/${n}`, { method: 'DELETE' }), name);
  ok('… the test take is dropped again', !existsSync(path));
}

let ignored = false;
try {
  execFileSync('git', ['check-ignore', '-q', 'scripts/voice/takes/sound__B__take1.wav']);
  ignored = true;
} catch {}
ok('git ignores the takes folder', ignored);

const refused = await page.evaluate(async () => [
  (await fetch('/__takes/notes.txt', { method: 'PUT', body: 'hi' })).status,
  (await fetch('/__takes/sound__B__take1.wav', { method: 'PUT', body: 'not a wav at all' })).status
]);
ok('the save refuses a name that isn’t a take, and a body that isn’t a WAV', refused[0] === 400 && refused[1] === 400, refused.join(', '));

ok('no page errors', errors.length === 0, errors.join(' | '));
await browser.close();
await server.close();
rmSync(TAKES, { recursive: true, force: true });
ok('Alex’s own takes are byte for byte as they were', hashOfAlexs() === alexsBefore);
const passed = results.every(Boolean);
console.log(passed ? '\nALL PASS' : '\nSOME FAILED');
process.exit(passed ? 0 : 1);
