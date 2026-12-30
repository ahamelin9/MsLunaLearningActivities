# Know-how: getting it live

Part of the `know-how` skill (index: `SKILL.md`).
Related: [tooling.md](tooling.md), [backlog skill](../backlog/SKILL.md), [docs/site-password.md](../../../docs/site-password.md).

## The site stopped updating after a push ("still the same sounds")

*2026-11-23 · found after VOX-8's push*

- **Symptom:** a push lands on GitHub, but the live site still plays and
  shows the old version, even after a reload. Every deploy from `f579bc8`
  (2026-11-21) to `65f8d0d` had failed, so run 10, CUR-29 and the recorded
  sounds weren't live, and nobody had noticed.
- **Cause:** Cloudflare's builder (Workers Builds, Linux x64) runs
  `npm clean-install`, and `onnxruntime-node` (pulled in by `kokoro-js`
  for the voice render) downloads a GPU build in its install script on any
  Linux x64 machine. That download became a 404 on GitHub, so the install
  failed before the site was built. Nothing in our dependencies had changed.
  A clean clone builds fine on the Mac, which never takes that path.
- **Fix:** `.npmrc` at the repo root has
  `onnxruntime-node-install-cuda=skip`; nothing here uses a GPU. npm 10
  and 11 (11.4.1 on the Mac, 2026-11-25) warn it's an "Unknown project
  config" on every `npm run`, harmless, that the next major npm (12) will
  refuse: when the builder moves to npm 12, set the environment variable
  `ONNXRUNTIME_NODE_INSTALL_CUDA=skip` in the Worker's build settings on the
  Cloudflare dashboard instead.
- **Check:** after every push, read the deploy's result on GitHub:
  `gh api repos/ahamelin9/MsLunaLearningActivities/commits/<sha>/check-runs --jq '.check_runs[] | [.name,.conclusion] | @tsv'`
  (`success`, or `failure` with the dashboard link; its log needs Alex's
  Cloudflare sign-in, so ask him to paste it). To reproduce the install
  script's failure on the Mac: run `node -r <file that sets os.platform to
  linux and os.arch to x64> node_modules/onnxruntime-node/script/install`
  (exit 1 with the 404), then again with
  `npm_config_onnxruntime_node_install_cuda=skip` (exit 0). Don't fake the
  arch for a whole `npm ci`: esbuild's own installer then fails on the
  arm64 Mac.
- **Another cause (2026-12-11):** too many files; the next entry.

## The deploy failed: "exceeds the Workers Free limit of 20,000 static asset files"

*2026-12-11 · OPS-18*

- **Symptom:** a push doesn't go live. Cloudflare's check fails, and its log
  (Alex's paste) says "This deployment includes 21,390 static asset files,
  which exceeds the Workers Free limit of 20,000 … [code: 10304]". A clean
  build and `wrangler deploy --dry-run` both pass on the Mac: the limit is
  checked only at upload.
- **Cause:** every file in `dist/` is a static asset, and Luna's clips were
  21,371 of them. Boat Race and Word Quest's lines took them past 20,000.
- **Fix:** the clips live in the R2 bucket `luna-voice`, and the Worker serves
  them (`worker/gate.ts`) with a copy kept at the nearby data center (the
  Cache API, which works on workers.dev too). The build leaves them out of
  `dist/` (`leaveClipsOut` in `vite.config.ts`), and `npm run voice:render`
  uploads new ones at its end (`scripts/voice/r2-sync.mjs`, through Wrangler;
  `npm run voice:sync` alone). `npm run dev` still plays them from
  `public/`. The other way out was Workers Paid (100,000 files, $5 a month).
  **The cost is a clip's first load near a school:** timed from the Mac, a
  play's 50 fresh clips, 4 at a time, took 3.8–4.2 s from R2 against
  0.8–1.4 s from the files (about 0.29 s a clip against 0.07 s; an earlier
  round had the files at 2.5–3.0 s). After that, a clip comes from the
  nearby copy as fast as from the files, and once it's on the iPad, from
  neither. The copy is per data center: from the Mac, requests split between
  two (the `cf-ray` header's last part), so a second load found only about
  half there. Alex tried the app on R2 at its slowest and found it "feels
  the same" (2026-12-11).
- **Check:** after `npm run build`, `find dist -type f | wc -l` is a few
  dozen, none `.m4a`. `password-check.mjs` covers the Worker's side: no clips
  in the build, from the bucket then the copy, 404 for one missing.
  `npm run voice:sync` says "every clip is in the bucket". If a render says
  clips failed to upload, `npx wrangler whoami`, then `npm run voice:sync`.
  The record of what's uploaded is `scripts/voice/.r2-synced.json`
  (git-ignored); if it's lost, `npm run voice:sync -- --all` uploads every
  clip again (about an hour and a half). `wrangler dev` can't start from
  Claude's shell, but `wrangler deploy` and `wrangler r2 …` work.
- **Pitfall:** for a few seconds after a `wrangler deploy`, requests still
  reach the old version. A check of every clip run straight after one found
  75 "missing" that were all there; wait a little before checking a fresh
  deploy.

## `wrangler dev` won't start: "spawn EBADF"

- **Symptom:** `npx wrangler dev` (or the Worker under it) stops at
  "Starting local server…" with `Error: spawn EBADF` from esbuild, in the
  background or not, sandboxed or not (OPS-14, 2026-11-12).
  `ESBUILD_WORKER_THREADS=0` only moves it to `spawnSync … EBADF`.
- **Cause:** something about the stdio Claude's shell hands a child process;
  esbuild alone (`require('esbuild').transformSync`) runs fine.
- **Fix:** don't need wrangler to test the Worker. `password-check.mjs`
  bundles `worker/gate.ts` with esbuild, imports it, and calls its `fetch`
  with real `Request`s, the asset server played by `dist/` (Node has
  `Request`, `Response`, `FormData` and `crypto.subtle`). Alex can still run
  `wrangler dev` in his own terminal, with a test password in `.dev.vars`.
- **Check:** `npm run build && node .claude/skills/know-how/password-check.mjs`
  ends "All passed". It caught an empty password crashing the Worker (an HMAC
  key can't be empty), which a click-through would likely have missed.

## It works on the Mac and fails in a cloud session, or a fresh copy

*2026-12-30 · OPS-27*

- **Symptom:** `voice:audit` failed at once in a fresh copy of the repo, with
  "No such file or directory", though nothing about it had changed.
- **Cause:** it wrote to `.voice-tmp/`, which git ignores, so the folder is only
  on a Mac that has rendered before. The other kind: a cloud session sets
  `CHROME_PATH`, and that Chrome won't start as root without `--no-sandbox`.
- **Fix:** a script makes the folder it writes to (`mkdirSync(…, { recursive:
  true })`), and every script finds Chrome through `scripts/chrome-path.cjs`.
- **Check:** try it in a fresh copy: `git clone . <scratchpad>/clone`, copy the
  uncommitted files over (`git ls-files -m -o --exclude-standard -z | rsync -a
  --from0 --files-from=- ./ <clone>/`), run `CLAUDE_CODE_REMOTE=true sh
  scripts/cloud/session-start.sh` there, then `npm run check -- <names> --port
  5198`. It's also the place to break something on purpose without touching
  Alex's files.
