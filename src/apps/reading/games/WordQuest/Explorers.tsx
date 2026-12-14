/**
 * Word Quest's "My Explorers" (GAME-12d), as hers, with the child's squishies
 * in place of her explorers (Alex, 2026-12-08): a button beside "Start the
 * trip!", wearing the explorer's face, opens a panel [it was in the header,
 * where Alex didn't see it: GAME-12e, 2026-12-11], "My Explorers · 2 of 18" (the squishies on this device's shelf),
 * how to pick one and win more, and the shelf's planks, the ones found in
 * their colours and the rest as the shelf shows them still to find. Tapping a
 * found one makes it the explorer that walks the trail, kept on the device.
 * Under each found one, the shelf's colour dots (GAME-12f, Alex: "It should
 * look just like the shelf"): a colour found tapped makes that squishy, in
 * it, the explorer. One colour a kind, shared with the shelf (`shelfColours`),
 * so a pick here shows on the Squishy Shelf too, and the other way round.
 * At the foot, that it's all kept here, and Start over: it asks first,
 * then puts Word Quest back as new, world 1 only and no stars; the squishies
 * stay [ours: hers takes the explorers too]. It's on the start screen only:
 * mid-trip, or at a trip's end before Try again, Start over would leave a
 * trip in a world that has just closed.
 * Kit only: ChunkyButton, Modal, a still Squishy, and the shelf's own ShelfRows.
 */

import React, { useState } from 'react';
import { ChunkyButton, Modal, Squishy } from '@/components/kit';
import { soundManager } from '@/utils/audio';
import { storageService } from '@/utils/storage';
import { ShelfRows } from '../../engine/ShelfRows/ShelfRows';
import { SQUISHY_KINDS, kindsFound } from '../../engine/squishies';
import { FIRST_EXPLORER, pickExplorer, startOver } from './quest';
import { useQuest } from './useQuest';
import styles from './Explorers.module.scss';

export const Explorers: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const { owned, chosen, explorer } = useQuest();
  const found = kindsFound(owned);
  const close = () => {
    setOpen(false);
    setAsking(false);
  };

  return (
    <>
      <ChunkyButton
        className={styles.button}
        data-shot="quest-explorers"
        onClick={() => {
          soundManager.playLetterTap();
          setOpen(true);
        }}
      >
        {/* the explorer's face, as it stands on the trail; the words say what the button is */}
        <span className={styles.face} data-shot="quest-explorers-face">
          <Squishy kind={explorer.kind} colour={explorer.colour} size={64} fit still />
        </span>
        My Explorers
      </ChunkyButton>
      <Modal
        open={open}
        onClose={close}
        title={
          <>
            My Explorers · <span data-shot="quest-explorers-count">{found} of {SQUISHY_KINDS.length}</span>
          </>
        }
        className={styles.panel}
        data-shot="quest-explorers-panel"
      >
        <p className={styles.note}>
          {found
            ? 'Tap a squishy you’ve found to take it on your trips. A trip with 2 or 3 stars wins a new one!'
            : `A trip with 2 or 3 stars wins a squishy to take on your trips. Until then, the ${FIRST_EXPLORER.name} explores.`}
        </p>
        <div className={styles.shelf}>
          <ShelfRows
            owned={owned}
            chosen={chosen}
            size={64}
            allPlanks
            picked={explorer === FIRST_EXPLORER ? undefined : explorer.kind}
            pickedLabel="Explorer"
            dots
            // a colour found tapped: that squishy, in it, explores, and the shelf shows it too (GAME-12f)
            onChoose={(def, colour) => {
              soundManager.playPop();
              storageService.setShelfColour(def.kind, colour);
              pickExplorer(def.kind);
            }}
            onTap={(def, has) => {
              if (!has) return;
              soundManager.playPop();
              pickExplorer(def.kind);
            }}
          />
        </div>
        <div className={styles.over} data-shot="quest-start-over">
          {asking ? (
            <>
              <p className={styles.ask}>Remove all stars and worlds?</p>
              <span className={styles.buttons}>
                <ChunkyButton
                  data-shot="quest-start-over-yes"
                  onClick={() => {
                    soundManager.playLetterTap();
                    startOver();
                    close();
                  }}
                >
                  Yes, start over
                </ChunkyButton>
                <ChunkyButton variant="action" data-shot="quest-start-over-keep" onClick={() => setAsking(false)}>
                  Keep them
                </ChunkyButton>
              </span>
            </>
          ) : (
            <>
              <p className={styles.note}>Your squishies and stars are kept on this device.</p>
              <ChunkyButton variant="quiet" icon="replay" data-shot="quest-start-over-ask" onClick={() => setAsking(true)}>
                Start over
              </ChunkyButton>
            </>
          )}
        </div>
      </Modal>
    </>
  );
};
