// What Sentence Bakery keeps on the device (GAME-23c), in
// `gameSetups['sentence-bakery']` (utils/storage.ts): the start page's picks,
// and the treats in the bakery case (GAME-23f). One save per device, as every
// save here; the progress reset clears it.

import { storageService } from '@/utils/storage';
import { BAKERY_ID, LENGTHS, SIZES, USUAL_SIZE, WAYS, type Length, type Setup, type Way } from './rounds';
import { FIRST_CASE, TREATS, nextTreat, treatOf, withTreat, type Case, type TreatInfo } from './treats';

export interface BakerySave extends Setup {
  /** how many of each treat were baked, by id, in the order they first were */
  inCase: Case;
}

export function setupOf(raw: unknown): Setup {
  const r = (raw ?? {}) as { way?: unknown; length?: unknown; size?: unknown };
  const way = WAYS.includes(r.way as Way) ? (r.way as Way) : 'build';
  const length = LENGTHS.includes(r.length as Length) ? (r.length as Length) : 'short';
  const size = SIZES.find(n => n === r.size) ?? USUAL_SIZE;
  return { way, length, size };
}

function caseOf(raw: unknown): Case {
  const baked = Object.entries((raw ?? {}) as Record<string, unknown>).filter(
    (e): e is [string, number] => treatOf(e[0]) !== undefined && Number.isInteger(e[1]) && (e[1] as number) > 0
  );
  return { ...FIRST_CASE, ...Object.fromEntries(baked) };
}

export function bakerySave(): BakerySave {
  const raw = storageService.gameSetup(BAKERY_ID);
  return { ...setupOf(raw), inCase: caseOf((raw as { inCase?: unknown } | undefined)?.inCase) };
}

/** Keeps part of the save, the rest as it was. */
export const keep = (change: Partial<BakerySave>) => storageService.setGameSetup(BAKERY_ID, { ...bakerySave(), ...change });

/** The case as it shows: every treat is in it while "Unlock all" is on (OPS-17). */
export function caseShown({ inCase }: BakerySave = bakerySave()): Case {
  if (!storageService.getProgress().settings.unlockAll) return inCase;
  return { ...Object.fromEntries(TREATS.map(t => [t.id, 1])), ...inCase };
}

/** A batch is done: its treat goes in the case at once, so leaving the play keeps it. */
export function bakeTreat(date?: Date, rand?: () => number): TreatInfo {
  const { inCase } = bakerySave();
  const treat = nextTreat(inCase, date, rand);
  keep({ inCase: withTreat(inCase, treat.id) });
  return treat;
}
