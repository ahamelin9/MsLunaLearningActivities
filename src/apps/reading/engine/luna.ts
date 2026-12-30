// Ms. Luna's voice. She is a slightly dramatic librarian, a pencil (DES-43), who loves mysteries,
// keeps losing things in her own library, and is genuinely delighted when a child
// figures something out. She talks in short bursts and never scolds.

import { pick } from './content';

// her 8 moods are drawn by the kit's Luna (DES-15), which owns the list
export type { LunaMood } from '@/components/kit/Luna/Luna';
import type { LunaMood } from '@/components/kit/Luna/Luna';

export interface LunaLine {
  text: string;
  mood: LunaMood;
}

type Bank = Record<string, LunaLine[]>;

export const GENERAL: Bank = {
  greet: [
    { text: 'Oh good, you came! I have games ready.', mood: 'happy' },
    { text: 'Welcome back to my library!', mood: 'happy' },
    { text: 'Shh… some letters are hiding in here again.', mood: 'surprise' },
    { text: 'I dusted the shelves AND lost my glasses. Twice.', mood: 'oops' },
    { text: 'Pick a game. I promise not to hide the pieces.', mood: 'happy' },
    { text: 'The reading tree grew a new star last night!', mood: 'surprise' }
  ],
  correct: [
    { text: 'YES! That’s the one!', mood: 'cheer' },
    { text: 'Whoa! You found it!', mood: 'cheer' },
    { text: 'Excellent detective work!', mood: 'happy' },
    { text: 'Your ears are SHARP today.', mood: 'cheer' },
    { text: 'I knew it. I knew you’d get that.', mood: 'happy' },
    { text: 'Beautiful. Absolutely beautiful.', mood: 'cheer' },
    { text: 'That’s it! Write it in the big book!', mood: 'cheer' },
    { text: 'Oh, you’re good at this.', mood: 'happy' }
  ],
  streak: [
    { text: 'Three in a row?! Are you a wizard?', mood: 'surprise' },
    { text: 'You’re on fire. Careful, my books are paper!', mood: 'cheer' },
    { text: 'I can barely keep up with you!', mood: 'cheer' }
  ],
  missFirst: [
    { text: 'Hmm… let’s look again.', mood: 'think' },
    { text: 'Almost! I think your ears got tricked.', mood: 'think' },
    { text: 'Ooh, close one. Try another.', mood: 'think' },
    { text: 'Not that one — but good thinking.', mood: 'think' },
    { text: 'Hold on. Let’s listen one more time.', mood: 'listen' }
  ],
  missAgain: [
    { text: 'Tricky, isn’t it? Here’s a clue.', mood: 'think' },
    { text: 'Okay, okay. I’ll help a little.', mood: 'happy' },
    { text: 'This one fools me too. Look here…', mood: 'think' },
    { text: 'Let me shine my lamp on it for you.', mood: 'think' }
  ],
  // the round's countdown ran out (CUR-16): it counts as a miss, and the
  // child can still answer it
  timeUp: [
    { text: 'Time’s up! You can still answer it.', mood: 'surprise' },
    { text: 'Oh, the time ran out! Keep trying.', mood: 'surprise' }
  ],
  reveal: [
    { text: 'There it is! Sneaky thing.', mood: 'surprise' },
    { text: 'Aha — it was hiding right there.', mood: 'surprise' },
    { text: 'See? Now you’ll know it forever.', mood: 'happy' }
  ],
  finish: [
    { text: 'You did the whole thing! I’m so proud of you.', mood: 'cheer' },
    { text: 'Round finished. I feel as sharp as a new pencil!', mood: 'cheer' },
    { text: 'That was wonderful reading work.', mood: 'happy' }
  ],
  quirk: [
    { text: 'Wait… did that letter just move?!', mood: 'surprise' },
    { text: 'Okay, I definitely didn’t hide that one…', mood: 'oops' },
    { text: 'My tea is getting cold. Worth it.', mood: 'happy' },
    { text: 'A book just sneezed. Ignore it.', mood: 'surprise' },
    { text: 'Don’t tell the other pencils how fast you are.', mood: 'happy' }
  ]
};

/** Per-game flavour so two games never sound alike. */
export const PER_GAME: Record<string, Partial<Bank>> = {
  'letter-hunt': {
    correct: [
      { text: 'Got one! Into the jar it goes.', mood: 'cheer' },
      { text: 'Caught it! Keep looking…', mood: 'happy' }
    ],
    missFirst: [{ text: 'Careful — some letters look like twins.', mood: 'think' }]
  },
  'bubble-sounds': {
    correct: [
      { text: 'POP! Nice one!', mood: 'cheer' },
      { text: 'Ha! Got it before it floated off.', mood: 'cheer' }
    ],
    missFirst: [{ text: 'Oops, wrong bubble. Soapy fingers!', mood: 'oops' }]
  },
  'feed-luna': {
    correct: [
      { text: 'Crunchy letter. Delicious!', mood: 'cheer' },
      { text: 'Yum! That one tastes like honey.', mood: 'cheer' }
    ],
    missFirst: [{ text: 'Bleh! That one is the wrong flavor.', mood: 'oops' }]
  },
  'memory-match': {
    correct: [
      { text: 'A pair! Put them on my desk.', mood: 'cheer' },
      { text: 'You remembered! I never do.', mood: 'surprise' }
    ],
    missFirst: [{ text: 'Not a pair. But now you know where they live.', mood: 'think' }]
  },
  'whats-missing': {
    correct: [
      { text: 'You spotted it! Nothing gets past you.', mood: 'cheer' },
      { text: 'Correct! I’ll put it back. Probably.', mood: 'happy' }
    ],
    // a wrong choice was never on the desk (BUG-33): the game offers none that is
    missFirst: [{ text: 'That one was not on my desk. Look again!', mood: 'think' }]
  },
  'treasure-read': {
    correct: [
      { text: 'Step forward! The chest is closer.', mood: 'cheer' },
      { text: 'Safe stone! Keep going.', mood: 'happy' }
    ],
    missFirst: [{ text: 'Careful, that stone wobbles. Read it again.', mood: 'think' }]
  },
  'story-time': {
    correct: [
      { text: 'You were really reading! I can tell.', mood: 'cheer' },
      { text: 'That’s exactly what happened.', mood: 'happy' }
    ],
    missFirst: [{ text: 'Peek back at the story. The answer is in there.', mood: 'think' }]
  },
  // Word Quest (GAME-12a): every other line is the game's own (WordQuest/lines.ts
  // and the kinds' and worlds' in kindsOfWords.ts); this is her closing line
  'word-quest': {
    finish: [
      { text: 'What a trip! Every word has a job, and you found it.', mood: 'cheer' },
      { text: 'You read like a real explorer. On to the next landmark!', mood: 'happy' }
    ]
  },
  // Boat Race (GAME-10a): every other line is the game's own (BoatRace/lines.ts);
  // this is her closing line on the done screen
  'boat-race': {
    finish: [
      { text: 'What a race! You read every passage like a real captain.', mood: 'cheer' },
      { text: 'Land ho! Finding the main idea gets easier every race.', mood: 'happy' }
    ]
  },
  // Comma Train (GAME-13a): its own lines say each answer (games/CommaTrain/lines.ts); this is the shell's goodbye
  'comma-train': {
    finish: [{ text: 'All aboard for next time! Your class train is waiting.', mood: 'cheer' }]
  },
  // Sentence Bakery (GAME-23c): the rest of its lines are the game's own (games/SentenceBakery/lines.ts)
  'sentence-bakery': {
    correct: [
      { text: 'That sentence sounds just right!', mood: 'cheer' },
      { text: 'Yum! A fresh sentence, warm from the oven.', mood: 'happy' }
    ],
    finish: [
      { text: 'The whole shop smells like fresh sentences! Thank you, baker.', mood: 'cheer' },
      { text: 'Every sentence came out just right. What a day of baking!', mood: 'happy' }
    ]
  },
  // Mochi's Hide & Seek (GAME-22c): the rest of its lines are the game's own (games/HideAndSeek/lines.ts)
  'hide-and-seek': {
    finish: [
      { text: 'You looked high and low, and nothing stayed hidden!', mood: 'cheer' },
      { text: 'Those small words are not hiding from you anymore!', mood: 'happy' }
    ]
  }
};

/**
 * The milestone moon's lines (DES-17): she visits the done screen for a big
 * moment (engine/milestones.ts) and says one of these, in the same voice.
 * Short and warm, "good job" as on her board. Her look is always cheer.
 */
export type Milestone = 'fullShelf' | 'first' | 'all' | 'perfectLesson' | 'perfectGame';

export const MOON: Record<Milestone, { text: string }[]> = {
  // every squishy kind on the shelf (PRG-4)
  fullShelf: [
    { text: 'Every squishy is on your shelf! Good job!' },
    { text: 'Hello from the moon! You found them all!' },
    { text: 'A full shelf! I came down from the sky to see.' }
  ],
  // the first lesson a child ever finishes
  first: [
    { text: 'Good job! You finished your very first lesson!' },
    { text: 'Hello from the moon! Your first lesson is done.' },
    { text: 'I saw you from the sky. Your first lesson! Good job!' }
  ],
  // all of a grade's lessons done
  all: [
    { text: 'Good job! You finished every lesson!' },
    { text: 'All of your lessons are done! The whole sky is proud of you.' },
    { text: 'Every lesson, all done! I came down from the sky to see you.' }
  ],
  // a lesson with 3 stars, every time (BUG-25)
  perfectLesson: [
    { text: 'Three stars! I came down from the sky to see.' },
    { text: 'Every round, first try! Good job!' },
    { text: 'Hello from the moon! Three shining stars!' }
  ],
  // a game's first 3 stars (BUG-25)
  perfectGame: [
    { text: 'Three stars in this game! Good job!' },
    { text: 'I saw that from the sky! Three stars!' },
    { text: 'Hello from the moon! Your first three stars here!' }
  ]
};

/** One of the moon's lines for a milestone. */
export function moonSay(milestone: Milestone): string {
  return pick(MOON[milestone]).text;
}

/** Every line Luna can say, for pre-generating her voice. */
export const LUNA_PHRASES: string[] = [
  ...Object.values(GENERAL).flat().map(l => l.text),
  ...Object.values(MOON).flat().map(l => l.text),
  ...Object.values(PER_GAME)
    .flatMap(bank => Object.values(bank))
    .flatMap(lines => lines ?? [])
    .map(l => l.text)
];

let lastText = '';

/** Whether a line has one of these words as a whole word ("a" in "Are you a wizard?", not in "and"). */
export function saysAny(text: string, words: string[]): boolean {
  const said = text.toLowerCase().split(/[^a-z']+/);
  return words.some(w => said.includes(w.toLowerCase()));
}

/**
 * Pick a line for a moment, preferring game-specific flavour and avoiding
 * an immediate repeat of the previous line, and any line that has one of the
 * `avoid` words: a word the child must find by ear (BUG-27).
 */
export function lunaSay(kind: keyof typeof GENERAL, gameId?: string, avoid: string[] = []): LunaLine {
  const specific = gameId ? PER_GAME[gameId]?.[kind] : undefined;
  const general = GENERAL[kind] ?? GENERAL.happy ?? GENERAL.correct;
  const pool = [...(specific ?? []), ...(general ?? [])].filter(l => !saysAny(l.text, avoid));
  const options = pool.length > 0 ? pool : general;

  let line = pick(options);
  if (options.length > 1) {
    let guard = 0;
    while (line.text === lastText && guard < 5) {
      line = pick(options);
      guard++;
    }
  }
  lastText = line.text;
  return line;
}

/** Roughly one in six moments, Luna says something delightfully off-topic. */
export function maybeQuirk(chance = 0.16): LunaLine | null {
  return Math.random() < chance ? pick(GENERAL.quirk) : null;
}

export function greeting(): LunaLine {
  return lunaSay('greet');
}
