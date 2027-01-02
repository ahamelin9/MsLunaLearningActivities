// The curriculum's guided lessons, run as games.
//
// A lesson used to have a player of its own beside the games: its own look,
// no Luna, no hints, no stickers. Each lesson is now handed to the same
// GameShell as a GameDef whose rounds are dealt from its questions, so it gets
// all of that, while practicing it until it's learned marks the lesson done
// (GameDef.lesson; CUR-6).

import type { GradeLevel, Lesson, LessonQuestion, QuestionType, ReadingSkill } from '../../../types/reading';
import { READING_CURRICULUM } from '../../../data/readingCurriculum';
import { aboutOf } from '../../../data/lessonRounds';
import { LessonRound } from '../lessons/shared/LessonRound';
import { dealMissedFirst, noteMissed } from './deck';
import { ROUNDS_PER_PLAY } from './practice';
import { ROUND_SECONDS } from './times';
import type { AnyGameDef, GameDef, SkillArea } from './types';
import type { SpeechPart } from '../../../utils/pronunciation';

/** Where a lesson sits among the library's skills, by what its questions ask. */
const SKILL_AREA: Record<QuestionType, SkillArea> = {
  'sound-to-letter': 'phonics',
  'find-letter': 'letters',
  'blend-and-read': 'phonics',
  'rhyme-match': 'phonics',
  'hear-sounds': 'phonics',
  'change-sound': 'phonics',
  'read-and-match': 'reading',
  'sight-word-reader': 'reading',
  'sentence-comprehension': 'reading',
  'story-read': 'reading'
};

/**
 * What Luna says on a lesson's start screen, to the child, the way each game
 * has a mission. The skill's own description is written for grown-ups, so it
 * is the lesson's "Learning:" line instead. None of these names an answer.
 */
const LUNA_LINES: Record<string, string> = {
  'k-match-sounds': 'Ears on! I make a sound, and you find the letter that makes it.',
  'k-letter-hunter': 'I say a letter, you spot it. Watch out for look-alikes!',
  'k-hear-sounds': 'This one is all ears! Listen closely, then find the picture.',
  'k-blend-words': 'Tap each sound, then smoosh them together into a word!',
  // no word of any sight-word list on her perch, as any can come first (CUR-3, BUG-38)
  'k-sight-words': 'Heart word time! Ears ready?',
  'k-rhyming': 'Rhyming words end with the same sound. Listen closely!',
  'g1-digraphs': 'Some letters team up to make one sound. Let’s sound them out!',
  'g1-magic-e': 'A silent E at the end makes the vowel say its name. Watch it work!',
  'g1-sentences': 'Read the sentence, then find the picture that shows it.',
  'g2-vowel-teams': 'When two vowels go walking, the first one does the talking!',
  'g2-compounds': 'Two little words can join up to make one big word!',
  'g2-storybooks': 'Story time! Read it yourself, then answer my questions.',
  'g1-rhymes': 'Rhyming words end with the same sound. Listen closely!',
  'g1-sight-words': 'Heart word time! Ears ready?',
  'g1-stories': 'Story time! Read it yourself, then answer my questions.',
  'g2-sight-words': 'Heart word time! Ears ready?',
  'g2-r-vowels': 'When R comes after a vowel, it changes the sound. Let’s read!'
};

/** Word play's lessons that change a letter; its rhymes keep the skill's line (CUR-33). */
const CHANGE_LINE = 'One letter changes, and it’s a whole new word! Ready to try?';

/** The reward a kind of lesson is known for: the squishy kind it brings first (SIGNATURE_KIND, PRG-5a). */
const SIGNATURE_STICKER: Record<string, string> = {
  'k-match-sounds': 'headphones',
  'k-hear-sounds': 'headphones',
  'k-rhyming': 'headphones',
  'g1-rhymes': 'headphones',
  'k-letter-hunter': 'magnifier'
};

export function lessonGame(lesson: Lesson, skill: ReadingSkill): GameDef<LessonQuestion> {
  return {
    id: lesson.id,
    title: lesson.title,
    emoji: lesson.icon,
    tagline: lesson.description,
    objective: skill.description,
    // its skill's name, the tag a game that practises it shares (DES-33);
    // a lesson shows none, as it sits under its skill's card
    tag: skill.name,
    // a lesson is for its own grade alone (GAME-11)
    grades: [lesson.grade],
    skill: SKILL_AREA[lesson.questions[0]?.type] ?? 'reading',
    mission: (lesson.questions[0]?.type === 'change-sound' ? CHANGE_LINE : LUNA_LINES[skill.id]) ?? lesson.description,
    // 20 a play (CUR-12), asking a lesson's questions again when it holds
    // fewer; a story lesson deals 5, each round a whole story
    roundsPerPlay: lesson.perPlay ?? ROUNDS_PER_PLAY,
    // the bar counts a story's questions, 4 each, so 5 stories are 20 (CUR-22a)
    steps: lesson.questions.some(q => q.type === 'story-read') ? q => (q.type === 'story-read' ? q.questions.length : 1) : undefined,
    roundSeconds: lesson.questions.every(q => q.type === 'story-read') ? ROUND_SECONDS.story : undefined,
    shape: 'lesson',
    // no countdown in a lesson, only in the games (the teacher, 2026-11-21; CUR-24)
    sticker: SIGNATURE_STICKER[skill.id] ?? 'book',
    // a replay asks new things, and what was missed comes back first (CUR-6)
    makeRounds: ({ count }) => dealMissedFirst(lesson.id, lesson.questions, count, q => q.id, aboutOf),
    Play: LessonRound,
    // a sight word is heard, never shown: Luna's lines keep off it (BUG-27)
    hiddenWord: q => (q.type === 'sight-word-reader' ? q.word : undefined),
    lesson: {
      id: lesson.id,
      skillId: lesson.skillId,
      missed: q => noteMissed(lesson.id, q.id)
    }
  };
}

/** A grade's lessons, in the order the curriculum teaches them. */
export function lessonsFor(grade: GradeLevel): AnyGameDef[] {
  return (READING_CURRICULUM[grade] ?? []).flatMap(skill => skill.lessons.map(lesson => lessonGame(lesson, skill)));
}

/**
 * Where a lesson stands in its skill: done, up next (open, not done yet) or
 * locked. With "Unlock all" on (OPS-17), a lesson that would be locked is
 * open: playable, and not marked up next.
 */
export type LessonState = 'done' | 'next' | 'open' | 'locked';

/** The skill a lesson belongs to (a game has none). */
const skillOf = (l: AnyGameDef) => l.lesson?.skillId;

/**
 * Each skill's lessons open in order, and every skill opens on its own
 * (CUR-11; the teacher, 2026-11-12: "per area it should go from 1, 2, 3").
 * Before, one path wove the skills together (PRG-7), so a skill's lessons
 * were Lesson 1, 4, 6… and Lesson 1 opened another skill's. Now, in each
 * skill, every done lesson stays open to play again, and so does the first
 * one not done; the rest wait for it. So each skill not finished has one
 * lesson up next. An old save with lessons done out of order keeps them done,
 * and only the first gap in each skill opens. Games are never locked.
 *
 * `unlockAll`: the Teacher's corner's "Unlock all" (OPS-17), for what a
 * screen shows and lets a child start. What really opened (the done screen's
 * "Lesson 3 is open", the library's pop) leaves it out.
 */
export function lessonStates(lessons: AnyGameDef[], completed: string[], unlockAll = false): LessonState[] {
  const nextFound = new Set<string | undefined>();
  return lessons.map(l => {
    if (l.lesson && completed.includes(l.lesson.id)) return 'done';
    if (nextFound.has(skillOf(l))) return unlockAll ? 'open' : 'locked';
    nextFound.add(skillOf(l));
    return 'next';
  });
}

/** Each lesson's number in its skill, from 1: what its card, start screen and done screen say. */
export function lessonNumbers(lessons: AnyGameDef[]): number[] {
  const seen = new Map<string | undefined, number>();
  return lessons.map(l => {
    const n = (seen.get(skillOf(l)) ?? 0) + 1;
    seen.set(skillOf(l), n);
    return n;
  });
}

/** Where the lessons of lesson `i`'s skill sit in `lessons`, in order. */
export function skillLessons(lessons: AnyGameDef[], i: number): number[] {
  const skill = skillOf(lessons[i]);
  return lessons.flatMap((l, at) => (skillOf(l) === skill ? [at] : []));
}

/** The lesson after lesson `i` in its skill, or -1 at the skill's end. */
export function nextInSkill(lessons: AnyGameDef[], i: number): number {
  const at = skillLessons(lessons, i);
  return at[at.indexOf(i) + 1] ?? -1;
}

/**
 * What Luna says when a locked lesson is tapped: N is the lesson up next in
 * its skill.
 * Written out whole so each is a rendered clip (speech is never built from a
 * template). A grade with more lessons than these needs its lines added here,
 * and lesson-order-check.mjs (know-how) fails until they are.
 */
export const FINISH_FIRST: Record<number, SpeechPart> = {
  1: { text: 'Let’s finish Lesson 1 first!' },
  2: { text: 'Let’s finish Lesson 2 first!' },
  3: { text: 'Let’s finish Lesson 3 first!' },
  4: { text: 'Let’s finish Lesson 4 first!' },
  5: { text: 'Let’s finish Lesson 5 first!' },
  6: { text: 'Let’s finish Lesson 6 first!' },
  7: { text: 'Let’s finish Lesson 7 first!' },
  8: { text: 'Let’s finish Lesson 8 first!' },
  9: { text: 'Let’s finish Lesson 9 first!' },
  10: { text: 'Let’s finish Lesson 10 first!' },
  11: { text: 'Let’s finish Lesson 11 first!' },
  12: { text: 'Let’s finish Lesson 12 first!' },
  13: { text: 'Let’s finish Lesson 13 first!' },
  14: { text: 'Let’s finish Lesson 14 first!' },
  15: { text: 'Let’s finish Lesson 15 first!' },
  16: { text: 'Let’s finish Lesson 16 first!' },
  17: { text: 'Let’s finish Lesson 17 first!' },
  18: { text: 'Let’s finish Lesson 18 first!' },
  19: { text: 'Let’s finish Lesson 19 first!' },
  20: { text: 'Let’s finish Lesson 20 first!' },
  21: { text: 'Let’s finish Lesson 21 first!' },
  22: { text: 'Let’s finish Lesson 22 first!' },
  23: { text: 'Let’s finish Lesson 23 first!' },
  24: { text: 'Let’s finish Lesson 24 first!' }
};
