---
name: wrap-up
description: Where Ms. Luna learnings go, and the end-of-session wrap-up so nothing learned is lost. Use when Alex says "wrap up", "that's it for today", "save what we learned", "don't lose this", or asks where a learning, decision, preference or script belongs (memory, a skill, the backlog, or the docs).
---

# Wrap-up: where learnings go

<!-- contents: npm run know -- --index -->
[Where each kind of learning goes](#where-each-kind-of-learning-goes) · [End-of-session checklist](#end-of-session-checklist)
<!-- /contents -->

Every learning has one home. Put it there once, link to it from elsewhere if
needed, and never keep two copies that can drift apart. Before adding, look
for an existing entry (`npm run know -- <words>`) and update it instead.

## Where each kind of learning goes

| What you learned | Where it goes | Example |
|---|---|---|
| How Alex wants to work: a preference, a correction, a "do it this way" | **`CLAUDE.md`**, or the skill for that kind of work, so a cloud session has it too (his rule for every project). **Memory**, type `feedback`, only for what's personal: the repo is public | "Testing never takes longer than building" |
| Who Alex or the teacher is, or what they like | **Memory**, type `user` or `project` | The teacher's favourite flower is a red rose |
| A link to something outside the repo | **Memory**, type `reference`, plus the skill that uses it | The style sample canvas URL |
| Progress, a decision or a new idea for a ticket | **`kanban/`** through the `backlog` skill: the ticket's section in `kanban/epics/<EPIC>.md`, status and Now/Next in `kanban/README.md` | "Teacher (2026-10-09): no rainbow" on DES-2 |
| A problem that took troubleshooting: symptom, cause, fix, check | **`know-how` skill**, the topic file it fits, then `npm run know -- --index` | Luna sounds like the browser voice |
| A design decision, rule or standard | **`docs/design-system/`**: the decision in `decisions.md`, the rule in its topic doc (never a value; values live in `src/styles/tokens/`) | Moon gold is the only off-palette colour |
| How Claude does design work (a recipe, a step) | **`luna-design` skill** | How to add a kit component |
| A process we will repeat | **A skill**: a section in the closest one, or a new skill if none fits (a row in `CLAUDE.md`; `npm run know -- --check` names what's missing) | This wrap-up |
| A reusable script | **Next to the skill that uses it**, never the scratchpad (it's deleted after the session) | `luna-design/prototype/gen.py` |
| What changed today, for the teacher | **`app-updates` skill** (`/app-updates`) | The end-of-day note for Apple Notes |
| A new folder, game or kind of change, or a file that moved | **`app-map` skill**: one line on its map | `HideAndSeek` is Mochi's Hide & Seek |
| Something the code or git history already says | **Nowhere**: don't save it | How a function works |
| Something that only mattered in this conversation | **Nowhere** | A typo fixed along the way |

**Memory or a skill?** Memory lives on Alex's Mac alone, so a cloud session
never sees it: it holds personal facts and pointers. A skill goes wherever the
repo goes, is loaded when its topic comes up, and holds the long version:
steps, tables, scripts. When both are needed, the memory is one line that
points to the skill (see `voice-reload-after-render` in memory).

**Memory files:** `~/.claude/projects/-Users-alex-Random-Projects-MsLunaLearningActivities/memory/`.
One fact per file, with frontmatter (`name`, `description`, `metadata.type`),
and a one-line pointer in `MEMORY.md`. Link related memories with `[[name]]`.
Convert relative dates ("tomorrow") to real ones.

## End-of-session checklist

1. **Tickets:** with the `backlog` skill, add progress notes and decisions to the tickets you touched, set the right status (Blocked with a reason if waiting), and refresh **Now / Next**.
2. **Learnings:** go back through the session and route each one with the table above. Look for these in particular:
   - Alex's corrections and preferences, and anything he said "from now on" about;
   - the teacher's feedback and tastes;
   - anything that took more than one try to get right (that's a `know-how` entry);
   - scripts still in the scratchpad.
3. **Stale notes:** fix or delete memory or skill text that today proved wrong, such as "X is next" when it no longer is.
4. **Commit message:** plain sentences saying what changed (`CLAUDE.md`). On Alex's Mac he runs git himself (never run add, commit, push or branch); in a cloud session Claude commits and pushes on his OK. The backlog skill's **Git** section has both.
5. **Voice queue:** say whether any lines wait in the `voice-queue` skill for the next session on the Mac.
6. **Teacher note (optional):** offer `/app-updates` if something changed that she'd notice.
7. **Report:** a short list of what went where, so Alex can check it.
