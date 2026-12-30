# Know-how: screenshots

Part of the `know-how` skill (index: `SKILL.md`).
Related: [fitting.md](fitting.md), [drawing.md](drawing.md), [luna-design/checks.md](../luna-design/checks.md).

## Two screenshot runs of the same code don't match

*2026-10-11 · DES-18a*

- **Symptom:** `npm run ui:shots -- --diff a b` lists screens that differ
  although nothing changed: a whole screen (Grade Select caught with the app
  window half zoomed in), or 1–4 pixels at an edge (Luna's beak on the
  reward screen, a letter in Letter Jar), usually only at one size.
- **Cause:** anything that runs on the browser's real clock. Seeding
  `Math.random` and fixing `Date.now` aren't enough:
  - timers and Luna's real audio move the app on (Bubble Sounds' bubbles,
    What's Missing's countdown, Luna's talking pose);
  - CSS animations run on the compositor in real time. One finished from
    script is only on screen after the next paint, and a layer caught
    mid-animation can be rasterised at a slightly different scale, which
    shows up as a few changed edge pixels.
- **Fix:** all in `scripts/ui/shots.mjs`:
  - `installPageClock` puts the page on a clock the script moves (timers,
    `Date`, `performance.now`, `requestAnimationFrame`, silent clips that
    "end" after their length), and waits for fetches and decodes before each
    step;
  - `Animation.setPlaybackRate` 0 (DevTools protocol) keeps CSS animations
    standing still, so `holdAnimations` is the only thing that moves them;
  - `painted()` waits two real frames before the screenshot.
  - Not the fix: `--disable-gpu`. Software drawing made it worse (more
    edge pixels, and the zoom still caught).
- **Pitfall, the route deals the rounds** (*2026-10-12, DES-9b*): every
  mount of the library draws the next seeded random numbers (Luna's
  greeting, the word of the day), so a run that goes home and back into
  Reading one time fewer deals different letters in every game after it.
  `ui:shots` always makes that home round trip after the Trophy room, wherever
  the Trophy room's button lives, so game shots stay comparable when the
  route to it changes.
- **Pitfall, a random draw removed** (*2026-10-12, DES-21*): taking the word
  of the day off the library removed its `pick()`, so every game after it
  dealt different letters, and `--diff before after` called every game's play
  screen changed though no game was touched. Prove it by shooting the last
  commit with only that draw taken out: `git archive HEAD | tar -x -C <scratch>/head`,
  link `node_modules`, swap the draw for a constant (DES-21:
  `useMemo(() => ({ word: 'cat', emoji: '🐈' }), [])`), run
  `node scripts/ui/shots.mjs --label before-rng` there (and `--theme dark`),
  copy the folders into `screenshots/`, and `--diff before-rng after`: only the
  screens the ticket touched should differ. A draw added does the same.
- **Check:** three runs in a row, then `--diff` each pair: 0 changed screens
  at all 4 sizes. To prove the diff can fail, change a 1 px border's colour
  (the status bar's bottom line shows on 24 of 26 screens at y 47), or one
  pixel of a copied run with `pixel-poke.cjs` in this folder: 9 per channel
  shows up as 1 pixel, 8 doesn't.

## Proving no screen changed when nobody took a "before"

*2026-10-11 · DES-7a*

- **Symptom:** a ticket that shouldn't change any screen (a new kit component,
  a mixin edit) is already built, and there's no `screenshots/before/` from
  the last commit to diff against.
- **Cause:** `ui:shots` shoots the tree it lives in, so it can't shoot the old
  code once the working tree has moved on. `git stash` would do it, but Claude
  doesn't touch git state.
- **Fix:** shoot an unpacked copy of the last commit, and borrow the repo's
  `node_modules`:

  ```bash
  git archive HEAD | tar -x -C <scratch>/head
  ln -s "$PWD/node_modules" <scratch>/head/node_modules
  (cd <scratch>/head && node scripts/ui/shots.mjs --label before)
  cp -R <scratch>/head/screenshots/before screenshots/before
  npm run ui:shots -- --label after
  npm run ui:shots -- --diff before after
  ```

  Running them one after the other is safe: each run starts its own Vite on a
  free port.
- **Check:** "0 changed screens at 4 sizes". The kit's own behaviour (press,
  Modal, focus ring) is `kit-check.mjs` in this folder, against Vite on 5199.
  Pitfall in a focus check: after a dialog closes and focus falls back to
  `<body>`, Tab carries on from where the dialog was, not from the top of the
  page, and a click elsewhere earlier in the script moves focus too. Read
  `document.activeElement` straight after the step you're testing.

## New chrome changed every screen: did the screen under it move?

*2026-10-11 · DES-8*

- **Symptom:** a change to the header or another frame piece makes
  `ui:shots --diff` call every screen changed, so it can't say whether the
  library or a game under the frame changed too.
- **Cause:** the content moved up or down as a whole (DES-8: the chrome above
  the library went from 102px to 64px), so every pixel is compared with the
  one 38 rows away.
- **Fix:** line the two shots up by their own top edges and compare from there:
  `node .claude/skills/know-how/shifted-compare.mjs <before.png> <after.png> <topBefore> <topAfter> [rows] [out.png]`.
  Take the tops from the shots or a `getBoundingClientRect()`. Compare only the
  rows both show; DES-8's "before" also lost 28px at the bottom to the home
  strip. A shadow the old chrome cast shows up as the first few rows (DES-8:
  rows 0–2), so start a few rows lower to judge the rest.
- **Check:** DES-8's library at 1180×820: `106 68 686` passes, and `106 69 686`
  (one row off) fails with 80,000 pixels, so it can fail. A screen whose own
  height changed (a game stage that grew) can't be lined up this way; judge
  it by eye.

## In the Kit page shots, a right answer looks smaller than it is

*2026-10-11 · DES-7b*

- **Symptom:** a right Choice or a found ListenCue shows at 90% size in
  `screenshots/<label>/kit/`.
- **Cause:** the shots stop every animation at its first frame (so they match
  run to run), and the shared pop starts at scale 0.9.
- **Fix:** `shootKit` in `scripts/ui/shots.mjs` jumps one-off animations to
  their end (`currentTime = endTime`) and leaves loops at their start.
  `kit-sections.mjs` (close-ups of named Kit page sections, light and dark)
  does the same.
- **Check:** a right Choice is the same size as an idle one in the shot.

## The prototype doesn't follow the canvas's light/dark button

*2026-10-09 · DES-2*

- **Symptom:** the style sample canvas's own light/dark button changes the
  canvas but not the screens on it.
- **Cause:** each board is its own page in a frame, and only follows the theme
  if its script listens. The canvas passes the theme three ways: a
  `data-theme="dark|light"` attribute on the board's page, `?theme=dark` in its
  address, and a `{ type: '__dc_theme', theme }` message when the button is
  pressed. Its runtime only uses them to colour the background.
- **Fix:** the board reads the attribute or the address on load, and listens
  for the message, changes to the attribute, and the device setting
  (`prefers-color-scheme`). See `THEME_JS` in
  `.claude/skills/luna-design/prototype/gen.py`. Signed-out viewers don't see
  the canvas's button, so the prototype keeps its own Light/Dark button as well.
- **Check:** in the built-in browser (signed out is fine), open the canvas and
  set the colour scheme to light, then dark (`resize_window` with
  `colorScheme`). The open board switches without a reload, and after a reload
  it matches the canvas.
