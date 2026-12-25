import { useEffect, useState } from 'react';
import { motionMs } from '@/utils/motion';

/** How long each cookie's turn lasts when nothing may hop: long enough to see its ring. */
const RING_MS = 900;
/** A breath between two hops. */
const BETWEEN_MS = 120;

/**
 * The capital step's cookies hop in turn (GAME-23d, Alex's pick): which one is
 * up now, first to last, a pause, and round again, while `on`. Every one takes
 * its turn, so they all look tappable and none is given away. Under Reduce
 * Motion the turn is a ring instead (Bakery.module.scss).
 */
export function useHop(on: boolean, count: number): number {
  const [turn, setTurn] = useState(-1);
  useEffect(() => {
    if (!on) return;
    let i = 0;
    const go = () => {
      setTurn(i < count ? i : -1);
      i = (i + 1) % (count + 1);
    };
    const first = window.setTimeout(go, 0);
    const id = window.setInterval(go, (motionMs('enter') || RING_MS) + BETWEEN_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [on, count]);
  return on ? turn : -1;
}
