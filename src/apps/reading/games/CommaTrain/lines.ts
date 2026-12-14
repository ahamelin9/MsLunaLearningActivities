// What Luna says in Comma Train (GAME-13a), every line a whole `{ text }`
// part, pre-rendered: scripts/voice/inventory.ts harvests this module whole,
// with each sentence as said and its "why" (commaRules.ts), so it imports
// nothing that needs a browser. Our own words throughout; hers only set what
// each moment says.

import type { Mistake } from './commaRules';

export interface Line {
  text: string;
}

/** Level 1's question, on screen and said as a round starts */
export const PICK_ASK: Line = { text: 'Which sentence uses commas correctly?' };
/** Levels 2 and 3 */
export const TAP_ASK: Line = { text: 'Tap the spaces where the commas belong.' };
/** Level 3 adds, on screen */
export const SOME_NEED_NONE = 'Some sentences don’t need any!';
/** Level 4 (GAME-13b) */
export const FIX_ASK: Line = { text: 'Fix the commas. Tap a comma to take it away, or tap a space to add one.' };

/** A right answer: one of these, then the sentence's why */
export const CHEERS: Line[] = [
  { text: 'All aboard!' },
  { text: 'Choo choo! Every car is hooked on.' },
  { text: 'Right on track!' },
  { text: 'Full speed ahead!' },
  { text: 'That train is ready to roll!' }
];

/** What's wrong with the commas tapped or picked, said first after a miss (hers), with "and" or "or" as the sentence has it */
export const WHATS_WRONG: Record<Exclude<Mistake, 'afterJoiner' | 'lastMissing'>, Line> = {
  inside: { text: 'There’s a comma in the middle of one thing. Keep each thing together, like one train car.' },
  twoThings: { text: 'This sentence joins only two things, so it doesn’t need a comma.' },
  extra: { text: 'There’s a comma where this sentence doesn’t need one.' },
  someMissing: { text: 'Some cars aren’t hooked on yet. Put a comma after each thing in the list, except the last one.' }
};
export const AFTER_JOINER: Record<'and' | 'or', Line> = {
  and: { text: 'A comma comes right after the word and. The comma goes before and, not after it.' },
  or: { text: 'A comma comes right after the word or. The comma goes before or, not after it.' }
};
export const LAST_MISSING: Record<'and' | 'or', Line> = {
  and: { text: 'So close! Only the comma before and is missing.' },
  or: { text: 'So close! Only the comma before or is missing.' }
};

/** The line for a mistake, in a sentence joined by "and" or "or". */
export function whatsWrong(mistake: Mistake, joiner: string): Line {
  const j = joiner === 'or' ? 'or' : 'and';
  if (mistake === 'afterJoiner') return AFTER_JOINER[j];
  if (mistake === 'lastMissing') return LAST_MISSING[j];
  return WHATS_WRONG[mistake];
}

/** After level 1's first miss, Luna's line */
export const TRY_ANOTHER: Line = { text: 'Try another one!' };
/** After the first miss at levels 2 to 4: each thing in the list takes its own colour */
export const COLOURED: Line = { text: 'Each thing in the list has its own color now, to help you.' };
/** After the second */
export const LAST_TRY: Line = { text: 'Last try! Look at each car in the list.' };
/** After the third: the right commas go in */
export const SHOWN: Line = { text: 'Here’s how this train hooks together. Look closely, then go on to the next sentence.' };

/** The end of a round: all right the first time, or all but one; at least half; fewer (hers) */
export const END_TOP: Line = { text: 'Star conductor! Your trains are ready to roll.' };
export const END_GOOD: Line = { text: 'What a ride! Those commas are hooking on.' };
export const END_PRACTICE: Line = { text: 'Good practice! Ride again, and the cars will hook on faster.' };

/** The end screen's title, by how the round went (on screen; Luna says the line above) */
export const END_TITLE = { top: 'Star Conductor!', good: 'What a ride!', practice: 'Good practice! Ride again soon.' } as const;

/** A new car's pop-up (GAME-13c): on screen, with the whistle */
export const NEW_CAR = 'A new car joined your train!';
export const ALL_ABOARD = 'All aboard!';
/**
 * The start screen's welcome, at its top, as hers opens with one under its
 * title (GAME-13f) [ours: the words]. On screen only: Luna says the game's
 * mission as it opens. It says where tickets come from: right answers only.
 */
export const WELCOME = 'All aboard! Commas hook the cars of a list together. Get a sentence right to win tickets: 2 on the first try, 1 on the second.';

/** "+2 tickets", "+1 ticket" */
const won = (tickets: number) => `+${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}`;
/**
 * What happened, on screen as it happens (GAME-13f; screens.md, rule 10): at
 * the top of the answer box. On screen only: Luna says the cheer, or what was
 * wrong.
 */
export const HAPPENED = {
  first: (tickets: number) => `Right the first time! ${won(tickets)}`,
  second: (tickets: number) => `Right on the second try! ${won(tickets)}`,
  // a pick right only on the third try (level 1)
  third: 'Third try. No tickets this time.',
  shown: 'Not this time. Here’s the right way:'
} as const;
/** The pop-up for what was won (GAME-13f), and a new car once the tickets fill mid-round */
export const wonSaid = (tickets: number, car: boolean) => `${won(tickets)}!${car ? ' A new car for your class train!' : ''}`;
/** "Start a new train" asks first (hers) */
export const UNCOUPLE_ASK = 'Uncouple every car and start over?';

/** A level's card tapped on the start screen: its name and what it asks */
export const LEVEL_SAID: Line[] = [
  { text: 'Level 1, Find the Train. Pick the sentence that uses commas correctly.' },
  { text: 'Level 2, Add the Hooks. Tap between the words to put the commas in.' },
  { text: 'Level 3, Big Cars. Lists of longer things, and some sentences of only two things.' },
  { text: 'Level 4, Train Repair. Some commas are missing or in the wrong place. Fix them.' }
];

/** The comma-before-"and" switch tapped */
export const LAST_NEEDED: Line = { text: 'The comma before and is needed.' };
export const LAST_EITHER: Line = { text: 'The comma before and is right with it or without it.' };
