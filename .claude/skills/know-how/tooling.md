# Know-how: shell tooling

Part of the `know-how` skill. The index is at the top of `SKILL.md`.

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
  only your own.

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
