# Know-how: does it fit the screen?

Part of the `know-how` skill (index: `SKILL.md`).
Related: [layout.md](layout.md), [drawing.md](drawing.md), [shots.md](shots.md), [luna-design/checks.md](../luna-design/checks.md).

## Does every screen fit on every iPad?

*2026-10-11 · DES-10*

- **Symptom:** you need to know that nothing scrolls mid-round, the library's
  first screenful shows the next lesson and Luna's Pick, and no tap target is
  small, overlapping or in the edge band, at 4 sizes and 3 grades. That's
  too many screens to judge by eye.
- **Fix:** with Vite on 5199, run
  `node .claude/skills/know-how/layout-audit.mjs 5199 <0|1|2>` once per grade.
  Its "(stage)" lines are the games' and lessons' own pieces inside
  `data-shot="stage"`; they're listed for DES-22b/c, DES-23 and GAME-3 and
  don't fail the run. Since DES-21 a Play Shelf title on its picture fails
  it (proved against the commit before DES-21, which shows the five).
- **Pitfall, locked lessons** (*2026-10-12, PRG-7*): since lessons open in
  order, a fresh save opens only Lesson 1, and a tap on the others never
  reaches a start screen. The audit marks every lesson of the grade done in
  `localStorage` (importing `lessonsFor` in the page) and comes back in from
  home before its lesson pass; done lessons stay open. Any new check that
  visits every lesson needs the same.
- **Pitfall, scroll isn't the only way not to fit:** the first version only
  looked for scrolling, and a stage made 1,400px tall still passed. GameShell's
  root has `overflow: hidden`, so a stage too tall for the screen is cut off,
  not scrolled. The audit now also fails anything mid-round (the shell, the
  stage, any button) that runs past the screen. A game's own piece coming in
  from off screen is listed, not failed: Bubble Sounds' bubbles rise from
  below.
- **Pitfall, the library scrolls:** a card ending at the fold isn't hugging the
  edge, so the bottom band isn't judged there.
- **Pitfall, decoration that hangs off a scroller** (*2026-10-12, DES-22a*):
  the stage's soft blobs sit half outside it. On a lesson the stage scrolls
  (`overflow-y: auto`, for long stories), so the low blob gave every lesson
  128px of scroll ("scrolls: stage by 128px"); on games, `overflow: hidden`
  had hidden it. Keep decoration on a parent that clips and never scrolls,
  and put the content on an inner layer that does the scrolling (GameShell's
  `.stage` and `.inside`).
- **Pitfall, a tilted target overlaps its neighbours** (*2026-10-18, DES-22b*):
  Letter Jar's bugs were 64px buttons rotated by up to 25°, and the audit
  measures a box with `getBoundingClientRect`, which grows round a rotated
  square (about 85px), so neighbours "overlapped" at 1024×768 though the round
  bugs didn't touch. Keep the button upright and answer-sized and tilt only
  what's inside it, with the `rotate` property (the wobble and pop animate
  `transform`, so the two don't cancel). Pieces placed on a grid fixed by the
  round fit one screen and not another: shape the grid from the measured
  field instead (`gridFor` in `LetterHunt.tsx`, with a ResizeObserver).
- **Pitfall, a fit check that can't fail** (*2026-10-18, DES-22c*): measuring
  "everything inside the stage" said every Treasure Path stone fitted
  exactly, because the stage's own layers (`.inside`, the garden, the
  blobs) fill it edge to edge. Measure the game's own pieces instead: its
  first and last things (the path of stones, the answers). The layout audit
  plays only round 1, so a game whose content grows by round needs its own
  check: `treasure-fit.mjs` next to this file plays all 5 stones.
- **Pitfall, the audit only meets what's dealt first** (*2026-11-06, CUR-4*):
  since the decks (GAME-8), round 1 differs every play, so a story that doesn't
  fit can stay out of sight for months. `fit-check.mjs [port] [lessons|stories|passages]
  [sizes] [grade=] [only=Title words]` shows each item alone: in the page's own modules
  it narrows the pool to it (`lesson.questions = [q]`; a splice of `MINI_STORIES`,
  `SENTENCES` or `PASSAGES`, which the games read at the start of a play), then
  opens it for real, once, and measures it at every size by resizing (OPS-27).
  `npm run check` runs it a grade at a time and opens only what hasn't fit
  before, as it's written now. The URL has to be the
  app's own module instance, so it reads it from `performance.getEntriesByType('resource')`.
  What overflows is usually answers, not lines: the three stories it caught had
  the longest answers in the app, one wrapping to two lines (26 characters or more).
  Its passages part waited for a stone of each kind, and since CUR-15 a stone
  always opens on its true or false, so it threw "never dealt both kinds"
  (found 2026-11-13, CUR-17b). It now answers the claim (retrying, as a tap
  while the claim is read is dropped) and judges the missing word after it.
  Its stories part measures a story whole, then at its question, where the
  answers and "Hear the answers" sit (since OPS-27; it used to see the opening
  page only). `fit-measure.mjs` is the one rule for "fits" (*2026-11-21*).
- **Pitfall, "nothing scrolls" isn't "it fits"** (*2026-11-07, PRG-5b*): on a
  1024 iPad six squishies ran past the end of their plank and poked out of the
  shelf, while every fit measure stayed empty: the row overflowed its own box,
  not the screen or the card. A measure against the screen can't see that, so
  compare a piece with what holds it (`shelf-check` does, kind against plank,
  at the four sizes), and look at the 1024 shot, the tightest width.
- **Pitfall, a name ending in "…" passes** (*2026-12-01, DES-35*): the header
  cuts a long game name short with an ellipsis by design, so nothing overflows
  and the audit can't see it. `header-title-check.mjs [port] [grade=]
  [sizes=] [shots=<dir>]` opens every game into its first round (its fullest
  header) at the four iPads and each grade, and compares the title's
  `scrollWidth` with its box: it fails a cut name at 744 and 820 and lists
  one at 1024 and 1180. About 7 minutes; `shots=` also saves each header, for
  a review sheet. Four pages at once beside two layout audits timed out, so
  it goes one page at a time.
- **Pitfall, measuring every passage broke the game** (*2026-12-08,
  GAME-10a*): `boat-race-check fit` puts each passage on one card to measure
  it. Setting the card's `innerHTML` replaced React's own nodes, so Off-topic's
  sentence buttons stopped answering, and a `hidden` attribute lost to the
  sentence's `display: inline`. Put a stand-in `<span>` beside React's nodes
  with the text, hide the real ones with `style.display = 'none'`, measure,
  then take the stand-in out and show them again.
- **Pitfall, words spilling out of a button** (*2026-12-08, GAME-10a*): on
  Boat Race's done screen "Change players or questions" ran out of its third
  of the row, over "See my shelf", and every fit measure stayed empty: the
  button's box fitted, its words didn't. `boat-race-check fit` now compares
  each button's words (a `Range` over its contents) with its box. Seen first
  in the review shots, so look at them, not only the checks.
- **Pitfall, a scrolled stage on the next question** (*2026-12-08,
  GAME-12c*): `word-quest-check fit` found a short tap question with the
  stage scrolled 26px. The question before ran past the card's foot, and
  puppeteer's `page.click` scrolls a button into view before it clicks, so
  tapping Next scrolled the stage, which `overflow: hidden` doesn't stop.
  Fix the question that ran past, not the one that showed it. Measure fit
  after the answer too (Next and the result line), and in the world or level
  with the most answers on screen: Word Quest fitted everywhere but world 8
  on the 1024 iPad.
- **Pitfall, the moon counts as a Luna** (*2026-11-06*): the milestone moon has
  `data-mood` too, so "two owls: 2 Lunas" on a done screen was her visit. The
  audit skips anything inside `[data-shot="moon-visit"]`. A real one, an owl
  picture beside Luna, failed `voice:audit` until she became a pencil
  (DES-43): an owl is just an owl now.
- **Check:** it passes at every grade today, and fails with GameShell's
  `.shell-stage { min-height }` set to 1400px for a moment.

## Does it work on a phone? (and an iPad shot came out as a phone)

*2026-11-12 · DES-32a*

- **Symptom:** on Alex's phone screens overlapped and a game's done screen
  had no Next button. Then, building the fix, the iPad portrait shots
  suddenly had the phone's bigger words and icon-only buttons.
- **How phones work now:** `index.html` lays a phone held upright out 744
  wide (the iPad mini) and lets the browser scale it, and marks `<html>`
  `data-device="phone"`; the tokens grow the small type there, and
  ChunkyButton's `iconOnlyOnPhone` hides the header buttons' words.
- **Cause of the iPad-as-phone:** headless Chrome reports an 800×600 screen
  whatever the viewport, unless the page is emulated as a phone (puppeteer's
  `isMobile`, where the screen is the viewport). 600 is under 744, so every
  page looked like a phone's.
- **Fix:** the script decides "phone" once, before it widens the page: the
  screen's short side under 744 **and** a page that fits on that screen. A
  computer's window (or a test browser's) can be bigger than the screen it
  reports; a phone's page never is. The checks take their sizes from
  `scripts/ui/sizes.mjs`, whose `viewportFor()` emulates the phone sets as
  phones (touch, `isMobile`, 2× pixels), so a phone size is a real phone to
  the script.
- **Pitfall, a type role that won't change:** `roles()` sets every `--text-*`
  again on `[data-theme]`, so an override on `:root` alone loses to it
  inside any themed element. Write it as `X, X [data-theme] { … }`, as
  reduced motion and `[data-device="phone"]` do in `_roles.scss`.
- **Pitfall, the button that isn't there:** "nothing scrolls" isn't enough
  on a phone: the done screen fit and still had its buttons off the page.
  `layout-audit.mjs` now takes `must`, an element that has to be wholly on
  screen (a game's start button, the done screen's buttons).
- **Check:** with Vite on 5199,
  `node .claude/skills/know-how/layout-audit.mjs 5199 <0|1|2> sizes=phone`
  and `library-fit-check.mjs 5199 sizes=phone`; `kit-check.mjs`'s
  "iconOnlyOnPhone" lines (they fail with the phone rule renamed); and the
  four iPads' shots with `--diff` against a "before", which must show 0
  changed. To see what a page decided: `document.documentElement.dataset.device`
  and the viewport meta's `content`.
- **Pitfall, a tap that does nothing on a phone** (Alex's iPhone, 2026-11-12):
  Bubble Sounds wouldn't pop a single bubble, while everything else tapped
  fine. Chrome's phone emulation popped every one, held 0, 60 or 150 ms, so
  it isn't touch in general: it's Safari. A page laid out wider than the
  screen can be zoomed, so Safari holds each tap to see whether a second one
  follows, and drops it if what was under the finger has moved by then (a
  rising bubble always has). Fixes: `touch-action: manipulation` on every
  element of a phone page (`base/_reset.scss`; on every element, because a
  scrolling box starts the rule afresh, inside `:where()` so a drag's or a
  hold's own rule still wins), and a bubble pops on `pointerdown`, with its
  `onClick` the keyboard's alone (`e.detail === 0`, as BUG-2). A moving
  piece should always answer to the touch, not the click after it. Check:
  `bubble-check.mjs`'s phone lines put a finger down without lifting it (the
  old `onClick` never saw that), and read the bubble's `touch-action`. No iOS
  Simulator runtime is installed here, so the iPhone itself is Alex's check.
- **Pitfall, words 1.3× bigger in a box drawn for the iPad:** "about 3 min"
  ran out of its Play Shelf tile, and the longest prompt pill off the page.
  The layout audit listed the pill only as a "(stage)" line, so read those
  too after a type change; the chip it never saw (its overflow was inside
  the tile). TimeChip's `shortOnPhone` (`shortWhenNarrow` since BUG-37, and
  the audit now sees it) and a phone-only wrap for the prompt fixed them;
  `kit-check.mjs` has both at a phone's width.
- **Pitfall, the audit takes an hour:** it plays each grade's Lesson 1 to its
  done screen (20 questions since CUR-12), about 7 minutes a size, and it
  prints a size only once it's done (a clean screen prints nothing). Run the
  three grades side by side, each its own `node … layout-audit.mjs` with its
  own log. A `ui:shots` run started beside them can die with "Connection
  closed" partway; run it again on its own.

## A row runs out of its card when the browser is zoomed in

*2026-12-10 · DES-37*

- **Symptom:** at 120% zoom on Alex's Mac, the Squishy Shelf's sixth
  column (donut, toast, penguin) ran out of the cabinet, over Luna and the
  colour key. Every iPad shot was fine.
- **Cause:** each kind was a fixed 96px in a flex row, and six only fit in
  about 600px. Zoom shrinks the page in CSS pixels: a window W wide at Z%
  is W/Z wide (about 1092 at 120% is 910), between the iPad sizes, which
  no check tried.
- **Fix:** six equal grid columns (`minmax(0, 1fr)`), each a size
  container, and the kit Squishy's `fit`, which makes it
  `min(its size, 100cqi)`. The dots shrink with the column too.
- **Check:** `shelf-colours-check` tries the shelf at the four iPads and
  seven sizes between and beyond them, 910×770 included: nothing past the
  cabinet, over another kind or under the side panel.
