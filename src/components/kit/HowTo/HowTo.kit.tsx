// HowTo on the Kit page (GAME-18a): three steps with plain stages, opened on
// the opening page (GAME-20), the first (no Back), the second (the bar filled to it) and the last
// ("Let's play!"); its buttons work here, and nothing is said.

import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { HowTo, type HowToStep } from './HowTo';

// a step's stage here is a big emoji; a game's is its own pieces, moving
const STAGE = { font: 'var(--text-answer-letter)' };
// the size of a game's stage, a little smaller
const FRAME = { width: 'calc(var(--space-16) * 10)', height: 'calc(var(--space-16) * 6)' };

const STEPS: HowToStep[] = [
  { id: 'one', line: 'A question comes. Read it, and tap the right answer.', stage: <span style={STAGE}>❓</span> },
  { id: 'two', line: 'Get it right, and your boat moves ahead 1 space.', stage: <span style={STAGE}>⛵</span> },
  { id: 'three', line: 'The first boat to reach the flag wins the race!', stage: <span style={STAGE}>🏁</span> }
];

export default function HowToKit() {
  return (
    <Specimens title="Steps (tap the bar, Back, Next)" on="card">
      <Specimen label="the opening page">
        <div style={FRAME} data-shot="kit-howto-opening">
          <HowTo steps={STEPS} opening={{ line: 'Let’s learn how to play first!', picture: '⛵' }} onSay={() => {}} onDone={() => {}} />
        </div>
      </Specimen>
      {[0, 1, 2].map(at => (
        <Specimen key={at} label={at === 0 ? 'the first step' : at === 1 ? 'a step on' : 'the last step'}>
          <div style={FRAME} data-shot={`kit-howto-${at}`}>
            <HowTo steps={STEPS} at={at} onSay={() => {}} onDone={() => {}} />
          </div>
        </Specimen>
      ))}
    </Specimens>
  );
}
