// KeyTable on the Kit page (GAME-17): rows as Boat Race draws its things,
// idle, held pressed and being heard, and a table to tap (each tap marks its
// row as heard; on the Kit page nobody speaks).

import { useState } from 'react';
import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { KeyTable, type KeyItem } from './KeyTable';

const ITEMS: KeyItem[] = [
  { id: 'star', picture: '⭐', name: 'Star', line: 'Land on a star, and your boat zooms ahead 2 spaces.' },
  { id: 'boost', picture: '+2', name: 'Boost', line: 'A boost moves your boat ahead 2 spaces.' },
  { id: 'shield', picture: '🛡️', name: 'Whirlpool Shield', line: 'A Whirlpool Shield keeps your boat safe from the next whirlpool.' }
];

// a thing that holds others: they sit under it, set in, with a label
const HOLDS: KeyItem[] = [
  {
    id: 'box',
    picture: '🎁',
    name: 'Mystery box',
    line: 'Land on a mystery box, and it opens a surprise.',
    inside: { label: 'Inside the mystery box', items: ITEMS.slice(1) }
  },
  ITEMS[0]
];

function TapOne() {
  const [hearing, setHearing] = useState<string | null>(null);
  return <KeyTable items={ITEMS} hearing={hearing} onHear={item => setHearing(item.id)} />;
}

export default function KeyTableKit() {
  return (
    <Specimens title="States (tap a row in the last)" on="card">
      <Specimen label="idle">
        <div data-shot="kit-key-idle">
          <KeyTable items={ITEMS.slice(0, 1)} onHear={() => {}} />
        </div>
      </Specimen>
      <Specimen label="pressed (held)">
        <div data-shot="kit-key-pressed">
          <KeyTable items={ITEMS.slice(1, 2)} onHear={() => {}} data-state="pressed" />
        </div>
      </Specimen>
      <Specimen label="being heard">
        <div data-shot="kit-key-hearing">
          <KeyTable items={ITEMS.slice(2)} hearing="shield" onHear={() => {}} />
        </div>
      </Specimen>
      <Specimen label="tap to hear">
        <div data-shot="kit-key-tap">
          <TapOne />
        </div>
      </Specimen>
      <Specimen label="a row that holds others">
        <div data-shot="kit-key-inside">
          <KeyTable items={HOLDS} onHear={() => {}} />
        </div>
      </Specimen>
    </Specimens>
  );
}
