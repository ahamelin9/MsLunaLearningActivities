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
| Big Idea Boat Race (main idea; its level 1 is grades 3–4) | Boat Race (her pick of name; it was River Race) | GAME-10a to GAME-10d (done 2026-12-11) |
| Word Quest (parts of speech, 8 worlds) | Word Quest (a common name, kept so the teacher can compare them; it was Word Trail) | GAME-12a to GAME-12d (done 2026-12-11) |
| Comma Express (commas in a list, 4 levels) | Comma Train (a train, as hers is; it was Comma Café) | GAME-13a to GAME-13c (done 2026-12-11); more like Boat Race: GAME-13d and GAME-13e (wait for her) |
| The Unfair Game (spin for a child, claim or take a prize) | Spin and claim | CLS-2 (which grades: open) |
| Big Brain Board (a game-show board for teams) | A game-show board | CLS-3 (which grades: open) |

**Rules for every ticket here and in CLS:**
- **Plays like hers; the name, drawings and words are ours.** Decided (Alex,
  2026-12-08): the teacher found the first builds "not even close" to the
  games she picked, and wants each to play like hers. So each ticket's How
  follows her game's rules, screens and flow, written down from playing it
  (Alex's answers and screenshots, and Claude's play in the browser pane).
  What stays ours: the drawings and look (the kit and tokens), every passage
  and sentence, and Luna's voice. Nothing of hers goes in the repo, which is
  public: no text, art or code. A ticket marks where ours differs with
  "[ours: …]". Two names match hers, so the teacher can set them side by
  side: Boat Race (her pick) and Word Quest (Alex, 2026-12-08: a name many
  sites use).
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
    - Every list in this grade's text uses the comma before "and", until the teacher says which one she teaches. Comma Train leaves it to her with its own toggle (GAME-13a); once she picks, the toggle may go (Alex, 2026-12-08).
    - Each game's content check enforces its sentence lengths.
  - **Decided (Alex, 2026-12-08): don't hold them back because of their grade.** Some of her readers are strong, so the numbers above are where the easiest content sits, not a ceiling: a harder level or a later world can stretch toward the top of 4th grade, within reason. Boat Race's levels are by grade: Level 1 is 3rd grade and Level 2 is 4th (GAME-10d).
  - **Decided for the games with levels (2026-12-01, Claude, on Alex's "do what you think is best"):**
    - Word Quest's worlds are picked on its start screen, in place of "how tricky": open ones to tap, later ones locked. Comma Train's levels are picked there too, but all four are open, as in hers (GAME-13a). Both are kept in one shared record in the device's save.
    - "Read it to me" is there from the start.
    - From the third miss, a round shows its right answer and moves on, as every game does. (Boat Race and Word Quest follow hers instead: the second miss, GAME-10a and GAME-12a.)
    - No level tag on the stage.
- A play asks 20, as every game does (her rule, 2026-11-13), except where her game sets its own: Boat Race's race lengths, Word Quest's trips of up to 12 and Comma Train's rounds of 8 (Alex, 2026-12-08).
- **New content in auto mode (Alex, 2026-12-08):** a run may write the new passages, sentences and lines these tickets need, in the style OKed for the first builds, without a sample first. Alex reviews them on each ticket's review sheet after.
- Each game gets its skill tag (DES-33).
- **More like Boat Race (Alex, 2026-12-11):** "She/kids really loved the boat race so … going forward we should have games more similar to that (although still distinct obviously)." What Boat Race has that the others don't (Claude's reading, for Alex to confirm): a board where every right answer moves you toward a goal you can see; power-ups and surprises on the board, seen ahead and opened where the child is looking (GAME-10e); a streak to chase; and other players or Luna to play against, in turns. A new game, or an extra for an old one, takes some of these while keeping its own idea.
- **Luna explains once (Alex, 2026-12-11, of Word Quest):** a line that teaches (what a noun is) after every right answer is "a bit much"; say it the first time in a play, and again when a child misses.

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

### GAME-13d · Comma Train's trip: a track, surprise stops and Full steam
Story · P2 · M · **Blocked:** waits for the teacher's answer (Alex messaged her the ideas, 2026-12-11; she'll try Comma Train as pushed that day, then say)
- **Why:** Alex (2026-12-11): "She/kids really loved the boat race so … going forward we should have games more similar to that (although still distinct obviously)" (the epic's "More like Boat Race"). He liked all of Claude's ideas for Comma Train, and messaged the teacher about them; this waits for her answer. Hers (Comma Express) has none of this: it's the first time we add to one of her games rather than match it.
- **How (Claude's ideas, Alex liked them all; her answer may change them):**
  - **A track in place of the ticket row:** the 8 small tickets over a sentence become 8 stops on a drawn track, with a station at the end. The engine rolls one stop along with each sentence solved, where the child is looking, as the boat on Boat Race's river. Each stop keeps how its sentence went (green, honey or the try-again colour, as the tickets do now).
  - **Surprise stops, seen ahead,** a few a round, placed differently every round:
    - ⭐ **Golden ticket:** that sentence's tickets are doubled if it's right the first time.
    - 🎁 **Mystery crate:** reached, it opens on the track where the train is, and its prize pops out, big, for about 1.5 seconds: +2 tickets, +5 tickets, or a car straight onto the class train (GAME-10e's lesson: a prize a child can't see doesn't count).
  - **Full steam:** after 3 sentences in a row right the first time, the engine puffs steam and the next sentence's tickets are doubled, as Boat Race's hot streak.
  - **No setbacks** (no whirlpools): a miss already costs tickets.
  - The end screen's tickets box counts what the stops added. Luna says each prize once, rendered.
- **Complete when:** the track shows the round's 8 stops and the engine moves one stop per sentence; golden and crate stops are placed differently each round and seen before they're reached; a golden stop doubles a first-try sentence's tickets; a crate opens on the track and shows its prize before it's added; Full steam doubles the next sentence after 3 first-try answers in a row; all of it shows under Reduce Motion without moving; `comma-train-check` covers each and fails with each off; new lines rendered (`voice:audit` passes); `layout-audit` passes at every size; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-13e · Comma Train: race Luna's train, or take turns
Story · P2 · M · needs: GAME-13d · **Blocked:** waits for the teacher's answer
- **Why:** the bigger half of Claude's Boat Race ideas for Comma Train (Alex, 2026-12-11, liked them all; the teacher's answer is awaited): Boat Race's players and Luna's boat are much of why the kids loved it.
- **How (to write once the teacher answers, and GAME-13d is played):**
  - **Race Luna's train:** Luna's train on a second track moves a stop on her turn; reach the station first for a bonus. Or
  - **Take turns:** 2 to 5 players, each with their own engine on the track, taking sentences in turn, as Boat Race's start screen picks players.
  - Which one, or both, is Alex's and the teacher's call; split the ticket if both, or if it turns out L.
- **Complete when:** written with its How once the teacher picks; until then, the pick is made and the How is written, with a checkable Complete when, for Alex's OK.

### GAME-10e · Boat Race: a right answer moves 1 space, and a mystery box shows its prize
Story · P1 · M
- **Why:** from a kid's play of Boat Race, through Alex (2026-12-11):
  - "a kid would like to see like the present actually be something … like maybe extra space or something". A 🎁 already gives a prize (GAME-10c): ahead 1, 2 or 4 spaces, a Double Move or a Whirlpool Shield. But only Luna's line and a line of words under the question say which, and nothing opens on the river, so to a child the present looks like nothing.
  - "we should also move our boat in boat race only 1 spot since lots of power ups per question". Today a right answer on the first try moves its kind's worth (Main idea and Supporting details 2, Best title and Off-topic 1), 1 after a miss or the hint; with the stars, rockets, boxes and the hot streak on top, a boat flies.
- **How (Claude's picks, for Alex's OK before building):**
  - **One space a right answer,** whatever the kind, first try or not. The question's "worth 2 spaces" tag goes (every kind is worth the same), and "Move my boat 1!" and Luna's "Yes! Move 1 space." say it. The power-ups stay: stars, rockets, boxes, whirlpools, and the hot streak (+2 after 3 right on the first try), with Luna's "Move N spaces" lines for a Double Move or the streak.
  - **Luna's boat moves 1 on her turn too** (it's 1 or 2 now), so she races at the children's pace. (Alex's call.)
  - The race lengths stay 14, 20 and 28 spaces: a medium race is then about 20 questions less the power-ups, close to 20 a play.
  - **The box opens:** when a boat stops on a 🎁, the box opens there on the river, where the child is watching the boat, and its prize pops out of it, big and short: "+1", "+2" or "+4" with a picture of the spaces ahead, or the Double Move or the shield, each with its name. It stays long enough to read (about 1.5 seconds), then the boat sails the spaces it won, or the Double Move or shield goes onto the boat's badge, where it already shows.
  - Her five prizes and their odds stay as they are: three of them are extra spaces already, so this shows them rather than changes them. (Alex's call: or make every box give spaces.)
  - Luna's line stays as it is. With Reduce Motion on, the prize shows without the pop.
  - From the kit and the roles; the pop is an existing motion role if one fits (`fitting-in.md`).
  - **Its stars** (found with Comma Train's, 2026-12-11): Boat Race's own end screen lifts 2 stars to 3 for a quick race (PRG-10) without saying so, as Comma Train's did. Claude's pick: count right answers only, the rule Alex picked for Comma Train the same day, and Word Quest's.
- **Complete when:**
  - Boat Race's stars count first-try answers only (3 all, 2 at least half, 1 fewer), and a quick race lifts none; `boat-race-check` fails with the old lift;
  - a right answer moves a boat 1 space, at every kind, first try or not, plus any Double Move or hot streak; no question shows a worth; Luna's boat moves 1 on her turn; `boat-race-check --rules` fails with a kind's old worth;
  - a boat stopping on a 🎁 opens it on the river and shows its prize (the spaces, Double Move or shield) before it moves, for about 1.5 seconds; the boat then moves the spaces shown, or the badge appears on the boat; it shows under Reduce Motion, without moving; `boat-race-check` covers each of the five prizes showing (with the box's prize picked by the check);
  - any changed line is rendered (`voice:audit` passes); `layout-audit` passes; shots in light and dark; build and lint pass; Alex OKs it.

### GAME-12f · Word Quest: pick your explorer's colour in My Explorers
Story · P1 · S
- **Why:** Alex (2026-12-11): "being able to select the rarity/color for your explorer. Then the kids can select ones they have unlocked! It should look just like the shelf". Today the explorer wears the colour picked on the Squishy Shelf (DES-37), but My Explorers shows each squishy in that one colour, so a child has to leave the game to change it.
- **How (Claude's picks, for Alex's OK before building):**
  - My Explorers' planks show the colour dots under each squishy found, just as the Squishy Shelf does (`ShelfRows` with `dots`, `chosen` and `onChoose`, which the shelf already uses); colours not found yet show as the shelf shows them.
  - Tapping a colour found makes that squishy, in that colour, the explorer on the trail, and the button beside "Start the trip!" wears it.
  - One colour a kind, shared with the shelf: a colour picked here shows on the Squishy Shelf too, and the other way round (`shelfColours`), as there's one squishy of each kind.
  - With Unlock all on, every colour can be picked, as on the shelf, and the save is unchanged.
- **Complete when:** My Explorers shows each found squishy's colour dots as the shelf does; tapping a found colour makes it the explorer (the trail and the button) and is kept on the device; the Squishy Shelf then shows that colour; a colour not found can't be picked; `word-quest-check` covers it and fails with the dots off; `layout-audit` passes at every size; shots in light and dark beside the shelf; build and lint pass; Alex OKs it.
