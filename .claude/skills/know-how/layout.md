# Know-how: layout

Part of the `know-how` skill. The index is at the top of `SKILL.md`.

## A row's words squeeze onto two or three lines in a window between the iPads' sizes

*2026-12-13 · GAME-13f*

- **Symptom:** Comma Train's round top (the tickets over the dots, their
  words, and Read it to me and End round) fit at every iPad size, but in
  Alex's browser window, about 930 wide, "5 of 10 tickets · this round: 0"
  wrapped onto four lines and "Sentence 1 of 10" onto two.
- **Cause:** the row was a grid of three columns, and only `bp(narrow)`
  (under 900) moved the buttons under it. Just over 900 the buttons kept
  their column and squeezed the words. The breakpoints are the iPads'; a
  window can be any width.
- **Fix:** let the row go by its own width, not the screen's
  (`CommaTrain.module.scss`):
  - the top is a wrapping flex row (`justify-content: space-between`), so
    the buttons sit beside the progress while they fit and wrap under it,
    on the left, when they don't;
  - the progress is its own grid (`grid-template-areas`), and a container
    query (`cq(train-top-stacked)`, a width in `$container-widths`) puts
    each row's words above its graphic in a narrow box, both rows at once
    so they stay lined up;
  - a line that can run long (every car on) gets a short form so the grid
    holds in every state.
  Measure it at many widths before picking the container width: the
  scratchpad's measure script printed the box, the progress and where the
  buttons sat from 1180 down to 560.
- **Check:** `comma-train-check.mjs`'s grid steps at 1180, 1024×768, a
  960 window, 820, 744 and a 620 window, and with every car on. Served
  without the wrap, the stacking and the short line, seven of them fail.

## A pop-up covers the map, the question or the turn's words

*2026-12-14 · GAME-14*

- **Symptom:** Boat Race's PopUp ("Mystery box! A boost: +2 spaces!") at
  the top of the card covered the little map; moved over the question, it
  ran into the box's prize card hanging off the map and hid the question;
  on the river, centred under it, it covered "Luna's boat moves 1 space."
- **Cause:** a PopUp is absolute in its nearest positioned box, so it lands
  on whatever lives there at that size. The river screen has almost no free
  band: at 1024×768, 18px above the river and 10px under the turn's words
  (1180×820: 42 and 34; the portrait iPads have over 130).
- **Fix:** measure the free bands at the four sizes before picking a place
  (a puppeteer script reading the river's spaces, the boats and the turn's
  words against the GameSurface). Then:
  - on a question card, `at="bottom"` of the card, over the answers, which
    are done with once a move plays;
  - on the river, at the foot first ran into Luna's line at 1024 once a
    pop-up was long. Her line now sits level with the chips, and the pop-up
    hangs from a slot just under it (`.pop-slot`), in place of the small line
    saying the same (`race-leg`). On a portrait iPad, where the chips sit
    under her line, the slot steps aside (`display: contents`, its anchor
    static), so the pop-up goes to the GameSurface's top, above the river;
  - each pop-up keeps the screen it popped on (`popped.on`), or a winning
    move's pops again as the river comes up.
- **Check:** `boat-race-check` follows every pop-up through each move: its
  words, its tone, that it covers neither map, whose turn it is, how it
  went, Luna's line, a box's prize, the chips nor End race, and, on the
  river, that the small line isn't there with it. `kit-check` holds PopUp's `at="bottom"`.
