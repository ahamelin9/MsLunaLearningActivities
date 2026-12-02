// Word Trail's worlds and sentences (GAME-12a): kinds of words, for 3rd & 4th.
//
// Each world adds a kind of word: 1, nouns and verbs; 2, adjectives. GAME-12b
// and 12c add adverbs, pronouns, prepositions, conjunctions and interjections
// as more worlds here, with their kinds' lines in KINDS: adding a world is
// data, not code.
//
// A sentence is written with every word tagged, so the check can count them
// (`.claude/skills/know-how/kinds-of-words-check.mjs`):
//
//   what('The/art dog/n *runs/v to/prep the/art park/n.')   "What kind of word is runs?"
//   tap('verb', 'Pip/n jumps/v over/prep the/art log/n.')   "Tap the verb."
//
// The tags: n noun, v verb, adj adjective, adv adverb, pro pronoun, prep
// preposition, conj conjunction, int interjection; and the words classes
// teach differently, which are never asked about and never sit in a "Tap the
// adjective" sentence: art (a, an, the), pos (my, your, his, her, our,
// their), num (one, two…) and det (every, some, this…). The star marks the
// word a "what kind" sentence asks about.
//
// The writing (GAME epic, decided 2026-12-01): 4 to 9 everyday words, present
// tense, kind; Pip where he fits; a list keeps the comma before "and". Worlds
// 1 and 2 are review at this grade, so they stay clear-cut: no word is a noun
// in one sentence and a verb in another within a world. The check holds every
// sentence to these, and fails one whose answer is in doubt.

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
  /** the kind's name, on its Choice */
  label: string;
  /** read back when its Choice is tapped */
  said: Line;
  /** after the word, once it's found: "jumps … is a verb." */
  isA: Line;
  /** a "tap the" round's question */
  tapThe: Line;
  /** the spoken clue, from the second miss, when the marked word is this kind */
  clue: Line;
  /** the spoken clue, from the second miss, in a "tap the" round for this kind */
  tapClue: Line;
}

/** Each kind's lines. A world that brings a new kind brings its lines here. */
export const KINDS: Partial<Record<WordKind, KindLines>> = {
  noun: {
    label: 'noun',
    said: { text: 'noun' },
    isA: { text: 'is a noun.' },
    tapThe: { text: 'Tap the noun.' },
    clue: { text: 'Does it name a person, a place, or a thing?' },
    tapClue: { text: 'A noun names a person, a place, or a thing. Find the one in this sentence.' }
  },
  verb: {
    label: 'verb',
    said: { text: 'verb' },
    isA: { text: 'is a verb.' },
    tapThe: { text: 'Tap the verb.' },
    clue: { text: 'Does it tell what someone does?' },
    tapClue: { text: 'A verb tells what someone does. Find the doing word.' }
  },
  adjective: {
    label: 'adjective',
    said: { text: 'adjective' },
    isA: { text: 'is an adjective.' },
    tapThe: { text: 'Tap the adjective.' },
    clue: { text: 'Does it tell what something is like?' },
    tapClue: { text: 'An adjective tells what something is like. Find the describing word.' }
  }
};

/** A kind's lines; every kind a world asks has them (the check makes sure). */
export function kindLines(kind: WordKind): KindLines {
  const lines = KINDS[kind];
  if (!lines) throw new Error(`Word Trail: no lines for the kind "${kind}" (KINDS in kindsOfWords.ts)`);
  return lines;
}

export interface TrailWord {
  /** as written in the sentence, without its punctuation */
  word: string;
  tag: WordTag;
  /** its kind, or null for a word classes teach differently */
  kind: WordKind | null;
  /** the punctuation after it, if any */
  after: string;
}

export type TrailAsk =
  /** "What kind of word is …?": the marked word */
  | { type: 'what'; index: number }
  /** "Tap the …": the one word of this kind */
  | { type: 'tap'; kind: WordKind };

export interface TrailSentence {
  /** the sentence as shown and read ("Read it to me") */
  text: string;
  words: TrailWord[];
  ask: TrailAsk;
  /** as written here, tags and all, for the check's messages */
  tagged: string;
}

/** The drawings at the ends of the worlds' trails (WordTrail/Landmark.tsx). */
export type LandmarkId = 'tree' | 'house';

export interface TrailWorld {
  id: string;
  /** the kinds this world adds */
  kinds: WordKind[];
  /** on the trail, beside the world's number */
  label: string;
  landmark: LandmarkId;
  /** Luna, at the landmark */
  reached: Line;
  /** Luna, at the landmark the first time, when it opens the next world */
  opened: Line;
  sentences: TrailSentence[];
}

const TOKEN = /^(\*?)([A-Za-z'’]+)\/([a-z]+)([.,!?]?)$/;

function parse(tagged: string): { words: TrailWord[]; marked: number[] } {
  const marked: number[] = [];
  const words = tagged.trim().split(/\s+/).map((token, i) => {
    const m = TOKEN.exec(token);
    if (!m || !(m[3] in TAG_KINDS)) throw new Error(`Word Trail: can't read "${token}" in "${tagged}"`);
    if (m[1]) marked.push(i);
    const tag = m[3] as WordTag;
    return { word: m[2], tag, kind: TAG_KINDS[tag], after: m[4] };
  });
  return { words, marked };
}

const textOf = (words: TrailWord[]) => words.map(w => w.word + w.after).join(' ');

/** "What kind of word is …?", about the word marked with a star. */
export function what(tagged: string): TrailSentence {
  const { words, marked } = parse(tagged);
  if (marked.length !== 1) throw new Error(`Word Trail: mark one word with a star in "${tagged}"`);
  return { text: textOf(words), words, ask: { type: 'what', index: marked[0] }, tagged };
}

/** "Tap the …": the sentence has one word of that kind. */
export function tap(kind: WordKind, tagged: string): TrailSentence {
  const { words, marked } = parse(tagged);
  if (marked.length > 0) throw new Error(`Word Trail: a "tap the" sentence marks no word: "${tagged}"`);
  return { text: textOf(words), words, ask: { type: 'tap', kind }, tagged };
}

export const WORLDS: TrailWorld[] = [
  {
    id: 'nouns-verbs',
    kinds: ['noun', 'verb'],
    label: 'Nouns and verbs',
    landmark: 'tree',
    reached: { text: 'You made it to the Reading Tree!' },
    opened: { text: 'You made it to the Reading Tree! A new world is open.' },
    sentences: [
      what('The/art dog/n *runs/v to/prep the/art park/n.'),
      what('My/pos *sister/n sings/v every/det night/n.'),
      what('Pip/n *eats/v an/art apple/n.'),
      what('The/art *baby/n sleeps/v in/prep her/pos bed/n.'),
      what('Birds/n *fly/v over/prep the/art barn/n.'),
      what('Dad/n *cooks/v soup/n for/prep us/pro.'),
      what('The/art *teacher/n opens/v the/art door/n.'),
      what('We/pro *wash/v our/pos hands/n.'),
      what('Mom/n drives/v the/art *car/n to/prep school/n.'),
      what('A/art *frog/n sits/v on/prep the/art rock/n.'),
      what('The/art kids/n *swim/v in/prep the/art lake/n.'),
      what('My/pos *grandma/n bakes/v bread/n.'),
      tap('noun', 'Look/v at/prep the/art moon/n!'),
      tap('noun', 'Please/adv close/v the/art gate/n.'),
      tap('noun', 'The/art puppy/n barks/v loudly/adv.'),
      tap('noun', 'Our/pos kitten/n purrs/v softly/adv.'),
      tap('noun', 'Hop/v on/prep one/num foot/n.'),
      tap('noun', 'Open/v the/art window/n, please/adv.'),
      tap('verb', 'Pip/n jumps/v over/prep the/art log/n.'),
      tap('verb', 'My/pos brother/n kicks/v the/art ball/n.'),
      tap('verb', 'The/art cat/n drinks/v from/prep a/art bowl/n.'),
      tap('verb', 'Sam/n plants/v a/art seed/n in/prep the/art garden/n.'),
      tap('verb', 'The/art children/n sing/v in/prep the/art hall/n.'),
      tap('verb', 'A/art bee/n buzzes/v near/prep the/art flower/n.')
    ]
  },
  {
    id: 'adjectives',
    kinds: ['adjective'],
    label: 'Adjectives',
    landmark: 'house',
    reached: { text: 'You made it to Pip’s house!' },
    opened: { text: 'You made it to Pip’s house! A new world is open.' },
    // mostly adjectives, with some nouns and verbs, so "adjective" isn't
    // always the answer
    sentences: [
      what('We/pro climb/v a/art *tall/adj tree/n.'),
      what('The/art soup/n is/v *hot/adj.'),
      what('Pip/n has/v a/art *red/adj kite/n.'),
      what('My/pos dog/n has/v *long/adj ears/n.'),
      what('Mia/n wears/v a/art *warm/adj coat/n.'),
      what('The/art kitten/n is/v *sleepy/adj.'),
      what('A/art *gentle/adj rain/n falls/v on/prep the/art roof/n.'),
      what('Sam/n drinks/v *cold/adj milk/n.'),
      what('A/art happy/adj *frog/n sits/v on/prep a/art rock/n.'),
      what('The/art *library/n has/v new/adj books/n.'),
      what('Two/num ducks/n *swim/v in/prep the/art pond/n.'),
      what('The/art hungry/adj bear/n *finds/v honey/n.'),
      tap('adjective', 'Pip/n has/v soft/adj fur/n.'),
      tap('adjective', 'We/pro eat/v sweet/adj grapes/n.'),
      tap('adjective', 'Pip/n wears/v blue/adj boots/n.'),
      tap('adjective', 'Mom/n bakes/v yummy/adj cookies/n.'),
      tap('adjective', 'Whales/n swim/v in/prep deep/adj water/n.'),
      tap('adjective', 'Sam/n tells/v funny/adj jokes/n.'),
      tap('adjective', 'Bees/n make/v sticky/adj honey/n.'),
      tap('adjective', 'Kittens/n nap/v on/prep fluffy/adj pillows/n.'),
      tap('noun', 'The/art puppy/n looks/v happy/adj.'),
      tap('noun', 'Wow/int, the/art lemon/n is/v sour/adj!'),
      tap('verb', 'The/art white/adj goat/n eats/v green/adj grass/n.'),
      tap('verb', 'Big/adj waves/n crash/v on/prep the/art beach/n.')
    ]
  }
];

/** The kinds met by the end of a world, in the order they came: a "what kind" round's choices. */
export function kindsMetBy(worldIndex: number): WordKind[] {
  const met = new Set(WORLDS.slice(0, worldIndex + 1).flatMap(w => w.kinds));
  return KIND_ORDER.filter(k => met.has(k));
}

/** The kind a sentence asks for. */
export function askedKind(sentence: TrailSentence): WordKind {
  const { ask } = sentence;
  if (ask.type === 'tap') return ask.kind;
  const kind = sentence.words[ask.index].kind;
  if (!kind) throw new Error(`Word Trail: "${sentence.tagged}" asks about a word classes teach differently`);
  return kind;
}

/** The place in the sentence of the word that answers it. */
export function answerIndex(sentence: TrailSentence): number {
  const { ask } = sentence;
  return ask.type === 'what' ? ask.index : sentence.words.findIndex(w => w.kind === ask.kind);
}
