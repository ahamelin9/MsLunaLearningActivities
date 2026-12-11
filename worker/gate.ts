// The password in front of the site (OPS-14; the teacher, 2026-11-12: "people
// not stealing my website"). Every request comes here first (run_worker_first
// in wrangler.jsonc). A device that has signed in gets the site as before;
// one that hasn't gets the password page (gate.html) for a page, and 401 for
// anything else, such as a voice clip. Only the password page's own files
// (its script, styles and fonts) load without signing in.
//
// Signed in means the cookie holds an HMAC of a fixed label, keyed by the
// password: the secret SITE_PASSWORD, set in Cloudflare and never in this
// public repo. So changing the password signs every device out, and with no
// secret set nobody gets in. How to set or change it: docs/site-password.md.
//
// It also checks the Teacher's corner's "Unlock all" password (OPS-17), the
// secret UNLOCK_PASSWORD, for a device that has signed in: POST /unlock.
//
// Luna's clips come from the R2 bucket `luna-voice` (OPS-18), not the site's
// static files: Workers Free stops at 20,000 of those, and the clips alone
// passed it. A signed-in device's /voice/<voice>/<clip>.m4a is read from the
// bucket by its file name, and a copy is kept at the nearby data center, so
// the next device near asks R2 for nothing. A clip's name hashes all that
// shapes its sound (scripts/voice/render.mjs), so its bytes never change and
// the copy can be kept a year. The voice's manifest stays a static file.

/** What the bucket gives back for a clip: R2's object, as much of it as used here. */
interface StoredClip {
  body: ReadableStream;
  httpEtag: string;
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SITE_PASSWORD?: string;
  /** "Unlock all" in the Teacher's corner (OPS-17) */
  UNLOCK_PASSWORD?: string;
  /** Luna's clips, the R2 bucket `luna-voice` (OPS-18) */
  VOICE?: { get(key: string): Promise<StoredClip | null> };
}

/** Lets a copy be kept after the answer has gone (Cloudflare's ExecutionContext). */
interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}

const COOKIE = 'luna_gate';
const LABEL = 'ms-luna-gate-v1';
/** The longest a browser keeps a cookie (400 days), so a device signs in about once a year. */
const KEEP_SECONDS = 400 * 24 * 60 * 60;
/** gate.html, as the asset server names it (it drops the .html). */
const GATE_PAGE = '/gate';
/**
 * What loads before signing in: the password page's own files (Vite's hashed
 * files, the fonts), and Luna's icons with the manifest that lists them
 * (DES-31), which browsers fetch without the cookie.
 */
const OPEN = [/^\/assets\//, /^\/fonts\//, /^\/(icon\.svg|icon-(192|512)\.png|apple-touch-icon\.png|manifest\.webmanifest)$/];
/** A wrong password waits this long, so guessing is slow. */
const WRONG_WAIT_MS = 1000;
/** A clip of Luna's, as the app asks for it: /voice/af_heart/0123456789abcdef.m4a */
const CLIP = /^\/voice\/[a-z_]+\/([0-9a-f]{16}\.m4a)$/;
/** A clip's bytes never change under its name, so the nearby copy keeps a year. */
const KEEP_CLIP = 'public, max-age=31536000, immutable';
/** The device keeps it as long, for itself only: the site is behind a password. */
const DEVICE_KEEPS = 'private, max-age=31536000, immutable';

async function tokenFor(password: string): Promise<string> {
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', text.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, text.encode(LABEL)));
  return btoa(String.fromCharCode(...mac)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The same text, compared in the same time whatever it holds. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function cookieOf(request: Request): string | undefined {
  for (const part of (request.headers.get('Cookie') ?? '').split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === COOKIE) return value.join('=');
  }
  return undefined;
}

async function signedIn(request: Request, env: Env): Promise<boolean> {
  const cookie = cookieOf(request);
  return !!env.SITE_PASSWORD && !!cookie && sameText(cookie, await tokenFor(env.SITE_PASSWORD));
}

const noStore = { 'Cache-Control': 'no-store' };

function goTo(location: string, headers: Record<string, string> = {}): Response {
  return new Response(null, { status: 303, headers: { Location: location, ...noStore, ...headers } });
}

async function passwordPage(request: Request, env: Env): Promise<Response> {
  const page = await env.ASSETS.fetch(new Request(new URL(GATE_PAGE, request.url)));
  const headers = new Headers(page.headers);
  headers.set('Cache-Control', 'no-store');
  return new Response(page.body, { status: 200, headers });
}

async function signIn(request: Request, env: Env): Promise<Response> {
  const form = await request.formData().catch(() => null);
  const tried = String(form?.get('password') ?? '');
  // both sides as HMACs, so the comparison never depends on the password's
  // length; an empty one is wrong before that (an HMAC key can't be empty)
  const right = !!env.SITE_PASSWORD && tried !== '' && sameText(await tokenFor(tried), await tokenFor(env.SITE_PASSWORD));
  if (!right || !env.SITE_PASSWORD) {
    await new Promise(resolve => setTimeout(resolve, WRONG_WAIT_MS));
    return goTo('/?wrong');
  }
  const cookie = `${COOKIE}=${await tokenFor(env.SITE_PASSWORD)}; Max-Age=${KEEP_SECONDS}; Path=/; HttpOnly; Secure; SameSite=Lax`;
  return goTo('/', { 'Set-Cookie': cookie });
}

/**
 * "Unlock all" (OPS-17): the password typed in the Teacher's corner. 204 when
 * it's the secret UNLOCK_PASSWORD; 403, a second later, when it isn't or when
 * none is set. The app turns the switch on only after a 204.
 */
async function unlock(request: Request, env: Env): Promise<Response> {
  const form = await request.formData().catch(() => null);
  const tried = String(form?.get('password') ?? '');
  const right = !!env.UNLOCK_PASSWORD && tried !== '' && sameText(await tokenFor(tried), await tokenFor(env.UNLOCK_PASSWORD));
  if (!right) {
    await new Promise(resolve => setTimeout(resolve, WRONG_WAIT_MS));
    return new Response(null, { status: 403, headers: noStore });
  }
  return new Response(null, { status: 204, headers: noStore });
}

/**
 * A clip of Luna's for a signed-in device (OPS-18): the nearby copy if one is
 * kept, else the bucket's, kept nearby for the next device. 404 when the
 * bucket hasn't got it, never the app's page in its place.
 */
async function clip(request: Request, env: Env, ctx: Ctx | undefined, file: string): Promise<Response> {
  // Cloudflare's own cache at this data center; not there under a test in Node
  const nearby = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  // the copy is the clip's alone: no cookie, no query
  const key = new Request(new URL(request.url).origin + new URL(request.url).pathname);
  const headOnly = request.method === 'HEAD';
  const kept = await nearby?.match(key);
  if (kept) return forTheDevice(kept, headOnly);

  const stored = await env.VOICE?.get(file);
  if (!stored) return new Response('No such clip.', { status: 404, headers: noStore });
  const found = new Response(stored.body, { headers: { 'Content-Type': 'audio/mp4', 'Cache-Control': KEEP_CLIP, ETag: stored.httpEtag } });
  if (nearby && ctx) ctx.waitUntil(nearby.put(key, found.clone()));
  return forTheDevice(found, headOnly);
}

function forTheDevice(response: Response, headOnly: boolean): Response {
  const out = new Response(headOnly ? null : response.body, response);
  out.headers.set('Cache-Control', DEVICE_KEEPS);
  return out;
}

export default {
  async fetch(request: Request, env: Env, ctx?: Ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/sign-in' && request.method === 'POST') return signIn(request, env);
    if (pathname === '/unlock' && request.method === 'POST') {
      return (await signedIn(request, env)) ? unlock(request, env) : new Response('Sign in first.', { status: 401, headers: noStore });
    }
    if (OPEN.some(path => path.test(pathname))) return env.ASSETS.fetch(request);
    if (await signedIn(request, env)) {
      const isClip = CLIP.exec(pathname);
      if (!isClip) return env.ASSETS.fetch(request);
      if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD', ...noStore } });
      return clip(request, env, ctx, isClip[1]);
    }
    const wantsPage = request.method === 'GET' && (request.headers.get('Accept') ?? '').includes('text/html');
    if (wantsPage) return passwordPage(request, env);
    return new Response('Sign in first.', { status: 401, headers: noStore });
  }
};
