# OPS — Housekeeping (anytime)

### OPS-11 · A first cloud session (parked)
Task · P2 · M
- **Why:** the rest of OPS-10, parked by Alex on 2026-10-17: the cloud set-up was taking time away from building the app, and he hasn't needed to work away from the Mac yet. OPS-10 left the groundwork in the repo (one Chrome helper, the boards as pictures, `CLAUDE.md`, the backlog's **Git** section, the `voice-queue` skill, `docs/cloud-sessions.md`). Pick this up only if Alex wants to work from claude.ai/code.
- **How:**
  - **Claude's notes into the repo:** the notes in the Mac's memory (git rules, follow the board, the teacher's tastes, the stage table…) move into `.claude/memory/`, indexed from `CLAUDE.md`; the Mac's memory keeps only a pointer, and the `wrap-up` skill sends new notes there. Leave out anything personal: the repo is public. On 2026-10-17 the auto-mode safety check refused copying them (private memory into a public repo), so Alex allows those writes first.
  - **The cloud environment:** Alex sets up the setup script and the network access in `docs/cloud-sessions.md`.
  - **The first run:** that page's "The first cloud session" steps, noting in its table how review sheets reach Alex and whether `voice:render` reaches the model.
- **Complete when:**
  - `.claude/memory/` holds every note, `CLAUDE.md` indexes them, and the Mac's memory only points at them;
  - a cloud session passes `npm run lint` and `kit-check.mjs`, runs `ui:shots` with the emoji drawn, and a review sheet reaches Alex;
  - `docs/cloud-sessions.md` says which way the review sheet came and whether the voice model was reachable.

### OPS-16 · The know-how skill as a short index and topic files
Task · P2 · M · needs: —
- **Why:** found in run 11 (2026-12-01): `.claude/skills/know-how/SKILL.md` is about 2,000 lines and 70 entries, every one loaded whenever the skill is read. Alex's rule for every project (his `~/.claude/CLAUDE.md`): split a skill past about 300 lines into an index plus topic files. Only `checking.md` is split out so far.
- **How:** group the entries by topic (the voice and clips; fitting the screen and phones; games and lessons; the backlog, hooks and tooling; the recording page), each a file beside `SKILL.md` with its entries unchanged. `SKILL.md` keeps its opening, "Adding an entry", and a table of symptom → topic file, as it does for `checking.md` now. Fix any link into a moved entry (`grep -rn "know-how" .claude docs CLAUDE.md`). Move text, never rewrite it.
- **Complete when:** `SKILL.md` is under 300 lines and lists every topic file; every entry is in exactly one file, word for word (a script compares the headings before and after); links that pointed into the skill still land; build and lint pass.

### OPS-18 · Luna's clips served from R2, so the site deploys again
Task · P0 · M · needs: —
- **Why:** the push of 2026-12-11 (`8f60ff9f`) never went live. Cloudflare refused it: "21,390 static asset files, which exceeds the Workers Free limit of 20,000" (code 10304). Boat Race and Word Quest's lines took Luna's clips from 18,995 to 21,375, and every one is in use. Alex weighed Workers Paid ($5 a month, 100,000 files) against moving the clips to R2 (free to 10 GB; the clips are about 250 MB). **Decided (Alex, 2026-12-11): R2**, after a speed test and a try of the app with its clips from R2 on his Mac ("it feels the same").
- **The test (2026-12-11, from the Mac):** a play's 50 clips, 4 at a time, from fresh sets. The first time anyone near loads them: the site's files 2.5–3.0 s in the first round and 0.8–1.4 s in a second, R2 3.0–3.4 s, then 3.8–4.2 s (about 0.29 s a clip against 0.07 s). Once loaded near: the files 0.8–1.0 s, R2 with a copy kept at the nearby data center (the Cache API, which works on workers.dev) 0.85–1.0 s, R2 without it 2.3–3.0 s. The copy is per data center, and the Mac's requests split between two. Once on the iPad, a clip needs neither. Alex's try of the app on R2, at its slowest (fresh clips, through his Mac): "it feels the same".
- **How:**
  - The bucket `luna-voice` holds every clip under its file name (the names hash the voice, so voices can't collide). Uploaded 2026-12-11: 21,371 clips.
  - `worker/gate.ts`: for a signed-in device, `/voice/<voice>/<clip>.m4a` comes from the `VOICE` binding, through the nearby copy; a clip not in the bucket answers 404. Signed out, still 401. The manifest and the review page stay static files.
  - `vite.config.ts`: the build leaves the clips out of `dist/` (a plugin, build only), so the site is a few dozen files. `npm run dev` still plays them from `public/`.
  - `npm run voice:render` uploads the clips it renders at its end; `npm run voice:sync` uploads any clip the bucket hasn't had from this Mac (a git-ignored record). A clip renamed is a new file, so one never changes in place, and the copies can be kept a year.
  - `password-check` covers the Worker's clips: from the bucket when signed in, 401 without, 404 for one missing, and none in the build.
  - The throwaway speed-test Worker and its bucket are deleted after.
- **Complete when:**
  - the push deploys (Cloudflare's check passes) and the live site plays Luna's clips from R2, Boat Race and Word Quest included;
  - `dist/` holds no clips, and Cloudflare's upload counts a few dozen files;
  - signed out, a clip answers 401; a clip not in the bucket answers 404 (`password-check`, shown to fail with each broken);
  - a render uploads its new clips, and `voice:sync` uploads only what's missing;
  - a before/after table for Alex: files deployed, and a play's clips timed on the old way and the new;
  - the speed-test Worker and bucket are gone; build and lint pass.
