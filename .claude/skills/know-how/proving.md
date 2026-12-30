# Know-how: proving a fix in a real browser

Part of the `know-how` skill (index: `SKILL.md`).
Related: [writing-checks.md](writing-checks.md), [checking.md](checking.md), [flaky-checks.md](flaky-checks.md), [voice.md](voice.md).

## Proving a fix in a real browser, silently

*2026-10-09*

Copy `speech-check.cjs` from this folder and edit its scenario. It already:

- starts nothing itself. Run your own server on **port 5199**
  (`node_modules/.bin/vite --port 5199 --strictPort`, in the background) and
  leave Alex's 5173 alone. Stop it afterwards with `pkill -f "vite --port 5199"`.
  A second chat working at the same time uses **5198** instead.
- launches the installed Chrome via `puppeteer-core` with `--mute-audio` and
  **stubs `speechSynthesis`**. Without that, the macOS voice talks over Alex
  and any fallback goes unnoticed. With it, fallbacks land in
  `window.__browserSpoke`.
- logs every utterance by importing the app's own module in the page:
  `await import('/src/utils/pronunciation.ts')`. Under Vite that is the same
  instance the app uses. It then wraps `pronunciation.say`, whose second
  argument is the text.
  - **Pitfall, a second copy** (*2026-10-11, DES-15*): once Vite has
    hot-reloaded a module, the page loads it as `…/pronunciation.ts?t=…`, and
    the bare path imports a fresh second copy that nothing on screen listens
    to. A wrap or a call on it then does nothing, and the check fails for no
    reason. Import the URL the page actually loaded:
    `performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('/src/utils/pronunciation.ts'))`
    (as `kit-check.mjs` does), or restart Vite.
  - **Pitfall, a check spoiled by your own edits** (*2026-10-19, BUG-28*):
    while a check runs against Vite, an edit to any `src` file the app
    imports hot-reloads it mid-play, and any `.html` saved anywhere in the
    repo (a review page under `.claude/`, say) reloads the whole page
    (`vite.log`: "page reload …html"). During a long loop of runs, edit only
    files the app doesn't import yet, and keep sample pages in the scratchpad
    until it's done.
- times every clip by wrapping `AudioBufferSourceNode.prototype.start/stop`,
  each labelled with the line it was fetched for (it wraps `fetchClip` and
  keeps each decoded clip's line; OPS-9).

Selectors that work: only `data-shot` names and `data-state` (OPS-9; CSS
modules rename every class). `[data-shot="open-reading"]` for the home icon;
`[data-shot="grade-card"]` (0 K, 1 1st, 2 2nd); lessons are
`[data-shot="lesson-tile"]` and games `[data-shot="game-tile"]`, either
found by its text (a game's name is its `[data-shot="tile-title"]`; a
lesson's tile has its number too); `[data-shot="play"]`;
`[data-shot="shell-play"]` / `[data-shot="shell-reward"]`; and
`[data-shot="round-pips"][aria-label]`, which changes each round. Since DES-8
the header (`AppHeader`) carries `shell-back` (Library), `round-pips` and
`app-home` (Home, which leaves the app); in the library the header's stars
are `open-trophies` (PRG-5a), the Squishy Shelf card's arrow `open-shelf`
(the shelf is `shelf`, its count `shelf-count`), and a done screen's new
squishy `done-squishy` with `see-shelf` beside Play again. A game's answers are the stage's Choices,
`[data-shot="stage"] button[data-kind]`, right once
`[data-state~="right"]`. Game pieces: Letter Cookies' `cookie` (its letter
in `aria-label`, eaten as `right`); Treasure Path's `treasure-passage`,
`treasure-claim` or `treasure-sentence`, `treasure-gap` (`filled` once
solved) and `read-to-me`; Bubble Sounds' bubbles by
`[aria-label^="bubble "]`.

Prove the check can fail: switch the fix off for a moment (for example, set
its constant to something huge), rerun, and watch it go ❌, then put the fix
back. A check that passes either way proves nothing. OPS-6 did this.
To swap several files back to the commit for one run, keep copies, `git show
HEAD:<file> > <file>`, run, copy back and `cmp` each. **Pitfall, zsh:** the
shell here is zsh, which doesn't split `$FILES` into words: a loop over it
runs once on the whole string, every `cp` fails, and the check quietly runs
on the new code (PRG-1, 2026-10-19). Use an array,
`files=(a b c); for f in "${files[@]}"`, and confirm the swap before
trusting a pass. It caught "before" shots too (CUR-28, 2026-11-21: four
"before" shots were of the new code): after the swap, `grep -c` the new
code in each file and expect 0.
With the feature off, a step that taps a piece of it (`.find(…).click()`)
throws and the whole check dies there: exit 1, but no ❌ line saying what's
missing, and none of the steps after it run. Write such taps `?.click()`, so
the step after reads ❌ and the check goes on (GAME-12f, 2026-12-12: both
`word-quest-check` and `shelf-colours-check` crashed this way before printing
their failures).
A planted style must win the cascade, or the check "passes" a plant that
changed nothing. OPS-21 (2026-12-14) put `min-height: 160vh` at the top of
the done screen's `.screen`, under which its own `min-height: 0` still
won: the audit passed, a 4-minute run wasted. Append the plant as its own
rule at the end of the file. And plant the fault, not a broken page: a
40px scroller round the lesson choices clipped each one, so taps missed,
and the audit's play-through waited out every timeout (over 25 minutes).

- **Pitfall, Vite stopped seeing edits** (*2026-11-12, VOX-6*): after a long
  session the 5199 server went on serving a file's old transform, so the old
  code "passed" the new check. Confirm the swap from the server itself before
  trusting any run: `curl -s localhost:5199/src/utils/pronunciation.ts | grep
  -c <something only the fix has>`. If it doesn't change, kill and restart
  Vite on 5199.
- **Pitfall, the fix is already in HEAD:** Alex sometimes commits the whole
  tree, work in progress included, so `git show HEAD:<file>` is the fix
  itself. Swap in the commit before it (`git log --oneline -3`).

To check the app still works offline (fonts and all, as on a classroom iPad
with no Wi-Fi), run `offline-check.mjs` from this folder (DES-4): it blocks
every request that leaves the machine and reports the font faces that loaded
and anything the app tried to fetch outside. "blocked requests: none" is the
pass.

To test something the app can't trigger on demand, such as an old voice
index, intercept the request in puppeteer (`page.setRequestInterception`)
and serve your own response. `stale-index-check.cjs` is the example.

Pitfalls that cost time:

- **A check passes on old code for the wrong reason** (*2026-10-12,
  PRG-7*): "no 'Next lesson' when the next is locked" passed against the
  commit before, because it looked for a `data-shot` that commit didn't have,
  so it never saw the button at all. When proving a check can fail, read
  each ✅ the old code still gets and ask why. Find things by what a child
  sees (a button's words) when the hook may not exist in the code compared.
- **Two checks on one Vite, or a Vite left running for hours** (*2026-10-13,
  DES-22d*): the grade 2 layout audit crashed with "Attempted to use detached
  Frame" while other browser checks used the same server on 5199, and a
  rerun then timed out on its very first page load ("Navigation timeout of
  30000 ms"), on a Vite that had been up and hot-reloading all session. Run
  one browser check at a time, and if a first load times out, restart Vite
  (`pkill -f "vite --port 5199"`, then start it again). Grade 2's audit takes
  over 10 minutes since it plays Lesson 1 to its done screen, so run it in
  the background.
- **A check run with `node -e` can't import a file next to it** (*2026-10-17,
  OPS-10*): `offline-check.mjs` runs as `node --input-type=module -e "$(cat …)"`,
  so `import … from '../../../scripts/chrome-path.cjs'` resolved from the
  current folder and failed with `ERR_MODULE_NOT_FOUND` for
  `/Users/scripts/chrome-path.cjs`. Under `-e` find repo files from the repo
  root instead: `createRequire(join(process.cwd(), 'package.json'))('./scripts/chrome-path.cjs')`.
  Packages (`puppeteer-core`, `vite`) still import by name.
- **Two Kit page rows with the same heading** (*2026-10-18, DES-22b*): a new
  kit-check line found "the Try it row" by a heading starting "Try it", and
  read Choice's ("Try it: the answer is M") instead of ListenCue's ("Try it:
  tap the arch"), so it saw no burst. Match a heading in full. And a Try it
  row an earlier line left toggled (found, not waiting) has no "Found it"
  button: put it back to its start inside the check before using it.
- **Review shots mid-play** (*2026-10-18, DES-22b*): ui:shots stops the clock
  at a round's start, so it never shows a game being played. `game-shot.mjs`
  next to this file opens a game, plays a little and shoots: Bubble Sounds'
  bubbles up in the water, two Muddled Cards turned over, a wrong and a
  caught Letter Jar letter, a wrong cookie. Add a game's own moments to it
  the same way (`untilState` taps pieces until one takes a `data-state`).
- **`pkill -f "vite --port 5199"` killed my own command** (*2026-10-12*):
  `-f` matches whole command lines, so a status check whose own text held
  that string (`pgrep -fl "vite --port 5199|…"`) was killed with it (exit
  144). Keep the pattern out of other commands running at the same time.
  The same trap waits forever (*2026-10-18, DES-23*): `until ! pgrep -f
  "layout-audit.mjs 5199"; do sleep 20; done` finds its own shell, whose
  command line holds the pattern, so it never ends, and a pile of such
  loops sat in the background for hours. Run the long check itself in the
  background and let its own end notify you, or wait on a file it writes.
- **A puppeteer run prints its result but never exits** (*2026-10-10,
  GAME-1b*): copies of `speech-check.cjs` sometimes keep running after the ✅
  line. Their output is complete by then. Stop just that process by its script
  path (`pkill -f "scratchpad/<name>.cjs"`), and never with a bare
  `pkill -f vite`: that would also stop Alex's server on 5173. Cause not
  tracked down yet; `ui:shots` now ends with `process.exit` (DES-18a), and a
  copied check can do the same.
- **A check copied to the scratchpad can't find puppeteer-core** (*2026-10-11,
  DES-20*): Node looks for packages next to the script, and the scratchpad has
  none. Run it from the repo instead: `node --input-type=module -e "$(cat <scratch>/check.mjs)" <args>`.
  Under `-e` the arguments shift by one (the first is `process.argv[1]`, not
  `[2]`), so a script reading `argv[2]` starts Vite in the wrong folder and
  every selector times out. Use `process.cwd()` for the repo root.
- **A screen's opening line is "said" twice** (*2026-10-12, DES-9c*): under
  Vite, React's StrictMode runs a mount effect twice, so a line spoken from
  `useEffect` shows up twice in `pronunciation.say`'s log. The second call
  stops the first before its clip loads, so only one clip plays. Count clips
  (`AudioBufferSourceNode.start`), not `say` calls; the production build
  says it once.
- **Every clip carries the first line's label** (*2026-10-12, DES-12; fixed
  2026-10-18, OPS-9*): in `speech-check.cjs`'s old harness, the clips after
  the first few all logged "Hi! Which grade are you in?". Cause: it swapped
  `playBuffer` for a one-off wrapper per line, and when two lines overlapped
  the second captured the first's wrapper, which then stayed in place for
  good. The harness now wraps `fetchClip` once and keeps each decoded clip's
  line (a `WeakMap` from buffer to `req.text`), and `start` reads it there.
  A copy of an older harness still has the bug: count instead (the line in
  `say`'s log, plus one more `start`).
- **A puppeteer press does nothing** (*2026-10-11, DES-5*): `page.mouse.down()`
  at a `boundingBox()` below the fold lands outside the viewport, so `:active`
  never applies and the check reads the resting style. Scroll the element into
  view first (`el.scrollIntoView({ block: 'center' })`), then take its box.
- **Class names stop working from DES-18b:** CSS modules rename them, so the
  selectors above break as each area moves. The stable hooks are `data-shot`
  names (DES-18a): `home`, `open-reading`, `grade-select`, `grade-card`, `hub`,
  `hub-rug`, `hub-tin`, `lesson-tile`, `game-tile`, `tile-title`,
  `shell-intro`, `shell-play`, `shell-reward`, `play`, `shell-back`,
  `round-pips`, `win-garden` (a won round, DES-11), `petals`, `lesson-choice`, `open-settings`, `settings`,
  `open-trophies`, `trophies`, `modal-close`, `app-home` (DES-8), `stage`
  (GameShell's stage, DES-10), and on the library `change-grade` (the
  header's grade) and `luna-mute` (the button beside her) (DES-21). Since
  SET-1, `open-settings` and `change-grade` open only on a 1.5s hold, and the
  Kit page's hold to try is `kit-hold`. The checks in this folder use only
  these (OPS-9).
- **"Does it still fit?"** for a screen whose content grows by grade (Treasure
  Path's 2nd-grade passages): `ui:shots` only plays Kindergarten. Play the game
  at 2nd grade at 1024×768 (the smallest landscape iPad) and compare the
  stones' and choices' `getBoundingClientRect()` with the stage's.
  `treasure-fit.mjs` in this folder does that for Treasure Path (give it an
  out folder and it saves each stone, light or dark: review shots at 1st and
  2nd grade, GAME-1c), and
  `treasure-check.cjs` plays it at one grade and reports anything said or
  shown that gives an answer away.

- `[data-shot="round-pips"]` disappears when a lesson ends, so treat a
  missing one as finished.
- A round advances only after the win delay. Detect a right answer from state
  (for example `[data-shot="cookie"][data-state~="right"]`), not by waiting a
  fixed time.
- "Let's start Kindergarten!" plays before the first clip of anything opened
  from the hub.
- Word chips have no spaces between them in `textContent`. Join their texts
  with `' '`.
- Scan what a child can see with `document.querySelector('[data-shot="shell-play"]').innerText`.
