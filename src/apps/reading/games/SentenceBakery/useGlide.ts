import { useLayoutEffect, useRef, type RefObject } from 'react';
import { motionMs } from '@/utils/motion';

/**
 * Cookies glide to where they go next (GAME-23c): `glide(change)` notes where
 * every `data-cookie` under `root` is, makes the change, and moves each from
 * its old place to its new one. A cookie keeps its `data-cookie` when it moves
 * between the counter and the belt. Under Reduce Motion they're just there.
 */
export function useGlide(root: RefObject<HTMLElement | null>) {
  const from = useRef<Map<string, DOMRect> | null>(null);

  useLayoutEffect(() => {
    const was = from.current;
    from.current = null;
    const box = root.current;
    if (!was || !box) return;
    const duration = motionMs('emphasis');
    if (!duration) return;
    const easing = getComputedStyle(box).getPropertyValue('--ease-soft-spring').trim();
    box.querySelectorAll<HTMLElement>('[data-cookie]').forEach(el => {
      const old = was.get(el.dataset.cookie!);
      if (!old) return;
      const now = el.getBoundingClientRect();
      const x = old.left - now.left;
      const y = old.top - now.top;
      if (x || y) el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration, easing });
    });
  });

  return (change: () => void) => {
    const at = new Map<string, DOMRect>();
    root.current?.querySelectorAll<HTMLElement>('[data-cookie]').forEach(el => at.set(el.dataset.cookie!, el.getBoundingClientRect()));
    from.current = at;
    change();
  };
}
