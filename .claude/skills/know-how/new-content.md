# Know-how: adding a game or content

Part of the `know-how` skill (index: `SKILL.md`).
Related: [content.md](content.md), [checking.md](checking.md), [voice.md](voice.md).

## How new content is written

- **Simple, concrete and kind,** set in Ms. Luna's world, and true to everyday
  sense: a kitten likes warm milk, not a puppy. Read each line as a grown-up
  would, not only against the checks.
- **American English,** in words and pictures (a football is 🏈). A picture
  matches its word exactly, and two that look alike (jet and plane) are never on
  one screen: add the pair to `LOOK_ALIKE` in `engine/distractors.ts`.
- **A statement about a passage** says it in other words, never copied. A wrong
  answer is the same kind of thing, but false; a blank lists every other word
  that would be true too (`alsoFits`).
- **Large sets, kept as data,** so more can be added without touching the game,
  with the content checks covering each new item by themselves.
- **One sample a grade first,** for Alex's OK, before a whole new kind of set.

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
  - its line on the `app-map` skill's list of games (`know-check` fails without);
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
