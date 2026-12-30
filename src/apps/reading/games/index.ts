import type { GradeLevel } from '../../../types/reading';
import type { AnyGameDef } from '../engine/types';
import { letterHunt } from './LetterHunt/LetterHunt';
import { bubbleSounds } from './BubbleSounds/BubbleSounds';
import { feedLuna } from './FeedLuna/FeedLuna';
import { memoryMatch } from './MemoryMatch/MemoryMatch';
import { sentenceBakery } from './SentenceBakery/SentenceBakery';
import { whatsMissing } from './WhatsMissing/WhatsMissing';
import { treasureRead } from './TreasureRead/TreasureRead';
import { storyTime } from './StoryTime/StoryTime';
import { wordQuest } from './WordQuest/WordQuest';
import { commaTrain } from './CommaTrain/CommaTrain';
import { boatRace } from './BoatRace/BoatRace';
import { hideAndSeek } from './HideAndSeek/HideAndSeek';

/**
 * Every mini-game in Luna's library. Adding a game is one import plus one
 * entry here — the hub, the shell and Surprise Me all read from this list.
 */
export const GAMES: AnyGameDef[] = [
  letterHunt,
  bubbleSounds,
  feedLuna,
  memoryMatch,
  sentenceBakery,
  whatsMissing,
  treasureRead,
  storyTime,
  wordQuest,
  commaTrain,
  boatRace,
  hideAndSeek
];

export function getGame(id: string): AnyGameDef | undefined {
  return GAMES.find(g => g.id === id);
}

/**
 * A grade's own games, in shelf order (GAME-11): each game's `grades` says
 * which. The K–2 games never show at 3rd & 4th, nor its games at K–2.
 */
export function gamesFor(grade: GradeLevel): AnyGameDef[] {
  return GAMES.filter(g => g.grades.includes(grade));
}

/**
 * Luna's pick for "Another game", from the grade's games: never the game you just played,
 * and she leans towards games you have played least. None when the grade has
 * no other game to pick (GAME-11: 3rd & 4th's shelf can be short).
 */
export function surprisePick(gamePlays: Record<string, number>, grade: GradeLevel, excludeId?: string): AnyGameDef | undefined {
  const candidates = gamesFor(grade).filter(g => g.id !== excludeId);
  if (candidates.length === 0) return undefined;
  const fewest = Math.min(...candidates.map(g => gamePlays[g.id] ?? 0));
  const freshest = candidates.filter(g => (gamePlays[g.id] ?? 0) === fewest);
  const pool = freshest.length > 0 ? freshest : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}
