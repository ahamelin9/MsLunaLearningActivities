# GAME — 3rd & 4th grade: the teacher's picks

**Goal:** a new "3rd & 4th" grade with its own shelf of games, the ones the
teacher picked from a classroom-games site. Each is our own game built from
the kit. (The first GAME epic, games to standard, closed on 2026-11-08.)

**Her answers (2026-11-30, through Alex):**
- The grammar, writing and main idea games are for 3rd and 4th: by then
  children read and write. Kindergarten to 2nd grade can't do them, so those
  grades never see them.
- 3rd & 4th gets only these games, none of the K–2 games scaled up.
- One section: a shelf of game cards. No lessons for now (maybe one day).
- Right now, only what she picked.

**The audit:** she likes the free games at hartseyheartslearning.com and
picked five.

| Their game | Ours | Ticket |
|---|---|---|
| Big Idea Boat Race (main idea; its level 1 is grades 3–4) | A main idea race | GAME-10a, GAME-10b |
| Word Quest (parts of speech, 8 worlds) | Kinds of words | GAME-12a, GAME-12b, GAME-12c |
| Comma Express (commas in a list, 4 levels) | Commas in a list | GAME-13a, GAME-13b |
| The Unfair Game (spin for a child, claim or take a prize) | Spin and claim | CLS-2 (which grades: open) |
| Big Brain Board (a game-show board for teams) | A game-show board | CLS-3 (which grades: open) |

**Rules for every ticket here and in CLS:**
- **Our own, never a copy.** The site's terms say its games stay its own work
  and must not be renamed or redistributed, and our repo is public. Make the
  same kind of game, with our own name, words, drawings and look.
- **Luna's voice, not the device's.** Their "Read it to me" uses the device's
  voice. Ours plays rendered clips: every passage and sentence is rendered and
  passes `voice:audit`.
- **Heard, never shown** still holds: no answer is marked before its round is
  solved.
- **Sized for 3rd and 4th grade ESL learners:** plain, everyday sentences.
  Her level for grades 3–4 is the guide.
  - **Decided (2026-12-01; Alex left the call to Claude, from a sample and a quick look at the standards):**
    - Most 4th graders learning English read below grade level, so passages sit at the low end of the grades 2–3 band (Flesch-Kincaid about 2.5 to 4.5). Sentences average 11 words or fewer, with none over 14. A topic word such as "nectar" is explained in the passage itself.
    - The grammar games' own sentences stay short (4 to 9 words), so the kind of word, or the comma, is the hard part, not the reading.
    - Nouns, verbs and adjectives, and commas between single words in a list, start in 1st grade (L.1.1, L.1.2c), so GAME-12a and GAME-13a are review at this grade. Third grade proper comes with GAME-12b's adverbs and pronouns (L.3.1a) and GAME-13b's longer items.
    - Every list in this grade's text uses the comma before "and", as Comma Café's right answers do, until the teacher says which one she teaches.
    - Each game's content check enforces its sentence lengths.
  - **Decided for the games with levels (2026-12-01, Claude, on Alex's "do what you think is best"):**
    - Comma Café's levels and Word Trail's worlds are picked on the game's start screen, in place of "how tricky": open ones to tap, later ones locked. They're kept in one shared record in the device's save.
    - "Read it to me" is there from the start.
    - From the third miss, a round shows its right answer and moves on, as every game does.
    - No level tag on the stage.
- A play asks 20, as every game does (her rule, 2026-11-13).
- Each game gets its skill tag (DES-33).

### GAME-11 · A 3rd & 4th grade with its own shelf of games
Story · P1 · M · needs: —
- **Why:** her answers above. Today the grades are Kindergarten, 1st and 2nd, and every game plays at every grade, scaled. 3rd & 4th is one more choice that shows only its own games.
- **How:**
  - `GRADES` (`src/data/readingCurriculum.ts`) gains one choice, "3rd & 4th": one, as she said, not two. `GradeLevel` (`src/types/reading.ts`) is used in 18 files; each `Record<GradeLevel, …>` map either gets an entry or leaves the new grade out.
  - Each game says which grades it's for (a `grades` field on `GameDef`). The 8 K–2 games never show at 3rd & 4th, and its games never show at K–2: not on the shelf, in Luna's Pick, or in the cheat sheet.
  - Its Reading screen: Luna and the Squishy Shelf as at every grade (first guess, for Alex to change), then a shelf of its games. No library, and no lessons.
  - Grade Select, the grown-ups' grade list (SET-4) and the cheat sheet all offer it.
  - Build it right before GAME-10a, GAME-12a and GAME-13a, and push them together, so the teacher never sees an empty shelf.
  - Once it's live, `CLAUDE.md`'s first line (Kindergarten to 2nd grade) changes to say so.
- **Built (2026-12-01):**
  - `grade34` "3rd & 4th" with no lessons; `grades` on every game; `gamesFor(grade)`; Luna's Pick only within the grade.
  - A fourth Grade Select card, two by two on narrow screens. Settings and the cheat sheet offer the new grade.
  - Until its games register, an empty shelf says "New games are on their way."
  - Left out at 3rd & 4th on purpose: the difficulty table, this week's words and the countdown. The teacher hasn't asked for a countdown at this grade.
  - `grade-shelf-check` was shown to fail four ways.
  - The K–2 iPad shots change only on Grade Select and Settings.
  - `layout-audit` passes at grade 3 at the iPads and phones.
- **Blocked: waits for Alex's OK, with GAME-10a, GAME-12a and GAME-13a,** pushed together so the teacher never sees the empty shelf.
- **Complete when:**
  - Grade Select and the grown-ups' grade list offer "3rd & 4th", and picking it shows its shelf, with no lessons and none of the 8 K–2 games;
  - a check fails if a K–2 game shows at 3rd & 4th, or a 3rd & 4th game at K–2, Luna's Pick included;
  - the K–2 screens are unchanged (`ui:shots --diff`);
  - `layout-audit` passes for the new grade at every size; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-10a · The main idea race: boats, players and the first two questions
Story · P1 · M · needs: GAME-11
- **Why:** GAME-10, split (Alex, 2026-12-01: the 3rd & 4th grade games to show the teacher on 2026-12-02). Her pick, Big Idea Boat Race; finding a text's main idea is a 3rd and 4th grade reading standard (RI.3.2, RI.4.2). The race and its first two kinds of question come first.
- **How:**
  - 1 to 5 players take turns on one screen, each with a boat on a river. A right answer moves that player's boat; the first to the finish wins. A race asks about 20 questions in all (her rule): the finish is set from the number of players.
  - A turn is a short nonfiction passage (one paragraph, 4–6 sentences) to read, with Luna's "Read it to me", then one question: what it's mostly about, or the best title, four choices each.
  - Passages as data, each with both questions (plain, everyday 3rd and 4th grade ESL English, the style Alex OKs from a sample), and a content check covering every new one.
  - No power-ups for now: the teacher says if she misses them. Its tag: "Main idea".
- **Built (2026-12-02) as "River Race" ⛵:**
  - The number of players is the start screen's choice. The finish is ceil(20 ÷ players) steps.
  - 20 passages in `src/data/grade34/mainIdea.ts`; `main-idea-check` and `river-race-check`.
  - Its own picture, a sailboat.
  - Review sheet `screenshots/review/game10a.png`.
- **Blocked: waits for Alex's OK and the teacher's look** (`screenshots/review/HANDOVER.md`).
- **Complete when:**
  - 1 to 5 players take turns, each right answer moves that player's boat, and the first to the finish wins;
  - both kinds of question appear in a race;
  - there are at least 20 passages, each with one right answer for each kind, and the content check fails on a passage without one;
  - "Read it to me" plays every passage from rendered clips (`voice:audit` passes);
  - `layout-audit` passes at every size; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-10b · The main idea race: the details that support it, and the sentence that doesn't belong
Story · P1 · M · needs: GAME-10a
- **Why:** the other two kinds of question in hers, split from GAME-10.
- **How:** tap the 2 details that support the main idea (the passage's sentences are the choices); find the sentence that doesn't belong (the passage shown with one extra, off-topic sentence). Every passage gets both, and a race deals all four kinds.
- **Complete when:** each of the four kinds appears in a race; every passage has exactly 2 supporting details and one sentence that doesn't belong, and the content check fails on one without; the new lines are rendered (`voice:audit` passes); `layout-audit` passes at every size; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-12a · Kinds of words: the path of worlds, nouns and verbs, then adjectives
Story · P1 · M · needs: GAME-11
- **Why:** GAME-12, split for the teacher's look on 2026-12-02. Her pick, Word Quest; naming what each kind of word does is a 3rd grade language standard (L.3.1a), and 4th grade builds on it (L.4.1). The path and its first two worlds come first.
- **How:**
  - Worlds in order, each adding a kind: 1, nouns and verbs; 2, adjectives. Finishing a world opens the next (kept on the device).
  - Two kinds of question: name the kind of the marked word in a sentence (the choices are the kinds met so far), or tap the word of a kind.
  - Each right answer moves the child along the world's path to its landmark, our own drawing from the kit. Luna reads the sentence on "Read it to me". A play asks 20.
  - Sentences as data, at least 20 a world, each marked word's kind checked: a check fails on a sentence where the marked word could be read as another kind.
  - Its tag: "Parts of speech".
- **Built (2026-12-02) as "Word Trail" 🧭:**
  - Worlds are the start screen's choice: the Reading Tree for world 1, Pip's house for world 2.
  - 24 sentences a world in `src/data/grade34/kindsOfWords.ts`; `kinds-of-words-check` and `word-trail-check`.
  - Review sheet `screenshots/review/game12a.png`.
- **Blocked: waits for Alex's OK and the teacher's look** (`screenshots/review/HANDOVER.md`).
- **Complete when:**
  - each world asks only its kinds, and finishing it opens the next;
  - each world has at least 20 sentences with one right answer, and the check fails on one whose answer is in doubt;
  - Luna reads every sentence from rendered clips (`voice:audit` passes);
  - `layout-audit` passes at every size; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-12b · Kinds of words: adverbs, pronouns and prepositions
Story · P1 · M · needs: GAME-12a
- **Why:** worlds 3 to 5 of GAME-12, split.
- **How:** three more worlds on GAME-12a's path, each adding a kind: adverbs, pronouns, prepositions; at least 20 sentences each, checked the same way. As in GAME-12a's world 2, about two-thirds of a world asks its new kind and a third reviews the kinds met before (Claude, 2026-12-01).
- **Complete when:** each world asks only its kinds and opens the next; at least 20 sentences each, with one right answer, covered by the check; rendered (`voice:audit` passes); `layout-audit` passes; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-12c · Kinds of words: conjunctions and interjections
Story · P1 · M · needs: GAME-12b
- **Why:** worlds 6 and 7 of GAME-12, split.
- **How:** the last two worlds, conjunctions and interjections, as in GAME-12b.
- **Complete when:** as GAME-12b, for these two worlds; finishing the last world says so.

### GAME-13a · Commas in a list: pick the right sentence, then add the commas
Story · P1 · M · needs: GAME-11
- **Why:** GAME-13, split for the teacher's look on 2026-12-02. Her pick, Comma Express. Its first two levels come first.
- **How:**
  - Level 1: pick the sentence whose commas are right. Level 2: tap the gaps to add the commas. Finishing a level opens the next.
  - The comma before "and": hers lets the teacher choose. **Ask her** which she teaches; until then, that comma is never what's tested (either way is right).
  - Luna reads each sentence with its pauses on "Read it to me": the pause tells where a comma goes. A play asks 20.
  - Sentences as data, at least 20 a level, with a check. Its tag: "Commas".
- **Built (2026-12-02) as "Comma Café" ☕:**
  - Levels are the start screen's choice. It built that shared choice and the level save for all three games.
  - 22 and 23 sentences in `src/data/grade34/commas.ts`; `commas-check` and `comma-cafe-check`.
  - Its own picture, a cup with a comma.
  - Review sheet `screenshots/review/game13a.png`.
- **Blocked: waits for Alex's OK and the teacher's look** (`screenshots/review/HANDOVER.md`).
- **Complete when:**
  - each level plays as above and accepts only the right commas;
  - each level has at least 20 sentences with one right answer, and the check covers them;
  - Luna reads every sentence from rendered clips (`voice:audit` passes);
  - `layout-audit` passes at every size; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-13b · Commas in a list: longer items, lists of two, and fixing a sentence
Story · P1 · M · needs: GAME-13a
- **Why:** levels 3 and 4 of GAME-13, split.
- **How:** level 3, lists of longer items, and lists of two that take no comma; level 4, fix a sentence whose commas are missing or in the wrong place. At least 20 sentences each.
- **Complete when:** each level accepts only the right commas; at least 20 sentences each, covered by the check; rendered (`voice:audit` passes); `layout-audit` passes; shots in light and dark; build and lint pass; Alex OKs it.
