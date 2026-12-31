# Know-how: writing a check

Part of the `know-how` skill (index: `SKILL.md`).
Related: [proving.md](proving.md), [checking.md](checking.md), [flaky-checks.md](flaky-checks.md).

## Testing time: a clock you can move and a tab you can hide (PRG-6)

*2026-10-19 · PRG-6, BUG-12*

- **Symptom:** you need to know a minute counts, or doesn't, without waiting
  a minute; or that a hidden tab pauses a timer.
- **Fix:** in `evaluateOnNewDocument`, wrap `Date.now` to add
  `window.__skip` (the app times plays with `Date.now`), and define
  `Document.prototype.hidden` / `visibilityState` as getters on
  `window.__hidden`; to hide, set it and dispatch `visibilitychange` on
  `document`. For dates (the streak, Today), `page.emulateTimezone()` plus a
  `Date` subclass whose no-argument constructor reads `window.__now`
  (`streak-check.mjs`).
- **Check:** `time-check.mjs` (2 minutes on screen, 1 hidden: it must count
  2; since PRG-11 also a lesson left after a minute and finished after
  another: Today +1 on leaving, "took 2 min" and Today +2 in all),
  `streak-check.mjs`.
- **A countdown needs small steps** (*2026-12-30, BUG-42*): the round's pie
  doesn't charge a gap of 3 seconds or more, since that's an iPad that slept.
  So one big jump no longer runs it out: use `playOn(page, ms)` from
  `play-on.mjs`, which moves the clock a second at a time.
- **Pitfall:** `localDay(new Date())` is unaffected by `__skip`, which only
  moves `Date.now`; a check that crosses midnight needs the subclass.

## A check needs a screen's own CSS module class

*2026-12-08 · GAME-10a*

- **Symptom:** a fit check wants to try the widest version of a row (Boat
  Race's "Move my boat" with both extras) that a race rarely reaches, and the
  stand-in it adds has none of the row's styles: CSS modules hash the class
  names.
- **Fix:** Vite serves a module's classes to the page:
  `(await import('/src/apps/…/BoatRace.module.scss')).default.extra` is the
  hashed class. Build the stand-in with it, measure, and hide rather than
  remove React's own nodes while it's there (`boat-race-check.mjs`, the fit
  part).
- **Check:** the stand-in looks like the real one in a screenshot taken
  while it's in.

## A check sets the save, and the app doesn't see it

*2026-12-08 · GAME-12a*

- **Symptom:** `word-quest-shot` opened worlds 1 to 3 with
  `await import('/src/utils/storage.ts')` and `storageService.openLevel(…)`,
  but the start screen still showed them locked. The same line had worked on a
  fresh Vite.
- **Cause:** once a file has changed under a running Vite, the app imports
  it as `storage.ts?t=…`, so a plain `import('/src/utils/storage.ts')` loads
  a second copy with its own memory. A data module doesn't mind; the storage
  service does.
- **Fix:** write the save itself (`localStorage`, key
  `ms_luna_learning_progress_v1`), then reload the page and walk back in.
- **Check:** the shot's `worlds.png` shows worlds 1 to 3 open, Honey Hills
  picked.

## A check changed the save, and the app put it back (OPS-17)

*2026-12-09 · OPS-17*

- **Symptom:** a check sets the grade (or anything in the save) with
  `localStorage.setItem`, it works for a step or two, then the screen is back
  at the old grade: the library shows 3rd & 4th's shelf where Kindergarten's
  lessons should be, and a tray count comes back 0.
- **Cause:** the app keeps its own copy of the save in memory
  (`storageService`) and writes all of it on every change. The next save the
  page makes (a play, a setting, a lesson recorded from the check) puts the
  old grade back. A save seeded with only some keys has the same trap the
  other way: the app's first write adds its empty `stickers`,
  `lessonPractice` and the rest, so a before/after compare of the save
  differs though nothing was played.
- **Fix:** change the save through the app's own storage, imported through
  Vite in the page: `page.evaluate(async g => (await
  import('/src/utils/storage.ts')).storageService.setGrade(g), 'grade34')`
  (the same module the app uses, so its copy changes too). Seed a save on
  top of `DEFAULT_PROGRESS` from the same import. And `Infinity` (or `NaN`)
  comes back from `page.evaluate` as `null`: compare it in the page.
- **Check:** `unlock-all-check.mjs` does all three.
- **Seen with a typed field too (OPS-17):** to type a second try into a
  password field, a triple-click (`page.click(sel, { clickCount: 3 })`)
  doesn't select its text, so Backspace takes one letter and the next try is
  typed after the old one: the right password reads as wrong. Select it
  outright: `page.$eval(sel, el => { el.focus(); el.select(); })`, then
  Backspace.
- **And one write behind (OPS-17, 2026-12-10):** on load the app adds the
  badges the save has already earned to its copy (`withEarned`, PRG-3), and
  writes them only with its next save. Read from localStorage, a seeded save
  seems to gain `unlockedAchievements` at the first setting flipped. Read
  what the app has instead: `storageService.getProgress()` through the same
  import (`unlock-all-check`'s `progressOf`).

## A check's quick taps lose a pick (the start screen forgets one)

*2026-12-08 · GAME-10a*

- **Symptom:** a browser check taps Boat Race's start screen (players, level,
  questions) in one `page.evaluate`, and one pick is lost: 3 players come out
  as 1, or a question kind turns back on.
- **Cause:** clicks fired one after another in the same script land before
  React re-renders, and each handler still holds the state from before the
  last tap, so it writes over it. A child's taps are never that close.
- **Fix:** a beat between taps, 60 to 80ms (`choose()` in
  `boat-race-check.mjs` and `boat-race-shot.mjs`). After a reload, wait for
  `grade-card` or `game-tile`, since the app remembers the grade.
- **Check:** the races part reads the picks back off the start screen
  ("kept picks") before it starts.
- **Seen again** (*GAME-12d*): `word-quest-check` tapped world 3 and pressed
  Start the trip at once, so the trip ran in world 2. Its two kinds can't take
  a second miss on "What part of speech?", so the check crashed on a missing
  button, then failed on a squishy it didn't expect. Await the tap, wait a
  beat, and check the world is picked before Start (section 7).

## A squishy a check saves comes back as a different one

*2026-12-10 · DES-37*

- **Symptom:** `shelf-colours-check` won `bear:blush` through the app's
  storage; the save had it, but after a reload it was gone and `bunny:cream`
  was there instead.
- **Cause:** each kind has only three colours, its own usual and rare and
  honey (`SQUISHY_KINDS` in `engine/squishies.ts`; the bear's rare is
  butter). The Kit page's colour sampler draws the bear in every colour,
  which makes any pair look real. On load, `upgradeStickers` reads an id
  that isn't a real squishy as an old sticker, and gives the next free
  squishy for it.
- **Fix:** take a check's squishies from `coloursOf(kind)` or
  `SQUISHY_KINDS`, never from the Kit page. The save now sets a kind's
  shown colour only for a real id (`parseSquishy` in `shownWith`).
- **Check:** `shelf-colours-check` wins `bear:butter`.

## A drawing that slides in covers the button a check taps

*2026-12-11 · GAME-13a*

- **Symptom:** the shot script stopped on level 3: its tap on "Next
  sentence" did nothing, every time.
- **Cause:** the word train rolls in from the right edge, and while it
  rolled it passed over the button, so the tap hit the train.
- **Fix:** the train rolls inside a `.track` that clips it (its rail drawn
  under it), so nothing outside the track is ever covered; the script waits
  for the roll-in (1.5 s) before it taps.
- **Check:** `comma-train-shot` reaches all its states at 1180 and 1024.

## A reduced-motion check says animations still run, but nothing moves

*2026-10-11 · DES-6*

- **Symptom:** `npm run ui:shots -- --reduced-motion` lists animations as still
  moving, each shown as `0ms × 1`, and it keeps listing them even with the
  reduced-motion reset taken out.
- **Cause:** two things at once. The run freezes CSS animations
  (`Animation.setPlaybackRate` 0), so even a 0ms animation never reaches
  "finished". And GameShell's own older `prefers-reduced-motion` block sets
  `0.01ms`, which prints as 0 once rounded and wins over the global reset's
  `0ms` (both `!important`, and GameShell's is more specific).
- **Fix:** judge what can move, not the play state. `stillMoving()` in
  `scripts/ui/shots.mjs` counts an animation only if it loops or lasts a frame
  (16ms) or more, and prints its exact duration.
- **Check:** the run passes with `base/_reduced-motion.scss` loaded, and fails
  at all four sizes with its `@use` taken out of `global.scss` for a moment.

## A hook test says nothing, but the hook is fine

*2026-10-09*

- **Symptom:** piping a sample payload into a hook script gives no output,
  though the script looks right.
- **Cause:** zsh's `echo` turns `\n` inside the JSON into real line breaks, so
  `JSON.parse` fails and the hook exits quietly, as it is meant to on bad
  input.
- **Fix:** pipe with `printf '%s' '<json>' | node .claude/hooks/<hook>.mjs`.
- **Check:** to prove a hook fires inside Claude Code, prefix its command in
  `.claude/settings.json` with `echo "$(date) hook fired" >> <scratch>/hook-check.txt;`,
  trigger it, read the file, and then remove the prefix.

## Fullscreen in headless Chrome, and an older Safari

Headless Chrome runs the Fullscreen API, with `page.click` as the tap it
needs (DES-34, `fullscreen-check.mjs`). To stand in for an older iPad's
Safari, take away the unprefixed API and its event before the page loads,
leaving the `webkit` forms. A `ui:shots` run with `--port` holds that port,
so stop your own Vite on it first.

## A check tests the wrong server (5199 written into it)

A check with 5199 written into it ignores `--port`: run from a second chat
on 5198, it quietly tests the first chat's Vite instead. `kit-check`,
`kit-sections` and `treasure-check` had it until DES-33 (2026-11-30). Before
trusting a `--port` run, `grep -n 5199` the checks it ran.

## Trying an idea, or breaking a feature on purpose, without touching `src`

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
