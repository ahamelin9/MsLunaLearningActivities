import React, { useEffect, useState } from 'react';
import { storageService } from '@/utils/storage';
import { soundManager } from '@/utils/audio';
import { dataState } from '@/utils/cx';
import { Chip, ChunkyButton, Modal } from '@/components/kit';
import type { Season } from '../shared/seasons';
import { FRIENDS, friendOf, type Club, type FriendInfo } from './friends';
import { Farm, Friend } from './Mochi/Mochi';
import { clubShown } from './save';
import styles from './FriendClub.module.scss';

const SEASON_NAMES: Record<Season, string> = { spring: 'Spring only', summer: 'Summer only', fall: 'Fall only', winter: 'Winter only' };
/** How many of the newest friends its button shows. */
const ON_THE_BUTTON = 5;
/** How many stand on the farm: the newest, then shapes of some still to meet. A phone shows six. */
const ON_THE_FARM = 8;

/** The club, kept current as it changes (someone new, Unlock all, the reset). */
function useClub(): Club {
  const [club, setClub] = useState(clubShown);
  useEffect(() => storageService.subscribe(() => setClub(clubShown())), []);
  return club;
}

/**
 * One friend's place in the club: drawn with its name, how rare it is and how
 * many times it has come, or a plain shape. `fresh`: it has only just come out.
 */
export const ClubPlace: React.FC<{ friend: FriendInfo; count: number; fresh?: boolean }> = ({ friend, count, fresh }) => (
  <li className={styles.place} data-state={dataState(fresh && 'fresh')} data-shot="club-friend" data-friend={friend.id} data-met={count > 0 || undefined}>
    <span className={styles.art}>
      <Friend friend={friend} gone={count === 0} />
      {count > 1 && (
        <span className={styles.count} data-shot="club-count">
          ×{count}
        </span>
      )}
    </span>
    <span className={styles.name}>{count > 0 ? friend.name : '?'}</span>
    {count > 0 && friend.rare && <Chip variant={friend.rare === 'super' ? 'super-rare' : 'rare'}>{friend.rare === 'super' ? 'Super rare' : 'Rare'}</Chip>}
    {friend.season && <span className={styles.season}>{SEASON_NAMES[friend.season]}</span>}
  </li>
);

/**
 * Mochi's friends (GAME-22g), a club of their own as the bakery has its case
 * (Alex, 2026-12-25): "Mochi's friends · 3 of 20" with the newest ones, the
 * button that opens it. Inside, all twenty: one met shows its picture and
 * name, one still to meet is a plain shape. `farm`, for the start page: the
 * button is a little farm, where the newest live (Alex, 2026-12-29), and a
 * line under it says how to get one (the teacher, GAME-24).
 */
export const FriendClub: React.FC<{ farm?: boolean }> = ({ farm }) => {
  const club = useClub();
  const [open, setOpen] = useState(false);
  const met = Object.keys(club);
  const howMany = `${met.length} of ${FRIENDS.length}`;
  const title = `Mochi’s friends · ${howMany}`;
  const newest = met.reverse().map(id => friendOf(id)!);
  const toMeet = FRIENDS.filter(f => !f.season && !club[f.id]);
  const opens = {
    'data-shot': 'mochi-club',
    'aria-label': `${title}. See them all.`,
    onClick: () => {
      soundManager.playPop();
      setOpen(true);
    }
  };

  return (
    <>
      {farm ? (
        <div className={styles.withHow}>
          <button type="button" className={styles.farm} {...opens}>
            <Farm className={styles.field} />
            <span className={styles.sign}>
              Mochi’s friends
              <span className={styles.howMany}>{howMany}</span>
            </span>
            <span className={styles.yard} aria-hidden="true">
              {[...newest, ...toMeet].slice(0, ON_THE_FARM).map(f => (
                <span key={f.id} className={styles.stands} data-state={dataState(!club[f.id] && 'waiting')} data-shot="farm-friend" data-friend={f.id}>
                  <Friend friend={f} gone={!club[f.id]} />
                </span>
              ))}
            </span>
            <span className={styles.seeAll}>See all</span>
          </button>
          <p className={styles.how} data-shot="farm-how">
            Finish 10 questions to unlock a friend!
          </p>
        </div>
      ) : (
        <ChunkyButton size={64} className={styles.strip} {...opens}>
          {title}
          {newest.length > 0 && (
            <span className={styles.newest} aria-hidden="true">
              {newest.slice(0, ON_THE_BUTTON).map(f => (
                <span key={f.id} className={styles.mini}>
                  <Friend friend={f} />
                </span>
              ))}
            </span>
          )}
        </ChunkyButton>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={title} className={styles.panel} data-shot="mochi-club-panel">
        <p className={styles.note}>Every 10 questions, a friend comes out of hiding. Your friends are kept on this device.</p>
        <ul className={styles.club}>
          {FRIENDS.map(f => (
            <ClubPlace key={f.id} friend={f} count={club[f.id] ?? 0} />
          ))}
        </ul>
      </Modal>
    </>
  );
};
