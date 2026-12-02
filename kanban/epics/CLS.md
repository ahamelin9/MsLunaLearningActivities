# CLS — Class games: the group on one big screen

**Goal:** games the teacher runs for a reading group or the whole class on
her classroom whiteboard, from her picks (2026-11-30; the audit and the rules
are in the GAME epic). Every screen today is one child on one device, so
these need a class mode first. Ours are worth building only because they
bring our reading content and Luna's voice: the originals are free and work
for any subject, so she can keep using them meanwhile.

**Open (Alex to ask her, 2026-11-30):** which grades these are for. Her
answers put her other picks in 3rd & 4th only (GAME epic). If these go there
too, 3rd & 4th has no lessons to draw questions from, so they'd use the 3rd &
4th games' content, or her own questions read by her. If they're for every
grade, they draw on each grade's lessons as written below.

### CLS-1 · A class mode on the big screen
Story · P1 · M · needs: DES-32c
- **Why:** a game for the group needs players or teams on one screen, a layout the room can read on the whiteboard (about 1920×970), full screen (DES-34's button), and nothing counted towards a device's lessons or squishies.
- **How:**
  - **Alex's call first:** where class games live, in Reading's hub or behind their own icon. The teacher chose a home screen with one icon (2026-10-10), so ask her before a second one.
  - A setup screen: 2–6 players or teams. The teacher types first names or picks animal tokens. Names are saved on that device only, never sent anywhere, and never in the repo.
  - Questions come from the grade's lesson banks and Luna reads them from rendered clips. Questions the teacher types herself are read by her, not Luna: no speech is made on the device.
  - Its games' tag (DES-33): "Class game".
- **Complete when:**
  - the place Alex picked opens the class games' setup, which takes 2–6 players or teams by name or animal token;
  - a check shows the names stay in the device's storage and in no request;
  - `layout-audit` passes at the big sizes; shots in light and dark; build and lint pass; Alex OKs it.

### CLS-2 · Spin and claim: a prize game for the group
Story · P1 · M · needs: CLS-1
- **Why:** the teacher's pick, The Unfair Game: a wheel picks a child, the child answers, then claims a prize, which the next child can take. Whoever holds a prize at the end keeps it.
- **How:**
  - Our own name and look. The wheel holds the players from the setup, and every spin is random.
  - Luna asks a question from the grade's banks (a sound, a sight word, a rhyme), heard and never shown. The child picks from 3 on the board, or answers aloud and the teacher taps right or wrong.
  - The teacher names the prizes. A right answer lets the child claim a free prize or take one.
  - **Ask the teacher:** does taking a prize upset the youngest? If so, a switch for "no taking".
- **Complete when:**
  - with 4 players, a spin picks one, Luna asks a question by clip, and a right answer claims or takes a prize;
  - the end screen shows who holds each prize;
  - `layout-audit` passes at the big sizes; shots in light and dark; build and lint pass; the teacher has tried it with a group.

### CLS-3 · A game-show board for teams
Story · P2 · L · needs: CLS-1 · split before starting
- **Why:** the teacher's pick, Big Brain Board: teams pick a category and points, answer, and climb the scoreboard.
- **How:**
  - Categories are our skills (Letter sounds, Sight words, Rhymes, Reading a story), with 3–5 questions each, easiest first, filled from the grade's banks and read by Luna.
  - The teacher can add her own questions, which she reads aloud (see CLS-1).
  - 2–6 teams with scores, one hidden double-points square, and the countdown pie (CUR-29) as the timer.
- **Complete when:**
  - a board of 4 categories by 5 opens filled from the grade's banks, and Luna reads each question by clip;
  - a team's right answer adds its points, the double square doubles them, and the end shows the winner;
  - a board with the teacher's own questions is saved on the device and opens again;
  - `layout-audit` passes at the big sizes; shots in light and dark; build and lint pass; Alex OKs it.
