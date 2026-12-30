// Which screen the address is showing, and which addresses may open (DES-45).

import { useRouterState } from '@tanstack/react-router';
import { gamesFor, getGame } from '@/apps/reading/games';
import { lessonsFor, lessonStates } from '@/apps/reading/engine/lessons';
import type { AnyGameDef } from '@/apps/reading/engine/types';
import { storageService } from '@/utils/storage';

export type Screen =
  | { at: 'home' | 'library' | 'shelf'; id?: undefined }
  | { at: 'game' | 'lesson'; id: string };

/** A game's or a lesson's address. */
export const addressOf = (game: AnyGameDef) => `/${game.lesson ? 'lesson' : 'play'}/${game.id}`;

/** Development only: games still being built, once `/?game=` has asked for one. */
let unfinished: AnyGameDef[] = [];
export async function loadUnfinished() {
  if (import.meta.env.DEV) unfinished = (await import('@/dev/unfinished')).UNFINISHED;
}
export const gameAt = (id: string) => getGame(id) ?? unfinished.find(g => g.id === id);

export const hasGrade = () => storageService.getProgress().selectedGrade !== null;

/**
 * Whether an address opens its screen, by the save as it is now: a game at the
 * grades whose shelf it's on, a lesson once it's unlocked, as on its card.
 * Settings and changing the grade have no address, so none gets past the
 * grown-up gate (SET-1).
 */
export function mayOpen(path: string): boolean {
  const { selectedGrade: grade, completedLessons, settings } = storageService.getProgress();
  const [kind, id, ...more] = path.split('/').filter(Boolean);
  if (more.length) return false;
  if (kind === undefined) return true;
  if (kind === 'library') return id === undefined;
  if (!grade) return false;
  if (kind === 'shelf') return id === undefined;
  if (kind === 'play') return gamesFor(grade).some(g => g.id === id);
  if (kind !== 'lesson') return false;
  const lessons = lessonsFor(grade);
  const state = lessonStates(lessons, completedLessons, settings.unlockAll)[lessons.findIndex(l => l.id === id)];
  return state !== undefined && state !== 'locked';
}

export function useScreen(): Screen {
  return useRouterState({
    select: (state): Screen => {
      const match = state.matches.at(-1);
      const params = (match?.params ?? {}) as { gameId?: string; lessonId?: string };
      if (params.gameId) return { at: 'game', id: params.gameId };
      if (params.lessonId) return { at: 'lesson', id: params.lessonId };
      if (match?.routeId === '/library') return { at: 'library' };
      if (match?.routeId === '/shelf') return { at: 'shelf' };
      return { at: 'home' };
    },
    structuralSharing: true
  });
}
