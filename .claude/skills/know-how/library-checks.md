# Know-how: do the library and lessons work?

Part of the `know-how` skill (index: `SKILL.md`).
Related: [round-checks.md](round-checks.md), [app-checks.md](app-checks.md), [content.md](content.md).

## Do lessons open in order?

*2026-10-12 · PRG-7*

- **Symptom:** you need to know only the right lessons open (a fresh save, a
  finished lesson, an old save done out of order), that a locked tap says the
  right line, and that "Next lesson" never leads into a locked one.
- **Fix:** with Vite on 5199, `node .claude/skills/know-how/lesson-order-check.mjs 5199`.
  It reads each card's `data-state` (done, locked, or neither for the one up
  next), plays lessons through by trying each `lesson-choice` in turn (as
  `ui:shots` does), seeds old saves in `localStorage`, and checks that
  `FINISH_FIRST` has a line for every lesson a grade can have up next. It
  takes about two minutes, and fails 9 of 11 on the commit before PRG-7.
- **Check:** 19 of 19 since CUR-7, 3 of them for the skills (which opens first,
  and every lesson there once all are done). A grade given
  more lessons (CUR-4) fails its first line until the new "Let's finish
  Lesson N first!" is added and rendered.
- **A check can't find a lesson card** (*2026-11-08, CUR-7*): the library
  shows one skill's lessons at a time, the skill holding the lesson up next
  (or the first, once all are done), so `$$('[data-shot="lesson-tile"]')[i]`
  is no longer Lesson i + 1, and a title loop silently clicks nothing once
  another skill is open. Use `library.mjs` next to the checks:
  `lessonCard(page, i)` (from 0) or `lessonCard(page, 'Sight Words 2')` opens
  the lesson's skill if need be and returns its card; `allLessonCards(page,
  read)` reads every lesson's card in path order across the skills;
  `lessonCount(page)` sums the skill cards' totals. Every check here uses it.
- **Shots of a lesson past the first** (*2026-10-19, CUR-5*): `ui:shots`
  plays only Lesson 1. `node .claude/skills/know-how/lesson-shot.mjs <lesson
  number> <outPrefix> [light|dark] [grade 0|1|2]` marks the grade's lessons
  done, opens that one and shoots its first round at 1180 and 744 wide.
  A game's done screen (PRG-9): `game-done-shot.mjs <outPrefix> [light|dark]
  [kind:colour …]` plays Letter Cookies from a save holding those squishies,
  shoots its done screen at all four sizes and fails if a button or the shelf
  runs off screen. Every game's and a lesson's, with a rare squishy and the
  moon visiting: `done-check.mjs` ([app-checks.md](app-checks.md)).

- **With every lesson open** (*2026-12-09, OPS-17*): the Teacher's corner's
  "Unlock all" makes each lesson that would be locked `open` (a plain card,
  no badge or glow), every Word Quest world pickable and every car on
  Comma Train's class train, without touching the save. `lessonStates(lessons, done,
  unlockAll)` is what a screen shows; what really opened (the done screen's
  "Lesson 3 is open", the library's pop) leaves the flag out, and
  `storageService.levelsReached` (not `levelsOpen`) is what a game's plays
  opened. `unlock-all-check.mjs` (25 checks, about a minute) turns it on and
  off from the corner and fails 7 with the lesson rule ignoring it, 3 with
  the levels ignoring it.

## Is a lesson learned when it should be? (CUR-6)

*2026-11-06 · CUR-6*

- **Symptom:** a check that plays a lesson once expects the next lesson to open,
  and now it stays locked; or you need to know that practice really holds.
- **Cause:** a lesson was learned after 3 good plays, or 6 plays of any kind
  (`LEARN_RULE`, `engine/practice.ts`). Since 2026-12-15 (Alex: "unlock after
  doing it one time rather than 3 times") one play of any kind opens the next
  lesson, so this symptom only comes back if the rule goes up again.
  `completedLessons` means learned.
- **Fix:** to test what happens *after* a lesson, seed the save so the next play
  finishes it, whatever it's like: `lessonPractice: { [id]: { good: 2, plays: 5 } }`,
  then reload. `onLastPlay` in `moon-check.mjs` and `lesson-order-check.mjs` does it.
- **Check:** `node .claude/skills/know-how/practice-check.mjs 5199` plays it for real:
  2 good plays leave the next lesson locked, a weak play doesn't count, the 3rd
  good one opens it, 6 of any kind do too, an old save's lessons stay done, and a
  replay differs, with a missed round back first. It needs a lesson with at least 2
  plays' worth of rounds.

## Does the library stay short? (CUR-7)

*2026-11-08 · CUR-7*

- **Symptom:** a grade gets more lessons or skills, or a skill gets more
  lessons, and you want to know a child still reaches the lesson up next and
  the Play Shelf without a long scroll.
- **Check:** `node .claude/skills/know-how/library-fit-check.mjs 5199`: at each
  grade, the four sizes, and the start, middle and one-from-the-end of the
  path, the library must open at its top with the whole up-next lesson card
  on screen, and the top of the Play Shelf at most a third of a screen below.
  The tightest is 2nd grade at the start, where Vowel teams holds 7 lessons
  (271px of 378 at 744). The ticket's own bar, "within one screen of
  scrolling", was met by the old library too (it scrolled itself to the
  lesson up next, past Luna), so this one is stricter: it fails the old one,
  every lesson shown, at 29 of 36. At the start of each grade and
  size it also taps every skill: its tray must open in the row right under
  it, the notch under its middle, the only one open (12 lines). With the
  portrait layout's notch broken those fail at 820 and 744 in every grade.
  Once per grade, in light and dark, the tray must be at least 1.3:1 on the
  page and one fill with its notch and the open card (6 lines). The accent's
  soft fill it had first was 1.06:1 in light and hard to see (Alex): those
  lines fail with it, and in dark too with the card and tray on different
  fills.
- **Pitfalls:** the library scrolls in its window, not the page: measure
  against the nearest scrolling box (`overflow-y: auto`), as the check does.
  The notch is the tray's `::before`: `getComputedStyle(tray, '::before').left`
  gives its used position in px, and turning it 45° doesn't move its middle.
  To read a fill in the other mode, set `data-theme` on `<html>` for the
  measurement and put it back: `getComputedStyle` restyles at once.
  A soft fill can pass every contrast check and still vanish: the contrast
  check covers text on fills, not a fill on the page, so a panel meant to
  stand out needs its own ratio check.
- **Shots:** `library-shot.mjs` next to this file shoots the library at a
  grade with N lessons learned, a skill tapped (`tap2`), the whole height
  (`full`), or another role tried on the tray (`fill=edge`) without touching
  `src`. That's how soil was picked over edge.
  The library's emoji check (`shelf-check`) lets the skill cards' pictures
  through, until DES-27 draws them.

## Do this week's words come first? (CUR-9)

*2026-11-11 · CUR-9*

- **What it is:** the teacher's up to 10 words (Settings, "This week's words";
  `components/os/WeekWords`) are a setting that storage hands to
  `engine/weekWords.ts`. A game asks `dealWeekFirst` (deck.ts) instead of `deal`,
  saying which items use a picked word: a bank word itself (What's Missing?,
  Muddled Cards' word boards), or a sentence, story or passage with one in it
  (`mentionsWeekWord`). Letter Cookies has its own: a "first letter of" plate per
  word, where its tier asks for them. A new game that deals words should do the same.
- **Check:** `node .claude/skills/know-how/week-words-check.mjs 5199`: the picker
  (opens on the grade played, picks, takes off, disables the rest at 10, saved),
  then every game's first play at Kindergarten and 2nd Grade, and after "Clear".
  To try the picker's look: `week-words-shot.mjs` (words=, tab=, scroll=).
- **Pitfall: what did a play deal?** The decks' memory can't say: a deal moves a
  key it deals again to the back of the list, so a before/after diff loses it
  (cat and dog, dealt at Kindergarten, dealt again at 2nd Grade, read as missing).
  Read the shell's own rounds instead: from the stage's React fiber, walk up to
  the fiber whose props have `game.makeRounds`, and walk its hooks
  (`memoizedState`, `.next`) to the array of `roundsPerPlay` objects.

## Is every lesson and game on the teacher's cheat sheet? (CUR-8, DES-38)

*2026-11-08 · CUR-8*

- **Symptom:** a lesson, skill or game was added and you want to know the cheat
  sheet (Settings → "What they learn", `components/os/CheatSheet`) shows it.
- **Cause:** nothing to fix by hand: the sheet reads `bucketsFor` and
  `lessonCovers` (`engine/buckets.ts`) and `GAMES`. A new question type needs a
  case in `lessonCovers`, or its lessons show an empty "covers" line.
- **Check:** `node .claude/skills/know-how/cheatsheet-check.mjs 5199` (about
  20 s): every grade's lessons listed once each, numbered as on the path, under
  their skill, and each one's panel (covers, skill, line, bar); every game and
  its panel (what it practices, each grade's sentence); the search, through
  every grade, listing exactly what holds its words and marking them; the
  portrait iPad's list-then-panel; "Back". `layout-audit` visits it too,
  measuring the list and the panel, which scroll on their own (DES-38).
- **Five checks read it:** cheatsheet-check, layout-audit, gate-check,
  game-tag-check and grade-shelf-check. DES-38 rewrote the first two and
  `npm run check` caught the other three still reading the old tables. When
  its markup changes, `grep -l "sheet-" .claude/skills/know-how/*.mjs` first.
- **Pitfall, a skill listed twice** (*DES-38*): a grade's curriculum can list
  the same skill more than once under one id, so group or count a skill's
  lessons by `skill.id`, never by the skill object: comparing objects numbered
  every lesson after a skill's first part wrong, and failed 60 good rows.
- **Pitfalls:** read text with `textContent`, not `innerText`: `innerText` gives
  the CSS-uppercased "LESSON 3". A `<th>`/`<td>` with `display: flex` stops being
  a table cell, so stack a cell's lines in a `<span>` inside it. Auditing a window
  over a dimmed screen, pass `within` to `audit()`, or the buttons behind the dim
  count as overlaps.
- **Shots of it** (*DES-33, DES-38*): `ui:shots` doesn't reach it, behind the
  gate. `node .claude/skills/know-how/cheatsheet-shot.mjs <outDir> [port]
  [sizes] [grade=] [search=]` opens it past the gate and shoots, in light and
  dark, the list and first panel, a lesson picked and a search (and on narrow
  screens each panel alone).
- **A game's skill tag** (*DES-33*): `tag` in each game's `GameDef` (required),
  shown on its tile and in the sheet. A game that practises a library skill
  uses the skill's exact name. `game-tag-check.mjs` holds every game to it.

## Does Luna say a skill's name when its card is tapped? (CUR-10)

*2026-11-11 · CUR-10*

- **What it is:** each skill has `said: { text }` beside its name in
  `readingCurriculum.ts` (the type makes it required); the library says it on a
  tap with `pronunciation.speakSequence`, which a mute silences. The inventory
  harvests it (any `text` in the curriculum), and `voice:audit` lists every
  skill's line, so an unrendered one fails it.
- **Check:** `node .claude/skills/know-how/skill-say-check.mjs 5199` taps every
  skill card at each grade: its line, a clip, no browser voice; then muted,
  nothing. Pops are oscillators, so counting `AudioBufferSourceNode` starts
  counts only her voice.
- **A lone letter in a line** ("Magic E!", "Vowels with R!"): espeak reads a
  capital letter alone as its name ("ee", "ar"), except A, which `lexicon.mjs`
  respells. Check with the phonemizer before rendering (see "A new line says
  'ay' for 'a'").

## When does Luna greet on the library, and does her mute work?

*2026-10-12 · DES-21*

- **Symptom:** you need to know she greets only when the library opens from
  home (not after Grade Select, not back from a game), that a tap repeats the
  line, that the header's grade leads to Grade Select, and that the button
  beside her mutes and unmutes her. That's too many paths to listen for.
- **Fix:** with Vite on 5199, `node .claude/skills/know-how/greeting-check.mjs 5199`
  walks them all, logging what `pronunciation.say` was asked and counting
  clip starts per step. It fails on the commit before DES-21, and its mute
  steps fail when the button is made to do nothing.
- **Pitfall, a line in parts:** "Shh… some letters are hiding" plays as two
  clips ("shhh", then the rest), so comparing what was said with the line's
  text misses it. Match by words (the check's `norm()`), or compare one
  step's said parts with another's.
- **Pitfall, a fresh line each visit:** the library picks her greeting as it
  mounts, so after a game a tap says that visit's line, not the one said
  from home. Tap her straight after the greeting to test "says it again".

## Is there one right answer when a lesson is done by ear? (CUR-32)

*2027-01-01 · CUR-32*

- **Symptom:** you changed a "Sounds in words" lesson (`hearRounds` in
  `src/data/lessonRounds.ts`) and need to know no wrong picture could be right.
- **Fix:** `hear-check.mjs` (no browser) asks espeak how each picture's word
  is said, so a spelling can't fool it, and refuses a wrong one that has the
  sound asked for, or one a young ear mixes up with it (b and p, s and sh), in
  that place. `hear-play-check.mjs 5199` plays a round of each lesson and
  reads what Luna says; `shots=<folder>` saves the pictures.
- **1st grade's "Change a letter"** (`changeRounds`, CUR-33) is held by the
  same `hear-check`: the two words differ by one sound, in the place asked
  about, and no wrong letter says it. `change-play-check.mjs 5199` plays them.
- **A play check times out while Luna's voice renders:** each new clip in
  `public/` makes Vite reload the page. Run it before the render, or after.
- **Good to know:** `distractor-check`'s first-letter rule holds only for
  blending, where the whole word is heard. Asked for one sound, the child
  hears no word, so its first letter gives nothing away.
