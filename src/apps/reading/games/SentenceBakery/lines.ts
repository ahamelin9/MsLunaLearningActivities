// What Luna says in Sentence Bakery (GAME-23c), every line a whole `{ text }`
// part, pre-rendered: scripts/voice/inventory.ts harvests this module whole,
// so it imports nothing that needs a browser. Our own words throughout.

import type { EndMark, Length, Mistake, Way } from './rounds';

export interface Line {
  text: string;
}

export const MISSION = 'Welcome to the Sentence Bakery! Let’s bake some sentences.';

/** The start page: what each pick is, said when it's tapped */
export const WAY_SAID: Record<Way, Line> = {
  build: { text: 'Build it! Put the word cookies in order.' },
  fix: { text: 'Build and fix! Put the words in order, then fix the capital letter and the end mark.' },
  which: { text: 'Which is right? Find the sentence that is written the right way.' }
};
export const LENGTH_SAID: Record<Length, Line> = {
  short: { text: 'Short sentences, with three or four words.' },
  longer: { text: 'Longer sentences, with five or six words.' },
  mix: { text: 'A mix of short and longer sentences.' }
};
export const SIZE_SAID: Record<number, Line> = {
  10: { text: 'Ten sentences. That bakes two batches.' },
  20: { text: 'Twenty sentences. That bakes four batches.' },
  30: { text: 'Thirty sentences. That bakes six batches.' }
};

/** The words step's line, on screen every round and said in the first */
export const PUT_IN_ORDER: Line = { text: 'Put the words in order.' };

/**
 * After a miss Luna has read the child's own sentence back, and asks about it.
 * By how many of its first words are right: none, one, two, three, four. ("I"
 * has a capital wherever it is, so the line never says only one word does.)
 */
export const SOUNDS_RIGHT: Line[] = [
  { text: 'Does that sound right? The first word starts with a capital letter. Can you find it?' },
  { text: 'Does that sound right? The first word is in the right place. Try the next one again.' },
  { text: 'Does that sound right? The first two words are in the right place. Try the next one again.' },
  { text: 'Does that sound right? The first three words are in the right place. Try the next one again.' },
  { text: 'Does that sound right? The first four words are in the right place. Try the next one again.' }
];
/** From the second miss, before the sentence is read again */
export const LISTEN_AGAIN: Line = { text: 'Listen to it one more time.' };

// ---------- Build & fix (GAME-23d) ----------

/** The first word is wrong; no capital on the cookies says which it is */
export const HEARD_FIRST: Line = { text: 'Does that sound right? Which word did you hear first?' };

/** What steps 2 and 3 ask, on screen */
export const CAPITAL_ASK = 'Tap the word that needs a capital letter.';
export const END_ASK = 'How does the sentence end?';

/** Step 2: the words are right, and the capital comes next */
export const TAP_CAPITAL: Line = { text: 'The words are in order! Now tap the word that needs a capital letter.' };
/** … skipped for a sentence that starts with "I" */
export const I_IS_CAPITAL: Line = {
  text: 'The words are in order! The word I is always a capital letter, so that step is done. How does the sentence end?'
};
/** A word tapped that isn't the first: why, never which one is */
export const NOT_FIRST: Line = { text: 'That word doesn’t start the sentence. Try another one!' };
export const STARTS_WITH_CAPITAL: Line = { text: 'A sentence starts with a capital letter. Which word starts this one?' };

/** Step 3: the capital is right, and the end mark comes next */
export const HOW_ENDS: Line = { text: 'Now it starts with a capital! How does the sentence end? Does it tell, or does it ask?' };
/** The wrong end mark tapped, by which it was */
export const WRONG_END: Record<EndMark, Line> = {
  '?': { text: 'A question mark is for asking. Does this sentence ask something?' },
  '.': { text: 'A period is for telling. Does this sentence tell something?' }
};

// ---------- Which is right? (GAME-23e) ----------

export const WHICH_ONE: Line = { text: 'Which one is written the right way?' };
/** A wrong one picked: what's wrong with it */
export const WHATS_WRONG: Record<Mistake, Line> = {
  capital: { text: 'Look at the first letter. A sentence starts with a capital letter.' },
  spaces: { text: 'Look at the words. A sentence needs a space between them.' },
  end: { text: 'Look at the end. A sentence needs an end mark.' }
};
export const ALL_THREE: Line = { text: 'Find the one with a capital letter, spaces, and an end mark.' };

// ---------- the bakery case (GAME-23f) ----------

/** A batch is baked: its treat, by id (treats.ts). Each is written out, since
 *  only a whole line has a clip; bakery-check holds it to the treat's name */
export const FRESH: Record<string, Line> = {
  'chocolate-chip': { text: 'Fresh from the oven: Chocolate Chip!' },
  'pink-sugar-swirl': { text: 'Fresh from the oven: Pink Sugar Swirl!' },
  'double-chocolate': { text: 'Fresh from the oven: Double Chocolate!' },
  'cinnamon-roll': { text: 'Fresh from the oven: Cinnamon Roll!' },
  'birthday-cake': { text: 'Fresh from the oven: Birthday Cake!' },
  'cookies-and-cream': { text: 'Fresh from the oven: Cookies and Cream!' },
  'strawberry-jam': { text: 'Fresh from the oven: Strawberry Jam!' },
  'blueberry-crumb': { text: 'Fresh from the oven: Blueberry Crumb!' },
  'lemon-cloud': { text: 'Fresh from the oven: Lemon Cloud!' },
  'caramel-drizzle': { text: 'Fresh from the oven: Caramel Drizzle!' },
  'marshmallow-campfire': { text: 'Fresh from the oven: Marshmallow Campfire!' },
  'apple-pie': { text: 'Fresh from the oven: Apple Pie!' },
  'mint-chip': { text: 'Fresh from the oven: Mint Chip!' },
  'banana-cream': { text: 'Fresh from the oven: Banana Cream!' },
  'oatmeal-raisin': { text: 'Fresh from the oven: Oatmeal Raisin!' },
  'orange-dream': { text: 'Fresh from the oven: Orange Dream!' },
  'red-velvet': { text: 'Fresh from the oven: Red Velvet!' },
  'coconut-snow': { text: 'Fresh from the oven: Coconut Snow!' },
  'raspberry-ripple': { text: 'Fresh from the oven: Raspberry Ripple!' },
  'honey-bee': { text: 'Fresh from the oven: Honey Bee!' },
  'waffle-and-butter': { text: 'Fresh from the oven: Waffle and Butter!' },
  'pretzel-crunch': { text: 'Fresh from the oven: Pretzel Crunch!' },
  'lime-pie': { text: 'Fresh from the oven: Lime Pie!' },
  'night-sky': { text: 'Fresh from the oven: Night Sky!' },
  'spring-daisy': { text: 'Fresh from the oven: Spring Daisy!' },
  butterfly: { text: 'Fresh from the oven: Butterfly!' },
  'rain-cloud': { text: 'Fresh from the oven: Rain Cloud!' },
  sunshine: { text: 'Fresh from the oven: Sunshine!' },
  watermelon: { text: 'Fresh from the oven: Watermelon!' },
  'ice-pop': { text: 'Fresh from the oven: Ice Pop!' },
  'maple-leaf': { text: 'Fresh from the oven: Maple Leaf!' },
  pumpkin: { text: 'Fresh from the oven: Pumpkin!' },
  acorn: { text: 'Fresh from the oven: Acorn!' },
  snowflake: { text: 'Fresh from the oven: Snowflake!' },
  'warm-mitten': { text: 'Fresh from the oven: Warm Mitten!' },
  'hot-cocoa': { text: 'Fresh from the oven: Hot Cocoa!' }
};
