# VOX — Luna's voice: letter sounds and words

Every letter sound, letter name and word Luna says should sound like a teacher
saying it. From the voice audit of 2026-10-28: every clip was run through a
phoneme recognizer (wav2vec2, English sounds only), Whisper and a formant
tracker, and fixes were rendered to hear side by side on the **Sound Check**
page (an artifact; Alex's picks are saved in its `picks` collection, read with
the ArtifactData tool). The audit kept Kokoro: it is one of very few good
voices that takes exact phonemes, which phonics needs, and the problems are
in how we cut the letter sounds and how it ends a word said alone. From
2026-11-23 every letter sound and letter name was Alex's own take, converted
into Luna's voice (VOX-7, VOX-8, VOX-9 in the changelog), while words and
lines stayed Kokoro's. **Since 2026-11-25 the recordings are switched off**
(VOX-11): they didn't work as well for the teacher, so the app plays the
generated sounds again. Where a ticket below says the letter sounds or names
are Alex's recordings, read the generated ones, until recordings come back.

**Next for the letter sounds (Alex, 2026-12-29): record all of them again,
said the way Jack Hartmann says them** (VOX-12 to VOX-14). The teacher asked
for every sound to be redone, though some are fine, and for his videos
([his channel](https://www.youtube.com/channel/UCVcQH8A634mauPrGbWs7QlQ)) as
the way to say them. He is the model we listen to: a person here says each
sound like him. His own audio is never downloaded, cut into clips, put in the
app or given to a voice tool, since YouTube's terms and his copyright need
written permission for that. Asking him for it is the last resort (Alex);
his contact page is <https://www.jackhartmann.com/pages/contact-us>.
**He said yes (Alex, 2027-01-02).** This changes VOX-12 and VOX-14, so they're
planned again before anything is built: his sounds may not need a person here
to record them. First, from his reply: what exactly he said yes to (his own
audio in the app, cut into clips, and public, as this repo is), any credit he
wants, and whether he sends files. YouTube's own terms still rule out
downloading from there without his or YouTube's permission. CUR-32's lessons say letter sounds on their own more than
any other, so they gain the most from better ones.

### VOX-12 · Nine sounds recorded the way Jack Hartmann says them: a pilot
Story · P1 · M · needs: —
- **Why:** the teacher wants every letter sound redone, with Jack Hartmann's as the model (Alex, 2026-12-29). She also heard Alex's own recordings and didn't take to them, so nine sounds go first, to find out whether this way is right before anyone records them all.
- **The nine, easy to hard (Alex: "a mixture of easy, medium, hard ones"):**
  - easy: M, S, short A
  - medium: B, W, short I
  - hard, the ones that can't be cut well from a word: R, L, TH (thumb)
- **How:**
  1. **From Alex or the teacher first:** which of his videos say the sounds the way she likes, and who records: her (her class knows her voice) or Alex.
  2. **The listening guide,** in `docs/voice/`: every sound the app says, each with a link to the moment he says it, held or quick, and what to avoid. Its rules come from `docs/voice/sound-standard.md`; where he and the standard differ, the teacher decides. Links only, never his audio.
  3. **Show the guide on the recording page** (`/?record`, `src/dev/RecordPage/`), beside each sound: listen, then say it. Three takes each, the nine in one sitting, so they sound like one person. If the teacher records, she can use Voice Memos and send Alex the files.
  4. **Measure the raw takes before she hears them** (the tools in `know-how/voice-audit/`): no "uh" after a consonant, R's low F3, L not a vowel, voiced where it should be, even loudness. A take that fails is recorded again.
  5. **No conversion into Luna's voice.** The converter lost R, whispered Z and made each sound a different voice (VOX-8, VOX-10). Only trim and level them.
  - **The repo is public:** the teacher's voice never goes in it. If she records, her takes stay in `scripts/voice/takes/` (git ignores it), and where the finished clips live is settled before anything is committed.
- **Complete when:**
  - the guide covers every sound the app says, each with a working link;
  - the nine are recorded, and each passes the measures above;
  - Alex has heard them and OKed them for VOX-13. The app's own sounds haven't changed.

### VOX-13 · Compare sounds: a page in the Teacher's corner
Story · P1 · M · needs: VOX-12
- **Why:** the teacher should judge the new sounds herself, on her own iPad, before they replace anything. Alex: "we should have a page for that I think in the teachers corner or something I can tell her to go to" (2026-12-29).
- **How:**
  - A "Compare sounds" row in the Teacher's corner (`SettingsModal`, behind the grown-up gate), opening a page built from the kit. Before-shots and a review sheet first, as with any screen.
  - One row per sound: its letters and a word that has it, play **A**, play **B**, and a pick: A, B or Neither. Which one is new isn't shown, and A and B swap from row to row, so she judges by ear.
  - A few words sounded out with each set (map, sit, ram), since sounds that are fine alone can clash side by side (VOX-10).
  - The app has nowhere to send her picks, so the page keeps them on her iPad, and a **Copy my picks** button makes a short text she can send Alex.
  - The new clips play on this page only.
- **Complete when:**
  - on the live site, the row opens the page, both versions of all nine play, and her picks are still there after a reload;
  - Copy my picks gives a text naming each sound and which version she chose, old or new;
  - no game or lesson plays a new clip;
  - Alex has her picks.

### VOX-14 · Every letter sound recorded again, and switched on
Story · P1 · L · needs: VOX-13
- **Why:** she asked for all of them to be redone, not only the bad ones (Alex, 2026-12-29). It waits for her picks on the nine, and splits into recording and switching on once those are in.
- **If she turns down the nine:** stop and ask her what's off in each before recording more. The last resort is asking Jack Hartmann for written permission to use his own sounds.
- **How:**
  - Record every other sound with the same person, room and guide: about 45 sounds, then the blends. Measure them as in VOX-12 and put them on VOX-13's page in groups.
  - Give the renderer the new set in place of Alex's old recordings (`USE_RECORDINGS` in `scripts/voice/render.mjs`, `scripts/voice/recorded/README.md`). Check each sound's entry in `scripts/voice/overrides.json`: F's `targetDb` was made for the old F and plays a recording 8 dB too quiet.
  - **Alex's call first:** letter names (A, B, C) too, or sounds only. Luna goes on saying the words and sentences either way.
  - Then VOX-10 (matching the old recordings to Luna's pitch) is no longer needed: close it as Won't do.
- **Complete when:**
  - every sound the app plays is a new recording the teacher picked, or one she chose to keep;
  - `npm run voice:render -- --only sound`, `voice:audit`, build and lint pass;
  - Alex has heard a lesson and a game with them, and OKed.

### VOX-10 · Every recorded sound at Luna's pitch
Story · P1 · M · needs: — · confirmed (measured)
- **Blocked (2026-11-25):** on hold with the recordings, which are switched off (VOX-11). Round 8, its scripts (`voice-audit/`: `repitch.py`, `onepass.py`, `onevoice.py`, `make-r8*.`, `page-r8*`) and the takes are kept. It picks up if recordings come back; if they're new takes (the teacher's, say), measure them with `pitchscan.py` first, since this ticket's numbers are for Alex's.
- **Progress (2026-11-23):** round 8 is on the Sound Check page (version 15), waiting on Alex's picks. Found while building: the converter has a pitch ceiling (D's take raised 6 semitones still came out at 188 Hz), so raising before converting can't reach her pitch alone. Each sound has two versions: **A**, converted again from a raised take and evened by PSOLA; **B**, today's clip moved by PSOLA, which keeps the formants. `repitch-check.py`: A within a semitone on 70/70, B on 71/72 (E's B found no steady pitch: A only), likeness to Luna down 0.01–0.02, F2 moved 9% (A) and 3% (B); B kept every R's F3 within about 90 Hz, A lost some (PR 1743 → 2411). Z gets a voiced version cut from "zoo" (75% voiced); voiced TH from "this" still came out whispered, so it keeps plain TH's file. Picks go in with `apply-picks.mjs r8` (one card per sound, all its keys), then the renders and `pitchscan.py` again.
- **Alex (2026-11-23):** "I honestly can't really tell unless we put it next to other sounds": he noticed it in the ship lesson, where sh, i and p each sounded different. So round 8 (version 16) opens on 23 lesson words sounded out as a lesson plays them (`make-r8-words.py`), today's against A and B, and his word picks decide which version goes in; the sound cards stay for any exception. Found on the way: `sound|f` in `overrides.json` still has `targetDb: -27` from Kokoro's synthetic F, so his F plays 8 dB under the rest; the words' A and B play it at -20, and the fix is dropping that `targetDb` when the picks go in.
- **Alex (2026-11-23), on the words:** "I feel like they all still sound off." Agreed to try the cheapest step first, since falling back is only not picking it: all of a word's sounds converted together in one pass (`onepass.py`), so the converter makes one guess at Luna for all of them. On ship, fish, map, frog and kite (round 8, version 17) the sounds come out most alike to each other: 0.817 against 0.778 today, least-alike pair 0.737 against 0.632 (`onevoice.py`). If his ear agrees, every sound is made this way; if not, next is re-recording every sound in one sitting at a steady pitch (a reference note on the recording page), then one pass.
- **Why:** Alex, 2026-11-23, after the recorded sounds went live: "much better", but some "sound like from a different bot entirely", and "mainly has to do with the pitch of the voice". `voice-audit/pitchscan.py` measured it: Luna's words sit at 216 Hz (200–233), while the recorded sounds and letter names are mostly 2–4 semitones under, from −5.2 (D) to +4.5 (OO). Of 83 voiced recordings, 11 are within a semitone of her, 40 within 1–3, and 32 further off. The converter gives a take Luna's timbre but keeps the pitch it was said at.
- **How:**
  - For each voiced recording, shift its source by the semitones it's off before converting, so the converted take lands at Luna's median: shifting before the converter keeps her timbre (shifting the finished clip would move its formants too, the "chipmunk" sound). The same take, the same pick: only the pitch moves.
  - Sounds and names already within a semitone, and the breaths with no pitch (s, sh, f, p, t, k…), stay as they are.
  - While in there: Z measures as wholly unvoiced (a whisper?), and voiced TH plays plain TH's file. Measure both and offer a fix on the same round if one is found.
  - Put each changed sound on a Sound Check round, today's against the new, for Alex's ear; his picks go into `scripts/voice/recorded/`, then `npm run voice:render -- --only sound` and `--only name`, and `npm run voice:audit`.
- **Complete when:**
  - `pitchscan.py` puts every voiced recording Alex keeps within 1 semitone of Luna's median, or he chose today's take for it on the round;
  - every new take keeps its sound (`takeformants.py`: R's low F3, voicing) and its loudness;
  - `voice:audit`, build and lint pass;
  - Alex has heard the round, then the sounds in the app, and OKed.

### VOX-5 · Single words in a blend of Luna and Kore
Story · P1 · M · needs: —
- **Why:** said on its own, a word's short vowel drifts in every Kokoro voice: short i toward e ("chick" heard as "check"), short e toward a ("bed" as "bad"), and the "oo" of "book" is lost. Those are the pairs phonics drills, and among the hardest for ESL learners. Half Luna, half Kore (`af_kore`) moves the vowels back (short e 732 Hz; a real one is 731), and Whisper understood 393 of the app's 450 words against 360 in Luna's voice: 53 fixed, 20 broken (`docs/voice/research-2026-10-28.md`, "Luna's short vowels" and "Alex's listen"). Alex heard it as still Luna and picked half and half on 7 of 8 cards, her lines included (2026-10-29). It also clears some of VOX-2's stray edge sounds ("A sheep"), so it goes first.
- **How:**
  - **Alex's call first:** single words only, or her lines too. Letter sounds and letter names stay as they are either way: since VOX-11 (2026-11-25) they're Luna's generated ones again, the clips the teacher prefers (Alex's recordings are kept, switched off, in `scripts/voice/recorded/`).
  - In `scripts/voice/render.mjs`, render `word` clips (and `text` clips, if Alex says so) from a blended style instead of `{ voice: VOICE }`: average `af_heart`'s and `af_kore`'s style tables half and half and hand the result to the model, as `.claude/skills/know-how/voice-audit/blend-render.mjs` does (at 100% Luna it matches kokoro-js sample for sample). Put the mix in each clip's fingerprint so those clips re-render once. The folder stays `public/voice/af_heart`, which the app loads.
  - Check the words the blend broke on the research run (luna, kitten, coat, foot, feet; helped, water and stretched gained a stray "it") by Whisper and Alex's ear. A word still wrong keeps Luna's own voice through an entry in `scripts/voice/overrides.json` (`word|luna`).
  - Then `npm run voice:render` (every word at all three speeds) and `npm run voice:audit`. Whisper's count: `voice-audit/hear.py words`, then `voice-audit/wscore.py`.
- **Complete when:**
  - word clips (and lines, if Alex chose them) are rendered from the half-and-half blend; letter sounds and names are not;
  - Whisper understands more of the app's words than in Luna's voice today (360 of 450 by `wscore.py` on the research run), and hears "bed", "net", "chick", "pin", "six" and "book" as themselves;
  - every word kept in Luna's voice says itself;
  - `voice:audit`, build and lint pass;
  - Alex has listened in the app (a Blend and Read lesson, words tapped in a story) and OKed.

### VOX-2 · Words said alone end cleanly
Story · P1 · S · needs: —
- **Why:** about 1 in 8 words said on their own (59 of 451) gain a little sound before or after. Whisper hears "cup" as "copy", "pup" as "Poppy", "nest" as "Naster", "sheep" as "a sheep", "stops" as "it stops", and many of them are the short words children sound out. On 30 such words, rendered with a full stop after the word ("nest."), Whisper understood 17 against 8 today.
- **Round 1 (Alex, 2026-10-28):** the full stop alone didn't fix it: 10 of 16 words were wrong both ways ("cup-ay" in both). Round 2 tries trimming the stray sound from today's clips instead (a vowel after a final stop's release, a sound before the first consonant, a burst after a final nasal). Whisper understood 7 of 19 problem words trimmed, against 2 today; slower renders picked up new stray sounds in front ("a jump").
- **Round 2 (Alex, 2026-10-28):** trimmed won 9 of 19: today's trimmed for cup, pup, green, hen, moon and stops (cup and pup "cut off a bit abruptly at the end, but much better"), a little slower with a full stop and trimmed for ball, bed and key. Still wrong: cook, eat, her, hop, hopped, jump, leaf, peach, popped, sheep. Letter names: since 2026-11-23 they're Alex's recordings (VOX-9), so they're out of this ticket.
- **Research, second pass (2026-10-29):** Luna's short vowels drift in a word said alone (short i heard as e, short e as a, the "oo" of "book" lost), in every Kokoro voice. A blend of Luna 70% / Kore 30% (`blend-render.mjs`) raised Whisper's score on all 450 words from 355 to 388, and cleared many stray edge sounds on the way ("A sheep", "It stops"). VOX-5 (the blend) goes first and may shrink this ticket: recount its edge sounds after it. **Alex's listen (2026-10-29):** it still sounds like her, and he prefers half Luna, half Kore (7 of 8 cards, her lines included); on all 450 words that gains as much as 70/30 (33 more understood, 53 fixed, 20 broken, "luna" among them).
- **How (as planned before round 1):** render `word` clips with a full stop after the word in `scripts/voice/render.mjs` (it's part of what Kokoro is handed, so it's part of the clip's fingerprint and every word re-renders once). Check it against Alex's picks on the Words tab's "Word endings" first.
- **Complete when:** word clips are rendered with the full stop; VOX-4's word check counts fewer words with an extra sound at an edge than today's 59, and Whisper understands at least today's 359 of 451; Alex's Word endings picks favour it; `voice:audit`, build and lint pass.

### VOX-4 · A sound check that can fail
Task · P1 · S · needs: —
- **Why:** the audit's measurements live in a scratch folder. Without them, a retune can quietly undo itself, and a sound can't be judged except by ear.
- **Research, second pass (2026-10-29):** tested against Alex's round 1 picks, the measures work as a gate, not a judge (`docs/voice/research-2026-10-28.md`, "Do the measures agree"). Limits that held: a hiss fails over +35% brightness against real speech (every "TV static" was over +40%, every pass under +35%); a vowel fails with F2 more than 20% from Luna's own, an R with F3 over 2400 Hz (that gate cut 25 wrong takes and one pick, an L he'd flagged). The recognizer can't check "both sounds of a blend": it scores right and wrong blends alike, near zero. So the blend check needs another measure, or Alex's ear. Predictions for the Research tab are written in the notes, to check the gate against his round 3 picks.
- **Since 2026-11-23:** every letter sound is Alex's recording (VOX-7, VOX-8; VOX-1 closed on them), so the sound check now guards the recordings: it should pass on them and fail on the generated sounds they replaced. `takeformants.py` (the R's low F3, E against I, a whispered V or Z) is a start.
- **Decide here (2026-12-01, away mode):** since VOX-11 (2026-11-25) the generated sounds are live again and the recordings are switched off, so the Complete when below (pass on the recordings, fail on the generated sounds) no longer fits what's live. **Recommended:** guard what's live: pass on today's generated sounds and fail on round 1's rejects (the "TV static" hisses, the wrong R), the limits the research found held; the recordings get the same check when VOX-10 brings them back.
- **How:** move the audit's scripts into `.claude/skills/know-how/`: a sound check (target heard, a vowel after a stop, both sounds of a blend, /d/ not /j/, loudness in LUFS) and a word check (Whisper understood, an extra sound at an edge). They need a Python 3.12 env with torch and transformers (about 2 GB, outside the repo): write the one-line setup in the know-how entry. Keep them out of `npm run voice:audit`, which must stay light.
- **Complete when:** both run from the know-how folder against `public/voice/af_heart`; the sound check passes on today's recorded sounds and fails on the generated ones from before VOX-8 (/d/ as /j/, the blends), the word check fails on today's word edges and passes once VOX-2 is in; the know-how entry says how to set up and run them.

### VOX-3 · Words and lines in Kokoro's own phoneme spelling, as far as it helps
Story · P2 · M · needs: VOX-2
- **Why:** kokoro-js hands Kokoro espeak's IPA (`eɪ`, `oʊ`, `dʒ`, the length mark `ː`, `ɜː` with no R), not misaki, the spelling Kokoro v1.0 learned for American English. 62% of Luna's words and 94% of her lines carry such symbols, and "her" and "bird" lose their R before the voice sees them. But a misaki render measured even on single words (Whisper understood 359 of 451 today, 357 with misaki).
- **Decided by round 1 (Alex, 2026-10-28):** Luna's lines take misaki's spelling (it won 4 of 12 sentences and lost none); single words keep today's spelling except J and CH, misaki's `ʤ`/`ʧ` (chick, giraffe, jam won; today's won 14 of 36 words, the fix 4). Letter names were decided here too, but since 2026-11-23 they're Alex's recordings (VOX-9), so they're out of this ticket. Still open: the word "a" tapped on its own ("ay" today, "uh" in a sentence), for Alex and the teacher.
- **How (as planned before round 1):** Alex's picks on the Words and Sentences tabs decide the path:
  - **misaki wins:** a committed pronunciation table (`scripts/voice/pronunciations.json`), built once by misaki and fixable by hand, handed to Kokoro as phonemes (`generate_from_ids`, as the carriers already are). `speakable()`'s respellings ("eigh", "uh") become phoneme entries. A word not in the table falls back to espeak plus misaki's own conversion, with a warning;
  - **mixed:** keep espeak, and add misaki's conversion in Node so R words, J and CH come out right;
  - Alex's calls on "Ms." (said "Miss" today, "Miz" by misaki) and on "a" tapped alone ("ay" today, "uh" by misaki).
  - Then one full `npm run voice:render` (about an hour on the Mac). VOX-2 goes first, since both re-render the words.
- **Complete when:** the chosen path is in place; `voice:audit` fails any line handed to Kokoro with a symbol outside its American set, and passes; what ships matches Alex's picks; build and lint pass.
