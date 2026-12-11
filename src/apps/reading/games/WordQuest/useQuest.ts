// Word Quest's save and the squishy shelf as a screen sees them (GAME-12d),
// kept current as they change: a world or an explorer picked, Start over in
// My Explorers, a squishy won. The start screen, the map and the panel all
// read it, so a change in one shows in the others at once.

import { useEffect, useState } from 'react';
import { storageService } from '@/utils/storage';
import { shelfShown } from '../../engine/squishies';
import { WORD_QUEST_ID, explorerOf, saveOf, type Explorer, type QuestSave } from './quest';

export interface QuestView {
  save: QuestSave;
  /** the squishies on the shelf, as saved ("kind:colour") */
  owned: string[];
  /** the colour each kind shows, picked on the shelf (DES-37) */
  chosen: Record<string, string>;
  /** who walks the trail */
  explorer: Explorer;
}

const read = (): QuestView => {
  const progress = storageService.getProgress();
  const save = saveOf(progress.gameSetups[WORD_QUEST_ID]);
  // with "Unlock all" on, every squishy can explore (OPS-17)
  const owned = shelfShown(progress);
  return { save, owned, chosen: progress.shelfColours, explorer: explorerOf(save, owned, progress.shelfColours) };
};

export function useQuest(): QuestView {
  const [view, setView] = useState(read);
  useEffect(() => storageService.subscribe(() => setView(read())), []);
  return view;
}
