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
