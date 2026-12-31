---
name: luna-design
description: Ms. Luna's design system. Read it before any UI work (styles, SCSS, components, screens, games, lessons, colours, type, spacing, motion, light and dark, Luna, the milestone moon, squishies). It holds the hard rules and step-by-step recipes for using a colour or value, adding a kit component, building or restyling a screen, and handling something that doesn't fit, and it points into docs/design-system/, the written standards. Also the archive of the round 2 prototype the teacher approved.
---

# Ms. Luna design system

<!-- contents: npm run know -- --index -->
[Start here](#start-here) · [The hard rules](#the-hard-rules) · [Recipes](#recipes) · [Who decides, and where learnings go](#who-decides-and-where-learnings-go) · [The approved prototype (archived)](#the-approved-prototype-archived)
<!-- /contents -->

Read this before touching anything visual. The standards live in
`docs/design-system/`, one explanation for people and Claude alike. This skill
is how Claude works with them. Never copy values or rules from the docs into
here; link to them.

> Every screen is on the kit and the tokens, in the round 2 look the teacher
> approved (2026-10-10). The design check is strict: one raw value anywhere in
> `src` fails lint. Status per area is in `docs/design-system/README.md`. If a
> piece isn't built yet, follow the ticket that builds it, and don't invent a
> stand-in.

## Start here

1. `docs/design-system/README.md`, the map: the layers, where every file lives,
   status per area.
2. The topic doc for the job. Each opens with `## Rules`:

   | Job | Doc |
   |---|---|
   | Choosing a colour, light/dark, an illustration | `colour.md` |
   | Type, space, corners, shadows, touch, motion, layout | `foundations.md` |
   | Using, building or changing a kit component | `components.md` |
   | Building or restyling a page, game or lesson | `screens.md` |
   | Something new, or something that doesn't fit | `fitting-in.md` |
   | Who decided what, and why | `decisions.md` |

3. The ticket's Why / How / Complete when (`kanban/epics/DES.md`).

A hook (DES-25) shows the right `## Rules` the first time a UI file in an area
is edited in a session (see "When a hook speaks"). Read the doc anyway when the
job is bigger than one edit.

## The hard rules

1. **Values live only in the token files** (`src/styles/tokens/`). No hex,
   `rgb()`, px, ms or easing typed anywhere else. Raw colours exist only in
   `_primitives.scss` and `_illustration.scss`.
2. **Roles, not colours.** Pick a role by its job (`var(--card)`), and every
   role has a light and a dark value. Illustrations use `--illo-*` through
   classes.
3. **Kit first.** Every button, card, chip and answer is a kit component, and
   answer buttons are always `Choice`. A pattern used twice belongs in the kit.
4. **Own folder, CSS modules, `data-state`.** Each page, game, lesson and kit
   component sits in its own folder with its `.module.scss`. States are
   attributes, never class names built from strings. `@keyframes` live only in
   `src/styles/motion/`.
5. **Doesn't fit? Use the ladder** in `fitting-in.md`: reuse, then a component
   token, then a role (Alex's OK), then a primitive (Alex's OK, and the
   teacher's if the look changes), then a marked exception. Never leave a
   silent exception.

Plus the backlog's guardrails: heard, never shown; voice stays pre-rendered;
build only what the ticket asks.

## Recipes

### Use a colour, size or duration
1. Find the role or token by its job (`colour.md`, `foundations.md`). The Kit
   page shows them all (`npm run dev`, `/?kit`).
2. Write `var(--role)`. In a kit component, map it through a component token at
   the top of the module.
3. Nothing fits? Go to "Handle something that doesn't fit".

### Add a role or a primitive
1. Only after reuse and component tokens fail (`fitting-in.md`).
2. Ask Alex first, with the job it does and why no existing role fits. For a
   primitive that changes the look, Alex asks the teacher.
3. A role goes in `_roles.scss` with a light **and** a dark value, a comment
   saying its job, and its text pairs if it carries text.
4. `npm run lint` checks the build and contrast in both modes. After changing
   a value the round 2 boards use, run
   `node .claude/skills/luna-design/prototype/tokens-check.mjs "$PWD"` too: a
   gap means the token no longer matches what the teacher approved.
5. Add a line to `docs/design-system/decisions.md`, and the role to the table in
   `colour.md`.

### Add a kit component
Follow "Adding a component" in `components.md`:
1. Make the folder with `<Name>.tsx` (with its header comment),
   `.module.scss` (tokens first) and `.kit.tsx` (every state, laid out with
   `Specimens`/`Specimen` from `src/dev/KitPage/Specimen.tsx`; a pressed
   state is held with `data-state="pressed"`).
2. Export it from `kit/index.ts`.
3. Check it on the Kit page in light and dark, then run `npm run lint`.
   Add its behaviour (taps, motion, reduced motion) to
   `.claude/skills/know-how/kit-check.mjs`, and watch a check fail once.
4. Add it to the table in `components.md`.

A new state or variant on an existing component follows steps 3 and 4: a
specimen on its Kit page, a `kit-check.mjs` line that fails with the style off,
and its row in `components.md`. Check what a screen puts inside it (a slot, a
picture) in the new state too: DES-9c's picked Tile first turned its picture's
ink to the action ink, and the K on Grade Select all but vanished.

### Build or restyle a screen
Follow `screens.md`:
1. `npm run ui:shots -- --label before`.
2. Build from the kit, with roles and the space scale only, in the screen's own
   folder.
3. `npm run lint` should pass. The design check is strict (no baseline since
   DES-24), so any raw value left in the screen fails it.
4. `npm run ui:shots -- --label after`. Compare it with the board (style sample,
   page "Round 2 · Teacher's picks") in light and dark.
5. Get Alex's OK on a review sheet (before, after light, after dark, plus any
   state the shots don't reach, **plus the board's shot in light and dark
   beside ours** when there is one), made with
   `node .claude/skills/know-how/review-sheet.mjs <spec.json> screenshots/review/<ticket>-<screen>.png`.
   Send it with SendUserFile. In a cloud session without it, publish the
   sheet as a private Artifact and give Alex the link (`docs/cloud-sessions.md`).
   Then update the area's row on the map.

**A big redraw is reviewed on a page first** (a set of pictures, a character):
a private Artifact with the old drawing, an arrow and ours, in the design
system's colours. Only the ones Alex OKs go into the app, so nothing is
half-replaced while he decides.

**Compare with the board at the start and at the end** (Alex, 2026-10-12): plan
from its picture in `prototype/shots/`, and show it beside ours in the review
sheet. How, and shooting one afresh: [boards.md](boards.md).

For a pure refactor, `npm run ui:shots -- --diff before after` must show 0
changed screens.

### Handle something that doesn't fit
1. Go down the ladder in `fitting-in.md` and stop at the first step that works.
2. Steps 3 to 5 wait for Alex's OK. Ask, with a one-line proposal.
3. An exception gets `design-exception(<ticket ID>): why` on or just above the
   line, and a line in `decisions.md` if it's permanent.
4. If the idea is bigger than the current ticket, log it as a new ticket instead
   of building it.

### Check your work
`npm run lint` for values, roles and contrast, then `npm run check` once the
work is done (it picks the browser checks). Which check answers which
question, and the ones only run by hand: [checks.md](checks.md).

### When a hook speaks
- **Before an edit** (`design-guide.mjs`, DES-25): the first edit in an area
  each session is refused once, with the area's `## Rules` as the reason (plus
  the ladder for tokens, the Illustrations section for drawn things). Read
  them, then make the edit again, following them; it goes through. Later edits
  in the area get one reminder line. Areas: tokens (all of `src/styles/`
  except motion), motion, kit, screens
  (everything else in `src`), and illustrations on top (`_illustration.scss`,
  `LunaOwl`, kit `Luna`, `MilestoneMoon`, `Squishy`). After changing the hook,
  a doc's headings or the folders, run
  `node .claude/skills/luna-design/guide-check.mjs "$PWD"`.
- **After an edit** (`design-check-file.mjs`, DES-19): it lists every raw
  value or broken rule left in the file, with a fix hint. Fix them in the same
  turn; lint fails until they're gone. Don't add an exception to get past
  them.

## Who decides, and where learnings go

- **The teacher** picks the look, Alex passes her feedback on and sets
  priorities, and Claude proposes and builds.
- **Design decisions** go in `docs/design-system/decisions.md`.
- **How-to steps for Claude** go here, in the recipes above.
- **Problems that took troubleshooting** go in the `know-how` skill.
- **Alex's working preferences** go here or in `CLAUDE.md`; anything personal,
  his or the teacher's, stays in memory, since the repo is public.

The `wrap-up` skill has the full table.

## The approved prototype (archived)

The look the teacher approved on 2026-10-10, frozen: [boards.md](boards.md).
Take no values from it; the token files are the source.
