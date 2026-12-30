# Know-how: Luna's voice and her clips

Part of the `know-how` skill (index: `SKILL.md`).
Related: [voice-recording.md](voice-recording.md), [proving.md](proving.md), [new-content.md](new-content.md), [voice-audit/README.md](voice-audit/README.md), [voice-queue skill](../voice-queue/SKILL.md).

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

  Then run `npm run voice:audit`. In a browser check ([proving.md](proving.md)), any line that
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

  To measure a pause, use the timed browser check ([proving.md](proving.md)): the gap between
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

## A voice render stopped part way starts over

*2026-11-21 · CUR-27*

- **Symptom:** `voice:render` was stopped at 900 of 6,486 clips to take in a
  few more lines; the next run needed 6,516.
- **Cause:** `scripts/voice/render.mjs` writes `.fingerprints.json`, its
  record of what's rendered, only at the end, so a stopped run keeps nothing.
- **Fix:** don't stop a long render for a late change: let it finish, then
  render again for the few new lines (a short run).
