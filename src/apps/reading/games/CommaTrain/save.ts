// What Comma Train keeps on the device (GAME-13a, GAME-13c), in
// `gameSetups['comma-train']` (utils/storage.ts): the level picked, the
// comma-before-"and" switch, the tickets toward the class train's next car,
// and the cars won. One save per device, as every save here (hers: "Your
// train and tickets are saved on this device").

import { storageService } from '@/utils/storage';
import type { LastComma } from './commaRules';
import { CARS, FIRST_CAR, TICKETS_PER_CAR, nextCar } from './cars';
import { COMMA_TRAIN_ID, LEVELS } from './rounds';

export interface TrainSave {
  level: number;
  lastComma: LastComma;
  /** tickets toward the class train's next car, 0 to 10 */
  tickets: number;
  /** the class train's cars won, by id, in the order won (the first car is always on) */
  cars: string[];
}

export function saveOf(raw: unknown): TrainSave {
  const r = (raw ?? {}) as Partial<TrainSave>;
  const level = LEVELS.some(l => l.level === r.level) ? (r.level as number) : 1;
  const lastComma: LastComma = r.lastComma === 'either' ? 'either' : 'needed';
  const tickets = Number.isInteger(r.tickets) && (r.tickets as number) >= 0 ? Math.min(r.tickets as number, TICKETS_PER_CAR) : 0;
  const cars = Array.isArray(r.cars) ? r.cars.filter((c): c is string => typeof c === 'string' && c !== FIRST_CAR && CARS.some(car => car.id === c)) : [];
  return { level, lastComma, tickets, cars };
}

export const trainSave = (): TrainSave => saveOf(storageService.gameSetup(COMMA_TRAIN_ID));

/** Keeps part of the save, the rest as it was. */
export function keep(change: Partial<TrainSave>) {
  storageService.setGameSetup(COMMA_TRAIN_ID, { ...trainSave(), ...change });
}

/** The cars on the class train: the first, then those won in order; every car while "Unlock all" is on (OPS-17). */
export function carsOn(save: TrainSave = trainSave()): string[] {
  if (storageService.getProgress().settings.unlockAll) return CARS.map(c => c.id);
  return [FIRST_CAR, ...save.cars];
}

/**
 * A round's tickets go to the class train: every 10 add a car, picked at
 * random from those not on it, a seasonal one only in its season, and the
 * rest carry over (hers). Returns the cars won. With every car that can be
 * won on the train, the tickets wait, full, for the next season's car.
 */
export function addTickets(tickets: number, date: Date = new Date(), rand: () => number = Math.random): string[] {
  const after = withTickets(trainSave(), tickets, date, rand);
  keep({ tickets: after.tickets, cars: after.cars });
  return after.newCars;
}

/**
 * A save with tickets added, kept nowhere: what addTickets keeps, and what
 * the tickets bar shows during a round, from the save the round started
 * with plus its tickets so far (GAME-13f: hers fills as each is won).
 */
export function withTickets(save: TrainSave, tickets: number, date: Date = new Date(), rand: () => number = Math.random): TrainSave & { newCars: string[] } {
  let total = save.tickets + tickets;
  const won = [...save.cars];
  const newCars: string[] = [];
  while (total >= TICKETS_PER_CAR) {
    const car = nextCar([FIRST_CAR, ...won], date, rand);
    if (!car) break;
    won.push(car.id);
    newCars.push(car.id);
    total -= TICKETS_PER_CAR;
  }
  return { ...save, tickets: Math.min(total, TICKETS_PER_CAR), cars: won, newCars };
}

/** "Start a new train": only the engine and the first car, and no tickets (hers). */
export const newTrain = () => keep({ tickets: 0, cars: [] });
