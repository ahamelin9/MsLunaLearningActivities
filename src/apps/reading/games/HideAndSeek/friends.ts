// Mochi's friends (GAME-22g): the 20 from the look page, 12 for all year and 2
// for each season, our own names and drawings. One comes out after every ten
// questions and joins the club. No drawing (Mochi/) and no save (save.ts) in
// here, so the voice's inventory can read the names.

import { seasonOf, type Season } from '../shared/seasons';

export interface FriendInfo {
  id: string;
  name: string;
  kind: string;
  /** comes only in this season; the rest come all year */
  season?: Season;
  /** seen less often */
  rare?: 'rare' | 'super';
}

export const FRIENDS: readonly FriendInfo[] = [
  { id: 'waffles', name: 'Waffles', kind: 'puppy' },
  { id: 'clover', name: 'Clover', kind: 'bunny' },
  { id: 'button', name: 'Button', kind: 'mouse' },
  { id: 'truffle', name: 'Truffle', kind: 'bear' },
  { id: 'gumdrop', name: 'Gumdrop', kind: 'koala' },
  { id: 'dumpling', name: 'Dumpling', kind: 'piglet' },
  { id: 'cotton', name: 'Cotton', kind: 'lamb' },
  { id: 'sprout', name: 'Sprout', kind: 'frog' },
  { id: 'juniper', name: 'Juniper', kind: 'fox', rare: 'rare' },
  { id: 'domino', name: 'Domino', kind: 'panda', rare: 'rare' },
  { id: 'pocket', name: 'Pocket', kind: 'raccoon', rare: 'rare' },
  { id: 'marigold', name: 'Marigold', kind: 'lion', rare: 'super' },
  { id: 'tulip', name: 'Tulip', kind: 'duckling', season: 'spring' },
  { id: 'petal', name: 'Petal', kind: 'bunny', season: 'spring', rare: 'rare' },
  { id: 'coral', name: 'Coral', kind: 'kitten', season: 'summer' },
  { id: 'splash', name: 'Splash', kind: 'otter', season: 'summer', rare: 'rare' },
  { id: 'hazel', name: 'Hazel', kind: 'hedgehog', season: 'fall' },
  { id: 'maple', name: 'Maple', kind: 'red panda', season: 'fall', rare: 'rare' },
  { id: 'flurry', name: 'Flurry', kind: 'penguin', season: 'winter' },
  { id: 'marshmallow', name: 'Marshmallow', kind: 'polar bear', season: 'winter', rare: 'rare' }
];

export const friendOf = (id: string): FriendInfo | undefined => FRIENDS.find(f => f.id === id);

/** How many times each friend has come out, by id, in the order they first did. */
export type Club = Readonly<Record<string, number>>;

/** How likely each kind is to be the next new one. */
const LIKELY = { usual: 6, rare: 2, super: 1 } as const;

/**
 * Who comes out next: one not met yet, the usual ones likelier, a seasonal one
 * only in its season. With all of those met, one of those seen the fewest
 * times visits again.
 */
export function nextFriend(club: Club, date: Date = new Date(), rand: () => number = Math.random): FriendInfo {
  const season = seasonOf(date);
  const can = FRIENDS.filter(f => !f.season || f.season === season);
  const fewest = Math.min(...can.map(f => club[f.id] ?? 0));
  const from = can.filter(f => (club[f.id] ?? 0) === fewest);
  const weight = (f: FriendInfo) => LIKELY[f.rare ?? 'usual'];
  let at = rand() * from.reduce((n, f) => n + weight(f), 0);
  return from.find(f => (at -= weight(f)) < 0) ?? from[from.length - 1];
}

/** The club with a friend's visit counted. */
export const withFriend = (club: Club, id: string): Club => ({ ...club, [id]: (club[id] ?? 0) + 1 });
