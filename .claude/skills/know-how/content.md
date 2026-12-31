# Know-how: words, answers and what gets dealt

Part of the `know-how` skill (index: `SKILL.md`).
Related: [new-content.md](new-content.md), [round-checks.md](round-checks.md), [games.md](games.md).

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

- **Pitfall, a game that deals spares** (*2026-12-30, OPS-22*): Memory Match
  takes 10 words more than its play, so "hold back the last 20" missed the
  start of the play before, and a spare could come from it too. The deck holds
  back a play and its spares (`A_PLAY + SPARES`), and the game picks spares it
  didn't just deal. It showed in about 1 run of 200, which is why it looked
  random: `deck-check.mjs` is seeded now, and `runs=200 only=memory-match`
  tries many deals.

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
- **Her opening line, at every grade** (*2026-12-30, BUG-38*): any word of the
  lists can be dealt first, so the line holds none of them ("Heart word time!
  Ears ready?"). Everyday words are nearly all on the lists; `sight-check`
  names the ones a new line holds.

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
