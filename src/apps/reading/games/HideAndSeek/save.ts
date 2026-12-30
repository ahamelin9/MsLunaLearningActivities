// What Mochi's Hide & Seek keeps on the device (GAME-22c), in
// `gameSetups['hide-and-seek']` (utils/storage.ts): each grade's picks on the
// start page, and the friends met (GAME-22g). One save per device, as every
// save here; the progress reset clears it.

import type { GradeLevel } from '@/types/reading';
import { storageService } from '@/utils/storage';
import { FRIENDS, friendOf, nextFriend, withFriend, type Club, type FriendInfo } from './friends';
import { HIDE_ID, LEVELS, SIZES, USUAL_SIZE, levelsFor, type Setup } from './rounds';

interface HideSave {
  picks: Partial<Record<GradeLevel, Setup>>;
  club: Club;
}

/** The grade that's playing: the start page isn't told. */
export const gradeNow = (): GradeLevel => storageService.getProgress().selectedGrade ?? 'grade1';

/** A play's setup as it can be: the levels there are, the grade's own first one when none is picked. */
export function setupOf(raw: unknown, grade: GradeLevel): Setup {
  const r = (raw ?? {}) as { levels?: unknown; size?: unknown };
  const picked = LEVELS.filter(l => Array.isArray(r.levels) && r.levels.includes(l));
  return { levels: picked.length ? picked : [levelsFor(grade)[0]], size: SIZES.find(n => n === r.size) ?? USUAL_SIZE };
}

function clubOf(raw: unknown): Club {
  return Object.fromEntries(
    Object.entries((raw ?? {}) as Record<string, unknown>).filter((e): e is [string, number] => friendOf(e[0]) !== undefined && Number.isInteger(e[1]) && (e[1] as number) > 0)
  );
}

function hideSave(): HideSave {
  const raw = (storageService.gameSetup(HIDE_ID) ?? {}) as { picks?: HideSave['picks']; club?: unknown };
  return { picks: raw.picks ?? {}, club: clubOf(raw.club) };
}
const keep = (change: Partial<HideSave>) => storageService.setGameSetup(HIDE_ID, { ...hideSave(), ...change });

/** A grade's picks, as last time. */
export const picksFor = (grade: GradeLevel): Setup => setupOf(hideSave().picks[grade], grade);
export const keepPicks = (grade: GradeLevel, setup: Setup) => keep({ picks: { ...hideSave().picks, [grade]: setup } });

/** The club as it shows: everyone is in it while "Unlock all" is on (OPS-17). */
export function clubShown(): Club {
  const { club } = hideSave();
  if (!storageService.getProgress().settings.unlockAll) return club;
  return { ...Object.fromEntries(FRIENDS.map(f => [f.id, 1])), ...club };
}

/** Ten paw prints: someone comes out, and is in the club at once, so leaving the play keeps them. */
export function meetFriend(date?: Date, rand?: () => number): FriendInfo {
  const { club } = hideSave();
  const friend = nextFriend(club, date, rand);
  keep({ club: withFriend(club, friend.id) });
  return friend;
}
/** Met before this visit? */
export const metBefore = (id: string) => (hideSave().club[id] ?? 0) > 1;
