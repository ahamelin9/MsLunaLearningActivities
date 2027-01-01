import React from 'react';
import { DEMO_THING, q, story, type Place } from '@/data/hideAndSeek';
import { Choice, StepTracker, TapWords, type HowToStep } from '@/components/kit';
import { useLoop } from '../shared/howTo';
import { TWO_STEPS } from './FindIt';
import { ClubPlace } from './FriendClub';
import { PrepMark } from './Frame';
import { FRIENDS, friendOf } from './friends';
import { HERE_ANSWERS } from './IsItHere';
import { ComesOut, Scene } from './Mochi/Mochi';
import { Paws } from './Paws';
import { PAWS, type Hunt, type Level, type Setup } from './rounds';
import { Where } from './WhereIsMochi';
import styles from './MochiHowTo.module.scss';

/**
 * How to play Mochi's Hide & Seek, step by step (GAME-22h), between its start
 * page and the first question, in GAME-18a's stepper: what a preposition is, a
 * step for each level picked, then the paw prints and the friends. Each is a
 * line, large at the top and said by Luna as it opens (a `{ text }` part, for
 * the voice render), and an animation from the round's own pieces, playing
 * round and round, or still on its point under Reduce Motion. What it shows is
 * never a question of the game's: the chair is only here and on the start page,
 * and the sentences are made up.
 */
const THE = 'the chair';
const spot = (place: Place) => ({ thing: DEMO_THING, place }) as const;
export const DEMO = q('A/art goat/n slept/v [behind/prep the/art gate/n].', 'where');
export const DEMO_HERE = 'The kite went up.';

/** What a preposition is: Mochi in three places, and the word that changes. */
const TOUR: readonly Place[] = ['under', 'on', 'behind'];
function WhatStage() {
  const frame = useLoop(TOUR.length, 1600);
  const place = TOUR[frame];
  return (
    <div className={styles.what} inert data-shot="howto-what" data-frame={frame} data-place={place}>
      <span className={styles.scene}>
        <Scene spot={spot(place)} />
      </span>
      <p className={styles.sentence}>
        <Where place={place} the={THE} />
      </p>
    </div>
  );
}

/** Levels 1 and 2: one that isn't it turns red, then the right one is found. */
const RIGHT: Place = 'under';
const THREE: readonly Place[] = ['on', RIGHT, 'behind'];
function PlaceStage({ level }: { level: 1 | 2 }) {
  // 0, 1: the three; 2, 3: "on" tapped, and it's wrong; 4, 5: the right one
  const frame = useLoop(6, 900);
  const state = (p: Place) => (p === 'on' && frame >= 2 ? 'wrong' : p === RIGHT && frame >= 4 ? 'right' : 'idle');
  return (
    <div className={level === 1 ? styles.look : styles.find} inert data-shot={`howto-level-${level}`} data-frame={frame}>
      {level === 1 ? (
        <span className={styles.scene}>
          <Scene spot={spot(RIGHT)} />
        </span>
      ) : (
        <p className={styles.sentence}>
          <Where place={RIGHT} the={THE} />
        </p>
      )}
      <div className={level === 1 ? styles.ways : styles.pictures}>
        {THREE.map(p => (
          <Choice key={p} kind={level === 1 ? 'phrase' : 'picture'} mark state={state(p)} className={level === 1 ? undefined : styles.picture}>
            {level === 1 ? (
              <Where place={p} the={THE} />
            ) : (
              <span className={styles.frame}>
                <Scene spot={spot(p)} />
              </span>
            )}
          </Choice>
        ))}
      </div>
    </div>
  );
}

/** Levels 3 and 4: the preposition is found, and at 4 its object after it. */
function WordsStage({ level }: { level: 3 | 4 }) {
  // level 3: 0: the words; 1, 2: "slept" tapped, and it's wrong; 3, 4: the preposition
  // level 4: 0: the words; 1, 2: the preposition, on to step 2; 3, 4: its object
  const frame = useLoop(5, 1100);
  const { words, prep, object } = DEMO;
  const foundPrep = frame >= (level === 3 ? 3 : 1);
  const foundObject = level === 4 && frame >= 3;
  const done = level === 3 ? foundPrep : foundObject;
  return (
    <div className={styles.find} inert data-shot={`howto-level-${level}`} data-frame={frame}>
      {level === 4 && <StepTracker steps={TWO_STEPS} at={foundObject ? 2 : foundPrep ? 1 : 0} data-shot="howto-steps" />}
      <TapWords
        words={words.map(({ word, after }, i) => {
          const isPrep = i === prep && foundPrep;
          const isObject = i === object && foundObject;
          const inPhrase = done && i > prep && i <= object;
          return {
            text: word + after,
            state: isPrep || inPhrase ? 'found' : level === 3 && i === 2 && frame >= 1 ? 'wrong' : 'idle',
            colour: isPrep ? 'blue' : isObject ? 'purple' : inPhrase ? 'soft' : undefined,
            caption: isPrep ? 'preposition' : isObject ? 'object' : undefined
          };
        })}
      />
    </div>
  );
}

/** Level 5: nothing comes after "up", so it isn't one here. */
function HereStage() {
  const frame = useLoop(4, 1200);
  return (
    <div className={styles.find} inert data-shot="howto-level-5" data-frame={frame}>
      <p className={styles.sentence}>
        {DEMO_HERE.slice(0, -3)}
        <PrepMark part="asked">up</PrepMark>.
      </p>
      <div className={styles.answers}>
        {HERE_ANSWERS.map(({ yes, name }) => (
          <Choice key={name} kind="phrase" mark state={!yes && frame >= 2 ? 'right' : 'idle'}>
            {name}
          </Choice>
        ))}
      </div>
    </div>
  );
}

/** Level 6: a preposition from another part of the story first, then the one that answers. */
export const [DEMO_STORY] = story('A/art goat/n ran/v [up/prep:where the/art path/n]. The/art goat/n slept/v [behind/prep:where the/art gate/n].', ['where the goat slept', 'behind']);
function StoryStage() {
  // 0, 1: the story; 2, 3: "up" tapped, and it's wrong; 4, 5: the right one
  const frame = useLoop(6, 1100);
  const { story: told, ask, phrase } = DEMO_STORY;
  const found = frame >= 4;
  return (
    <div className={styles.find} inert data-shot="howto-level-6" data-frame={frame}>
      <p className={styles.sentence}>{ask.text}</p>
      {told.sentences.map((part, s) => (
        <TapWords
          key={s}
          size="phrase"
          words={part.map(({ word, after }, at) => {
            const i = at + (s ? told.sentences[0].length : 0);
            const isPrep = found && i === phrase.prep;
            const inPhrase = found && i > phrase.prep && i <= phrase.object;
            return {
              text: word + after,
              state: isPrep || inPhrase ? 'found' : i === told.phrases[0].prep && frame >= 2 ? 'wrong' : 'idle',
              colour: isPrep ? 'blue' : inPhrase ? 'soft' : undefined
            };
          })}
        />
      ))}
    </div>
  );
}

/** Ten paw prints, and who was hiding: here they're always in a box. */
const FIRST_OUT = friendOf('waffles')!;
const FIRST_AT = 'box';
function PawsStage() {
  // 0 to 10: a paw print more; 11 to 16: someone comes up out of it
  const frame = useLoop(PAWS + 7, 420);
  const done = Math.min(frame, PAWS);
  const out = frame > PAWS;
  const hunt: Hunt = { size: PAWS, done: Array.from({ length: done }, () => ({ before: '', prep: '', after: '', first: true })), friends: [FIRST_OUT.id], hideouts: [FIRST_AT], asked: new Set() };
  return (
    <div className={styles.find} inert data-shot="howto-paws" data-frame={frame} data-done={done} data-out={out || undefined}>
      <Paws hunt={hunt} at={Math.min(done, PAWS - 1)} met={out} />
      <ComesOut at={FIRST_AT} friend={out ? FIRST_OUT : undefined} className={styles.hiding} />
      <strong className={styles.name}>{out ? `${FIRST_OUT.name} the ${FIRST_OUT.kind}!` : 'Who is hiding?'}</strong>
    </div>
  );
}

/** The club, filling up: some met, some still plain shapes. */
const SOME_FRIENDS = FRIENDS.slice(0, 5);
function ClubStage() {
  const frame = useLoop(SOME_FRIENDS.length, 1000);
  const met = frame + 1;
  return (
    <ul className={styles.club} inert data-shot="howto-club" data-frame={frame} data-met={met}>
      {SOME_FRIENDS.map((f, i) => (
        <ClubPlace key={f.id} friend={f} count={i < met ? 1 : 0} fresh={i === met - 1} />
      ))}
    </ul>
  );
}

const step = (id: string, line: { text: string }, stage: React.ReactNode): HowToStep => ({ id, line: line.text, stage });

const LEVEL_STEPS: Record<Level, HowToStep> = {
  1: step('level-1', { text: 'Look at the picture. Then tap the sentence that goes with it.' }, <PlaceStage level={1} />),
  2: step('level-2', { text: 'Read the sentence. Then tap the picture that goes with it.' }, <PlaceStage level={2} />),
  3: step('level-3', { text: 'Tap the preposition. A wrong word tells you what it does, and you can try again.' }, <WordsStage level={3} />),
  4: step('level-4', { text: 'This one has two steps. First tap the preposition, and then tap its object.' }, <WordsStage level={4} />),
  5: step('level-5', { text: 'Is the word in the box a preposition here? If nothing comes after it, it is not.' }, <HereStage />),
  6: step('level-6', { text: 'Read the little story. Then tap the preposition that answers the question.' }, <StoryStage />)
};

/** Every step there is, for the checks and the voice. */
export const MOCHI_HOW_TO: readonly HowToStep[] = [
  step('what', { text: 'A preposition is a small word that goes with a noun. It often tells where or when.' }, <WhatStage />),
  ...Object.values(LEVEL_STEPS),
  step('paws', { text: 'Every question leaves a paw print. After ten, a friend comes out of hiding!' }, <PawsStage />),
  step('club', { text: 'Your friends stay in the club. Can you meet all of them?' }, <ClubStage />)
];

/** The steps of a play: only the levels it has. */
export const howToFor = ({ levels }: Setup): readonly HowToStep[] =>
  MOCHI_HOW_TO.filter(({ id }) => !id.startsWith('level-') || levels.some(l => id === `level-${l}`));
