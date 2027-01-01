// TapWords on the Kit page (GAME-28): at rest, with a tile up in each state,
// and one to try: hover or press a word, tap "ran" wrong and "under" right.

import { useState } from 'react';
import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { TapWords, type TapWord } from './TapWords';

const SENTENCE = ['The', 'dog', 'ran', 'under', 'the', 'old', 'fence.'];
const withStates = (states: Record<number, Omit<TapWord, 'text'>>): TapWord[] => SENTENCE.map((text, i) => ({ text, ...states[i] }));

function TryIt() {
  const [picked, setPicked] = useState<number[]>([]);
  const words = withStates(Object.fromEntries(picked.map(i => [i, i === 3 ? { state: 'found', colour: 'blue', caption: 'preposition' } : { state: 'wrong' }])));
  return <TapWords words={words} onTap={i => setPicked(p => (p.includes(i) ? p.filter(x => x !== i) : [...p, i]))} data-shot="kit-tap-words" />;
}

export default function TapWordsKit() {
  return (
    <>
      <Specimens title="Try it: a tap picks a word, another lets it go">
        <TryIt />
      </Specimens>
      <Specimens title="word: a wrong one, and a phrase found">
        <TapWords words={withStates({ 2: { state: 'wrong' } })} />
        <TapWords
          words={withStates({
            0: { state: 'faded' },
            1: { state: 'faded' },
            2: { state: 'faded' },
            3: { state: 'found', colour: 'blue', caption: 'preposition' },
            4: { state: 'found', colour: 'soft' },
            5: { state: 'found', colour: 'soft' },
            6: { state: 'found', colour: 'purple', caption: 'object' }
          })}
        />
      </Specimens>
      <Specimens title="phrase: the reading type, for a few sentences">
        <Specimen label="revealed">
          <TapWords size="phrase" words={withStates({ 3: { state: 'revealed' } })} />
        </Specimen>
      </Specimens>
    </>
  );
}
