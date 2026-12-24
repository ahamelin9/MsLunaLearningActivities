# CUR — Curriculum: the teacher's try-out

**Goal:** the lessons feel right to the teacher in class. Back from her
try-out (2026-11-12): each skill's lessons go 1, 2, 3, a play is about 20
questions, a lesson is practiced at least 20 different things, and the child
reads first, with Luna helping after. (The first CUR epic, 19 lessons in
order, the library by skill and the cheat sheet, closed on 2026-11-11.)

**Still to ask her (from CUR-27c, 2026-11-21):** she asked for 2nd grade's
sight words to run 100–250, but the Dolch list ends at 220. Which list goes
on to 250 (Fry's is the usual one)? Words past 220 are a new ticket once she
says.

### CUR-13a · Kindergarten's lessons hold 20 words or more each
Story · P1 · M · needs: —
- **Why:** Alex (2026-12-21): "Put more words in the lessons because they repeat often." At 20 a play, a lesson of 10 deals each question twice.
- **How:** grow every Kindergarten lesson below 20 questions to at least 20: words from the word bank, the picture matches the word, look-alikes apart (`LOOK_ALIKE`), and only what the lesson teaches. Letter Hunt has 26 letters, so it grows by letters it doesn't have yet.
- **Complete when:** every Kindergarten lesson holds 20 questions or more; the content checks, `voice:audit`, build and lint pass; Alex has OKed the list.

### CUR-13b · 1st grade's lessons hold 20 words or more each
Story · P1 · M · needs: —
- **Why:** as CUR-13a.
- **How:** as CUR-13a, for 1st grade: letter teams, blends, Magic E and the sentences (the story lessons hold 20 or more questions already, 4 a story).
- **Complete when:** every 1st grade lesson but the stories holds 20 questions or more; the content checks, `voice:audit`, build and lint pass; Alex has OKed the list.

### CUR-13c · 2nd grade's lessons hold 20 words or more each
Story · P1 · M · needs: —
- **Why:** as CUR-13a.
- **How:** as CUR-13a, for 2nd grade: vowel teams, R vowels, compounds and the last sight lesson.
- **Complete when:** every 2nd grade lesson but the stories holds 20 questions or more; the content checks, `voice:audit`, build and lint pass; Alex has OKed the list.

### CUR-30 · Many more Story Corner stories
Story · P1 · M · needs: —
- **Why:** the teacher (2026-12-21): "story corner we need to add WAY more stories so we almost never cycle through the same ones."
- **How:** 90 new stories in `src/data/stories.ts`, 38 to 128: 40 for Kindergarten (20 to 60), 26 more from 1st grade (9 to 35), 24 more from 2nd (9 to 33). A play is 10 stories from a grade's own level and the ones below, dealt through the deck, so none comes back for 6 plays at Kindergarten, 9 at 1st and 12 at 2nd. None says what Luna is (no flying, no hooting), so they hold if DES-43 makes her a pencil.
- **Complete when:** `story-check`, `read-tense-check` and the Story Corner part of `fit-check` pass; `voice:audit`, build and lint pass; Alex OKs the stories.
