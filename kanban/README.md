# Ms. Luna — Kanban

Epics, stories, bugs and tasks for the Learning Pad, in the order we plan to do
them. Built from the full app review on 2026-10-08. The `/backlog` skill
(`.claude/skills/backlog/`) explains how Claude picks up, finishes and adds
tickets.

**This folder:**
- **`README.md`** (this file): how to read it, the roadmap, Now/Next, the epic list and the board. A ticket's status lives **only** in the board below.
- **`epics/<EPIC>.md`**: one file per epic, with its goal and every ticket's full section (Why / How / Complete when). A ticket never moves files when its status changes.
- **`CHANGELOG.md`**: finished and dropped tickets. Once a ticket is deleted, its changelog line is its only record.

**Last updated:** 2026-12-25

## How to read this

| Field | Values |
|---|---|
| **ID** | `EPIC-n`, e.g. `DES-3`, `BUG-2`. IDs never change or get reused. |
| **Type** | Story (user-visible change) · Bug (something broken) · Task (behind the scenes) |
| **Priority** | **P0** must do · **P1** should do · **P2** nice to have |
| **Size** | **S** one sitting · **M** one or two sittings · **L** several sittings, split before starting |
| **Status** | Todo · In progress · Blocked — kept **only** in the board table below. A ticket is **deleted** (board row and its section) once it passes the Completion criteria, and recorded in the changelog. |
| **Complete when** | Each ticket's own finish line: facts someone can check, not effort spent. |

### Completion criteria

A ticket is complete, and only then deleted, when **all three** hold.

**A. Its Complete when is met.** Every point under the ticket's **Complete
when** has been checked, with evidence: command output, the clip log, or
screenshots. Nothing is assumed.

**B. The general checks pass:**
1. `npm run build` and `npm run lint` are clean.
2. Anything that changes what Luna says: `npm run voice:render`, then `npm run voice:audit` passes.
3. Anything visual: before/after screenshots at iPad landscape and portrait (`npm run ui:shots -- --label before`, then `--label after`).
4. Targets stay heard, never shown, and hints stay spoken.
5. No on-device speech or extra runtime audio work (voice stays pre-rendered).
6. Nothing was built beyond the ticket; extra ideas became new tickets.
7. UI work: the design check passes (part of `npm run lint` from DES-19), and the status row in `docs/design-system/README.md` is updated.

**C. Alex signs off where it matters.** Any point that needs judgement
(a design approval, anything marked "reviewed by Alex", how something looks
or sounds) has Alex's OK. Points that can be checked objectively don't wait
for sign-off.

**Then:**
- add one line to `CHANGELOG.md`;
- delete the board row here, and the ticket's section in its epic file;
- remove its ID from other tickets' `needs:`.

If any point fails, the ticket stays `In progress`, or goes to `Blocked` with
the reason written on the ticket.

## Roadmap — when

| Phase | Focus | Epics | Why this order |
|---|---|---|---|
| **1 — now** | Design foundation | DES | Agreed as the next priority. Sets the look, layout and motion that every later screen change builds on. |
| 2 | Feedback & confirmed bugs | FB, BUG P0/P1 | The biggest correctness problems. FB-1 touches GameShell, so it waited for its layout, settled by DES-8 and DES-10 (2026-10-11). |
| 3 | Settings & grown-up area | SET | Keeps a child from breaking play (mute, reset, grade). |
| 4 | Difficulty & content model | LVL, CNT | One content source and an honest difficulty dial, before games and lessons grow. |
| 5 | Games to standard | GAME | Reworks built on FB and CNT. |
| 6 | Curriculum | CUR | More lessons, once content is generated from one bank. |
| 7 | Progress & rewards | PRG | Stars and badges that mean something. |
| 8 | Writing companion app | WRT | A new ESL app next to Reading, starting with punctuation. Built on the restyled shell, the shared feedback path and the difficulty table, so it starts at the standard the reading games reach in Phase 5. |
| anytime | Housekeeping | OPS, BUG P2 | Small and independent. Fill gaps between bigger work. |

The P0 bugs are small and don't depend on the design work, so any of them can
be pulled into Phase 1 for a break from styling.

### Now / Next

- **Now:** GAME-22 (Mochi's Hide & Seek, found on the site her other picks came from), starting as the bakery did: Claude asks Alex about it one question at a time before any plan. Sentence Bakery is done (Alex, 2026-12-25) and on the live site for the teacher to try; what she finds comes back as new tickets. Pushed 2026-12-24, on the live site for Alex and the teacher to try; each stays Blocked until his OK: DES-40 (no Luna's Pick, "Lessons", only the lessons done), DES-41 (ELA on the home screen), DES-42 (day mode to start with), CUR-30 (90 more Story Corner stories), CUR-13a to CUR-13c (20 questions or more in every lesson but the stories), GAME-19 (a mystery box's prizes inside it, in the key), GAME-20 (a page before the how-to-play steps) and GAME-21 (20 more Boat Race stories). There since 2026-12-15, the same way: DES-38 (the teacher's corner as a settings window), GAME-17 (the power-up key), GAME-18a to GAME-18d (how to play, step by step) and GAME-14 (Boat Race and Word Quest say what just happened; Alex's pick for it: Luna's pop-up covers a box's prize card when her box is on the river's bottom row, and having the pop-up wait until the card closes is recommended). Anything he or she finds comes back as a new ticket. Still to ask her: which list goes on to 250 (CUR epic).
- **Next:** the teacher's picked games, made to play like hers (2026-12-08: she found the first builds "not even close", and wants hers in ours). Boat Race, Word Quest and Comma Train are done and pushed on Alex's OK (2026-12-11), with the 3rd & 4th grade's shelf (GAME-11), Unlock all (OPS-17), the squishy colours (DES-37) and Luna's clips served from R2 (OPS-18). Going forward, games lean toward Boat Race, which she and the kids loved (the GAME epic's "More like Boat Race"): Comma Train's trip (GAME-13d) and a race or turns in it (GAME-13e) wait for her answer after she tries it. The letter sounds and names are Luna's generated ones (VOX-11); Alex's recordings are kept, switched off (`scripts/voice/recorded/README.md`), and VOX-10 waits with them. Then DES-36 (the 1024 iPad's cut-short "Luna's Muddled Cards"; his pick first: hiding the round words there is recommended), DES-32c (laptops and the classroom's big screen; Blocked on Alex's pick of how, 2026-11-30: A, scale a wide window like a phone, is recommended), then DES-32b (phones turned sideways: Alex's call first, scale or scroll). Alex's call on when: CLS-1 to CLS-3 (class games on the whiteboard, after DES-32c; which grades is still to ask her). On the voice: VOX-5 (the Luna/Kore blend for single words; his call first: lines too?), then VOX-2, VOX-4, then VOX-3. Still waiting on Alex: DES-28 (which Chromebooks the class has) and SAY-1 (his recordings). The Writing app (WRT) after Phase 7. OPS-11 stays parked.

## Epics

In board order. A new epic gets its file in `epics/` first, then a link here
(the tools only read linked files), then its rows on the board.

- [VOX — Luna's voice: letter sounds and words](epics/VOX.md) · ahead of everything (Alex, 2026-10-28)
- [CUR — Curriculum: the teacher's try-out](epics/CUR.md) · from her notes, 2026-11-12
- [SAY — Reading aloud, checked by ear](epics/SAY.md) · not in the roadmap yet: a test first
- [DES — Design system & layout](epics/DES.md) · Phase 1
- [BUG — Bugs](epics/BUG.md) · P0/P1 in Phase 2, P2 anytime
- [GAME — 3rd & 4th grade: the teacher's picks](epics/GAME.md) · not in the roadmap yet: from her picks and answers, 2026-11-30, Alex's call on when
- [CLS — Class games: the group on one big screen](epics/CLS.md) · not in the roadmap yet: after DES-32c, Alex's call on when
- [LVL — Difficulty](epics/LVL.md) · Phase 4
- [WRT — Writing & grammar app](epics/WRT.md) · Phase 8
- [OPS — Housekeeping](epics/OPS.md) · anytime

## Board

| ID | Title | Type | P | Size | Status |
|---|---|---|---|---|---|
| **VOX** | **Luna's voice: letter sounds and words** | Epic | **P0** | | |
| VOX-10 | Every recorded sound at Luna's pitch | Story | P1 | M | Blocked |
| VOX-5 | Single words in a blend of Luna and Kore | Story | P1 | M | Todo |
| VOX-2 | Words said alone end cleanly | Story | P1 | S | Todo |
| VOX-4 | A sound check that can fail | Task | P1 | S | Todo |
| VOX-3 | Words and lines in Kokoro's own phoneme spelling, as far as it helps | Story | P2 | M | Todo |
| **CUR** | **Curriculum: the teacher's try-out** | Epic | **P0** | | |
| CUR-13a | Kindergarten's lessons hold 20 words or more each | Story | P1 | M | Blocked |
| CUR-13b | 1st grade's lessons hold 20 words or more each | Story | P1 | M | Blocked |
| CUR-13c | 2nd grade's lessons hold 20 words or more each | Story | P1 | M | Blocked |
| CUR-30 | Many more Story Corner stories | Story | P1 | M | Blocked |
| **SAY** | **Reading aloud, checked by ear** | Epic | **P1** | | |
| SAY-1 | Can a machine tell a right sound from a wrong one? A test on Alex's recordings | Task | P1 | M | Todo |
| **DES** | **Design system & layout** | Epic | **P0** | | |
| DES-32c | Laptops and the classroom's big screen | Story | P1 | M | Blocked |
| DES-32b | Phones turned sideways | Story | P2 | S | Todo |
| DES-28 | Works on a Chromebook | Story | P1 | M | Todo |
| DES-36 | On the older iPad, "Luna's Muddled Cards" is cut short in its header | Story | P2 | S | Todo |
| DES-38 | The teacher's corner as a settings window, with search | Story | P1 | M | Blocked |
| DES-40 | A simpler library: no Luna's Pick, "Lessons", only the lessons done | Story | P1 | S | Blocked |
| DES-41 | The home screen says ELA | Story | P1 | S | Blocked |
| DES-42 | Day mode to start with | Story | P1 | S | Blocked |
| DES-39 | On a phone, Comma Train's start page loses its top and bottom | Story | P2 | S | Todo |
| **BUG** | **Bugs** | | | | |
| BUG-38 | Luna's sight-word opening line shows the first word | Bug | P1 | S | Todo |
| BUG-40 | On the older iPad, a rare squishy pushes the done screen's buttons off the bottom | Bug | P2 | S | Todo |
| BUG-41 | The milestone moon covers a button on a game's own done screen | Bug | P2 | S | Todo |
| BUG-42 | An iPad that sleeps mid-round can come back to "the time ran out" | Bug | P2 | S | Todo |
| BUG-39 | timer-check and record-check fail on main | Bug | P2 | S | Todo |
| **GAME** | **3rd & 4th grade: the teacher's picks** | Epic | **P1** | | |
| GAME-14 | Boat Race and Word Quest say clearly what just happened | Story | P1 | M | Blocked |
| GAME-17 | A key that opens a table of what each power-up does | Story | P1 | M | Blocked |
| GAME-18a | How to play, step by step: the stepper, and Boat Race's turn | Story | P1 | M | Blocked |
| GAME-18b | How to play: Boat Race's power-ups | Story | P1 | M | Blocked |
| GAME-18c | How to play: Word Quest | Story | P1 | S | Blocked |
| GAME-18d | How to play: Comma Train | Story | P1 | S | Blocked |
| GAME-19 | The key shows a mystery box's prizes inside it | Story | P1 | S | Blocked |
| GAME-20 | A "learn how to play" page before the steps | Story | P1 | S | Blocked |
| GAME-21 | More Boat Race stories | Story | P1 | M | Blocked |
| GAME-22 | Mochi hide and seek, for 1st, 2nd and 3rd & 4th | Story | P1 | L | Blocked |
| GAME-13d | Comma Train's trip: a track, surprise stops and Full steam | Story | P2 | M | Blocked |
| GAME-13e | Comma Train: race Luna's train, or take turns | Story | P2 | M | Blocked |
| **CLS** | **Class games: the group on one big screen** | Epic | **P1** | | |
| CLS-1 | A class mode on the big screen | Story | P1 | M | Todo |
| CLS-2 | Spin and claim: a prize game for the group | Story | P1 | M | Todo |
| CLS-3 | A game-show board for teams | Story | P2 | L | Todo |
| **LVL** | **Difficulty** | Epic | **P0** | | |
| LVL-3 | Adaptive difficulty from skill mastery | Story | P2 | L | Todo |
| **WRT** | **Writing & grammar app** | Epic | **P1** | | |
| WRT-4 | Ask the teacher: does K–2 want a Writing app? | Task | P2 | S | Todo |
| WRT-1 | Writing app on the home screen | Story | P1 | M | Todo |
| WRT-2 | Punctuation game: where does the mark go? | Story | P1 | L | Todo |
| **OPS** | **Housekeeping** | Epic | **P2** | | || OPS-11 | A first cloud session (parked) | Task | P2 | M | Todo |
| OPS-16 | The know-how skill as a short index and topic files | Task | P2 | M | Todo |
| OPS-20 | ui:shots at 3rd & 4th gets past Word Quest's start screen | Bug | P2 | S | Todo |
| OPS-25 | fit-check in minutes, not over an hour | Task | P2 | S | Todo |
| OPS-22 | deck-check's "soonest back" fails now and then at random | Bug | P3 | S | Todo |
| OPS-23 | reveal-check crashes now and then, tapping a revealed bubble | Bug | P3 | S | Todo |
