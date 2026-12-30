# LVL — Difficulty (Phase 4)

### LVL-4 · Luna doesn't give the answer away by saying it
Story · P1 · M · needs: —
- **Why:** Alex (2026-12-25), planning Mochi's Hide & Seek: "i think we are to far over the thin line of having our character just giving the answer by saying it, I think in most instances that isnt really needed even for younger kids". Mochi's game is built that way from the start; this is for the games and lessons already there. After Mochi ("just worrying about mochi right now though").
- **How:**
  - **List first:** play every game and lesson at each grade and write down what the child is meant to do in it, what Luna says before it's solved, and whether that gives it away. A table for Alex, with a pick for each.
  - **The line between them:** where listening is the question (a letter sound, a word to spell or find by ear), hearing it stays, and it's never written. Where reading is the question (a sentence, a story, a question about it), she says what to do, and reads the words only when their speaker is tapped, or once it's solved.
  - **Hints too:** the first two say why or where to look, and only the third shows the answer (FB-2).
  - Then change only what Alex picks. New lines are rendered as usual.
- **Complete when:** Alex has the table and has picked; each picked game says no answer before it's solved, in a check that reads the lines Luna says in a round and fails on today's; `voice:audit` passes; build and lint pass; Alex OKs it.

### LVL-3 · Adaptive difficulty from skill mastery
Story · P2 · L · needs: —
- **Why:** `skillMastery` is recorded but never read.
- **How:** track accuracy per skill, then nudge the starting tier up or down. If this doesn't happen, remove `skillMastery`.
- **Decided (Alex, 2026-10-19):** keep it for later, low priority; `skillMastery` stays recorded meanwhile.

- **Complete when:** the starting tier moves after a run of strong or weak results in a skill, never by more than one tier at a time. If dropped instead, `skillMastery` is deleted and the Changelog says why.
