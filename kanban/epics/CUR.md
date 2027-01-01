# CUR — Curriculum: more lessons

**Goal:** more to learn from Kindergarten to 2nd grade, from the teacher's
try-out of 2027-01-01. (The first CUR epic closed on 2026-12-25; its tickets
are in the changelog, and its numbers go on here.)

**The plan** (Alex OKed it, 2027-01-01; the teacher may have her own order).
Kindergarten first, since the rest builds on hearing sounds:

| Grade | Skill | Ticket |
|---|---|---|
| Kindergarten | Hearing the sounds in a word: blend them, and its first, last and middle sound | CUR-32 |
| 1st | One sound changes, and it's a new word (cat, hat) | CUR-33 |
| 1st | The endings -s, -ed and -ing | CUR-34 |
| 2nd | Syllables | CUR-35 |
| 2nd | Word parts: un-, re- and -ful | CUR-36 |

Each skill's lessons keep the lessons' own rules: 20 questions or more each
(CUR-13), heard and never shown before it's solved, pictures from the bank.

### CUR-32 · Kindergarten: hearing the sounds in a word
Story · P1 · M · needs: —
- **Why:** the plan above. Every Kindergarten lesson today has letters on screen but the rhymes; none asks a child to work with sounds by ear alone, which comes before sounding out letters.
- **How:** a new skill, "Sounds in words", between the letter shapes and "Sounding out", with four lessons, all by ear, with pictures to tap and no letters or words on screen until it's solved:
  1. **Blend the sounds:** Luna says a word's sounds apart, and the child taps its picture;
  2. **First sounds:** which picture starts with this sound;
  3. **Last sounds:** which picture ends with it;
  4. **Middle sounds:** which picture has this vowel in the middle.

  One new question type does all four. Only words of three sounds (the first and last sounds may use longer ones), and a wrong picture never has the sound asked for in the place it's asked about.
- **Complete when:** the four lessons are on the Kindergarten library in that place, each with at least 20 questions; nothing on screen shows the sound or the word before it's solved; a check fails if a wrong picture could be right too; an older save still opens what it had; the cheat sheet lists them; `lesson-order-check`, `distractor-check` and `voice:audit` pass; build and lint pass; Alex OKs it.

### CUR-33 · 1st grade: change one sound, make a new word
Story · P1 · M · needs: CUR-32
- **Why:** the plan above. Swapping a sound is the step from hearing sounds to spelling words.
- **How:** a word in letter tiles, and Luna asks for a new one: "This says cat. Change one letter to make hat." The child taps the letter that goes in. The first letter changes in the first lesson, the last in the second, the vowel in the third. The new word is said, and its letters shown only once it's solved.
- **Complete when:** three lessons, each with at least 20 questions; each new word is a real word one sound away, and no wrong letter makes the word asked for, held by a check; the new word isn't on screen before it's solved; `voice:audit` passes; build and lint pass; Alex OKs it.

### CUR-34 · 1st grade: the endings -s, -ed and -ing
Story · P1 · M · needs: —
- **Why:** the plan above. The same few endings are on most of the words a child meets in a sentence.
- **How:** a short sentence with a gap, and three endings of one verb to pick from: "The frog ___ into the pond yesterday." (jumps, jumped, jumping). The sentence has a word that says when, so only one fits. One lesson for more than one (-s), one for what happened (-ed), one for what's happening (-ing), and one with all three.
- **Complete when:** four lessons, each with at least 20 questions; only one answer fits each sentence (each read by Claude, and the list by Alex); no word said two ways; `voice:audit` passes; build and lint pass; Alex OKs it.

### CUR-35 · 2nd grade: syllables
Story · P1 · M · needs: —
- **Why:** the plan above. Longer words are read a part at a time.
- **How:** two lessons to start: how many parts a word has (Luna says it, the child taps 1, 2, 3 or 4), and reading a word split in its parts ("rab-bit") to find its picture. The parts are the dictionary's.
- **Complete when:** two lessons, each with at least 20 questions; the count is right for every word, held by a check on its written parts; `voice:audit` passes; build and lint pass; Alex OKs it.

### CUR-36 · 2nd grade: word parts, un-, re- and -ful
Story · P1 · M · needs: —
- **Why:** the plan above. A few word parts open up many new words.
- **How:** what a part does ("un- means not"), then which word means it: "Which word means not happy?" (unhappy, and two wrong ones with a part of their own). One lesson a part, then one with all three.
- **Complete when:** four lessons, each with at least 20 questions or as many as there are good words for, said on the ticket; each question has one right answer, held by a check; `voice:audit` passes; build and lint pass; Alex OKs it.
