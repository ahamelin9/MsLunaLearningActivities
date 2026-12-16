// Highlight on the Kit page (DES-38): plain, one word marked, two words, a
// word inside a longer one, and a search box to try it.

import { useState } from 'react';
import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { TextField } from '../TextField/TextField';
import { Highlight } from './Highlight';
import { searchWords } from './search';

const LINE = 'Students pick, add and fix commas in lists of three or more, and leave them out of lists of two.';

function TryIt() {
  const [query, setQuery] = useState('lists comma');
  return (
    <div>
      <TextField label="Search" enterKeyHint="search" value={query} onChange={e => setQuery(e.target.value)} />
      <p data-shot="kit-mark-try">
        <Highlight text={LINE} find={searchWords(query)} />
      </p>
    </div>
  );
}

export default function HighlightKit() {
  return (
    <Specimens title="States (type in the last one)" on="card">
      <Specimen label="nothing searched">
        <p data-shot="kit-mark-plain">
          <Highlight text={LINE} find={[]} />
        </p>
      </Specimen>
      <Specimen label="one word: “lists”">
        <p data-shot="kit-mark-one">
          <Highlight text={LINE} find={['lists']} />
        </p>
      </Specimen>
      <Specimen label="two words, any case: “COMMAS two”">
        <p data-shot="kit-mark-two">
          <Highlight text={LINE} find={searchWords('COMMAS two')} />
        </p>
      </Specimen>
      <Specimen label="inside a word: “ix”">
        <p data-shot="kit-mark-inside">
          <Highlight text={LINE} find={['ix']} />
        </p>
      </Specimen>
      <Specimen label="type to search">
        <TryIt />
      </Specimen>
    </Specimens>
  );
}
