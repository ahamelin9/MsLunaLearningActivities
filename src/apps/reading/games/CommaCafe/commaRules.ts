// Comma Café's rule for commas in a list (GAME-13a), in one place: the game
// and commas-check.mjs (know-how) both read it, so the check holds the
// content to exactly what the game accepts.
//
// A list's commas go after every item but the last. The one before "and"
// (or "or") is right either way, until the teacher says which she teaches,
// so it's never what's tested. A list of two takes none (GAME-13b).

/** One gap is the space after a word: gap 2 is between words 2 and 3. */
export type Gap = number;

export interface ListSentence {
  /** the sentence with its commas, as level 1 shows it right and Luna says it */
  said: string;
  /** its words with no commas, as level 2 shows them; the last keeps its end mark */
  words: string[];
  /** each item's first and last word */
  items: { first: number; last: number }[];
  /** the gaps that need a comma */
  must: Gap[];
  /** the gap before "and" in a list of three or more: right either way */
  either: Gap | null;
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
  if (n >= 2) {
    const joiner = items[n - 2].last + 1;
    if (!JOINERS.has(words[joiner]?.toLowerCase()) || items[n - 1].first !== joiner + 1) {
      problems.push('the last item needs "and" or "or" just before it');
    }
  }

  const ends = items.map(item => item.last);
  const must = n >= 3 ? ends.slice(0, n - 2) : [];
  const either = n >= 3 ? ends[n - 2] : null;
  const list = { said, words, items, must, either, written, problems };
  if (!isRight(list, written)) problems.push('its commas as written are not right');
  return list;
}

/**
 * Whether a set of commas is right for the list: every gap that needs one
 * has one, and the only other comma allowed is the one before "and".
 */
export function isRight(list: Pick<ListSentence, 'must' | 'either'>, commas: Iterable<Gap>): boolean {
  const placed = new Set(commas);
  return list.must.every(gap => placed.has(gap)) && [...placed].every(gap => list.must.includes(gap) || gap === list.either);
}
