---
name: away-mode
description: How to work Ms. Luna's board on your own for a long stretch, when Alex says "auto mode", "away mode", "keep going until the limit" or "go until the session limit". Use it whenever he hands over and steps away, and when he checks back in ("what's waiting on me?", "any blockers?").
---

# Away mode: working the board while Alex is away

<!-- contents: npm run know -- --index -->
[Ticket by ticket](#ticket-by-ticket) · [Subagents: a long run on less context](#subagents-a-long-run-on-less-context) · [When he checks in](#when-he-checks-in) · [Starting a run, and ending one](#starting-a-run-and-ending-one)
<!-- /contents -->

Alex hands over for long stretches and wants as many tickets as possible done
properly, reviewable and committable in one go when he's back. This is how.
The `backlog`, `luna-design` and `wrap-up` skills hold the details; this is
the order of things.

## Ticket by ticket

1. **Pick** the next ticket from **Now / Next** (`backlog` skill). Skip one
   that needs his OK before it starts (a primitive change, new words or
   content without an OKed sample, a "decide here" with no pick).
2. **Run its full process** (CLAUDE.md, "How a ticket goes"): read it against
   the code, before shots, build from the kit and the roles, checks, after
   shots, a review sheet. If the How is wrong or the ticket turns out L,
   write the proposal on the ticket (a recommendation each) and move on.
3. **Prove it:** reproduce a bug before fixing it, and watch each new check
   fail with the fix off ([proving.md](../know-how/proving.md), "Prove the
   check can fail", and its zsh pitfall when swapping files).
4. **Never commit** on the Mac (`git-hands-off`). Set the ticket **Blocked**
   "waits for Alex's OK" (one In progress at a time), and add its section to
   `screenshots/review/HANDOVER.md`: what's built, Complete when ✅/❌/⏳,
   his call, the exact `git add` and message. Keep the "where things stand"
   block at the top current, so a session that ends mid-ticket leaves a clear
   state. While a voice render runs, that block opens with "don't commit yet"
   and says why: run 7's commit caught one a quarter done, and needed a second.
5. **Wrap up** with the `wrap-up` checklist before the next ticket: the
   ticket's notes and Now/Next, every learning routed (memory, know-how,
   `docs/design-system/`, a skill), stale notes fixed, the voice queue.
6. **Log what you find** on the way as new tickets, never extra building.

## Subagents: a long run on less context

Alex (2026-11-30): use subagents where they save context, tokens or money,
so a run lasts longer. Run 11 worked this way:

- **One background subagent per ticket** builds it, start to finish: before
  shots, the build, the checks (`layout-audit` in the background), after
  shots, review sheets, and a short report with its `git add` and message.
  Its brief names the ticket's section, its own port (5198, then 5197; never
  5173 or 5199), a time budget, the files another subagent is in, and the
  rules: no git writes, nothing in `kanban/` or `HANDOVER*.md`.
- **The main chat stays light:** it reads the report, looks at the review
  sheets, reruns the ticket's checks on 5199 (`npm run check -- <names>`),
  then does the board, the ticket's notes, the handover and know-how.
- **Two at once** only when their files don't overlap. When two tickets
  must touch the same files, they share one commit (DES-33 and BUG-37).
- **A small ticket that only touches a check** is quicker done in the main
  chat while a subagent runs (BUG-36). A proof that needs `src` changed goes
  through a Vite config outside the repo (know-how, `writing-checks.md`), so the
  subagent's server never sees it.
- **Several tickets that share files at once** (the 3rd & 4th grade and its
  three games, 2026-12-01):
  - One builder owns each shared piece. GAME-13a built the start-screen
    choice and the level save for all three games.
  - The others build in their own folders, then wait for its note.
  - A file every builder adds to (`games/index.ts`, `luna.ts`, the voice
    inventory and audit, `check.mjs`) takes one Edit from each, re-read and
    retried if it changed.
  - A browser check can fail on another builder's half-saved file. Rerun it
    before believing the failure.
- **A usage limit stops them mid-ticket.** Their work and their Vites stay,
  and one may still be serving a broken copy for a "can it fail" proof.
  - Stop the leftover Vites first (`lsof -iTCP:<port> -sTCP:LISTEN` on their
    ports).
  - Then resume each with SendMessage, not a new agent, saying what to check
    and rerun.
  - Until it reports, the handover's top block says its files are
    half-built.

## When he checks in

- Finish the current step, note where the ticket stands, then give **one
  numbered list** of everything waiting on him, grouped: built and needing
  only his OK; decisions before building; only he can do (a device check, a
  commit). Each line ends with your pick in **bold**. He answers by number.
- Write each answer onto its ticket ("Decided (Alex, date)"), and when he says
  "pushed!", close out the Blocked ones (`backlog` skill), then carry on.

## Starting a run, and ending one

- A new run starts a fresh `HANDOVER.md` (the old one kept as
  `HANDOVER-runN.md`) with the close-out commit for anything he OKed at the
  top.
- At the end, or when he's back: what's done, what's waiting, the commits.
