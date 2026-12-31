# Know-how: do the settings, theme and rewards work?

Part of the `know-how` skill (index: `SKILL.md`).
Related: [library-checks.md](library-checks.md), [round-checks.md](round-checks.md).

## Does the grown-up gate hold? (SET-1)

*2026-10-18 · SET-1*

- **Symptom:** you need to know a child tapping around can't open Settings
  or change the grade: the home gear, the library gear and the grade button
  open only after a 1.5s press and hold, a quick tap shows "Grown-ups: press
  and hold", and the ring fills, under reduced motion too.
- **Fix:** with Vite on 5199, `node .claude/skills/know-how/gate-check.mjs 5199`
  (add `--reduced-motion` for the second pass). It taps, holds 1s and holds
  2.3s on each, reading `--hold-progress` halfway. `kit-check.mjs` checks the
  kit's hold mode on the Kit page.
- **A check that has to get past the gate:** hold, don't click. With a real
  clock, mouse down, wait 2.3s, mouse up (`greeting-check.mjs`'s and
  `lesson-order-check.mjs`'s `hold()`). On `ui:shots`' page clock, mouse down,
  then `until()` the thing it opens, which moves the clock on (its `hold()`).
- **Pitfall, off the screen:** a mouse press at a button's box only lands
  when the button is in view. The Kit page's "try it" gate sits below the
  fold, so scroll it into view first, or the press reaches nothing and the
  check reads "opened" as never.
- **Pitfall, two browsers at once:** `greeting-check.mjs` failed its "from
  home" step once while `kit-check.mjs` ran beside it, and passed alone. Run
  the timing-sensitive checks one at a time.

## Does the app follow light and dark? (DES-16)

*2026-10-18 · DES-16*

- **Symptom:** you need to know the app opens dark on an iPad set to dark
  (with no light flash first), turns light again when the iPad does without a
  reload, that Settings and the home screen's sun/moon button override the
  iPad and survive a reload, and that home shows the moon and stars at night.
- **Fix:** with Vite on 5199, `node .claude/skills/know-how/theme-check.mjs 5199`.
  It sets the browser's own setting with
  `page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }])`,
  which is what `ui:shots --theme dark` does too, and reads `data-theme` on
  `<html>` at `readyState` "interactive", before any module runs, to prove the
  inline script in `index.html` set it.
- **Pitfall, hidden by a parent:** the moon's own `display` stays `block`
  while its night layer is `display: none`, so "is it showing?" read from
  `getComputedStyle(el).display` says yes by day. Use `el.checkVisibility()`.
- **Pitfall, two places set the mode:** `index.html`'s inline script (before
  the first paint) and `src/utils/theme.ts` (after) both turn the saved choice
  into a mode. Change one, change the other.

## Does every setting do something? (DES-30)

*2026-11-11 · DES-30*

- **Check:** `node .claude/skills/know-how/settings-audit.mjs 5199` flips each
  setting through the corner's own buttons (opened by the hold on the apple)
  and looks for its effect: pops (`OscillatorNode` starts) with Sound effects,
  clips (`AudioBufferSourceNode` starts) with Ms. Luna's voice, which speed of
  clip `voiceClips.get` fetches and how long it plays for Voice speed,
  `data-reduced-motion` and a 700 ms move at 0 for Less motion, the page's
  background for Day or night, the library's skills for Grade, and what
  Reset clears (stars, squishies, `ms_luna_seen_v1`) and keeps (the
  settings). A new setting gets a line here.
- **Voice speed, as measured:** a line plays 1.31 s at Beginner, 0.88 s
  Normal, 0.77 s Quick; a word 0.66 / 0.46 / 0.44 s (Quick never pushes a
  word or sound past natural pace, `speedFor`); a letter sound is one tuned
  clip for every speed (`render.mjs` routes all three buckets to one job), so
  Beginner can't slow it.
- **Which voice went** (DES-30): with one rendered voice it was a status line.
  A saved voice that isn't rendered still falls back to Luna's in
  `pronunciation.setVoice`, so old saves are fine.

## Does the Teacher's corner fit? (DES-29)

*2026-11-11 · DES-29*

- **Check:** `node .claude/skills/know-how/teacher-corner-shot.mjs <outDir> 5199`
  opens it from the home screen's apple at the four iPad sizes, light and dark,
  with 3 words picked, saves a shot of each and fails if a landscape size
  scrolls or its two panels aren't side by side (portrait: stacked; the iPad
  mini scrolls about 20px, allowed). Its `data-shot` names are still
  `settings` and `open-settings`, so every older check opens it as before.
- **What fit it into 1024×768:** the panels stretch to one height (resetting
  progress at the foot of My class), Less motion and Day or night share a
  group, and Day or night's note is one line. A new row in On this device
  needs that room found again: rerun this first.

## Settings saves over and over when offline (BUG-10)

*2026-10-19 · BUG-10*

- **Symptom:** with the voice index unreachable, Settings saved thousands of
  times a second while open; the page still felt fine.
- **Cause:** an index that didn't load read as "no voices", so the saved
  voice looked gone; the picker's effect corrected it with `onChange`, which
  is a new function on each render and re-renders Settings through the save.
- **Fix:** "no voices" means "don't know", and the correction runs once per
  open (a ref).
- **Check:** `settings-offline-check.mjs` blocks `/voice/*/manifest.json` by
  request interception and counts `setItem` on the progress key. **Pitfall:**
  count from before Settings opens; a one-off save right at the open is
  missed otherwise.

## Does the milestone moon visit when she should? (DES-17, BUG-25)

*2026-10-18 · DES-17; rule changed 2026-10-19 · BUG-25*

- **Symptom:** you need to know the moon comes when the rule says (Alex's,
  BUG-25: all of a grade's lessons and the first lesson ever, once each; a
  lesson with 3 stars, every time; a game's first 3 stars, once per game),
  never otherwise; that only she talks while she's there; and that she
  leaves by herself.
- **Fix:** with Vite on 5199, `node .claude/skills/know-how/moon-check.mjs 5199`
  (and `--reduced-motion`). It plays for real, answering each round right the
  first time or after one miss (the answer read from React: a lesson's
  `question.options`, `isCorrect` or Rhyme Matcher's `isRhyme`; Letter
  Cookies' `round.answer`), sets `completedLessons` in the save to reach the
  last lesson quickly, and watches `[data-shot="moon-visit"]`: the done
  screen's Luna (`data-shot="done-luna"`) must never be `talking`, and the
  moon's mouth must be. The rule is `engine/milestones.ts`; once-only visits
  are claimed in `unlockedAchievements` (`moon-first-lesson`,
  `moon-all-<grade>`, `moon-3-stars-<gameId>`), so clear those to see her
  again.
- **Pitfall, frames alone miss her:** sampling only on
  `requestAnimationFrame` missed a visit now and then under reduced motion
  (her line was said, the check never saw her). It samples on a 40 ms timer
  and a MutationObserver too.
- **Pitfall, a fresh save:** opening Reading on a fresh save lands on Grade
  Select, not the library. Click a grade card before waiting for `hub`.
- **Pitfall, `ui:shots`:** its run finishes Lesson 1 on a fresh save, so its
  done screen (`26-reward`) may show the moon mid-visit, or not: on the shots'
  frozen page clock no clip plays, and when her clip hasn't started she leaves
  after 3 s (`MOON_WAIT_MS`), sometimes before the shot. After LVL-1 she was
  gone by then. Judge the moon with `moon-check.mjs`, not the shots.

## Does every done screen fit, and does the moon cover nothing? (BUG-40, BUG-41)

*2026-12-30 · BUG-40, BUG-41*

- **Symptom:** a rare squishy pushed the buttons off the bottom, and the moon
  sat on a button or a title. Both only came up by luck: 1 squishy in 8 is
  rare, and the moon comes once a game.
- **Fix:** `node .claude/skills/know-how/done-check.mjs 5199` (about a minute;
  `only=<game id>` or `only=lesson`, `sizes=phone`, `SHOTS=<dir>`,
  `THEME=dark`). It ends a one-round play of each game with a usual, a rare
  and a super-rare squishy, keeps the moon there, and measures at 4 iPads and
  3 phones: every button ends clear of the panel's foot, and the moon touches
  no words and no button. After a game she visits beside Luna; a lesson's done
  screen has room at the top right.
- **A new game with its own ending:** give it a row in `RESULTS` in the check
  and add its end file to the check's `on` in `scripts/check.mjs`.
- **Pitfall, pages sharing a save:** the moon's once-a-game visit went to
  whichever page finished first, and the others waited for her in vain. Each
  page has its own browser context.

## Does a squishy speak on its first squeeze only? (BUG-30)

*2026-11-11 · BUG-30*

- **The rule:** `engine/firstSqueeze.ts` (`useFirstSqueeze`) remembers, while a
  screen is open, which lines a squeeze has said, keyed by the line: the
  library's Squishy Shelf card, Luna's Squishy Shelf (squishies, a "?"'s clue,
  the Pearl Moon) and the done screen (the new squishy and its plank share one
  memory, so the same kind speaks once between them). Luna herself still says
  her line on every tap. A new place to squeeze a squishy goes through it too.
- **Check:** `node .claude/skills/know-how/squeeze-check.mjs 5199` squeezes the
  same squishy 3 times, 1.8 s apart, on the card, the shelf and a done screen
  (Letter Cookies played through, as `game-done-shot.mjs`): one clip, then
  none, and every squeeze squishes (`data-state` has `squish`, or `wobble` for
  one still to find); another squishy speaks on its first; leaving and coming
  back, it speaks again. It wraps `pronunciation.say` from the copy the page
  loaded (a hot-reloaded module has `?t=`), found in the performance entries.
  It failed 5 of 9 before the fix.
