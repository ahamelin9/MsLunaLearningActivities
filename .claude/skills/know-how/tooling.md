# Know-how: the shell, lint, hooks and the Mac

Part of the `know-how` skill (index: `SKILL.md`).
Related: [checking.md](checking.md), [deploy.md](deploy.md), [backlog skill](../backlog/SKILL.md).

## A perl one-liner broke a file (a lost `@include`, a mangled pattern)

*2026-12-13 · GAME-13f*

- **Symptom:** after a `perl -i -pe` edit, Sass failed with "expected
  selector" and the app answered 500; another time a component came out
  with half its lines swapped.
- **Cause:** three perl traps.
  - In a replacement, perl reads `@include` as an array, an empty one, so
    `@include bp(narrow)` became ` bp(narrow)`.
  - With `|` as the delimiter, `\|` in the pattern means "or", not a pipe.
  - With `s{…}{…}`, a replacement of JavaScript needs balanced braces.
- **Fix:** use the Edit tool for SCSS with `@` in it and for anything with
  `|`; in perl, write `\@include`, and pick a delimiter the text doesn't
  hold. Grep for the count of `@include` after an edit to SCSS.
- **Check:** `grep -c '@include' <file>` before and after; the build.

## A shell command is refused as a removal, though it deletes nothing

*2026-12-13 · GAME-13f*

- **Symptom:** a heredoc writing a Node script, with `s.remove()` inside the
  script's text, was refused by Claude Code's safety check as an `rm` it
  couldn't read.
- **Fix:** write the script with the Write tool, then run it with `node` in
  a command of its own. In page code, hide a probe
  (`style.display = 'none'`) rather than calling `.remove()`.

## A background wait loop never ends, though what it waits for finished long ago

*2026-12-14 · GAME-14*

- **Symptom:** `until ! pgrep -f "boat-race-shot.mjs" >/dev/null; do sleep 15; done; …`
  ran for over half an hour after the shots were done, and the command
  after it never ran.
- **Cause:** `pgrep -f` matches whole command lines, and the waiting shell's
  own command line holds the pattern, so it always finds itself.
- **Fix:** bracket a letter, `pgrep -f "[b]oat-race-shot.mjs"`: the pattern
  still matches the script, but no longer the text of its own command. Better
  still, chain the next command after the one it waits for (`a; b`), or let
  the harness say when a background run ends.
- **Check:** `pgrep -fl "[u]ntil ! pgrep"` lists any loop left over; stop
  only your own, with `TaskStop`.

## A browser check takes half an hour

*2026-12-14 · OPS-21*

- **Symptom:** `layout-audit.mjs 5199 0` took 26½ minutes at the four iPads,
  and 20½ at the three phones, while 3rd & 4th took a minute.
- **Cause:** two things. Playing Lesson 1 to its done screen, it tapped the
  choices in turn and waited for the round to move; a wrong answer never
  moves it, so each wrong tap waited out an 8-second timeout, about 80 times.
  And the sizes ran one after another.
- **Fix:** wait for the thing that answers, not a timeout: a tapped `Choice`
  shows `data-state` wrong or right at once (tap again if it doesn't, as a
  tap while Luna talks is ignored). And run the sizes at once, each in its
  own Chrome. Four pages in one Chrome stalled: three were "in the
  background", slowed until a call timed out after 180 s. One page per
  Chrome, plus `--disable-background-timer-throttling`,
  `--disable-backgrounding-occluded-windows` and
  `--disable-renderer-backgrounding`, keeps each at full speed. Print each
  size's report in order once all are done.
- **Check:** Kindergarten in 3 min 37 s, with the same report as the slow run
  and "42 screens checked" at each size; a done screen planted too tall and
  lesson choices planted to scroll still fail it.

## A check typed into a box, and its words were added to what was there

*2026-12-14 · DES-38*

- **Symptom:** a Puppeteer check clicked a text box three times to select
  its words, typed "THREE", and the box read "lists commaTHREE".
- **Cause:** a triple-click with `click({ clickCount: 3 })` didn't select an
  `<input>`'s text in headless Chrome.
- **Fix:** click the box, then select its text from the page:
  `await input.click(); await input.evaluate(i => i.select());`, then type.
  To empty it, press Backspace after the select.
- **Check:** have the check print the box's value with its result, as
  kit-check's Highlight line does.

## Two files differ only in capitals, and the build breaks

*2026-12-11 · GAME-13a*

- **Symptom:** `tsc -b` failed on Comma Train with a file "differs from
  already included file name only in casing", though both files existed.
- **Cause:** the Mac's disk ignores capitals, so `train.ts` (the rules) and
  `Train.tsx` (the drawing) are one name to it.
- **Fix:** give one another name (the rules became `rounds.ts`). Never name
  a module and a component in one folder by the same word.
- **Check:** `npx tsc -b` is clean.

## A script's `.replace` changed the code it was pasting

*2026-11-06 · CUR-6*

- **Symptom:** after patching a check by script, it fails with `(intermediate value)
  is not iterable`: `page.$$('button')` has become `page.$('button')`.
- **Cause:** in `String.replace`'s replacement text, `$$` means one `$` (and `$'` and
  `` $` `` paste other parts of the string).
- **Fix:** pass a function, `s.replace(a, () => b)`, or use the Edit tool.
- **Check:** `git diff` the file for lines with `$` in them.

## Prettier isn't this project's formatter

*2026-12-08 · GAME-10a*

- **Symptom:** `npx prettier --write` on a Boat Race file switched every
  quote to double quotes and added trailing commas, so it no longer looked
  like the rest of `src/`.
- **Cause:** the repo has no Prettier config, so it ran with its defaults;
  the code is formatted by hand to one house style.
- **Fix:** indent by hand; eslint (`npm run lint`) is the only checker. To
  tidy a file, run it with the house style:
  `npx prettier --single-quote --trailing-comma none --arrow-parens avoid
  --print-width 140 --write <file>`. With these, the BoatRace files come out
  unchanged.
- **Check:** `--check` with the same flags on a file you didn't touch
  passes.

## The backlog guard refuses a command that doesn't change the backlog

*2026-10-09 · OPS-4*

- **Symptom:** "Backlog guard: change the backlog (kanban/) with the Edit or
  Write tool, not the shell" on a command that only reads `kanban/`, or on a
  script that never touches it.
- **Cause:** the guard can't see inside a script, so a command that names
  `kanban/` **and** runs `node`, `python` or `ruby` (or uses `rm`, `mv`, `cp`,
  `mkdir`, `touch`, `sed -i`, `tee` or a redirect) counts as a write. Putting
  `ls kanban` and `rm …` in one command trips it too.
- **Fix:**
  - Give reads (`grep`, `cat`, `ls`) a command of their own.
  - Run scripts without naming `kanban/` on the command line: pass the repo
    root (`"$PWD"`) and let the script build the paths.
  - Make real changes with Edit or Write, where the guard can check them.
  - Don't edit the guard to get past it. If it's genuinely wrong, fix the rule
    and rerun `node .claude/skills/backlog/guard-check.mjs "$PWD"`.
- **Check:** the split command runs, and the guard check still shows every
  case as expected.
- **Splitting a ticket (2026-10-10, CNT-1):** the old ID leaves the board, so
  it needs a changelog line ("Won't do: split in two…"). That line must not
  name the new IDs (`CNT-1a`), or adding their board rows is refused as
  "already used in the Changelog". Order: new sections, the changelog line,
  the board rows, then delete the old section.

## Auto mode refuses to write a git hook file

*2026-10-10 · DES-25*

- **Symptom:** a shell command that creates `.githooks/pre-commit` (a heredoc
  plus `chmod +x`) is refused by Claude Code's auto-mode classifier as
  "Unauthorized Persistence".
- **Cause:** writing an executable into a hooks folder looks like setting up
  something that runs on its own later, whatever the ticket says.
- **Fix:** create the file with the Write tool, like any other repo file, and
  leave `chmod +x` and `git config core.hooksPath .githooks` to Alex as his
  one-time turn-on steps (the map's "How to…" lists both). Don't retry the
  shell version or look for another way to set the bit.
- **Check:** `sh .githooks/pre-commit` runs `npm run lint` and exits with its
  status, without needing the executable bit.

## Lint says a click handler calls `Math.random` "during render"

*2026-10-12 · DES-13*

- **Symptom:** `npm run lint` fails with `react-hooks/purity` ("Cannot call
  impure function during render") on `Math.random` inside a handler such as
  ReadingApp's `handleSurprise`, which only runs on a tap, and which passed
  lint the day before.
- **Cause:** the handler had started calling a helper (`begin`) declared
  further down the component. The React compiler's lint then reads the
  handler as if it ran while rendering.
- **Fix:** declare the helper above every handler that calls it. Don't
  silence the rule.
- **Check:** `npm run lint` is clean with the helper moved up, and fails
  again with it moved back below.

## Lint suddenly fails with dozens of errors in `.d.ts` files nobody wrote

*2026-10-10 · OPS-5*

- **Symptom:** `npm run lint` (or the guard closing a ticket) fails with ~49
  `no-empty-object-type` errors in `.claude/mods/luna-board/.claude-plugin/types/…/index.d.ts`.
- **Cause:** since the board loads straight from its repo folder
  (`CLAUDE_CODE_PLUGIN_DIRS`), Claude Code writes its API typings into the
  mod's `.claude-plugin/types/` on every load, and ESLint lints them.
- **Fix:** `eslint.config.js` ignores `.claude/mods/*/.claude-plugin/types`,
  and `.gitignore` does too. The mod's small `tsconfig.json` that extends them
  is also written by the load and is harmless.
- **Check:** `npm run lint` is clean.

## A luna-board mod test can't find the file it reads

*2026-10-09 · OPS-4*

- **Symptom:** in `claude plugin test .claude/mods/luna-board`, an `fs.read`
  mock keyed by `kanban/README.md` returns nothing, so the board is empty and
  no epic files are read.
- **Cause:** the test engine hands the mock absolute paths
  (`<mod folder>/kanban/README.md`). It resolves the mod's relative paths
  against the mod's own folder; in a real session they resolve against the
  project.
- **Fix:** match on the end of the path, as `fileAt` in
  `tests/board.test.tsx` does.
- **Check:** `claude plugin test .claude/mods/luna-board` passes, and its
  assertions show the README, each linked epic file and the changelog were read.

## A page of raw code pops up in Alex's browser

*2026-10-09 · DES-2*

- **Symptom:** a broken-looking page opens on its own: CSS as plain text,
  `%%PLANT …%%` placeholders and unstyled buttons, at a `file:///private/tmp/…`
  address.
- **Cause:** the desktop app opens any `.html` file Claude writes in the
  browser. A partial file (a fragment, a template piece) looks broken on its own.
- **Fix:** give files that aren't whole pages a non-HTML extension (`.frag`,
  `.part`, `.txt`). Tell Alex the page is a scratch file and safe to close.
- **Check:** writing the file opens nothing.

## The preview won't start: "Vite requires Node.js version 20.19+"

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

## Two copies of the app break each other's pages ("504 Outdated Optimize Dep")

- **Two copies of the app never share `node_modules` while both run** (an old
  version unpacked beside this one, linked to it): their lockfiles differ, so
  each Vite throws out the other's cache, and pages stay blank with "504
  Outdated Optimize Dep". Run them one after the other, then start this one
  with `--force`.
