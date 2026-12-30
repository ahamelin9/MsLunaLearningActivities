# Luna design: checking your work

Part of the `luna-design` skill; its index is `SKILL.md`.

`npm run check` picks and runs the ones a change needs (know-how,
[checking.md](../know-how/checking.md)); these are what each one is for, and
the ones only run by hand.

## Which check answers which question
- `npm run lint`: eslint, the design check and the contrast check (from DES-19).
  The backlog guard runs it before any ticket closes. To read a failure, see
  "Reading a design check failure" in `docs/design-system/README.md`;
  `node scripts/design/check.mjs <file>` lists one file's raw values with hints.
- `npm run design:status`: raw values and exception markers per area and
  folder (all 0 since DES-24).
- The Kit page, light and dark side by side: `npm run dev`, open `/?kit`
  (DES-20). `npm run ui:shots -- --kit --label <name>` saves both tabs in both
  modes. With Vite on 5199, `node .claude/skills/know-how/kit-sections.mjs
  <outDir> <Name>…` gives close-ups of components, and `kit-check.mjs` next
  to it checks the kit's behaviour in a browser (DES-7a–c).
- A ticket that should change no screen, with no "before" taken: shoot an
  unpacked HEAD and `--diff` (know-how, `shots.md`).
- `npm run ui:shots -- --reduced-motion`: the same run with Reduce Motion on;
  it fails if any screen keeps moving (DES-6).
- `npm run ui:shots` at the four iPad sizes, and `--diff` for refactors (from
  DES-18a). Other sizes come by set name from `scripts/ui/sizes.mjs`:
  `--sizes phone` (or `phone-landscape`, `big`); `layout-audit.mjs` and
  `library-fit-check.mjs` take `sizes=phone` the same way (DES-32a). A phone
  size is shot as a phone (touch, a mobile browser), so `index.html` scales
  the page and marks it `data-device="phone"` as on a real one. ui:shots
  plays at Kindergarten; `--grade grade34` shoots 3rd & 4th instead (GAME-11).
- Does Luna's mouth move only while a clip plays?
  `node .claude/skills/know-how/luna-talk-check.mjs 5199` (Vite on 5199;
  DES-15). Her moods and blink are in `kit-check.mjs`, and so are the
  milestone moon's. Does the moon visit for the milestones only, once each,
  talking alone? `moon-check.mjs` (DES-17; add `--reduced-motion` for the
  second pass). Letter Cookies' plates mix their four cookies, letters
  at size: `cookie-check.mjs` (DES-14). Her library greeting,
  the header's grade button and her mute: `greeting-check.mjs` (DES-21).
  The game's perch (her line, a no-tail bubble, "Hear my clue") and the
  stage's flash: `perch-check.mjs` (DES-22a), which also checks a won
  round's garden and petals (DES-11). Review shots of a win:
  `win-shot.mjs` next to it. The power-up key on the perch and the 3rd &
  4th start pages (GAME-17): `powerup-key-check.mjs`, shots with
  `powerup-key-shot.mjs` (know-how, "Does the power-up key match the game").
  How to play, step by step (GAME-18a): `howto-check.mjs` (and
  `--reduced-motion`), each step's first and last frame with
  `howto-shot.mjs` (know-how, "Do the how-to steps go where they say").
- Luna's icons (DES-31): `node .claude/skills/know-how/icon-make.mjs 5199 public`
  makes the tab's `icon.svg` and the home screen PNGs from the kit's Luna
  (her face, idle, on `--ground`); run it again whenever her drawing or her
  colours change. `icon-check.mjs 5199` checks both pages link them, the touch
  icon is 180×180 and Chrome reads the manifest; `password-check.mjs` checks
  the Worker lets them through without the cookie.
- Does a round's countdown pie run, hold and run out right at 1st and 2nd
  grade (CUR-16)? `node .claude/skills/know-how/timer-check.mjs 5199`; review
  shots of it in play: `timer-shot.mjs` (ui:shots plays at Kindergarten).
- Does the grown-up gate hold (SET-1)? `node .claude/skills/know-how/gate-check.mjs 5199`
  (and `--reduced-motion`): a tap or a short hold on the gears or the grade
  opens nothing, a 1.5s hold does.
- Does all the writing fit, not just what a play deals first?
  `node .claude/skills/know-how/fit-check.mjs 5199`: every story, sentence and
  passage alone, at the four iPad sizes (`npm run check` opens only what's new or changed; `only=` and a size to
  try one fix).
- Does a screen fit? `node .claude/skills/know-how/layout-audit.mjs 5199 <grade 0|1|2|3>`
  (Vite on 5199): nothing scrolls or is cut off mid-round, and no tap target
  outside a game's stage is small, overlapping or in the edge band (DES-10).
  It also fails a screen with more than one Luna (DES-12), and covers Grade Select (DES-9c); grade 3 is 3rd & 4th
  (GAME-11), with no lessons. Its "(stage)" lines are
  the games' and lessons' own pieces. Does the library stay short, the
  lesson up next and the Play Shelf within a screen at every point on the
  path? `library-fit-check.mjs` (CUR-7). Does the Squishy Shelf fit at
  sizes between the iPads (a zoomed-in browser: 910×770 is 120%), and do
  its colour dots pick? `shelf-colours-check.mjs` (DES-37). Checks that open a lesson find
  its card through `know-how/library.mjs`, since only one skill's lessons
  show at a time.
- `node .claude/skills/know-how/module-refs-check.mjs "$PWD" <folders>`: every
  `styles.x` points at a real class (a typo is silently `undefined`), and no
  `className="…"` string is left. For a refactor, the know-how entry "A move to
  CSS modules" has the rule-by-rule comparison too.
- Dark mode: force it on the Kit page, or in the shots with
  `npm run ui:shots -- --theme dark --label <name>-dark`, which sets the
  browser's light/dark setting as an iPad set to dark would; the app follows
  it (DES-16). Compare each label with `--diff` as usual. Does the app follow
  the iPad, Settings and the home screen's sun/moon button?
  `node .claude/skills/know-how/theme-check.mjs 5199`.
