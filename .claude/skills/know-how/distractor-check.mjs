// Distractor check (CNT-1a, CNT-1b): plays every game at every grade ×
// difficulty many times, reads every lesson question and every
// fill-in-the-blank item in the content, and holds each set of choices to the
// rules in src/apps/reading/engine/distractors.ts (ruleBreaks). Exits 1 if any
// rule is broken anywhere. It also counts What's Missing's rounds whose wrong
// choice starts like the missing word: half of every play, by the beginning
// sound wherever the bank has a fair one (CUR-19).
//
//   node .claude/skills/know-how/distractor-check.mjs            # this tree
//   node .claude/skills/know-how/distractor-check.mjs <src-root> # another copy
//
// <src-root> is a folder holding a `src/` to check, for example last commit's:
//   mkdir -p <scratch>/head && git archive HEAD src | tar -x -C <scratch>/head
// The rules always come from this tree, so an old copy is judged by today's
// rules. That is how the check proves it can fail.
//
// Each game's rounds are read by an adapter below. A game or lesson type with
// no adapter fails the check, so a new one can't slip past it.

import { build } from 'esbuild';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const root = resolve(process.argv[2] ?? repo);
const PLAYS = 300;

// ---- bundle the games, the curriculum and the rules for plain Node ----

const out = mkdtempSync(join(tmpdir(), 'distractor-check-'));
const entry = `
  export { GAMES } from ${JSON.stringify(join(root, 'src/apps/reading/games/index.ts'))};
  export { READING_CURRICULUM } from ${JSON.stringify(join(root, 'src/data/readingCurriculum.ts'))};
  export * as content from ${JSON.stringify(join(root, 'src/apps/reading/engine/content.ts'))};
  export { ruleBreaks } from ${JSON.stringify(join(repo, 'src/apps/reading/engine/distractors.ts'))};
`;
await build({
  stdin: { contents: entry, resolveDir: repo, loader: 'ts' },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(out, 'bundle.mjs'),
  loader: { '.scss': 'empty', '.css': 'empty' },
  // the same `@/` as vite.config.ts, into the src/ being checked (BUG-24)
  alias: { '@': join(root, 'src') },
  nodePaths: [join(repo, 'node_modules')],
  jsx: 'automatic',
  logLevel: 'error'
});
const { GAMES, READING_CURRICULUM, content, ruleBreaks } = await import(pathToFileURL(join(out, 'bundle.mjs')).href);
rmSync(out, { recursive: true, force: true });

// ---- the rules themselves must catch a planted bad choice of every kind ----

const planted = [
  ['same sound', { target: { text: 'C' }, wrong: [{ text: 'K' }], letterBy: 'sound' }],
  ['same sound', { target: { text: 'W' }, wrong: [{ text: 'WH' }], letterBy: 'sound' }],
  ['same sound', { target: { text: 'k' }, wrong: [{ text: 'ck' }], letterBy: 'sound' }],
  ['answer twice', { target: { text: 'B' }, wrong: [{ text: 'b' }], letterBy: 'name' }],
  ['on screen', { target: { text: 'cat' }, wrong: [{ text: 'dog' }], onScreen: [{ text: 'dog' }] }],
  ['same picture twice', { target: { text: 'dog', picture: '🐶' }, wrong: [{ text: 'pup', picture: '🐶' }] }],
  // CNT-3: different words, pictures a child can't tell apart
  ['look alike', { target: { text: 'jet', picture: '🛩️' }, wrong: [{ text: 'Plane', picture: '✈️' }] }],
  ['look alike', { target: { text: 'cat' }, wrong: [{ text: 'pup' }], onScreen: [{ text: 'dog' }] }],
  ['first-letter giveaway', { target: { text: 'Boat' }, wrong: [{ text: 'Car' }, { text: 'Plane' }], targetKnown: true }],
  ['also fits', { target: { text: 'hot' }, wrong: [{ text: 'Warm' }], blank: { alsoFits: ['warm', 'bright'] } }],
  ['no list', { target: { text: 'hot' }, wrong: [{ text: 'cold' }], blank: {} }]
];
const fair = [
  { target: { text: 'C' }, wrong: [{ text: 'K' }], letterBy: 'name' }, // names differ: see / kay
  { target: { text: 'Boat' }, wrong: [{ text: 'Bike' }, { text: 'Car' }], targetKnown: true },
  // same-type but false: "The sun is cold" stays a fair wrong word
  { target: { text: 'hot' }, wrong: [{ text: 'cold' }], blank: { alsoFits: ['warm', 'bright'] } }
];
const selfTest = [
  ...planted.filter(([rule, set]) => !ruleBreaks(set).some(p => p.startsWith(rule))).map(([rule]) => `missed a planted "${rule}"`),
  ...fair.filter(set => ruleBreaks(set).length > 0).map(set => `flagged a fair set: ${ruleBreaks(set).join('; ')}`)
];
if (selfTest.length > 0) {
  console.log(`❌ The rules themselves are wrong:\n  ${selfTest.join('\n  ')}`);
  process.exit(1);
}

// Same rounds every run, so a failure can be found again.
let seed = 20261010;
Math.random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

// ---- how each game's round shows its choices ----

const text = t => ({ text: t });
const word = w => ({ text: w.word, picture: w.emoji });
/** Things on screen that are letters only: a picture never shows. */
const letterSet = (target, wrong, letterBy) => ({ target: text(target), wrong: wrong.map(text), letterBy });

const GAME_CHOICES = {
  // hear a letter's name, catch it among look-alikes
  'letter-hunt': r => {
    const wrong = r.bugs.filter(b => !b.isTarget).map(b => b.char);
    return [letterSet(r.target, wrong, 'name')];
  },
  // hear a sound, pop its letter
  'bubble-sounds': r => [letterSet(r.letter.letter, r.decoys, 'sound')],
  // a letter by its name (big or little), by its sound, or a word's first letter
  'feed-luna': r => [
    letterSet(r.answer, r.options.filter(o => o !== r.answer), r.mode === 'toLower' || r.mode === 'toUpper' ? 'name' : 'sound')
  ],
  // pairs: no picture or letter twice on the board
  'memory-match': r => {
    const faces = [...new Map(r.cards.map(c => [c.pair, c])).values()].map(c => ({
      text: c.pair,
      picture: r.cards.find(x => x.pair === c.pair && x.emoji)?.emoji
    }));
    return [{ target: faces[0], wrong: faces.slice(1) }];
  },
  // the desk shows everything except the missing thing; in half the rounds a
  // wrong choice starts like it (CUR-19), held to the first-letter rule
  'whats-missing': r => [
    {
      target: word(r.missing),
      wrong: r.options.filter(o => o.word !== r.missing.word).map(word),
      onScreen: r.items.filter(i => i.word !== r.missing.word).map(word),
      targetKnown: r.startsAlike === true
    }
  ],
  // Sentence Bakery (GAME-23): putting words in order offers no wrong answer;
  // "Which is right?" and its mistakes are bakery-play-check's
  'sentence-bakery': () => [],
  // a fill-in-the-blank about a passage: the wrong words are not in the
  // statement already, and not on its list of words that also fit. Words of
  // the passage are fair wrong words: finding the right one is the reading.
  'treasure-read': r =>
    r.kind === 'cloze'
      ? [
          {
            target: text(r.answer),
            wrong: r.options.filter(o => o !== r.answer).map(text),
            onScreen: r.statement.split(/\s+/).map(w => text(w.replace(/[^a-zA-Z']/g, ''))),
            blank: { alsoFits: r.blank?.alsoFits }
          }
        ]
      : [],
  // one question with fixed answers
  'story-time': r => [
    {
      target: text(r.story.answers.find(a => a.correct).text),
      wrong: r.story.answers.filter(a => !a.correct).map(a => text(a.text))
    }
  ],
  // Word Quest (GAME-12a): a trip is one round of 12 questions. "What part of
  // speech" offers the world's kinds; "Tap the noun" offers its sentence's
  // own words (kinds-of-words-check says the word is the only one of its kind)
  'word-quest': ({ questions }) =>
    questions.map(({ sentence, kind, mode, at, choices }) =>
      mode === 'which'
        ? { target: text(kind), wrong: choices.filter(c => c !== kind).map(text) }
        : { target: text(sentence.words[at].word), wrong: sentence.words.filter((_, j) => j !== at).map(w => text(w.word)) }
    ),
  // Boat Race (GAME-10a): a race is one round of every question it may ask;
  // Main idea and Best title have four phrase choices (main-idea-check says
  // which is right). Supporting details and Off-topic pick sentences, which
  // boat-race-check covers
  'boat-race': ({ questions }) =>
    questions
      .filter(q => q.choices.length)
      .map(q => ({
        target: text(q.choices.find(c => c.kind === 'right').text),
        wrong: q.choices.filter(c => c.kind !== 'right').map(c => text(c.text))
      })),
  // Mochi's Hide & Seek (GAME-22): a fresh save's first level offers three
  // places at 1st and 2nd (mochi-play-check says no other is true of the
  // picture too). At 3rd & 4th it offers nothing of its own: the child taps a
  // word in the sentence, and mochi-check says only one is a preposition
  'hide-and-seek': r => (r.spot ? [{ target: text(r.spot.place), wrong: r.places.filter(p => p !== r.spot.place).map(text) }] : []),
  // Comma Train (GAME-13a): a round of 8 sentences; level 1 offers each
  // written three ways, right and with two wrong sets of commas (commas-check
  // says which is right); levels 2 to 4 tap the gaps and offer no choices
  'comma-train': r =>
    r.sentences
      .filter(s => s.options.length)
      .map(s => ({ target: text(s.list.said), wrong: s.options.filter(o => o !== s.list.said).map(text) }))
};

// ---- how each kind of lesson question shows its choices ----

const right = options => options.find(o => o.isCorrect);
const wrongOf = options => options.filter(o => !o.isCorrect);
const picture = o => ({ text: o.word ?? o.text, picture: o.imageEmoji });

const LESSON_CHOICES = {
  'sound-to-letter': q => letterSet(q.targetLetter, wrongOf(q.options).map(o => o.letter), 'sound'),
  'find-letter': q => letterSet(q.targetLetter, wrongOf(q.options).map(o => o.letter), 'name'),
  // the letters are on screen, so the child knows the word: no first-letter giveaway
  'blend-and-read': q => ({ target: picture(right(q.options)), wrong: wrongOf(q.options).map(picture), targetKnown: true }),
  // the word is on screen
  'read-and-match': q => ({ target: picture(right(q.options)), wrong: wrongOf(q.options).map(picture), targetKnown: true }),
  // the word is heard
  'sight-word-reader': q => ({
    target: text(right(q.options).word),
    wrong: wrongOf(q.options).map(o => text(o.word)),
    targetKnown: true
  }),
  'rhyme-match': q => ({
    target: { text: q.options.find(o => o.isRhyme).word, picture: q.options.find(o => o.isRhyme).emoji },
    wrong: q.options.filter(o => !o.isRhyme).map(o => ({ text: o.word, picture: o.emoji })),
    onScreen: [{ text: q.targetWord, picture: q.targetEmoji }]
  }),
  // a word is heard whole only when its sounds are put together; asked for one
  // sound, the child hears no word (hear-check holds which pictures have it)
  'hear-sounds': q => ({ target: picture(right(q.options)), wrong: wrongOf(q.options).map(picture), targetKnown: q.ask === 'blend' }),
  // the new word is heard, and a letter is picked for its sound (CUR-33)
  'change-sound': q => letterSet(right(q.options).letter, wrongOf(q.options).map(o => o.letter), 'sound'),
  'sentence-comprehension': q => ({ target: picture(right(q.options)), wrong: wrongOf(q.options).map(picture) }),
  // each of a story's questions (CUR-22a), so an adapter may give a list
  'story-read': q =>
    q.questions.map(z => ({
      target: text(z.options[z.correctIndex]),
      wrong: z.options.filter((_, i) => i !== z.correctIndex).map(text)
    }))
};

// ---- run ----

const GRADES = ['kindergarten', 'grade1', 'grade2'];
const DIFFICULTIES = [1, 2, 3];
const found = new Map(); // "where · rule" -> { count, example }
let sets = 0;

const note = (where, set) => {
  sets++;
  for (const problem of ruleBreaks(set)) {
    const rule = problem.split(':')[0];
    const key = `${where} · ${rule}`;
    const entry = found.get(key) ?? { count: 0, examples: new Set() };
    entry.count++;
    entry.examples.add(problem.split(': ').slice(1).join(': '));
    found.set(key, entry);
  }
};

for (const game of GAMES) {
  const adapter = GAME_CHOICES[game.id];
  if (!adapter) {
    found.set(`${game.id} · no adapter`, { count: 1, examples: new Set(['add this game to GAME_CHOICES in the check']) });
    continue;
  }
  // each game at its own grades (GAME-11: 3rd & 4th's never at K–2)
  for (const grade of game.grades) {
    for (const difficulty of DIFFICULTIES) {
      for (let play = 0; play < PLAYS; play++) {
        const rounds = game.makeRounds({ grade, difficulty, count: game.roundsPerPlay });
        for (const round of rounds) for (const set of adapter(round)) note(`${game.id} (${grade}, dial ${difficulty})`, set);
      }
    }
  }
}

for (const grade of GRADES) {
  for (const skill of READING_CURRICULUM[grade] ?? []) {
    for (const lesson of skill.lessons) {
      for (const q of lesson.questions) {
        const adapter = LESSON_CHOICES[q.type];
        if (!adapter) found.set(`${q.id} · no adapter`, { count: 1, examples: new Set([`add "${q.type}" to LESSON_CHOICES`]) });
        else for (const set of [adapter(q)].flat()) note(`lesson ${lesson.id} ${q.id}`, set);
      }
    }
  }
}

// ---- What's Missing: half a play's rounds offer a wrong choice that starts
// like the missing word, by its beginning sound where the bank has a fair one
// (CUR-19; Alex: "ship and shoe") ----

{
  const missingGame = GAMES.find(g => g.id === 'whats-missing');
  const first = w => w.word.charAt(0).toLowerCase();
  const alikeOf = r => r.options.filter(o => o.word !== r.missing.word && first(o) === first(r.missing));
  const tally = { plays: 0, rounds: 0, alike: 0, sound: 0, letter: 0 };
  for (const grade of GRADES) {
    for (const difficulty of DIFFICULTIES) {
      const tier = content.tierFor(grade, difficulty);
      const where = `whats-missing (${grade}, dial ${difficulty})`;
      for (let play = 0; play < PLAYS; play++) {
        const rounds = missingGame.makeRounds({ grade, difficulty, count: missingGame.roundsPerPlay });
        const alike = rounds.filter(r => alikeOf(r).length > 0).length;
        tally.plays++;
        tally.rounds += rounds.length;
        tally.alike += alike;
        if (alike < Math.floor(rounds.length / 2)) {
          const e = found.get(`${where} · too few start alike`) ?? { count: 0, examples: new Set() };
          e.count++;
          e.examples.add(`${alike} of ${rounds.length} rounds offer a wrong choice that starts like the missing word`);
          found.set(`${where} · too few start alike`, e);
        }
        for (const r of rounds.filter(r => r.startsAlike)) {
          if (alikeOf(r).some(o => o.initial === r.missing.initial)) {
            tally.sound++;
            continue;
          }
          tally.letter++;
          // only the same letter: the bank must have had no fair word with the same beginning sound
          const desk = r.items.filter(i => i.word !== r.missing.word).map(word);
          const fair = content
            .wordsUpTo(tier)
            .find(w => w.word !== r.missing.word && w.initial === r.missing.initial && ruleBreaks({ target: word(r.missing), wrong: [word(w)], onScreen: desk }).length === 0);
          if (fair) {
            const e = found.get(`${where} · same letter, not sound`) ?? { count: 0, examples: new Set() };
            e.count++;
            e.examples.add(`${r.missing.word}: offered ${alikeOf(r).map(o => o.word).join(', ')} where ${fair.word} starts the same way`);
            found.set(`${where} · same letter, not sound`, e);
          }
        }
      }
    }
  }
  console.log(
    `What's Missing: ${(tally.alike / tally.plays).toFixed(1)} of ${tally.rounds / tally.plays} rounds a play offer a wrong choice that starts alike;` +
      ` of the rounds dealt for it, ${tally.sound} by the beginning sound and ${tally.letter} by the letter only.`
  );
}

// ---- every fill-in-the-blank item, played or not: its list, and its own wrong words ----

const FILL_INS = [
  // Treasure Path's passages (GAME-1a)
  ...(content.PASSAGES ?? []).flatMap(p => p.blanks.map(b => [`passage ${p.id} "${b.text}"`, b]))
];
for (const [where, { text: said, key, decoys, alsoFits }] of FILL_INS) {
  note(where, {
    target: text(key),
    wrong: (decoys ?? []).map(text),
    // the statement's other words are on screen around the gap
    onScreen: said
      .split(/\s+/)
      .map(w => w.replace(/[^a-zA-Z']/g, ''))
      .filter(w => w.toLowerCase() !== key.toLowerCase())
      .map(text),
    blank: { alsoFits }
  });
}

console.log(`Checked ${sets} sets of choices from ${root === repo ? 'this tree' : root}.`);
if (found.size === 0) {
  console.log('✅ No rule broken.');
  process.exit(0);
}
// one line per game or lesson and rule, with the grades and dials it broke at
const byRule = new Map();
for (const [key, { count, examples }] of found) {
  const [where, rule] = key.split(' · ');
  const k = `${where.replace(/ \(.*\)$/, '')} · ${rule}`;
  const e = byRule.get(k) ?? { count: 0, examples: new Set(), at: [] };
  e.count += count;
  for (const x of examples) e.examples.add(x);
  const at = where.match(/\((.*)\)/)?.[1];
  if (at) e.at.push(at.replace('kindergarten', 'K').replace('grade', 'g').replace(', dial ', '/'));
  byRule.set(k, e);
}
console.log(`❌ ${[...byRule.values()].reduce((n, e) => n + e.count, 0)} broken rules:`);
for (const [key, { count, examples, at }] of [...byRule].sort()) {
  console.log(`  ${key} ×${count}${at.length ? ` [${at.join(' ')}]` : ''}`);
  // a few different examples, sorted so the same run prints the same lines
  for (const x of [...examples].sort().slice(0, 4)) console.log(`      ${x}`);
}
process.exit(1);
