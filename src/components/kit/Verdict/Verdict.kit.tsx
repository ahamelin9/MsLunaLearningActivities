// Verdict on the Kit page (GAME-14): an answer's words, right and missed, as
// Boat Race and Word Quest show them.

import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { Verdict } from './Verdict';

export default function VerdictKit() {
  return (
    <Specimens title="How an answer went, where the answer is" on="card">
      <Specimen label="right">
        <Verdict tone="right" data-shot="kit-verdict-right">Right the first time!</Verdict>
      </Specimen>
      <Specimen label="missed">
        <Verdict tone="missed" data-shot="kit-verdict-missed">Not quite. Try once more!</Verdict>
      </Specimen>
      <Specimen label="right, naming the answer once it's in">
        <Verdict tone="right">Yes! “funny” is an adjective. Your explorer walks on!</Verdict>
      </Specimen>
    </Specimens>
  );
}
