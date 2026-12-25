import React, { useEffect, useState } from 'react';
import { storageService } from '@/utils/storage';
import { soundManager } from '@/utils/audio';
import { dataState } from '@/utils/cx';
import { ChunkyButton, Modal } from '@/components/kit';
import type { Season } from '../shared/seasons';
import { caseShown } from './save';
import { Treat } from './Treat/Treat';
import { TREATS, treatOf, type Case, type TreatInfo } from './treats';
import styles from './BakeryCase.module.scss';

const SEASONS: readonly { season: Season; name: string }[] = [
  { season: 'spring', name: 'Spring' },
  { season: 'summer', name: 'Summer' },
  { season: 'fall', name: 'Fall' },
  { season: 'winter', name: 'Winter' }
];
/** How many of the newest treats its button shows, and the shop front's shelf. */
const ON_THE_BUTTON = 5;
const IN_FRONT = 6;

/** The case, kept current as it changes (a batch, Unlock all, the reset). */
function useCase(): Case {
  const [inCase, setInCase] = useState(caseShown);
  useEffect(() => storageService.subscribe(() => setInCase(caseShown())), []);
  return inCase;
}

/**
 * One place on a shelf: the treat with its name, how many when there's more
 * than one, or a plain shape. `fresh`: it has just come out of the oven.
 * `front`: on the shop front's shelf, which is one button.
 */
export const Spot: React.FC<{ treat: TreatInfo; count: number; fresh?: boolean; front?: boolean }> = ({ treat, count, fresh, front }) => {
  const Place = front ? 'span' : 'li';
  return (
  <Place className={styles.spot} data-state={dataState(fresh && 'fresh')} data-shot={front ? 'front-treat' : 'case-treat'} data-treat={treat.id} data-baked={count > 0 || undefined}>
    <span className={styles.art}>
      <Treat treat={treat} gone={count === 0} />
      {count > 1 && (
        <span className={styles.count} data-shot="case-count">
          ×{count}
        </span>
      )}
    </span>
    <span className={styles.name}>
      <span className={styles.words}>{count > 0 ? treat.name : treat.season ? `Bakes in ${treat.season}` : '?'}</span>
    </span>
  </Place>
  );
};

/**
 * The bakery case (GAME-23f): "Bakery case · 7 of 36" with the newest treats,
 * the button that opens it. `front`: in the shop front, under the awning, as
 * Alex picked for the start page (GAME-23h): a shelf of the six newest, always
 * one row, however many are baked. Inside, a shelf for the treats that bake all year
 * and one for each season, as on the look page: a treat that's been baked shows
 * its picture and name, one still to bake is a plain shape.
 */
export const BakeryCase: React.FC<{ front?: boolean }> = ({ front }) => {
  const inCase = useCase();
  const [open, setOpen] = useState(false);
  const baked = Object.keys(inCase);
  const howMany = `${baked.length} of ${TREATS.length}`;
  const count = `Bakery case · ${howMany}`;
  const newest = baked.reverse().map(id => treatOf(id)!);
  const toBake = TREATS.filter(t => !t.season && !inCase[t.id]);
  const opens = {
    'data-shot': 'bakery-case',
    'aria-label': `${count}. See your bakery case.`,
    onClick: () => {
      soundManager.playPop();
      setOpen(true);
    }
  };
  const shelf = (treats: readonly TreatInfo[]) => treats.map(t => <Spot key={t.id} treat={t} count={inCase[t.id] ?? 0} />);

  return (
    <>
      {front ? (
        <button type="button" className={styles.front} {...opens}>
          <span className={styles.sign}>
            Bakery case
            <span className={styles.howMany}>{howMany}</span>
          </span>
          <span className={styles.window} aria-hidden="true">
            {[...newest, ...toBake].slice(0, IN_FRONT).map(t => (
              <Spot key={t.id} treat={t} count={inCase[t.id] ?? 0} front />
            ))}
          </span>
          <span className={styles.sign}>
            <span className={styles.seeAll}>See all</span>
          </span>
        </button>
      ) : (
        <ChunkyButton className={styles.strip} {...opens}>
          {count}
          <span className={styles.newest} aria-hidden="true">
            {newest.slice(0, ON_THE_BUTTON).map(t => (
              <span key={t.id} className={styles.mini}>
                <Treat treat={t} />
              </span>
            ))}
          </span>
        </ChunkyButton>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={count} className={styles.panel} data-shot="bakery-case-panel">
        <p className={styles.note}>Every 5 sentences bake a treat. Your case is kept on this device.</p>
        <div className={styles.case}>
          <section>
            <h3 className={styles.label}>All year</h3>
            <ul className={styles.shelf}>{shelf(TREATS.filter(t => !t.season))}</ul>
          </section>
          <div className={styles.seasons}>
            {SEASONS.map(({ season, name }) => (
              <section key={season}>
                <h3 className={styles.label}>{name}</h3>
                <ul className={styles.shelf}>{shelf(TREATS.filter(t => t.season === season))}</ul>
              </section>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
};
