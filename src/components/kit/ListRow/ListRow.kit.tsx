// ListRow on the Kit page (DES-38): idle, with a note, picked, held pressed,
// and a short list to pick from, all on a well as in the teacher's corner.

import { useState } from 'react';
import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { ListRow } from './ListRow';

const ROWS = [
  { icon: '⛵', label: 'Boat Race', note: '3rd & 4th' },
  { icon: '🧭', label: 'Word Quest', note: '3rd & 4th' },
  { icon: '🚂', label: 'Comma Train', note: '3rd & 4th' }
];

function PickOne() {
  const [picked, setPicked] = useState(0);
  return (
    <div data-shot="kit-list">
      {ROWS.map((row, i) => (
        <ListRow key={row.label} {...row} picked={picked === i} onClick={() => setPicked(i)} data-shot="kit-list-row" />
      ))}
    </div>
  );
}

export default function ListRowKit() {
  return (
    <Specimens title="States (pick one in the last)" on="well">
      <Specimen label="idle">
        <ListRow icon="⛵" label="Boat Race" data-shot="kit-row-idle" />
      </Specimen>
      <Specimen label="with a note">
        <ListRow icon="📗" label="Short a" note="Kindergarten · Lesson 3" data-shot="kit-row-note" />
      </Specimen>
      <Specimen label="picked">
        <ListRow icon="📗" label="Short a" note="Kindergarten · Lesson 3" picked data-shot="kit-row-picked" />
      </Specimen>
      <Specimen label="pressed (held)">
        <ListRow icon="⛵" label="Boat Race" data-state="pressed" data-shot="kit-row-pressed" />
      </Specimen>
      <Specimen label="pick one">
        <PickOne />
      </Specimen>
    </Specimens>
  );
}
