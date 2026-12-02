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

