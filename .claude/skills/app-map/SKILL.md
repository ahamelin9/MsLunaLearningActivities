---
name: app-map
description: Map of Ms. Luna's app - which file does what, which folder is which game, how a tap becomes a round, a sound and a save, and what to change for each kind of request. Read it before changing anything in src/, worker/ or scripts/voice/, or when a request names a screen, game or feature and you need its file.
---

# App map: how Ms. Luna fits together

<!-- contents: npm run know -- --index -->
[To change something, open this](#to-change-something-open-this) · [Which folder is which game](#which-folder-is-which-game) · [The folders](#the-folders) · [From a tap to a round, a sound and a save](#from-a-tap-to-a-round-a-sound-and-a-save) · [Big files: search, don't read](#big-files-search-dont-read)
<!-- /contents -->

Where to go, not how it works: each file opens with a comment saying that, so
read its first 15 lines before the rest. `npm run know -- <path>` gives what's
been learned about a file, and the checks it wakes. `npm run check` fails when
a folder or game is missing from this map, or a path on it is gone.

## To change something, open this

| Asked for | Open | Then |
|---|---|---|
| A word, its picture, a letter | `WORDS`, `LETTERS` in `src/apps/reading/engine/content.ts` | every game and lesson gets it |
| A story for Story Corner | `src/data/stories.ts` (the first ones: `MINI_STORIES` in `content.ts`, where the rules are) | `story-check` |
| A passage for Treasure Path | `PASSAGES` in `content.ts` | `passage-check` |
| A lesson, or its rounds | `src/data/lessons/` by grade; the path and the oldest lessons in `src/data/readingCurriculum.ts` | data only: `src/data/lessonRounds.ts` writes a round from one line |
| A clue Luna gives for a word | `src/data/wordClues.ts` | render |
| 3rd & 4th grade's content | `src/data/grade34/` | each has its own check |
| Which wrong answers come up | `src/apps/reading/engine/distractors.ts` | `distractor-check` |
| What comes up next, and repeats | `src/apps/reading/engine/deck.ts` | `deck-check` |
| Anything Luna says | the game's `lines.ts`, or `src/apps/reading/engine/luna.ts` (`GENERAL`, `PER_GAME`) | render, then `voice:audit` |
| How a word or sound is said | `scripts/voice/lexicon.mjs`, `scripts/voice/phonemes.mjs`, `scripts/voice/overrides.json` | the README's "Phonics sounds", `docs/voice/sound-standard.md` |
| The start page, bar, hints, Next, Again of every game | `src/apps/reading/engine/GameShell/` | wakes most checks: do it in one go |
| The countdown, stars, moon visits | `timer.ts`, `stars.ts`, `milestones.ts` in `src/apps/reading/engine/` | |
| When a lesson opens or counts as learned | `src/apps/reading/engine/practice.ts`, `lessons.ts` | `lesson-order-check` |
| Squishies: kinds, colours, odds | `src/apps/reading/engine/squishies.ts`; drawn by `src/components/kit/Squishy/` | |
| Anything saved | `src/utils/storage.ts`, its shape in `src/types/user.ts` | an older save must still load |
| Teacher's corner, Settings | `src/components/os/SettingsModal/`, with `CheatSheet/` and `WeekWords/` beside it | |
| A new screen, or Back | `src/navigation/` | the `know-how` skill, `navigation.md` |
| The look of anything | `src/components/kit/`, `src/styles/tokens/` | the `luna-design` skill first |
| The site password, how clips are served | `worker/gate.ts` | `docs/site-password.md` |

A whole new game: the README's "The game system", then the `know-how` skill,
`new-content.md`, for every shared place that has to list it.

## Which folder is which game

In `src/apps/reading/games/`, listed for the shelf in `index.ts`. A folder's
name is the code's; the title is what Alex and the teacher call it.

| Folder | On screen | Grades |
|---|---|---|
| `BoatRace` | Boat Race (her favourite; once River Race) | 3–4 |
| `BubbleSounds` | Bubble Sounds | K–2 |
| `CommaTrain` | Comma Train (once Comma Café) | 3–4 |
| `FeedLuna` | Letter Cookies | K–2 |
| `HideAndSeek` | Mochi's Hide & Seek | 1–4 |
| `LetterHunt` | The Letter Jar | K–2 |
| `MemoryMatch` | Luna's Muddled Cards | K–2 |
| `SentenceBakery` | Sentence Bakery | K–2 |
| `StoryTime` | Story Corner | K–2 |
| `TreasureRead` | Treasure Path | K–2 |
| `WhatsMissing` | What's Missing? | K–2 |
| `WordQuest` | Word Quest | 3–4 |

- **The small ones** are one file. **The bigger ones** split the same way:
  `…Start` (its start page), `…HowTo` (the steps), `…End` (its done page),
  `lines.ts` (all Luna says), `rounds.ts` / `race.ts` / `quest.ts` (the rules,
  no React), `save.ts`. A new game copies that; `HideAndSeek` is the newest.
- **Shared pieces** are in `shared/`: the stage, the prompt, how-to timing.
- **A game not ready yet** goes in `src/dev/unfinished.ts`, opened with
  `/?game=<id>`.

## The folders

```
src/
  main.tsx, App.tsx       starts it; the home screen or the app window
  gate.tsx                the password page (gate.html), a page of its own
  navigation/             addresses, and what Back does
  apps/reading/
    ReadingApp.tsx        picks the screen: grade, library, shelf, game, lesson
    pages/                GradeSelect, Hub (the library), Shelf (squishies)
    engine/               the shell and every shared rule and content
    games/                one folder a game
    lessons/              one folder a question type; shared/ picks which
  components/kit/         the pieces every screen is made of
  components/os/          home screen, header, Teacher's corner, trophies
  data/                   the content that isn't in engine/content.ts
  styles/                 tokens, base, motion
  utils/                  voice, sounds, save, theme, full screen
  types/                  shared types; user.ts is the save
  dev/                    /?kit (every kit piece), /?record (the recording page)
  assets/                 nothing the app uses
worker/                   the password, and Luna's clips from R2
scripts/                  check, know, shots, design check, voice, cloud
public/voice/             Luna's rendered clips; thousands, never list them
```

## From a tap to a round, a sound and a save

1. **Open:** the tile's address (`/play/<game>`) → `src/navigation/screens.ts`
   says whether it may open → `ReadingApp.tsx` draws `GameShell` with the
   game's `GameDef` (`src/apps/reading/engine/types.ts`). A lesson becomes a
   `GameDef` too, in `src/apps/reading/engine/lessons.ts`.
2. **Deal:** the shell calls the game's `makeRounds`, which takes items from
   `deck.ts` (nothing repeats until the pool runs out) and wrong answers from
   `distractors.ts`.
3. **Play:** the game's `Play` draws one round and only reports: `api.win()`,
   `api.miss()`, `api.tick()`, `api.say()`. The shell does the rest: Luna,
   hints, the bar, the countdown, "Show me".
4. **Speak:** a line is a list of parts → `src/utils/pronunciation.ts` →
   `voiceKeys.ts` turns each into a file name → `voiceClips.ts` plays it. No
   clip: the browser's voice, and `[voice] not rendered` in the console.
5. **End:** `DoneScreen/` shows the stars and the squishy;
   `src/utils/storage.ts` saves it on the device (`ms_luna_learning_progress_v1`;
   the deck's memory is `ms_luna_seen_v1`). Nothing about a child is sent anywhere.

## Big files: search, don't read

`content.ts`, `src/data/stories.ts`, `src/data/readingCurriculum.ts` and
`GameShell.tsx` run to a thousand lines or more. Find the place first
(`grep -n "<a word from it>" <file>`), then read around it.
