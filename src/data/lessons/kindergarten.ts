// Kindergarten's lessons beyond the first six, and the rounds that grow those six
// (CUR-4a): every letter's sound and shape, short vowel words, sight words and
// rhymes. Written for Alex to review all at once.

import type { Lesson, LessonQuestion } from '../../types/reading';
import { blendRounds, hearRounds, huntRounds, rhymeRounds, soundRounds } from '../lessonRounds';
import { K_DOLCH, sightLesson } from './dolch';

const SOUND_OUT = 'Sound out';

/** The first six lessons' new rounds, by lesson id. */
export const K_MORE_ROUNDS: Record<string, LessonQuestion[]> = {
  'k-ms-m-s-b-t': [
    ...soundRounds('M', ['milk', 'monkey', 'moon'], 'k-ms'),
    ...soundRounds('S', ['sun', 'sock', 'soap'], 'k-ms'),
    ...soundRounds('B', ['ball', 'bug', 'bed'], 'k-ms'),
    ...soundRounds('T', ['tent', 'top', 'tiger'], 'k-ms'),
    ...soundRounds('A', ['apple', 'ant', 'ax', 'alligator'], 'k-ms')
  ],
  'k-lh-easy': huntRounds('k-lh', [
    ['B', 'Letter B has two bumps on its side!', 'D', 'P', 'R'],
    ['D', 'Letter D has one big round belly!', 'B', 'O', 'P'],
    ['N', 'Letter N has two posts and a slanted line!', 'M', 'H', 'Z'],
    ['W', 'Letter W looks like two valleys side by side!', 'M', 'V', 'N'],
    ['E', 'Letter E has three arms on one side!', 'F', 'B', 'L'],
    ['F', 'Letter F has two arms on top, and none at the bottom!', 'E', 'P', 'T'],
    ['O', 'Letter O is a big round circle!', 'Q', 'C', 'D'],
    ['C', 'Letter C is a circle with its mouth open!', 'O', 'D', 'S'],
    ['H', 'Letter H looks like two posts and a bridge!', 'A', 'N', 'W'],
    ['I', 'Letter I is one straight line, with a top and a bottom!', 'T', 'L', 'H'],
    ['K', 'Letter K has one post and two arms kicking out!', 'R', 'H', 'A'],
    ['L', 'Letter L is a tall line with a foot!', 'E', 'T', 'F'],
    ['P', 'Letter P is a post with one bump on top!', 'D', 'B', 'F'],
    ['T', 'Letter T is a tall post with a flat top!', 'I', 'F', 'L'],
    ['U', 'Letter U looks like a cup!', 'V', 'O', 'C'],
    ['X', 'Letter X is two lines that cross!', 'K', 'A', 'Z'],
    ['Z', 'Letter Z zigs and zags!', 'N', 'E', 'S']
  ]),
  'k-bw-animals': blendRounds(['b-a-t', 'r-a-t', 'h-e-n', 'f-o-x', 'p-u-p', 'b-u-g', 'd-u-ck', 'r-a-m', 'a-n-t', 'o-x', 'w-e-b', 'n-u-t', 't-a-g', 't-u-b', 'l-e-g', 'h-u-g', 'r-u-n'], SOUND_OUT, {
    lesson: 'k-bw',
    tier: 1
  }),
  // four pictures: a step up, as this lesson's first rounds are (CUR-5)
  'k-bw-everyday': blendRounds(
    ['b-o-x', 'p-e-n', 'j-a-m', 'c-a-p', 'm-a-p', 'n-e-t', 'f-a-n', 'v-a-n', 'b-u-s', 'p-o-t', 'p-a-n', 'c-a-n', 'b-a-g', 'l-o-g', 'm-u-g', 't-u-b', 'b-e-ll'],
    SOUND_OUT,
    { lesson: 'k-bw', tier: 1, wrong: 3 }
  ),
  'k-rh-pairs': rhymeRounds(
    [['bat', 'rat', 'hat'], ['bun', 'sun'], ['dog', 'log'], ['bug', 'mug'], ['hen', 'pen', 'ten'], ['map', 'cap'], ['pan', 'van', 'man'], ['jet', 'net']],
    'k-rh'
  )
};

/** The lessons a skill in `readingCurriculum.ts` gains: each in its place on the path. */
const lesson = (id: string, skillId: string, title: string, description: string, icon: string, questions: LessonQuestion[]): Lesson => ({
  id,
  skillId,
  grade: 'kindergarten',
  title,
  description,
  icon,
  difficulty: 1,
  starsToEarn: 3,
  questions
});

export const K_SOUNDS_2 = lesson('k-ms-p-n-c-d-i', 'k-match-sounds', 'Sounds: P, N, C, D & I', 'Listen to five new letter sounds and find each letter.', '🎶', [
  ...soundRounds('P', ['pig', 'pan', 'pen', 'pizza'], 'k-s2'),
  ...soundRounds('N', ['nut', 'net', 'nest', 'nose'], 'k-s2'),
  ...soundRounds('C', ['cat', 'cup', 'car', 'cake'], 'k-s2', 'k'),
  ...soundRounds('D', ['dog', 'duck', 'doll', 'door'], 'k-s2'),
  ...soundRounds('I', ['igloo', 'insect', 'ink', 'itch'], 'k-s2')
]);

export const K_SOUNDS_3 = lesson('k-ms-f-g-h-l-o', 'k-match-sounds', 'Sounds: F, G, H, L & O', 'Listen to five more letter sounds and find each letter.', '🎶', [
  ...soundRounds('F', ['fox', 'fan', 'fish', 'foot'], 'k-s3'),
  ...soundRounds('G', ['goat', 'gift', 'girl', 'game'], 'k-s3'),
  ...soundRounds('H', ['hat', 'hen', 'hand', 'house'], 'k-s3'),
  ...soundRounds('L', ['lion', 'leaf', 'lemon', 'lamp'], 'k-s3'),
  ...soundRounds('O', ['ox', 'octopus', 'olive', 'otter'], 'k-s3')
]);

export const K_SOUNDS_4 = lesson('k-ms-j-k-r-v-u', 'k-match-sounds', 'Sounds: J, K, R, V & U', 'Listen to five more letter sounds and find each letter.', '🎶', [
  ...soundRounds('J', ['jam', 'jet', 'juice', 'jump'], 'k-s4'),
  ...soundRounds('K', ['key', 'king', 'kite', 'kangaroo'], 'k-s4'),
  ...soundRounds('R', ['rabbit', 'ring', 'robot', 'rain'], 'k-s4'),
  ...soundRounds('V', ['van', 'vase', 'vest', 'violin'], 'k-s4'),
  ...soundRounds('U', ['umbrella', 'up', 'under', 'uncle'], 'k-s4')
]);

export const K_SOUNDS_5 = lesson('k-ms-w-y-z-e-q-x', 'k-match-sounds', 'Sounds: W, Y, Z, E, Q & X', 'Listen to the last letter sounds and find each letter.', '🎶', [
  ...soundRounds('W', ['web', 'wolf', 'window', 'water'], 'k-s5'),
  ...soundRounds('Y', ['yarn', 'yes', 'yellow', 'yogurt'], 'k-s5'),
  ...soundRounds('Z', ['zebra', 'zoo', 'zipper', 'zigzag'], 'k-s5'),
  ...soundRounds('E', ['egg', 'elephant', 'elbow'], 'k-s5'),
  ...soundRounds('Q', ['queen', 'quilt', 'quiet'], 'k-s5'),
  ...soundRounds('X', ['box', 'fox', 'six'], 'k-s5')
]);

export const K_HUNT_2 = lesson('k-lh-more', 'k-letter-hunter', 'More Letter Hunting', 'Hear a letter’s name and spot it among look-alikes.', '🔎', huntRounds('k-lh2', [
  ['C', 'Letter C is a circle with its mouth open!', 'G', 'O', 'Q'],
  ['G', 'Letter G is a C with a little shelf!', 'C', 'O', 'Q'],
  ['H', 'Letter H looks like two posts and a bridge!', 'N', 'K', 'M'],
  ['K', 'Letter K has one post and two arms kicking out!', 'H', 'X', 'R'],
  ['L', 'Letter L is a tall line with a foot!', 'I', 'T', 'J'],
  ['P', 'Letter P is a post with one bump on top!', 'B', 'R', 'F'],
  ['Q', 'Letter Q is a circle with a little tail!', 'O', 'G', 'C'],
  ['R', 'Letter R is like P with a leg kicking out!', 'P', 'B', 'K'],
  ['T', 'Letter T is a tall post with a flat top!', 'I', 'L', 'F'],
  ['U', 'Letter U looks like a cup!', 'V', 'J', 'O'],
  ['V', 'Letter V comes to a point at the bottom!', 'U', 'W', 'Y'],
  ['X', 'Letter X is two lines that cross!', 'K', 'Y', 'Z'],
  ['Y', 'Letter Y has two arms up and one leg down!', 'V', 'X', 'T'],
  ['Z', 'Letter Z zigs and zags!', 'N', 'S', 'X'],
  ['I', 'Letter I is one straight line, with a top and a bottom!', 'L', 'T', 'J'],
  ['J', 'Letter J is a line with a hook at the bottom!', 'L', 'U', 'I'],
  ['B', 'Letter B has two bumps on its side!', 'P', 'R', 'E'],
  ['D', 'Letter D has one big round belly!', 'O', 'P', 'Q'],
  ['N', 'Letter N has two posts and a slanted line!', 'V', 'M', 'Z'],
  ['W', 'Letter W looks like two valleys side by side!', 'V', 'M', 'Y']
]));

export const K_HUNT_3 = lesson('k-lh-little', 'k-letter-hunter', 'Little Letters', 'Hear a letter’s name and spot its little letter.', '🔎', huntRounds('k-lh3', [
  ['b', 'Little B has a tall stick, then a round belly!', 'd', 'p', 'q'],
  ['d', 'Little D has a round belly, then a tall stick!', 'b', 'p', 'q'],
  ['p', 'Little P has a tail going down, then a round belly!', 'q', 'b', 'd'],
  ['q', 'Little Q has a round belly, then a tail going down!', 'p', 'd', 'g'],
  ['a', 'Little A is round, with a stick on its side!', 'o', 'd', 'e'],
  ['e', 'Little E has a line across its middle!', 'c', 'a', 'o'],
  ['g', 'Little G has a round top and a tail that hooks!', 'q', 'y', 'p'],
  ['h', 'Little H has a tall stick and one hump!', 'n', 'b', 'k'],
  ['n', 'Little N has a short stick and one hump!', 'h', 'm', 'u'],
  ['m', 'Little M has two humps!', 'n', 'w', 'h'],
  ['u', 'Little U looks like a little cup!', 'n', 'v', 'w'],
  ['t', 'Little T looks like a little cross!', 'f', 'l', 'i'],
  ['f', 'Little F has a hook on top and a line across!', 't', 'l', 'j'],
  ['r', 'Little R is a short stick with a little arm!', 'n', 'v', 't'],
  ['y', 'Little Y has a tail going down!', 'v', 'g', 'j'],
  ['c', 'Little C is round with its mouth open!', 'e', 'o', 'a'],
  ['i', 'Little I is a short stick with a dot on top!', 'j', 't', 'r'],
  ['j', 'Little J has a dot on top and a hook at the bottom!', 'i', 'g', 'y'],
  ['k', 'Little K has a tall stick and two little arms!', 'h', 'x', 't'],
  ['o', 'Little O is a small round circle!', 'c', 'a', 'e'],
  ['s', 'Little S curves like a snake!', 'z', 'c', 'e'],
  ['v', 'Little V comes to a point at the bottom!', 'w', 'y', 'u'],
  ['w', 'Little W has two points at the bottom!', 'v', 'm', 'n'],
  ['x', 'Little X is two lines that cross!', 'k', 'z', 'y'],
  ['z', 'Little Z zigs and zags!', 's', 'x', 'v']
]));

export const K_SHORT_A = lesson('k-bw-short-a', 'k-blend-words', 'Short A Words', 'Sound out words with the short A sound.', '🎒', blendRounds(
  ['b-a-g', 'c-a-b', 'c-a-n', 'f-a-n', 'h-a-t', 'j-a-m', 'm-a-n', 'm-a-p', 'p-a-n', 'r-a-t', 't-a-g', 'v-a-n', 'b-a-t', 'c-a-p', 'c-a-t', 'r-a-m', 'a-x', 'a-n-t', 'h-a-n-d', 's-a-d', 'm-a-d', 'g-a-s', 'y-a-m'],
  SOUND_OUT,
  { lesson: 'k-sa', tier: 1 }
));

export const K_SHORT_I_O = lesson('k-bw-short-i-o', 'k-blend-words', 'Short I & O Words', 'Sound out words with the short I and O sounds.', '📦', blendRounds(
  ['p-i-g', 'p-i-n', 'l-i-p', 's-i-x', 'k-i-d', 'b-o-x', 'd-o-g', 'f-o-x', 'l-o-g', 'p-o-t', 'r-o-ck', 's-o-ck', 'l-o-ck', 'o-x', 'd-o-ll', 'm-i-l-k', 'g-i-f-t', 'f-i-sh', 'h-o-t', 's-i-ck', 'd-i-g', 'k-i-ss'],
  SOUND_OUT,
  { lesson: 'k-sio', tier: 1 }
));

export const K_SHORT_E_U = lesson('k-bw-short-e-u', 'k-blend-words', 'Short E & U Words', 'Sound out words with the short E and U sounds.', '🔔', blendRounds(
  ['b-e-d', 'h-e-n', 'j-e-t', 'l-e-g', 'n-e-t', 'p-e-n', 't-e-n', 'w-e-b', 'b-e-ll', 'b-u-g', 'b-u-n', 'b-u-s', 'c-u-p', 'd-u-ck', 'h-u-g', 'm-u-g', 'n-u-t', 'p-u-p', 'r-u-n', 's-u-n', 't-u-b'],
  SOUND_OUT,
  { lesson: 'k-seu', tier: 1, wrong: 3 }
));

// By ear alone, before any letters (CUR-32; the teacher, 2027-01-01: "more
// lessons related to the science of reading"). The middle lesson leaves out
// words whose vowel is said differently from place to place (dog, bag, leg, man).
const BY_EAR = 'k-hear-sounds';
export const K_HEAR_BLEND = lesson('k-hs-blend', BY_EAR, 'Blend the Sounds', 'Hear a word’s sounds one at a time, and find its picture.', '🧩', hearRounds(
  'blend',
  ['c-a-t', 'h-a-t', 'b-a-t', 'p-i-g', 'd-o-g', 's-u-n', 'b-e-d', 'c-u-p', 'm-a-p', 'p-e-n', 'h-e-n', 'n-e-t', 'j-e-t', 'v-a-n', 'f-a-n', 'l-o-g', 'f-i-sh', 'd-u-ck', 's-o-ck', 'r-o-ck', 'l-e-g', 'b-u-s', 'j-a-m', 'w-e-b', 'n-u-t', 'm-u-g', 't-e-n', 'k-i-d'],
  'k-hs1'
));

export const K_HEAR_FIRST = lesson('k-hs-first', BY_EAR, 'First Sounds', 'Hear a sound, and find the picture that starts with it.', '🥇', hearRounds(
  'first',
  ['c-at', 'c-up', 'b-at', 'b-ed', 'b-all', 'd-og', 'd-uck', 's-un', 's-ock', 'm-ap', 'm-ilk', 'm-onkey', 'p-ig', 'p-izza', 'h-at', 'h-and', 'f-ox', 'f-ish', 'j-et', 'j-am', 'n-et', 'n-ose', 'r-ock', 'r-ing', 'l-ock', 'l-emon', 't-ent', 't-iger', 'w-eb', 'w-olf', 'v-an', 'g-ift'],
  'k-hs2'
));

export const K_HEAR_LAST = lesson('k-hs-last', BY_EAR, 'Last Sounds', 'Hear a sound, and find the picture that ends with it.', '🏁', hearRounds(
  'last',
  ['c-a-t', 'h-a-t', 'n-e-t', 'n-u-t', 'd-o-g', 'p-i-g', 'b-u-g', 'l-e-g', 's-u-n', 'h-e-n', 'v-a-n', 'f-a-n', 'c-u-p', 'm-a-p', 'l-i-p', 'b-e-d', 'k-i-d', 'j-a-m', 'r-a-m', 'w-e-b', 't-u-b', 'd-u-ck', 'r-o-ck', 's-o-ck', 'b-e-ll', 'd-o-ll', 'b-u-s', 'f-i-sh'],
  'k-hs3'
));

export const K_HEAR_MIDDLE = lesson('k-hs-middle', BY_EAR, 'Middle Sounds', 'Hear a vowel sound, and find the picture that has it in the middle.', '🎯', hearRounds(
  'middle',
  ['c-a-t', 'h-a-t', 'b-a-t', 'r-a-t', 'm-a-p', 'c-a-p', 'b-e-d', 'n-e-t', 'j-e-t', 'w-e-b', 'h-e-n', 'p-i-g', 'l-i-p', 's-i-x', 'k-i-d', 'f-o-x', 'b-o-x', 'p-o-t', 's-o-ck', 'r-o-ck', 'l-o-ck', 'b-u-g', 'm-u-g', 's-u-n', 'c-u-p', 'b-u-s', 'd-u-ck', 'n-u-t'],
  'k-hs4'
));

// Dolch 1–50, 10 words a lesson (CUR-27a); none of a sight lesson's words
// in its title or on Luna's perch (CUR-3)
export const K_SIGHT_2 = lesson('k-sw-second', 'k-sight-words', 'Sight Words 2', 'Hear a word, then find it among look-alikes.', '👀', sightLesson('k-sw2', K_DOLCH[1]));

export const K_SIGHT_3 = lesson('k-sw-third', 'k-sight-words', 'Sight Words 3', 'Hear a word, then find it among look-alikes.', '👀', sightLesson('k-sw3', K_DOLCH[2]));

export const K_SIGHT_4 = lesson('k-sw-fourth', 'k-sight-words', 'Sight Words 4', 'Hear a word, then find it among look-alikes.', '👀', sightLesson('k-sw4', K_DOLCH[3]));

export const K_SIGHT_5 = lesson('k-sw-fifth', 'k-sight-words', 'Sight Words 5', 'Hear a word, then find it among look-alikes.', '👀', sightLesson('k-sw5', K_DOLCH[4]));

export const K_RHYME_2 = lesson('k-rh-more', 'k-rhyming', 'More Rhymes', 'Listen for words that end the same.', '🎩', rhymeRounds(
  [['can', 'fan', 'man', 'pan', 'van'], ['bag', 'tag'], ['jam', 'ram'], ['jet', 'net'], ['lock', 'rock', 'sock'], ['king', 'ring'], ['cup', 'pup'], ['bell', 'shell']],
  'k-rh2'
));
