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
| Comma Express (commas in a list, 4 levels) | Comma Train (a train, as hers is; it was Comma Café) | GAME-13a to GAME-13c |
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

### GAME-13a · Comma Train plays like hers: the start screen, 8-sentence rounds, tickets, and levels 1 and 2
Story · P1 · M · needs: GAME-11
- **Why:** her pick, Comma Express: commas in a list (L.3.2, L.4.2). Our first build wasn't close enough to hers (the teacher, through Alex, 2026-12-08): hers is a train game, and a café isn't trains. Alex and Claude played hers on 2026-12-08, and this is how it plays. GAME-13c adds the class train, and GAME-13b levels 3 and 4.
- **The first build (2026-12-02), as Comma Café ☕:** levels 1 and 2 only (hers already), level 2 locked until level 1 is done, 20 a play, the answer shown at the third miss, and the comma before "and" never tested. Keep its sentences in `src/data/grade34/commas.ts` (to be marked item by item), its gap-tapping, Luna's reading, and its checks, renamed. Its review sheet is `screenshots/review/game13a.png`.
- **How (hers; "[ours: …]" where ours differs):**
  - **Name and theme:** a train game [ours: named Comma Train 🚂, our own engine and cars]. Every list is a train: each thing in it is a car, and the commas are the hooks between them. One child plays. No timer. Its tag stays "Commas".
  - **The start screen**, top to bottom:
    - the name and a line: hook the cars of every list together with commas, and earn tickets to add new cars to your class train;
    - (GAME-13c: the tickets bar);
    - "Commas in a series": a box with a small train and the rule: when a sentence lists three or more things, put a comma after each thing except the last one, and the last comma goes right before "and" or "or". An example with its commas coloured, and "Only two things? No comma:" with an example;
    - "Pick a level": four cards in a row, **all open, none locked**, each with a "Level N" tag, its name and a line: 1, *Spot the List*: pick the sentence with the commas in the right places; 2, *Hook the Cars*: tap between words to add the commas yourself; 3, *Long Cars* (GAME-13b); 4, *Fix the Train* (GAME-13b). [ours: our own names for the levels];
    - **"Comma before "and" (the last comma)":** "Required (I teach it this way)" or "Okay either way" [ours: a two-choice toggle, as Alex suggested, in place of her drop-down]. With "Okay either way", that comma is never counted right or wrong. The first pick is Required;
    - a big "Start Level 1!" button (its number follows the level), and "8 sentences per round";
    - (GAME-13c: the class train).
    The level and the comma setting are kept on the device.
  - **A round** is 8 sentences. Level 1: 4 lists of one-word things, 2 lists of longer things and 2 sentences that join only two things, mixed. Level 2: 8 lists of one-word things. (Levels 3 and 4: GAME-13b.)
  - **Above each sentence:** "Sentence 3 of 8", a row of 8 dots (the one now in blue; done ones green for the first try, yellow for the second, red for a miss), and "Tickets this round: 7". Under it, Read it to me and an End round button.
  - **Level 1:** "Which sentence uses commas correctly?" and three sentences to tap: the right one and two wrong ones, each with one kind of mistake: a comma missing; the comma before "and" missing (only when it's Required); a comma after "and"; a comma inside one thing ("chocolate, milk"); a comma before the first thing; no commas at all. For a sentence of only two things: a comma before "and", after "and", or inside a thing. A wrong pick greys out, says what's wrong with it (below), and "Try another one!".
  - **Level 2:** "Tap the spaces where commas belong." The sentence's words, with a tappable space between each two; a tap puts a comma in, and another takes it out. Buttons: Check, Start over (back to how the sentence began) and Read it to me.
    - A wrong Check says what's wrong, colours each thing in the list its own colour, marks the wrong commas, and adds "The list items are colored now to help you."
    - A second wrong Check: what's wrong, and "Last try!".
    - A third: the right commas are put in: "Here's how this train hooks together. Look closely, then go to the next sentence."
  - **What's wrong**, from the commas given: only two things joined, so no comma; a comma in the middle of one thing ("keep each item together, like one train car"); a comma right after "and" or "or" (it goes before); a comma where the sentence doesn't need one; just the comma before "and" missing ("So close!"); or some commas missing ("Some cars aren't hooked together yet…").
  - **Tickets:** right on the first try, 3; the second, 1; after that, none. A right answer says a cheer ("All aboard!", "Choo choo! Perfect!", "Right on track!", "Full steam ahead!" or "Nailed it!") and "+3 tickets", with the train's sound.
  - **After every answer, right or shown:** a box that says why ("The list has 4 things: run, jump, dig and nap. Each one gets a comma after it except the last one." or "This sentence only joins two things, so it doesn't need a comma."), then the sentence as a train rolling in: the engine, a coloured car for each thing with its words on it, a comma on each hook, and "and" or "or" over the last hook. Then "Next sentence" (or "See my results").
  - **The end of a round:** a title by how many were right on the first try (all or all but one: "Conductor of the Year!" with confetti; at least half: "Great ride!"; fewer: "Good practice! Ride again?"); boxes for "6/8 right on the first try" and the tickets won (GAME-13c: and new cars); "Sentences to look at again" (each missed one, or one that took three tries, written correctly); Play again and Pick a different level.
  - **The sentences:** each marks the things in its list and where its commas go, the comma before "and" or "or" included [ours: our own sentences, in the style of the first build]. For levels 1 and 2: at least 24 lists of one-word things, 10 lists of longer things and 8 sentences of two things.
  - [ours: Luna says the cheers, what's wrong, each sentence's "why" and the sentence on Read it to me, all rendered; hers uses the device's voice for the sentence only.]
- **Decided (Alex, 2026-12-08):** the name is Comma Train. The comma before "and" is a toggle, Required at first, because her stance isn't known: she can try it with and without, then pick one, and the toggle may go (a ticket then).
- **Calls before building (Claude, 2026-12-11), each with Claude's pick, for Alex:**
  1. Levels 3 and 4 are GAME-13b, so four open cards would have two that can't be played yet. Pick: show levels 1 and 2 only until GAME-13b (a card that looks tappable must act), and the Complete when's "four level cards" becomes two until then.
  2. Level 1's wrong sentences: made by the game from each marked sentence, one mistake each, from the kinds above, in place of the first build's hand-written pairs. Every sentence can then be asked at level 1, and with "Okay either way" a missing comma before "and" is never offered as wrong.
  3. Each sentence's "why" is made from its items ("This list has three things: apples, bread, and milk. Each one gets a comma after it, except the last one."), one rendered line per sentence.
  4. Level 2's first miss colours each thing in the list, as hers. The words are on screen already, and the commas are shown only at the third miss (FB-2). Pick: keep hers.
  5. The toggle is two buttons in a row, the picked one pressed, as every pick on Boat Race's start screen.
  6. The game's id becomes `comma-train` (an old save's Comma Café level is dropped: every level is open now), and comma-cafe-check becomes comma-train-check.
  7. Content: the 40 one-word lists kept, plus 12 new lists of longer things and 10 sentences of two things, drafted in our own words (our level names too: Level 1 "Find the Train", Level 2 "Hook the Cars").
- **Complete when:**
  - the start screen shows the rule box, the four level cards all open, the comma-before-"and" toggle and Start, and keeps the level and the toggle on the device;
  - a round is 8 sentences, mixed as above for each level, with the dots and the round's tickets;
  - level 1's wrong choices each have one mistake, never the missing comma before "and" when it's "Okay either way"; level 2 marks and colours on the first miss and shows the answer at the third;
  - with "Okay either way", the comma before "and" is right with or without it; with Required, only with it;
  - tickets are 3, 1 or 0; every answer shows its why and its train;
  - the end shows the title, the first-try count, the tickets, the sentences to look at again, Play again and Pick a different level;
  - the content check fails on a sentence whose items or commas don't match;
  - every new line is rendered (`voice:audit` passes); `layout-audit` passes at every size; shots in light and dark beside hers; build and lint pass; Alex OKs it.

### GAME-13c · Comma Train: tickets and the class train
Story · P1 · M · needs: GAME-13a
- **Why:** hers saves tickets toward new train cars, a class train for the whole iPad (played 2026-12-08). Alex: "cool that a train appears after answering and when you get enough tickets you can unlock more train cars".
- **How (hers; "[ours: …]" where ours differs):**
  - **The tickets bar**, under the title on every screen: 10 ticket slots, filled as tickets are won, and "7 of 10 tickets. 10 tickets add a new car to your class train!". Tickets carry over from round to round.
  - **Every 10 tickets add a car**, picked at random from the ones not yet on the train (a seasonal one only in its season), and the bar starts again from 0.
  - **At the end of a round**, for each new car: a pop-up "A new car joined your train!", the car's picture and name, confetti and the train's sound, and an "All aboard!" button. The end screen's third box counts the new cars.
  - **The class train**, at the bottom of the start screen and under a round: "Class train · 3 of 16 cars", the engine, then a spot for each of the 16 cars: the ones won with their names, the rest as grey shapes marked "???", the four seasonal ones also marked "Fall only", "Winter only", "Spring only" and "Summer only". The first car is on the train from the start. "Your train and tickets are saved on this device." [ours: our own engine and 16 cars, drawn from the kit.]
  - **Start a new train**, top right of the class train: "Uncouple every car and start over?", with "Yes, start over" and "Keep my train". Yes leaves only the engine and the first car, and no tickets.
- **Decided (Alex, 2026-12-08):** our own 16 cars and engine, drawn for this game.
- **Complete when:** tickets carry over and every 10 add a car, seasonal ones only in season; each new car gets its pop-up at the round's end; the class train shows won and still-to-win cars; Start a new train asks first, then resets; all of it is kept on the device; the new lines are rendered (`voice:audit` passes); `layout-audit` passes at every size; shots in light and dark beside hers; build and lint pass; Alex OKs it.

### GAME-13b · Comma Train: levels 3 and 4, long cars and fixing the train
Story · P1 · M · needs: GAME-13a
- **Why:** levels 3 and 4 of hers (played 2026-12-08).
- **How (hers):**
  - **Level 3** (hers: *Long Cars*, "List items that are more than one word. Watch for lists of only two!"): "Tap the spaces where commas belong. (Some sentences don't need any!)". A round: 6 lists of longer things and 2 sentences of only two things. Played as level 2.
  - **Level 4** (hers: *Fix the Train*, "Some commas are missing or in the wrong spot. Tap to fix them."): "Fix the commas! Tap a comma to take it away, or tap a space to add one." Each sentence starts with one of level 1's mistakes in it, and about 4 times in 10 with two. Start over puts the mistakes back. A round: 3 lists of one-word things, 3 of longer things and 2 of only two things.
  - **Content:** at least 20 lists of longer things and 10 sentences of two things in all, in the style of GAME-13a.
- **Complete when:** each level's round mixes its sentences as above; level 3 accepts no comma in a sentence of two things; level 4 starts every sentence with one or two mistakes and accepts only the right commas; the content check covers the new sentences; rendered (`voice:audit` passes); `layout-audit` passes; shots in light and dark beside hers; build and lint pass; Alex OKs it.
