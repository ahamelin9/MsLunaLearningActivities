import { useCallback, useEffect, useRef } from 'react';

/** `later(fn, ms)`: runs once the wait is over, unless the round has gone by then. */
export function useLater() {
  const waits = useRef<number[]>([]);
  useEffect(() => () => waits.current.forEach(id => window.clearTimeout(id)), []);
  return useCallback((fn: () => void, ms: number) => {
    waits.current.push(window.setTimeout(fn, ms));
  }, []);
}
