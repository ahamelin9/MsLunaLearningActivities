# DES — Design system & layout (Phase 1)

**Goal:** the whole app looks and moves like one product, designed by hand
rather than generic AI-made. The home screen keeps its iPad feel, and the
reading app is boho, modern and animated (see DES-2). Today there are two looks:
- the tablet shell, Settings, Trophies and Grade Select use a generic slate and
  purple style (`src/styles/_variables.scss`) with an emoji owl;
- the reading app uses warm paper, wood and ink
  (`src/apps/reading/engine/_world.scss`) with the illustrated `LunaOwl`.

On top of that:
- 339 hex colours and 241 `rgba()` values are hard-coded across the stylesheets;
- 56 `@keyframes` are spread over 10 files, with no shared timings;
- reduced motion is honoured in only 4 files;
- every style is global, and `games.scss` (997 lines) holds all 8 games.

**How it's built (plan approved by Alex, 2026-10-10):** the written standards live in `docs/design-system/` (DES-2).
- **Tokens:** three token layers in `src/styles/tokens/`:
  - primitives: SCSS only;
  - roles: CSS custom properties, each colour role with a light and a dark value;
  - component tokens: at the top of each kit module.
  - Illustration colours sit in `_illustration.scss`. Raw values live only in these files.
- **Kit and styles:** a component kit in `src/components/kit/`, CSS modules, and one folder per page, game and lesson under `src/apps/<app>/`.
- **Checks:**
  - a design check and a contrast check in `npm run lint`, with a baseline that may only shrink;
  - hooks that bring in the standards before a UI edit and check the file after it (DES-25, DES-19);
  - a dev-only Kit page showing every token and component in both modes (DES-20).
- **Order:**
  1. structure first, as pure refactors proven identical by a pixel diff (DES-18a–e);
  2. then tokens, the checks, type and motion, and the kit;
  3. then each area restyled onto the kit and roles;
  4. DES-24 retires the legacy styles.

**The epic is done when:**
- every screen uses the shared tokens, components and motion, and looks right at the four target sizes (DES-10);
- the design check passes with no baseline, and contrast passes in both modes (DES-24).

## Order to finish the epic

Work top to bottom, one ticket at a time. Every ticket's `needs:` comes earlier
in the list. Tickets on the same line can go in either order. Two tickets from
other epics are pulled in because DES tickets need them; they're marked
**(pulled in)**. The board lists tickets by priority; this is the order to do
them in.

| # | Stage | Tickets | What you have at the end |
|---|---|---|---|
| 1 | Guardrails | DES-25 (done 2026-10-10) | Claude gets the right standards before any UI edit; people get a pre-commit check |
| 2 | Structure (pure refactors, nothing looks different) | DES-18a–e (done 2026-10-11) | Screenshots you can compare; one folder per page, game and lesson; CSS modules; `games.scss` gone |
| 3 | Foundations | DES-3 → DES-19 → DES-20 → DES-4 → DES-5 → DES-6 (done 2026-10-11) | Tokens in light and dark; lint enforces the rules after every edit; the Kit page; Andika and Fraunces offline; shared motion; reduced motion |
| 4 | The kit | DES-7a, DES-7b, DES-7c (done 2026-10-11) | Every kit component on the Kit page in every state |
| 5 | Frame and shell | DES-8, DES-10, DES-15 (done 2026-10-11), DES-9a, DES-9b, DES-9c, DES-12 (done 2026-10-12) | One header, the layout grid, the new Luna (moved here from Stage 4, Alex 2026-10-11), the restyled home, Settings, trophies and Grade Select; one Luna per screen |
| 6 | The library | DES-21 → **PRG-7 (pulled in)** → DES-13 (done 2026-10-12) | The library as on the board: lessons in order, one bar |
| 7 | Play | DES-22a (done 2026-10-12) → DES-22d (done 2026-10-13) → DES-11 (done 2026-10-17) → DES-22b, DES-22c → DES-23 (done 2026-10-18) | GameShell (start, stage, perch and the done screen), all 8 games and all 8 lesson types on the kit, with one right/wrong language |
| 8 | The design system is done | DES-24 (done 2026-10-18) | Legacy styles deleted; the check runs strict with no baseline |
| 9 | What's left of the epic | **SET-1 (pulled in, done 2026-10-18)** → DES-16, then DES-17, then DES-14 | Light/dark follows the iPad with a grown-up choice; the milestone moon; real cookies |

**Notes on the order:**
- **Why structure comes before tokens:** the design check's baseline (DES-19) is taken on the final tree, so moving files later doesn't upset it.
- **The two pulled-in tickets:**
  - PRG-7 (lessons open in order, Phase 7) was pulled into Stage 6 for DES-13, and both are done (2026-10-12).
  - SET-1 (the grown-up gate, Phase 3) was pulled into Stage 9 because DES-16's Settings choice lives behind it, and is done (2026-10-18).
- **DES-24 checks light and dark by forcing the theme** (on the Kit page and in the screenshots). DES-16 then lets the iPad and the grown-up switch it for real.
- **DES-17's full-shelf milestone moved to PRG-4,** so the moon doesn't wait on squishies (PRG-5, Phase 7).
- **DES-22d** (the done screen) was split from DES-22a before it started (Alex, 2026-10-12), and came before DES-11, whose petals fall on the done screen (both done).
- **DES-14** (P2) redraws Letter Cookies' cookies, whose folder DES-22b put on the kit, so it can slot in any time.
- **P0 bugs** can still be pulled in between tickets for a break from styling.

### DES-32b · Phones turned sideways
Story · P2 · S · needs: —
- **Why:** a phone turned sideways leaves about 850×330 for the page, and no round fits that short. DES-32a leaves a sideways phone as it is today. Split from DES-32 (2026-11-12).
- **How:** Alex's call first: scale it as DES-32a does upright (everything small), or let the screen scroll with nothing cut off. Checked with `layout-audit sizes=phone-landscape`, which lists scrolling there rather than failing it.
- **Complete when:** at 850×330, `layout-audit sizes=phone-landscape` finds nothing cut off, and every main action can be reached; shots in light and dark; build and lint pass; Alex OKs it on his phone.

### DES-32c · Laptops and the classroom's big screen
Story · P1 · M · needs: —
- **Why:** a Chromebook or laptop leaves a short, wide page: 1366×650, or 1536×730 on a Windows laptop at 125%. That's shorter than any iPad. The teacher also shows the app on her classroom whiteboard, about 1920×970. Nothing has been checked at those sizes. Split from DES-32 (2026-11-12).
- **How:**
  - Run `layout-audit sizes=big` and `library-fit-check sizes=big` first, all three grades, to get the list of what breaks.
  - Fix within the two breakpoints where possible. A big screen shows the app at a size the room can read, not small in a corner (luna-design; a new token or breakpoint needs Alex's OK).
  - The iPads stay as they are (`ui:shots --diff`).
- **Blocked (2026-11-30, away mode): waits for Alex's pick below.** Nothing in `src` changed. What breaks today, measured at Kindergarten:
  - 1366×650: the library opens scrolled 233–349px down (`Hub.tsx` scrolls the next lesson into view), so Luna and Luna's Pick are off the top and the header overlaps the skill cards; 15 of 20 lessons' first questions scroll inside the stage; Treasure Path's stones and True/False are clipped by the stage, which `layout-audit` misses (it only measures against the screen's edges).
  - 1536×730: the library opens scrolled too, and 2nd grade's Play Shelf starts 252px down (the limit is 243).
  - 1920×970: every check passes, but the app is drawn at iPad size, small in the middle of the board.
  - It can't be fixed within the two breakpoints: 650 and 730 are both `short` (≤799 tall), like the 1024×768 iPad, and every size is a px token, so nothing makes the whiteboard bigger.
- **Decide here** (review sheets: `screenshots/review/des32c-library.png`, `-lesson.png`, `-treasure-path.png`, `-muddled-cards.png`, `-words-off-the-page.png`; before, then A in light and dark, at the three sizes; A's prototype, a Vite config outside `src`, is kept on the Mac in `screenshots/review/des32c/proto/`, not in git):
  - **A (recommended): scale a wide window, like phones (DES-32a).** A window wider than 1180 and wider in shape than an iPad is laid out at the older iPad's 768 height and scaled to fit: ×0.85 at 1366×650, ×0.95 at 1536×730, ×1.26 on the whiteboard (reading text 28px, letters 96px). The four iPads and the iPad Pro don't change. Tried on a prototype outside `src`: no scrolling, cut-offs or overlaps at any size, the library opens at the top at every grade. Its costs: laptop targets are 15% smaller (48px → 41px at 1366×650), `library-fit-check` and `layout-audit` must learn the zoom, and CSS zoom doesn't scale `vh`, so the full-height rules divide by the zoom.
  - B: a third breakpoint for low windows (≤759 tall), with compact rules for the shell, the perch, the listen cue, the library and Treasure Path. Type stays the same size, but the whiteboard still needs A's scaling, and there are more layouts to keep checked.
  - C: compact rules under `short`. This changes the teacher's 1024×768 iPad, so not recommended.
  - With any of them, `layout-audit` should also fail a target clipped by its stage, not only by the screen (Treasure Path at 1366×650).
- **Complete when:** `layout-audit` (each grade) and `library-fit-check` pass at the three `big` sizes; the four iPad sizes show no change the ticket didn't mean; shots at each size in light and dark; build and lint pass; Alex OKs it, on the whiteboard if he can.

### DES-28 · Works on a Chromebook
Story · P1 · M · needs: —
- **Why:** Alex (2026-11-08): the class will use iPads and Chromebooks, shared between children. Everything is built and checked for iPads: the layout checks run at four iPad sizes, and play is by touch. A Chromebook screen is wide and short (often 1366×768, so about 1366×650 for the page once the browser's bars are counted), shorter than any iPad, and most are driven by a trackpad. Its emoji are Google's too, and they stay: the teacher likes the emoji as they are (2026-11-12).
- **How:**
  - Alex names the Chromebooks (model or screen size, and whether they have touch).
  - Sizes: DES-32c (laptops and the big screen, 2026-11-12) brings in a Chromebook's usual 1366×650, so here the real models' sizes are only checked against its list (`scripts/ui/sizes.mjs`).
  - Their page sizes join `layout-audit`, `fit-check` and `ui:shots`; whatever doesn't fit is fixed within the two breakpoints (DES-10) where possible.
  - Mouse and trackpad: every target works with a click, the grown-up gate's 1.5s hold works as a held click, nothing stays stuck in a hover look, and Luna's voice starts on the first click.
- **Complete when:** `layout-audit` and `fit-check` pass at the Chromebook sizes; `gate-check` passes with a mouse; a browser check with no touch plays each game and a lesson by clicks alone; Alex or the teacher has tried it on a real Chromebook.

### DES-36 · On the older iPad, "Luna's Muddled Cards" is cut short in its header
Story · P2 · S · needs: — · confirmed
- **Why:** found by DES-35's `header-title-check` (2026-12-01): at 1024×768, 1st and 2nd grade, the header shows "Luna's Muddled Ca…", 7px short, since DES-34's full-screen button took room beside the countdown. Kindergarten (no countdown) and the other seven names fit. DES-35 covers only the portrait iPads, where Library and Again are now icons; the landscape iPads keep their words, as on the round 2 Round board. Review sheet: `screenshots/review/des35-headers.png` (its 1024 row).
- **How:** the cheapest room is the "Round 1 of 20" words beside the rounds bar, which the portrait iPads already hide (`AppHeader.module.scss`, `.roundText` under `bp(narrow)`; the bar keeps its label for screen readers). **Recommended:** hide them under `bp(short)` too, so the 1024 iPad matches the portrait ones and Library and Again keep their words as on the board. The other ways: Library and Again icon-only at `short` as well, or accept the 7px.
- **Complete when:** `header-title-check` lists no cut name at 1024×768, at any grade; the 1180 iPad keeps "Round 1 of 20"; before and after shots in light and dark; build and lint pass; Alex OKs it.

### DES-38 · The teacher's corner as a settings window, with search
Story · P1 · M · needs: —
- **Why:** Alex (2026-12-14), third of three tasks: in the teacher's corner (Settings → "What they learn", `components/os/CheatSheet`, CUR-8) "we have the ability to see what each game teaches and what each thing does. It is getting a bit messier than previous because now we have more games and they are more complex. We should turn that instead into more of like a settings page like in Mac OS … lists of games on the left in a sidebar and the info about the game on the right side in a bigger panel", with "the ability at the top … to be able to search for things", and "it also highlights the words they are typing".
- **How:**
  - Still behind the grown-up gate, still from Settings. On the left, a sidebar: the grade picker at its top, then the grade's games, then its lessons grouped by skill, each with its emoji and name. On the right, the picked one's panel: a game's area and skill chips, its sentence for each grade (GAME-16), what it practices, and its power-ups (GAME-17's table, once built); a lesson's skill, what it covers and the device's progress bar. It opens on the grade being played, its first game picked.
  - At the top, a search field: the sidebar narrows to what holds the typed words, across every grade (each match says its grade), and the panel marks the words wherever they are, in a mark colour from the roles (light and dark).
  - On a portrait iPad mini and phones, too narrow for both: the list first, and a tap opens the panel with a Back, as on an iPhone's Settings.
  - New kit pieces as needed (a sidebar row, a search field, a mark), each on the Kit page with `kit-check` lines. `cheatsheet-check` follows: everything still listed, from the games' and lessons' own data.
- **Decided (Alex, 2026-12-14): "yes lets go with all of this"**: the sidebar lists the grade's games, then its lessons by skill, with the grade picker at its top; search covers every grade, each match saying its grade; list then panel on narrow screens. Built first in his away run, as it touches none of GAME-14's files.
- **Built (2026-12-14), waiting for Alex's OK:** the sheet is a sidebar on a well (grade buttons two by two, then Games, then each skill's lessons, "Lesson N" under each) and a panel (a game's area and skill chips, what it practices, a table of its sentence at each grade; a lesson's "Lesson N · grade", what it covers, its skill with its line and bar). The search ("Search every grade") narrows the list to what holds every word typed, says "N found in all grades" at the list's top, notes each match's grade, and marks the words in the list and the panel; nothing found says so and empties the panel. Two new kit pieces: `ListRow` (the picked row in the action look, since the soft accent stood 1.05:1 off the well) and `Highlight` (on the accent, the role for highlights; no new role). No power-ups: GAME-17's key is in the games, not here (a game's panel showing it too would be a ticket of its own, Alex's call). A lesson's panel left out a line I had drafted about how lessons open, which the ticket didn't ask for.
- **Complete when:** every game and lesson of every grade has its row and its panel (`cheatsheet-check`); a search narrows the sidebar across grades and marks the words in the panel (a check types a few); the list-then-panel works on a portrait iPad mini and a phone; passes `layout-audit`; before and after shots in light and dark; build and lint pass; Alex OKs it.

### DES-40 · A simpler library: no Luna's Pick, "Lessons", only the lessons done
Story · P1 · S · needs: —
- **Why:** the teacher (2026-12-21): "get rid of luna picks", "get rid of 'Luna Lessons' instead for just 'Lessons'", "get rid of today 0 min reading just keep lessons done."
- **How:** the Luna's Pick button and its lines go; "Another game" on a done screen, which picks a game too, stays. The heading says "Lessons". The Today card becomes "Lessons done, 3 of 20", and 3rd & 4th, with no lessons, has no card. The day's minutes are still saved, just not shown.
- **Complete when:** `grade-shelf-check`, `time-check` and `layout-audit` pass with their new lines; before and after shots in light and dark; build and lint pass; Alex OKs it.

### DES-41 · The home screen says ELA
Story · P1 · S · needs: —
- **Why:** the teacher (2026-12-21): "lets maybe have opening screen say ELA since we now have writing included."
- **How:** the app's name under its icon goes from "Reading" to "ELA", and so does the browser tab's title. The library's own title stays "Luna's Library".
- **Complete when:** the home screen says ELA; a shot; build and lint pass; Alex OKs it.

### DES-42 · Day mode to start with
Story · P1 · S · needs: —
- **Why:** the teacher (2026-12-21): "Lets have day mode automatically on instead of 'system'."
- **How:** a new device starts in day mode. A device already in use has "Match the system" saved only because it was the default, so it moves to day mode once; a picked Dark stays, and so does "Match the system" picked from now on. `index.html` and `gate.html` read it the same way.
- **Complete when:** `theme-check` passes with its new lines (a new device, an older save, a picked Dark, on an iPad set to dark); build and lint pass; Alex OKs it.

### DES-39 · On a phone, Comma Train's start page loses its top and bottom
Story · P2 · S · needs: — · confirmed
- **Why:** found by GAME-17 (2026-12-15): on a 390×660 phone, Comma Train's start page is taller than its stage, which centres it and clips both ends: the welcome line's first line is hidden under the stage's top, and the class train's second row of cars under its foot. It's the same with GAME-17's "See all power-ups!" taken out, so it was there before. `layout-audit` doesn't see it: it checks taps, not a page clipped by its stage.
- **How:** measure the page against its stage at the three phones and the four iPads (`powerup-key-shot.mjs … phone` shoots it). Then make it fit at the phones' bigger type: the rule box's example lines and the welcome line are the likely room. Add a line to `layout-audit` for a start page taller than its stage, which fails here first.
- **Complete when:** at the three phone sizes and the four iPads, Comma Train's start page shows from its welcome line to the class train's last car; `layout-audit` fails a start page clipped by its stage, and passes; before and after shots in light and dark; build and lint pass; Alex OKs it.
