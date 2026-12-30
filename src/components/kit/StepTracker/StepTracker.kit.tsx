// StepTracker on the Kit page (GAME-22e): each step of three, all done, and two
// steps without colours of their own.

import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { StepTracker, type TrackerStep } from './StepTracker';

const BAKERY: TrackerStep[] = [
  { name: 'Words', picture: '1 2 3' },
  { name: 'Capital', picture: 'a → A', colour: 'blue' },
  { name: 'End mark', picture: '. ?', colour: 'orange' }
];
const MOCHI: TrackerStep[] = [
  { name: 'Find the preposition', colour: 'blue' },
  { name: 'Find its object', colour: 'purple' }
];

export default function StepTrackerKit() {
  return (
    <>
      <Specimens title="three steps, as Sentence Bakery's Build & fix">
        {['step 1', 'step 2', 'step 3', 'all done'].map((label, at) => (
          <Specimen key={label} label={label}>
            <StepTracker steps={BAKERY} at={at} data-shot={`kit-tracker-3-${at}`} />
          </Specimen>
        ))}
      </Specimens>
      <Specimens title="two steps, their numbers as pictures, as Mochi's level 4">
        {['step 1', 'step 2', 'both done'].map((label, at) => (
          <Specimen key={label} label={label}>
            <StepTracker steps={MOCHI} at={at} data-shot={`kit-tracker-2-${at}`} />
          </Specimen>
        ))}
      </Specimens>
      <Specimens title="no colours of their own: the action fill">
        <Specimen label="step 1">
          <StepTracker steps={[{ name: 'Listen' }, { name: 'Tap' }]} at={0} data-shot="kit-tracker-plain" />
        </Specimen>
      </Specimens>
    </>
  );
}
