# Know-how: getting between screens

Related: [games.md](games.md), [writing-checks.md](writing-checks.md).

- [How Back works, and adding a screen](#how-back-works-and-adding-a-screen)
- [An address that may not open draws nothing](#an-address-that-may-not-open-draws-nothing)
- [Two history changes become one](#two-history-changes-become-one)
- [After a reload, an old line plays over the first tap](#after-a-reload-an-old-line-plays-over-the-first-tap)
- [A check reloads and never finds the home screen](#a-check-reloads-and-never-finds-the-home-screen)
- [The shots differ in every round, though nothing changed](#the-shots-differ-in-every-round-though-nothing-changed)

All from DES-45, 2026-12-29. The check: `back-check.mjs 5199` (`only=<part>`).

## How Back works, and adding a screen

- The browser's Back does what the screen's own back button does, because the
  button goes back through the same history (`leaveTo`). Go to a screen with
  `openScreen`, or `replaceScreen` when it takes this one's place ("Another
  game"). Never `history.back()` or a link of its own: a second quick tap
  would leave the site.
- **A new screen:** its address in `src/navigation/router.ts`, whether it may
  open in `mayOpen` and what it's called in `useScreen` (`screens.ts`), and a
  step in `back-check.mjs`.
- **A new window** needs nothing if it's the kit's `Modal`: it lists itself
  (`src/utils/backLayers.ts`) and Back closes it. One opened from another
  window passes `onBack`.
- **Steps within a screen** list themselves the same way (`useBackLayer`): a
  game with how to play has its round and its steps there, so Back goes from
  the round to how to play, then the start page, then the library. A round is
  left by opening a fresh shell (`GameShell`'s `returnTo`), so no timer of
  the old one can fire. The Library button skips them all.
- **Not in the check:** an iPad's swipe and Chrome's own Back button, which
  skips entries a page adds with nobody touching it. Ours are all added on a
  tap, except a bookmark's, which count from the first tap.

## An address that may not open draws nothing

- **Symptom:** `/lesson/<locked>` changes to `/library` and stays blank.
- **Cause:** `await router.load()` before `<RouterProvider>` is on the page. A
  redirect waits for the mounted router to land it, so it never resolves.
- **Fix:** draw at once, and settle the first address before the router is
  made (`startRouter`).

## Two history changes become one

- **Symptom:** a bookmark's Back skips the library, or leaves the site.
- **Cause:** TanStack's history gathers changes made in the same moment into
  one entry.
- **Fix:** `history.flush()` after each (`push` and `replace` in `history.ts`).

## After a reload, an old line plays over the first tap

- **Cause:** a browser plays nothing before the first tap, so Luna's opening
  line sits at its start. Its backup timer calls it finished, nothing holds on
  to it any more, and the tap that wakes the sound plays it.
- **Fix:** the clip is stopped as its time runs out (`pronunciation.ts`,
  `playBuffer`). `back-check only=quiet` fails without it.

## A check reloads and never finds the home screen

- **Cause:** since DES-45 a reload stays on the screen it's on.
- **Fix:** start over with `page.goto` of the site's root, not `page.reload`,
  the first time too: one inside a function runs again from wherever the last
  pass ended (all of `fit-check` failed that way, from its second grade on).

## The shots differ in every round, though nothing changed

- **Cause:** `ui:shots` seeds `Math.random`, and the router's history takes a
  number for each entry, so a change to who goes where deals other rounds. The
  start pages still match.
- **Fix:** for the comparison only, a copy of `shots.mjs` whose `Math.random`
  gives callers in `createRandomKey` the real one: 0 of 108 screens differed.
