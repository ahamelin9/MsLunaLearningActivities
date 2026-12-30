# BUG — Bugs

### BUG-38 · Luna's sight-word opening line shows the first word
Bug · P1 · S · needs: — · confirmed
- **Why:** confirmed by `sight-check` in the full check of 2026-12-02: Kindergarten's Lesson 1 dealt "find" first, and Luna's opening line, "Some words we just know by heart. Let's find them!", was still in her bubble at the round's start, so "find" was on screen before it was found. The line holds 8 sight words: "find" and "we" (Kindergarten), and "some", "just", "know", "by", "let" and "them" (1st grade). Any of them dealt first is shown, since CUR-27's Dolch lessons (2026-11-21). It breaks "heard, never shown".
- **How:** decide with Alex: (a) **recommended:** a new line for the three sight-word lessons (`lessons.ts`, `LUNA_LINES`) whose words are in no sight-word list, checked by a script against `dolch.ts`, then `voice:render` and `voice:audit`; or (b) clear her bubble before a sight-word round starts, which hides a line she is still saying. New words need his OK first.
- **Complete when:** no word of the sight-word lessons' opening line is in `K_DOLCH`, `G1_DOLCH` or `G2_DOLCH` (a check that fails on today's line); `sight-check --runs 20` passes; the line is rendered and `voice:audit` passes; build and lint pass.

### BUG-40 · On the older iPad, a rare squishy pushes the done screen's buttons off the bottom
Bug · P2 · S · needs: — · confirmed
- **Why:** found shooting DES-43 (2026-12-21): at 1024×768, a rare-colour prize adds its tag and a line that wraps to two, so "Play again", "Another game" and "See my shelf" end at 791 of 768, over the card's edge and cut off. A usual colour fits (744). Not new: the done screen wasn't changed that day.
- **How:** at that height, shorten the rare prize's words to one line or tighten the space above the shelf, from the kit and the space scale. `game-done-shot.mjs` measures it, but only when a rare colour happens to be dealt: give it a way to ask for one.
- **Complete when:** `game-done-shot` passes at the four iPads with a usual, a rare and a super-rare prize, in light and dark, and fails at 1024×768 on today's screen; build and lint pass; Alex OKs the shots.

### BUG-41 · The milestone moon covers a button on a game's own done screen
Bug · P2 · S · needs: — · confirmed
- **Why:** found shooting GAME-23f (2026-12-24): at 1024×768, on Sentence Bakery's end, the moon sits over "Change the bake" and part of the squishy's card for the few seconds she visits. Taps go through her, so nothing is blocked, but she's meant to visit over empty space (DES-17). Her place is the shared done screen's, set when it had one row of buttons, so Boat Race, Word Quest and Comma Train likely have it too.
- **How:** on a done screen with a game's own summary, give her a place that's empty at every size, from the space scale (`DoneScreen.module.scss`, `.moon`).
- **Complete when:** at the four iPads and a phone she covers no words and no button on any game's done screen, with a check that fails on today's; `moon-check` passes; shots in light and dark; build and lint pass; Alex OKs it.

### BUG-42 · An iPad that sleeps mid-round can come back to "the time ran out"
Bug · P2 · S · needs: — · likely
- **Why:** found chasing a failed check in GAME-23g (2026-12-24). A round's countdown (1st and 2nd grade) reads the time every tenth of a second and takes off whatever has passed since. A page held still for 33 seconds, then let go, lost all of it at once: Luna said "Oh, the time ran out!" and the round lost its star (confirmed in Chrome). A hidden tab is meant not to count, but the countdown only skips time if it gets to run while it's hidden, and a sleeping iPad stops the page altogether. So a child whose iPad sleeps, or who switches apps, may come back to a lost star. Not tried on an iPad. In every game with a countdown, since CUR-16.
- **How:** in `RoundTimer.tsx`, start afresh when the page comes back (`visibilitychange`), and don't charge one long gap as if the child had been playing. `timer-check` and `bakery-page.mjs` move the clock in one jump, so they need to move it in small steps. Look at how a play's own time is counted (`time-check`) for the same gap.
- **Complete when:** a page held still for a minute, hidden or not, comes back with the countdown where it was, in a check that fails on today's; `timer-check` and `time-check` pass; Alex locks an iPad mid-round for a minute and the countdown goes on from where it was; build and lint pass.

### BUG-43 · In Boat Race, Luna's pop-up covers a box's prize card on the river's bottom row
Bug · P2 · S · needs: — · confirmed
- **Why:** found by `boat-race-check` (2026-12-15, twice in a row), left over from GAME-14: when Luna's boat opens a mystery box on the river's bottom row (spaces 11 and 12), the prize card hangs under its box and overlaps the pop-up under her line ("covers race-prize"). Which spaces hold a box is dealt, so many races, and many runs of the check, don't meet it.
- **Seen again (2026-12-30, OPS-27's runs), and not only on Luna's turn:** in one full run of two, a child's own box did it too. Player 1's "Mystery box! A little push: +1 space!" covered the prize card, and so did Luna's at space 11 in the same race. So the fix is for every boat's pop-up, not just hers. Until it's fixed, `boat-race-check` fails now and then on exactly this step ("covers race-prize"); any other failure is new.
- **How:** **recommended:** her pop-up waits until the prize card closes, since the card already says what she won. The other ways: on the bottom row the card opens above its box, over her boat for a moment; or her pop-up goes in the chips' column while a prize card shows. Alex's pick first.
- **Complete when:** with a box put on 11 and on 12, neither covers the other, in a `boat-race-check` step that fails on today's; both are still seen, one after the other; shots in light and dark; build and lint pass; Alex OKs it.

### BUG-39 · record-check fails on main
Bug · P2 · S · needs: — · confirmed
- **Why:** found in the full check of 2026-12-02, both failing on main, not from that day's games:
  - `timer-check` feeds Luna the first cookie after time runs out and wants it to be a miss; when the first cookie is the right one (by chance), the round is won and the step fails ("wrong answer false"). Its next block already tries again in that case.
  - `record-check` is older than VOX-9: it wants 7 groups of 59 sounds, and the recording page now has 9, with the 33 letter names. It also needs a slot with no take to try the save, and every slot now has one. Stale since `101f20ec` (2026-11-23); it only wakes for `src/dev/RecordPage/`, so `npm run check` never ran it.
  - **Also (2026-12-11, from OPS-19, a duplicate):** before GAME-10e's push, `record-check` failed the same 3 steps again, alone too, and `fit-check` crashed after 30 minutes, with no step failed, on "Attempted to use detached Frame" in `judge` (`fit-check.mjs:92`), with the other checks running beside it. `timer-check` passed that run.
  - **`timer-check` is fixed (2026-12-30, OPS-29):** when the first cookie is the right one it runs the next round's pie out and tries again; proven with the right cookie picked first on purpose. What's left is `record-check`, and `fit-check` under `--all`.
- **How:** `record-check`: count the groups from the page's own list of sounds and letter names, not a number; and test the save on a slot whose take it moves aside and puts back (or a copy of the takes folder), never changing Alex's takes, or decide with Alex to take it out of `--all` while the recordings are off (VOX-11). `fit-check`: run it alone; if it passes, have `judge` retry once on a detached frame (a page that reloaded under load), as a flake, and say so in `checking.md`.
- **Complete when:** `record-check` passes on today's page and fails if a group is dropped, and Alex's takes are byte for byte the same after it (a hash before and after); `fit-check` passes under `--all`; `npm run check -- --all` passes.
