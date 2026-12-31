# Know-how: does a round work?

Part of the `know-how` skill (index: `SKILL.md`).
Related: [games.md](games.md), [library-checks.md](library-checks.md), [app-checks.md](app-checks.md).

## Does the perch work? (Luna's line, the clue, the flash, the win)

*2026-10-12 · DES-22a*

- **Symptom:** you need to know the start screen's Luna perches with a tailed
  bubble and says the mission; that a game with its own Luna (Feed Luna) gets
  a perch without her and with no tail whose line says itself again; that "Hear my
  clue" shows from the second miss, plays the hint and goes on a win; and
  that the stage's edge turns try-again or right. A miss's flash lasts 500ms,
  too quick to catch by eye.
- **Fix:** with Vite on 5199, `node .claude/skills/know-how/perch-check.mjs 5199`.
  It plays Feed Luna at Kindergarten, logs what `pronunciation.say` was asked
  and counts clips, and records every `data-flash` the stage takes with a
  MutationObserver. 13 of 13; 6 of 11 fail on the commit before DES-22a.
- **Pitfall, a colour read mid-change:** the stage's edge changes over
  `--dur-quick`, so its colour read the moment `data-flash` appears is still
  the old one. Read it 300ms later (the check's observer does).
- **Pitfall, a borrowed label:** `kit-check.mjs` finds ListenCues by
  `aria-label="Hear it again"`. SpeechBubble's new tappable line first used
  the same default label, so three ListenCue checks failed on a component
  nobody had touched. Give a new tappable thing its own label (the bubble's
  is "Hear Ms. Luna again"), and when an untouched check fails, look for a
  new element its selector now also matches.
- **A won round (DES-11, 2026-10-17):** the same check also wins a round and
  looks for the garden (six flowers, `data-shot="win-garden"`, behind the
  pieces on z-index -1), 30 petals (`data-shot="petals"`) that never take a
  tap, no sparkle, the garden gone and petals still falling once the next
  round starts, and petals over the done screen. ui:shots never wins a round,
  so for review shots of the win use `win-shot.mjs` next to this file: it
  plays Feed Luna to a win and shoots 350, 900, 1500 and 2300ms after it
  (`DONE=1` adds the done screen); the flowers have all grown by about 1.2s.
- **Pitfall, a finished petal still "shows":** a petal's fall ends at 0.6
  opacity just below the bottom edge (`forwards`), so "opacity > 0" counted
  all 30 as still falling 2s after the win. Count only petals whose top is
  still above the layer's bottom. For the same reason ui:shots, which finishes
  every one-shot animation before a shot, never shows the done screen's
  petals.

## Does the power-up key match the game, and does the game wait? (GAME-17)

*2026-12-15 · GAME-17*

- **Symptom:** a 3rd & 4th game's rules changed (a star's spaces, a new prize,
  the stars a trip earns), or its key's lines did, and you want to know the
  table still tells the truth, is heard, and holds the game while it's open.
- **Where it lives:** each game's things are data beside it (`BoatRace/raceKey.ts`,
  `WordQuest/questKey.tsx`, `CommaTrain/trainKey.tsx`), shown by the kit's
  `KeyTable` in the shell's `Modal`. The shell's `whenFree` holds whatever
  falls due while it's open; a game's own timed steps go through
  `api.whenFree` (Boat Race's `later` and `afterLine`, each game's first ask).
  A new timer in one of these games must too, or it runs behind the table.
- **Check:** `node .claude/skills/know-how/powerup-key-check.mjs 5199` (about a
  minute): each game's rows against its rules, read from its own code (`ZOOM`,
  `BOX_ZOOM`, `STREAK_*`, `STOPS`, `tripStars`, `ticketsFor`,
  `TICKETS_PER_CAR`), so a rule changed without its line fails; the start
  page's and the perch's tables the same; each row heard as shown; Luna
  silent while it's open and asking once it shuts; a Boat Race boat set moving
  held still, then moving on. `layout-audit` opens each key from the start page
  as a window that may scroll. Shots: `powerup-key-shot.mjs <port> <outDir>
  <light|dark> <WxH> [name=] [phone]`.
- **Pitfall, every line heard twice:** `speakSequence` says its parts through
  `say`, so a check that wraps both hears a sequence's line twice. Count each
  line once (the check keeps a set).
- **Pitfall, a start page grown past its stage:** a game's own start page is
  centred in its stage, so a page that grows is cut at both ends, not just
  the foot, and `layout-audit` only sees it if a tap target is pushed into
  Luna's perch. Shoot the start at 1024×768, 744×1133 and a 390×660 phone
  before adding a row to one; Comma Train's "See all power-ups!" found no
  room under Start and went beside the comma switch instead (DES-39 makes the
  audit see a clipped page).

## Do the how-to steps go where they say, and show nothing real? (GAME-18a)

*2026-12-15 · GAME-18a*

- **Symptom:** a game's how-to steps changed (a new step, a new animation, a
  line), or the kit's `HowTo` did, and you want to know the bar, Back, Next
  and Skip still go where they say, each line is heard, each animation plays
  and holds still under Reduce Motion, and no step shows a real round.
- **Where it lives:** the kit's `HowTo` (the bar, the line, the stage, the
  buttons); the shell's `'howto'` phase between the start page's Start and
  `startPlay`, for a game with `howTo` steps; each game's steps beside it
  (`BoatRace/RaceHowTo.tsx`), each a `{ text }` line and a stage of the game's
  own pieces, made inert, looping with `useLoop` (`games/shared/howTo.ts`).
- **Check:** `node .claude/skills/know-how/howto-check.mjs 5199` (and
  `--reduced-motion`; about a minute each). Every string in the game's content
  is walked (every level's list, named in its `content`), and no step may show
  one. `layout-audit` audits each step as a screen: its buttons must be on
  screen, and nothing in its stage may be cut off. `kit-check` holds the bar's
  fills and taps. Shots of each step's first and last frame:
  `howto-shot.mjs <port> <outDir> <light|dark> <WxH> [name=] [phone] [games=race]`.
  Scripts that start a 3rd & 4th game press `howto-skip` when `howto` shows
  (`boat-race-check.mjs`'s `startRace`).
- **Pitfall, a check that only read level 1:** "nothing real shown" first read
  `MAIN_IDEA_PASSAGES` alone and passed a level 2 main idea planted in a step.
  Walk every list the game deals from, and fail when too little was read, so
  a renamed export can't pass silently.
- **Pitfall, the river's fixed rows:** Boat Race's river rows are 112px at
  every size, so in a step, under its line and over Back and Next, it didn't
  fit the 1024 iPad, and a chip under it was cut off by the stage, unseen by
  the audit (nothing scrolls; the stage clips). The steps' stage is a size
  container, and the river's rows take `--row` from it (`min(the race's,
  (100cqh - room) / 3)`); the audit now names a step's cut-off pieces. An
  oversized stage doesn't push Next off: its grid row is `minmax(0, 1fr)`, so
  it overflows its own row instead. Plant a too-tall line to prove `must`.
- **The power-ups' steps (GAME-18b):** each is made by the race's own
  `moveBoat` and `rightAnswer` (`RaceHowTo.tsx`'s `moveFrames`; a box's prize
  picked with a roll in the middle of its odds), so a rule changed in
  `race.ts` changes its step. `howto-check` watches each step's whole loop
  from what the river draws (`data-at`, `data-kind`, `data-prize`, the chip's
  holds) against `race.ts`'s numbers, and each line against the power-up
  key's (`raceKey.ts`). With Reduce Motion it checks the still frame shows the
  result.
- **Word Quest's steps (GAME-18c):** `WordQuest/QuestHowTo.tsx`, from the
  trip's own classes (`WordQuest.module.scss`) and its `WorldMap`. The check
  reads the explorer's stop from the stage's `data-at` and the map's label,
  and the stars' bands from `tripStars`. `word-quest-check` and
  `word-quest-shot` press `howto-skip` after Start, as Boat Race's scripts do.
- **Comma Train's steps (GAME-18d):** `CommaTrain/TrainHowTo.tsx`, from the
  round's own classes (`CommaTrain.module.scss`), `TicketSlots`, `Engine` and
  `Car`. Its three ways, its broken train, its right commas, its tickets and
  its new car come from `commaRules.ts`, `rounds.ts`'s `ticketsFor` and
  `save.ts`'s `withTickets`, with a fixed roll so each play shows the same.
  The stage says what it shows (`data-commas`, `data-solved`, `data-tickets`,
  `data-cars`), and `howto-check` reads one loop of it: a tap's step changes
  one comma, ending on `rightCommas`. `comma-train-check` and
  `comma-train-shot` press `howto-skip` after Start, and the check forgets the
  step's line so only the round's first line counts as "said at the start".
- **The "not a round's" check compares letters only:** Word Quest's sentence
  is split into tiles and Comma Train's content is written with `[brackets]`,
  so a plain substring missed both. A planted real list ("We pack [warm
  socks]…") is caught only since it compares lowercased letters.
- **Pitfall, a word check that breaks another game's start page:** GAME-17's
  "See all power-ups!" sat between Word Quest's Start and My Explorers and
  pushed My Explorers off Start's line; only `word-quest-check` (GAME-12e's
  line) saw it, a ticket later. After a change to a start page, run that
  game's own check, not just the new ticket's.
- **Pitfall, shot runs in parallel hang:** five `howto-shot.mjs` runs at once
  each wrote all their shots, then hung in `browser.close()` for over ten
  minutes, and two at once did it again (2026-12-21). `howto-shot.mjs` and
  `powerup-key-shot.mjs` now give the close five seconds, then end Chrome
  themselves; copy those lines into any other shot script that hangs
  (`bakery-shot.mjs` did, four at once, 2026-12-24).
- **Dark shots since DES-42:** the app starts in day mode, so setting the
  browser's `prefers-color-scheme` no longer makes it dark. Call
  `setTheme(page, 'dark')` from `set-theme.mjs` before the page opens.
- **Never stop `voice:render` part-way (2026-12-21):** it records its finished
  clips only at the end, so a stopped run does them all again. Have every
  line final first (`read-tense-check` too), or run it again after.
- **The page before the steps (GAME-20):** Start opens `howto-opening`, not
  `howto`. A script that wants the steps clicks `howto-begin` first;
  `howto-skip` works from either. `howto-shot.mjs … opening` shoots only it.
- **Pitfall, nine sections on a small screen:** each bar section is a tap
  target wide, and nine of them beside "Skip to game" came to 43px each on the
  iPad mini and the phones (`layout-audit`: "small: howto-section"). The bar
  wraps Skip under itself, still at the right, when there's no room.

## Does the round's countdown work? (CUR-16)

*2026-11-13 · CUR-16, CUR-18, CUR-24, CUR-29*

- **What it is:** at 1st and 2nd grade the shell's `RoundTimer` puts a kit
  `CountdownPie` at the end of the game's header, for every round of a game
  with a `timer` kind; the seconds are in `engine/timer.ts` (30 a round since
  CUR-24, a 1st-grade passage 45). Lessons have none since CUR-24 (the
  teacher: "timer only on games, not lessons"): `lessonGame` gives no `timer`. It
  starts with the round, while Luna still asks its question (CUR-18: Alex
  wanted it "right away"), and waits only while an answer is said or the tab
  is hidden. What's Missing holds it until `api.asking()`, as the desk hides,
  and Story Corner until its word hunt starts. Every game has one since
  CUR-29; Muddled Cards and Story Corner set `timerPerStep`, so each
  `api.tick` brings a fresh pie and a miss takes it away only until the next
  step. Running out is a miss with Luna's `timeUp` line.
- **Check:** `node .claude/skills/know-how/timer-check.mjs 5199`: the 30
  seconds at both grades (the table: 45 for a 1st-grade passage), the pie counting down while Luna asks
  (read from its `--share`, held to her talking time in real seconds), the count,
  a hidden tab, running out (the line, then a wrong answer gets the clue, so
  it was the first miss), a miss taking the pie away, none at Kindergarten,
  Bubble Sounds, Muddled Cards and Story Corner timed with a fresh pie per
  pair and per hunt and question (CUR-29; it finds a pair by the cards' React
  keys and the hunt word from the round's props), What's Missing waiting, and
  no pie in any lesson at 1st or 2nd grade (each one opened). It fails 8
  lines on the code before CUR-24, and 6 before CUR-29. A wrong tap is said
  before the miss counts, so wait for the pie to go rather than a fixed
  moment. `kit-check.mjs` has the pie itself (light and dark), and
  `timer-shot.mjs` shoots it in play for a review sheet (`games=A,B` for
  chosen games at 1st grade; it reads Story Corner's story through first) (`ui:shots` plays at
  Kindergarten, so it never shows the pie). `round-shot.mjs` shoots the first
  round of any game or lesson at any grade, light or dark (`--dark`), for a
  review sheet.
- **Pitfall, moving the clock:** a jump of `window.__skip` can bring Luna's
  own nudge too (while the pie still held for her, before CUR-18, a check of
  "it counts down" read 15 after a 6 s jump). Time the counting in real
  seconds, and run it out with `playOn` (`play-on.mjs`): since BUG-42 one long
  jump reads as an iPad that slept, and isn't charged (`only=asleep`).
- **Pitfall, the kit page in dark:** a colour probe appended to `body` reads
  the light roles; append it beside the specimen.
- **Pitfall, a stale handle:** a lesson's choices render again after each
  answer, so click by index inside `page.$$eval` rather than holding handles.
- **Pitfall, a number in a small piece on a phone:** the phone's 1.3× label
  (DES-32a) put Treasure Path's "44" on the pie's ring, seen only in the phone
  review shot. The pie's ring is thinner there (`--pie-ring`), and
  `kit-check.mjs` measures the number inside the face on a `data-device="phone"`
  specimen (it fails with the old ring: 28px of number in a 28px face). Any
  new small piece holding text wants the same phone specimen.

## Does "show me" point at the answer? (FB-2)

*2026-10-18 · FB-2*

- **Symptom:** you need to know every game and lesson reveals the answer on
  the third miss in a round, with a reveal line, and that the round can then
  be finished.
- **Fix:** with Vite on 5199, `node .claude/skills/know-how/reveal-check.mjs 5199`
  (`--only <title words>` for one; `SHOTS=<dir>` saves a picture of each
  revealed state, `THEME=dark` for dark). It misses on purpose, choosing wrong
  pieces from the round in the game's props, counts misses by the shell's
  try-again sound, and looks for `[data-state~="revealed"]`.
- **Pitfall, Muddled Cards:** a mismatch is only a miss when that pair was
  tried before, so it takes four tries for three misses; and flips need about
  0.9 s apart, or one lands while the last match is still settling.
- **Pitfall, a bubble leaves first** (*2026-12-30, OPS-23*): one can pop or
  float off between being found and being tapped ("detached", "not clickable"),
  so `tapRevealed` looks again. 20 of 20 runs passed beside a `layout-audit`.
- **Pitfall, headless Chrome is dark now:** since DES-16 the app follows the
  browser's light/dark setting, and headless Chrome follows the Mac's. A check
  that takes review pictures should set
  `page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])`.

## Luna's beak moves when no clip is playing (or stops mid-sentence)

*2026-10-11 · DES-15*

- **Symptom:** her beak flaps before a line is heard, keeps going after it,
  or stops while she's still talking.
- **Cause:** screens used to switch `talking` on before the clip had loaded,
  and off on their own 3.6–3.8s timers; Feed Luna moved it while she chewed.
- **Fix:** don't drive it from a screen. The clip player reports when one of
  her clips starts and when the last one ends (`pronunciation.onSpeaking`,
  fired in `playBuffer` and `stop()`), and the kit's `Luna` follows it through
  `useSpeaking()`. A screen passes `talking={false}` only to keep her quiet
  while someone else speaks (the moon, DES-17).
- **Check:** `node .claude/skills/know-how/luna-talk-check.mjs 5199` (Vite on
  5199) logs every clip start and end and samples her every 20ms while she
  speaks on the library, a start screen and a round. It fails if she talks
  with no clip playing, allowing one frame either side.
- **Pitfall, proving it can fail:** the last commit passed it too, because
  the old timers mostly erred the other way: they stopped her early (179 of
  523 clip samples), which this check doesn't flag. Prove it by switching
  the fix off instead: delete the `setSpeaking(false)` in `playBuffer`'s
  `finish`, and her beak runs on for seconds after the clips.
- **Pitfall, "do these two look different?":** element screenshots of two
  specimens never match byte for byte, even with the same pose, because each
  sits at a different sub-pixel. `kit-check.mjs` compares her moods by their
  SVG markup, where every pose lives, and fails when happy is made the same
  as idle.
