# Know-how: a check that fails now and then

Part of the `know-how` skill (index: `SKILL.md`).
Related: [checking.md](checking.md), [writing-checks.md](writing-checks.md), [games.md](games.md).

## A rare space never comes up in a check's race, so its step passes with the feature off

*2026-12-11 · GAME-10e*

- **Symptom:** the box step in `boat-race-check` passed with the prize
  switched off: that race's boats had stopped on no box.
- **Cause:** the river is laid at random, so what a race meets is luck.
- **Fix:** count what the race met (`boxesHere`), so a step with nothing to
  check says so, and lay the river on purpose: `Math.random` held at a value
  for 800 ms as Go is tapped (`race(…, { held })`). Held at 0.6, every
  special space past the first of each kind is a box (6 of a Medium
  river's 9); at 0.9, a whirlpool (a Short river's 5 to 8 in a row).
  `boat-race-shot.mjs` lays them the same way (`only=box`, `only=whirl`).
- **Check:** with the feature off, the step fails on every box (and every
  whirlpool), not just when luck brings one.

## A check reads a turn after it's over

*2026-12-11 · GAME-10e, GAME-10f*

- **Symptom:** `boat-race-check` crashed reading `mine.at` on Luna's turn,
  and a script playing to a question tapped Check on a card already answered.
- **Cause:** a 1-space turn is short. With another browser check running
  beside it, the chips were gone before they were read. The answered card
  stays on screen while the boat moves, and looks like a new question.
- **Fix:** fall back to where her boat was last seen
  (`path.at(-1)`). A script acts only on a card it hasn't seen yet (its
  kind and first answer), and never while `race-moving` shows.
- **Check:** the races pass with the Kindergarten layout audit running
  beside them.

## A check fails now and then, after new content of a new shape

*2026-12-11 · GAME-13a*

- **Symptom:** `comma-train-check`'s "a wrong Check … marks the wrong
  comma" failed once in three runs, with nothing marked wrong.
- **Cause:** the step put its "wrong" comma after the first word. The new
  sentences include lists that start the sentence ("Cows, pigs, and goats
  live on the farm."), where that comma is right. A round deals at random,
  so it failed only when one of those came up.
- **Fix:** work the wrong spot out from the sentence on screen: the first
  space not in `rightCommas(list)`. A check that picks a spot, an answer or a
  word by its place breaks the day the content varies in shape; ask the
  game's own rules instead.
- **Check:** the step logs `stray` beside what was marked, so a later
  failure shows which space it used.

## A check fails in a long run and passes alone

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

## Two long checks fail mid-play for no reason

**Two long checks fail mid-play for no reason** (OPS-17, 2026-12-09):
`stars-check` and `moon-check` timed out about 8 minutes into a run, waiting
for a lesson's choices, and passed alone. `vite.config.ts` had been edited
during the run: every Vite serving the tree restarts on a config change,
`npm run check`'s own on 5198 included, and reloads its pages under the
checks. Don't edit `vite.config.ts` (or a plugin it imports) while a check
runs; rerun what failed if you did.

## A rule changes, and the checks that count go stale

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

## A check fails only at night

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

## table-check says the last rows of the table are missing

*2027-01-01 · GAME-27*

- **Symptom:** `npm run check` fails `table-check` with "… has no row in
  CHECKS", naming the last checks in the table, whose rows are there. Run by
  itself it passes.
- **Cause:** a script that calls `process.exit()` right after a long
  `console.log` can lose the end of it when another program reads it through
  a pipe and the machine is busy.
- **Fix:** wait for the write before leaving:
  `await new Promise(done => process.stdout.write(text, done))`.
