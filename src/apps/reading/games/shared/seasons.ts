// The seasons, for prizes that come only in theirs: Comma Train's cars
// (GAME-13c) and Sentence Bakery's treats (GAME-23f).

export type Season = 'fall' | 'winter' | 'spring' | 'summer';

/** The season of a date: fall September to November, winter December to February, and so on. */
export function seasonOf(date: Date): Season {
  const m = date.getMonth();
  return m >= 8 && m <= 10 ? 'fall' : m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : 'summer';
}
