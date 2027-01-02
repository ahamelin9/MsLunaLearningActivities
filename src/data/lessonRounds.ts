// Builders for a lesson's rounds (CUR-4): a round is one line of data, its word,
// spelling and picture from the bank, its clue from wordClues.ts, and its wrong
// choices picked by the rules in engine/distractors.ts. Everything is built as
// the app loads, so the voice inventory, the audit and the checks see each round
// whole. Lines are joined with +, not a template, and each ends up in the data
// the voice audit walks.

import type {
  BlendAndReadQuestion,
  FindLetterQuestion,
  ChangeSoundQuestion,
  HearSoundsQuestion,
  LessonQuestion,
  ReadAndMatchQuestion,
  RhymeMatchQuestion,
  SentenceComprehensionQuestion,
  SightWordReaderQuestion,
  SoundToLetterQuestion,
  StoryReadQuestion
} from '../types/reading';
import { WORDS, wordsUpTo, type Difficulty, type WordItem } from '../apps/reading/engine/content';
import { pickWrong, textChoice, wordChoice } from '../apps/reading/engine/distractors';
import { bankWord, phraseChoice, pictureChoice, rhymeChoice } from './lessonChoices';
import { WORD_CLUES } from './wordClues';

function clueFor(word: string): string {
  const clue = WORD_CLUES[word];
  if (!clue) throw new Error('Lesson word "' + word + '" has no clue (data/wordClues.ts)');
  return clue;
}

/** How a tile's letters are said: C says /k/, and a double letter says one sound. */
const SAID_AS: Record<string, string> = { c: 'k', ck: 'k', ll: 'l', ss: 's', ff: 'f', se: 'z' };
/** What each tile plays when it's tapped. */
const TILE_SOUND: Record<string, string> = { ll: 'l', ss: 's', ff: 'f', se: 'z' };

const slashed = (chunk: string) => '/' + (SAID_AS[chunk] ?? chunk) + '/';

/**
 * The picture choices for a word the child has read: one starts with the same
 * letter, so the first letter alone doesn't give it away, and the rest come
 * from the words the lesson is teaching, then from the bank.
 */
function wrongPictures(target: WordItem, mates: WordItem[], bank: WordItem[], count: number): WordItem[] {
  const options = { as: wordChoice, targetKnown: true };
  const others = [...mates, ...bank].filter(w => w.word !== target.word);
  const start = target.word[0];
  const alike = others.filter(w => w.word[0] === start);
  // a rare letter may have no word yet at this tier: a picture from a later one still does it
  const [sameStart] = pickWrong(target, alike.length ? alike : WORDS.filter(w => w.word !== target.word && w.word[0] === start), 1, options);
  const picked = sameStart ? [sameStart] : [];
  const from = (pool: WordItem[]) =>
    picked.push(...pickWrong(target, pool.filter(w => w.word !== target.word), count - picked.length, { ...options, onScreen: picked }));
  from(mates);
  if (picked.length < count) from(bank);
  return picked;
}

interface WordRoundsOpts {
  /** the lesson's id, in each round's own id */
  lesson: string;
  /** which of the bank's tiers wrong pictures come from */
  tier: Difficulty;
  /** how many wrong pictures: a later lesson asks more of the child */
  wrong?: number;
}

/**
 * "Sound it out, find the picture." Each word is spelled with - between its
 * tiles ("sh-i-p"), and `lead` says how: "Sound out" or "S and H team up to
 * make /sh/. Blend the sounds:".
 */
export function blendRounds(spellings: string[], lead: string, { lesson, tier, wrong = 2 }: WordRoundsOpts): BlendAndReadQuestion[] {
  const words = spellings.map(s => bankWord(s.replace(/-/g, '')));
  const bank = wordsUpTo(tier);
  return spellings.map((spelled, i) => {
    const target = words[i];
    const chunks = spelled.split('-');
    return {
      id: 'q-' + lesson + '-' + target.word,
      type: 'blend-and-read',
      prompt: 'Blend the sounds to read the word!',
      speechPrompt: lead + ' ' + chunks.map(slashed).join(' ') + '! Which picture matches?',
      word: target.word,
      phonemes: chunks.map(chunk => ({ text: chunk, spokenSound: TILE_SOUND[chunk] ?? chunk })),
      hint: clueFor(target.word),
      options: [
        pictureChoice(target.word, true),
        ...wrongPictures(target, words, bank, wrong).map(w => pictureChoice(w.word, false))
      ]
    };
  });
}

/** "Read the word, find its picture." `say` is Luna's opening line. */
export function readRounds(wordList: string[], prompt: string, say: string, { lesson, tier, wrong = 2 }: WordRoundsOpts): ReadAndMatchQuestion[] {
  const words = wordList.map(bankWord);
  const bank = wordsUpTo(tier);
  return words.map(target => ({
    id: 'q-' + lesson + '-' + target.word,
    type: 'read-and-match',
    prompt,
    speechPrompt: say,
    word: target.word,
    hint: clueFor(target.word),
    options: [
      pictureChoice(target.word, true),
      ...wrongPictures(target, words, bank, wrong).map(w => pictureChoice(w.word, false))
    ]
  }));
}

/**
 * "Which picture rhymes?" `families` are words that rhyme, as they're said. Each
 * word is asked in turn, the next in its family is the answer, and the wrong
 * pictures come from the other families, so none can rhyme by accident.
 */
export function rhymeRounds(families: string[][], lesson: string, wrong = 2): RhymeMatchQuestion[] {
  return families.flatMap((family, f) => {
    const others = families.filter((_, i) => i !== f).flat().map(bankWord);
    return family.map((word, i) => {
      const target = bankWord(word);
      const right = bankWord(family[(i + 1) % family.length]);
      const said = word[0].toUpperCase() + word.slice(1);
      return {
        id: 'q-' + lesson + '-' + word,
        type: 'rhyme-match' as const,
        prompt: 'Which word rhymes with ' + word.toUpperCase() + '?',
        speechPrompt: said + '! Which picture rhymes with ' + word + '?',
        targetWord: word,
        targetEmoji: target.emoji,
        hint: 'Say each picture out loud. Which one ends just like ' + word + '?',
        options: [
          rhymeChoice(right.word, true),
          ...pickWrong(right, others, wrong, { as: wordChoice, onScreen: [target] }).map(w => rhymeChoice(w.word, false))
        ]
      };
    });
  });
}

/** A spelled tile as Luna's sound for it: "b-o-x" ends with /ks/, "s-o-ck" with /k/. */
const HEARD_AS: Record<string, string> = { ...SAID_AS, x: 'ks' };
/** Sounds a young ear mixes up, never offered against each other. */
const SOUND_ALIKE = ['b p', 'd t', 'g k', 'f v', 'm n', 'e i', 's sh', 's ks', 'k ks', 'g ks', 'r w'].map(pair => pair.split(' '));
const tooAlike = (a: string, b: string) => a === b || SOUND_ALIKE.some(pair => pair.includes(a) && pair.includes(b));

const HEAR = {
  blend: { prompt: 'What word do these sounds make?', hint: '' },
  first: { prompt: 'Which one starts with this sound?', hint: 'Say each one slowly. What is the very first sound?' },
  last: { prompt: 'Which one ends with this sound?', hint: 'Say each one slowly. What is the very last sound?' },
  middle: { prompt: 'Which one has this sound in the middle?', hint: 'Say each one slowly. Listen to the sound in the middle.' }
} as const;

/**
 * A word's sounds, by ear (CUR-32). Words are spelled with - between their
 * sounds ("s-o-ck"); for a first sound the rest can stay whole ("m-onkey").
 * `blend` says them all, and the picture of the word is the answer; the others
 * say one, and a wrong picture never has it, or one like it, in that place.
 */
export function hearRounds(ask: HearSoundsQuestion['ask'], spellings: string[], lesson: string, wrong = 2): HearSoundsQuestion[] {
  const all = spellings.map(spelled => {
    const sounds = spelled.split('-').map(s => HEARD_AS[s] ?? s);
    return { item: bankWord(spelled.replace(/-/g, '')), sounds, asked: ask === 'first' ? sounds[0] : ask === 'last' ? sounds[sounds.length - 1] : sounds[1] };
  });
  return all.map(({ item, sounds, asked }) => {
    const others =
      ask === 'blend'
        ? wrongPictures(item, all.map(o => o.item), wordsUpTo(1), wrong)
        : pickWrong(item, all.filter(o => !tooAlike(o.asked, asked)).map(o => o.item), wrong, { as: wordChoice });
    const heard = ask === 'blend' ? sounds : [asked];
    return {
      id: 'q-' + lesson + '-' + item.word,
      type: 'hear-sounds' as const,
      ask,
      prompt: HEAR[ask].prompt,
      speechPrompt: HEAR[ask].prompt + ' ' + heard.map(s => '/' + s + '/').join(' '),
      sounds: heard,
      word: item.word,
      hint: HEAR[ask].hint || clueFor(item.word),
      options: [pictureChoice(item.word, true), ...others.map(w => pictureChoice(w.word, false))]
    };
  });
}

/** Which sound of the word changes: what the child is told, shown and hinted. */
const CHANGE = {
  first: { which: 'first letter', hint: 'Say the new word slowly. What sound does it start with?' },
  last: { which: 'last letter', hint: 'Say the new word slowly. What sound does it end with?' },
  middle: { which: 'middle letter', hint: 'Say the new word slowly. Listen to the sound in the middle.' }
} as const;
/** The wrong letters for each place: ones a short word can have there, with one clear sound. */
const CHANGE_TO = { first: 'bcdfghjlmnprstvwyz', last: 'bdgmnpstx', middle: 'aeiou' };
/** Letters that would spell a word we don't want, by the rest of the word. */
const NOT_WITH: Record<string, string> = { _ig: 'n', _ag: 'f', _ap: 'fj', _ock: 'c', _am: 'd', _ad: 'c', _ick: 'dp', pi_: 's', bu_: 'mt', ca_: 'd', ra_: 'p', s_ck: 'u', c_p: 'o', h_t: 'i' };

/**
 * "This says cat. Change the first letter to make hat!" (CUR-33). Each row is
 * the word it starts from, spelled with - between its sounds, and the letter
 * that goes in: "c-a-t h". Both words are in the bank, so both have a picture.
 */
export function changeRounds(ask: keyof typeof CHANGE, rows: string[], lesson: string): ChangeSoundQuestion[] {
  return rows.map(row => {
    const [spelled, letter] = row.split(' ');
    const chunks = spelled.split('-');
    const at = ask === 'first' ? 0 : ask === 'last' ? chunks.length - 1 : 1;
    const withAt = (chunk: string) => chunks.map((c, i) => (i === at ? chunk : c)).join('');
    const from = bankWord(chunks.join('')).word;
    const word = bankWord(withAt(letter)).word;
    const sound = (l: string) => HEARD_AS[l] ?? l;
    const pool = [...CHANGE_TO[ask]].filter(
      l => l !== chunks[at] && sound(l) !== sound(chunks[at]) && !tooAlike(sound(l), sound(letter)) && !NOT_WITH[withAt('_')]?.includes(l)
    );
    return {
      id: 'q-' + lesson + '-' + from + '-' + word,
      type: 'change-sound' as const,
      prompt: `Change the ${CHANGE[ask].which} to make a new word!`,
      speechPrompt: `This says ${from}. Change the ${CHANGE[ask].which} to make ${word}!`,
      from,
      word,
      tiles: chunks.map(chunk => ({ text: chunk, spokenSound: TILE_SOUND[chunk] ?? chunk })),
      at,
      hint: CHANGE[ask].hint,
      options: [
        { id: 'opt-' + letter, letter, isCorrect: true },
        ...pickWrong(letter, pool, 2, { as: textChoice, letterBy: 'sound' }).map(l => ({ id: 'opt-' + l, letter: l, isCorrect: false }))
      ]
    };
  });
}

/** The letters a sound lesson can offer as wrong; the audit keeps C and K apart, and W from WH. */
const ALL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * "What letter makes this sound?" One round per word that shows the sound, each
 * with its own wrong letters. The first sound in the word is the letter's own.
 */
export function soundRounds(letter: string, examples: string[], lesson: string, sound = letter.toLowerCase()): SoundToLetterQuestion[] {
  const said = '/' + sound + '/';
  return examples.map((example, i) => {
    const other = examples[(i + 1) % examples.length];
    return {
      id: 'q-' + lesson + '-' + letter.toLowerCase() + '-' + example,
      type: 'sound-to-letter',
      prompt: 'What letter makes this sound?',
      speechPrompt: 'What letter makes the ' + said + ' sound, like ' + example + '?',
      targetLetter: letter,
      targetSoundSpoken: letter.toLowerCase(),
      targetSoundName: said,
      hint: 'Listen: ' + said + ', like ' + example + ' and ' + other + '!',
      options: [
        { id: 'opt-' + letter.toLowerCase(), letter, isCorrect: true },
        ...pickWrong(letter, ALL_LETTERS, 3, { as: textChoice, letterBy: 'sound' }).map(l => ({
          id: 'opt-' + l.toLowerCase(),
          letter: l,
          isCorrect: false
        }))
      ]
    };
  });
}

/** "Which letter did Ms. Luna say?" Each round: the letter, how it looks, and look-alikes to tell it from. */
export function huntRounds(lesson: string, rows: [letter: string, looks: string, ...lookAlikes: string[]][]): FindLetterQuestion[] {
  return rows.map(([letter, looks, ...lookAlikes]) => {
    const little = letter === letter.toLowerCase();
    return {
      id: 'q-' + lesson + '-' + letter,
      type: 'find-letter',
      prompt: 'Which letter did Ms. Luna say?',
      speechPrompt: little
        ? 'Can you find the little letter ' + letter.toUpperCase() + '?'
        : 'Can you find the letter ' + letter + '?',
      targetLetter: letter,
      caseType: little ? 'lowercase' : 'uppercase',
      hint: looks,
      options: [letter, ...lookAlikes].map(l => ({ id: 'opt-' + l, letter: l, isCorrect: l === letter }))
    };
  });
}

/**
 * "Which word does Ms. Luna say?" A word, two look-alikes that never sound the
 * same, and sentences to hear it in: one round each, the picture at their end.
 * It isn't shown until it's found, and the sentence then marks it.
 */
export function sightRounds(lesson: string, word: string, lookAlikes: string[], sentences: [line: string, picture: string][]): SightWordReaderQuestion[] {
  return sentences.map(([line, picture], i) => {
    const inLine = line.split(/\s+/).some(token => token.replace(/[^a-zA-Z'\u2019]/g, '').toLowerCase() === word.toLowerCase());
    if (!inLine) throw new Error('Sight word "' + word + '" is not in "' + line + '"');
    return {
      id: 'q-' + lesson + '-' + word.toLowerCase() + '-' + (i + 1),
      type: 'sight-word-reader',
      prompt: 'Which word does Ms. Luna say?',
      speechPrompt: 'Find the sight word ' + word.toUpperCase() + ': "' + line + '"',
      word,
      exampleSentence: line + ' ' + picture,
      hint: 'Listen closely: ' + word + '. ' + line,
      options: [word, ...lookAlikes].map(w => ({ id: 'opt-' + w.toLowerCase(), word: w, isCorrect: w === word }))
    };
  });
}

type Answer = [word: string, phrase: string];

/** "Read the sentence, find the picture." Each answer is a phrase in its own words, with a bank picture. */
export function sentenceRounds(lesson: string, rows: [sentence: string, hint: string, right: Answer, ...wrong: Answer[]][]): SentenceComprehensionQuestion[] {
  return rows.map(([sentence, hint, right, ...wrong], i) => ({
    id: 'q-' + lesson + '-' + (i + 1),
    type: 'sentence-comprehension',
    prompt: 'Read the sentence and find the matching picture!',
    speechPrompt: 'Read the sentence. Which picture shows it?',
    sentence,
    hint,
    options: [phraseChoice(right[0], right[1], true), ...wrong.map(([w, phrase]) => phraseChoice(w, phrase, false))]
  }));
}

export interface StoryRow {
  title: string;
  picture: string;
  lines: string[];
  /** asked in this order once the story is read: 4 a story, so 5 stories are 20 (CUR-22a) */
  questions: StoryRowQuestion[];
}

export interface StoryRowQuestion {
  question: string;
  /** the right answer first; the screen shuffles them */
  answers: [string, string, string];
  /** what Luna says when it's found */
  because: string;
}

/** "Read the story, then answer." */
export function storyRounds(lesson: string, stories: StoryRow[]): StoryReadQuestion[] {
  return stories.map((story, i) => ({
    id: 'q-' + lesson + '-' + (i + 1),
    type: 'story-read',
    prompt: 'Read the story, then answer the questions!',
    speechPrompt: 'Read the story yourself first, then answer my questions. If you get stuck, I can help!',
    title: story.title,
    imageEmoji: story.picture,
    sentences: story.lines.map((text, n) => ({ id: 's' + (n + 1), text })),
    questions: story.questions.map(q => ({ question: q.question, options: [...q.answers], correctIndex: 0, explanation: q.because }))
  }));
}

/** What a round is about: a play doesn't ask the same thing twice while it can help it (CUR-6). */
export function aboutOf(q: LessonQuestion): string {
  switch (q.type) {
    case 'sound-to-letter':
    case 'find-letter':
      return q.targetLetter;
    case 'blend-and-read':
    case 'read-and-match':
    case 'sight-word-reader':
    case 'hear-sounds':
    case 'change-sound':
      return q.word;
    case 'rhyme-match':
      return q.targetWord;
    default:
      return q.id;
  }
}

/** Words from the bank at a tier, for a check or a sheet. */
export const bankWords = (tier: Difficulty) => WORDS.filter(w => w.tier === tier);
