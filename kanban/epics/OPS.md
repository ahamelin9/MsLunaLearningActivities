# OPS — Housekeeping (anytime)

### OPS-11 · A first cloud session (parked)
Task · P2 · M
- **Why:** the rest of OPS-10, parked by Alex on 2026-10-17: the cloud set-up was taking time away from building the app, and he hasn't needed to work away from the Mac yet. OPS-10 left the groundwork in the repo (one Chrome helper, the boards as pictures, `CLAUDE.md`, the backlog's **Git** section, the `voice-queue` skill, `docs/cloud-sessions.md`). Pick this up only if Alex wants to work from claude.ai/code.
- **How:**
  - **Claude's notes into the repo:** the notes in the Mac's memory (git rules, follow the board, the teacher's tastes, the stage table…) move into `.claude/memory/`, indexed from `CLAUDE.md`; the Mac's memory keeps only a pointer, and the `wrap-up` skill sends new notes there. Leave out anything personal: the repo is public. On 2026-10-17 the auto-mode safety check refused copying them (private memory into a public repo), so Alex allows those writes first.
  - **The cloud environment, ready since OPS-27 (2026-12-30):** a session installs its own packages and emoji font as it starts, and finds the Chrome that comes with it. A fresh copy of the repo passed lint, build and its hooks on the Mac; a real cloud session is still to try. Alex sets up nothing, except allowing `huggingface.co` if Luna's voice should render there.
  - **The first run:** that page's "The first cloud session" steps, noting in its table how review sheets reach Alex and whether `voice:render` reaches the model.
- **Complete when:**
  - `.claude/memory/` holds every note, `CLAUDE.md` indexes them, and the Mac's memory only points at them;
  - a cloud session passes `npm run lint` and `kit-check.mjs`, runs `ui:shots` with the emoji drawn, and a review sheet reaches Alex;
  - `docs/cloud-sessions.md` says which way the review sheet came and whether the voice model was reachable.

### OPS-20 · ui:shots at 3rd & 4th gets past Word Quest's start screen
Bug · P2 · S · needs: —
- **Why:** found in GAME-16 (2026-12-14), confirmed: `npm run ui:shots -- --grade grade34` stops at every size with `at "game-word-quest-intro": [data-shot="play"] never appeared`. Word Quest's start screen has its own "Start the trip!" (as Boat Race's and Comma Train's have theirs), not the shell's Play button, so the run never shoots a 3rd & 4th game past its start, or Comma Train and Boat Race at all. GAME-15's run stopped the same way, so it's older than GAME-16. The shelf's shots (01 to 07) are made before it stops.
- **How:** in `scripts/ui/shots.mjs`'s "every game" loop, when the intro has no `play`, press the game's own start button instead (give each 3rd & 4th game's start the same `data-shot`, or let the loop find it by its role), then shoot its first round as for the others.
- **Complete when:** `npm run ui:shots -- --grade grade34` passes at the four iPad sizes, with an intro and a play shot for Word Quest, Comma Train and Boat Race; the Kindergarten run still makes the same shots (`--diff` shows 0 changed); build and lint pass.
- **Note (GAME-18a, 2026-12-15):** a 3rd & 4th game's own start now opens how to play first. Past the start, press `howto-skip` when `howto` shows, as `boat-race-check.mjs`'s `startRace` does; a shot of each step is a plus.

### OPS-22 · deck-check's "soonest back" fails now and then at random
Bug · P3 · S · needs: —
- **Why:** found in GAME-17's `npm run check` (2026-12-15), confirmed once: `❌ memory-match, grade1, dial 3: pool 253, 20 a play, 243 dealt before the first repeat, soonest back after 18, 20 answers`. The next 43 runs passed, and nothing in the deck or Memory Match had changed, so it's a rare seam: when the deck runs out and reshuffles, a card from the old deck's last play can come back within a play's worth. A child would see one card twice across two plays, 18 apart instead of 20; a check that fails at random teaches everyone to rerun it.
- **How:** read how `src/apps/reading/engine/deck.ts` refills: hold back the last play's worth from the front of the new shuffle (the fair gap the check asks), or, if that's how it should work and the seam is fine, make the check's `fair` allow the seam. Seed `Math.random` in the check (a fixed seed per setting) so a failure repeats, and loop it 200 times to find a seed that fails before fixing.
- **Complete when:** a seed that failed before passes after; `deck-check.mjs` passes 200 runs in a row (a loop script next to it, or a `--runs` option); build and lint pass.
- **Reproduced (2026-12-15), nothing changed yet:** with `Math.random` seeded (mulberry32, a seed per run), Memory Match at every grade and dial, 1,000 seeds each: 15 of 9,000 runs come back short, all "soonest 16 < 20 (pool 253)", for example grade2 dial 2 seed 953 and grade2 dial 3 seed 431. Likely cause (from the code): a board's spare word is `deal(…, 1, …)`, and at a cycle's end `deal` holds back only the last `count` keys, so a count of 1 lets a word from the play just dealt come straight back. Proposed fix: hold back `max(count, min(20, order.length - count))`, a play's worth while there's room, unchanged for a count of 20 or more. The probe was a scratch script; it becomes the check's seeded `--runs` option.

### OPS-23 · reveal-check crashes now and then, tapping a revealed bubble
Bug · P3 · S · needs: —
- **Why:** found in GAME-18b's `npm run check` (2026-12-15), confirmed once: `reveal-check` crashed after Bubble Sounds' "Luna says a reveal line" with puppeteer's "Node is either not clickable or not an Element" (`reveal-check.mjs:124`, `tapRevealed`'s `el.click()`). The machine was busy (a voice render and a shot run beside it), and it passed alone right after. A check that fails at random under load teaches us to ignore it.
- **How:** in `tapRevealed`, wait for the revealed piece to stand still and be on screen (a bubble floats) before tapping it, or tap its centre from its box with `page.mouse` after a fresh read, and retry a tap that misses once. Run it beside a busy machine (a `layout-audit` run) to reproduce first.
- **Partly done (2026-12-29, in DES-45):** the crash came back twice in a busy run as "Node is detached from document": the bubble popped between being found and being tapped. `tapRevealed` now looks again when that happens, and passed in the next run. The 20 runs below are still to do.
- **Complete when:** `reveal-check` passes 20 runs in a row with a `layout-audit` running beside it; it still fails with the reveal switched off; build and lint pass.

### OPS-29 · The last checks over 2 minutes, made quicker
Task · P3 · M · needs: —
- **Why:** found in OPS-28 (2026-12-30): a change to the game shell every game shares (`GameShell/`) still wakes about 30 checks, estimated at 21 minutes. Most games' own changes are about 5. These still took over 2 minutes when last timed: `lesson-order-check` 198 s, `time-check` 185, `timer-check` 183, `reveal-check` 180, `practice-twenty` 170, `stars-lesson` 155, `twenty-check` 143.
- **How:** time each alone first, since some of those times come from busy runs. Then the know-how skill's `checking.md`, "Keeping it quick": short plays where the 20 isn't what's checked (`plays.mjs`), grades or parts side by side (`side-by-side.mjs`) with the row's `cores` set.
- **Complete when:** each is under 2 minutes alone; each finds the same as before, on the app and with its feature broken on purpose; `npm run check -- --which src/apps/reading/engine/GameShell/GameShell.tsx` says 12 minutes or less.
