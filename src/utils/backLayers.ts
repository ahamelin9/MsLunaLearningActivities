// What the browser's Back undoes before it leaves a screen (DES-45), the last
// one added first: an open window, and in a game with how to play, the round
// and the steps before it. Whatever can be stepped back from lists itself
// here; src/navigation/history.ts keeps the browser's history in step. On a
// page with no navigation (the Kit page), nobody listens.

import { useEffect, useRef } from 'react';

interface LayerMoves {
  /** one press of Back */
  back: () => void;
  /** all of it at once: the browser went past every step of it */
  close: () => void;
}

interface Layer extends LayerMoves {
  /** how many times Back is pressed to be out of it */
  steps: number;
  /** the address it was added at */
  path: string;
  /** part of its screen, which goes with it; a window is closed instead */
  ofScreen: boolean;
}

const layers: Layer[] = [];
const listeners = new Set<() => void>();
const changed = () => listeners.forEach(tell => tell());
/** A screen on its way out is still drawn for a moment: only this address's count. */
const isHere = (layer: Layer) => layer.path === location.pathname;

export const stepsHere = (): number => layers.filter(isHere).reduce((sum, layer) => sum + layer.steps, 0);

export function stepBack() {
  layers.filter(isHere).at(-1)?.back();
}

export function closeAllHere() {
  for (const layer of layers.filter(isHere).reverse()) layer.close();
}

/** The browser left with a window open over the old screen. */
export function closeLeftBehind() {
  for (const layer of layers.filter(l => !isHere(l) && !l.ofScreen)) layer.close();
}

export function onLayersChange(tell: () => void): () => void {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
}

/** Lists what Back undoes here, while it has any steps. */
export function useBackLayer(steps: number, moves: LayerMoves, ofScreen = false) {
  const latest = useRef(moves);
  useEffect(() => {
    latest.current = moves;
  });
  useEffect(() => {
    if (steps === 0) return;
    const layer: Layer = {
      steps,
      ofScreen,
      path: location.pathname,
      back: () => latest.current.back(),
      close: () => latest.current.close()
    };
    layers.push(layer);
    changed();
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      changed();
    };
  }, [steps, ofScreen]);
}
