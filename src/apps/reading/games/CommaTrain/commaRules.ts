// Comma Train's rule for commas in a list (GAME-13a), in one place: the game
// and commas-check.mjs (know-how) both read it, so the check holds the
// content to exactly what the game accepts. No React here, and nothing that
// needs a browser: scripts/voice/inventory.ts reads each sentence's "why".
//
// A list of three or more takes a comma after every thing but the last; the
// last comma, right before "and" or "or", is needed or not by the start
// screen's switch (`LastComma`). A list of only two things takes none.
// What's wrong with a set of commas is one of a few mistakes (hers), and a
// level 1 wrong sentence, or a level 4 broken one, is the right one with one
// of them made.

/** One gap is the space after a word: gap 2 is between words 2 and 3. */
export type Gap = number;

/** The comma before "and" (the last comma): needed, or right with or without it (GAME-13a's switch). */
export type LastComma = 'needed' | 'either';

export interface ListSentence {
  /** the sentence with its commas, as it's right and Luna says it */
  said: string;
  /** its words with no commas; the last keeps its end mark */
  words: string[];
  /** each thing in the list: its first and last word */
  items: { first: number; last: number }[];
  /** "and" or "or", before the last thing */
  joiner: string;
  /** the gaps that always need a comma */
  must: Gap[];
  /** the gap before "and" in a list of three or more: the last comma */
  last: Gap | null;
  /** the gaps that have a comma as it's written */
  written: Gap[];
  /** what's wrong with how it's written, for the check; empty when it's sound */
  problems: string[];
}

const JOINERS = new Set(['and', 'or']);

/** The words of a sentence without its commas, and the gaps the commas were in. */
export function commasOf(sentence: string): { words: string[]; commas: Gap[] } {
  const words: string[] = [];
  const commas: Gap[] = [];
  sentence
    .trim()
    .split(/\s+/)
    .forEach((token, i) => {
      if (token.endsWith(',')) commas.push(i);
      words.push(token.replace(/,$/, ''));
    });
  return { words, commas };
}

/** A sentence's words written with commas in the gaps given. */
export function withCommas(words: string[], commas: Iterable<Gap>): string {
  const at = new Set(commas);
  return words.map((w, i) => (at.has(i) && i < words.length - 1 ? `${w},` : w)).join(' ');
}

/** Reads a marked sentence: 'We buy [apples], [bread], and [milk].' */
export function parseList(marked: string): ListSentence {
  const said = marked.replace(/[[\]]/g, '');
  const { words, commas: written } = commasOf(said);
  const problems: string[] = [];
  const items: { first: number; last: number }[] = [];

  let open: number | null = null;
  marked
    .trim()
    .split(/\s+/)
    .forEach((token, i) => {
      const opens = (token.match(/\[/g) ?? []).length;
      const closes = (token.match(/\]/g) ?? []).length;
      if (opens > 1 || closes > 1 || (opens && !token.startsWith('['))) problems.push(`a bracket out of place in "${token}"`);
      if (opens) {
        if (open !== null) problems.push(`an item opens inside another at "${token}"`);
        open = i;
      }
      if (closes) {
        if (open === null) problems.push(`an item closes that never opened at "${token}"`);
        else items.push({ first: open, last: i });
        open = null;
      }
    });
  if (open !== null) problems.push('an item never closes');

  const n = items.length;
  if (n < 2) problems.push(`a list needs two items or more, not ${n}`);
  for (let k = 0; k + 1 < n - 1; k += 1) {
    if (items[k + 1].first !== items[k].last + 1) problems.push(`words between "${words[items[k].last]}" and the next item`);
  }
  let joiner = 'and';
  if (n >= 2) {
    const at = items[n - 2].last + 1;
    joiner = words[at]?.toLowerCase() ?? '';
    if (!JOINERS.has(joiner) || items[n - 1].first !== at + 1) problems.push('the last item needs "and" or "or" just before it');
  }

  const ends = items.map(item => item.last);
  const must = n >= 3 ? ends.slice(0, n - 2) : [];
  const last = n >= 3 ? ends[n - 2] : null;
  const list: ListSentence = { said, words, items, joiner, must, last, written, problems };
  if (!isRight(list, written, 'needed')) problems.push('its commas as written are not right');
  return list;
}

/** The commas a list needs, as it's written: every one, the last comma too. */
export const rightCommas = (list: Pick<ListSentence, 'must' | 'last'>): Gap[] => (list.last === null ? [...list.must] : [...list.must, list.last]);

/**
 * Whether a set of commas is right for the list: every gap that needs one has
 * one, and none else, but the last comma, which "either" leaves to the child.
 */
export function isRight(list: Pick<ListSentence, 'must' | 'last'>, commas: Iterable<Gap>, rule: LastComma): boolean {
  const placed = new Set(commas);
  if (!list.must.every(gap => placed.has(gap))) return false;
  if (rule === 'needed' && list.last !== null && !placed.has(list.last)) return false;
  return [...placed].every(gap => list.must.includes(gap) || gap === list.last);
}

/** Each thing's own inside gaps: a comma in one splits a car. */
const insideGaps = (list: ListSentence): Gap[] => list.items.flatMap(({ first, last }) => Array.from({ length: last - first }, (_, k) => first + k));

/** The gap right after "and" or "or". */
const afterJoiner = (list: ListSentence): Gap => list.items[list.items.length - 2].last + 1;

/**
 * What's wrong with a set of commas, as hers says it, the first that fits:
 * - inside: a comma in the middle of one thing;
 * - afterJoiner: a comma right after "and" or "or";
 * - twoThings: any other comma, when only two things are joined;
 * - extra: a comma where the sentence needs none;
 * - lastMissing: only the comma before "and" is missing (when it's needed);
 * - someMissing: some commas (or all) are missing.
 */
export type Mistake = 'inside' | 'afterJoiner' | 'twoThings' | 'extra' | 'lastMissing' | 'someMissing';

export function mistakeOf(list: ListSentence, commas: Iterable<Gap>, rule: LastComma): Mistake | null {
  const placed = new Set(commas);
  if (isRight(list, placed, rule)) return null;
  if (insideGaps(list).some(gap => placed.has(gap))) return 'inside';
  if (placed.has(afterJoiner(list))) return 'afterJoiner';
  if (list.items.length === 2) return 'twoThings';
  if ([...placed].some(gap => !list.must.includes(gap) && gap !== list.last)) return 'extra';
  return list.must.every(gap => placed.has(gap)) ? 'lastMissing' : 'someMissing';
}

/** A way to write the list wrong: its commas, and the mistake in them. */
export interface Wrong {
  commas: Gap[];
  mistake: Mistake;
}

const keyOf = (commas: Iterable<Gap>) => [...commas].sort((a, b) => a - b).join(',');

/**
 * Every way to write the list with one of hers mistakes made, none right
 * under the rule and none twice: a comma left out; the last comma left out
 * (only when it's needed); the last comma moved after "and"; a comma inside
 * one thing; a comma before the first thing; no commas at all; and, for two
 * things, a comma before "and".
 */
export function wrongWays(list: ListSentence, rule: LastComma): Wrong[] {
  const right = rightCommas(list);
  const without = (gap: Gap) => right.filter(g => g !== gap);
  const ways: Gap[][] = [];
  for (const gap of list.must) ways.push(without(gap));
  if (list.last !== null) {
    if (rule === 'needed') ways.push(without(list.last));
    ways.push([...without(list.last), afterJoiner(list)]);
    ways.push([]);
  } else {
    ways.push([list.items[0].last]);
    ways.push([afterJoiner(list)]);
  }
  // a comma inside a thing: the first gap of each thing longer than one word
  for (const { first, last } of list.items) if (last > first) ways.push([...right, first]);
  // a comma before the first thing, when words come before it
  if (list.items[0].first > 0) ways.push([...right, list.items[0].first - 1]);

  const seen = new Set<string>([keyOf(right)]);
  const out: Wrong[] = [];
  for (const commas of ways) {
    const key = keyOf(commas);
    const mistake = mistakeOf(list, commas, rule);
    if (seen.has(key) || !mistake) continue;
    seen.add(key);
    out.push({ commas: [...commas].sort((a, b) => a - b), mistake });
  }
  return out;
}

const shuffled = <T>(items: T[], rand: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** Level 1's two wrong sentences: two of the wrong ways, with different mistakes when there are. */
export function twoWrong(list: ListSentence, rule: LastComma, rand: () => number = Math.random): Wrong[] {
  const ways = shuffled(wrongWays(list, rule), rand);
  const first = ways[0];
  const second = ways.find(w => w !== first && w.mistake !== first.mistake) ?? ways.find(w => w !== first);
  return [first, second].filter((w): w is Wrong => Boolean(w));
}

/**
 * Level 4's broken train (GAME-13b): the right commas with one mistake made,
 * and about 4 times in 10 a second (hers), never right under the rule. It
 * always has a comma to take away or move: a train with none is level 3's.
 */
export function broken(list: ListSentence, rule: LastComma, rand: () => number = Math.random): Gap[] {
  const right = new Set(rightCommas(list));
  const ways = shuffled(
    wrongWays(list, rule).filter(w => w.commas.length > 0),
    rand
  );
  const flip = (set: Set<Gap>, commas: Gap[]) => {
    // the change one wrong way makes to the right commas, made again on `set`
    const changed = new Set(set);
    for (const g of right) if (!commas.includes(g)) changed.delete(g);
    for (const g of commas) if (!right.has(g)) changed.add(g);
    return changed;
  };
  let commas = flip(right, ways[0].commas);
  if (ways.length > 1 && rand() < 0.4) {
    const twice = flip(commas, ways[1].commas);
    if (twice.size > 0 && mistakeOf(list, twice, rule)) commas = twice;
  }
  return [...commas].sort((a, b) => a - b);
}

/** The names the sentences use, which keep their capital in a list that starts one ("Mom, Dad, and I"). */
export const NAMES = new Set(['I', 'Mom', 'Dad', 'Pip', 'Luna', 'Sam', 'Mia', 'Grandpa', 'Grandma']);

/**
 * A thing in the list, as its car carries it: "a ham sandwich". A list that
 * starts the sentence loses the sentence's capital ("Bees, birds, and
 * butterflies" carries "bees"), unless it's a name.
 */
export const itemText = (list: ListSentence, k: number): string => {
  const words = list.words.slice(list.items[k].first, list.items[k].last + 1);
  if (list.items[k].first === 0 && !NAMES.has(words[0])) words[0] = words[0].charAt(0).toLowerCase() + words[0].slice(1);
  return words.join(' ').replace(/[.?!]$/, '');
};

const COUNT = ['', '', 'two', 'three', 'four', 'five'];

/**
 * Why its commas go where they do, said after every answer (hers): "This
 * list has three things: apples, bread, and milk. Each one gets a comma
 * after it, except the last one." Two things: "This sentence joins only two
 * things, tag and soccer, so it doesn't need a comma."
 */
export function whyOf(list: ListSentence): string {
  const things = list.items.map((_, k) => itemText(list, k));
  const n = things.length;
  if (n === 2) return `This sentence joins only two things, ${things[0]} ${list.joiner} ${things[1]}, so it doesn't need a comma.`;
  const named = `${things.slice(0, -1).join(', ')}, ${list.joiner} ${things[n - 1]}`;
  return `This list has ${COUNT[n]} things: ${named}. Each one gets a comma after it, except the last one.`;
}
