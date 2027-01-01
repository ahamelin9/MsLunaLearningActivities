import React from 'react';
import { Choice, type HowToStep } from '@/components/kit';
import { useLoop } from '../shared/howTo';
import { Belt, BatchRow, Counter, Place, WordCookie } from './Bakery';
import { Spot } from './BakeryCase';
import { Miswritten, PartMark, PartTag, WhatsWrong } from './Part/Part';
import { BATCH, MISWRITTEN, type Bake, type Mistake, type Way } from './rounds';
import { Tracker, type FixStep } from './Tracker';
import { Treat } from './Treat/Treat';
import { FIRST_CASE, TREATS, treatOf, withTreat } from './treats';
import styles from './BakeryHowTo.module.scss';

/**
 * How to play Sentence Bakery, step by step (GAME-23g), between its start page
 * and the first sentence, in GAME-18a's stepper: the steps of the way that was
 * picked, each a line, large at the top and said by Luna as it opens (a
 * `{ text }` part, for the voice render), and an animation from the round's
 * own pieces. Each plays round and round, and holds still on its point under
 * Reduce Motion. The sentence is made up, never a round's (howto-check holds
 * it out of the game's).
 */

/** A made-up sentence, as the game's are written. */
export const DEMO = 'The goat is hungry.';
const WORDS = DEMO.slice(0, -1).split(' ');
/** How the cookies wait on the counter, by their place in the sentence. */
const DEALT = [2, 0, 3, 1];
/** … with no capital yet, for Build & fix. */
const BARE = [WORDS[0].toLowerCase(), ...WORDS.slice(1)];

/** The words, tapped onto the belt in order; Build it ends with the sentence built. */
function OrderStage({ way }: { way: 'build' | 'fix' }) {
  // 0: none; 1 to 4: a word more; 5, 6: right
  const frame = useLoop(WORDS.length + 3, 900);
  const on = Math.min(frame, WORDS.length);
  const right = frame > WORDS.length;
  const words = way === 'fix' ? BARE : WORDS;
  return (
    <div className={styles.shop} inert data-shot="howto-order" data-frame={frame} data-words={words.slice(0, on).join(' ')} data-right={right || undefined}>
      {way === 'fix' && <Tracker step={(right ? 1 : 0) as FixStep} />}
      <Belt right={right}>
        {words.slice(0, on).map(word => (
          <span key={word} className={styles.lands}>
            <WordCookie id={word} state={right ? 'right' : undefined}>
              {word}
            </WordCookie>
          </span>
        ))}
        {way === 'build' && (
          <WordCookie id="end" mark state={right ? 'right' : undefined}>
            .
          </WordCookie>
        )}
      </Belt>
      <Counter>
        {DEALT.map(i => (
          <Place key={i} word={words[i]}>
            {i >= on && <WordCookie id={words[i]}>{words[i]}</WordCookie>}
          </Place>
        ))}
      </Counter>
    </div>
  );
}

/** Not quite: the words that are right stay on the belt, and the others go back. */
const MIXED = [0, 1, 3, 2];
function AgainStage({ way }: { way: 'build' | 'fix' }) {
  // 0, 1: a full belt; 2: the ones that go back, red; 3: back on the counter; 4, 5: put right; 6: right
  const frame = useLoop(7, 900);
  const on = frame <= 2 ? MIXED : [0, 1, 2, 3].slice(0, frame === 3 ? 2 : frame === 4 ? 3 : 4);
  const right = frame === 6;
  const words = way === 'fix' ? BARE : WORDS;
  return (
    <div className={styles.shop} inert data-shot="howto-again" data-frame={frame} data-words={on.map(i => words[i]).join(' ')} data-right={right || undefined}>
      {way === 'fix' && <Tracker step={(right ? 1 : 0) as FixStep} />}
      <Belt right={right}>
        {on.map((word, i) => (
          <WordCookie key={word} id={words[word]} state={right ? 'right' : frame === 2 && i >= 2 ? 'wrong' : undefined}>
            {words[word]}
          </WordCookie>
        ))}
        {way === 'build' && (
          <WordCookie id="end" mark state={right ? 'right' : undefined}>
            .
          </WordCookie>
        )}
      </Belt>
      <Counter>
        {DEALT.map(i => (
          <Place key={i} word={words[i]}>
            {!on.includes(i) && <WordCookie id={words[i]}>{words[i]}</WordCookie>}
          </Place>
        ))}
      </Counter>
    </div>
  );
}

/** The capital: every cookie hops in turn, then the first word's letter grows into its capital. */
function CapitalStage() {
  // 0 to 3: each cookie's hop; 4: the first is tapped, and its letter grows; 5, 6: it has its capital
  const frame = useLoop(WORDS.length + 3, 900);
  const capital = frame >= WORDS.length;
  return (
    <div className={styles.shop} inert data-shot="howto-capital" data-frame={frame} data-capital={capital || undefined}>
      <Tracker step={1} />
      <Belt>
        {BARE.map((word, i) => (
          <WordCookie key={word} id={word} state={frame === i ? 'hop' : undefined} first={i === 0 && capital && (frame === WORDS.length ? 'grown' : 'capital')}>
            {word}
          </WordCookie>
        ))}
      </Belt>
    </div>
  );
}

/** The end mark: a period and a question mark, the period picked. */
function EndStage() {
  // 0, 1: the two; 2: the period is tapped; 3, 4: it's on the belt, and the sentence is right
  const frame = useLoop(5, 1000);
  const right = frame >= 3;
  const end = DEMO.slice(-1);
  return (
    <div className={styles.shop} inert data-shot="howto-end" data-frame={frame} data-right={right || undefined}>
      <Tracker step={right ? 3 : 2} />
      <Belt right={right}>
        {WORDS.map(word => (
          <WordCookie key={word} id={word} state={right ? 'right' : undefined}>
            {word}
          </WordCookie>
        ))}
        {right && (
          <span className={styles.lands}>
            <WordCookie id="end" mark state="right">
              {end}
            </WordCookie>
          </span>
        )}
      </Belt>
      <Counter>
        {['.', '?'].map(mark => (
          <Place key={mark} word={mark} mark>
            {(!right || mark !== end) && (
              <WordCookie id={`end-${mark}`} mark state={frame === 2 && mark === end ? 'reading' : undefined}>
                {mark}
              </WordCookie>
            )}
          </Place>
        ))}
      </Counter>
    </div>
  );
}

/** What to look for: the capital, the spaces, the end mark, each lit in turn in its own colour. */
const NEEDS: readonly [Mistake, string][] = [
  ['capital', 'A capital letter'],
  ['spaces', 'Spaces'],
  ['end', 'An end mark']
];
function LookStage() {
  // 0: as it's written; 1: the capital; 2: the spaces; 3: the end mark; 4: all three
  const frame = useLoop(5, 1200);
  const lit = (part: number) => frame === part || frame === 4;
  return (
    <div className={styles.look} inert data-shot="howto-look" data-frame={frame}>
      <p className={styles.sentence}>
        <PartMark part="capital" lit={lit(1)}>
          {DEMO[0]}
        </PartMark>
        {WORDS.map((word, i) => (
          <React.Fragment key={word}>
            {i > 0 && (
              <PartMark part="spaces" lit={lit(2)}>
                {' '}
              </PartMark>
            )}
            {i === 0 ? word.slice(1) : word}
          </React.Fragment>
        ))}
        <PartMark part="end" lit={lit(3)}>
          {DEMO.slice(-1)}
        </PartMark>
      </p>
      <ul className={styles.parts}>
        {NEEDS.map(([part, name], i) => (
          <li key={part}>
            <PartTag part={part} lit={lit(i + 1)}>
              {name}
            </PartTag>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Three ways it's written: a wrong one picked says why, then the right one. */
const THREE: readonly (Mistake | undefined)[] = ['end', undefined, 'capital'];
function PickStage() {
  // 0: the three; 1, 2: the one with no end mark picked, red, and why; 3, 4: the right one
  const frame = useLoop(5, 1200);
  return (
    <div className={styles.pick} inert data-shot="howto-pick" data-frame={frame}>
      {THREE.map(mistake => {
        const wrong = mistake === 'end' && frame >= 1;
        const state = wrong ? 'wrong' : !mistake && frame >= 3 ? 'right' : 'idle';
        return (
          <Choice key={mistake ?? 'right'} kind="phrase" className={styles.way} state={state} data-shot="howto-way">
            <span className={styles.wayText}>
              <span>{wrong ? <Miswritten text={DEMO} mistake={mistake} /> : mistake ? MISWRITTEN[mistake](DEMO) : DEMO}</span>
              {wrong && <WhatsWrong mistake={mistake} />}
            </span>
          </Choice>
        );
      })}
    </div>
  );
}

/** A batch: five sentences, a star each, and its treat out of the oven. */
const FRESH_TREAT = treatOf('double-chocolate')!;
function BatchStage() {
  // 0 to 5: a sentence more; 6, 7: the treat
  const frame = useLoop(BATCH + 3, 700);
  const done = Math.min(frame, BATCH);
  const bake: Bake = { size: BATCH * 4, done: Array.from({ length: done }, () => ({ text: '', first: true })), treats: frame > BATCH ? [FRESH_TREAT.id] : [] };
  return (
    <div className={styles.batch} inert data-shot="howto-batch" data-frame={frame} data-done={done} data-treat={frame > BATCH ? FRESH_TREAT.id : undefined}>
      <BatchRow bake={bake} at={Math.min(done, BATCH - 1)} />
      <span className={styles.oven}>
        {frame > BATCH && <Treat treat={FRESH_TREAT} className={styles.fresh} />}
        {frame > BATCH && <strong className={styles.freshName}>{FRESH_TREAT.name}!</strong>}
      </span>
    </div>
  );
}

/** The case: the three it starts with, and the new one in its place. */
const SHELF = TREATS.filter(t => !t.season).slice(0, 6);
function CaseStage() {
  // 0, 1: as it was; 2 to 4: the new one in
  const frame = useLoop(5, 1000);
  const inCase = frame >= 2 ? withTreat(FIRST_CASE, FRESH_TREAT.id) : FIRST_CASE;
  return (
    <ul className={styles.case} inert data-shot="howto-case" data-frame={frame} data-baked={Object.keys(inCase).length}>
      {SHELF.map(treat => (
        <Spot key={treat.id} treat={treat} count={inCase[treat.id] ?? 0} fresh={frame >= 2 && treat === FRESH_TREAT} />
      ))}
    </ul>
  );
}

const step = (id: string, line: { text: string }, stage: React.ReactNode): HowToStep => ({ id, line: line.text, stage });

const BAKING: readonly HowToStep[] = [
  step('batch', { text: 'Five sentences make a batch, and every batch bakes a treat!' }, <BatchStage />),
  step('case', { text: 'Your treats go in the bakery case. Can you fill it up?' }, <CaseStage />)
];

/** The words step's misses, in both ways that have it (the teacher, GAME-24). */
const STAY = { text: 'Not quite right? The words that are right stay on the belt. Try the other ones again.' };

/** The steps of each way to play. */
export const BAKERY_HOW_TO: Record<Way, readonly HowToStep[]> = {
  build: [
    step('order', { text: 'Listen to the sentence. Then tap the cookies that are words to put them in order.' }, <OrderStage way="build" />),
    step('again', STAY, <AgainStage way="build" />),
    ...BAKING
  ],
  fix: [
    step('order', { text: 'There are three steps. First, listen. Then tap the cookies that are words to put them in order.' }, <OrderStage way="fix" />),
    step('again', STAY, <AgainStage way="fix" />),
    step('capital', { text: 'Next, the cookies hop. Tap the word that starts the sentence to give it a capital letter.' }, <CapitalStage />),
    step('end', { text: 'Last, pick the end mark. A period is for telling, and a question mark is for asking.' }, <EndStage />),
    ...BAKING
  ],
  which: [
    step('look', { text: 'A sentence needs three things: a capital letter to start, spaces between its words, and an end mark.' }, <LookStage />),
    step('pick', { text: 'Tap the one that is written the right way. A wrong one tells you why, and you can try again.' }, <PickStage />),
    ...BAKING
  ]
};
