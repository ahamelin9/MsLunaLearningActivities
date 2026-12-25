// Sentence Bakery's treats (GAME-23f): the 36 cookies Alex picked on the look
// page (2026-12-24), 24 for all year and 3 for each season, our own names and
// drawings. One bakes after every five sentences and goes in the bakery case.
// No drawing (Treat/) and no save (save.ts) in here, so the voice's inventory
// can read the names.

import { seasonOf, type Season } from '../shared/seasons';

export interface TreatInfo {
  id: string;
  name: string;
  /** bakes only in this season; the rest bake all year */
  season?: Season;
}

const allYear = (id: string, name: string): TreatInfo => ({ id, name });
const only = (season: Season) => (id: string, name: string): TreatInfo => ({ id, name, season });
const spring = only('spring');
const summer = only('summer');
const fall = only('fall');
const winter = only('winter');

export const TREATS: readonly TreatInfo[] = [
  allYear('chocolate-chip', 'Chocolate Chip'),
  allYear('pink-sugar-swirl', 'Pink Sugar Swirl'),
  allYear('double-chocolate', 'Double Chocolate'),
  allYear('cinnamon-roll', 'Cinnamon Roll'),
  allYear('birthday-cake', 'Birthday Cake'),
  allYear('cookies-and-cream', 'Cookies and Cream'),
  allYear('strawberry-jam', 'Strawberry Jam'),
  allYear('blueberry-crumb', 'Blueberry Crumb'),
  allYear('lemon-cloud', 'Lemon Cloud'),
  allYear('caramel-drizzle', 'Caramel Drizzle'),
  allYear('marshmallow-campfire', 'Marshmallow Campfire'),
  allYear('apple-pie', 'Apple Pie'),
  allYear('mint-chip', 'Mint Chip'),
  allYear('banana-cream', 'Banana Cream'),
  allYear('oatmeal-raisin', 'Oatmeal Raisin'),
  allYear('orange-dream', 'Orange Dream'),
  allYear('red-velvet', 'Red Velvet'),
  allYear('coconut-snow', 'Coconut Snow'),
  allYear('raspberry-ripple', 'Raspberry Ripple'),
  allYear('honey-bee', 'Honey Bee'),
  allYear('waffle-and-butter', 'Waffle and Butter'),
  allYear('pretzel-crunch', 'Pretzel Crunch'),
  allYear('lime-pie', 'Lime Pie'),
  allYear('night-sky', 'Night Sky'),
  spring('spring-daisy', 'Spring Daisy'),
  spring('butterfly', 'Butterfly'),
  spring('rain-cloud', 'Rain Cloud'),
  summer('sunshine', 'Sunshine'),
  summer('watermelon', 'Watermelon'),
  summer('ice-pop', 'Ice Pop'),
  fall('maple-leaf', 'Maple Leaf'),
  fall('pumpkin', 'Pumpkin'),
  fall('acorn', 'Acorn'),
  winter('snowflake', 'Snowflake'),
  winter('warm-mitten', 'Warm Mitten'),
  winter('hot-cocoa', 'Hot Cocoa')
];

/** In the case from the start, as in hers. */
export const FIRST_TREATS: readonly string[] = ['chocolate-chip', 'pink-sugar-swirl', 'birthday-cake'];

export const treatOf = (id: string): TreatInfo | undefined => TREATS.find(t => t.id === id);

/** How many of each treat are in the case, by id. */
export type Case = Readonly<Record<string, number>>;

/** The case as it opens the first time: one of each of the first three. */
export const FIRST_CASE: Case = Object.fromEntries(FIRST_TREATS.map(id => [id, 1]));

/**
 * What a finished batch bakes: one that isn't in the case yet, at random, a
 * seasonal one only in its season. With all of those in, one of the fewest
 * there bakes again, so the small counts climb together.
 */
export function nextTreat(inCase: Case, date: Date = new Date(), rand: () => number = Math.random): TreatInfo {
  const season = seasonOf(date);
  const can = TREATS.filter(t => !t.season || t.season === season);
  const fewest = Math.min(...can.map(t => inCase[t.id] ?? 0));
  const from = can.filter(t => (inCase[t.id] ?? 0) === fewest);
  return from[Math.floor(rand() * from.length)];
}

/** The case with one more of a treat in it. */
export const withTreat = (inCase: Case, id: string): Case => ({ ...inCase, [id]: (inCase[id] ?? 0) + 1 });
