// PopUp on the Kit page (GAME-13f): a pop-up at the top of a box as a game
// holds it, with art and without, and one that stays until replayed so its
// look can be checked. Pop again replays them.

import { useState } from 'react';
import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { ChunkyButton } from '../ChunkyButton/ChunkyButton';
import { Icon } from '../Icon/Icon';
import { PopUp } from './PopUp';

/** Long enough to look at it on the Kit page. */
const KIT_STAY_MS = 600000;

export default function PopUpKit() {
  const [round, setRound] = useState(0);
  return (
    <Specimens title="In a game's box (the shown pair stays; the last goes after 2.5 s, as in a game)" on="card">
      <Specimen label="with art" frame>
        <PopUp key={round} art={<Icon name="star" />} stay={KIT_STAY_MS} data-shot="kit-popup">+2 tickets!</PopUp>
      </Specimen>
      <Specimen label="words alone" frame>
        <PopUp key={round} stay={KIT_STAY_MS} data-shot="kit-popup-words">A new car for your class train!</PopUp>
      </Specimen>
      <Specimen label="lost: the try-again red (GAME-14)" frame>
        <PopUp key={round} tone="lost" stay={KIT_STAY_MS} data-shot="kit-popup-lost">Whirlpool! Back 1 space.</PopUp>
      </Specimen>
      <Specimen label="at the bottom of its box (GAME-14)" frame>
        <PopUp key={round} at="bottom" stay={KIT_STAY_MS} data-shot="kit-popup-bottom">Hot streak! +2 spaces!</PopUp>
      </Specimen>
      <Specimen label="as in a game: pops, stays, goes" frame>
        <PopUp key={round} art={<Icon name="star" />} data-shot="kit-popup-game">+1 ticket!</PopUp>
      </Specimen>
      <Specimen label="replay">
        <ChunkyButton variant="quiet" icon="replay" onClick={() => setRound(r => r + 1)}>Pop again</ChunkyButton>
      </Specimen>
    </Specimens>
  );
}
