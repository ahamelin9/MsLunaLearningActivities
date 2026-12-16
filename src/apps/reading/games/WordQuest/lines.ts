// What Luna says in Word Quest (GAME-12a), every line a whole `{ text }`
// part, pre-rendered: scripts/voice/inventory.ts harvests this module whole,
// since some lines are made from others and the source scan can't see them,
// so it imports nothing that needs a browser. The
// kinds' own lines (what each is, "Tap the noun in this sentence.") and each
// world's landmark line are in src/data/grade34/kindsOfWords.ts. Our own
// words throughout; hers only set what each moment says.

import { WORLDS, type Line } from '@/data/grade34/kindsOfWords';

/** "What part of speech is" … the marked word */
export const WHICH_ASK: Line = { text: 'What part of speech is' };

/** a right answer, then the word and its kind: "Yes! … Max … is a noun." */
export const YES: Line = { text: 'Yes!' };
/** the same, after a miss */
export const GOT_IT: Line = { text: 'You got it!' };

/** a first miss on "What part of speech?" */
export const MISS_WHICH: Line = { text: 'Not quite. Think about the job the word does in the sentence, then try again.' };

/** a second miss: "Not this time. … puzzle … is a noun.", then Luna's line (the kind's `shown`) */
export const NOT_THIS_TIME: Line = { text: 'Not this time.' };

/** the end of a trip that ran out of questions */
export const SO_CLOSE: Line = { text: 'So close! Try again, and you can reach the landmark.' };

/** a world's card tapped on the start screen: its name */
export const WORLD_SAID: Line[] = WORLDS.map(w => ({ text: w.name }));

/** a locked world's card tapped */
export const LOCKED: Line = { text: 'This world opens when you reach the landmark of the world before it.' };

// ---- on screen only, never said (GAME-14; screens.md, rule 10) ----
// How an answer went, in a Verdict where the answer is: plain words, not
// `{ text }` parts, so the voice render passes them by.

/** A first miss, in the try-again red until the next answer. */
export const MISS_SHOWN = 'Not quite. Try again!';
/** After a right answer's line: the explorer has just walked a stop, on the map. */
export const WALKS_ON = 'Your explorer walks on!';
