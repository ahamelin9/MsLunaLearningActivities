# Luna design: the approved boards

Part of the `luna-design` skill; its index is `SKILL.md`.

## Comparing with the board

**Comparing with the board, at the start and the end** (Alex, 2026-10-12):
plan from the board before building, and show it beside ours at the end.
**The boards are in the repo as pictures** (OPS-10, 2026-10-13):
`prototype/shots/<Board>-light.png` and `-dark.png` for all eight (R2Look,
R2Home, R2Library, R2Progress, R2Round, R2Done, R2Squishies, R2Luna), so any
session, a cloud one included, can read them and list them in a review sheet.
The prototype is frozen, so they don't go stale. The Ms. Luna board's lower
row is cut off by its own nav bar; its picks are in the top part. To shoot a
board afresh (desktop app only): open the canvas in the built-in browser (it's signed in; a
headless puppeteer gets "Page not found", and the built boards in
`prototype/project/` need the canvas runtime, so they don't render alone), set
the tab to 1440×1000 with `resize_window`, wait about 8 s, then use the
board's own nav bar (its buttons sit on the row at y≈466 of the 800-wide
screenshot frame; "Dark" toggles the theme, and a board opens in light). A
`zoom` of the region (120, 58)–(681, 446) is the board alone, saved as a PNG
under the session's `tool-results/`: copy it to the scratchpad and list it in
the sheet's spec. Reset the viewport (`preset: "desktop"`) when done.

## The approved prototype (archived)

The round 2 style sample is the frozen record of what the teacher approved on
2026-10-10:
- **Canvas:** <https://claude.ai/artifact/Gr1ngbrVdGS6xE4pALyWsm>, page "Round 2 ·
  Teacher's picks". Its boards are Look, Home, Library, Progress, Round, Done,
  Squishies and Ms. Luna. Round 1 (options A to D, 8 Lunas) stays on its own
  pages.
- **Source:** `prototype/` next to this file (`gen.py` plus `frag/*.frag`).
- **How to rebuild and publish it:** `prototype/README.md`.

Use it as the picture of the target when building a screen. Don't take values
from it once DES-3 has built the tokens: the token files are the source, and the
prototype's values were snapped to the scales in `decisions.md`. A future design
round for the teacher starts from the token files, not from `gen.py`'s copy.
