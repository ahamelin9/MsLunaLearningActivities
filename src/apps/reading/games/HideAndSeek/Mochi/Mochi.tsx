import React, { useMemo } from 'react';
import { sentenceOf, type Place, type Spot } from '@/data/hideAndSeek';
import { cx } from '@/utils/cx';
import type { FriendInfo } from '../friends';
import type { Hideout } from '../rounds';
import { friendArt } from './friendArt';
import { MOCHI, POSES } from './poses';
import { farmArt, friendShadow, hideoutArt, hidingPlace, sceneArt } from './scene';
import styles from './Mochi.module.scss';

// Our own drawings, the same every time, so each is drawn once.
const drawn = (art: string) => ({ __html: art });

/**
 * Mochi at one place of a thing, in its room (GAME-22c). It fills the width
 * it's given. `hidden`: in a round, where its label would be the answer; what
 * a screen reader hears there is only that it's a picture of Mochi.
 */
export const Scene: React.FC<{ spot: Spot; hidden?: boolean; className?: string }> = ({ spot, hidden, className }) => {
  const { thing, place } = spot;
  const drawing = useMemo(() => drawn(sceneArt({ thing, place })), [thing, place]);
  return (
    <svg
      className={cx(styles.picture, styles.scene, className)}
      viewBox="0 0 400 320"
      role="img"
      aria-label={hidden ? 'Mochi, hiding' : sentenceOf(spot)}
      data-shot="mochi-scene"
      data-thing={thing}
      data-place={place}
      dangerouslySetInnerHTML={drawing}
    />
  );
};

/** Mochi alone, in the pose for a place. */
export const Kitten: React.FC<{ pose?: Place; className?: string }> = ({ pose = 'front', className }) => {
  const drawing = useMemo(() => drawn(friendShadow() + POSES[pose].draw(MOCHI)), [pose]);
  return <svg className={cx(styles.picture, className)} viewBox="-66 -96 132 192" aria-hidden="true" dangerouslySetInnerHTML={drawing} />;
};

/** One of Mochi's friends (GAME-22g); `gone`: not met yet, a plain shape with no name said. */
export const Friend: React.FC<{ friend: FriendInfo; gone?: boolean; className?: string }> = ({ friend, gone, className }) => {
  const drawing = useMemo(() => drawn((gone ? '' : friendShadow()) + friendArt(friend.id)), [friend.id, gone]);
  return (
    <svg
      className={cx(styles.picture, gone && styles.gone, className)}
      viewBox="-66 -96 132 192"
      role={gone ? undefined : 'img'}
      aria-label={gone ? undefined : `${friend.name} the ${friend.kind}`}
      aria-hidden={gone || undefined}
      data-shot="mochi-friend"
      data-friend={friend.id}
      dangerouslySetInnerHTML={drawing}
    />
  );
};

/** Where a friend hides (GAME-22g): a bush, a box or a tent, nobody seen yet. */
export const HidingPlace: React.FC<{ at: Hideout; className?: string }> = ({ at, className }) => {
  const drawing = useMemo(() => drawn(hidingPlace(at)), [at]);
  return <svg className={cx(styles.picture, className)} viewBox="-90 -98 180 114" aria-hidden="true" data-shot="mochi-hideout" data-at={at} dangerouslySetInnerHTML={drawing} />;
};

/** The friends' farm, empty: it fills the box it's in, cut where that's another shape. */
export const Farm: React.FC<{ className?: string }> = ({ className }) => {
  const drawing = useMemo(() => drawn(farmArt()), []);
  return <svg className={className} width="100%" height="100%" viewBox="0 0 1200 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={drawing} />;
};

/** The same place, large and in its room; with a `friend`, they come up out of it. */
export const ComesOut: React.FC<{ at: Hideout; friend?: FriendInfo; className?: string }> = ({ at, friend, className }) => {
  const drawing = useMemo(() => drawn(hideoutArt(at, friend && friendArt(friend.id))), [at, friend]);
  return (
    <svg
      className={cx(styles.picture, styles.scene, className)}
      viewBox="60 0 280 312"
      role={friend && 'img'}
      aria-label={friend && `${friend.name} the ${friend.kind}`}
      aria-hidden={!friend || undefined}
      data-shot="mochi-comes-out"
      data-at={at}
      data-friend={friend?.id}
      dangerouslySetInnerHTML={drawing}
    />
  );
};
