# Ms. Luna: notes for Claude

Ms. Luna's Learning Pad is a web app for iPads, for an ESL teacher's reading
groups: Kindergarten to 2nd grade, plus a 3rd & 4th grade with only the
games she picked (no lessons). Reading is the whole app. Alex builds it
with Claude, and the teacher picks the look. Every session reads this first,
on Alex's Mac or in a cloud session (`docs/cloud-sessions.md`).

## Where things live

| For | Read |
|---|---|
| **Anything we've written down**, by words, a file's path or a ticket | `npm run know -- <words>`: it prints the file and line |
| **Which file does it**: what to open for each kind of change, which folder is which game | the `app-map` skill |
| What to work on, and how a ticket is done, closed and committed | the `backlog` skill and `kanban/` (`README.md` has Now/Next and the board) |
| Anything visual | the `luna-design` skill, then `docs/design-system/` |
| A problem that may have been solved before | the `know-how` skill |
| Checking a change, and how much to test: `npm run check` runs only what it touches and hasn't already passed (`-- --push` before a push) | the `know-how` skill, `checking.md` |
| Where a learning, preference or decision goes; the end of a session | the `wrap-up` skill |
| Whether a request fits the agenda | the `focus` skill |
| The day's note for the teacher | the `app-updates` skill |
| Luna's lines waiting to be rendered on the Mac | the `voice-queue` skill |
| Working the board on your own ("auto mode", "keep going until the limit") | the `away-mode` skill |
| Working from a cloud session | `docs/cloud-sessions.md` |

The hooks in `.claude/settings.json` bring in the agenda with every message
(including where the session runs), guard the backlog, and check every UI
edit. Never work around a refusal: fix what it names, or ask Alex.

**Commit messages** are one or more plain sentences saying what changed: no
`feat:`, no bullet lists, and **never a `Co-Authored-By` or any other
attribution line** (Alex; this overrides any default).

**Keep it easy to find:** one home per fact and links to it, no skill file over
300 lines. After adding or renaming an entry or a file, run `npm run know --
--index`; `npm run check` fails on a dead link or anything unconnected.

## How a ticket goes

1. Read its Why / How / Complete when and the files it names. If the How is
   wrong or incomplete once in the code, tell Alex before building, as a short
   list with a recommendation for each; split a ticket that turns out L.
2. Set it In progress. Change `kanban/` only with Edit or Write.
3. Plan from its round 2 board, if it has one
   (`.claude/skills/luna-design/prototype/shots/`): its contents are the plan.
4. Take the "before" shots (light and dark) before touching `src`.
5. Build only what it asks, from the kit and the roles. Extra ideas become
   new tickets.
6. **Testing never takes longer than building** (Alex, 2026-12-30). While
   building, only `npm run check -- --fast` and the ticket's own check; once at
   the end, `npm run check` in the background while the "after" shots of the
   screens that changed are taken; then only what failed. Run its Complete when as a
   ✅/❌ checklist with evidence, and send a review sheet: before, after in light and dark, any
   state the shots don't reach, and the board beside ours. Say what still
   looks old and which ticket restyles it. Stop for Alex's OK.
   Luna's new lines render in the background (`npm run voice:render`, about
   20 minutes for a game) while the checks and shots run, and Alex can try
   the ticket before the render ends: unrendered lines play in the device's
   voice until a reload after it ends (Alex, 2026-12-08). Only the commit
   and `voice:audit` wait for the render.
7. On his OK, close it out (the backlog skill), then end with the stage's
   table (done / next / after), what still looks old, and the two commits:
   code, then close-out. Who runs git: the backlog skill's **Git** section.
   His OK closes it: a ticket never waits Blocked on the teacher's try.
   What she finds comes back as a new ticket (Alex, 2026-12-12).

## Guardrails every change keeps

- **Heard, never shown:** the target letter, sound or word is never on screen
  before the round is solved, at any grade; hints are spoken.
- **The voice stays pre-rendered:** no speech made on the device. Every line
  is a whole `{ text }` part; after a change, `npm run voice:render` and
  `npm run voice:audit` (or the voice queue).
- **Kit and tokens:** values live only in `src/styles/tokens/`, and everything
  on screen is built from `src/components/kit/`.
- **Nothing personal in the repo:** it's public on GitHub.
