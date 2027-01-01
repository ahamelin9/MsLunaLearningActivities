---
name: know-how
description: Ms. Luna's solved problems and how-tos, so they never need troubleshooting twice. Read it before troubleshooting anything here, especially when Luna sounds like the robot/browser voice, a clip is missing, speech overlaps or is cut off, or a fix has to be proven in a real browser (silent checks that log every clip), and for how to check a change (`npm run check`) or why a check is slow or flaky. Add an entry after solving anything that took troubleshooting; the know-how hook reminds you when a ticket closes.
---

# Ms. Luna know-how

Problems we have already beaten, and how. **Look here before troubleshooting:**

```bash
npm run know -- luna robot voice                  # by words: the best places it's written, file and line
npm run know -- src/apps/reading/games/BoatRace   # by path: what's known about it, and the checks it wakes
npm run know -- BUG-44                            # by ticket
```

It searches every skill, `docs/`, the tickets and the changelog. Read only the
entry it points to. If nothing answers, and solving it took real
troubleshooting, add an entry when you're done.

For checking a change, go straight to [checking.md](checking.md).

## Adding an entry

Add one when getting to the fix took a wrong first theory, a check you had to
build, or a tool that misbehaved. Skip routine fixes.

1. Put it in the topic file it fits best, as a `## ` heading named after the
   **symptom** as Alex would describe it ("sounds like the robot voice"), not
   after the code.
2. Four short parts: **Symptom**, **Cause**, **Fix**, **Check**. Name files and
   commands. Add the date and the ticket ID if there is one.
3. `npm run know -- --index` writes the index below. `npm run check` fails if
   it's behind, a link is dead, or a file passes 300 lines.

- Rewrite an entry that turns out wrong; don't add a second one beside it.
- **A file near 300 lines, or a topic of its own:** make a new file next to
  this one, starting `# Know-how: <title>` with a `Related:` line that links
  its neighbours, and link it from one of them.
- Reusable scripts go in this folder, not in the scratchpad, which is deleted
  after the session. A new check also gets its row
  ([Adding a check](checking.md#adding-a-check)).

## Every entry, by file

<!-- index: npm run know -- --index -->
- **[app-checks.md](app-checks.md), do the settings, theme and rewards work?:** Does the grown-up gate hold? (SET-1) · Can anything turn the app to night? (DES-46) · Does every setting do something? (DES-30) · Does the Teacher's corner fit? (DES-29) · Settings saves over and over when offline (BUG-10) · Does the milestone moon visit when she should? (DES-17, BUG-25) · Does every done screen fit, and does the moon cover nothing? (BUG-40, BUG-41) · Does a squishy speak on its first squeeze only? (BUG-30)
- **[checking.md](checking.md), checking your work:** How much to test, and when · `npm run check`: the one command · Adding a check · What stops a new thing undoing this · Keeping it quick
- **[content.md](content.md), words, answers and what gets dealt:** A wrong answer is also right, or gives the answer away · The same things come up over and over (GAME-8) · A share that holds in a short play, not just on average (GAME-7) · A sight word on screen in Luna's own words (CUR-3, BUG-27) · A game that reads its own answer aloud (GAME-4) · A game never asks for some letters (BUG-21) · Luna's clue says something that isn't true (BUG-33)
- **[deploy.md](deploy.md), getting it live:** The site stopped updating after a push ("still the same sounds") · The deploy failed: "exceeds the Workers Free limit of 20,000 static asset files" · `wrangler dev` won't start: "spawn EBADF" · It works on the Mac and fails in a cloud session, or a fresh copy
- **[drawing.md](drawing.md), CSS and drawings:** A screen sets a kit component's size, and nothing changes · An arch comes out with square bottom corners · A drawn path's lines go fat or thin as its box stretches · A drawing placed by top and bottom keeps its own height · A drawing comes out solid black · A hover look sticks on the iPad after a tap · The build says a breakpoint "isn't a valid CSS value" · A move to CSS modules: proving nothing changed, even what no screenshot shows
- **[fitting.md](fitting.md), does it fit the screen?:** Does every screen fit on every iPad? · Does it work on a phone? (and an iPad shot came out as a phone) · A row runs out of its card when the browser is zoomed in
- **[flaky-checks.md](flaky-checks.md), a check that fails now and then:** A rare space never comes up in a check's race, so its step passes with the feature off · A check reads a turn after it's over · A check fails now and then, after new content of a new shape · A check fails in a long run and passes alone · Two long checks fail mid-play for no reason · A rule changes, and the checks that count go stale · A check fails only at night · A check reads what Luna said as a round opened, and finds nothing · A check reads a pop-up that has already started to fade · A fit check fails after a tile grows, though nothing moved · A check for "no target in the words" flags plain English · Browser checks crawl or fail overnight, each time in a new place · table-check says the last rows of the table are missing
- **[games.md](games.md), games that misbehave:** A right answer, and "Next" never comes · A boat is stuck, going back and forth on the same spaces · A tap counts twice, or a drag let go anywhere still counts (BUG-2) · After a quick tap on Next, the next answer does nothing · Pieces that move every frame, and proving React isn't (GAME-3) · A boat slides when the words beside it change · The bar says fewer than a play really asks ("only 2, some are 4") · A screen plays the wrong speed (BUG-8)
- **[layout.md](layout.md), how rows and pop-ups are laid out:** A row's words squeeze onto two or three lines in a window between the iPads' sizes · A pop-up covers the map, the question or the turn's words · A comma sits alone at the start of a line · Words in a sentence look oddly spaced ("weird spacing") · A card's row of pictures is squeezed, or slides under its buttons (PRG-5a)
- **[library-checks.md](library-checks.md), do the library and lessons work?:** Do lessons open in order? · Is a lesson learned when it should be? (CUR-6) · Does the library stay short? (CUR-7) · Do this week's words come first? (CUR-9) · Is every lesson and game on the teacher's cheat sheet? (CUR-8, DES-38) · Does Luna say a skill's name when its card is tapped? (CUR-10) · When does Luna greet on the library, and does her mute work? · Is there one right answer when a lesson is done by ear? (CUR-32)
- **[navigation.md](navigation.md), getting between screens:** How Back works, and adding a screen · An address that may not open draws nothing · Two history changes become one · After a reload, an old line plays over the first tap · A check reloads and never finds the home screen · The shots differ in every round, though nothing changed
- **[new-content.md](new-content.md), adding a game or content:** How new content is written · A new game fails checks it never touched ("no adapter", unrendered lines) · A game's check passes, then fails once its lines are rendered · A deck check fails a game that deals a whole round at once · The voice audit doesn't hear a game's sentences · Checking a drafted content list before Alex reads it · Checking every lesson's text without a browser
- **[proving.md](proving.md), proving a fix in a real browser:** Proving a fix in a real browser, silently
- **[round-checks.md](round-checks.md), does a round work?:** Does the perch work? (Luna's line, the clue, the flash, the win) · Does the power-up key match the game, and does the game wait? (GAME-17) · Do the how-to steps go where they say, and show nothing real? (GAME-18a) · Does the round's countdown work? (CUR-16) · Does "show me" point at the answer? (FB-2) · Luna's beak moves when no clip is playing (or stops mid-sentence)
- **[shots.md](shots.md), screenshots:** Two screenshot runs of the same code don't match · Proving no screen changed when nobody took a "before" · New chrome changed every screen: did the screen under it move? · In the Kit page shots, a right answer looks smaller than it is · The prototype doesn't follow the canvas's light/dark button
- **[tooling.md](tooling.md), the shell, lint, hooks and the Mac:** A perl one-liner broke a file (a lost `@include`, a mangled pattern) · A shell command is refused as a removal, though it deletes nothing · A background wait loop never ends, though what it waits for finished long ago · A browser check takes half an hour · A check typed into a box, and its words were added to what was there · Two files differ only in capitals, and the build breaks · A script's `.replace` changed the code it was pasting · Prettier isn't this project's formatter · The backlog guard refuses a command that doesn't change the backlog · Auto mode refuses to write a git hook file · Lint says a click handler calls `Math.random` "during render" · Lint suddenly fails with dozens of errors in `.d.ts` files nobody wrote · A luna-board mod test can't find the file it reads · A page of raw code pops up in Alex's browser · The preview won't start: "Vite requires Node.js version 20.19+" · Two copies of the app break each other's pages ("504 Outdated Optimize Dep")
- **[voice-recording.md](voice-recording.md), recording sounds:** A check of the recording page hangs: headless Chrome never answers the microphone · A recorded take keeps its silence and the key click after trimming · A recorded R, ER or blend comes out of the converter with no R · Some recorded sounds sound like "a different bot entirely"
- **[voice.md](voice.md), Luna's voice and her clips:** Luna sounds like the robot (browser) voice · A new line says "ay" for "a", or needs a clear pause · A letter sound sounds wrong ("buh", "TV static", robotic) · Two voices at once, or a line cut off · Luna sounds deep, slow or shaky on one screen (a whiteboard, a TV) · Sounded-out words sound too far apart to blend · A voice render stopped part way starts over
- **[writing-checks.md](writing-checks.md), writing a check:** Testing time: a clock you can move and a tab you can hide (PRG-6) · A check needs a screen's own CSS module class · A check sets the save, and the app doesn't see it · A check changed the save, and the app put it back (OPS-17) · A check's quick taps lose a pick (the start screen forgets one) · A squishy a check saves comes back as a different one · A drawing that slides in covers the button a check taps · A reduced-motion check says animations still run, but nothing moves · A hook test says nothing, but the hook is fine · Fullscreen in headless Chrome, and an older Safari · A check tests the wrong server (5199 written into it) · Trying an idea, or breaking a feature on purpose, without touching `src`
<!-- /index -->
