// The class train's cars (GAME-13c), as hers: 16 to win, 10 tickets a car,
// picked at random from those not on the train yet, a seasonal one only in
// its season; the first is on the train from the start. [ours: our own cars,
// each a drawn car in one of the train's colours carrying its emoji, as Boat
// Race's boats carry their animals.] No React and no save here (save.ts
// keeps the cars won), so the voice inventory can read the cars' names.

export type Season = 'fall' | 'winter' | 'spring' | 'summer';

export interface Car {
  id: string;
  name: string;
  /** what it carries */
  emoji: string;
  /** its colour, one of the train's (Train.module.scss) */
  tint: number;
  season?: Season;
}

export const CARS: Car[] = [
  { id: 'apple', name: 'Apple Car', emoji: '🍎', tint: 1 },
  { id: 'teddy', name: 'Teddy Bear Car', emoji: '🧸', tint: 2 },
  { id: 'books', name: 'Book Car', emoji: '📚', tint: 3 },
  { id: 'music', name: 'Music Car', emoji: '🎵', tint: 4 },
  { id: 'garden', name: 'Garden Car', emoji: '🪴', tint: 5 },
  { id: 'ice-cream', name: 'Ice Cream Car', emoji: '🍦', tint: 6 },
  { id: 'circus', name: 'Circus Car', emoji: '🎪', tint: 1 },
  { id: 'mail', name: 'Mail Car', emoji: '✉️', tint: 2 },
  { id: 'kite', name: 'Kite Car', emoji: '🪁', tint: 3 },
  { id: 'paint', name: 'Paint Car', emoji: '🎨', tint: 4 },
  { id: 'fish', name: 'Fish Tank Car', emoji: '🐠', tint: 5 },
  { id: 'star', name: 'Star Car', emoji: '⭐', tint: 6 },
  { id: 'pumpkin', name: 'Pumpkin Car', emoji: '🎃', tint: 3, season: 'fall' },
  { id: 'snowman', name: 'Snowman Car', emoji: '⛄', tint: 4, season: 'winter' },
  { id: 'tulip', name: 'Tulip Car', emoji: '🌷', tint: 1, season: 'spring' },
  { id: 'beach', name: 'Beach Car', emoji: '🏖️', tint: 6, season: 'summer' }
];

/** On the train from the start (hers) */
export const FIRST_CAR = 'apple';
/** Tickets for a new car */
export const TICKETS_PER_CAR = 10;

export const SEASON_NAME: Record<Season, string> = { fall: 'Fall only', winter: 'Winter only', spring: 'Spring only', summer: 'Summer only' };

/** The season of a date: fall September to November, winter December to February, and so on. */
export function seasonOf(date: Date): Season {
  const m = date.getMonth();
  return m >= 8 && m <= 10 ? 'fall' : m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : 'summer';
}

/** A car not on the train yet, at random, a seasonal one only in its season; none when all that can be are on. */
export function nextCar(on: string[], date: Date = new Date(), rand: () => number = Math.random): Car | null {
  const season = seasonOf(date);
  const can = CARS.filter(c => !on.includes(c.id) && (!c.season || c.season === season));
  return can.length ? can[Math.floor(rand() * can.length)] : null;
}

export const carOf = (id: string): Car | undefined => CARS.find(c => c.id === id);
