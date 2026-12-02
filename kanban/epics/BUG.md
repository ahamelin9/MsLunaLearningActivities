# BUG — Bugs

### BUG-34 · Story Corner's found word runs into the next word
Bug · P1 · S · needs: — · confirmed
- **Why:** confirmed in CUR-23's shots (2026-11-21): once the hunted word is found, its highlight touches the word after it ("got|in the bath", "Soon,|three"). It may be part of her "weird spacing in sentences" (2026-11-21), which CUR-26 fixed in the lessons only.
- **How:** in `StoryTime.module.scss`, the found word turns `inline-block`, and an inline-block drops the space at the end of its text (`{word}{' '}` in `StoryTime.tsx`), so the gap goes. Keep the space outside the highlighted box, the way CUR-26 spaced the lessons' words (`docs/design-system/decisions.md`, 2026-11-21).
- **Blocked (2026-11-21):** fixed in away mode (the space sits outside the word, `StoryTime.tsx`; `story-found-space-check.mjs`: 6px, was 0px); waits for Alex's OK (`screenshots/review/bug34-found-word-space.png`) and his commit, one with CUR-21's and CUR-23's.
- **Complete when:** a found word, and a word shown after three misses, keep the same gap to the next word as the rest of the line (`word-space-check.mjs`'s measure, or a check like it, failing on the code before); before and after shots in light and dark; build and lint pass.

### BUG-38 · Luna's sight-word opening line shows the first word
Bug · P1 · S · needs: — · confirmed
- **Why:** confirmed by `sight-check` in the full check of 2026-12-02: Kindergarten's Lesson 1 dealt "find" first, and Luna's opening line, "Some words we just know by heart. Let's find them!", was still in her bubble at the round's start, so "find" was on screen before it was found. The line holds 8 sight words: "find" and "we" (Kindergarten), and "some", "just", "know", "by", "let" and "them" (1st grade). Any of them dealt first is shown, since CUR-27's Dolch lessons (2026-11-21). It breaks "heard, never shown".
- **How:** decide with Alex: (a) **recommended:** a new line for the three sight-word lessons (`lessons.ts`, `LUNA_LINES`) whose words are in no sight-word list, checked by a script against `dolch.ts`, then `voice:render` and `voice:audit`; or (b) clear her bubble before a sight-word round starts, which hides a line she is still saying. New words need his OK first.
- **Complete when:** no word of the sight-word lessons' opening line is in `K_DOLCH`, `G1_DOLCH` or `G2_DOLCH` (a check that fails on today's line); `sight-check --runs 20` passes; the line is rendered and `voice:audit` passes; build and lint pass.

### BUG-39 · timer-check and record-check fail on main
Bug · P2 · S · needs: — · confirmed
- **Why:** found in the full check of 2026-12-02, both failing on main, not from that day's games:
  - `timer-check` feeds Luna the first cookie after time runs out and wants it to be a miss; when the first cookie is the right one (by chance), the round is won and the step fails ("wrong answer false"). Its next block already tries again in that case.
  - `record-check` is older than VOX-9: it wants 7 groups of 59 sounds, and the recording page now has 9, with the 33 letter names. It also needs a slot with no take to try the save, and every slot now has one.
- **How:** `timer-check`: if the first cookie wins, run the next round's pie out too and try again (up to 4 rounds, as the block after it does). `record-check`: count the groups from the page's own list of sounds and letter names, not a number; and test the save on a slot whose take it moves aside and puts back, or decide with Alex to take it out of `--all` while the recordings are off (VOX-11).
- **Complete when:** `timer-check` passes 5 runs in a row and still fails with the clue switched off; `record-check` passes on today's page and fails if a group is dropped; `npm run check -- --all` passes.
