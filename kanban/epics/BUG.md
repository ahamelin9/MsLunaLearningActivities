# BUG — Bugs

### BUG-42 · An iPad that sleeps mid-round can come back to "the time ran out"
Bug · P2 · S · needs: — · likely
- **Why:** found chasing a failed check in GAME-23g (2026-12-24). A round's countdown (1st and 2nd grade) reads the time every tenth of a second and takes off whatever has passed since. A page held still for 33 seconds, then let go, lost all of it at once: Luna said "Oh, the time ran out!" and the round lost its star (confirmed in Chrome). A hidden tab is meant not to count, but the countdown only skips time if it gets to run while it's hidden, and a sleeping iPad stops the page altogether. So a child whose iPad sleeps, or who switches apps, may come back to a lost star. Not tried on an iPad. In every game with a countdown, since CUR-16.
- **Built (2026-12-30), waiting for Alex's iPad:** a gap of 3 seconds or more isn't charged (`RoundTimer.tsx`). `timer-check only=asleep` holds a page still and fails on the old countdown; the checks that ran the pie out in one jump use `play-on.mjs`. `timer-check` and `time-check` pass.
- **Complete when:** a page held still for a minute, hidden or not, comes back with the countdown where it was, in a check that fails on today's; `timer-check` and `time-check` pass; Alex locks an iPad mid-round for a minute and the countdown goes on from where it was; build and lint pass.
