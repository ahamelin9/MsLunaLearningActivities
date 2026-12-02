// Which of Word Trail's worlds are open on this device (GAME-12a): world 1
// always, and finishing a play of a world opens the next. They are the game's
// own choice on its start screen (GAME-13a), kept in the device's save
// (`gameLevels`, utils/storage.ts). Worlds count from 1 here, as on their
// buttons; WORLDS is indexed from 0.

import { WORLDS } from '@/data/grade34/kindsOfWords';
import { storageService } from '@/utils/storage';

export const WORD_TRAIL_ID = 'word-trail';

/** The highest world open, from 1. */
export const worldsOpen = (): number => Math.min(storageService.levelsOpen(WORD_TRAIL_ID), WORLDS.length);

/** A play of `world` (from 1) is finished: the next opens. True when that opened it. */
export function finishWorld(world: number): boolean {
  if (world >= WORLDS.length) return false;
  return storageService.openLevel(WORD_TRAIL_ID, world + 1);
}
