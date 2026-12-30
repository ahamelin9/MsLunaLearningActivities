# Know-how: checking your work

Part of the `know-how` skill. The index is at the top of `SKILL.md`.

## `npm run check`: the one command

*2026-11-30 · OPS-15*

```bash
npm run check                         # types and lint, plus the checks for what git diff shows
npm run check -- --push               # before a push: everything not pushed yet, slow checks too
npm run check -- --all                # every check, whatever changed or passed (rarely needed)
npm run check -- gate perch           # the quick checks plus these (part of a name will do)
npm run check -- src/components/kit/Luna   # the quick checks plus what that path wakes
npm run check -- --which              # which checks this change would run, without running them
npm run check -- --fast               # types and lint only
npm run check -- --shots              # also every screen at the four iPads (ui:shots, label "check")
npm run check -- --list               # every check, what wakes it, and how to run it by hand
npm run check -- --port 5198          # a second chat at the same time
```

It lives in `scripts/check.mjs`, beside the other npm scripts. The checks it
runs stay where they are, next to their skills. How it stays lean:

- **Only what changed.** The checks come from `git diff` and untracked
  files, through the table `CHECKS` at the top of `scripts/check.mjs`: each
  row lists the path starts that wake it. A check's own script wakes it, and
  so does a helper it imports (`library.mjs`, `sizes.mjs`,
  `chrome-path.cjs`). A doc or a backlog edit wakes none. `--list` prints
  the table; the table is the one home for it.
- **Never twice on the same files** (OPS-24, 2026-12-24; Alex: "how come we
  are checking EVERY game if we didnt really make changes to the games?").
  Each pass is kept in `node_modules/.cache/luna-check.json`, with a
  fingerprint of the files that wake the check. While they stay the same, a
  change's run and `--push` skip it, and the summary says how many. A failure
  is never skipped, a check named by hand always runs, and so does
  everything under `--all`. Deleting the file only runs things again.
- **Before a push: `--push`.** It takes everything changed since
  `origin/main`, committed or not, and the slow checks with it.
- **A new package doesn't run everything** (Alex, 2026-12-29: "trim as
  needed"). It runs the checks of the files that use it, plus the ones that
  open every game (`perGame`), which see it load. A package whose version
  changed, or `vite.config.ts`, still wakes every check.
- **So each row's paths must be complete.** A path left out means a check is
  skipped when it shouldn't be: `practice-check` didn't list the lessons'
  data, so CUR-13a's longer lessons broke it and nothing but `--all` saw it.
  When `--all` or a person finds what a row missed, add the path.
- **Always:** types (`tsc -b`) and lint (`npm run lint`: ESLint, the design
  check, contrast and spelling). There are no unit tests. The checks that
  need no browser (deck, distractor, passage, story…) take seconds, and wake
  with their paths like the rest.
- **Slow checks wait.** A row marked `slow` (`layout-audit`, `fit-*`:
  many minutes) isn't run for a change; the summary names it as "left
  for --push". `--push`, `--all` or its name runs it.
- **Side by side, up to the Mac's cores** (OPS-26, 2026-12-29). Types, lint
  and the no-browser checks go first (about 20 s), then the browser checks,
  the longest first, as many as 7 of the 8 cores hold: a row's `cores` says
  how many it keeps busy. The browser checks share one Vite on 5199, started
  for the run and stopped after. Never 5173, Alex's. If something already
  answers on 5199, it stops and says so: wait, stop that server, or pass
  `--port 5198`.
- **One game changed, one game checked** (OPS-26). A row marked `perGame`
  gets `games=<folders>`: the games whose own files changed since they last
  passed. A shared file (the shell, the kit, `games/shared/`) checks every
  game. `--which` shows them, `header-title-check[HideAndSeek]`.
- **Anything over 2 minutes is named** in the summary (⏱).
- **Quiet.** One summary line. Only a failure prints more: its ❌ lines (or
  the tail of its output) and the path of its full log. `--push` and `--all` also name
  the log folder, whose `timings.txt` has each check's time.
- **The build goes first** when `password-check` runs: `vite build` writes
  `dist/*.html`, and a new `.html` anywhere in the repo reloads every page
  Vite serves.
- **Screenshots only with `--shots`:** ui:shots into `screenshots/check/`,
  after the checks, on the same port. It doesn't replace a ticket's before
  and after shots (`CLAUDE.md`, **How a ticket goes**).
- **After a subagent ran it**, don't rerun it all: `npm run check -- <name
  or path>` is the quick checks plus that area.

Every check still runs on its own (`--list` prints each command). Some
take options the runner leaves at their defaults: `layout-audit.mjs 5199 2`
(2nd grade, over 10 minutes), `treasure-check.cjs` with `GRADE=1` or `2`,
`audio-engine-check.mjs 5199 browser=firefox`, `reveal-check.mjs --only`,
and `fit-check.mjs only=<words>`. Run those by hand when a change needs them.

Not run by it: `speech-check.cjs` (a template to copy), the `*-shot.mjs`
scripts and other helpers here, the Python list checks (they read a drafted
list), and the luna-board mod's test (`claude plugin test
.claude/mods/luna-board`).

**Adding a check:** write it in this folder, one ✅ or ❌ line per step,
exit 1 on any ❌, and take the port as a bare number (default 5199). Add its
row to `CHECKS`, then `npm run check -- <its name>`.

### Keeping it quick

*2026-12-29 · OPS-26. Alex: "I thought we have fixed it a few times now but it
seems to get clunky again after a bit when we add something new"*

- **Symptom:** a change to Mochi alone took 9½ minutes. A check that takes 15 s
  alone took 215 s in the run, and some failed that pass alone.
- **Cause:** three things that grow with every game. A check that opens every
  game was woken by any one of them. Six browser checks ran at once whatever
  they cost, and one that opens several pages at once keeps 2 to 4 cores busy,
  so six could ask for 13 of 8. `voice-audit` waited for real timers, in 12
  processes.
- **Fix:** `perGame`, `cores` and the 2-minute line above; and in
  `voice-audit` a clock that jumps to the next timer. The same Mochi change
  now takes 2¼ to 2½ min.
- **When you add a check:**
  - over every game: take `games=<folders>` and mark the row `perGame`;
  - several pages or browsers at once: give the row its `cores` (the CPU time
    of its process tree over its time, run alone);
  - over 2 minutes: split it into rows by part (`only=`), as `howto-*` are.
  - plays for real: 3 to 5 rounds a play (`shortPlays`, `plays.mjs`), and one
    play of 20 only where the 20 is what's checked. `moon-check` played nine
    plays of 20 to see who comes at the end: 18 minutes in a run, now four
    parts of about a minute (OPS-25).
- **Editing a script runs its check again**, and a helper every check uses
  (`library.mjs`) runs them all: put a new helper in a file of its own.
- **Two copies of the app never share `node_modules` while both run** (an old
  version unpacked beside this one, linked to it): their lockfiles differ, so
  each Vite throws out the other's cache, and pages stay blank with "504
  Outdated Optimize Dep". Run them one after the other, then start this one
  with `--force`.
- **Time it alone before speeding it up.** The slowest in a run is often only
  waiting its turn for a core. A voice render beside a run slows both: render
  first.

Headless Chrome runs the Fullscreen API, with `page.click` as the tap it
needs (DES-34, `fullscreen-check.mjs`). To stand in for an older iPad's
Safari, take away the unprefixed API and its event before the page loads,
leaving the `webkit` forms. A `ui:shots` run with `--port` holds that port,
so stop your own Vite on it first.

A check with 5199 written into it ignores `--port`: run from a second chat
on 5198, it quietly tests the first chat's Vite instead. `kit-check`,
`kit-sections` and `treasure-check` had it until DES-33 (2026-11-30). Before
trusting a `--port` run, `grep -n 5199` the checks it ran.

**Timing** (2026-11-30, partly estimated). `--fast` takes about 6 s. One
at a time (`--all --serial`), the first 37 checks took 69 min: types and
lint 8 s, the no-browser checks 15 s, `voice:audit` 5½ min, and 24 browser
checks. Two of those are marked `slow`: `layout-audit` (28 min) and
`practice-check` (15 min). The other 22 took 2 s to 3½ min, 55 s on
average. The run was stopped there.

**`--all` side by side: 98 min** (2026-12-02, 74 checks, before the 3rd &
4th grade's push; OPS-25 has since split the slowest). `fit-check` alone took 69 min of it, so it sets the
pace; then `layout-audit` 28½, `moon-check` 18, `practice-check` 15,
`stars-check` 10½, `voice-audit` 7 min. Start it in the background as soon
as the code is done.

**`layout-audit` since OPS-21** (2026-12-14): about 3½ min for a grade with
lessons at the four iPads (it was 26½), about 3 min at the phones, 22 s at
3rd & 4th. It runs its sizes at once, four Chromes of its own, so it stays
`slow` and waits for `--all`, where it no longer sets the pace (tooling.md,
"A browser check takes half an hour").

**`voice:audit` since OPS-26** (2026-12-29): 16 s for some 22,800 lines at
three speeds (it was 1½ to 4 min, and 5½ to 8 before that). Nothing is heard
in it, so its clock jumps to the next timer instead of waiting. Each speed has
a process of its own, all dealing from one seed; it fails if any two made
different lists or one stops. Old and new asked for the same 26,809 clips, and
clips taken out of a copy were named by both. A clip taken out and not named
may be one nothing says any more: about 1 in 7 in the index is (check that the
audit asks for it before calling it a hole). One was a hole: Story Corner's
"Hear the answers" wasn't covered until then.

**A failure in `--all` that its own check doesn't show alone.** Rerun it
by name before believing it. Two kinds came up (2026-12-02):
- *A fixed wait under load.* With four browser checks at once, Luna's next
  line can start seconds late: Comma Café's check (now `comma-train-check`)
  waited 400 ms for the locked level's line and heard only "Level 2". Wait for the line itself
  (`page.waitForFunction` on the logged lines, with a timeout).
- *Chance.* A step that needs a wrong answer, or a certain word first, fails
  when the deal goes the other way: `timer-check` fed the first cookie and
  it was the right one. Pick the answer from the round's data, or try again
  on the next round; `--runs 20` (where a check has it) shows a 1-in-10
  failure.

More from GAME-23g's run (2026-12-24):
- *The countdown under load.* A page stalled for half a minute runs a 1st or
  2nd grade round's countdown out, so a play of right answers ends on "9 of
  10". A check that isn't about time stops the clock (`bakery-page.mjs`,
  `stopClock`), and says what Luna said in a round it lost, so the log names
  the cause.
- *Measured too soon.* `bakery-fit-check` measured Build & fix's big line the
  moment it appeared, still small, and passed. On a busy machine it had time
  to grow, and failed: it really did run onto the belt. When a check fails
  only under load, look at the settled screen before calling it a flake.
- *A count that depends on the word.* `blend-gap-check` wanted two gaps, and
  "ax" has only two sounds. Count from what was dealt.
- *A mistake that's right.* A check that errs on purpose by reversing a
  sentence got "Owls silently hunt.", which the game accepts, and waited for
  a miss that never came. Pick the wrong answer with the game's own rules
  (`bakery-page.mjs`, `wrongOrder`).
- *Every page of a check timing out as it opens* (GAME-23h). "Navigation
  timeout of 30000 ms" on nearly every line, on an awake Mac, is too many
  pages loading at once from a server that has only just started, not the
  game. The bakery's three checks asked for about 40; `bakery-page.mjs` now
  loads four at a time, each one's 30 seconds starting on its turn. Do the
  same in a new check that opens many pages.
- *Cut off, with nothing overflowing* (GAME-23h). A name on the bakery's shelf
  lost its last letter in a shot while the check said it fit: it was centered,
  so half ran past the left, which `scrollWidth` leaves out, and the next
  place was painted over the right. Measure the words themselves (a `Range`'s
  `getClientRects()`) against their place, and put the longest there is in the
  check: the longest names weren't on its shelf either.

More from GAME-22's checks (2026-12-26):
- *The check changes the data and the game doesn't notice.* Vite serves a file
  edited since it started at a second address (`?t=…`), so a check's
  `import('/src/…')` can be another copy of the module than the app's.
  `mochi-page.mjs`'s `window.__mod(path)` takes the address the page itself
  loaded. The browser's list of those stops at 250 unless
  `setResourceTimingBufferSize` is called before the page loads.
- *Too narrow, says the check, of a tile with a badge.* A round cross on a
  corner makes `scrollWidth` larger than the tile. Measure the words (a
  `Range`), and let a shake or a pop end first.
- *A moment that's over before it's read.* `bakery-play-check` saw a two-second
  state, then read it in a second trip, and with 37 checks running it was gone.
  Start one `waitForFunction` before the state begins, let the page note what
  it sees while it lasts, and read that after.
- *The three bakery checks fail together, somewhere new each time.* Woken
  alone they all open their pages in the same second on a server that has just
  started, and even lint takes two minutes. `npm run check -- --serial` runs
  what's left one at a time.
- *Every page times out, more each run.* A check that crashes with several
  browsers open leaves the rest running (18 after three tries). `layout-audit`
  now closes its own on the way out; look with
  `pgrep -fl "Chrome.*--headless"` before blaming the server.
- *A script that prints its last line and never exits* holds up everything
  after its `wait`. End a script with `process.exit` once the browser closes.
- *A color read halfway* through its fade, on a busy Mac. Wait for the
  element's `getAnimations()` to finish, then read it.

A change to one area is quick (2026-11-30, measured): a kit component
(`Chip`) 34 s; a lesson (`RhymeMatch`) 16 s; a game (`WhatsMissing`) about
5½ min, nearly all of it `voice:audit` and `missing-lines-check`.

`fit-check` is slow too (2026-11-30): 68 min on its own, since it opens
every round of every lesson at four sizes and three grades, so it's marked
`slow` and waits for `--all` like `layout-audit`. With 12 checks side by
side it once failed with "the library has no card for lesson …": the
skill hadn't opened within 150 ms. `library.mjs` now waits for the skill to
open. Since OPS-25 it's a row for each size and kind, the lessons a grade at a time
(`fit-lessons-1180x820-g0`), side by side. A check's whole name picks just that check (`shelf-check` doesn't
run `grade-shelf-check` too); part of a name still picks every match.

Other sizes cost more (DES-32c, 2026-11-30): `layout-audit` for one grade
at the three `big` sizes takes 18½–19½ min, since it plays Lesson 1 through
its 20 rounds at each size. Give it one grade per run, or run it in the
background. At the iPads or the phones it took 20–27 min a grade (DES-33);
two grades side by side, on 5198 and 5199, save time.

**Trying a layout idea without touching `src`** (DES-32c): serve the app on
5198 from a Vite config kept outside the repo that layers the idea on top,
and run the unchanged checks against it with port 5198. Its imports must be
absolute paths into the repo's `node_modules`, because bare imports don't
resolve from outside the repo. The same way proves a check fails while
another chat's Vite serves the tree (BUG-36): a plugin with `enforce: 'pre'`
and a `transform` that edits one file's source as it's served, and its own
`cacheDir`. A temporary edit in `src` would reach the other chat's Vite too.
Start it with `--configLoader native` (OPS-17): by default Vite bundles the
config first, and plugin-react's own `vite/internal` import then fails to
resolve from outside the repo ("Missing ./internal specifier").

**Two long checks fail mid-play for no reason** (OPS-17, 2026-12-09):
`stars-check` and `moon-check` timed out about 8 minutes into a run, waiting
for a lesson's choices, and passed alone. `vite.config.ts` had been edited
during the run: every Vite serving the tree restarts on a config change,
`npm run check`'s own on 5198 included, and reloads its pages under the
checks. Don't edit `vite.config.ts` (or a plugin it imports) while a check
runs; rerun what failed if you did.

**The preview won't start: "Vite requires Node.js version 20.19+"** (OPS-17,
2026-12-10), with `crypto.getRandomValues is not a function`. After the
desktop app was quit and reopened, its path put `/usr/local/bin` (an old
Node 16) ahead of `/opt/homebrew/bin` (Node 24), so `preview_start` and
every `node`/`npx` ran Node 16. Check with `which -a node`. Put Homebrew
first in each command (`PATH=/opt/homebrew/bin:$PATH npm run check …`), and
for a headless check's own Vite, run it in the background the same way
(`PATH=/opt/homebrew/bin:$PATH npx vite --port 5199 --strictPort`) and stop
it after. Don't change `.claude/launch.json` for it: it's in git, and the
path is only this Mac's. The app's scratchpad is emptied by the restart
too, so keep nothing there you can't make again.

**A rule changes, and the checks that count go stale** (BUG-35,
2026-11-30). Run 10 made every play 20, and three checks failed on main for
a week without anyone noticing: `deck-check` still wanted 2 stories a play,
and `bubble-letters-check` wanted no letter twice in a play of 20 from 14
letters. When a ticket changes how many rounds a play deals, or how much
content there is, run `npm run check -- --all` before the push, and update
each check that fails to the new rule, naming the ticket. The fair rule for
a small pool: nothing comes back before the whole pool has been dealt
(deck-check's `early`). `read-tense-check` flags a person before "read", so
a new sentence with "read" in it may need rewording ("Mom reads to us"), or
an exception if it's really the present ("I read a book every night").

The same again a week later (BUG-36, 2026-12-01): `bubble-check` caps React
commits during play, and the round countdown (CUR-29) added 200 of its own
in 20 s at 1st and 2nd grade. To tell which part a commit redrew, read an
element's `__reactProps…` key after each commit (a devtools-hook stub's
`onCommitFiberRoot`): React gives a redrawn element a new props object.
Leave a known part out by name, never by raising the limit.

**A check that fails only at night** (GAME-10b, found 2026-12-08): the
app turns dark by the clock, so a token read off the page (`--action` on
`document.documentElement`) is the dark one after dark, while the kit page
shows its components in a light panel of their own. `kit-check`'s picked
Choice passed by day and failed at night. Read a token where the element
sits (`getComputedStyle(el)`), and resolve a colour with a probe placed
beside it, not on `document.body`.

## A check reads what Luna said as a round opened, and finds nothing

*2026-12-13 · GAME-13f*

- **Symptom:** a step checking Luna's first line of a round ("Which
  sentence uses commas correctly?") failed, though she plainly says it.
- **Cause:** the check's `start()` clears the log of what she said
  (`forget()`) about 900ms after the round opens, so later steps only see
  their own lines. The opening line was gone before the step read it.
- **Fix:** keep a copy before clearing: `start()` sets
  `window.__saidAtStart = window.__said.slice()`, and the step reads that
  (`comma-train-check.mjs`).
- **Check:** the step fails on the code before the line changed, and passes
  after.

## A check reads a pop-up that has already started to fade

*2026-12-13 · GAME-13f*

- **Symptom:** "pops up +2 tickets!" failed with the right words and
  `state: "leaving"`.
- **Cause:** a `PopUp` stays 2.5 seconds (`POP_UP_STAY_MS`), and the
  check's `solve()` waits for Check to be taken before it returns, so by the
  time the step looked, the pop-up was fading.
- **Fix:** test that it pops up, in its `in` state, right after a plain
  click (wait 400ms, then read); after a helper that waits, test the words
  and that it isn't `gone` yet. Test its going in a step of its own
  (`waitForFunction` on `data-state="gone"`).
- **Check:** `comma-train-check.mjs`'s pop-up steps; `kit-check.mjs` times
  the stay and the going on the Kit page.

## A fit check fails after a tile grows, though nothing moved

*2026-12-14 · GAME-15*

- **Symptom:** `library-fit-check` failed 2nd grade at 1180×820 ("the Play
  Shelf 284px down, a third of the screen is 273px") once each game's tile
  carried a description, though the shelf began where it always had.
- **Cause:** the step measured the shelf to a third of its first tile. A
  third of a short tile ended in its picture; a third of a tall one reached
  into its paragraph.
- **Fix:** measure what the bar means, not a fraction of a box that can
  grow: the first tile's picture band (`firstElementChild`).
- **Check:** all 54 steps pass, and the shelf's own top is unchanged in the
  before and after shots.

## A check for "no target in the words" flags plain English

*2026-12-14 · GAME-15*

- **Symptom:** `game-tag-check`'s "names no target" rule failed Bubble
  Sounds' "A round needs 3 or 4 right pops", and missed "sh, ch, th".
- **Cause:** it flagged any lone letter, so the article "A" counted; and a
  letter pair isn't a lone letter.
- **Fix:** `namesLetters()` lets "I" through, and "a" or "A" before a
  lowercase word, and flags a two-letter word with no vowel. A plant for
  each kind (a capital target written as "the big A.", a focus naming "sh")
  keeps the self-test honest.
- **Check:** the self-test catches every plant, and the 11 games pass.
- **Again (2026-12-14, GAME-16):** What's Missing?'s "before a 5-second
  timer" failed it: "a" before a number counted as a letter. "a" or "A"
  before a lowercase word or a number is a word now, and a plant of it must
  pass the self-test.

## Browser checks crawl or fail overnight, each time in a new place

*2026-12-22 · DES-43*

- **Symptom:** `answer-check` found no answers in one game ("0 of 0"), a
  different game each run, and `moon-check` said the moon stayed away after a
  3-star Letter Cookies. A 5-minute check took 2 to 3 hours.
- **Cause:** the Mac's lid was closed. It sleeps, waking for a minute or two
  about every 15, and the page's clock counts the sleep: `answer-check`'s
  2 minutes a game ran out, and a play that "took" over 3 times its estimate
  loses a star (PRG-10), so there were no 3 stars to visit for.
- **Fix:** none in the app. Open the lid and run the check again.
  `caffeinate` doesn't help: a closed lid sleeps all the same.
  `ioreg -r -k AppleClamshellState | grep -m1 ClamshellState` says "Yes" when
  it's closed; `pmset -g log | grep -E " (Sleep|DarkWake)  " | tail` lists
  the sleeps.
- **Check:** the same check passes on an awake Mac. If it fails there too,
  in the same place, it's a real bug.
