// Comma Café's sentences (GAME-13a): commas in a list, for 3rd & 4th.
//
// Each sentence is written as it's right, with its list's items in
// [brackets]: 'We buy [apples], [bread], and [milk].' The brackets are how the
// game knows where the commas go (after every item but the last), and Luna
// says the sentence without them, commas and all, so her pauses fall where
// the commas are.
//
// The comma before "and" is never what's tested until the teacher says which
// she teaches: in level 2 either way is right at that gap, and level 1's
// wrong choices treat it as the right one does. Every sentence is written
// with it (GAME.md, "Decided (2026-12-01…)").
//
// The rules, held by .claude/skills/know-how/commas-check.mjs: at least 20 a
// level; 4 to 9 words; lists of 3 (level 2 has a few of 4), each item one
// word or "a", "an" or "the" and a word; present tense, everyday words.
// Adding a level is one more entry in COMMA_LEVELS; a new kind of round
// (GAME-13b's "fix the sentence") is code.

/** A sentence with a list in it. */
export interface CommaSentence {
  id: string;
  /** what it's about, drawn beside it: never its words */
  emoji: string;
  /** the sentence as it's right, its list's items in [brackets] */
  marked: string;
}

/** A level 1 sentence: the right one, and two wrong ways to write it. */
export interface PickSentence extends CommaSentence {
  /**
   * The same words with the commas in the wrong places. Each keeps the comma
   * before "and" as the right one has it, so that comma is never the clue.
   */
  wrong: [string, string];
}

export type CommaLevel =
  /** pick the sentence whose commas are right, of three */
  | { level: number; kind: 'pick'; sentences: PickSentence[] }
  /** tap the gaps between the words to add the commas, then check */
  | { level: number; kind: 'tap'; sentences: CommaSentence[] };

const LEVEL_1: PickSentence[] = [
  { id: 'buy-apples', emoji: '🛒', marked: 'We buy [apples], [bread], and [milk].', wrong: ['We buy, apples bread, and milk.', 'We buy apples bread, and, milk.'] },
  { id: 'pip-orders', emoji: '🍳', marked: 'Pip orders [toast], [eggs], and [juice].', wrong: ['Pip orders, toast, eggs, and juice.', 'Pip orders toast eggs, and, juice.'] },
  { id: 'cafe-drinks', emoji: '☕', marked: 'The café has [tea], [cocoa], and [lemonade].', wrong: ['The café, has tea cocoa, and lemonade.', 'The café has tea, cocoa, and, lemonade.'] },
  { id: 'luna-likes', emoji: '🧁', marked: 'Luna likes [muffins], [cookies], and [pie].', wrong: ['Luna, likes muffins, cookies, and pie.', 'Luna likes muffins cookies, and pie.'] },
  { id: 'pip-has', emoji: '🎩', marked: 'Pip has [a pen], [a cup], and [a hat].', wrong: ['Pip has a, pen a cup, and a hat.', 'Pip has, a pen, a cup, and a hat.'] },
  { id: 'wash-cups', emoji: '🧽', marked: 'I wash [cups], [plates], and [spoons].', wrong: ['I wash cups plates, and spoons.', 'I, wash cups, plates, and spoons.'] },
  { id: 'see-bees', emoji: '🐝', marked: 'We see [bees], [birds], and [flowers].', wrong: ['We see bees birds, and, flowers.', 'We see, bees, birds, and flowers.'] },
  { id: 'pip-mixes', emoji: '🎨', marked: 'Pip mixes [red], [blue], and [yellow].', wrong: ['Pip, mixes red blue, and yellow.', 'Pip mixes red, blue, and, yellow.'] },
  { id: 'mom-packs', emoji: '🥪', marked: 'Mom packs [a sandwich], [an apple], and [a cookie].', wrong: ['Mom packs a sandwich, an, apple, and a cookie.', 'Mom packs a sandwich an apple, and a, cookie.'] },
  { id: 'class-pets', emoji: '🐸', marked: 'Our class has [fish], [frogs], and [snails].', wrong: ['Our class has fish frogs, and snails.', 'Our class, has fish, frogs, and snails.'] },
  { id: 'tables-need', emoji: '🍴', marked: 'The tables need [forks], [cups], and [napkins].', wrong: ['The tables need forks, cups, and, napkins.', 'The tables, need forks cups, and napkins.'] },
  { id: 'pip-brings', emoji: '☔', marked: 'Pip brings [boots], [a coat], and [an umbrella].', wrong: ['Pip brings boots a coat, and an umbrella.', 'Pip brings boots, a, coat, and an umbrella.'] },
  { id: 'kids-run', emoji: '🛝', marked: 'Kids [run], [jump], and [slide] at the park.', wrong: ['Kids, run jump, and slide at the park.', 'Kids run, jump, and slide, at the park.'] },
  { id: 'we-need', emoji: '🥚', marked: 'We need [eggs], [flour], and [sugar].', wrong: ['We need, eggs flour, and sugar.', 'We, need eggs, flour, and sugar.'] },
  { id: 'zoo-animals', emoji: '🦁', marked: 'We see [lions], [bears], and [zebras] at the zoo.', wrong: ['We see lions bears, and zebras at the zoo.', 'We see lions, bears, and zebras, at the zoo.'] },
  { id: 'dad-eats', emoji: '🥣', marked: 'Dad eats [cereal], [fruit], and [yogurt].', wrong: ['Dad eats, cereal, fruit, and yogurt.', 'Dad eats cereal fruit, and, yogurt.'] },
  { id: 'luna-adds', emoji: '🧀', marked: 'Luna adds [cheese], [ham], and [lettuce].', wrong: ['Luna, adds, cheese ham, and lettuce.', 'Luna adds cheese ham, and lettuce.'] },
  { id: 'pip-likes', emoji: '🎵', marked: 'Pip likes [math], [art], and [music].', wrong: ['Pip likes, math art, and music.', 'Pip likes math art, and, music.'] },
  { id: 'find-shells', emoji: '🐚', marked: 'We find [shells], [rocks], and [crabs].', wrong: ['We, find shells rocks, and crabs.', 'We find shells, rocks, and, crabs.'] },
  { id: 'kids-want', emoji: '🍿', marked: 'Kids want [popcorn], [juice], and [grapes].', wrong: ['Kids want, popcorn juice, and grapes.', 'Kids want popcorn, juice, and, grapes.'] },
  { id: 'box-holds', emoji: '🧸', marked: 'The box holds [blocks], [cars], and [dolls].', wrong: ['The box, holds blocks, cars, and dolls.', 'The box holds blocks cars, and dolls.'] },
  { id: 'we-sweep', emoji: '🧹', marked: 'We [sweep], [dust], and [mop].', wrong: ['We, sweep dust, and mop.', 'We sweep dust, and, mop.'] }
];

const LEVEL_2: CommaSentence[] = [
  { id: 'pip-packs', emoji: '🎒', marked: 'Pip packs [a pencil], [a ruler], and [a book].' },
  { id: 'want-soup', emoji: '🍲', marked: 'I want [soup], [a salad], and [a muffin].' },
  { id: 'cafe-sells', emoji: '🍪', marked: 'The café sells [cookies], [cakes], [pies], and [bread].' },
  { id: 'farm-has', emoji: '🐄', marked: 'The farm has [cows], [pigs], and [goats].' },
  { id: 'pip-draws', emoji: '🏠', marked: 'Pip draws [a sun], [a tree], and [a house].' },
  { id: 'we-pick', emoji: '🍇', marked: 'We pick [plums], [pears], [grapes], and [berries].' },
  { id: 'luna-bakes', emoji: '🥧', marked: 'Luna bakes [pies], [rolls], and [muffins].' },
  { id: 'need-soap', emoji: '🛁', marked: 'I need [soap], [water], and [a towel].' },
  { id: 'pip-finds', emoji: '🐞', marked: 'Pip finds [ants], [worms], and [beetles].' },
  { id: 'friends-order', emoji: '☕', marked: 'Two friends order [milk], [tea], and [cocoa].' },
  { id: 'we-have', emoji: '🎈', marked: 'We have [cake], [balloons], [hats], and [games].' },
  { id: 'band-plays', emoji: '🥁', marked: 'The band plays [drums], [bells], and [horns].' },
  { id: 'teacher-has', emoji: '🖍️', marked: 'Our teacher has [markers], [glue], and [tape].' },
  { id: 'dog-can', emoji: '🐕', marked: 'My dog can [sit], [roll], and [shake].' },
  { id: 'dad-cooks', emoji: '🥕', marked: 'Dad cooks [carrots], [beans], [corn], and [peas].' },
  { id: 'pond-has', emoji: '🦆', marked: 'The pond has [ducks], [frogs], and [fish].' },
  { id: 'kids-play', emoji: '⚽', marked: 'Kids play [tag], [soccer], and [catch].' },
  { id: 'we-wear', emoji: '🧣', marked: 'We wear [hats], [scarves], and [mittens].' },
  { id: 'pip-wipes', emoji: '🧽', marked: 'Pip wipes [the tables], [the chairs], and [the counter].' },
  { id: 'see-shapes', emoji: '🔺', marked: 'I see [circles], [squares], and [triangles].' },
  { id: 'we-grow', emoji: '🌻', marked: 'We grow [beans], [peppers], [squash], and [sunflowers].' },
  { id: 'every-morning', emoji: '🌅', marked: 'Every morning I [wash], [dress], and [eat].' },
  { id: 'at-night', emoji: '⭐', marked: 'At night we see [stars], [clouds], and [the moon].' }
];

/** The levels, in the order they open: finishing one opens the next. */
export const COMMA_LEVELS: CommaLevel[] = [
  { level: 1, kind: 'pick', sentences: LEVEL_1 },
  { level: 2, kind: 'tap', sentences: LEVEL_2 }
];
