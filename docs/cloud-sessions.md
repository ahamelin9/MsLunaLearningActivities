# Working from a Claude Code cloud session

Ms. Luna is meant to be workable from a Claude Code cloud session
(claude.ai/code) in the same way as from the desktop app on Alex's Mac. OPS-10
(2026-10-17) laid the groundwork, and since OPS-27 (2026-12-30) a session sets
itself up. No cloud session has run yet: the first one goes through the list at
the end (OPS-11). A cloud session starts from what's on GitHub, so this page
lists what it needs and what works differently there.

## What a cloud session gets from the repo

Everything committed: the skills (`.claude/skills/`), the hooks
(`.claude/settings.json`: the backlog guard, the agenda, the design checks),
the backlog (`kanban/`), the design docs, every script and check, the rendered
voice clips (`public/voice/`), the fonts, and the round 2 boards as pictures
(`.claude/skills/luna-design/prototype/shots/`).

Not from the repo: anything only on the Mac. That's the desktop app's
signed-in browser, the `/board` pane, Alex's dev server on port 5173, and
`~/.claude` on the Mac, which holds Claude's notes (how Alex works, the
teacher's tastes) and Alex's own `CLAUDE.md`. The notes stay private, since the
repo is public, so what a session must know is in the repo's `CLAUDE.md`.

## How a session gets ready

`scripts/cloud/session-start.sh`, a SessionStart hook, runs as each cloud
session starts and does nothing on the Mac. It installs the packages (again
only when `package-lock.json` changes) and an emoji font (without it, the
emoji the games use are empty boxes in the shots), then tells Claude what's
ready and what's missing. Its log is `/tmp/luna-cloud-setup.log`.

Chrome comes with the cloud's image. `scripts/chrome-path.cjs` starts it
through `scripts/cloud/chrome.sh`, which adds the `--no-sandbox` it needs there.

**Alex, once, in the environment's settings on claude.ai/code:**
- **Setup script:** none needed.
- **Network access:** the default list covers the packages, the font and
  GitHub. To render Luna's voice there too, also allow `huggingface.co` and
  `us.aws.cdn.hf.co`, which it sends the voice model's file from (about 325
  MB); both were allowed on 2027-01-01. Without them, new lines wait in the
  voice queue for the Mac.

## What works differently in the cloud

| What | On the Mac (desktop app) | In a cloud session |
|---|---|---|
| Git | Alex runs it; Claude hands over `git add <paths>` and messages | Claude commits (code, then close-out) and pushes only on Alex's OK; the backlog skill's **Git** section |
| Which one am I in? | the agenda's "Session:" line says "on Alex's Mac" | it says "a cloud session" |
| Chrome | the Mac's Chrome | the image's Chrome, through `scripts/cloud/chrome.sh` |
| Screenshots | `npm run ui:shots` | the same, but its pixels never match the Mac's: take a `--diff`'s "before" and "after" in the same session |
| The boards | the pictures in `prototype/shots/`, or the canvas in the desktop app's browser | the pictures in `prototype/shots/` only |
| Review sheets | sent with SendUserFile, shown in the app | SendUserFile where the session has it; otherwise published as a private Artifact and the link given |
| New voice lines | `npm run voice:render`, which also uploads them to R2 for the live site | `NODE_USE_ENV_PROXY=1 npm run voice:render -- --no-sync` (without the variable, Node doesn't go through the cloud's proxy and can't reach the model; it worked on 2027-01-01) if huggingface.co is reachable (Wrangler isn't signed in here, so `npm run voice:sync` waits in the `voice-queue` skill for the Mac, before the push); otherwise the lines are logged there, the ticket left `Blocked`, and rendered on the Mac next |
| Trying the app | `npm run dev`, open http://localhost:5173 | not possible; look at the review sheets, and pull on the Mac to try it |
| The `/board` pane | yes | no: `kanban/README.md` and the agenda line instead |

## The first cloud session (OPS-11, parked)

1. The start says "Cloud session ready", with the packages and Chrome found, and
   the agenda says "a cloud session". `npm run check -- --fast` and
   `npm run build` pass.
2. With Vite on 5199 (`node_modules/.bin/vite --port 5199 --strictPort`, in
   the background), `node .claude/skills/know-how/kit-check.mjs` passes.
3. `npm run ui:shots -- --label cloud` runs, and the emoji in the game shots
   are drawn.
4. A review sheet from those shots (`node .claude/skills/know-how/review-sheet.mjs`)
   reaches Alex. Note which way worked in this page's table.
5. `npm run voice:render` with nothing new to render: does it reach the
   model? Note it here too.
6. OPS-11's close-out is committed and pushed by the rules in the backlog
   skill's **Git** section, after Alex's OK.
