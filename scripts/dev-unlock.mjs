// "Unlock all"'s password under `npm run dev` (OPS-17). On the live site the
// Worker checks it against the secret UNLOCK_PASSWORD (worker/gate.ts,
// docs/site-password.md). There's no Worker here, so this answers
// POST /unlock the same way: 204 when the password is right, 403 a second
// later when it isn't. The password here is UNLOCK_PASSWORD in .dev.vars
// (git ignores it), or `test` without one; it's read on each try, so an edit
// to .dev.vars needs no restart. Checks get it from devUnlockPassword().
// It only runs under `npm run dev` (apply: 'serve'); the build has none of it.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEV_VARS = join(dirname(fileURLToPath(import.meta.url)), '..', '.dev.vars');
/** With no UNLOCK_PASSWORD in .dev.vars: a stand-in for this Mac only, never the live one. */
const FALLBACK = 'test';
const WRONG_WAIT_MS = 1000;

/** The password `npm run dev` takes for "Unlock all". */
export function devUnlockPassword() {
  if (!existsSync(DEV_VARS)) return FALLBACK;
  for (const line of readFileSync(DEV_VARS, 'utf8').split('\n')) {
    const m = line.match(/^\s*UNLOCK_PASSWORD\s*=\s*(.*?)\s*$/);
    if (m) return m[1].replace(/^(["'])(.*)\1$/, '$2');
  }
  return FALLBACK;
}

export function unlockServer() {
  return {
    name: 'luna-unlock',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/unlock', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', chunk => {
          body += chunk;
          if (body.length > 10_000) req.destroy();
        });
        req.on('end', () => {
          const tried = new URLSearchParams(body).get('password') ?? '';
          const right = tried !== '' && tried === devUnlockPassword();
          setTimeout(() => {
            res.statusCode = right ? 204 : 403;
            res.setHeader('Cache-Control', 'no-store');
            res.end();
          }, right ? 0 : WRONG_WAIT_MS);
        });
      });
    }
  };
}
