// What Luna says in Boat Race (GAME-10a to GAME-10c). Every line is a whole
// `{ text }` part, written out, so the voice render finds it in this file and
// she says it from a rendered clip: no line is put together from pieces
// (`voice:audit` fails a template literal). Hers writes these on the screen;
// ours writes them too, and Luna says them on her perch.

import type { AskKind, BoxPrize } from './race';
import type { MainIdeaKind } from '@/data/grade34/mainIdea';

type Line = { text: string };

/** The start screen: one player races Luna (hers races a computer boat). */
export const SOLO_NOTE: Line = { text: 'Playing alone? You’ll race Luna!' };

/** A player count, said as it's tapped. */
export const PLAYERS_SAID: Line[] = [
  { text: 'One player.' },
  { text: 'Two players.' },
  { text: 'Three players.' },
  { text: 'Four players.' },
  { text: 'Five players.' }
];

/** Between turns, so the iPad can be passed: "Player 2, you're up!" */
export const YOU_RE_UP: Line[] = [
  { text: 'Player 1, you’re up!' },
  { text: 'Player 2, you’re up!' },
  { text: 'Player 3, you’re up!' },
  { text: 'Player 4, you’re up!' },
  { text: 'Player 5, you’re up!' }
];

/** Luna's boat takes its turn. */
export const LUNA_TURN: Line = { text: 'My turn! Here I go.' };

/** Each kind's question, as it's written over the passage. */
export const QUESTION: Record<AskKind, Line> = {
  about: { text: 'Read the passage. What is the main idea?' },
  title: { text: 'Read the passage. Which title fits the whole passage best?' },
  details: { text: 'Tap the 2 details that support this main idea, then press Check.' },
  offTopic: { text: 'One sentence doesn’t belong in this passage. Tap it!' }
};

/** Read it to me, for Supporting details: before the main idea, and before the four sentences. */
export const MAIN_IDEA_SAID: Line = { text: 'Main idea.' };
export const WHICH_TWO: Line = { text: 'Which 2 details support it?' };

/** A right answer on the first try: how far the boat moves, a held Double Move and the hot streak counted in. */
export const RIGHT: Record<number, Line> = {
  1: { text: 'Yes! Move 1 space.' },
  2: { text: 'Yes! Move 2 spaces.' },
  3: { text: 'Yes! Move 3 spaces.' },
  4: { text: 'Yes! Move 4 spaces.' },
  5: { text: 'Yes! Move 5 spaces.' },
  6: { text: 'Yes! Move 6 spaces.' },
  7: { text: 'Yes! Move 7 spaces.' },
  8: { text: 'Yes! Move 8 spaces.' }
};

/** A right answer after a miss or the hint: 1 space, or 2 with a Double Move. */
export const GOT_IT: Record<number, Line> = {
  1: { text: 'You got it! Move 1 space.' },
  2: { text: 'You got it! Move 2 spaces.' }
};

/** Said before the move, when it's in it. */
export const HOT_STREAK: Line = { text: 'Hot streak! Three in a row on the first try. Two more spaces!' };
export const DOUBLE_USED: Line = { text: 'Your Double Move makes it count twice!' };

/** A first miss on Main idea or Best title: what's wrong with that choice, by its kind. */
export const MISS: Record<'about' | 'title', Record<Exclude<MainIdeaKind, 'right'>, Line>> = {
  about: {
    detail: { text: 'That is only one small part. The main idea is what the whole passage is about. Try once more!' },
    big: { text: 'That is too big. This passage is about something smaller. Try once more!' },
    notSaid: { text: 'The passage doesn’t talk about that. Look back at the sentences. Try once more!' }
  },
  title: {
    detail: { text: 'That title only fits one sentence. A good title fits the whole passage. Try once more!' },
    big: { text: 'That title is too big. It could be the title of a whole book! Try once more!' },
    notSaid: { text: 'The passage isn’t about that. Look back at the sentences. Try once more!' }
  }
};

/** Supporting details: a Check with fewer than two picked. */
export const PICK_TWO: Line = { text: 'Tap 2 details first.' };

/** Supporting details' first miss: what's wrong with a pick. */
export const MISS_DETAILS: Record<'offTopic' | 'near', Line> = {
  offTopic: { text: 'One of those is about something else. Try once more!' },
  near: { text: 'One of those doesn’t tell more about the main idea. Try once more!' }
};

/** Off-topic sentence's first miss: the sentence tapped does belong. */
export const MISS_ODD: Line = { text: 'That sentence does tell about the passage. Find the one that’s about something else!' };

/** The second miss: no move, and the answer shows with why. */
export const SHOWN: Record<AskKind, Line> = {
  about: { text: 'Not this time. Here is the main idea. Every sentence tells more about it.' },
  title: { text: 'Not this time. Here is the best title. It fits all of the sentences, not just one.' },
  details: { text: 'Not this time. Here are the two details that support the main idea.' },
  offTopic: { text: 'Not this time. Here is the sentence that doesn’t belong.' }
};

/** The hint's tip, once a question; it ends the hot streak. */
export const HINT: Record<AskKind, Line> = {
  about: { text: 'Read the first and last sentences. What are all of the sentences about?' },
  title: { text: 'A good title fits every sentence, not just one.' },
  details: { text: 'I crossed out one that is about something else. Which two tell more about the main idea?' },
  offTopic: { text: 'Think about what the whole passage is about. Which sentence is about something else?' }
};

/** A special space, or a mystery box's prize (GAME-10c). */
export const SPACE: Record<'star' | 'rocket' | 'whirl' | 'shielded', Line> = {
  star: { text: 'A star! Zoom ahead 2 spaces!' },
  rocket: { text: 'A rocket! Blast ahead 3 spaces!' },
  whirl: { text: 'Oh no, a whirlpool! Back 1 space.' },
  shielded: { text: 'A whirlpool! But the shield keeps the boat safe.' }
};

export const BOX: Record<BoxPrize, Line> = {
  push: { text: 'A mystery box! A little push: ahead 1 space.' },
  boost: { text: 'A mystery box! A boost: ahead 2 spaces!' },
  mega: { text: 'A mystery box! A mega boost: ahead 4 spaces!' },
  double: { text: 'A mystery box! A Double Move: the next move counts twice.' },
  shield: { text: 'A mystery box! A Whirlpool Shield: the next whirlpool can’t catch this boat.' }
};

/** The race is won. */
export const WINS: Line[] = [
  { text: 'Player 1 wins the race! Hooray!' },
  { text: 'Player 2 wins the race! Hooray!' },
  { text: 'Player 3 wins the race! Hooray!' },
  { text: 'Player 4 wins the race! Hooray!' },
  { text: 'Player 5 wins the race! Hooray!' }
];
export const LUNA_WINS: Line = { text: 'I win this time! Want to race again?' };

/** End race: the boat in front wins. */
export const RACE_OVER: Line = { text: 'Race over! The boat in front wins.' };

// ---- on screen only, never said (GAME-14; screens.md, rule 10) ----
// How an answer went, in green or red in the tag's place, and what a move won
// or lost, popped up over the question or the river. Luna says her own lines
// above; these are plain words, not `{ text }` parts, so the voice render
// passes them by.

/** How an answer went, in a Verdict. */
export const VERDICT = {
  right: 'Right the first time!',
  gotIt: 'You got it!',
  miss: 'Not quite. Try once more!',
  shown: 'Not this time. No move.'
} as const;

/** What a special space or a hot streak won or lost, in a PopUp: a whirlpool's is in the try-again red. */
export const POPPED: Record<'star' | 'rocket' | 'whirl' | 'shielded' | 'streak', string> = {
  star: 'A star! +2 spaces!',
  rocket: 'A rocket! +3 spaces!',
  whirl: 'Whirlpool! Back 1 space.',
  shielded: 'The shield kept the boat safe!',
  streak: 'Hot streak! +2 spaces!'
};

/** What a mystery box held, in a PopUp. */
export const POPPED_BOX: Record<BoxPrize, string> = {
  push: 'Mystery box! A little push: +1 space!',
  boost: 'Mystery box! A boost: +2 spaces!',
  mega: 'Mystery box! A mega boost: +4 spaces!',
  double: 'Mystery box! A Double Move!',
  shield: 'Mystery box! A Whirlpool Shield!'
};
