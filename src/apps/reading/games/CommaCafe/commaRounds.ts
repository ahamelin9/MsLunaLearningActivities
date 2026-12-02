// Comma Café's rounds (GAME-13a), built from the levels in
// src/data/grade34/commas.ts. No React here: commas-check.mjs (know-how)
// deals plays in Node and holds every round to the rule.

import { COMMA_LEVELS, type CommaLevel, type CommaSentence, type PickSentence } from '@/data/grade34/commas';
import type { SpeechPart } from '@/utils/pronunciation';
import { shuffle } from '../../engine/content';
import { deal } from '../../engine/deck';
import { parseList, type ListSentence } from './commaRules';

interface RoundBase {
  level: number;
  list: ListSentence;
  /** "Read it to me": the sentence whole, with its commas, so Luna pauses at them */
  readAloud: SpeechPart[];
}

/** Level 1: three ways to write it, one right. */
export interface PickRound extends RoundBase {
  kind: 'pick';
  sentence: PickSentence;
  options: string[];
}

/** Level 2: the words with no commas, and the gaps between them to tap. */
export interface TapRound extends RoundBase {
  kind: 'tap';
  sentence: CommaSentence;
}

export type CommaRound = PickRound | TapRound;

export const levelOf = (level: number): CommaLevel => COMMA_LEVELS.find(l => l.level === level) ?? COMMA_LEVELS[0];

function roundOf(level: CommaLevel, sentence: CommaSentence | PickSentence): CommaRound {
  const list = parseList(sentence.marked);
  const base = { level: level.level, list, readAloud: [{ text: list.said }] };
  return level.kind === 'pick'
    ? { ...base, kind: 'pick', sentence: sentence as PickSentence, options: shuffle([list.said, ...(sentence as PickSentence).wrong]) }
    : { ...base, kind: 'tap', sentence };
}

/** A play's rounds at one level: the deck deals what hasn't been seen yet first. */
export function roundsFor(level: number, count: number): CommaRound[] {
  const at = levelOf(level);
  const sentences: (CommaSentence | PickSentence)[] = at.sentences;
  return deal(`comma-cafe-${at.level}`, sentences, count, s => s.id).map(s => roundOf(at, s));
}
