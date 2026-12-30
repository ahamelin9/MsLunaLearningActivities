---
name: know-how
description: Ms. Luna's solved problems and how-tos, so they never need troubleshooting twice. Read it before troubleshooting anything here, especially when Luna sounds like the robot/browser voice, a clip is missing, speech overlaps or is cut off, or a fix has to be proven in a real browser (silent checks that log every clip), and for how to check a change (`npm run check`). Add an entry after solving anything that took troubleshooting; the know-how hook reminds you when a ticket closes.
---

# Ms. Luna know-how

Problems we have already beaten, and how. **Check here before troubleshooting.**
If the answer is here, use it. If it isn't, and solving it took real
troubleshooting, add an entry when you're done.

## Topic files

Most entries are below in this file. These have their own file next to it:

| Symptom or task | Entry |
|---|---|
| Check a change: what to run, which checks a path wakes, quiet output, timing, adding a check | [`npm run check`: the one command](checking.md#npm-run-check-the-one-command) |
| The checks get slow again after something new is added; a check is quick alone and crawls in the run | [Keeping it quick](checking.md#keeping-it-quick) |
| A check reads what Luna said as a round opened, and finds nothing; a check reads a pop-up that has already started to fade | [checking.md](checking.md#a-check-reads-what-luna-said-as-a-round-opened-and-finds-nothing) |
| A fit check fails after a tile grows, though nothing moved; a "no target" check flags plain English | [checking.md](checking.md#a-fit-check-fails-after-a-tile-grows-though-nothing-moved) |
| Browser checks crawl or fail overnight, each time in a new place (the lid is closed) | [checking.md](checking.md#browser-checks-crawl-or-fail-overnight-each-time-in-a-new-place) |
| The browser's Back, Forward, a reload or a bookmark does the wrong thing; adding a screen or a window; a check that reloads never finds the home screen | [navigation.md](navigation.md) |
| A row's words squeeze onto two or three lines in a window between the iPads' sizes | [layout.md](layout.md) |
| A pop-up covers the map, the question or the turn's words | [layout.md](layout.md#a-pop-up-covers-the-map-the-question-or-the-turns-words) |
| A perl one-liner broke a file; a shell command refused as a removal that deletes nothing; a background wait loop that never ends; a browser check that takes half an hour; typing into a box added to its words | [tooling.md](tooling.md) |

## Adding an entry

Add one when getting to the fix took a wrong first theory, a check you had to
build, or a tool that misbehaved. Skip routine fixes.

- Put it under the closest heading, or start a new one named after the
  **symptom** as Alex would describe it ("sounds like the robot voice"), not
  after the code.
- Four short parts: **Symptom**, **Cause**, **Fix**, **Check**. Name files and
  commands. Add the date and the ticket ID if there is one.
- Rewrite an entry that turns out wrong; don't add a second one beside it.
- Reusable scripts go in this folder next to this file, not in the scratchpad,
  which is deleted after the session. A new check also gets its row in
  `scripts/check.mjs` ([checking.md](checking.md)).

---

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
  Short race on a river of whirlpools (next entry).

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

## A background wait loop never ends

*2026-12-11*

- **Symptom:** a `while pgrep -f boat-race-check; do sleep 5; done` loop
  kept running after the check had finished.
- **Cause:** `pgrep -f` matches the loop's own command line, which holds
  the same words.
- **Fix:** wait on what the job writes instead (`grep -q "pass\|failed"`
  on its output file), or name the process so the loop can't match itself
  (`pgrep -f "[b]oat-race-check"`). Stop a stuck loop with `TaskStop`.

## A comma sits alone at the start of a line

*2026-12-11 · GAME-13a*

- **Symptom:** in Comma Train, "pajamas" ended one line and its comma
  started the next, alone (Alex's try, on his window's width).
- **Cause:** the sentence was a wrapping flex row of separate items, a word
  then the space after it, so a line could break between them. It shows only
  at some widths, so a shot at the four iPad sizes can miss it.
- **Fix:** each word and the space after it go in one `.pair`
  (`inline-flex`, `nowrap`), so a line breaks only after a space. Any game
  that lays out words as items with marks or targets between them needs the
  same.
- **Check:** `comma-train-check` fills every space of a long sentence and
  widens the window from 700 to 1180, 8 at a time; it fails if a space's
  middle is off its word's line, and if the sentence never wrapped at all.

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

## A game's check passes, then fails once its lines are rendered

*2026-12-11 · GAME-13a*

- **Symptom:** `comma-train-shot` took three shots and then timed out on
  "Next sentence", at every size, after `voice:render` finished; it had
  passed all day.
- **Cause:** before the render, a new line has no clip and the browser
  voice stand-in ends at once, so Luna's answer to a miss took no time.
  With the clips in, she talks for seconds, the game ignores taps until
  she's done, and the script's next tap, after a fixed wait, fell into that.
- **Fix:** the play screen says when it ignores taps (`data-busy` on
  `train-play`), and the scripts wait for it to go before each tap. Never a
  fixed wait for Luna.
- **Check:** `comma-train-check` and `comma-train-shot` pass with every
  line rendered.

## Two files differ only in capitals, and the build breaks

*2026-12-11 · GAME-13a*

- **Symptom:** `tsc -b` failed on Comma Train with a file "differs from
  already included file name only in casing", though both files existed.
- **Cause:** the Mac's disk ignores capitals, so `train.ts` (the rules) and
  `Train.tsx` (the drawing) are one name to it.
- **Fix:** give one another name (the rules became `rounds.ts`). Never name
  a module and a component in one folder by the same word.
- **Check:** `npx tsc -b` is clean.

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

## A deck check fails a game that deals a whole round at once

*2026-12-11 · GAME-13a*

- **Symptom:** `deck-check` failed Comma Train's decks ("brought one back
  before the deck ran out") though each comes from `deal()`.
- **Cause:** a round deals 8 at once and shuffles them, so the first repeat
  can sit anywhere inside the round that finishes the deck. And the deck
  counts that whole round as the next cycle's first deal (`engine/deck.ts`
  keeps the deal it made), unless it ended the cycle exactly.
- **Fix:** judge it by rounds: a round with one already dealt must deal
  every one not yet dealt; when the deck is done, the next cycle starts with
  that whole round, or empty if it ended exactly. Plus none back from the
  round before.
- **Check:** the block passes with the decks and fails with the rounds
  dealt by a plain shuffle.

## The voice audit doesn't hear a game's sentences

*2026-12-11 · GAME-13a*

- **Symptom:** `voice:audit` listed only Comma Train's own lines; its
  sentences and the "why" after each were never checked, and the run logged
  `localStorage` errors.
- **Cause:** the audit plays `makeRounds` in Node and collects only arrays
  of `{ text | word | sound | name }` parts in the rounds; a sentence held
  as a plain string isn't one. And `makeRounds` wrote the save.
- **Fix:** each sentence carries what Luna says as parts (`readAloud`,
  `why`), and `makeRounds` only reads the save; the screen writes it.
- **Check:** `voice:audit` names the sentences, and logs no errors from
  Comma Train. (Word Quest's `pickWorld` still writes the save from
  `makeRounds`, so the audit prints its `localStorage` stack; it's noise,
  and the audit passes.)

- **The same with an opening line** (*2026-12-26, GAME-22h*): a game's
  `mission` is taken from the games on the shelf, so one rendered while it was
  still in `src/dev/unfinished.ts` has no clip for its hello. Render once more
  after it goes on the shelf (seconds), then `voice:audit`.

## Luna sounds like the robot (browser) voice

*2026-10-09 · BUG-5, BUG-18*

- **Symptom:** a line plays in the flat built-in browser voice instead of Luna's.
  In Alex's Firefox each browser-voice line also ends in a loud electric
  ping or pop, which can be all he notices ("a pop where the word should be").
  **A ping or pop right after a voice:render means a stale tab, not a bad clip:**
  don't go analysing the audio files (2026-10-10, BUG-6 lost an hour to that).
- **Cause 1, the most common:** a stale tab. The app loads the voice index
  (`public/voice/af_heart/manifest.json`) when the page loads. Vite hot-reloads
  changed text into an open tab but not the index, so every new or changed line
  has no clip there. `voice:render` also prunes clips for old lines, so those
  404 in a stale tab too.
  - **Since OPS-6 (2026-10-10)** a line missing from the index makes
    `voiceClips.get()` fetch the index again (at most once every 5 s per
    voice), so a stale tab picks up new lines by itself. A line tapped in
    the first 5 s after the tab loaded, or again within 5 s of the last
    refetch, can still fall back once. Pruned clips are still a stale-tab
    problem: their keys are in the old index, so nothing refetches.
  - **Fix:** if it still falls back, reload the tab. After any
    `voice:render`, tell Alex to reload, plainly and first, before asking him
    to listen to anything. Alex usually has `npm run dev` open on port 5173,
    in Firefox.
  - **Check:** `stale-index-check.cjs` in this folder serves an old index
    (one line removed) and then the real one, and proves the line plays a
    clip without a reload. It runs against Vite on port 5198.
- **Cause 2:** a speech path that neither `scripts/voice/inventory.ts` nor
  `scripts/voice/audit.mjs` reads, so the line never got a clip and the audit
  still passes. Seen so far:
  - `lunaLine: '…'` literals handed to `api.win/miss/tick` (BUG-18);
  - bare `string[]` answers under `comprehensionQuestion.options` (BUG-5);
  - a fixed line handed straight to `speakText('…')`, `speakSentence('…')`
    or `soundManager.speak('…')` (BUG-15, 2026-10-10);
  - a line passed as a component prop that speaks it later: Grade Select's
    Mascot took `speechText="Welcome! …"` (DES-9c, 2026-10-12; deleted with
    it). Write a fixed line as a `{ text: '…' }` part instead: the inventory
    reads those wherever they sit.
  - **Fix, in this order:** teach the audit to see the path and watch it
    **fail**, then add it to the inventory, `npm run voice:render`, and
    `npm run voice:audit` passes. Fixing the inventory first proves nothing.
- **Check:** confirm the index is whole (every entry's file exists):

  ```bash
  node -e 'const fs=require("fs");const m=JSON.parse(fs.readFileSync("public/voice/af_heart/manifest.json","utf8"));const miss=Object.values(m.clips).filter(f=>!fs.existsSync("public/voice/af_heart/"+f));console.log(Object.keys(m.clips).length,"keys,",miss.length,"missing")'
  ```

  Then run `npm run voice:audit`. In a browser check (below), any line that
  falls back shows up in `window.__browserSpoke`.
- **Not the cause:** `voice:render` pruning. It only removes clips no line uses
  any more. Diff the old and new index keys
  (`git show HEAD:public/voice/af_heart/manifest.json`) to prove it.

## A new line says "ay" for "a", or needs a clear pause

*2026-10-10 · BUG-6*

- **Symptom:** a new prose line comes out wrong: "I see **ay**…" instead of
  "I see uh…", or a pause you wrote with "..." is too short to hear.
- **Cause:** Kokoro reads prose through espeak, which decides stress from the
  punctuation around a word. An "a" right before a comma, "..." or "—" is
  stressed into the letter name. And punctuation alone never gives more than
  about 0.3 s of quiet, whatever you write ("...", "… …", "; ...").
- **Fix:**
  - "a" before "...": `speakable()` in `scripts/voice/lexicon.mjs` respells
    it "uh" in the audio only.
  - A longer pause: say the line as parts with `{ pause: ms }` between them
    (`SpeechPart`, played by `speakSequence`). Treasure Path's gap is the
    example: `readWithGap` in `engine/content.ts`.
- **A letter's name sounds wrong** (*2026-10-10, BUG-23*): name clips are
  rendered from `letterNameSpeech` in `src/utils/phonics.ts` exactly as
  written, with no lexicon step. "ay" came out "eye" and "eff" was spelled
  "ee-eff-eff"; now "eigh" and "ef". After changing any of them, run them all
  through the phonemizer: bundle `phonics.ts` with esbuild and phonemize each
  `letterNameSpeech`. Every one should be its letter's name alone.
- **Past-tense "read" says "reed"** (*2026-10-10, GAME-1a*): espeak can't
  tell the tense, so "Luna read until…" comes out `ɹˈiːd`. Reword the line
  ("Luna kept reading…", "Luna learned about…"); respelling only the audio
  would still leave a tapped "read" saying "reed". `read-tense-check.mjs`
  lists every spoken "read" with its sound and flags the past tense (BUG-22
  reworded "The Rainy Day Plan").
- **Check:** before rendering, run each line through the phonemizer that
  kokoro-js uses, and look for `ˈeɪ` where you meant "a", and `ɹˈiːd` where
  you meant the past:

  ```bash
  node --input-type=module -e "import { phonemize } from 'phonemizer'; for (const t of ['I see a...','I see uh...']) console.log(t, (await phonemize(t,'en-us')).join(' | '))"
  ```

  To measure a pause, use the timed browser check (below): the gap between
  one clip's end and the next one's start.

## A letter sound sounds wrong ("buh", "TV static", robotic)

*2026-10-28 · VOX-1*

- **Symptom:** a phonics sound has an "uh" after it, sounds like static or a
  robot, starts with a breath ("h-ee"), or a blend loses its second sound.
- **Cause:** how `scripts/voice/phonemes.mjs` makes it. Round 1's hisses were
  synthetic noise shaped like her hiss (`resynthNoise`): "TV static". Held
  vowels and hums stretched by PSOLA at a flat pitch sound robotic. Vowels cut
  from "he", "high" or "core" keep the h or k breath in front. Kokoro
  devoices L, R and W after K, P, T and F, so a blend cut from a word has no
  voiced second sound to hold.
- **Fix:** see the VOX tickets for what Alex picked, and
  `voice-audit/README.md` in this folder for the tools: her real hiss held by
  grains, vowels said slowly, `human: true` for a natural wobble, a blend's
  second sound held (`holdSecond`, `noVowel`) or joined, and `edgetrim.py` for
  a word's stray edges.
- **Check:** your ear first (the Sound Check page; a machine ear can't judge
  vowels or held sounds), then `voice-audit/score.py` for the consonants.
- **Measure it against real speech** (*2026-10-28, research run*): what each
  sound should be is in `docs/voice/sound-standard.md`, with targets from
  real American women in `docs/voice/research-2026-10-28.md`. Example: an R
  has F2 about 1500 Hz and F3 at most about 2000; a light L, F1 about 550
  and F2 about 1450–1500. To find the right stretch of a word to hold,
  align it (`voice-audit/align.py`), measure (`measure_clips.py`), and hold
  that span (`holdspan.mjs`). Guessing the cut point gave a "clear L" that
  measured like W and an L that was really the vowel of "bell".
- **Pitfall, a take that's silently broken** (*round 2*): 12 takes came out
  60–165 ms because the cutter took the *last* voiced run, which in a slow
  render ending in "." is a stray breath. Check every take's length before
  publishing a round (`measure_clips.py` prints it).

## Two voices at once, or a line cut off

*2026-10-09 · BUG-19 (and BUG-1)*

- **Symptom:** after an answer, two things seem to talk at once, or Luna's
  cheer starts and dies.
- **Cause:** a game speaks and calls `api.win()`/`api.miss()` in the same
  moment. The shell starts Luna's reaction, then the game's line `stop()`s it a
  few hundred ms in. Every new utterance stops the previous one, so "overlap"
  is usually a cut-off burst, not two clips playing together.
- **Fix (FB-1, 2026-10-18):** there is one answer path. A game calls
  `api.answer({ correct, say, hint, lunaLine, delay })`; the shell says `say`
  whole, then reacts from its `onEnd` (with a watchdog: 2.5 s for a miss, 7 s
  for a right answer, whose read-back can be a sentence), and `api.locked` is
  true meanwhile, so taps wait. `api.tick({ say })` does the same for a small
  beat. `win`/`miss` aren't on `GameApi` any more, so a game can't react over
  its own line again; lessons' `useAnswer` is a thin wrapper over `answer`.
  A game line that isn't an answer (a tick's letter, a flip) is still said
  with `pronunciation` directly.
- **Check:** measure, don't guess. `answer-check.mjs` in this folder plays all
  8 games (`--only <title words>` for one) and checks that every answer's
  sequence ended by itself (its `onEnd` came, so no watchdog) with no clip cut
  meanwhile. `speech-check.cjs` times every clip and marks the cut ones, but it
  still finds things by the old class names (OPS-9).
- **Pitfall, two answers in one moment:** `api.locked` reaches a game only on
  its next render, so a tap that is also a click (Feed Luna's pointer-up, then
  its button's `onClick`, BUG-2) answered twice, and the second `speakSequence`
  cut the first. The shell guards with a ref (`saying`), not only the
  `answering` state.
- **Pitfall, StrictMode:** in dev React mounts, cleans up and mounts again. A
  "still mounted" ref set `false` in a cleanup must be set `true` again in the
  effect, or everything it guards stops (the shell never reacted to an answer).
- **Pitfall, Story Corner's words:** they're spans in its lines while it hunts
  (`[data-state="huntable"] > span`), not buttons.
- **Pitfall, a round's own data:** Sentence Bakery's right order isn't on
  screen (it's heard). A check reads it from React: from a cookie button up the
  fiber (`__reactFiber…`, then `.return`) to the props holding `round.sentence`.
  Starting from the stage walks the wrong way: the game is below it.
- **Pitfall, a chain of lines** (*2026-11-12, VOX-6*): lines said one after
  another with `interrupt: false`, each from the last one's `onEnd`, carry on
  after something interrupts them, because a stopped clip still calls its
  `onEnd`. Words Off the Page's word-by-word read-back (now Sentence Bakery's) read on under the
  sentence that cut in: two Lunas at once. A chain takes
  `pronunciation.speechTurn()` when it starts and stops when it changes; and
  since VOX-6 a new clip stops any clip still playing, so two never sound
  together (`audio-engine-check.mjs`).

## Luna sounds deep, slow or shaky on one screen (a whiteboard, a TV)

*2026-11-12 · VOX-6*

- **Symptom:** the teacher heard Luna "like a demon" on her classroom
  whiteboard, while the clips themselves are clean
  (`voice-audit/roughscan.py`).
- **Cause, likely (it needs her whiteboard to reproduce):** a Web Audio
  context keeps the sample rate the speakers had when it was made, and some
  browsers (Safari above all) keep rendering at it after the sound moves to
  another output or comes back from an interruption: slow, low and crackly.
  The app made two contexts at page load, before any tap. Other ways the voice
  could come out wrong there: two clips at once, a voice and a cheer clipping
  a loud speaker, a slow machine's audio stuttering, and, in a tab left open
  past a voice render, the browser's own voice (on Windows, a deep man's).
- **Fix:** `src/utils/audioEngine.ts`, one engine for voice and effects. Clips
  decode on an offline context, and the playing context is made at the first
  tap. It's made fresh at the next tap after a device change, a return to the
  page, a system suspension, or a clock running at the wrong speed against
  the page's (`getOutputTimestamp`). Also: `latencyHint: 'playback'`, a
  limiter in front of the speakers, one clip at a time, a removed clip found
  through a fresh index, and a woman's voice for the fallback.
- **Check:** `audio-engine-check.mjs` (Vite on 5199) fakes each trigger (a
  `devicechange` event, `visibilitychange`, `ctx.suspend()`, a
  `getOutputTimestamp` running 8% slow, a refused constructor) and counts
  contexts, which context each sound is made on, and clips playing at once.
  It failed 13 times on the code before. Add `browser=firefox` to run it in
  Firefox (Gecko) as well; the launch passes `--no-remote`, without which a
  Firefox Alex has open takes over the launch and puppeteer gets "Failed to
  launch the browser process: Code: 0".
- **Pitfall, the voice audit runs in Node:** `npm run voice:audit` bundles the
  app's voice modules and loads them with a pretend browser (a `window`,
  a bare `AudioContext`, no `document`). A module that touches `document`, or
  anything else that pretend browser lacks, when it loads stops the audit with
  `ReferenceError: document is not defined`. The engine's first version did
  this, and the browser checks never showed it. Guard such a use
  (`typeof document !== 'undefined'`), wrap optional nodes (the limiter) in a
  `try`, and run `voice:audit` after any change to `src/utils/` audio code.
  **A game's files load that way too** (GAME-23h): a canvas made at the top of
  `Dough.tsx` failed `deck-check`, `distractor-check`, `voice:audit` and
  `game-tag-check` at once, with the game itself fine. Make such a thing at
  its first use, inside the function.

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

## A share that holds in a short play, not just on average (GAME-7)

*2026-10-18 · GAME-7*

- **Symptom:** Bubble Sounds' water was about half the answer at every tier
  (each bubble 38% the answer, topped up to two answers), and all answer while
  a child popped fast.
- **Cause:** the top-up to two answers replaced the regular bubble, so every
  answer popped brought another in its place, and 38% was the same at every
  tier.
- **Fix:** each bubble on the regular rhythm is dealt from a shuffled bag per
  tier (2 in 7, 1 in 6, 1 in 10), and when no answer is left the next bubble
  is the answer, at once if it isn't time for one: an extra outside the rhythm,
  so popping never speeds the answers up.
- **Pitfall, coin flips:** a per-bubble chance lands on the aim over an hour
  and still gave 27–66% in a 20 s kindergarten play (streaks). Judge a share
  over short stretches too; a bag keeps the worst 20 s within about 10 points.
- **Pitfall, top-ups:** forcing an answer in place of the regular bubble, or
  topping up to a minimum, pushes the share up the faster the child pops.
- **Check:** `bubble-share-sim.mjs` (no browser) checks each tier's share,
  popping and the worst 20 s stretch, and fails with `--before` and `--chance`;
  `bubble-check.mjs` measures the share in the real game. Keep the sim's
  lanes (6 at every iPad size) and crossing times in step with the game.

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
- **Pitfall:** `localDay(new Date())` is unaffected by `__skip`, which only
  moves `Date.now`; a check that crosses midnight needs the subclass.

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

## A sight word on screen in Luna's own words (CUR-3, BUG-27)

*2026-10-19 · CUR-3, BUG-27*

- **Symptom:** in the sight-word lesson the word to find was on screen
  before it was found: in the prompt ("Find **the** word…"), Luna's opening
  line ("…when we **see** them") and, at random, her reactions ("Are you
  **a** wizard?" staying up into the "a" round).
- **Fix:** the prompt and her opening line were reworded (CUR-3). A game or
  lesson can name a round's heard-only word (`hiddenWord` on its GameDef);
  the shell then asks `lunaSay(kind, id, avoid)` for a line without it:
  this round's after a miss, the next round's after a win. Every kind of
  line keeps at least two for each word.
- **Check:** `sight-check.mjs` reads the whole play screen (perch included)
  at each round's start and after two misses; `--runs 20`, because the lines
  are random and one run can miss it. A stage-only read missed the perch.

## A game that reads its own answer aloud (GAME-4)

*2026-10-19 · GAME-4*

- **Symptom:** Muddled Cards at tier 2+ could be won by ear: flipping a word
  card read it, so a child matched the sound to the picture's.
- **Fix:** a word card is silent until its pair is found (pictures and
  letters are still said), and the repeat hint names the picture, or says
  "Turn over a picture first, then find its word." when two word cards were
  tried.
- **Check:** `muddled-check.mjs` logs every line asked for and reads the cards
  from the round (buttons follow `round.cards`); it fails on the commit
  before.
- **Pitfall, the clue never came:** only a repeated pair counts as a miss in
  this game, and "Hear my clue" shows from the second miss: try the same
  two cards three times before tapping it.

## A game never asks for some letters (BUG-21)

*2026-10-18 · BUG-21*

- **Symptom:** over many plays, some letters of a tier's pool are never the
  target (Bubble Sounds: only the pool's first 12).
- **Cause:** round *i* took its letter from slots `i*3` to `i*3+2`, and a play
  has 4 rounds.
- **Fix:** `sample(pool, count)` from `engine/content.ts`: distinct letters
  from the whole pool.
- **Check:** `bubble-letters-check.mjs` (no browser; 400 plays per grade ×
  dial; give it a `src-root` from `git archive HEAD src` to judge old code).
- **Pitfall, the shots then all differ:** `ui:shots` runs on one seeded random
  stream, so a game drawing its numbers differently changes what every later
  game deals. Check that only content moved, not layout.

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
- **Pitfall, headless Chrome is dark now:** since DES-16 the app follows the
  browser's light/dark setting, and headless Chrome follows the Mac's. A check
  that takes review pictures should set
  `page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }])`.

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

## Luna's clue says something that isn't true (BUG-33)

*2026-11-13 · BUG-33*

- **Symptom:** in What's Missing?, a wrong pick got "That one is still on the
  desk", and the clue "[word] is still on the desk", but no wrong choice was
  ever on the desk: the game offers only things that weren't there (since
  CUR-19, look-alikes among them).
- **Cause:** the game's `missFirst` line and its `hint` were written for an
  older round, and nothing checked them against what the game deals.
- **Fix:** both say what is true of every wrong choice: "That one was not on
  my desk. Look again!" (`PER_GAME['whats-missing']` in `engine/luna.ts`) and
  "[word] was not on my desk. Which one did I take away?" (the hint in
  `WhatsMissing.tsx`). When a game's rounds change, read its lines in
  `luna.ts` and its `hint` against them.
- **Check:** with Vite on 5199, `node .claude/skills/know-how/missing-lines-check.mjs 5199`
  reads the bank's lines, then plays 3 Kindergarten rounds, misses twice with
  choices it saw weren't on the desk, and asks that the clue names one of them
  with "was not on my desk". All 4 fail on the old lines.
- **Pitfall, a random line:** her first-miss line is picked at random from the
  game's own lines and the general ones (`lunaSay`), so a check that reads her
  bubble after one miss passes or fails by luck. Check the bank's lines
  directly, and what she says from the second miss (`missAgain` plus the
  hint), logged by patching `pronunciation.speakSequence` and
  `soundManager.speak`. Her bubble's words are in `[data-variant] p`, not
  `document.body.innerText`.
- **Pitfall, an ignored tap:** an answer tapped while she still speaks is
  dropped, so the round never moves on. Tap again until the stage takes a
  `data-flash` (`miss` or `win`).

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
  runs off screen.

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

## The same things come up over and over (GAME-8)

*2026-11-06 · GAME-8*

- **Symptom:** a game or lesson brings back what it just asked.
- **Cause:** everything has to deal through `engine/deck.ts`, which remembers what
  was dealt, saved under `ms_luna_seen_v1`. A game that picks at random, or fills
  a gap from the whole pool, repeats early. Muddled Cards did that for a board with
  two look-alike words, and it only failed once the bank and `LOOK_ALIKE` grew (CNT-5).
- **Fix:** ask the deck for it, one item at a time if need be. A lesson also passes
  what each round is about (`aboutOf`), so a play asks each letter once first.
- **Check:** `node .claude/skills/know-how/deck-check.mjs` plays all 8 games at every
  grade and dial, with no browser. Run it again after adding content. Since
  CUR-15 it also fails a game whose play isn't about 20 answers (16 to 24: a
  Muddled Cards board counts its pairs, a Story Corner story 2), and a Treasure
  Path stone that isn't true-or-false then the missing word of one passage.
- **Pitfall, a game's play grows:** a round that asks twice about one thing
  (Treasure Path's stone) looks like a repeat to every check that counts
  repeats. Both `deck-check.mjs` and `passage-check.mjs` (in `voice:audit`) had
  to learn the stone, with a planted bad play each (CUR-15, 2026-11-13). A
  path or row drawn one piece per round (the stones) runs off a portrait iPad
  at 20: draw a piece per passage instead. And every browser check that plays
  a game to its done screen had a loop capped at the old length (8 or 12
  rounds): `stars-check` timed out waiting for the done screen. Those loops now
  stop at 25; when a play grows again, grep the checks for `shell-reward'))); r++`.
  A rule like "nothing from the last play comes back" stops holding once a
  play is nearly its pool (21 sentences, 20 a play): `week-words-check` now
  asks that what comes back has nothing new left in its pool, with a planted
  pool to prove it can fail.
- **Pitfall, a shuffle after the spread** (*2026-11-13, BUG-32*): a lesson's
  deal (`dealMissedFirst`) put each thing once before any came again, then
  shuffled the missed ones in with the rest, which undid it: Starter Sight
  Words asked "like" twice in its first five. The spread now runs after the
  shuffle. `sight-check.mjs` asks that a play's first five rounds are the, see,
  like, I and a, once each (`--runs 20`; every run fails on the old deal).
- **Two plays of its own** (*2026-11-13, CUR-17a–c*): Sentence Bakery
  (three plays; Words Off the Page before it),
  Treasure Path and Story Corner each hold two plays at every tier, so the
  next play is all new. `deck-check.mjs` fails one whose pool is under two
  plays (`TWO_PLAYS`), `passage-check.mjs` wants 20 passages a grade and
  `story-check.mjs` 18 stories at or below each tier, with a planted short
  tier. When content is cut or a play grows, these say what to write. With
  two plays nothing comes back on the second, so `week-words-check`'s planted
  pool, which judged what came back, had nothing to judge and failed: it now
  pretends one sentence came back.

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
  seconds, and keep the jump for running out.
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

## A script's `.replace` changed the code it was pasting

*2026-11-06 · CUR-6*

- **Symptom:** after patching a check by script, it fails with `(intermediate value)
  is not iterable`: `page.$$('button')` has become `page.$('button')`.
- **Cause:** in `String.replace`'s replacement text, `$$` means one `$` (and `$'` and
  `` $` `` paste other parts of the string).
- **Fix:** pass a function, `s.replace(a, () => b)`, or use the Edit tool.
- **Check:** `git diff` the file for lines with `$` in them.

## Two screenshot runs of the same code don't match

*2026-10-11 · DES-18a*

- **Symptom:** `npm run ui:shots -- --diff a b` lists screens that differ
  although nothing changed: a whole screen (Grade Select caught with the app
  window half zoomed in), or 1–4 pixels at an edge (Luna's beak on the
  reward screen, a letter in Letter Jar), usually only at one size.
- **Cause:** anything that runs on the browser's real clock. Seeding
  `Math.random` and fixing `Date.now` aren't enough:
  - timers and Luna's real audio move the app on (Bubble Sounds' bubbles,
    What's Missing's countdown, Luna's talking pose);
  - CSS animations run on the compositor in real time. One finished from
    script is only on screen after the next paint, and a layer caught
    mid-animation can be rasterised at a slightly different scale, which
    shows up as a few changed edge pixels.
- **Fix:** all in `scripts/ui/shots.mjs`:
  - `installPageClock` puts the page on a clock the script moves (timers,
    `Date`, `performance.now`, `requestAnimationFrame`, silent clips that
    "end" after their length), and waits for fetches and decodes before each
    step;
  - `Animation.setPlaybackRate` 0 (DevTools protocol) keeps CSS animations
    standing still, so `holdAnimations` is the only thing that moves them;
  - `painted()` waits two real frames before the screenshot.
  - Not the fix: `--disable-gpu`. Software drawing made it worse (more
    edge pixels, and the zoom still caught).
- **Pitfall, the route deals the rounds** (*2026-10-12, DES-9b*): every
  mount of the library draws the next seeded random numbers (Luna's
  greeting, the word of the day), so a run that goes home and back into
  Reading one time fewer deals different letters in every game after it.
  `ui:shots` always makes that home round trip after the Trophy room, wherever
  the Trophy room's button lives, so game shots stay comparable when the
  route to it changes.
- **Pitfall, a random draw removed** (*2026-10-12, DES-21*): taking the word
  of the day off the library removed its `pick()`, so every game after it
  dealt different letters, and `--diff before after` called every game's play
  screen changed though no game was touched. Prove it by shooting the last
  commit with only that draw taken out: `git archive HEAD | tar -x -C <scratch>/head`,
  link `node_modules`, swap the draw for a constant (DES-21:
  `useMemo(() => ({ word: 'cat', emoji: '🐈' }), [])`), run
  `node scripts/ui/shots.mjs --label before-rng` there (and `--theme dark`),
  copy the folders into `screenshots/`, and `--diff before-rng after`: only the
  screens the ticket touched should differ. A draw added does the same.
- **Check:** three runs in a row, then `--diff` each pair: 0 changed screens
  at all 4 sizes. To prove the diff can fail, change a 1 px border's colour
  (the status bar's bottom line shows on 24 of 26 screens at y 47), or one
  pixel of a copied run with `pixel-poke.cjs` in this folder: 9 per channel
  shows up as 1 pixel, 8 doesn't.

## Proving no screen changed when nobody took a "before"

*2026-10-11 · DES-7a*

- **Symptom:** a ticket that shouldn't change any screen (a new kit component,
  a mixin edit) is already built, and there's no `screenshots/before/` from
  the last commit to diff against.
- **Cause:** `ui:shots` shoots the tree it lives in, so it can't shoot the old
  code once the working tree has moved on. `git stash` would do it, but Claude
  doesn't touch git state.
- **Fix:** shoot an unpacked copy of the last commit, and borrow the repo's
  `node_modules`:

  ```bash
  git archive HEAD | tar -x -C <scratch>/head
  ln -s "$PWD/node_modules" <scratch>/head/node_modules
  (cd <scratch>/head && node scripts/ui/shots.mjs --label before)
  cp -R <scratch>/head/screenshots/before screenshots/before
  npm run ui:shots -- --label after
  npm run ui:shots -- --diff before after
  ```

  Running them one after the other is safe: each run starts its own Vite on a
  free port.
- **Check:** "0 changed screens at 4 sizes". The kit's own behaviour (press,
  Modal, focus ring) is `kit-check.mjs` in this folder, against Vite on 5199.
  Pitfall in a focus check: after a dialog closes and focus falls back to
  `<body>`, Tab carries on from where the dialog was, not from the top of the
  page, and a click elsewhere earlier in the script moves focus too. Read
  `document.activeElement` straight after the step you're testing.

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

## Checking a drafted content list before Alex reads it

*2026-11-21 · CUR-22a/b, CUR-27a–c*

- **Symptom:** a list for his OK (`screenshots/review/cur…md`) is too long to
  proofread by eye: 100+ questions or words.
- **Fix:** `story-copy-check.py <list>` fails a right answer that copies
  three words in a row from its story (it reads an existing story's lines
  from `src/data` by its title). `sight-list-check.py <lists>` fails a
  sight-word row without two look-alikes, two sentences holding the word, or
  a word twice. The first draft of CUR-22b had two
  copies ("crown and a", "water and seeds").
- **The game's own rules come later, so bring them forward:** the OKed Dolch
  lists passed, then `distractor-check.mjs` failed 46 built questions: 21
  words whose look-alikes all started with another letter (all: ball, tall),
  so the first sound gave the word away. `sight-list-check.py` now fails such
  a row too. When a built content check fails on a list Alex OKed, change
  the list file as well as `src`, and say which rows changed.
- **The story answers have to fit too:** `fit-check.mjs` (`only=<lesson>`,
  each size) is the last word on a long answer; CUR-22b's "The boats got home
  safely · … · Mr. Grant went to sleep" ran 54px past the stage at 1024×768.
- **Check:** both exit 1 on a problem; run them after every change to a list.

## A voice render stopped part way starts over

*2026-11-21 · CUR-27*

- **Symptom:** `voice:render` was stopped at 900 of 6,486 clips to take in a
  few more lines; the next run needed 6,516.
- **Cause:** `scripts/voice/render.mjs` writes `.fingerprints.json`, its
  record of what's rendered, only at the end, so a stopped run keeps nothing.
- **Fix:** don't stop a long render for a late change: let it finish, then
  render again for the few new lines (a short run).

## Words in a sentence look oddly spaced ("weird spacing")

*2026-11-21 · CUR-26, BUG-34*

- **Symptom:** the teacher sees "weird spacing in sentences": some words far
  apart, or a highlighted word touching the next one.
- **Cause:** two different ones. In the lessons (CUR-26), every word was a
  48px-wide box, so "a" and "is" sat in wide gaps. In Story Corner (BUG-34),
  each word's span held its own trailing space (`{word}{' '}`); the found
  word turns `inline-block`, and an inline-block drops the space at the end
  of its text, so its highlight touched the next word.
- **Fix:** a word is only as wide as its letters, with the 48px tap area an
  invisible `::before` around it (`LessonKit.module.scss`); the space between
  words sits outside every word's box (`StoryTime.tsx`).
- **Check:** `word-space-check.mjs` (the lessons: even gaps, letter to
  letter, measured with a `Range` because padding is inside a box) and
  `story-found-space-check.mjs` (the found word's highlight to the next
  word's first letter: about a space, not 0).

## Don't run prettier here

*2026-11-21*

- **Symptom:** `npx prettier --write` on one file changed 167 lines: double
  quotes, 80-column wraps.
- **Cause:** the repo has no prettier config, so prettier uses its own
  defaults, which aren't the code's style. eslint (`npm run lint`) is the
  only checker.
- **Fix:** indent by hand. To undo it, rebuild the file from
  `git show HEAD:<file>` plus the real changes, with exact replacements.

## Does every screen fit on every iPad?

*2026-10-11 · DES-10*

- **Symptom:** you need to know that nothing scrolls mid-round, the library's
  first screenful shows the next lesson and Luna's Pick, and no tap target is
  small, overlapping or in the edge band, at 4 sizes and 3 grades. That's
  too many screens to judge by eye.
- **Fix:** with Vite on 5199, run
  `node .claude/skills/know-how/layout-audit.mjs 5199 <0|1|2>` once per grade.
  Its "(stage)" lines are the games' and lessons' own pieces inside
  `data-shot="stage"`; they're listed for DES-22b/c, DES-23 and GAME-3 and
  don't fail the run. Since DES-21 a Play Shelf title on its picture fails
  it (proved against the commit before DES-21, which shows the five).
- **Pitfall, locked lessons** (*2026-10-12, PRG-7*): since lessons open in
  order, a fresh save opens only Lesson 1, and a tap on the others never
  reaches a start screen. The audit marks every lesson of the grade done in
  `localStorage` (importing `lessonsFor` in the page) and comes back in from
  home before its lesson pass; done lessons stay open. Any new check that
  visits every lesson needs the same.
- **Pitfall, scroll isn't the only way not to fit:** the first version only
  looked for scrolling, and a stage made 1,400px tall still passed. GameShell's
  root has `overflow: hidden`, so a stage too tall for the screen is cut off,
  not scrolled. The audit now also fails anything mid-round (the shell, the
  stage, any button) that runs past the screen. A game's own piece coming in
  from off screen is listed, not failed: Bubble Sounds' bubbles rise from
  below.
- **Pitfall, the library scrolls:** a card ending at the fold isn't hugging the
  edge, so the bottom band isn't judged there.
- **Pitfall, decoration that hangs off a scroller** (*2026-10-12, DES-22a*):
  the stage's soft blobs sit half outside it. On a lesson the stage scrolls
  (`overflow-y: auto`, for long stories), so the low blob gave every lesson
  128px of scroll ("scrolls: stage by 128px"); on games, `overflow: hidden`
  had hidden it. Keep decoration on a parent that clips and never scrolls,
  and put the content on an inner layer that does the scrolling (GameShell's
  `.stage` and `.inside`).
- **Pitfall, a tilted target overlaps its neighbours** (*2026-10-18, DES-22b*):
  Letter Jar's bugs were 64px buttons rotated by up to 25°, and the audit
  measures a box with `getBoundingClientRect`, which grows round a rotated
  square (about 85px), so neighbours "overlapped" at 1024×768 though the round
  bugs didn't touch. Keep the button upright and answer-sized and tilt only
  what's inside it, with the `rotate` property (the wobble and pop animate
  `transform`, so the two don't cancel). Pieces placed on a grid fixed by the
  round fit one screen and not another: shape the grid from the measured
  field instead (`gridFor` in `LetterHunt.tsx`, with a ResizeObserver).
- **Pitfall, a fit check that can't fail** (*2026-10-18, DES-22c*): measuring
  "everything inside the stage" said every Treasure Path stone fitted
  exactly, because the stage's own layers (`.inside`, the garden, the
  blobs) fill it edge to edge. Measure the game's own pieces instead: its
  first and last things (the path of stones, the answers). The layout audit
  plays only round 1, so a game whose content grows by round needs its own
  check: `treasure-fit.mjs` next to this file plays all 5 stones.
- **Pitfall, the audit only meets what's dealt first** (*2026-11-06, CUR-4*):
  since the decks (GAME-8), round 1 differs every play, so a story that doesn't
  fit can stay out of sight for months. `fit-check.mjs [port] [lessons|stories|sentences|passages]
  [sizes] [only=Title words]` shows each item alone: in the page's own modules
  it narrows the pool to it (`lesson.questions = [q]`; a splice of `MINI_STORIES`,
  `SENTENCES` or `PASSAGES`, which the games read at the start of a play), then
  opens it for real. It takes about 12 minutes a size; run one size per call
  (`… all 1024x768`), since a whole run once lost its browser ("detached Frame")
  partway through and printed nothing. The URL has to be the
  app's own module instance, so it reads it from `performance.getEntriesByType('resource')`.
  What overflows is usually answers, not lines: the three stories it caught had
  the longest answers in the app, one wrapping to two lines (26 characters or more).
  Its passages part waited for a stone of each kind, and since CUR-15 a stone
  always opens on its true or false, so it threw "never dealt both kinds"
  (found 2026-11-13, CUR-17b). It now answers the claim (retrying, as a tap
  while the claim is read is dropped) and judges the missing word after it.
  Its stories part measures a story's **opening page** only, never its
  question, where the answers (and since CUR-23 "Hear the answers") sit:
  `story-answers-check.mjs [port] [grades=0,1,2] --fit` plays each story to
  its question at the four sizes (about 1 minute a story at all four). Both
  measure with `fit-measure.mjs`, the one rule for "fits" (*2026-11-21*).
- **Pitfall, "nothing scrolls" isn't "it fits"** (*2026-11-07, PRG-5b*): on a
  1024 iPad six squishies ran past the end of their plank and poked out of the
  shelf, while every fit measure stayed empty: the row overflowed its own box,
  not the screen or the card. A measure against the screen can't see that, so
  compare a piece with what holds it (`shelf-check` does, kind against plank,
  at the four sizes), and look at the 1024 shot, the tightest width.
- **Pitfall, a name ending in "…" passes** (*2026-12-01, DES-35*): the header
  cuts a long game name short with an ellipsis by design, so nothing overflows
  and the audit can't see it. `header-title-check.mjs [port] [grade=]
  [sizes=] [shots=<dir>]` opens every game into its first round (its fullest
  header) at the four iPads and each grade, and compares the title's
  `scrollWidth` with its box: it fails a cut name at 744 and 820 and lists
  one at 1024 and 1180. About 7 minutes; `shots=` also saves each header, for
  a review sheet. Four pages at once beside two layout audits timed out, so
  it goes one page at a time.
- **Pitfall, measuring every passage broke the game** (*2026-12-08,
  GAME-10a*): `boat-race-check fit` puts each passage on one card to measure
  it. Setting the card's `innerHTML` replaced React's own nodes, so Off-topic's
  sentence buttons stopped answering, and a `hidden` attribute lost to the
  sentence's `display: inline`. Put a stand-in `<span>` beside React's nodes
  with the text, hide the real ones with `style.display = 'none'`, measure,
  then take the stand-in out and show them again.
- **Pitfall, words spilling out of a button** (*2026-12-08, GAME-10a*): on
  Boat Race's done screen "Change players or questions" ran out of its third
  of the row, over "See my shelf", and every fit measure stayed empty: the
  button's box fitted, its words didn't. `boat-race-check fit` now compares
  each button's words (a `Range` over its contents) with its box. Seen first
  in the review shots, so look at them, not only the checks.
- **Pitfall, a scrolled stage on the next question** (*2026-12-08,
  GAME-12c*): `word-quest-check fit` found a short tap question with the
  stage scrolled 26px. The question before ran past the card's foot, and
  puppeteer's `page.click` scrolls a button into view before it clicks, so
  tapping Next scrolled the stage, which `overflow: hidden` doesn't stop.
  Fix the question that ran past, not the one that showed it. Measure fit
  after the answer too (Next and the result line), and in the world or level
  with the most answers on screen: Word Quest fitted everywhere but world 8
  on the 1024 iPad.
- **Pitfall, the moon counts as a Luna** (*2026-11-06*): the milestone moon has
  `data-mood` too, so "two owls: 2 Lunas" on a done screen was her visit. The
  audit skips anything inside `[data-shot="moon-visit"]`. A real one, an owl
  picture beside Luna, failed `voice:audit` until she became a pencil
  (DES-43): an owl is just an owl now.
- **Check:** it passes at every grade today, and fails with GameShell's
  `.shell-stage { min-height }` set to 1400px for a moment.

## Does it work on a phone? (and an iPad shot came out as a phone)

*2026-11-12 · DES-32a*

- **Symptom:** on Alex's phone screens overlapped and a game's done screen
  had no Next button. Then, building the fix, the iPad portrait shots
  suddenly had the phone's bigger words and icon-only buttons.
- **How phones work now:** `index.html` lays a phone held upright out 744
  wide (the iPad mini) and lets the browser scale it, and marks `<html>`
  `data-device="phone"`; the tokens grow the small type there, and
  ChunkyButton's `iconOnlyOnPhone` hides the header buttons' words.
- **Cause of the iPad-as-phone:** headless Chrome reports an 800×600 screen
  whatever the viewport, unless the page is emulated as a phone (puppeteer's
  `isMobile`, where the screen is the viewport). 600 is under 744, so every
  page looked like a phone's.
- **Fix:** the script decides "phone" once, before it widens the page: the
  screen's short side under 744 **and** a page that fits on that screen. A
  computer's window (or a test browser's) can be bigger than the screen it
  reports; a phone's page never is. The checks take their sizes from
  `scripts/ui/sizes.mjs`, whose `viewportFor()` emulates the phone sets as
  phones (touch, `isMobile`, 2× pixels), so a phone size is a real phone to
  the script.
- **Pitfall, a type role that won't change:** `roles()` sets every `--text-*`
  again on `[data-theme]`, so an override on `:root` alone loses to it
  inside any themed element. Write it as `X, X [data-theme] { … }`, as
  reduced motion and `[data-device="phone"]` do in `_roles.scss`.
- **Pitfall, the button that isn't there:** "nothing scrolls" isn't enough
  on a phone: the done screen fit and still had its buttons off the page.
  `layout-audit.mjs` now takes `must`, an element that has to be wholly on
  screen (a game's start button, the done screen's buttons).
- **Check:** with Vite on 5199,
  `node .claude/skills/know-how/layout-audit.mjs 5199 <0|1|2> sizes=phone`
  and `library-fit-check.mjs 5199 sizes=phone`; `kit-check.mjs`'s
  "iconOnlyOnPhone" lines (they fail with the phone rule renamed); and the
  four iPads' shots with `--diff` against a "before", which must show 0
  changed. To see what a page decided: `document.documentElement.dataset.device`
  and the viewport meta's `content`.
- **Pitfall, a tap that does nothing on a phone** (Alex's iPhone, 2026-11-12):
  Bubble Sounds wouldn't pop a single bubble, while everything else tapped
  fine. Chrome's phone emulation popped every one, held 0, 60 or 150 ms, so
  it isn't touch in general: it's Safari. A page laid out wider than the
  screen can be zoomed, so Safari holds each tap to see whether a second one
  follows, and drops it if what was under the finger has moved by then (a
  rising bubble always has). Fixes: `touch-action: manipulation` on every
  element of a phone page (`base/_reset.scss`; on every element, because a
  scrolling box starts the rule afresh, inside `:where()` so a drag's or a
  hold's own rule still wins), and a bubble pops on `pointerdown`, with its
  `onClick` the keyboard's alone (`e.detail === 0`, as BUG-2). A moving
  piece should always answer to the touch, not the click after it. Check:
  `bubble-check.mjs`'s phone lines put a finger down without lifting it (the
  old `onClick` never saw that), and read the bubble's `touch-action`. No iOS
  Simulator runtime is installed here, so the iPhone itself is Alex's check.
- **Pitfall, words 1.3× bigger in a box drawn for the iPad:** "about 3 min"
  ran out of its Play Shelf tile, and the longest prompt pill off the page.
  The layout audit listed the pill only as a "(stage)" line, so read those
  too after a type change; the chip it never saw (its overflow was inside
  the tile). TimeChip's `shortOnPhone` (`shortWhenNarrow` since BUG-37, and
  the audit now sees it) and a phone-only wrap for the prompt fixed them;
  `kit-check.mjs` has both at a phone's width.
- **Pitfall, the audit takes an hour:** it plays each grade's Lesson 1 to its
  done screen (20 questions since CUR-12), about 7 minutes a size, and it
  prints a size only once it's done (a clean screen prints nothing). Run the
  three grades side by side, each its own `node … layout-audit.mjs` with its
  own log. A `ui:shots` run started beside them can die with "Connection
  closed" partway; run it again on its own.

## A card's row of pictures is squeezed, or slides under its buttons (PRG-5a)

*2026-10-19*

**Symptom:** the library's Squishy Shelf card looked fine with no squishies
(three empty spots), but with three on it they slid under the arrow and
"My trophies", and at 1024 wide the buttons overlapped each other. The empty
spots had shown it already: they were thin dashed bars, squeezed by flex.

**Cause:** a flex row whose middle (`flex: 1; min-width: 0`) holds
fixed-size pictures. When the buttons beside it take the room, the middle
shrinks below its pictures' width and they overflow. A fresh save never shows
it, so `ui:shots` didn't either.

**Fix:** give the card less to hold (the board's card has no trophies
button; the Trophy room moved to the header's stars), and let the row show
only what fits: `flex-wrap: wrap`, a row gap bigger than the slack, a fixed
height of one row and `overflow: hidden`, with each item `flex: none`, newest
first. Extra pictures wrap onto a row that's cut off, never squeezed.

**Check:** shoot the card with a save that fills it, at 1180, 1024 and 744
wide: `node .claude/skills/know-how/hub-card-shot.mjs <outPrefix> light
bear:toffee cat:butter bunny:honey` (Vite on 5199). Look at every size, not
just the widest.

## New chrome changed every screen: did the screen under it move?

*2026-10-11 · DES-8*

- **Symptom:** a change to the header or another frame piece makes
  `ui:shots --diff` call every screen changed, so it can't say whether the
  library or a game under the frame changed too.
- **Cause:** the content moved up or down as a whole (DES-8: the chrome above
  the library went from 102px to 64px), so every pixel is compared with the
  one 38 rows away.
- **Fix:** line the two shots up by their own top edges and compare from there:
  `node .claude/skills/know-how/shifted-compare.mjs <before.png> <after.png> <topBefore> <topAfter> [rows] [out.png]`.
  Take the tops from the shots or a `getBoundingClientRect()`. Compare only the
  rows both show; DES-8's "before" also lost 28px at the bottom to the home
  strip. A shadow the old chrome cast shows up as the first few rows (DES-8:
  rows 0–2), so start a few rows lower to judge the rest.
- **Check:** DES-8's library at 1180×820: `106 68 686` passes, and `106 69 686`
  (one row off) fails with 80,000 pixels, so it can fail. A screen whose own
  height changed (a game stage that grew) can't be lined up this way; judge
  it by eye.

## An arch comes out with square bottom corners

*2026-10-11 · DES-7b (DES-26)*

- **Symptom:** something given `border-radius: var(--radius-arch)` has its
  round top, but its bottom corners look almost square.
- **Cause:** the token is `999px 999px 22px 22px`. When two neighbouring
  corners add up to more than the box's side, the browser shrinks every corner
  by the same factor, so the 22px comes out about 2px. The round 2 board's "?"
  cue has the same flaw.
- **Fix (DES-26, 2026-10-19):** the token is gone. Use the `arch()` mixin
  (`styles/_mixins.scss`): `@include arch(var(--my-width))` when the
  component knows its width (ListenCue), or `@include arch` on a box that
  fills a parent given `@include arch-host` (container units; the shelf's
  cabinet). A box with no container host gets the viewport's width and the
  old flaw back.
- **Check:** `kit-check.mjs` hit-tests just inside each Kit page arch's bottom
  corners and top corners (`elementFromPoint` follows the rounded shape):
  outside the curve at 192 and 400 wide. A close-up with `kit-sections.mjs`
  shows them too.

## In the Kit page shots, a right answer looks smaller than it is

*2026-10-11 · DES-7b*

- **Symptom:** a right Choice or a found ListenCue shows at 90% size in
  `screenshots/<label>/kit/`.
- **Cause:** the shots stop every animation at its first frame (so they match
  run to run), and the shared pop starts at scale 0.9.
- **Fix:** `shootKit` in `scripts/ui/shots.mjs` jumps one-off animations to
  their end (`currentTime = endTime`) and leaves loops at their start.
  `kit-sections.mjs` (close-ups of named Kit page sections, light and dark)
  does the same.
- **Check:** a right Choice is the same size as an idle one in the shot.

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

## A move to CSS modules: proving nothing changed, even what no screenshot shows

*2026-10-11 · DES-18b, DES-18c*

- **Symptom:** `ui:shots --diff` says 0 changed screens, but the shots never
  reach some states: a loading badge, a "playing" pulse, a Button variant, a
  screen no shot visits (ComingSoonApp). A wrong `data-state` selector there
  would pass unseen.
- **Cause:** the diff only proves what the 26 screens show. Modules also break
  in ways a shot may miss: a `styles.x` with a typo is `undefined` (no class,
  no error), and a class or `@keyframes` that another file defined stops
  matching, because each module renames its own.
- **Fix:** before converting, find what crosses files, in both directions:
  - a class one file styles and another renders, and keyframes used outside
    their file (Trophy's backdrop and pop-in lived in `SettingsModal.scss`,
    the home bubbles in `App.scss`; GameShell centred a lesson with
    `> .lesson`, the lesson's own class);
  - CSS that now loads at a different time. A rule moved into a component
    loads when that component is first imported: SpeakChip's CSS now loads
    before `games.scss`, where the shell's used to load after it. That's
    only safe if no game rule of equal specificity targets the same element,
    so check the game rules on it first.

  Move each one to the file that uses it, or copy it with a comment naming
  the ticket that removes the copy. The changelog's DES-18b and DES-18c
  entries have the table of what becomes what.
- **Moving into folders:** `node .claude/skills/know-how/move-into-folders.mjs "$PWD" <moves.json>`
  moves each `.tsx` and `.module.scss` and repoints every import the move
  breaks: relative inside an app, `@/…` otherwise, and `@use` from `src/`.
- **Pitfall: the tools outside Vite** (*BUG-24*). `npm run voice:audit`,
  `voice:render` and the know-how `distractor-check.mjs` and
  `passage-check.mjs` bundle `src/` with esbuild, not Vite. DES-18c's first
  `@/` import in a game broke all four ("Could not resolve "@/utils/cx""),
  and nobody noticed because no speech had changed. They now carry the same
  alias as `vite.config.ts`. After any move or new import style, run
  `npm run voice:audit` and the two checks too, not only build and lint.
  The audit's utterance count moves by a few dozen between runs (it samples
  random rounds), so a different count alone isn't a change.
- **Check:** three things.
  - `ui:shots --diff before after`: 0 changed screens, after the in-place
    conversion and again after the move into folders.
  - `node .claude/skills/know-how/module-refs-check.mjs "$PWD" <folders>`:
    every `styles.x` resolves and no `className="…"` is left. It fails on a
    folder not converted yet, and on a planted typo.
  - `git archive HEAD src | tar -x -C <scratch>/head`, then
    `node .claude/skills/know-how/css-rules-compare.mjs "$PWD" <scratch>/head <map.json>`:
    compiles every stylesheet then and now and compares all the rules as one
    whole, so a moved rule or a renamed file cancels out. The map's renames
    (`[["\\.toggle-on", "[data-state=on]"], …]`) apply only to sheets that
    became modules or went; a sheet still global is compared as it is, so
    its own edits show up. Without the map it fails, which proves it can.
    (Its first version paired files by name and called the renamed
    `ReadingHub.scss` → `Hub.module.scss` all new; it compares the whole
    tree since DES-18c.)

## The build says a breakpoint "isn't a valid CSS value"

*2026-10-11 · DES-3*

- **Symptom:** after adding or changing a breakpoint in `$breakpoints`
  (`src/styles/tokens/_primitives.scss`), the build fails inside `bp()` with
  "(max-width: 899px) isn't a valid CSS value".
- **Cause:** written bare inside a Sass map, `(max-width: 899px)` is read as a
  nested map (key `max-width`), not as a media feature.
- **Fix:** write each one as a string: `narrow: '(max-width: 899px)'`. `bp()`
  interpolates it without the quotes.
- **Check:** compile a one-line module with sass-embedded
  (`compileStringAsync("@use 'styles/mixins' as *; .a { @include bp(narrow) { color: red } }", { loadPaths: ['<repo>/src'] })`)
  and look for `@media (max-width: 899px)` in the output. An unknown name
  fails with "No breakpoint called …".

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

## Checking every lesson's text without a browser

*2026-10-09 · BUG-5*

Since CNT-4 (2026-10-18) `npm run voice:audit` also runs the content rules:
`distractor-check.mjs` (wrong answers, also-fits lists), `passage-check.mjs`
(Treasure Path's passages; a claim never copies 4 words of its passage) and a
picture rule (one picture per word in the bank; CNT-3's stand-ins stay gone).
A planted bad item of each kind fails it. A planted wrong word that has no
clip also fails the voice part, so to see which rule caught it, run the two
checks on their own.

Bundle the curriculum and scan it in plain Node:

```bash
node_modules/.bin/esbuild src/data/readingCurriculum.ts --bundle --format=esm --platform=node --outfile=<scratch>/curriculum.mjs
```

Import `READING_CURRICULUM` from that file and walk the
skills → lessons → questions. Run the scan against the last commit too
(`git show HEAD:src/data/readingCurriculum.ts`): a scan that finds nothing in
the old version either proves nothing.

## A wrong answer is also right, or gives the answer away

*2026-10-10 · CNT-1a (BUG-3, BUG-4)*

- **Symptom:** K is "wrong" when Luna says the C sound; What's Missing offers
  something still on the desk; BOAT with ⛵ 🚗 ✈️ is solved by its first letter.
- **Cause:** each game picked its wrong answers its own way.
- **Fix:** pick them with `pickWrong` in `src/apps/reading/engine/distractors.ts`.
  Its `ruleBreaks` is the one list of rules (same sound, answer twice, on
  screen, same picture, first letter).
- **Check:** `node .claude/skills/know-how/distractor-check.mjs` plays every
  game 300 times at each grade and dial (seeded, so a failure repeats), reads
  every lesson, and exits 1 on any broken rule. Give it a folder holding
  another `src/` to judge older code by today's rules:
  `git archive HEAD src | tar -x -C <scratch>/head`, then pass `<scratch>/head`.
  A new game or lesson type fails until it has an adapter in the script. Its
  self-test plants one bad set per rule, so a rule that stops working fails too.
- **Pitfall:** a rule that never fires may mean the game never builds that
  round. W/WH never showed up because Bubble Sounds only asks for the first 12
  letters (BUG-21).
- **A wrong word that also fits a blank** (*CNT-1b*): code can't judge that,
  so every fill-in-the-blank item carries `alsoFits`, the words that would also
  make it true, written by hand. Pass it to `pickWrong` as
  `blank: { alsoFits }`. Same-type false words stay ("The sun is cold"). The
  check scans every item directly as well as playing the games, because
  `pickWrong` quietly skips a decoy that's on the list, so plays alone would
  never show a bad decoy in the data. A new kind of fill-in-the-blank goes in
  `FILL_INS` in the check. To prove it can fail, copy `src` to the scratchpad,
  put one decoy on its item's list and delete another item's list, and pass
  that folder. Make sure the planting script actually writes the file: a
  planted copy that passes usually means it didn't.
- **Treasure Path's passages** (*GAME-1a*): `node .claude/skills/know-how/passage-check.mjs`
  holds `PASSAGES` to their writing rules (6 per grade, sentences per grade,
  both statement types, no 4 words copied in a row, every blank's list, and
  no blank whose neighbouring words sit beside its answer in the passage). It
  takes a `<src-root>` the same way. Writing a blank, the easy trap is "the":
  "in the ___" beside "in the garden" gives the answer away, so put a
  different word next to the gap ("in her ___", "Luna's ___").
- **A share of rounds with a kind of wrong choice** (*CUR-19*): What's
  Missing offers a wrong word that starts like the missing one in 10 of a
  play's 20 rounds. Picking the 10 rounds first fell short in 324 of 2,700
  plays (7 to 9 of 20): some words have nothing fair that starts like them.
  Build the rounds in a random order and let a round that can't do it pass
  its turn on. The check counts the share per play from the choices
  themselves, not the round's flag, so the old code fails every play (2.5 of
  20 by chance). To prove the "sound before letter" line, a scratch copy that
  picks by the letter first fails it.

## A new game fails checks it never touched ("no adapter", unrendered lines)

*2026-12-02 · GAME-11, GAME-10a, GAME-12a, GAME-13a (the 3rd & 4th grade)*

- **Symptom:** a new game works in the browser, but `deck-check` or
  `distractor-check` says "no adapter", `voice:audit` lists lines that were
  never rendered, or its tile looks just like another game's.
- **Cause:** a game is more than its folder. Several shared places list
  every game by hand.
- **Fix:** a new game needs all of these:
  - its `GameDef` with `grades` (GAME-11), registered in `games/index.ts`;
  - its own lines in `PER_GAME` (`engine/luna.ts`);
  - its data imported in `scripts/voice/inventory.ts`. Run
    `npm run voice:audit` once before a long render: in its first seconds it
    refuses a line built from a template (`Fresh from the oven: ${name}!`),
    even one whose every value gets a clip. Write each line out (GAME-23f);
  - in `scripts/voice/audit.mjs`, a way to reach every level. The audit walks
    every `startChoice` option, but rounds that hold no speech parts must be
    walked directly (Word Quest's sentences).
  - an adapter in `deck-check.mjs` and in `distractor-check.mjs`;
  - its own `shape`: a GamePicture drawing and tint. Boat Race (then River
    Race) and Comma Café (now Comma Train) first shared Words Off the Page's "The cat is"
    cards, and the 3rd & 4th shelf showed two tiles alike.
  - **not ready for the shelf yet?** List it in `src/dev/unfinished.ts`:
    `/?game=<id>` opens it under `npm run dev` only, and
    `layout-audit.mjs <port> <grade> game=<id>` audits its start page and
    first round. Look for one of its words in `dist` after a build, to see
    that it stayed out.
  - its own content check and browser check, each with a row in
    `scripts/check.mjs`. 3rd & 4th's: `main-idea-check` and
    `boat-race-check` (`--rules` runs the race's rules in Node; with a port,
    `fit` measures every passage at the four iPads and `races` plays solo, 2
    and 5 players; `boat-race-shot` for its review shots),
    `kinds-of-words-check` (its word list is in `kinds-of-words-lexicon.mjs`)
    and `word-quest-check` (`fit` for the four iPads; `word-quest-shot` for
    its review shots), `commas-check` and `comma-train-check`
    (`comma-train-shot` for its review shots). Sentence Bakery's:
    `bakery-check` (its sentences; `bakery-orders.mjs` prints a new one's
    other right orders) and `bakery-play-check` (`only=` picks parts: start,
    cookies, round, other, fix, which, case, timer, plays, end, front, fit; `bakery-shot` for
    its review shots; both play through `bakery-page.mjs`). Mochi's Hide &
    Seek's: `mochi-check` (its hiding spots, sentences and Luna's lines) and
    `mochi-play-check` (`only=` picks parts: start, deal, places, words, steps,
    here, friends, plays, end, timer, still, wide, upright, phone;
    `mochi-shot` for its review shots, and `only=drawings` for every picture
    and every friend on two sheets, after a change to how they're drawn; both
    play through `mochi-page.mjs`).
  - a game of its own start page (`own-start`, a button named `…-go`) or with
    how-to-play steps has no `play` button: `startGame(page)` in
    `library.mjs` gets any game from its start page into its first round.
- **Pitfall, many pages in one browser** (*2026-12-24, GAME-23g*): a page
  behind another gets few animation frames, so `waitForFunction`, which looks
  once a frame, can time out on something that's there. Give it
  `polling: 50`. What's over in a moment (a glide, a hop, a full countdown)
  is noted by the page as it happens and read after, never caught at one
  instant: `bakery-page.mjs` does both.
- **Pitfall, a state that looks like another** (*2026-12-24*): the check's
  "capital step" was also true of a full belt about to be checked, so its tap
  was ignored and the next step never came. Name a state by what only it has
  (the tracker's step), not by what's missing.
    `grade-shelf-check` keeps each grade's games on its own shelf.
- **Check:** `npm run check -- --all` passes. Then `npm run voice:render` and
  `voice:audit`.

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

## A screen sets a kit component's size, and nothing changes

*2026-12-08 · GAME-10a*

- **Symptom:** Boat Race's Supporting details set `--choice-font` on its
  Choice buttons from its own module, and the sentences stayed at the kit's
  phrase size.
- **Cause:** the kit sets the same token on `.root[data-kind='phrase']`, two
  selectors' worth, and the screen's one class lost, or won only when the
  styles happened to load in the right order.
- **Fix:** set a component token from a selector that outweighs the kit's
  without `!important`: `.card .choices .detail` in
  `QuestionCard.module.scss`. Check the computed value, not the source.
- **Check:** `getComputedStyle(button).fontSize` is the label size (18px).

## A row runs out of its card when the browser is zoomed in

*2026-12-10 · DES-37*

- **Symptom:** at 120% zoom on Alex's Mac, the Squishy Shelf's sixth
  column (donut, toast, penguin) ran out of the cabinet, over Luna and the
  colour key. Every iPad shot was fine.
- **Cause:** each kind was a fixed 96px in a flex row, and six only fit in
  about 600px. Zoom shrinks the page in CSS pixels: a window W wide at Z%
  is W/Z wide (about 1092 at 120% is 910), between the iPad sizes, which
  no check tried.
- **Fix:** six equal grid columns (`minmax(0, 1fr)`), each a size
  container, and the kit Squishy's `fit`, which makes it
  `min(its size, 100cqi)`. The dots shrink with the column too.
- **Check:** `shelf-colours-check` tries the shelf at the four iPads and
  seven sizes between and beyond them, 910×770 included: nothing past the
  cabinet, over another kind or under the side panel.

## A drawn path's lines go fat or thin as its box stretches

*2026-12-08 · GAME-10a*

- **Symptom:** Boat Race's river is one SVG path through the stops, in a box
  as wide as the screen and as tall as its rows. With a plain viewBox it
  either kept its shape and missed the stops, or stretched and its water
  came out thick one way and thin the other.
- **Fix:** a viewBox in grid units (`0 0 cols rows`), so a stop's centre is
  `col + 0.5, row + 0.5`; `preserveAspectRatio="none"` so it stretches with
  the grid; and `vector-effect: non-scaling-stroke` on every path, so its
  stroke widths stay in pixels from the space tokens (`River.tsx`,
  `River.module.scss`). The grid has no gaps, or the centres drift.
- **Check:** the river shots at 1180 and 744: the stops sit on the water's
  middle line, and the water is the same width across and down.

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

## A drawing placed by top and bottom keeps its own height

*2026-12-08 · GAME-10a*

- **Symptom:** on Boat Race's straight close-up river, the water sat 12px
  below its numbered stops and spilled onto the "Player 1's turn" row under
  it (Alex: "they are like inside of the river").
- **Cause:** the `<svg>` was placed with `top` and `bottom` and `height:
  auto`. For a box of text that stretches it between the two; an `<svg>`
  (like an `<img>`) keeps its own height instead, 64px where the stops had
  40, so the path's middle line fell below theirs.
- **Fix:** give a drawing an explicit `height` (`calc(100% - …)`), as the
  big river's `.water` does (`River.module.scss`).
- **Check:** compare the path's box with the stops' box: their middles
  match (`getBoundingClientRect()` on the `<path>` and the `<li>`).

## Prettier isn't this project's formatter

*2026-12-08 · GAME-10a*

- **Symptom:** `npx prettier --write` on a Boat Race file switched every
  quote to double quotes and added trailing commas, so it no longer looked
  like the rest of `src/`.
- **Cause:** the repo has no Prettier config, so it ran with its defaults;
  the code is formatted by hand to one house style.
- **Fix:** to tidy a file, run it with the house style:
  `npx prettier --single-quote --trailing-comma none --arrow-parens avoid
  --print-width 140 --write <file>`. With these, the BoatRace files come out
  unchanged.
- **Check:** `--check` with the same flags on a file you didn't touch
  passes.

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

## A hover look sticks on the iPad after a tap

*2026-12-08 · GAME-10b*

- **Symptom:** a hover look for a pointer (Boat Race's Off-topic sentences,
  for a Chromebook or a Mac) stayed on a sentence after an iPad tap and
  covered its try-again tint.
- **Cause:** iPad Safari keeps `:hover` on the last thing tapped. A
  `@media (hover: hover)` guard isn't allowed here (`npm run lint`: every
  media query goes through `bp()` or `cq()`), and the hover rule outweighed
  the state's.
- **Fix:** hover only what isn't marked:
  `&:hover:not(:disabled, [data-state])`, with `:active` for the finger
  (`QuestionCard.module.scss`, `.sentence`).
- **Check:** on the iPad, a wrong tap shows the try-again tint at once; on
  the Mac, the pointer lights each sentence before a tap.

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

## A drawing comes out solid black

*2026-12-08 · GAME-12a*

- **Symptom:** Word Quest's Big Beehive drew as a black blob.
- **Cause:** its SCSS used `var(--illo-hive)`, `--illo-hive-edge` and
  `--illo-hive-bee`, which were never added to the tokens. An unknown
  `var()` in `fill` falls back to its first value, black, and no check or
  build complains.
- **Fix:** add the colours to `src/styles/tokens/_illustration.scss`
  (`$fixed`, or `$scenery` for a day and night pair).
- **Check:** look at the drawing in both themes; to list every `--illo-`
  name a game uses against the tokens:
  `grep -rhoE "illo-[a-z0-9-]+" src/apps/reading/games/<Game> | sort -u`,
  then `grep` each in `_illustration.scss`.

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

## The prototype doesn't follow the canvas's light/dark button

*2026-10-09 · DES-2*

- **Symptom:** the style sample canvas's own light/dark button changes the
  canvas but not the screens on it.
- **Cause:** each board is its own page in a frame, and only follows the theme
  if its script listens. The canvas passes the theme three ways: a
  `data-theme="dark|light"` attribute on the board's page, `?theme=dark` in its
  address, and a `{ type: '__dc_theme', theme }` message when the button is
  pressed. Its runtime only uses them to colour the background.
- **Fix:** the board reads the attribute or the address on load, and listens
  for the message, changes to the attribute, and the device setting
  (`prefers-color-scheme`). See `THEME_JS` in
  `.claude/skills/luna-design/prototype/gen.py`. Signed-out viewers don't see
  the canvas's button, so the prototype keeps its own Light/Dark button as well.
- **Check:** in the built-in browser (signed out is fine), open the canvas and
  set the colour scheme to light, then dark (`resize_window` with
  `colorScheme`). The open board switches without a reload, and after a reload
  it matches the canvas.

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

## `wrangler dev` won't start: "spawn EBADF"

- **Symptom:** `npx wrangler dev` (or the Worker under it) stops at
  "Starting local server…" with `Error: spawn EBADF` from esbuild, in the
  background or not, sandboxed or not (OPS-14, 2026-11-12).
  `ESBUILD_WORKER_THREADS=0` only moves it to `spawnSync … EBADF`.
- **Cause:** something about the stdio Claude's shell hands a child process;
  esbuild alone (`require('esbuild').transformSync`) runs fine.
- **Fix:** don't need wrangler to test the Worker. `password-check.mjs`
  bundles `worker/gate.ts` with esbuild, imports it, and calls its `fetch`
  with real `Request`s, the asset server played by `dist/` (Node has
  `Request`, `Response`, `FormData` and `crypto.subtle`). Alex can still run
  `wrangler dev` in his own terminal, with a test password in `.dev.vars`.
- **Check:** `npm run build && node .claude/skills/know-how/password-check.mjs`
  ends "All passed". It caught an empty password crashing the Worker (an HMAC
  key can't be empty), which a click-through would likely have missed.

## Sounded-out words sound too far apart to blend

*2026-11-21 · CUR-25*

- **Symptom:** the teacher: "blends is too far apart". /b/ … /a/ … /t/ comes
  out as three separate sounds, not a word being blended.
- **Cause:** the wait between two sounds, 260 ms, set twice in
  `utils/pronunciation.ts` (`soundOutWord`, and `playSequence` for a sound
  after a sound, which is what a round's line and "Hear the sounds in a row"
  use). The clips themselves were fine.
- **Fix:** one value, `SOUND_GAP_MS` (100 ms), used in both places.
- **Check:** `node .claude/skills/know-how/blend-gap-check.mjs 5199` times
  each clip in a Kindergarten blend lesson (102 ms; 262 on the code before).
  For an ear check, `python3 .claude/skills/know-how/blend-sample.py <out.wav>
  260 100` strings Luna's own clips together at each gap.
- **Pitfall:** after editing `pronunciation.ts` with Vite running, the check
  labelled every clip "?": its `import('/src/utils/pronunciation.ts')` got a
  fresh module, not the hot-reloaded one the app uses (see "a stale tab" above
  for `?t=`). Restart Vite before a check that patches the app's modules.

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

## A check of the recording page hangs: headless Chrome never answers the microphone

*2026-11-22 · VOX-7*

- **Symptom:** a puppeteer check of `/?record` clicks Record and nothing
  happens; `navigator.mediaDevices.getUserMedia` never resolves or rejects,
  even with `--use-fake-ui-for-media-stream`, `--use-fake-device-for-media-stream`,
  `overridePermissions(…, ['microphone'])` and `headless: 'shell'`.
- **Cause:** on the Mac, headless Chrome waits on any microphone request,
  its own fake device included (likely the system's microphone permission,
  which a headless Chrome can't be asked for).
- **Fix:** don't ask Chrome for a microphone at all: replace
  `getUserMedia` before the page loads (`evaluateOnNewDocument`) with a
  stream of a stand-in clip (an `AudioBufferSourceNode` on a loop into a
  `MediaStreamDestination`). Everything after the microphone is real: the
  recorder, the WAV, the dev server's save. The real microphone is tried by
  Alex in a real browser.
- **Check:** `node .claude/skills/know-how/record-check.mjs <stand-in.wav> 5199`
  (Vite on 5199): the page's 8 cards, a take recorded, stopped with the
  space bar, saved as a non-silent WAV and played back, git ignoring the
  takes folder, and the save refusing other names and non-WAV bodies. It
  uses a slot with no take and drops its take again, so Alex's are never
  touched. A stand-in can be made with `say -v Daniel -o x.aiff "ooo"` and
  the repo's ffmpeg (a test clip only; the app never speaks on the device).

## A recorded take keeps its silence and the key click after trimming

*2026-11-22 · VOX-7*

- **Symptom:** `convert-takes.py` "trimmed" a quick "b" to 2 s, nearly the
  whole file, and the converter then hissed through the silence.
- **Cause:** the trim's threshold sat 45 dB under the loudest moment, and
  in a quiet room (noise about −61 dB, a take peaking near −20) that's below
  the room itself, so nothing counted as quiet. Every take from the
  recording page also has a key or button click at each end.
- **Fix:** skip the first 0.12 s and last 0.2 s, set the threshold from the
  take's own noise floor (its quietest tenth) plus 4 to 12 dB, scaled by how
  loud the take is (a TH is barely above the room), and ignore blips under
  40 ms. The converter keeps timing, so its output is cut to where the take
  sat rather than trimmed again.
- **Check:** the takes' lengths after converting: quick sounds 0.25–0.4 s,
  held ones 0.45–1.1 s (2026-11-22).
- **Cutting one sound out of a take** (OO from "m… oo… n"): find the runs
  with the trim's own threshold, then cut with
  `-af "atrim=start=A:end=B,asetpts=PTS-STARTPTS,afade=…"`. With `-ss`/`-to`
  after `-i` instead, the fades are timed on the uncut take and the clip
  comes out silent (−91 dB). Check a cut's `volumedetect` before rendering.

## A recorded R, ER or blend comes out of the converter with no R

*2026-11-23 · VOX-8*

- **Symptom:** Alex's take has a clear R, but in Luna's voice it's heard as
  "uh" (R, ER) or the R drops out of a blend (CR, DR, FR).
- **Cause:** the voice converter (Chatterbox VC) lifts the R's third
  formant from about 1200 Hz to 2800–3200, where it no longer sounds like R.
  A wrong first theory was a bad take: measure the raw take before asking
  for a new one (`voice-audit/takeformants.py`).
- **Fix:** pitch his take up 4 or 7 semitones before converting and keep
  whichever comes out with the lower F3 (blends land at 1500–2000 Hz). For
  a blend that still won't hold, cut it out of a word he said ("dr" from
  "drum"). Details and numbers: `voice-audit/README.md`, "Things learned".
- **Check:** `takeformants.py` on the converted take, then Alex's ear on the
  Sound Check page (round 7 picked ER up 3, CR up 1, DR cut from "drum").

## The site stopped updating after a push ("still the same sounds")

*2026-11-23 · found after VOX-8's push*

- **Symptom:** a push lands on GitHub, but the live site still plays and
  shows the old version, even after a reload. Every deploy from `f579bc8`
  (2026-11-21) to `65f8d0d` had failed, so run 10, CUR-29 and the recorded
  sounds weren't live, and nobody had noticed.
- **Cause:** Cloudflare's builder (Workers Builds, Linux x64) runs
  `npm clean-install`, and `onnxruntime-node` (pulled in by `kokoro-js`
  for the voice render) downloads a GPU build in its install script on any
  Linux x64 machine. That download became a 404 on GitHub, so the install
  failed before the site was built. Nothing in our dependencies had changed.
  A clean clone builds fine on the Mac, which never takes that path.
- **Fix:** `.npmrc` at the repo root has
  `onnxruntime-node-install-cuda=skip`; nothing here uses a GPU. npm 10
  and 11 (11.4.1 on the Mac, 2026-11-25) warn it's an "Unknown project
  config" on every `npm run`, harmless, that the next major npm (12) will
  refuse: when the builder moves to npm 12, set the environment variable
  `ONNXRUNTIME_NODE_INSTALL_CUDA=skip` in the Worker's build settings on the
  Cloudflare dashboard instead.
- **Check:** after every push, read the deploy's result on GitHub:
  `gh api repos/ahamelin9/MsLunaLearningActivities/commits/<sha>/check-runs --jq '.check_runs[] | [.name,.conclusion] | @tsv'`
  (`success`, or `failure` with the dashboard link; its log needs Alex's
  Cloudflare sign-in, so ask him to paste it). To reproduce the install
  script's failure on the Mac: run `node -r <file that sets os.platform to
  linux and os.arch to x64> node_modules/onnxruntime-node/script/install`
  (exit 1 with the 404), then again with
  `npm_config_onnxruntime_node_install_cuda=skip` (exit 0). Don't fake the
  arch for a whole `npm ci`: esbuild's own installer then fails on the
  arm64 Mac.
- **Another cause (2026-12-11):** too many files; the next entry.

## The deploy failed: "exceeds the Workers Free limit of 20,000 static asset files"

*2026-12-11 · OPS-18*

- **Symptom:** a push doesn't go live. Cloudflare's check fails, and its log
  (Alex's paste) says "This deployment includes 21,390 static asset files,
  which exceeds the Workers Free limit of 20,000 … [code: 10304]". A clean
  build and `wrangler deploy --dry-run` both pass on the Mac: the limit is
  checked only at upload.
- **Cause:** every file in `dist/` is a static asset, and Luna's clips were
  21,371 of them. Boat Race and Word Quest's lines took them past 20,000.
- **Fix:** the clips live in the R2 bucket `luna-voice`, and the Worker serves
  them (`worker/gate.ts`) with a copy kept at the nearby data center (the
  Cache API, which works on workers.dev too). The build leaves them out of
  `dist/` (`leaveClipsOut` in `vite.config.ts`), and `npm run voice:render`
  uploads new ones at its end (`scripts/voice/r2-sync.mjs`, through Wrangler;
  `npm run voice:sync` alone). `npm run dev` still plays them from
  `public/`. The other way out was Workers Paid (100,000 files, $5 a month).
  **The cost is a clip's first load near a school:** timed from the Mac, a
  play's 50 fresh clips, 4 at a time, took 3.8–4.2 s from R2 against
  0.8–1.4 s from the files (about 0.29 s a clip against 0.07 s; an earlier
  round had the files at 2.5–3.0 s). After that, a clip comes from the
  nearby copy as fast as from the files, and once it's on the iPad, from
  neither. The copy is per data center: from the Mac, requests split between
  two (the `cf-ray` header's last part), so a second load found only about
  half there. Alex tried the app on R2 at its slowest and found it "feels
  the same" (2026-12-11).
- **Check:** after `npm run build`, `find dist -type f | wc -l` is a few
  dozen, none `.m4a`. `password-check.mjs` covers the Worker's side: no clips
  in the build, from the bucket then the copy, 404 for one missing.
  `npm run voice:sync` says "every clip is in the bucket". If a render says
  clips failed to upload, `npx wrangler whoami`, then `npm run voice:sync`.
  The record of what's uploaded is `scripts/voice/.r2-synced.json`
  (git-ignored); if it's lost, `npm run voice:sync -- --all` uploads every
  clip again (about an hour and a half). `wrangler dev` can't start from
  Claude's shell, but `wrangler deploy` and `wrangler r2 …` work.
- **Pitfall:** for a few seconds after a `wrangler deploy`, requests still
  reach the old version. A check of every clip run straight after one found
  75 "missing" that were all there; wait a little before checking a fresh
  deploy.

## Some recorded sounds sound like "a different bot entirely"

*2026-11-23 · VOX-10*

- **Symptom:** Alex's converted sounds are clear, but a few sound like
  another voice from one to the next.
- **Cause:** pitch. The converter has a ceiling, so most converted takes sat
  2–4 semitones under Luna's words (216 Hz), spread over 10 semitones.
- **Fix and check:** `voice-audit/pitchscan.py` to measure, `repitch.py` to
  move each one to her pitch (PSOLA, which keeps the voice's shape), and
  `repitch-check.py` to prove it kept the voice, the vowel and the R.
  Details: `voice-audit/README.md`, "Things learned".
- **Since 2026-11-25 the recordings are off** (VOX-11): the app plays the
  generated sounds again. How to turn them back on:
  `scripts/voice/recorded/README.md`.
