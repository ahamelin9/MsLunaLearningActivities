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

### OPS-20 · ui:shots at 3rd & 4th gets past Word Quest's start screen
Bug · P2 · S · needs: —
- **Why:** found in GAME-16 (2026-12-14), confirmed: `npm run ui:shots -- --grade grade34` stops at every size with `at "game-word-quest-intro": [data-shot="play"] never appeared`. Word Quest's start screen has its own "Start the trip!" (as Boat Race's and Comma Train's have theirs), not the shell's Play button, so the run never shoots a 3rd & 4th game past its start, or Comma Train and Boat Race at all. GAME-15's run stopped the same way, so it's older than GAME-16. The shelf's shots (01 to 07) are made before it stops.
- **How:** in `scripts/ui/shots.mjs`'s "every game" loop, when the intro has no `play`, press the game's own start button instead (give each 3rd & 4th game's start the same `data-shot`, or let the loop find it by its role), then shoot its first round as for the others.
- **Complete when:** `npm run ui:shots -- --grade grade34` passes at the four iPad sizes, with an intro and a play shot for Word Quest, Comma Train and Boat Race; the Kindergarten run still makes the same shots (`--diff` shows 0 changed); build and lint pass.
