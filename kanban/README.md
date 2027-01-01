# Ms. Luna — Kanban

Epics, stories, bugs and tasks for the Learning Pad, in the order we plan to do
them. Built from the full app review on 2026-10-08. The `/backlog` skill
(`.claude/skills/backlog/`) explains how Claude picks up, finishes and adds
tickets.

**This folder:**
- **`README.md`** (this file): how to read it, the roadmap, Now/Next, the epic list and the board. A ticket's status lives **only** in the board below.
- **`epics/<EPIC>.md`**: one file per epic, with its goal and every ticket's full section (Why / How / Complete when). A ticket never moves files when its status changes.
- **`CHANGELOG.md`**: finished and dropped tickets. Once a ticket is deleted, its changelog line is its only record.

**Last updated:** 2027-01-01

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

Claude is given the first 450 characters of each with every message: what's
first goes first, and the reasons go on the tickets.

- **Now:** the teacher's notes of 2027-01-01: GAME-28 and GAME-27 (Mochi), then CUR-32 to CUR-36 (new lessons).
- **Next:** DES-36 (Alex's pick first), DES-32c (laptops and the classroom's big screen), then DES-32b (phones turned sideways). On the voice: VOX-12, VOX-13, VOX-14 (every letter sound recorded again, planned; Alex says when), then VOX-5, VOX-2, VOX-4, VOX-3. Alex's call on when: CLS-1 to CLS-3 (class games, after DES-32c). WRT after Phase 7. OPS-11 is parked.

**Waiting on Alex:**
- GAME-26: what he finds playing the popcorn words game.
- On the Mac: `npm run voice:sync`, then the branch of 2027-01-01 can go to `main`.
- DES-36: how the name fits; hiding the round words there is recommended.
- DES-32c: how a wide window fits (since 2026-11-30); A, scale it like a phone, is recommended.
- DES-32b: scale or scroll.
- VOX-5: lines too, or only single words?
- DES-28: which Chromebooks the class has. SAY-1: his recordings.
- BUG-42 (built): locking an iPad for a minute in the middle of a 1st or 2nd grade round, once it's live.

**Waiting on the teacher:**
- To try on the live site: the back arrow (DES-45), with an iPad's swipe too. She has tried Mochi and the bakery (her notes of 2027-01-01).
- Comma Train's trip (GAME-13d) and a race or turns in it (GAME-13e), after she tries it. New games lean toward Boat Race (the GAME epic's "More like Boat Race").
- Should the bakery's Which is right? feel more like baking?
- Which list 2nd grade's sight words follow past 220: she asked for 100–250, and the Dolch list ends there (Fry's is the usual one; the words are a new ticket once she says).
- Before VOX-12: which of Jack Hartmann's videos, and whether she'd record the sounds. VOX-10 (Alex's recordings, switched off) waits with them.
- CLS-1 to CLS-3: which grades.

## Epics

In board order. A new epic gets its file in `epics/` first, then a link here
(the tools only read linked files), then its rows on the board.

- [VOX — Luna's voice: letter sounds and words](epics/VOX.md) · ahead of everything (Alex, 2026-10-28)
- [SAY — Reading aloud, checked by ear](epics/SAY.md) · not in the roadmap yet: a test first
- [DES — Design system & layout](epics/DES.md) · Phase 1
- [BUG — Bugs](epics/BUG.md) · P0/P1 in Phase 2, P2 anytime
- [GAME — 3rd & 4th grade: the teacher's picks](epics/GAME.md) · not in the roadmap yet: from her picks and answers, 2026-11-30, Alex's call on when
- [CUR — Curriculum: more lessons](epics/CUR.md) · Phase 6, from the teacher's notes of 2027-01-01
- [CLS — Class games: the group on one big screen](epics/CLS.md) · not in the roadmap yet: after DES-32c, Alex's call on when
- [LVL — Difficulty](epics/LVL.md) · Phase 4
- [WRT — Writing & grammar app](epics/WRT.md) · Phase 8
- [OPS — Housekeeping](epics/OPS.md) · anytime

## Board

| ID | Title | Type | P | Size | Status |
|---|---|---|---|---|---|
| **VOX** | **Luna's voice: letter sounds and words** | Epic | **P0** | | |
| VOX-12 | Nine sounds recorded the way Jack Hartmann says them: a pilot | Story | P1 | M | Todo |
| VOX-13 | Compare sounds: a page in the Teacher's corner | Story | P1 | M | Todo |
| VOX-14 | Every letter sound recorded again, and switched on | Story | P1 | L | Todo |
| VOX-10 | Every recorded sound at Luna's pitch | Story | P1 | M | Blocked |
| VOX-5 | Single words in a blend of Luna and Kore | Story | P1 | M | Todo |
| VOX-2 | Words said alone end cleanly | Story | P1 | S | Todo |
| VOX-4 | A sound check that can fail | Task | P1 | S | Todo |
| VOX-3 | Words and lines in Kokoro's own phoneme spelling, as far as it helps | Story | P2 | M | Todo |
| **SAY** | **Reading aloud, checked by ear** | Epic | **P1** | | |
| SAY-1 | Can a machine tell a right sound from a wrong one? A test on Alex's recordings | Task | P1 | M | Todo |
| **DES** | **Design system & layout** | Epic | **P0** | | |
| DES-32c | Laptops and the classroom's big screen | Story | P1 | M | Blocked |
| DES-32b | Phones turned sideways | Story | P2 | S | Todo |
| DES-28 | Works on a Chromebook | Story | P1 | M | Todo |
| DES-36 | On the older iPad, "Luna's Muddled Cards" is cut short in its header | Story | P2 | S | Todo |
| DES-39 | On a phone, Comma Train's start page loses its top and bottom | Story | P2 | S | Todo |
| **BUG** | **Bugs** | | | | |
| BUG-42 | An iPad that sleeps mid-round can come back to "the time ran out" | Bug | P2 | S | Blocked |
| **GAME** | **3rd & 4th grade: the teacher's picks** | Epic | **P1** | | |
| GAME-28 | Mochi's sentences read as sentences | Story | P1 | S | In progress |
| GAME-27 | A little story with many prepositions, in Mochi's Hide & Seek | Story | P1 | M | Todo |
| GAME-26 | Popcorn words, Kindergarten to 2nd grade | Story | P1 | M | Blocked |
| GAME-13d | Comma Train's trip: a track, surprise stops and Full steam | Story | P2 | M | Blocked |
| GAME-13e | Comma Train: race Luna's train, or take turns | Story | P2 | M | Blocked |
| **CUR** | **Curriculum: more lessons** | Epic | **P1** | | |
| CUR-32 | Kindergarten: hearing the sounds in a word | Story | P1 | M | Todo |
| CUR-33 | 1st grade: change one sound, make a new word | Story | P1 | M | Todo |
| CUR-34 | 1st grade: the endings -s, -ed and -ing | Story | P1 | M | Todo |
| CUR-35 | 2nd grade: syllables | Story | P1 | M | Todo |
| CUR-36 | 2nd grade: word parts, un-, re- and -ful | Story | P1 | M | Todo |
| **CLS** | **Class games: the group on one big screen** | Epic | **P1** | | |
| CLS-1 | A class mode on the big screen | Story | P1 | M | Todo |
| CLS-2 | Spin and claim: a prize game for the group | Story | P1 | M | Todo |
| CLS-3 | A game-show board for teams | Story | P2 | L | Todo |
| **LVL** | **Difficulty** | Epic | **P0** | | |
| LVL-4 | Luna doesn't give the answer away by saying it | Story | P1 | M | Todo |
| LVL-3 | Adaptive difficulty from skill mastery | Story | P2 | L | Todo |
| **WRT** | **Writing & grammar app** | Epic | **P1** | | |
| WRT-4 | Ask the teacher: does K–2 want a Writing app? | Task | P2 | S | Todo |
| WRT-1 | Writing app on the home screen | Story | P1 | M | Todo |
| WRT-2 | Punctuation game: where does the mark go? | Story | P1 | L | Todo |
| **OPS** | **Housekeeping** | Epic | **P2** | | || OPS-11 | A first cloud session (parked) | Task | P2 | M | Todo |