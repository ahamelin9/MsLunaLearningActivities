---
name: luna-design
description: Ms. Luna's design system. Read it before any UI work (styles, SCSS, components, screens, games, lessons, colours, type, spacing, motion, light and dark, Luna, the milestone moon, squishies). It holds the hard rules and step-by-step recipes for using a colour or value, adding a kit component, building or restyling a screen, and handling something that doesn't fit, and it points into docs/design-system/, the written standards. Also the archive of the round 2 prototype the teacher approved.
---

# Ms. Luna design system

Read this before touching anything visual. The standards live in
`docs/design-system/`, one explanation for people and Claude alike. This skill
is how Claude works with them. Never copy values or rules from the docs into
here; link to them.

> **Status, 2026-10-18:** the teacher approved the round 2 look (2026-10-10),
> and every screen is now on the kit and the tokens. The legacy styles are
> gone (DES-24), so the design check is strict: one raw value anywhere in
> `src` fails lint. What's left of the DES epic (light/dark switching, the
> milestone moon, real cookies) is in the status table in
> `docs/design-system/README.md`. If a piece isn't built yet, follow the
> ticket that builds it, and don't invent a stand-in.

## Start here

1. `docs/design-system/README.md`, the map: the layers, where every file lives,
   status per area.
2. The topic doc for the job. Each opens with `## Rules`:

   | Job | Doc |
   |---|---|
   | Choosing a colour, light/dark, an illustration | `colour.md` |
   | Type, space, corners, shadows, touch, motion, layout | `foundations.md` |
   | Using, building or changing a kit component | `components.md` |
   | Building or restyling a page, game or lesson | `screens.md` |
   | Something new, or something that doesn't fit | `fitting-in.md` |
   | Who decided what, and why | `decisions.md` |

3. The ticket's Why / How / Complete when (`kanban/epics/DES.md`).

A hook (DES-25) shows the right `## Rules` the first time a UI file in an area
is edited in a session (see "When a hook speaks"). Read the doc anyway when the
job is bigger than one edit.

## The hard rules

1. **Values live only in the token files** (`src/styles/tokens/`). No hex,
   `rgb()`, px, ms or easing typed anywhere else. Raw colours exist only in
   `_primitives.scss` and `_illustration.scss`.
2. **Roles, not colours.** Pick a role by its job (`var(--card)`), and every
   role has a light and a dark value. Illustrations use `--illo-*` through
   classes.
3. **Kit first.** Every button, card, chip and answer is a kit component, and
   answer buttons are always `Choice`. A pattern used twice belongs in the kit.
4. **Own folder, CSS modules, `data-state`.** Each page, game, lesson and kit
   component sits in its own folder with its `.module.scss`. States are
   attributes, never class names built from strings. `@keyframes` live only in
   `src/styles/motion/`.
5. **Doesn't fit? Use the ladder** in `fitting-in.md`: reuse, then a component
   token, then a role (Alex's OK), then a primitive (Alex's OK, and the
   teacher's if the look changes), then a marked exception. Never leave a
   silent exception.

Plus the backlog's guardrails: heard, never shown; voice stays pre-rendered;
build only what the ticket asks.

## Recipes

### Use a colour, size or duration
1. Find the role or token by its job (`colour.md`, `foundations.md`). The Kit
   page shows them all (`npm run dev`, `/?kit`).
2. Write `var(--role)`. In a kit component, map it through a component token at
   the top of the module.
3. Nothing fits? Go to "Handle something that doesn't fit".

### Add a role or a primitive
1. Only after reuse and component tokens fail (`fitting-in.md`).
2. Ask Alex first, with the job it does and why no existing role fits. For a
   primitive that changes the look, Alex asks the teacher.
3. A role goes in `_roles.scss` with a light **and** a dark value, a comment
   saying its job, and its text pairs if it carries text.
4. `npm run lint` checks the build and contrast in both modes. After changing
   a value the round 2 boards use, run
   `node .claude/skills/luna-design/prototype/tokens-check.mjs "$PWD"` too: a
   gap means the token no longer matches what the teacher approved.
5. Add a line to `docs/design-system/decisions.md`, and the role to the table in
   `colour.md`.

### Add a kit component
Follow "Adding a component" in `components.md`:
1. Make the folder with `<Name>.tsx` (with its header comment),
   `.module.scss` (tokens first) and `.kit.tsx` (every state, laid out with
   `Specimens`/`Specimen` from `src/dev/KitPage/Specimen.tsx`; a pressed
   state is held with `data-state="pressed"`).
2. Export it from `kit/index.ts`.
3. Check it on the Kit page in light and dark, then run `npm run lint`.
   Add its behaviour (taps, motion, reduced motion) to
   `.claude/skills/know-how/kit-check.mjs`, and watch a check fail once.
4. Add it to the table in `components.md`.

A new state or variant on an existing component follows steps 3 and 4: a
specimen on its Kit page, a `kit-check.mjs` line that fails with the style off,
and its row in `components.md`. Check what a screen puts inside it (a slot, a
picture) in the new state too: DES-9c's picked Tile first turned its picture's
ink to the action ink, and the K on Grade Select all but vanished.

### Build or restyle a screen
Follow `screens.md`:
1. `npm run ui:shots -- --label before`.
2. Build from the kit, with roles and the space scale only, in the screen's own
   folder.
3. `npm run lint` should pass. The design check is strict (no baseline since
   DES-24), so any raw value left in the screen fails it.
4. `npm run ui:shots -- --label after`. Compare it with the board (style sample,
   page "Round 2 · Teacher's picks") in light and dark.
5. Get Alex's OK on a review sheet (before, after light, after dark, plus any
   state the shots don't reach, **plus the board's shot in light and dark
   beside ours** when there is one), made with
   `node .claude/skills/know-how/review-sheet.mjs <spec.json> screenshots/review/<ticket>-<screen>.png`.
   Send it with SendUserFile. In a cloud session without it, publish the
   sheet as a private Artifact and give Alex the link (`docs/cloud-sessions.md`).
   Then update the area's row on the map.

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

For a pure refactor, `npm run ui:shots -- --diff before after` must show 0
changed screens.

### Handle something that doesn't fit
1. Go down the ladder in `fitting-in.md` and stop at the first step that works.
2. Steps 3 to 5 wait for Alex's OK. Ask, with a one-line proposal.
3. An exception gets `design-exception(<ticket ID>): why` on or just above the
   line, and a line in `decisions.md` if it's permanent.
4. If the idea is bigger than the current ticket, log it as a new ticket instead
   of building it.

### Check your work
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
  unpacked HEAD and `--diff` (know-how, "Proving no screen changed when nobody
  took a before").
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
  passage alone, at the four iPad sizes (over an hour in a row, so `npm run check -- fit-` runs it side by side; `only=` and a size to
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

### When a hook speaks
- **Before an edit** (`design-guide.mjs`, DES-25): the first edit in an area
  each session is refused once, with the area's `## Rules` as the reason (plus
  the ladder for tokens, the Illustrations section for drawn things). Read
  them, then make the edit again, following them; it goes through. Later edits
  in the area get one reminder line. Areas: tokens (all of `src/styles/`
  except motion), motion, kit, screens
  (everything else in `src`), and illustrations on top (`_illustration.scss`,
  `LunaOwl`, kit `Luna`, `MilestoneMoon`, `Squishy`). After changing the hook,
  a doc's headings or the folders, run
  `node .claude/skills/luna-design/guide-check.mjs "$PWD"`.
- **After an edit** (`design-check-file.mjs`, DES-19): it lists every raw
  value or broken rule left in the file, with a fix hint. Fix them in the same
  turn; lint fails until they're gone. Don't add an exception to get past
  them.

## Who decides, and where learnings go

- **The teacher** picks the look, Alex passes her feedback on and sets
  priorities, and Claude proposes and builds.
- **Design decisions** go in `docs/design-system/decisions.md`.
- **How-to steps for Claude** go here, in the recipes above.
- **Problems that took troubleshooting** go in the `know-how` skill.
- **Alex's and the teacher's preferences** go in memory.

The `wrap-up` skill has the full table.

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
