import type { GameDef } from '../../engine/types';
import { BakeryStart } from './BakeryStart';
import { BakeReview, BakeSummary } from './BakeryEnd';
import { BAKERY_HOW_TO } from './BakeryHowTo';
import { BuildIt } from './BuildIt';
import { MISSION } from './lines';
import { BAKERY_ID, USUAL_SIZE, dealBake, type Round } from './rounds';
import { setupOf } from './save';
import { WhichIsRight } from './WhichIsRight';

/**
 * Sentence Bakery (GAME-23): sentences are baked, five to a batch, and every
 * batch bakes a treat for the bakery case. Three ways to play: Build it puts
 * the word cookies on the belt in order, Build & fix then puts back the capital
 * and the end mark, and Which is right? finds the sentence that's written the
 * right way. The teacher's pick for Kindergarten to 2nd, built from Alex's
 * answers.
 */
export const sentenceBakery: GameDef<Round> = {
  id: BAKERY_ID,
  title: 'Sentence Bakery',
  emoji: '🍪',
  tagline: 'Bake sentences from word cookies, and fill your bakery case.',
  objective:
    'Puts the words of a spoken sentence in order and hears whether it sounds right (L.K.1.F, L.1.1.J, L.2.1.F), and writes it with a capital letter, spaces and an end mark (L.K.2.A, L.K.2.B, L.1.2.B, RF.1.1.A).',
  tag: 'Sentences',
  area: 'Grammar',
  description: {
    kindergarten: 'Students put the words of a short sentence in order, and find its capital letter and end mark.',
    grade1: 'Students build a sentence from its words, then give it a capital letter and an end mark.',
    grade2: 'Students build telling and asking sentences, and find the one that is written the right way.'
  },
  grades: ['kindergarten', 'grade1', 'grade2'],
  skill: 'reading',
  mission: MISSION,
  roundsPerPlay: USUAL_SIZE,
  playSize: setup => setupOf(setup).size,
  roundSeconds: 25,
  shape: 'bakery',
  sticker: 'cookie',
  timer: () => 'read',
  // Build & fix's steps each get a fresh countdown (GAME-23d); the others have one step
  timerPerStep: true,
  howTo: setup => BAKERY_HOW_TO[setupOf(setup).way],
  Start: BakeryStart,
  Summary: BakeSummary,
  Review: BakeReview,
  again: { same: 'Bake again', change: 'Change the bake' },
  makeRounds: ({ grade, setup }) => dealBake(grade, setupOf(setup)),
  Play: ({ round, api }) => (round.way === 'which' ? <WhichIsRight round={round} api={api} /> : <BuildIt round={round} api={api} />)
};
