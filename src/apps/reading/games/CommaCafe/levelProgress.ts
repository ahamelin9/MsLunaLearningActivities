// Which of Comma Café's levels are open on this device (GAME-13a): level 1
// always, and finishing a play of a level opens the next. Kept in the
// device's save (`gameLevels`), which the start screen's level choice reads.

import { COMMA_LEVELS } from '@/data/grade34/commas';
import { storageService } from '@/utils/storage';

export const COMMA_CAFE_ID = 'comma-cafe';

/** The highest level open: every one while "Unlock all" is on (OPS-17). */
export const levelsOpen = (): number => Math.min(storageService.levelsOpen(COMMA_CAFE_ID), COMMA_LEVELS.length);

/** The highest level its plays have opened: where the start screen opens, with "Unlock all" on or off. */
export const levelReached = (): number => Math.min(storageService.levelsReached(COMMA_CAFE_ID), COMMA_LEVELS.length);

/** A play of `level` is finished: the next opens. True when that opened it. */
export function finishLevel(level: number): boolean {
  if (level >= COMMA_LEVELS.length) return false;
  return storageService.openLevel(COMMA_CAFE_ID, level + 1);
}
