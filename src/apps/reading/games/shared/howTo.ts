import { useEffect, useState } from 'react';
import { isReducedMotion } from '@/utils/motion';

/**
 * A how-to step's animation (GAME-18a): frame 0, 1, … one every `ms`, round
 * and round while the step shows. Under Reduce Motion it holds still on its
 * last frame, where the step's point shows (the right answer green, the boat
 * moved).
 */
export function useLoop(frames: number, ms: number): number {
  const still = isReducedMotion();
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = window.setInterval(() => setFrame(f => (f + 1) % frames), ms);
    return () => window.clearInterval(id);
  }, [frames, ms, still]);
  return still ? frames - 1 : frame;
}
