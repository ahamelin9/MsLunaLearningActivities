// What Luna says in Mochi's Hide & Seek (GAME-22), every line a whole
// `{ text }` part, pre-rendered: scripts/voice/inventory.ts harvests this
// module whole, so it imports nothing that needs a browser. Our own words. The
// lines made from the places and the friends are whole lines by then too.
//
// She says what to do and why something is wrong. She never reads out what the
// child has to read, at any grade (Alex, 2026-12-25): a sentence is read when
// its speaker is tapped, or once it's solved.

import type { WordTag } from '@/data/grade34/kindsOfWords';
import { ASKED_SPOTS, whereOf, type NotHere, type Place, type Spot, type Tells } from '@/data/hideAndSeek';
import { FRIENDS } from './friends';
import type { Level } from './rounds';

export interface Line {
  text: string;
}

export const MISSION = 'Let’s play hide and seek with Mochi!';

/** The start page: each level and each length, said when it's tapped */
export const LEVEL_SAID: Record<Level, Line> = {
  1: { text: 'Level one. Look at the picture, and find the sentence that goes with it.' },
  2: { text: 'Level two. Read the sentence, and find the picture that goes with it.' },
  3: { text: 'Level three. Find the preposition in a sentence.' },
  4: { text: 'Level four. Find the preposition, and then find its object.' },
  5: { text: 'Level five. Is the word a preposition in this sentence, or not?' },
  6: { text: 'Level six. Read a little story, and find the preposition that answers a question.' }
};
export const NO_LEVEL: Line = { text: 'Pick a level to play. You can pick more than one!' };
export const SIZE_SAID: Record<number, Line> = {
  10: { text: 'Ten questions. One friend is hiding.' },
  20: { text: 'Twenty questions. Two friends are hiding.' },
  30: { text: 'Thirty questions. Three friends are hiding.' }
};

/** What a round asks, large, and how to do it, under it; said the first time a level comes up in a play */
export const ASKS: Record<Level, { ask: Line; how: Line }> = {
  1: { ask: { text: 'Where is Mochi hiding?' }, how: { text: 'Read the sentences. Tap the one that goes with the picture.' } },
  2: { ask: { text: 'Which picture is it?' }, how: { text: 'Read the sentence. Tap the picture that goes with it.' } },
  3: { ask: { text: 'Tap the preposition.' }, how: { text: 'It goes with a noun or a pronoun. It often tells where or when.' } },
  4: { ask: { text: 'First, tap the preposition.' }, how: { text: 'It goes with a noun or a pronoun. It often tells where or when.' } },
  5: { ask: { text: 'Is this word a preposition here?' }, how: { text: 'Look at the word in the box, and what comes right after it.' } },
  // the large line on screen is each round's own question (STORY_ASKS)
  6: { ask: { text: 'Read the little story.' }, how: { text: 'Find that part of the story first. Then tap its preposition.' } }
};
/** Level 4's step 2 */
export const OBJECT_ASK: { ask: Line; how: Line } = {
  ask: { text: 'Now tap its object.' },
  how: { text: 'The object is the noun or pronoun that the preposition goes with.' }
};
export const STEP_TWO: Line = { text: 'You found the preposition! Now tap its object.' };

// ---------- levels 1 and 2 ----------

const perSpot = (say: (spot: Spot) => string): Record<string, Line> => Object.fromEntries(ASKED_SPOTS.map(s => [`${s.thing}-${s.place}`, { text: say(s) }]));

/** A sentence picked that isn't the picture's, by what it says */
export const NOT_THERE = perSpot(s => `Look again. Mochi isn’t ${whereOf(s)}.`);
/** A picture picked that isn't the sentence's, by where Mochi is in it */
export const IN_THAT_ONE = perSpot(s => `In that picture, Mochi is ${whereOf(s)}.`);
/** Solved: which word was the preposition */
export const PLACE_TELLS: Record<Place, Line> = {
  in: { text: 'In tells where Mochi is.' },
  on: { text: 'On tells where Mochi is.' },
  under: { text: 'Under tells where Mochi is.' },
  behind: { text: 'Behind tells where Mochi is.' },
  front: { text: 'In front of tells where Mochi is.' },
  next: { text: 'Next to tells where Mochi is.' },
  between: { text: 'Between tells where Mochi is.' },
  above: { text: 'Above tells where Mochi is.' }
};

// ---------- levels 3 and 4 ----------

/** What each preposition tells, once its phrase is found: mochi-check holds it to the data's */
export const TELLS: Record<Tells, Record<string, Line>> = {
  where: {
    above: { text: 'Above tells where.' },
    across: { text: 'Across tells where.' },
    against: { text: 'Against tells where.' },
    along: { text: 'Along tells where.' },
    among: { text: 'Among tells where.' },
    around: { text: 'Around tells where.' },
    at: { text: 'At tells where.' },
    behind: { text: 'Behind tells where.' },
    below: { text: 'Below tells where.' },
    beneath: { text: 'Beneath tells where.' },
    beside: { text: 'Beside tells where.' },
    between: { text: 'Between tells where.' },
    beyond: { text: 'Beyond tells where.' },
    by: { text: 'By tells where.' },
    down: { text: 'Down tells where.' },
    from: { text: 'From tells where.' },
    in: { text: 'In tells where.' },
    inside: { text: 'Inside tells where.' },
    into: { text: 'Into tells where.' },
    near: { text: 'Near tells where.' },
    on: { text: 'On tells where.' },
    onto: { text: 'Onto tells where.' },
    outside: { text: 'Outside tells where.' },
    over: { text: 'Over tells where.' },
    past: { text: 'Past tells where.' },
    through: { text: 'Through tells where.' },
    to: { text: 'To tells where.' },
    toward: { text: 'Toward tells where.' },
    under: { text: 'Under tells where.' },
    up: { text: 'Up tells where.' }
  },
  when: {
    after: { text: 'After tells when.' },
    at: { text: 'At tells when.' },
    before: { text: 'Before tells when.' },
    by: { text: 'By tells when.' },
    during: { text: 'During tells when.' },
    in: { text: 'In tells when.' },
    on: { text: 'On tells when.' },
    until: { text: 'Until tells when.' }
  },
  who: {
    for: { text: 'For tells who it is for.' },
    from: { text: 'From tells who it came from.' },
    to: { text: 'To tells who gets it.' },
    with: { text: 'With tells who comes along.' }
  },
  what: {
    about: { text: 'About tells what it is about.' },
    with: { text: 'With tells what was used.' },
    without: { text: 'Without tells what was left out.' }
  },
  how: {
    with: { text: 'With tells how.' }
  }
};

/** Step 1, a word tapped that isn't the preposition: why, by its kind. Never which one is. */
export const NOT_PREPOSITION: Partial<Record<WordTag, Line>> = {
  v: { text: 'That word tells what happens.' },
  n: { text: 'That word names a person, a place, or a thing.' },
  pro: { text: 'That word stands for a person or a thing.' },
  adj: { text: 'That word tells what something is like.' },
  adv: { text: 'That word tells how something happens.' },
  art: { text: 'That little word goes with a noun, but it doesn’t tell where or when.' },
  pos: { text: 'That word tells whose it is.' },
  num: { text: 'That word tells how many.' },
  det: { text: 'That word goes with a noun, but it doesn’t tell where or when.' }
};

/** Step 2, a word that isn't the object: one before the preposition, or one that leads up to it */
export const BEFORE_IT: Line = { text: 'That word comes before the preposition. The object comes after it.' };
export const LEADS_UP: Partial<Record<WordTag, Line>> = {
  art: { text: 'That little word leads up to the object. What does it go with?' },
  pos: { text: 'That word tells whose it is. It leads up to the object.' },
  num: { text: 'That word tells how many. How many of what?' },
  det: { text: 'That word leads up to the object. What does it go with?' },
  adj: { text: 'That word tells what the object is like. What is it like that?' }
};
/** … and in a sentence that starts with its phrase, one after it's over */
export const AFTER_IT: Line = { text: 'That word comes after the phrase is over. Look closer to the preposition.' };

// ---------- level 5 ----------

/** A miss: where to look, never the answer */
export const LOOK_AFTER: Line = { text: 'Look at what comes right after that word. Does it go with a noun?' };
export const IS_HERE: Line = { text: 'It goes with a noun, so it is a preposition here.' };
export const NOT_HERE: Record<NotHere, Line> = {
  alone: { text: 'Nothing comes after it, so it is not a preposition here.' },
  verb: { text: 'It belongs with the verb, so it is not a preposition here.' },
  to: { text: 'A verb comes after it, so it is not a preposition here.' }
};

// ---------- level 6 ----------

/** A miss: one of the story's other prepositions. Any other word has its kind's line (NOT_PREPOSITION) */
export const OTHER_PART: Line = { text: 'That word is a preposition, but it tells about another part of the story.' };

// ---------- Mochi's friends (GAME-22g) ----------

/** Ten paw prints: someone is there, and then who it is, by id */
export const SOMEONE: Line = { text: 'Ten paw prints! Someone is hiding. Tap to see who it is.' };
const greeting = ({ name, kind }: { name: string; kind: string }) => `It’s ${name} the ${kind}!`;
// a line for each friend, rendered and audited from this list
export const COMES_OUT: Record<string, Line> = Object.fromEntries(FRIENDS.map(f => [f.id, { text: greeting(f) }]));
