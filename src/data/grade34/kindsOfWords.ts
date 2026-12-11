// Word Quest's worlds and sentences (GAME-12a to GAME-12c): the parts of
// speech, for 3rd & 4th.
//
// One shared list of short sentences, every word tagged with its kind. Each of
// the eight worlds adds a kind, and asks only about words of the kinds it has
// so far. A question isn't written here: a trip makes each one as it goes
// (WordQuest/quest.ts), from a sentence and a kind:
//
//   "What part of speech is runs?"     about any word of one of the world's kinds
//   "Tap the noun in this sentence."   only when the sentence has just one (canTap)
//
// A sentence, written with every word tagged:
//
//   s('The/art dog/n runs/v to/prep the/art park/n.')
//
// The tags: n noun, v verb, adj adjective, adv adverb, pro pronoun, prep
// preposition, conj conjunction, int interjection; and the words classes
// teach differently, which are never asked about: art (a, an, the), pos (my,
// your, his, her, our, their), num (one, two…) and det (every, some, this…).
// "is" and its family are verbs, but never asked either (BE): a child looks
// for a doing word.
//
// The writing (GAME epic, decided 2026-12-01): 4 to 9 everyday words, present
// tense, kind; Pip where he fits; a list keeps the comma before "and". The
// check (`.claude/skills/know-how/kinds-of-words-check.mjs`) holds every
// sentence to these, and fails any question a world could ask whose answer is
// in doubt: every word, not only one picked for it.

/** The kinds of words, in the order the worlds bring them. */
export const KIND_ORDER = [
  'noun',
  'verb',
  'adjective',
  'adverb',
  'pronoun',
  'preposition',
  'conjunction',
  'interjection'
] as const;

export type WordKind = (typeof KIND_ORDER)[number];

/** What each tag is: a kind of word, or a word classes teach differently (null: never asked). */
export const TAG_KINDS = {
  n: 'noun',
  v: 'verb',
  adj: 'adjective',
  adv: 'adverb',
  pro: 'pronoun',
  prep: 'preposition',
  conj: 'conjunction',
  int: 'interjection',
  art: null,
  pos: null,
  num: null,
  det: null
} as const satisfies Record<string, WordKind | null>;

export type WordTag = keyof typeof TAG_KINDS;

/** A spoken line: always a whole pre-rendered part. */
export interface Line {
  text: string;
}

/** What Luna says about a kind. */
export interface KindLines {
  /** read back when its button is tapped: "noun" */
  said: Line;
  /** after the word, once it's found: "Max … is a noun." */
  isA: Line;
  /** what the kind is: said after a right answer, a second miss, and when its chip is pressed */
  definition: Line;
  /** a "Tap it" question */
  tapThe: Line;
  /**
   * Luna's line at a first miss on "Tap it": try again, and what the kind is.
   * Written out whole, so it plays as one clip while the child tries again
   * (the check holds it to "Not quite. Try again! " and the definition).
   */
  missTap: Line;
  /** at a second miss: what the kind is, and the explorer stays (the check holds it to the definition too) */
  shown: Line;
}

/** Each kind's lines: every kind has them since GAME-12c, so every world can be played. */
export const KINDS: Partial<Record<WordKind, KindLines>> = {
  noun: {
    said: { text: 'noun' },
    isA: { text: 'is a noun.' },
    definition: { text: 'A noun names a person, a place, a thing, or an idea.' },
    tapThe: { text: 'Tap the noun in this sentence.' },
    missTap: { text: 'Not quite. Try again! A noun names a person, a place, a thing, or an idea.' },
    shown: { text: 'A noun names a person, a place, a thing, or an idea. Your explorer stays where it is.' }
  },
  verb: {
    said: { text: 'verb' },
    isA: { text: 'is a verb.' },
    definition: { text: 'A verb tells what someone or something does.' },
    tapThe: { text: 'Tap the verb in this sentence.' },
    missTap: { text: 'Not quite. Try again! A verb tells what someone or something does.' },
    shown: { text: 'A verb tells what someone or something does. Your explorer stays where it is.' }
  },
  adjective: {
    said: { text: 'adjective' },
    isA: { text: 'is an adjective.' },
    definition: { text: 'An adjective describes a noun. It tells what something is like.' },
    tapThe: { text: 'Tap the adjective in this sentence.' },
    missTap: { text: 'Not quite. Try again! An adjective describes a noun. It tells what something is like.' },
    shown: { text: 'An adjective describes a noun. It tells what something is like. Your explorer stays where it is.' }
  },
  adverb: {
    said: { text: 'adverb' },
    isA: { text: 'is an adverb.' },
    definition: { text: 'An adverb tells how, when, or where something happens.' },
    tapThe: { text: 'Tap the adverb in this sentence.' },
    missTap: { text: 'Not quite. Try again! An adverb tells how, when, or where something happens.' },
    shown: { text: 'An adverb tells how, when, or where something happens. Your explorer stays where it is.' }
  },
  pronoun: {
    said: { text: 'pronoun' },
    isA: { text: 'is a pronoun.' },
    definition: { text: 'A pronoun takes the place of a noun.' },
    tapThe: { text: 'Tap the pronoun in this sentence.' },
    missTap: { text: 'Not quite. Try again! A pronoun takes the place of a noun.' },
    shown: { text: 'A pronoun takes the place of a noun. Your explorer stays where it is.' }
  },
  preposition: {
    said: { text: 'preposition' },
    isA: { text: 'is a preposition.' },
    definition: { text: 'A preposition comes before a noun or a pronoun. It often tells where or when.' },
    tapThe: { text: 'Tap the preposition in this sentence.' },
    missTap: { text: 'Not quite. Try again! A preposition comes before a noun or a pronoun. It often tells where or when.' },
    shown: { text: 'A preposition comes before a noun or a pronoun. It often tells where or when. Your explorer stays where it is.' }
  },
  conjunction: {
    said: { text: 'conjunction' },
    isA: { text: 'is a conjunction.' },
    definition: { text: 'A conjunction joins words or parts of a sentence.' },
    tapThe: { text: 'Tap the conjunction in this sentence.' },
    missTap: { text: 'Not quite. Try again! A conjunction joins words or parts of a sentence.' },
    shown: { text: 'A conjunction joins words or parts of a sentence. Your explorer stays where it is.' }
  },
  interjection: {
    said: { text: 'interjection' },
    isA: { text: 'is an interjection.' },
    definition: { text: 'An interjection shows a feeling, like surprise or joy.' },
    tapThe: { text: 'Tap the interjection in this sentence.' },
    missTap: { text: 'Not quite. Try again! An interjection shows a feeling, like surprise or joy.' },
    shown: { text: 'An interjection shows a feeling, like surprise or joy. Your explorer stays where it is.' }
  }
};

/** A kind's lines; every kind a playable world asks has them (the check makes sure). */
export function kindLines(kind: WordKind): KindLines {
  const lines = KINDS[kind];
  if (!lines) throw new Error(`Word Quest: no lines for the kind "${kind}" (KINDS in kindsOfWords.ts)`);
  return lines;
}

/** "nouns", for a world's card and the end's boxes */
export const plural = (kind: WordKind) => `${kind}s`;

export interface QuestWord {
  /** as written in the sentence, without its punctuation */
  word: string;
  tag: WordTag;
  /** its kind, or null for a word classes teach differently */
  kind: WordKind | null;
  /** the punctuation after it, if any */
  after: string;
}

export interface QuestSentence {
  /** the sentence as shown and read ("Read it to me") */
  text: string;
  words: QuestWord[];
  /** as written here, tags and all, for the check's messages */
  tagged: string;
}

const TOKEN = /^([A-Za-z'’]+)\/([a-z]+)([.,!?]?)$/;

/** A sentence, every word tagged. */
export function s(tagged: string): QuestSentence {
  const words = tagged
    .trim()
    .split(/\s+/)
    .map(token => {
      const m = TOKEN.exec(token);
      if (!m || !(m[2] in TAG_KINDS)) throw new Error(`Word Quest: can't read "${token}" in "${tagged}"`);
      const tag = m[2] as WordTag;
      return { word: m[1], tag, kind: TAG_KINDS[tag], after: m[3] };
    });
  return { text: words.map(w => w.word + w.after).join(' '), words, tagged };
}

/** "is" and its family: verbs, but never asked about (a child looks for a doing word). */
export const BE: ReadonlySet<string> = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being']);

/** Whether a word can be asked about: it has a kind, and isn't a form of "be". */
export const askable = (w: QuestWord) => w.kind !== null && !BE.has(w.word.toLowerCase());

/** The places in a sentence of the words a question about `kind` can be asked about. */
export const hitsOf = (sentence: QuestSentence, kind: WordKind): number[] =>
  sentence.words.flatMap((w, i) => (w.kind === kind && askable(w) ? [i] : []));

/**
 * Whether "Tap the <kind> in this sentence." can be asked of it: it has just
 * one word of that kind, and that word can be asked about. As hers, "Tap the
 * adjective" has no a, an or the [ours: nor my, your, a number or "every",
 * which some classes call adjectives too]; [ours:] "Tap the noun" has no
 * pronoun, which a child who hasn't met pronouns reads as a person.
 */
export function canTap(sentence: QuestSentence, kind: WordKind): boolean {
  const { words } = sentence;
  if (words.filter(w => w.kind === kind).length !== 1 || hitsOf(sentence, kind).length !== 1) return false;
  if (kind === 'adjective' && words.some(w => w.kind === null)) return false;
  if (kind === 'noun' && words.some(w => w.kind === 'pronoun')) return false;
  return true;
}

export const SENTENCES: QuestSentence[] = [
  // people and pets at home
  s('The/art dog/n runs/v to/prep the/art park/n.'),
  s('My/pos sister/n sings/v every/det night/n.'),
  s('Pip/n eats/v an/art apple/n.'),
  s('The/art baby/n sleeps/v in/prep her/pos bed/n.'),
  s('Birds/n fly/v over/prep the/art barn/n.'),
  s('Dad/n cooks/v soup/n for/prep us/pro.'),
  s('The/art teacher/n opens/v the/art door/n.'),
  s('We/pro wash/v our/pos hands/n.'),
  s('Mom/n drives/v the/art car/n to/prep school/n.'),
  s('A/art frog/n sits/v on/prep the/art rock/n.'),
  s('The/art kids/n swim/v in/prep the/art lake/n.'),
  s('My/pos grandma/n bakes/v bread/n.'),
  s('Look/v at/prep the/art moon/n!'),
  s('Please/adv close/v the/art gate/n.'),
  s('The/art puppy/n barks/v loudly/adv.'),
  s('Our/pos kitten/n purrs/v softly/adv.'),
  s('Hop/v on/prep one/num foot/n.'),
  s('Open/v the/art window/n, please/adv.'),
  s('Pip/n jumps/v over/prep the/art log/n.'),
  s('My/pos brother/n kicks/v the/art ball/n.'),
  s('The/art cat/n drinks/v from/prep a/art bowl/n.'),
  s('Sam/n plants/v a/art seed/n in/prep the/art garden/n.'),
  s('The/art children/n sing/v in/prep the/art hall/n.'),
  s('A/art bee/n buzzes/v near/prep the/art flower/n.'),

  // what things are like
  s('We/pro climb/v a/art tall/adj tree/n.'),
  s('The/art soup/n is/v hot/adj.'),
  s('Pip/n has/v a/art red/adj kite/n.'),
  s('My/pos dog/n has/v long/adj ears/n.'),
  s('Mia/n wears/v a/art warm/adj coat/n.'),
  s('The/art kitten/n is/v sleepy/adj.'),
  s('A/art gentle/adj rain/n falls/v on/prep the/art roof/n.'),
  s('Sam/n drinks/v cold/adj milk/n.'),
  s('A/art happy/adj frog/n sits/v on/prep a/art rock/n.'),
  s('The/art library/n has/v new/adj books/n.'),
  s('Two/num ducks/n swim/v in/prep the/art pond/n.'),
  s('The/art hungry/adj bear/n finds/v honey/n.'),
  s('Pip/n has/v soft/adj fur/n.'),
  s('We/pro eat/v sweet/adj grapes/n.'),
  s('Pip/n wears/v blue/adj boots/n.'),
  s('Mom/n bakes/v yummy/adj cookies/n.'),
  s('Whales/n swim/v in/prep deep/adj water/n.'),
  s('Sam/n tells/v funny/adj jokes/n.'),
  s('Bees/n make/v sticky/adj honey/n.'),
  s('Kittens/n nap/v on/prep fluffy/adj pillows/n.'),
  s('The/art puppy/n looks/v happy/adj.'),
  s('Wow/int, the/art lemon/n is/v sour/adj!'),
  s('The/art white/adj goat/n eats/v green/adj grass/n.'),
  s('Big/adj waves/n crash/v on/prep the/art beach/n.'),

  // how, when and where (GAME-12b, world 4's adverbs)
  s('The/art turtle/n walks/v slowly/adv.'),
  s('Pip/n runs/v quickly/adv to/prep the/art pond/n.'),
  s('The/art baby/n sleeps/v quietly/adv.'),
  s('Sam/n pets/v the/art kitten/n gently/adv.'),
  s('We/pro brush/v our/pos teeth/n carefully/adv.'),
  s('The/art children/n smile/v happily/adv.'),
  s('Mia/n reads/v quietly/adv in/prep the/art library/n.'),
  s('The/art bus/n comes/v soon/adv.'),
  s('Dad/n sings/v the/art song/n again/adv.'),
  s('Pip/n claps/v his/pos hands/n loudly/adv.'),
  s('The/art snail/n moves/v slowly/adv on/prep the/art wall/n.'),
  s('Grandpa/n smiles/v warmly/adv at/prep us/pro.'),
  s('The/art leaves/n fall/v gently/adv to/prep the/art ground/n.'),
  s('Kittens/n play/v happily/adv in/prep the/art sun/n.'),
  s('Please/adv walk/v carefully/adv on/prep the/art ice/n.'),
  s('The/art owl/n hoots/v softly/adv at/prep night/n.'),
  s('Sam/n finishes/v his/pos work/n quickly/adv.'),
  s('Mom/n hums/v softly/adv in/prep the/art kitchen/n.'),
  s('The/art puppy/n waits/v patiently/adv by/prep the/art door/n.'),
  s('Pip/n eats/v his/pos soup/n slowly/adv.'),
  s('Birds/n sing/v sweetly/adv in/prep the/art morning/n.'),

  // I, you, she, they… (GAME-12b, world 5's pronouns)
  s('She/pro rides/v her/pos bike/n to/prep school/n.'),
  s('He/pro kicks/v the/art red/adj ball/n.'),
  s('They/pro play/v in/prep the/art yard/n.'),
  s('I/pro love/v warm/adj cookies/n.'),
  s('You/pro are/v my/pos best/adj friend/n.'),
  s('Mom/n hugs/v me/pro every/det morning/n.'),
  s('Pip/n helps/v them/pro with/prep the/art dishes/n.'),
  s('We/pro watch/v the/art ducks/n.'),
  s('They/pro build/v a/art sandcastle/n.'),
  s('She/pro paints/v a/art big/adj rainbow/n.'),
  s('Sam/n gives/v him/pro a/art pencil/n.'),
  s('I/pro see/v the/art stars/n.'),
  s('You/pro sing/v a/art happy/adj song/n.'),
  s('They/pro swim/v in/prep the/art pool/n.'),
  s('Mia/n shares/v her/pos crayons/n with/prep me/pro.'),
  s('He/pro waits/v for/prep the/art bus/n.'),

  // and, but, or, because (GAME-12c, world 7's conjunctions)
  s('Pip/n has/v a/art cat/n and/conj a/art dog/n.'),
  s('Mom/n bakes/v bread/n and/conj cookies/n.'),
  s('Sam/n eats/v apples/n and/conj grapes/n.'),
  s('The/art kitten/n is/v soft/adj and/conj fluffy/adj.'),
  s('Pip/n drinks/v milk/n or/conj tea/n.'),
  s('The/art soup/n is/v hot/adj, but/conj the/art milk/n is/v cold/adj.'),
  s('Mia/n is/v tired/adj, but/conj she/pro is/v happy/adj.'),
  s('I/pro have/v apples/n, but/conj Sam/n has/v grapes/n.'),
  s('I/pro have/v a/art coat/n because/conj it/pro is/v cold/adj.'),
  s('Pip/n is/v happy/adj because/conj he/pro has/v a/art kite/n.'),
  s('Bring/v a/art hat/n or/conj a/art coat/n.'),
  s('We/pro see/v ducks/n and/conj frogs/n at/prep the/art pond/n.'),
  s('My/pos cat/n is/v small/adj and/conj cute/adj.'),
  s('The/art tea/n is/v hot/adj and/conj yummy/adj.'),
  s('Pip/n eats/v a/art pear/n or/conj a/art plum/n.'),
  s('Grandma/n has/v a/art red/adj hat/n and/conj a/art blue/adj scarf/n.'),
  s('Sam/n sits/v between/prep Mia/n and/conj Pip/n.'),
  s('The/art box/n is/v big/adj, but/conj it/pro is/v light/adj.'),
  s('Is/v it/pro a/art frog/n or/conj a/art toad/n?'),
  s('Mom/n has/v apples/n, grapes/n, and/conj pears/n.'),
  s('Pip/n is/v small/adj, and/conj Sam/n is/v tall/adj.'),

  // wow, oops, hooray (GAME-12c, world 8's interjections)
  s('Wow/int, Pip/n has/v a/art new/adj bike/n!'),
  s('Oh/int, the/art soup/n is/v hot/adj!'),
  s('Oops/int, I/pro spill/v my/pos milk/n.'),
  s('Yay/int, we/pro win/v the/art game/n!'),
  s('Hooray/int, it/pro is/v my/pos birthday/n!'),
  s('Ouch/int, my/pos foot/n hurts/v!'),
  s('Yum/int, these/det cookies/n are/v yummy/adj!'),
  s('Hey/int, look/v at/prep the/art rainbow/n!'),
  s('Oh/int, the/art cup/n falls/v!'),
  s('Phew/int, the/art kitten/n is/v safe/adj!'),
  s('Brr/int, the/art snow/n is/v cold/adj!'),
  s('Aha/int, I/pro find/v my/pos shoe/n!'),
  s('Wow/int, look/v at/prep the/art big/adj moon/n!'),
  s('Hi/int, my/pos name/n is/v Mia/n.'),
  s('Yay/int, Grandma/n comes/v to/prep our/pos house/n!'),
  s('Oops/int, Pip/n drops/v his/pos spoon/n.'),
  s('Hooray/int, we/pro see/v the/art sea/n!'),
  s('Ouch/int, the/art bee/n stings/v me/pro!'),
  s('Yum/int, Dad/n makes/v pancakes/n!'),
  s('Hey/int, the/art puppy/n is/v awake/adj!'),
  s('Oh/int, I/pro see/v a/art rainbow/n!')
];

/** The drawings at the ends of the worlds' paths (WordQuest/Landmark.tsx). */
export type LandmarkId = 'tree' | 'house' | 'hive' | 'mill' | 'lighthouse' | 'arch' | 'bridge' | 'castle';

export interface QuestWorld {
  id: string;
  /** on its card, its picture's tag and the end: "Reading Woods" */
  name: string;
  /** every kind it asks, in KIND_ORDER */
  kinds: WordKind[];
  /** the kind it brings, asked about 4 times in 10 (world 1's is nouns, world 2's verbs) */
  newest: WordKind;
  landmark: LandmarkId;
  /** Luna, at the landmark: "You reached the Reading Tree!" (also its title on the end) */
  reached: Line;
}

const upTo = (n: number) => KIND_ORDER.slice(0, n) as WordKind[];

/**
 * The eight worlds, as hers, each adding a kind [ours: their names, colours
 * and landmarks]. Each one's sky and ground are illustration colours
 * (`--illo-world-<n>-sky`, `-ground`; _illustration.scss).
 */
export const WORLDS: QuestWorld[] = [
  { id: 'reading-woods', name: 'Reading Woods', kinds: upTo(2), newest: 'noun', landmark: 'tree', reached: { text: 'You reached the Reading Tree!' } },
  { id: 'pips-meadow', name: 'Pip’s Meadow', kinds: upTo(2), newest: 'verb', landmark: 'house', reached: { text: 'You reached Pip’s house!' } },
  { id: 'honey-hills', name: 'Honey Hills', kinds: upTo(3), newest: 'adjective', landmark: 'hive', reached: { text: 'You reached the Big Beehive!' } },
  { id: 'willow-river', name: 'Willow River', kinds: upTo(4), newest: 'adverb', landmark: 'mill', reached: { text: 'You reached the Water Mill!' } },
  { id: 'seashell-shore', name: 'Seashell Shore', kinds: upTo(5), newest: 'pronoun', landmark: 'lighthouse', reached: { text: 'You reached the Lighthouse!' } },
  { id: 'mossy-rocks', name: 'Mossy Rocks', kinds: upTo(6), newest: 'preposition', landmark: 'arch', reached: { text: 'You reached the Stone Arch!' } },
  { id: 'cloud-peaks', name: 'Cloud Peaks', kinds: upTo(7), newest: 'conjunction', landmark: 'bridge', reached: { text: 'You reached the Rope Bridge!' } },
  { id: 'moon-castle', name: 'Moon Castle', kinds: upTo(8), newest: 'interjection', landmark: 'castle', reached: { text: 'You reached Moon Castle!' } }
];

/** A trip, as hers: a world's path has 8 stops, the last at its landmark, to reach in at most 12 questions. */
export const STOPS = 8;
export const MOST_QUESTIONS = 12;

/** A world can be played once every kind it asks has its lines (and so its sentences: the check). */
export const playable = (world: QuestWorld) => world.kinds.every(k => KINDS[k]);
