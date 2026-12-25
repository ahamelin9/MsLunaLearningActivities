import React, { useMemo, useRef, useState } from 'react';
import type { GameApi } from '../../engine/types';
import { soundManager } from '@/utils/audio';
import { motionMs } from '@/utils/motion';
import { pronunciation } from '@/utils/pronunciation';
import { Belt, Counter, Place, WordCookie, cookieSize } from './Bakery';
import {
  CAPITAL_ASK,
  END_ASK,
  HEARD_FIRST,
  HOW_ENDS,
  I_IS_CAPITAL,
  LISTEN_AGAIN,
  NOT_FIRST,
  PUT_IN_ORDER,
  SOUNDS_RIGHT,
  STARTS_WITH_CAPITAL,
  TAP_CAPITAL,
  WRONG_END
} from './lines';
import { WORD_MS, readWords } from './readWords';
import { howFar, rightOrders, type EndMark, type Mistake, type Order, type Round } from './rounds';
import { SentenceBaked, Shop, bakeSentence, type Said } from './Shop';
import type { FixStep } from './Tracker';
import { useGlide } from './useGlide';
import { useHop } from './useHop';
import { useLater } from './useLater';
import { useOpening } from './useOpening';

/** The last cookie lands before the belt is checked. */
const LANDS_MS = 650;
/** Good news stays on screen this long before the next step's line. */
const GOOD_NEWS_MS = 1100;
/** The capital step's line has the stage to itself: longer the first time. */
const ALONE_MS = { first: 1900, again: 1100 };
/** Why "I" needs no capital step takes longer to read. */
const WHY_I_MS = 3200;

/**
 * Where a round is. Build it goes from the words straight to solved; Build &
 * fix has, between them, the words' good news ("ordered"), the capital step
 * with its line alone and then its cookies hopping, the letter growing, and
 * the end mark.
 */
type Phase = 'words' | 'ordered' | 'alone' | 'capital' | 'growing' | 'end' | 'solved';
const STEP_AT: Record<Phase, FixStep> = { words: 0, ordered: 1, alone: 1, capital: 1, growing: 1, end: 2, solved: 3 };
const END_MARKS: readonly { mark: EndMark; name: string }[] = [
  { mark: '.', name: 'Period' },
  { mark: '?', name: 'Question mark' }
];

/** What a miss in a step is about, named in its colour (GAME-23h). */
const ABOUT: Partial<Record<Phase, Mistake>> = { capital: 'capital', end: 'end' };

const TO_DO: Record<Phase, Said> = {
  words: { text: PUT_IN_ORDER.text },
  ordered: { tone: 'right', text: 'Yes! The words are in order.' },
  alone: { text: CAPITAL_ASK },
  capital: { text: CAPITAL_ASK },
  growing: { tone: 'right', text: 'Now it starts with a capital!' },
  end: { text: END_ASK, more: 'Does it tell, or does it ask?' },
  solved: { tone: 'right', text: 'You built it!' }
};
/** The third miss lights the answer, and the line says so (FB-2). */
const LIT: Partial<Record<Phase, string>> = {
  words: 'The next word is glowing. Tap it!',
  capital: 'The first word is glowing. Tap it!',
  end: 'The right one is glowing. Tap it!'
};

/** What the belt says after a miss, by how many of its first words are right. */
const howManyRight = (upTo: number, fix: boolean) => {
  if (upTo === 0) return fix ? 'The first word isn’t right yet. Try again.' : 'The first word starts with a capital letter.';
  return `The first ${upTo === 1 ? 'word is' : `${upTo} words are`} right. Try the next one again.`;
};

/**
 * Build it (GAME-23c) and Build & fix (GAME-23d), two of the bakery's ways to
 * play. Luna reads the sentence, and its word cookies go on the belt in order.
 * A full belt is checked, never one still filling. After a miss she reads the
 * child's own order back and asks if it sounds right; the words that are right
 * stay and the rest go back.
 *
 * In Build it the first word has its capital and the end mark is on the belt.
 * In Build & fix they're the child's to put back, each a step of its own with
 * its own three misses: the word that needs the capital, every cookie hopping
 * in turn so none is given away, then a period or a question mark. Any miss in
 * any step costs the sentence its star. The third miss in a step lights the
 * answer (FB-2). Solved, the sentence stays until "Next sentence".
 */
export const BuildIt: React.FC<{ round: Round; api: GameApi }> = ({ round, api }) => {
  const { sentence, cookies, way } = round;
  const fix = way === 'fix';
  const root = useRef<HTMLDivElement>(null);
  const glide = useGlide(root);
  const later = useLater();
  const touch = useOpening(api, sentence.text, PUT_IN_ORDER);
  const orders = useMemo(() => rightOrders(sentence, way), [sentence, way]);
  const size = useMemo(() => cookieSize(cookies.map(c => c.word)), [cookies]);

  const [phase, setPhase] = useState<Phase>('words');
  const [belt, setBelt] = useState<string[]>([]);
  // the last cookie is landing, or the belt is being read back
  const [checking, setChecking] = useState(false);
  const [upTo, setUpTo] = useState(0);
  const [reading, setReading] = useState(-1);
  // what the line says over the phase's own: a miss, or good news for a while
  const [note, setNote] = useState<Said | null>(null);
  // from a step's third miss, its answer glows (FB-2)
  const [shown, setShown] = useState(false);
  // the order on the belt once it's right, which has an end mark of its own
  const [built, setBuilt] = useState<Order>(orders[0]);
  const [capped, setCapped] = useState(false);
  const [end, setEnd] = useState<EndMark | null>(null);

  const wordOf = (id: string) => cookies.find(c => c.id === id)?.word ?? '';
  const missed = (text: string) => setNote({ tone: 'missed', text });

  const solve = (order: Order) => {
    setNote(null);
    setShown(false);
    setPhase('solved');
    bakeSentence(round, api, order.text);
  };

  /** Build & fix's next step: its countdown and its misses start afresh. */
  const nextStep = (phase: Phase, luna: string) => {
    setNote(null);
    setShown(false);
    setPhase(phase);
    api.tick({ fresh: true, lunaLine: luna });
  };

  const wordsAreRight = (order: Order) => {
    setBuilt(order);
    setChecking(false);
    if (!fix) {
      solve(order);
      return;
    }
    if (order.words[0] === 'I') {
      nextStep('end', I_IS_CAPITAL.text);
      setNote({ tone: 'right', text: '“I” is always a capital letter, so this step is done!' });
      later(() => setNote(now => (now?.tone === 'right' ? null : now)), WHY_I_MS);
      return;
    }
    nextStep('ordered', TAP_CAPITAL.text);
    later(() => setPhase('alone'), GOOD_NEWS_MS);
    later(() => setPhase('capital'), GOOD_NEWS_MS + (api.ctx.roundIndex === 0 ? ALONE_MS.first : ALONE_MS.again));
  };

  const check = (ids: string[]) => {
    const words = ids.map(wordOf);
    const went = howFar(words, orders);
    if (went.right) {
      wordsAreRight(went.nearest);
      return;
    }
    setUpTo(went.upTo);
    api.answer({
      correct: false,
      saying: {
        run: done =>
          readWords(words, setReading, () => {
            // the words that are right stay on the belt, the rest go back
            glide(() => setBelt(ids.slice(0, went.upTo)));
            missed(howManyRight(went.upTo, fix));
            setChecking(false);
            done();
          }),
        atMost: words.length * WORD_MS
      },
      lunaLine: fix && went.upTo === 0 ? HEARD_FIRST.text : SOUNDS_RIGHT[Math.min(went.upTo, SOUNDS_RIGHT.length - 1)].text,
      hint: [LISTEN_AGAIN, { text: sentence.text }],
      reveal: () => setShown(true)
    });
  };

  // ---------- step 1: the words ----------
  const free = phase === 'words' && !api.locked && !checking;

  const place = (id: string) => {
    if (!free) return;
    touch();
    soundManager.playLetterSnap();
    pronunciation.speakWord(wordOf(id));
    const next = [...belt, id];
    glide(() => setBelt(next));
    if (next.length < cookies.length) return;
    setChecking(true);
    later(() => check(next), LANDS_MS);
  };

  const takeBack = (id: string) => {
    if (!free) return;
    soundManager.playPop();
    glide(() => setBelt(belt.filter(b => b !== id)));
  };

  // ---------- step 2: the capital ----------
  const tapCapital = (id: string) => {
    if (phase !== 'capital' || api.locked) return;
    if (id !== belt[0]) {
      missed(`Not “${wordOf(id)}”. It doesn’t start the sentence.`);
      api.answer({
        correct: false,
        say: [{ word: wordOf(id) }],
        lunaLine: NOT_FIRST.text,
        hint: [STARTS_WITH_CAPITAL],
        reveal: () => setShown(true)
      });
      return;
    }
    nextStep('growing', HOW_ENDS.text);
    // it's the capital by the time it's at its biggest
    later(() => setCapped(true), motionMs('celebrate') * 0.45);
    later(() => setPhase('end'), GOOD_NEWS_MS);
  };

  // ---------- step 3: the end mark ----------
  const tapEnd = (mark: EndMark) => {
    if (phase !== 'end' || api.locked) return;
    if (mark !== built.end) {
      missed(mark === '?' ? 'A question mark is for asking. Listen again.' : 'A period is for telling. Listen again.');
      api.answer({
        correct: false,
        lunaLine: WRONG_END[mark].text,
        hint: [LISTEN_AGAIN, { text: built.text }],
        reveal: () => setShown(true)
      });
      return;
    }
    soundManager.playLetterSnap();
    glide(() => setEnd(mark));
    solve(built);
  };

  const solved = phase === 'solved';
  const hopping = useHop(phase === 'capital' && !api.locked && !shown, belt.length);
  // the word that glows after the third miss: the next one of the order nearest what's on the belt
  const nextWord = shown && phase === 'words' && !checking ? howFar(belt.map(wordOf), orders).nearest.words[belt.length] : undefined;
  const glowing = nextWord && cookies.find(c => c.word === nextWord && !belt.includes(c.id))?.id;

  const now: Said = shown && LIT[phase] && !checking ? { tone: 'missed', text: LIT[phase]! } : note && !checking ? note : TO_DO[phase];
  const said: Said = now.tone === 'missed' ? { ...now, part: ABOUT[phase] } : now;

  const onBelt = (i: number) => {
    if (reading === i) return 'reading';
    if (solved || phase === 'ordered') return 'right';
    if (checking && reading >= 0 && i >= upTo) return 'wrong';
    if (phase === 'capital' && shown && i === 0) return 'revealed';
    return hopping === i ? 'hop' : undefined;
  };

  return (
    <Shop
      round={round}
      api={api}
      said={said}
      // once the words are in, what they say in that order
      hear={phase === 'words' ? sentence.text : built.text}
      onHear={touch}
      step={fix ? STEP_AT[phase] : undefined}
      alone={phase === 'alone'}
      wide={size.wide}
      narrow={size.narrow}
      rootRef={root}
    >
      <Belt right={solved}>
        {belt.map((id, i) => (
          <WordCookie
            key={id}
            id={id}
            onClick={phase === 'words' ? () => takeBack(id) : phase === 'capital' ? () => tapCapital(id) : undefined}
            label={phase === 'words' ? `${wordOf(id)}, tap to take it back` : undefined}
            state={onBelt(i)}
            first={fix && i === 0 && (phase === 'growing' ? (capped ? 'grown' : 'growing') : capped ? 'capital' : undefined)}
          >
            {wordOf(id)}
          </WordCookie>
        ))}
        {(!fix || end) && (
          <WordCookie id={fix ? `end-${end}` : 'end'} mark state={solved ? 'right' : undefined}>
            {built.end}
          </WordCookie>
        )}
      </Belt>

      <Counter>
        {solved ? (
          <SentenceBaked round={round} api={api} />
        ) : phase === 'words' ? (
          cookies.map(c => (
            <Place key={c.id} word={c.word}>
              {!belt.includes(c.id) && (
                <WordCookie id={c.id} onClick={() => place(c.id)} state={glowing === c.id ? 'revealed' : undefined}>
                  {c.word}
                </WordCookie>
              )}
            </Place>
          ))
        ) : (
          phase === 'end' &&
          END_MARKS.map(({ mark, name }) => (
            <WordCookie
              key={mark}
              id={`end-${mark}`}
              mark
              label={name}
              onClick={() => tapEnd(mark)}
              state={shown && mark === built.end ? 'revealed' : undefined}
            >
              {mark}
            </WordCookie>
          ))
        )}
      </Counter>
    </Shop>
  );
};
