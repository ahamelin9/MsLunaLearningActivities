# Know-how: CSS and drawings

Part of the `know-how` skill (index: `SKILL.md`).
Related: [layout.md](layout.md), [shots.md](shots.md), [luna-design skill](../luna-design/SKILL.md).

## A screen sets a kit component's size, and nothing changes

*2026-12-08 · GAME-10a*

- **Symptom:** Boat Race's Supporting details set `--choice-font` on its
  Choice buttons from its own module, and the sentences stayed at the kit's
  phrase size.
- **Cause:** the kit sets the same token on `.root[data-kind='phrase']`, two
  selectors' worth, and the screen's one class lost, or won only when the
  styles happened to load in the right order.
- **Fix:** set a component token from a selector that outweighs the kit's
  without `!important`: `.card .choices .detail` in
  `QuestionCard.module.scss`. Check the computed value, not the source.
- **Check:** `getComputedStyle(button).fontSize` is the label size (18px).

## An arch comes out with square bottom corners

*2026-10-11 · DES-7b (DES-26)*

- **Symptom:** something given `border-radius: var(--radius-arch)` has its
  round top, but its bottom corners look almost square.
- **Cause:** the token is `999px 999px 22px 22px`. When two neighbouring
  corners add up to more than the box's side, the browser shrinks every corner
  by the same factor, so the 22px comes out about 2px. The round 2 board's "?"
  cue has the same flaw.
- **Fix (DES-26, 2026-10-19):** the token is gone. Use the `arch()` mixin
  (`styles/_mixins.scss`): `@include arch(var(--my-width))` when the
  component knows its width (ListenCue), or `@include arch` on a box that
  fills a parent given `@include arch-host` (container units; the shelf's
  cabinet). A box with no container host gets the viewport's width and the
  old flaw back.
- **Check:** `kit-check.mjs` hit-tests just inside each Kit page arch's bottom
  corners and top corners (`elementFromPoint` follows the rounded shape):
  outside the curve at 192 and 400 wide. A close-up with `kit-sections.mjs`
  shows them too.

## A drawn path's lines go fat or thin as its box stretches

*2026-12-08 · GAME-10a*

- **Symptom:** Boat Race's river is one SVG path through the stops, in a box
  as wide as the screen and as tall as its rows. With a plain viewBox it
  either kept its shape and missed the stops, or stretched and its water
  came out thick one way and thin the other.
- **Fix:** a viewBox in grid units (`0 0 cols rows`), so a stop's centre is
  `col + 0.5, row + 0.5`; `preserveAspectRatio="none"` so it stretches with
  the grid; and `vector-effect: non-scaling-stroke` on every path, so its
  stroke widths stay in pixels from the space tokens (`River.tsx`,
  `River.module.scss`). The grid has no gaps, or the centres drift.
- **Check:** the river shots at 1180 and 744: the stops sit on the water's
  middle line, and the water is the same width across and down.

## A drawing placed by top and bottom keeps its own height

*2026-12-08 · GAME-10a*

- **Symptom:** on Boat Race's straight close-up river, the water sat 12px
  below its numbered stops and spilled onto the "Player 1's turn" row under
  it (Alex: "they are like inside of the river").
- **Cause:** the `<svg>` was placed with `top` and `bottom` and `height:
  auto`. For a box of text that stretches it between the two; an `<svg>`
  (like an `<img>`) keeps its own height instead, 64px where the stops had
  40, so the path's middle line fell below theirs.
- **Fix:** give a drawing an explicit `height` (`calc(100% - …)`), as the
  big river's `.water` does (`River.module.scss`).
- **Check:** compare the path's box with the stops' box: their middles
  match (`getBoundingClientRect()` on the `<path>` and the `<li>`).

## A drawing comes out solid black

*2026-12-08 · GAME-12a*

- **Symptom:** Word Quest's Big Beehive drew as a black blob.
- **Cause:** its SCSS used `var(--illo-hive)`, `--illo-hive-edge` and
  `--illo-hive-bee`, which were never added to the tokens. An unknown
  `var()` in `fill` falls back to its first value, black, and no check or
  build complains.
- **Fix:** add the colours to `src/styles/tokens/_illustration.scss`
  (`$fixed`, or `$scenery` for a day and night pair).
- **Check:** look at the drawing in both themes; to list every `--illo-`
  name a game uses against the tokens:
  `grep -rhoE "illo-[a-z0-9-]+" src/apps/reading/games/<Game> | sort -u`,
  then `grep` each in `_illustration.scss`.

## A hover look sticks on the iPad after a tap

*2026-12-08 · GAME-10b*

- **Symptom:** a hover look for a pointer (Boat Race's Off-topic sentences,
  for a Chromebook or a Mac) stayed on a sentence after an iPad tap and
  covered its try-again tint.
- **Cause:** iPad Safari keeps `:hover` on the last thing tapped. A
  `@media (hover: hover)` guard isn't allowed here (`npm run lint`: every
  media query goes through `bp()` or `cq()`), and the hover rule outweighed
  the state's.
- **Fix:** hover only what isn't marked:
  `&:hover:not(:disabled, [data-state])`, with `:active` for the finger
  (`QuestionCard.module.scss`, `.sentence`).
- **Check:** on the iPad, a wrong tap shows the try-again tint at once; on
  the Mac, the pointer lights each sentence before a tap.

## The build says a breakpoint "isn't a valid CSS value"

*2026-10-11 · DES-3*

- **Symptom:** after adding or changing a breakpoint in `$breakpoints`
  (`src/styles/tokens/_primitives.scss`), the build fails inside `bp()` with
  "(max-width: 899px) isn't a valid CSS value".
- **Cause:** written bare inside a Sass map, `(max-width: 899px)` is read as a
  nested map (key `max-width`), not as a media feature.
- **Fix:** write each one as a string: `narrow: '(max-width: 899px)'`. `bp()`
  interpolates it without the quotes.
- **Check:** compile a one-line module with sass-embedded
  (`compileStringAsync("@use 'styles/mixins' as *; .a { @include bp(narrow) { color: red } }", { loadPaths: ['<repo>/src'] })`)
  and look for `@media (max-width: 899px)` in the output. An unknown name
  fails with "No breakpoint called …".

## A move to CSS modules: proving nothing changed, even what no screenshot shows

*2026-10-11 · DES-18b, DES-18c*

- **Symptom:** `ui:shots --diff` says 0 changed screens, but the shots never
  reach some states: a loading badge, a "playing" pulse, a Button variant, a
  screen no shot visits (ComingSoonApp). A wrong `data-state` selector there
  would pass unseen.
- **Cause:** the diff only proves what the 26 screens show. Modules also break
  in ways a shot may miss: a `styles.x` with a typo is `undefined` (no class,
  no error), and a class or `@keyframes` that another file defined stops
  matching, because each module renames its own.
- **Fix:** before converting, find what crosses files, in both directions:
  - a class one file styles and another renders, and keyframes used outside
    their file (Trophy's backdrop and pop-in lived in `SettingsModal.scss`,
    the home bubbles in `App.scss`; GameShell centred a lesson with
    `> .lesson`, the lesson's own class);
  - CSS that now loads at a different time. A rule moved into a component
    loads when that component is first imported: SpeakChip's CSS now loads
    before `games.scss`, where the shell's used to load after it. That's
    only safe if no game rule of equal specificity targets the same element,
    so check the game rules on it first.

  Move each one to the file that uses it, or copy it with a comment naming
  the ticket that removes the copy. The changelog's DES-18b and DES-18c
  entries have the table of what becomes what.
- **Moving into folders:** `node .claude/skills/know-how/move-into-folders.mjs "$PWD" <moves.json>`
  moves each `.tsx` and `.module.scss` and repoints every import the move
  breaks: relative inside an app, `@/…` otherwise, and `@use` from `src/`.
- **Pitfall: the tools outside Vite** (*BUG-24*). `npm run voice:audit`,
  `voice:render` and the know-how `distractor-check.mjs` and
  `passage-check.mjs` bundle `src/` with esbuild, not Vite. DES-18c's first
  `@/` import in a game broke all four ("Could not resolve "@/utils/cx""),
  and nobody noticed because no speech had changed. They now carry the same
  alias as `vite.config.ts`. After any move or new import style, run
  `npm run voice:audit` and the two checks too, not only build and lint.
  The audit's utterance count moves by a few dozen between runs (it samples
  random rounds), so a different count alone isn't a change.
- **Check:** three things.
  - `ui:shots --diff before after`: 0 changed screens, after the in-place
    conversion and again after the move into folders.
  - `node .claude/skills/know-how/module-refs-check.mjs "$PWD" <folders>`:
    every `styles.x` resolves and no `className="…"` is left. It fails on a
    folder not converted yet, and on a planted typo.
  - `git archive HEAD src | tar -x -C <scratch>/head`, then
    `node .claude/skills/know-how/css-rules-compare.mjs "$PWD" <scratch>/head <map.json>`:
    compiles every stylesheet then and now and compares all the rules as one
    whole, so a moved rule or a renamed file cancels out. The map's renames
    (`[["\\.toggle-on", "[data-state=on]"], …]`) apply only to sheets that
    became modules or went; a sheet still global is compared as it is, so
    its own edits show up. Without the map it fails, which proves it can.
    (Its first version paired files by name and called the renamed
    `ReadingHub.scss` → `Hub.module.scss` all new; it compares the whole
    tree since DES-18c.)
