import type { GameDef } from '../../engine/types';
import { FindIt } from './FindIt';
import { IsItHere } from './IsItHere';
import { MISSION } from './lines';
import { LittleStory } from './LittleStory';
import { MochiReview, MochiSummary } from './MochiEnd';
import { howToFor } from './MochiHowTo';
import { MochiStart } from './MochiStart';
import { HIDE_ID, USUAL_SIZE, dealHunt, type Round } from './rounds';
import { gradeNow, setupOf } from './save';
import { WhereIsMochi } from './WhereIsMochi';

/**
 * Mochi's Hide & Seek (GAME-22): prepositions, with a kitten who changes shape
 * to fit every hiding place. Six levels, a few for each grade, one or more of
 * them in a play; every ten questions a friend comes out. The teacher's pick,
 * built from Alex's pictures and answers.
 */
export const hideAndSeek: GameDef<Round> = {
  id: HIDE_ID,
  title: 'Mochi’s Hide & Seek',
  emoji: '🐱',
  tagline: 'Find where Mochi is hiding, and meet all of Mochi’s friends.',
  objective: 'Uses prepositions to say where something is (L.1.1.I), and finds prepositional phrases and their objects in a sentence (L.4.1.E).',
  tag: 'Prepositions',
  area: 'Grammar',
  description: {
    grade1: 'Students read short sentences with prepositions, like under and behind, and match them to pictures.',
    grade2: 'Students match sentences to pictures, and find the preposition in a sentence.',
    grade34: 'Students find the preposition in a sentence, then its object, tell when a word isn’t a preposition, and answer questions about a little story with many of them.'
  },
  grades: ['grade1', 'grade2', 'grade34'],
  skill: 'reading',
  mission: MISSION,
  roundsPerPlay: USUAL_SIZE,
  playSize: setup => setupOf(setup, gradeNow()).size,
  roundSeconds: 20,
  shape: 'mochi',
  sticker: 'magnifier',
  timer: round => (round.level === 6 ? 'passage' : 'read'),
  // level 4's two steps each get a fresh countdown
  timerPerStep: true,
  howTo: setup => howToFor(setupOf(setup, gradeNow())),
  Start: MochiStart,
  Summary: MochiSummary,
  Review: MochiReview,
  again: { same: 'Play again', change: 'Change levels' },
  makeRounds: ({ grade, setup }) => dealHunt(grade, setupOf(setup, grade)),
  Play: ({ round, api }) => {
    if (round.level <= 2) return <WhereIsMochi round={round as Extract<Round, { level: 1 | 2 }>} api={api} />;
    if (round.level === 5) return <IsItHere round={round as Extract<Round, { level: 5 }>} api={api} />;
    if (round.level === 6) return <LittleStory round={round as Extract<Round, { level: 6 }>} api={api} />;
    return <FindIt round={round as Extract<Round, { level: 3 | 4 }>} api={api} />;
  }
};
