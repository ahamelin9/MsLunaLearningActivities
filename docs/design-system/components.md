# Components: the kit

The kit is the set of pieces every screen is built from. It lives in
`src/components/kit/`, one folder per component, with `kit/index.ts` as the
list. Restyling the app means changing these, not every screen. The Kit page
(`npm run dev`, then `/?kit`) shows each one in every state, light and dark
(DES-20).

## Rules

1. **If the kit has it, use it.** Don't restyle a kit component from a screen.
   A different look is a new variant, made in the kit.
2. **Twice makes a component.** A pattern used in two places becomes a kit
   component, or a variant of one. A one-off stays in its screen's folder.
3. **Three files per component**, in `src/components/kit/<Name>/`:
   - `<Name>.tsx`, opening with the header comment (template below);
   - `<Name>.module.scss`;
   - `<Name>.kit.tsx`, which shows every state on the Kit page.

   Export it from `kit/index.ts`.
4. **Component tokens come first.** The top of the module declares the
   component's tokens (`--button-bg: var(--action)`), each mapped to a role.
   Variants swap only those tokens. Nothing in a component uses a raw value.
5. **States go in `data-state`** (`data-state="wrong"`), never in class names
   built from strings.
6. **A kit root never sets its own outer margin or position.** A screen may pass
   a `className` for layout only (margin, grid area, alignment).
7. **Check it in both modes:** every state on the Kit page, light and dark,
   then `npm run lint`.

## What's in the kit

| Component | What it is | Variants and states | Ticket |
|---|---|---|---|
| `Icon` | The drawn icon set: round-capped strokes in `currentColor`, no colour of its own | check, clock, lock, unlock, chevron and arrow left/right, home, speaker, mute, ear, replay, gear, info, book, dice, play, star, sparkle, close, trophy, lightbulb, sun and moon (home's day/night button, DES-16), apple (the Teacher’s corner, DES-29), key (the power-up key, GAME-17), expand and shrink (four corners pointing out or in: the full-screen button, `os/FullscreenButton`, DES-34); sizes 16, 20, 24, 32, 40 (the ListenCue's ear) and 96 (the done screen's mark); filled | DES-7a (done), 96 DES-22d, sun and moon DES-16, apple DES-29, expand and shrink DES-34 |
| `ChunkyButton` | The pressable button with a hard ledge | action, accent (Luna's own: "Hear my clue"), secondary, quiet (dashed), icon; sizes 48 and 64; an icon before or after the words; pressed, disabled, selected (`aria-pressed`: the picked one in a pick-one row takes the action look, DES-9b); prompt (the Round board's pill a game puts by its text, "Say it again", "Read it to me": the soft accent, round ends, no ledge, the reading type in bold, a speaker icon; disabled while the child should try first; DES-22b); hold (`onHold`: the grown-up gate, SET-1. It opens only after a press held for `--dur-hold`, while a ring of the action colour fills round it; a quick tap only shows a small "Grown-ups: press and hold" note. On the home screen's gear, the library's gear and the library's grade button, and muting Luna beside her in the library, SET-2; `holdNoteAt="start"` lines the note up with the button's left edge, for a button near the screen's left); `iconOnlyOnPhone` (on a page marked `data-device="phone"`, a button with an icon shows the icon alone in a square, its words clipped but still read out: the header's Home, DES-32a); `iconOnlyWhenNarrow` (the same under `bp(narrow)` too, so on the portrait iPads as well as phones: the header's Library and Again, so a game's name has room beside the full-screen button, DES-35); on a phone a prompt may wrap onto two centred lines (DES-32a) | DES-7a (done), accent DES-7b, prompt DES-22b, hold SET-1, holdNoteAt SET-2, iconOnlyOnPhone DES-32a, iconOnlyWhenNarrow DES-35 |
| `PaperCard` | The card surface | flat, card, lifted; reward (the done screen's panel for a new reward: flat, a thick dashed accent border, as on the Done board) | DES-7a (done), reward DES-22d |
| `Chip` | A small pill: tag, count or time | time ("about 5 min"), took ("took 4 min"), accent ("Up next", "12 min today"), count (stars), rare and super-rare (a squishy's colour tag, with `shimmer`); `ground="well"` for a chip on a well. `TimeChip` is a preset: `minutes`, `took`, `highlight`, `shortWhenNarrow` ("about" is clipped but still read out where its row is too narrow for it: on a phone page, DES-32a, and at any size in a size container under the `time-short` width, BUG-37: a Tile's time on the iPad mini); skill (a game's skill tag: a label, not a button, so no fill, an `--edge` ring and the tag's corners, and it wraps onto more lines in a narrow box, DES-33); area (a game's ELA area, the chip before its skill: filled with the well, in the full ink, the tag's corners, so the bucket and the skill read apart, GAME-15) | DES-7a (done), rarity tags DES-7c, short on a phone DES-32a, skill DES-33, shortWhenNarrow BUG-37, area GAME-15 |
| `Tile` | A card with a picture area and a name | the Play Shelf's games; picture tints 1–5; pressed; picked (`aria-pressed`: the picked one in a pick-one set takes the action look, its picture keeping its tint and ink; Grade Select, DES-9c; or each picked one in a pick-many set, this week's words, CUR-9); disabled (faded as a disabled ChunkyButton is, and doesn't sink: the unpicked ones once a pick-many set is full, CUR-9); `tag`: a game's skill as a skill Chip under the name, part of the tile (a tap on it presses the tile; DES-33); `minutes`: a game's "about N min" TimeChip under the name and the tag (PRG-6); the time's row is a size container, so in a tile too narrow for "about" (the iPad mini's Play Shelf, a phone's) the time is "N min" (BUG-37); `area`: a game's ELA area, an area Chip before the tag, the two on a row that wraps; `description`: what the game is, under its chips, in the reading font a size down, not bold, for the grown-ups, as each game's card on the teacher's site has one: one simple sentence for the shelf's grade, with no bold line under it (GAME-16); the time sits at the tile's foot, so the times in a row line up (GAME-15) | DES-7a (done), picked DES-9c, minutes PRG-6, pick-many and disabled CUR-9, tag DES-33, narrow time BUG-37, area and description GAME-15, one sentence GAME-16 |
| `Modal` | A lifted card over a dimmed screen, with a 48px close button | grown-up screens (the Teacher’s corner, trophies); open, closed. The browser's Back closes it, or does its `onBack` (DES-45). A kit root with its own position (fixed), like `Petals`; not in a portal, so it keeps its screen's mode | DES-7a (done) |
| `Choice` | **The only answer button** | letter, word, phrase (a few words in the reading type, an answer tall: Story Corner's answers, DES-22c), picture × idle, pressed, wrong, right, revealed, faded/disabled, picked (GAME-10b), found (a part of the answer in its part's own colour, `colour` blue, purple or soft, with no ledge: Mochi's preposition, object and phrase, GAME-22d). `mark` puts a round cross on a wrong one and a check on a right one, for an answer that stays marked (GAME-22c). Controlled: the screen sets `state` and clears `wrong` with `afterMotion('emphasis', …)`. A picture's `caption` is passed only once solved where the picture is the target (What's Missing? names every choice from the start: its target is the one that's gone) | DES-7b (done), phrase DES-22c |
| `ListenCue` | The "?" arch that holds the target's place | waiting (a slow glow), tapped (the glow once, as a ripple), found (with the Round board's burst of five sparks; none under reduced motion); a letter or a word; a `picture` in the "?"'s place for "the first letter of 🐱". It renders its `answer` only when found | DES-7b (done), burst and picture DES-22b |
| `SpeechBubble` | Luna's line in a card with a tail | tail left or bottom; optional "Hear my clue" button (`onClue`); no tail, for a perch without her (a game with its own Luna), its line then a 48px button that says it again (`onLine`) | DES-7b (done), no tail DES-22a |
| `StarRow` | 0 to 3 stars | 24, 48 or 96 (the end screen's); still, or landing one by one (`animate`); earned stars golden in `--illo-star`. A star still to earn is a dashed outline in `--soil-deep`, empty (Alex, 2026-12-11); on a filled surface (a picked card) set `--star-edge: currentColor` (Word Quest's world cards) | DES-7b (done) |
| `ProgressBar` | One bar in segments | lessons (with "N of M lessons done"), rounds (thin, for a lesson's top bar and the up-next card). `done` and `total` come from the data; the fill grows with the soft spring | DES-7c (done) |
| `CountdownPie` | A round's time left: a pie that empties, the seconds in its middle | `left` (seconds, a fraction moves the pie smoothly) and `total`; sized as a header button, flat (not a button), a timer to a screen reader. On a phone its ring is thinner (`--pie-ring`), so two digits in the 1.3× label stay off it. The shell's `RoundTimer` runs its clock: it starts with the round, while Luna asks (CUR-18), holds while an answer is said or the tab is hidden, and steps once a second under reduced motion. In every game at 1st and 2nd grade, none in lessons (CUR-24); Muddled Cards and Story Corner get a fresh one each step (`timerPerStep`, CUR-29) | CUR-16 (done) |
| `LessonCard` | A lesson on the library | done (check badge, "took N min"), up next (glowing border, a centred "Up next" tag, "about N min", a "Practice 1 of 3" chip once a good play is in, a rounds bar once started), locked (dashed on the well, lock badge, wobbles on tap and doesn't sink); open (the plain card, no badge, glow or tag, with up next's time, practice chip and rounds bar: a lesson the Teacher's corner's "Unlock all" opened, OPS-17); pressed; no time (`minutes` left out: no chip, until PRG-6 measures them); opened (the lesson that just opened pops in once, then glows; none under reduced motion); compact (a done lesson as a round 64px chip, its number and the check, its time said in its label only: the library's row of lessons done, CUR-28). Its state comes from `lessonStates` (PRG-7) | DES-7c (done), no time and opened DES-13, compact CUR-28, open OPS-17 |
| `SkillCard` | A skill on the library: a bucket of its lessons (`bucketsFor`), with its emoji, name and a thin bar of lessons done ("2 of 5") | done (check badge), up next (holds the lesson up next: glowing border and a centred "Up next" tag, as the LessonCard's), started, waiting (none open yet: dashed on the well); open (`aria-expanded`: the shelves' `--soil`, its count in `--ink`, its lessons the ones showing; the library's tray shares the fill); pressed. Its state comes from its lessons' `lessonStates`; no round 2 board, Alex OKed the look in CUR-7's mock | CUR-7 |
| `Squishy` | A collectible squishy | the board's 18 kinds (`drawings.tsx`); oat, caramel, toffee, cream, cocoa (usual), blush, butter, sage, sky, lilac (rare, a sparkle), honey (super rare, a gold sparkle, drawn in its kind's look: swirl, shimmer or glow, `looks.ts`; Little Moon, Cloud and Heart move, and hold still under reduced motion); sizes 64, 96, 128; squishes on tap; ghost (its shape, greyed) and "?" slot wobble; `fit` shrinks it to its column, a size container (the shelf in a narrow or zoomed-in window); `SquishyDots` for the colours found and still to find, pickable (`picked`, `onPick`): each colour found a button, a 24px dot on a small ledge in a zone at most 32px wide (a marked exception), the one showing ringed; `still`: the drawing alone, not a button, hidden from screen readers and with no sparkle, for a squishy inside another control (Word Quest's My Explorers button wears the explorer's face). Its colours come only from `_illustration.scss` | DES-7c, PRG-5b, DES-37, GAME-12e |
| `PearlMoon` | The one-of-a-kind squishy at the top of the shelf's arch, in her glowing niche | a "?" until the shelf is full, then her drawing; the niche glows, a light sweeps it and three sparkles twinkle, all still under reduced motion; the "?" wobbles and she squishes on tap | PRG-5b |
| `Switch` | An on/off setting for grown-ups: a 48px target with a sliding knob | off, on (the action colour), disabled; `role="switch"`, named by `label`. The Teacher’s corner's sound effects, Ms. Luna's voice, Less Motion and Unlock all (OPS-17) | DES-9b (done) |
| `TextField` | A box a grown-up types in, its label above (children never type: their answers are `Choice`) | idle (a well), focus (the ring), wrong (the try-again edge and wash, its `note` read out). The site's password page, and Unlock all's password in the Teacher's corner (OPS-17) | OPS-14 |
| `ListRow` | One row of a list to pick from, as in a Mac's sidebar, for grown-ups: an emoji, a name and a quiet note under it (children pick with `Choice` or `ChunkyButton`) | idle (no fill, on its list's well), pressed (the card), picked (the action look, as a pick-one `ChunkyButton`'s, with `aria-current`; the soft accent stood 1.05:1 off the well), focus (the ring). The teacher's corner's sidebar | DES-38 |
| `Highlight` | Words with the words searched for marked in them, as a search on a Mac marks what it found; `searchWords` and `holdsAll` (in `search.ts` beside it) split a search box's words and say whether a text holds them all | plain, or each match (any case, inside words too) on `--accent`, the role for highlights, in `--accent-ink`; one span, so a Chip lays it out as one piece of text. The teacher's corner's search | DES-38 |
| `KeyTable` | A game's power-up key (GAME-17): each special thing it has, drawn as the game draws it, with its name and what it does in one sentence; a tap on a row has Luna say that sentence. A thing that holds others (Boat Race's mystery box, GAME-19) has them under it, set in beside a line, with a label ("Inside the mystery box"). It sits in a `Modal`, opened from the game's start page ("See all power-ups!") and the key on Luna's perch, and the game waits while it's open | idle (a card with an edge and a ledge, as tappable things are; its picture in a well; a speaker icon), pressed (sinks onto its ledge), hearing (the soft accent, its speaker in the accent's text) | GAME-17 |
| `HowTo` | How to play, step by step (GAME-18a), between a game's start page and its first round, as an iPhone's first-run screens: first an opening page (GAME-20: the game's picture, "Let’s learn how to play first!", "Show me how" and "Skip to game"), then a bar of one section per step (a tap goes to it, each a tap target wide) with "Skip to game" beside it (under it, at the right, where there's no room: nine steps on an iPad mini or a phone), the step's line in large type (Luna says it; her bubble stays away so it shows once), a large stage where the game's own pieces act the step out, Back bottom left (not on the first step) and Next bottom right ("Let's play!" on the last). The stage is a size container, so a step's pieces can fit themselves to it; they're inert, and a step's animation holds still on its last frame under Reduce Motion (`useLoop`, `games/shared/howTo.ts`) | the bar's sections: done and current (the action fill), to come (the well); focus (the ring) | GAME-18a |
| `Luna` | Ms. Luna, the pencil the teacher picked (DES-43; an owl until 2026-12-21) | 8 moods (idle, happy, cheer, think, oops, surprise, listen, sleepy), each a pose of one drawing; blinks in idle, happy, think and listen; talking follows the voice by itself (her beak moves only while a clip plays; `talking={false}` keeps her quiet while someone else speaks); `float` for screens where nothing is being played; any `size`; tappable with `onClick`. Her colours come only from `--illo-luna-*` | DES-15 (done) |
| `Flower` | A flower in its mound of soil: the garden a won round grows (never progress) | daisy, red rose, blush rose; small, medium, large (56, 64, 84px wide); still, or `grow` (the shared grow-in on its `step`, a little after the step before, then the shared sway). Its colours come only from `_illustration.scss`; the soil is `--soil` | DES-11 |
| `Petals` | Petals drifting down instead of confetti | at once (a won round) or `delayed` (the done screen, once it has arrived); `count` (30). Each falls once; mount it again with a new `key` to drop them again. It fills its nearest positioned parent on `--z-celebrate` and places itself, as the Modal does; it never takes a tap. None under reduced motion | DES-11 |
| `MilestoneMoon` | The crescent moon in Luna's round black glasses, who visits for big milestones (round 2 Ms. Luna board, moon 6) | happy (open eyes that blink, a small smile), cheer (smiling eyes, a wide smile, rosier cheeks); she rocks gently; talking follows the voice by itself (her mouth moves only while a clip plays); any `size`. Her colours come only from `--illo-moon-*`. The done screen's `MoonVisit` brings her in (DES-17) | DES-17 (done) |
| `PopUp` | A short note popped up in a game saying what just happened, most often what was won ("+2 tickets!"; screens.md, rule 10) | with `art` (a ticket, a star) or words alone; in (the shared pop), leaving (fades), gone (hidden, left in place); stays `POP_UP_STAY_MS` (2.5 s) to be read, under reduced motion too; a new `key` pops it again. `tone`: won (edged in `--right-edge`) or lost (the try-again red: "Whirlpool! Back 1 space.", GAME-14); `at`: top or bottom of the nearest positioned box (bottom where what's under it is done with, GAME-14). A lifted pill on `--z-float`, centred; never takes a tap; `role="status"` | GAME-13f, GAME-14 |
| `StepTracker` | The steps of a question that has more than one, joined in a row under "Step 2 of 3"; never tapped, so no ledge | each step done (the right soft, a check), now (the action fill, or its own `colour`) or next (quiet, its colour along its foot); two steps or more; "Both steps done!" at the end. Sentence Bakery's Build & fix and Mochi's level 4 | GAME-23d, in the kit GAME-22e |
| `TapWords` | A sentence whose words are tapped: it reads as plain text, and a word's tile comes up only around the one being touched or picked. Mochi's levels 3, 4 and 6 | each word's states are `Choice`'s (its `plain` look), plus open (under the pointer or the finger, or reached by keyboard); `word` or `phrase` size; neighbours slide apart to make room, and no word changes line | GAME-28 |
| `Verdict` | How an answer went, in words where the answer is (screens.md, rule 10) | right (`--right-soft`, edge and text) or missed (the try-again soft, edge and text); the reading font, bold, popping in (still under reduced motion); no taller than `--target-chrome` so it can sit in a row of chrome; `role="status"`; a new `key` for new words pops it again | GAME-14 |

## One answer language

Every answer button is a `Choice`, so a right and a wrong answer look the same
in every game and lesson (DES-11).

| State | What it looks like | When |
|---|---|---|
| idle | A card with an edge ledge | Waiting |
| pressed | Sinks, the ledge shrinks | While touched |
| wrong | Try-again tint and edge, a wobble; clears when the wobble ends | A wrong tap |
| right | Right fill, a pop and a glow ring | The right tap |
| revealed | A dashed accent ring with a soft accent fill | After repeated misses, the app points at the answer (FB-2). The one time it does so unprompted |
| faded / disabled | Faded, can't be tapped | The other choices once the round is solved |
| picked | The action edge and its glow ring, solid | One of several picked before a Check (Boat Race's two supporting details, GAME-10b); a tap unpicks it |

**Game pieces aren't Choices** (bubbles, cookies, bugs, memory cards, word
tiles): their shape is the game. They live in their game's folder but use the
same `data-state` values, the same state roles and the same motion, so right
and wrong still look alike everywhere (DES-11; the games take them on in
DES-22b, DES-22c and DES-23):

| `data-state` | Roles | Motion |
|---|---|---|
| `wrong` | fill `--try-again-soft`, edge `--try-again-edge` | `--motion-wobble`; the screen clears the state with `afterMotion('emphasis', …)` |
| `right` | fill `--right`, ink `--right-ink`, edge `--right`, ledge `--right-edge`, plus `--glow-ring` | `--motion-pop` |
| `revealed` | fill `--accent-soft`, a dashed `--accent-edge` edge; still tappable | none |
| `faded` | the piece at 0.4 opacity; it can't be tapped | none |
| `found` | a `Choice` that's a part of the answer: its part's colour (`--part-*`) or `--accent-soft`, no ledge | none |

A piece with no fill of its own (a bubble, a cookie) takes the edge, ledge,
glow and motion, and keeps its drawn colours.

**`revealed` is "show me" (FB-2):** from the third miss in a round the shell
calls the game's `reveal`, and the answer's piece takes `revealed` until it's
chosen: Letter Jar's letters still to catch, Bubble Sounds' bubbles with the
sound, Letter Cookies' cookie and the jar letters (edge only, keeping their own
colours), Muddled Cards' pair tried again (face down), the next word's tile in
Sentence Bakery (then its first word, and its end mark), the hunted word in Story Corner, the preposition or its object in Mochi's levels 3 and 4, and the right Choice in
What's Missing?, Treasure Path, Story Corner's question and every lesson
(`choiceState(…, revealed)`). Luna says a reveal line instead of another
"try again".

**The right colours mean a right answer, and nothing else** on a game's
screen: what a child reads and works from (a passage, Boat Race's main idea)
sits on a `--well`, never in `--right-soft` (Alex, 2026-12-08: "how come main
idea is green -- it isnt a success state?").

**A game's pieces sit straight on the stage** and use its room: a card of
their own inside it reads as "a box within a smaller box" (Alex, 2026-12-08,
of Boat Race's question card). A well or a Choice is surface enough. Older
games still have one (Treasure Path's stone).

**The stage speaks the same language** (GameShell, `data-flash`): a miss turns
its edge `--try-again-edge`, a win `--right` with the `--right-edge` ledge and
`--glow-ring`, as a wrong and a right Choice do.

**A won round** (DES-11): the answer pops, the stage's edge turns right, and a
little garden grows from the stage's bottom corners, as on the Round board: a
daisy, a rose and a daisy on each side (`Flower`, one `step` apart, then
swaying). It grows behind the round's pieces, so it never covers an answer,
and it leaves with the round. `Petals` drift down over the stage and the
perch and keep falling into the next round's first second. The done screen
drops the same petals once it has arrived. None of it takes a tap; under
reduced motion the flowers are simply there and no petals fall.

## Luna on screen

**One Luna per screen** (DES-12), and no picture of her beside her. A game that draws her on its own stage sets `ownLuna` on its
definition (Letter Cookies), and the shell's perch then shows her line without her
and no tail; tapping the line says it again. `ownLuna` can also be a
question about the round: Boat Race sets it only for a child racing alone,
when Luna rides in her own boat (GAME-10a, waiting for Alex's OK). `layout-audit.mjs` (know-how)
fails a screen with two. While the milestone moon visits (DES-17), Luna stays
with `talking={false}` and only the moon talks.

Where space is tight (the library), her line is spoken with no bubble and
tapping her says it again (DES-21). Beside her there, a kit icon button mutes
and unmutes her: the same setting as Settings' "Ms. Luna's voice".

Her moods, each a pose of the one drawing (`Luna.tsx`'s `POSES`). Pick one by
what's happening, and let the line and the mood agree:

| Mood | What it's for | Where it's used today |
|---|---|---|
| `happy` | Her everyday face: hello, a start screen, a calm "well done" | the library (and most of its greetings; each greeting line carries its own mood), Grade Select, start screens, the perch's default, Letter Cookies waiting |
| `cheer` | A right answer to celebrate, a streak, a finished game or lesson | the perch after a win, the done screen, Letter Cookies chewing |
| `think` | Let's look again: a second miss, a clue. Never a telling-off | the perch from the second miss, with the spoken hint |
| `oops` | A little slip: a first miss, a wrong cookie, her own mishaps (lost glasses). It's about the moment, never the child | the perch on a first miss, Letter Cookies spitting out a wrong cookie, the library's greeting "I dusted the shelves AND lost my glasses" |
| `surprise` | Something found or a fun fact: a reveal, a streak, "letters are hiding!" | the perch on a reveal or a streak, the library's greetings that tease ("some letters are hiding"), Luna's Pick |
| `listen` | Asking the child to listen again | the perch's "Let's listen one more time" |
| `idle` | Resting, nothing going on | not used yet (Treasure Path's walker was the last, gone in DES-12) |
| `sleepy` | Night, or a long pause | not used yet; there if DES-16's night or a wait wants her |

## Anatomy of a kit component

The header comment opens every kit `.tsx`:

```tsx
/**
 * ChunkyButton: the pressable button with a hard ledge.
 *
 * Props:  variant: 'action' | 'secondary' | 'quiet' | 'icon' (default 'secondary')
 *         size: 48 | 64 (default 48) · icon?: IconName · onClick · children
 * States: idle · pressed (:active) · disabled
 * Tokens: --button-bg, --button-ink, --button-edge, --button-ledge, --button-radius
 * Reads:  --action, --action-ink, --action-edge, --card, --ink, --edge,
 *         --radius-tile, --press-depth, --motion-tap
 * Board:  Library header, the Done screen's actions
 */
```

The module declares its tokens at the top, and variants only swap them:

```scss
@use 'styles/mixins' as *;

.root {
  --button-bg: var(--card);
  --button-ink: var(--ink);
  --button-edge: var(--edge);
  // …layout and the rest read only the tokens above, roles and the space scale
}
.root[data-variant='action'] {
  --button-bg: var(--action);
  --button-ink: var(--action-ink);
  --button-edge: var(--action-edge);
}
```

`<Name>.kit.tsx` renders every variant and state, so the Kit page picks it up
without being edited. Its default export is a component with no props; the
page shows it under the folder's name, once per mode. Lay the states out with
`Specimens` and `Specimen` from `src/dev/KitPage/Specimen.tsx`, so every
component reads the same way (`onCard` for pieces that sit on cards, `frame`
for an overlay). A pressed state is held with `data-state="pressed"`, which the
`press` mixin treats like `:active`.

## Adding a component

1. **Check it's really new.** Is it a variant of something in the table above?
   Then add the variant to that component instead.
2. **Make the folder:** `src/components/kit/<Name>/` with the three files and
   the header comment.
3. **Declare its tokens** at the top of the module, mapped to existing roles. If
   no role fits, go down the ladder in [fitting-in.md](fitting-in.md).
4. **Export it** from `kit/index.ts`.
5. **Check it:** open `/?kit` and look at every state in light and dark, then
   run `npm run lint`.
6. **Record it:** add it to the table above and, if it came from a ticket,
   update the map's status row.

## Changing a component

Change its tokens or its module, and every screen follows. Check the Kit page in
both modes, and take before and after screenshots of the screens that use it.
If a change alters how something looks to a child, Alex OKs it (the teacher too
if the direction changes).
