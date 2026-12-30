# Know-how: games that misbehave

Part of the `know-how` skill (index: `SKILL.md`).
Related: [round-checks.md](round-checks.md), [content.md](content.md), [layout.md](layout.md).

## A right answer, and "Next" never comes

*2026-12-26 · BUG-44*

- **Symptom:** a child taps a wrong answer and the right one straight after
  (under half a second). It turns green, and then nothing: no "Next".
- **Cause:** the shell clears a miss's flash with a timer half a second later,
  and the timer cleared whatever flash was on, the win's too. `api.won` went
  back to false, and a game that waits for "Next" (Sentence Bakery, Mochi)
  shows it only while the round is won. Other games go on by themselves, so
  nobody saw it.
- **Fix:** the timer clears only its own flash: `setFlash(f => f === 'miss' ?
  null : f)`. A timer that sets state back must check the state is still its.
- **Check:** `mochi-play-check`'s misses are followed by the right answer at
  once; with the old line, `places` and `here` stop with no "Next".

## A boat is stuck, going back and forth on the same spaces

*2026-12-11 · GAME-10e*

- **Symptom:** in Boat Race, Luna's boat sat on 4 with a whirlpool on 5
  and never got past it (Alex's try: "she is in a soft lock").
- **Cause:** GAME-10e made every move 1 space. A whirlpool sends a boat back
  1, so a boat moving 1 lands on it, goes back, and does it again every turn.
  A child got out only with a hot streak; Luna never did. The rules check
  tested each space alone, never a boat's next turns.
- **Fix:** a whirlpool is gone once it pulls a boat back (`moveBoat`'s
  `calmed`; the race keeps its own river), Alex's pick. Whenever a move's
  size changes, walk every trap against it for a few turns.
- **Check:** `boat-race-check --rules` moves a boat 1 a turn from just
  before a whirlpool (4, 5, 6; it was 4, 4, 4), and the races include a
  Short race on a river of whirlpools ([flaky-checks.md](flaky-checks.md)).

## A tap counts twice, or a drag let go anywhere still counts (BUG-2)

*2026-10-18 · BUG-2*

- **Symptom:** in Feed Luna one wrong tap was two misses (the hint came after
  the first mistake), and a cookie dragged and let go far from Luna's beak was
  still fed to her.
- **Cause:** the cookie fed on pointer-up (tap or drop) *and* on the button's
  `onClick`. A tap is also a click; and with `setPointerCapture`, a drag's
  release lands on the same button, so the browser fires a click for it too,
  wherever it was let go.
- **Fix:** `onClick` feeds only when `e.detail === 0`: a keyboard or
  assistive click. Mouse and touch go through pointer-up alone.
- **Check:** `feed-check.mjs` (a tap, Enter, a tap on the right one, a drag to
  the beak, a drag let go elsewhere), counting misses by wrapping
  `soundManager.playTryAgain`. With the old `onClick` it fails two of them.
- **Pitfall, checks that leaned on the bug:** `perch-check.mjs` reached "Hear
  my clue" by trying cookies in turn; one tap used to be two misses. It now
  picks wrong cookies from the round's answer in the game's props.

## After a quick tap on Next, the next answer does nothing

*2026-12-08 · GAME-12a*

- **Symptom:** in Word Quest, a child who tapped "Next question" while Luna
  was still saying "Yes! "frog" is a noun." found the next question's
  buttons dead: the tap did nothing, and nothing said why. `word-quest-check`
  stalled at question 2 ("no Next").
- **Cause:** the shell's `sayThen` holds `api.locked` while its `say` lines
  play, and a game ignores answers while locked. Next didn't wait for it, so
  the next question came up still locked.
- **Fix:** a game's own way on waits too: Next and End trip are
  `disabled={over || api.locked}` (`WordQuest.tsx`). Any game with its own
  Next button after a spoken line needs the same.
- **The same lock after a miss:** keep a miss's `say` to the word tapped, and
  put what to do in `lunaLine`, which plays unlocked. Splitting "Not quite.
  Try again! A noun names…" into a `say` part and a `lunaLine` (to dodge the
  voice audit's template-string rule) dropped a quick second try. Write such a
  line out whole in the data instead, and have the content check hold it to
  the parts it repeats (`kinds-of-words-check`, rule `lines`).
- **Check:** `word-quest-check` waits for an enabled Next, then answers at
  once, on every question of six trips, and tries again 1.2 s after a miss.

## Pieces that move every frame, and proving React isn't (GAME-3)

*2026-10-18 · GAME-3*

- **Symptom:** Bubble Sounds' bubbles moved by a `setState` every 60 ms (170
  React commits in 10 s), jerky, and could overlap or rise in from below the
  water ("(stage) cut off" in the layout audit).
- **Fix:** a `requestAnimationFrame` loop writes each bubble's transform to its
  element (a `.slot` wrapper, so the bubble inside keeps its pop and wobble);
  React hears only when a bubble comes, goes or is popped. No overlap by
  construction: lanes a bubble and a bit wide, one speed per round, a new
  bubble only in a lane whose last one has risen clear, arrivals spaced evenly
  (crossing ÷ lanes), and the round starts part full at staggered heights.
  Bubbles come in inside the water and fade out under its top.
- **Check:** `bubble-check.mjs` samples every frame for 20 s: overlaps, boxes
  outside the water, a target on screen, the answer's share (GAME-7), and
  React commits, counted by a stub
  of `window.__REACT_DEVTOOLS_GLOBAL_HOOK__` installed before the page loads
  (`onCommitFiberRoot` counts). Counting style changes or child changes isn't
  enough: the old code passed both.
- **Pitfall, the purity lint:** `performance.now()` in a click handler tripped
  `react-hooks/purity`; the click event's `timeStamp` is on the same clock.
- **Pitfall, a poor shuffle:** `sort(() => Math.random() - 0.5)` laid the
  first bubbles out as a staircase; use `sample`/`shuffle` from
  `engine/content.ts`.

## A boat slides when the words beside it change

*2026-12-08 · GAME-10a*

- **Symptom:** Boat Race's question has the race on a map across its top,
  beside Hint and Read it to me. Answering swapped those for "Move my boat
  2!", then for "Player 1's boat moves 2 spaces!", and every boat jumped
  sideways as the map stretched (582, then 697, then 644px wide), right
  while a boat was meant to glide. Once whose turn and the tag sat
  beside the map too, the passage jumped up when the "worth" tag went.
- **Cause:** the map took what the row had left, so every change in the
  words beside it resized it, and each boat is placed by percentage along
  it; and a tag removed once answered took its line with it.
- **Fix:** what sits beside the map gets one fixed width (`.aside` in
  `QuestionCard.module.scss`, wide enough for the widest "Move my boat 8!"
  with its 🔥 +2 and ×2), the map `minmax(0, 1fr)`, and the answered tag
  keeps its room (`visibility: hidden`, `data-gone`). A long move line wraps
  there a size down, and the tools' row is as tall as "Move my boat" from
  the start.
- **Check:** `boat-race-check fit`: at each iPad and kind, the map's width
  and the row's height from the question, to the widest "Move my boat", to
  the longest special space's line.

## The bar says fewer than a play really asks ("only 2, some are 4")

*2026-11-21 · CUR-20, CUR-21*

- **Symptom:** the teacher reads the bar's "Round 1 of N" as how many
  questions a play has. Muddled Cards said "of 4" (4 boards of pairs) and
  Story Corner "of 9" (each story a word hunt and a question).
- **Cause:** the bar counted rounds, and a round there is several answers.
- **Fix:** `GameDef.steps(round)`: the bar counts steps across the play, a
  round's `tick`s and then its win (GameShell's `bar`). Muddled Cards counts
  its pairs (4 boards of 20 pairs, `BOARDS` by level), Story Corner 2 a story,
  10 stories a play.
- **Check:** `twenty-check.mjs` (every game and lesson's bar, every grade),
  `muddled-twenty-check.mjs` and `story-bar-check.mjs` (played: one step per
  pair, per answer).
- **Pitfall:** Kindergarten's Muddled Cards letters are only 14 (tier 1 of
  `lettersFor`), so a play of more than 14 pairs brings letters back on a
  later board; `deal` runs on round the deck. Story Corner's words are
  `span`s, not buttons: a check taps them through `p span`.

## A screen plays the wrong speed (BUG-8)

*2026-10-18 · BUG-8*

- **Symptom:** with Beginner (or Quick) picked in Settings, something still
  plays at Normal.
- **Cause:** a `rate` passed to a `pronunciation.speak*` call picks the clip's
  speed bucket by itself (`bucketFor`: below 0.85 slow, up to 1.05 normal,
  above that quick). The story lesson passed 0.9 and 0.85, both Normal.
- **Fix:** leave `rate` out, so the setting decides. `grep -rn "rate: [01]\."
  src` finds any left.
- **Check:** `story-speed-check.mjs` logs the bucket of every clip asked for
  (`req.bucket` in a `pronunciation.say` wrapper) at each speed.
