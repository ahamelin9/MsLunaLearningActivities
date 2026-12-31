# Know-how: checking your work

Part of the `know-how` skill (index: `SKILL.md`).
Related: [writing-checks.md](writing-checks.md), [flaky-checks.md](flaky-checks.md), [proving.md](proving.md), [what each design check is for](../luna-design/checks.md).

## How much to test, and when

*2026-12-30 · OPS-27. Alex: "it's like 10 min of building but 40 min of
testing which I dont really like"*

1. **While building:** `npm run check -- --fast` (types and lint, 6 s), and the
   one check of the thing being built, by name: `npm run check -- mochi-play`.
   Look at the screen itself for anything visual.
2. **Once, when the work is done:** `npm run check`, in the background, while
   the review sheet is made. It says how long it expects to take.
3. **When something fails:** fix it, then run `npm run check` again. What
   passed is skipped unless the fix touched it. Don't start over with `--all`.
4. **Before a push:** `npm run check -- --push`. After step 2 there's usually
   little left in it.

- **No screens changed** (docs, skills, a script, the board): no shots and no
  browser checks by hand. `npm run check` picks the few that apply, often none.
- **Shots are for looks.** Before and after shots only for a screen the ticket
  changes, at the sizes it changes.
- **`--all`** only when `vite.config.ts` or a package's version changes, or a
  rule changes everywhere (how many rounds a play has).
- **More testing than building?** Stop and say so: a check to split, or one
  that's woken for nothing, comes first ([Keeping it quick](#keeping-it-quick)).

## `npm run check`: the one command

*2026-11-30 · OPS-15*

```bash
npm run check                         # types and lint, plus the checks for what git diff shows
npm run check -- --which              # what that would run, and about how long, without running it
npm run check -- --fast               # types and lint only
npm run check -- gate perch           # the quick checks plus these (part of a name will do)
npm run check -- src/components/kit/Luna   # the quick checks plus what that path wakes
npm run check -- --push               # before a push: everything not pushed yet, slow checks too
npm run check -- --all                # every check, whatever changed or passed (rarely needed)
npm run check -- --shots              # also every screen at the four iPads (ui:shots, label "check")
npm run check -- --list               # every check, what wakes it, and how to run it by hand
npm run check -- --port 5198          # a second chat at the same time
```

`scripts/check.mjs` holds it, with the table of checks (`CHECKS`) at its top:
the one home for which paths wake which check.

- **Only what changed**, from `git diff` and untracked files. A check's own
  script wakes it, and so does a helper it imports.
- **Never twice on the same files** (OPS-24). Each pass is kept in
  `node_modules/.cache/luna-check.json` with a fingerprint of the files that
  wake the check. A failure is never skipped; one named by hand always runs.
- **One game changed, one game checked** (OPS-26). A row marked `perGame` gets
  only the games whose files changed: `header-title-check[HideAndSeek]`.
- **One story added, one story checked** (OPS-27). `fit-check` keeps a mark for
  each round, story and passage that fit, in `node_modules/.cache/luna-fit/`,
  until how they're drawn changes. It opens each once and measures it at all
  four iPads by resizing. A page that reloads under load ("detached Frame")
  is measured once more, not failed (BUG-39).
- **`record-check` starts its own Vite** (port 5260 up) with an empty takes
  folder (`LUNA_TAKES_DIR`), so Alex's recordings are never touched; it
  compares them before and after (BUG-39).
- **Side by side, up to the cores** (OPS-26): types, lint and the no-browser
  checks first, then the browser checks, longest first, on one Vite on 5199.
  Never 5173, Alex's. If 5199 is taken it stops and says so.
- **A new package** runs only the checks of the files that use it and the
  `perGame` ones. A changed version, or `vite.config.ts`, wakes everything.
- **Quiet:** one summary line, then only what failed, with its log's path.
  Anything over 2 minutes is named (⏱).
- **After a subagent ran it**, don't rerun it all: name the area.

Some checks take options the runner leaves at their defaults: `layout-audit.mjs
5199 2` (2nd grade; `sizes=phone`), `treasure-check.cjs` with `GRADE=1` or `2`,
`audio-engine-check.mjs 5199 browser=firefox`, `fit-check.mjs only=<words>`.
Run those by hand when a change needs them. Not in the table:
`speech-check.cjs` (a template to copy), the `*-shot.mjs` and other helpers,
the Python list checks, and the luna-board mod's test (`claude plugin test
.claude/mods/luna-board`).

## Adding a check

1. Write it in this folder: one ✅ or ❌ line a step, exit 1 on any ❌, the port
   a bare number (default 5199). Copy a close one, and use the helpers:
   `library.mjs` (open a lesson or game), `plays.mjs` (short plays, `only=`),
   `side-by-side.mjs` (parts at once), `fit-measure.mjs` (does it fit).
2. Watch it fail once with the feature off ([proving.md](proving.md)).
3. Add its row to `CHECKS`, with **every path that can change its answer**. A
   path left out means a skipped check: `practice-check` didn't list the
   lessons' data, and CUR-13a's longer lessons broke it unseen.
4. `npm run check -- <its name>`, and keep it under 2 minutes, as below.

## What stops a new thing undoing this

*2026-12-30 · OPS-28. Alex: "ensure when we add things it doesn't mess up the
great work you did today"*

`npm run check` fails, in about a second, and names the fix:

| You add… | It fails when… | By |
|---|---|---|
| a file in `src` | no check watches it | `table-check` |
| a game | it has no browser check of its own, or isn't on the app map | `table-check`, `know-check` |
| content for a game, or for the word bank | the checks of what uses it don't watch it | `table-check` |
| a check | it has no row, or its row's path is gone | `table-check` |
| a skill, a doc, an entry | it's over 300 lines, unlinked, or names a file that's gone | `know-check` |
| a line to `CLAUDE.md` | it's over 100 lines, as every session loads it | `know-check` |
| a hook | it doesn't run, or `.claude/settings.json` never runs it (a broken hook only goes quiet) | `know-check` |

And it **warns** (⏱) when a check runs over 2 minutes, or takes half as long
again as last time. Do something about it in the same ticket: fix it, or log a
ticket if it isn't yours. What `table-check` can't see is a check that uses a
shared file its row leaves out, so step 3 above still counts.

- **Why it exists:** Story Corner's later stories are in `src/data/stories.ts`,
  and neither `story-check` nor the fit check listed it: a new story there was
  skipped in silence. The first lessons, in `readingCurriculum.ts`, the same.

## Keeping it quick

*2026-12-29 · OPS-26, OPS-27. Alex: "I thought we have fixed it a few times now
but it seems to get clunky again after a bit when we add something new"*

What made it slow each time, and what stops it:

| It grows with… | So a check… |
|---|---|
| every game | that opens them all takes `games=<folders>` and is marked `perGame` |
| every lesson, story or passage | keeps a mark for each one that passed (`fit-check`, `seen=`) |
| every iPad size | opens a screen once and resizes it, never once a size (`header-title-check`: 122 s to 61, the same readings) |
| 20 rounds a play | plays 3 to 5 (`shortPlays` in `plays.mjs`); 20 only where the 20 is what's checked |
| its own steps, in a row | over 2 minutes runs its parts at once (`side-by-side.mjs`), or is split into rows (`only=`) |
| real waiting | moves the clock (`voice:audit` jumps to the next timer; [Testing time](writing-checks.md)) |

- **Several pages or Chromes at once?** Give the row its `cores`: the CPU time
  of its process tree over its time, run alone. Past the Mac's cores everything
  crawls, and some fail for no reason.
- **Editing a script runs its check again**, and a helper every check uses
  (`library.mjs`) runs them all: put a new helper in a file of its own.
- **Time it alone before speeding it up.** The slowest in a run is often only
  waiting for a core. A voice render beside a run slows both: render first.
- **Faster must still catch it.** Run the old and the new on something broken
  on purpose, and compare what each names.
- **Parts at once make the Mac busier**, so a reading of something short can
  start late: `timer-check` caught 0.2 s of Luna's one-second line. Open the
  game again and read that (`whileAsking`); don't loosen what it asks for.
- **Never pass or fail by luck:** `timer-check` tapped the first cookie and
  hoped it was wrong. Read the answer, or go on to the next round.
- **Can't be under 2 minutes without checking less?** Give its row `mayTake`
  and say why. A warning that comes every time stops being read.
- **`voice:audit`** (16 s) fails on a line with no clip. A clip taken out and
  not named may be one nothing says any more, about 1 in 7 in the index: check
  that the audit asks for it before calling it a hole.
