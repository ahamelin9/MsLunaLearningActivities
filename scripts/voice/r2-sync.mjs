#!/usr/bin/env node
// Luna's clips into the R2 bucket the live site plays them from (OPS-18).
//
//   npm run voice:sync           every clip this Mac hasn't uploaded yet
//   npm run voice:sync -- --all  every clip again (a new bucket, or a record lost)
//
// `npm run voice:render` runs it at its end, so a render's new clips are live
// with the next push. The site's own files leave the clips out (vite.config.ts,
// Workers Free stops at 20,000 files) and the Worker reads them from the bucket
// (worker/gate.ts). A clip's name hashes all that shapes its sound, so a name
// is never reused for another sound: what was uploaded once stays right.
//
// Uploads go through Wrangler, signed in on this Mac (`npx wrangler login`).
// What's been uploaded is kept in .r2-synced.json beside this file, git-ignored:
// without it, everything is uploaded again (the same bytes, about an hour and a half).

import { execFile } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
export const BUCKET = 'luna-voice';
const RECORD = join(here, '.r2-synced.json');
const WRANGLER = join(root, 'node_modules/.bin/wrangler');
const AT_ONCE = 8;
const CLIP = /^[0-9a-f]{16}\.m4a$/;

const readRecord = () => new Set(existsSync(RECORD) ? JSON.parse(readFileSync(RECORD, 'utf8')) : []);
const writeRecord = done => writeFileSync(RECORD, JSON.stringify([...done].sort()));

/** Every clip file under public/voice/<voice>/, with its path. */
function clipsOnDisk() {
  const voices = join(root, 'public/voice');
  const out = [];
  for (const voice of readdirSync(voices, { withFileTypes: true })) {
    if (!voice.isDirectory()) continue;
    for (const file of readdirSync(join(voices, voice.name))) if (CLIP.test(file)) out.push({ file, path: join(voices, voice.name, file) });
  }
  return out;
}

const upload = ({ file, path }) =>
  new Promise(done =>
    execFile(WRANGLER, ['r2', 'object', 'put', `${BUCKET}/${file}`, '--file', path, '--content-type', 'audio/mp4', '--remote'], err =>
      done(!err)
    )
  );

/**
 * Uploads the clips the bucket hasn't had from this Mac (or all of them).
 * Returns how many went up and how many failed; the record keeps the ones that did.
 */
export async function syncToR2({ all = false, log = console.log } = {}) {
  const done = all ? new Set() : readRecord();
  const queue = clipsOnDisk().filter(c => !done.has(c.file));
  if (!queue.length) {
    log('• R2: every clip is in the bucket');
    return { uploaded: 0, failed: 0 };
  }
  log(`• R2: uploading ${queue.length} clip${queue.length === 1 ? '' : 's'} to ${BUCKET}…`);
  let uploaded = 0;
  const failed = [];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (;;) {
        const next = queue.shift();
        if (!next) return;
        if (await upload(next)) {
          done.add(next.file);
          uploaded += 1;
          // kept as it goes, so a stopped run picks up where it left off
          if (uploaded % 100 === 0) writeRecord(done);
        } else failed.push(next.file);
      }
    })
  );
  writeRecord(done);
  log(`• R2: ${uploaded} uploaded${failed.length ? `, ${failed.length} failed` : ''}`);
  if (failed.length) {
    log(`  ✗ ${failed.length} clip${failed.length === 1 ? ' is' : 's are'} not in R2, so the live site can't play ${failed.length === 1 ? 'it' : 'them'}.`);
    log('    Is Wrangler signed in? `npx wrangler whoami`, then `npm run voice:sync`.');
  }
  return { uploaded, failed: failed.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { failed } = await syncToR2({ all: process.argv.includes('--all') });
  if (failed) process.exitCode = 1;
}
