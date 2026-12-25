import { useCallback, useEffect, useRef } from 'react';
import type { GameApi } from '../../engine/types';
import { pronunciation } from '@/utils/pronunciation';
import type { Line } from './lines';

/**
 * A round opens with its sentence read (GAME-23c), and in the first round what
 * to do after it. A child who has tapped something already isn't talked over:
 * the round calls the function this gives on every tap.
 */
export function useOpening(api: GameApi, sentence: string, whatToDo: Line): () => void {
  const touched = useRef(false);
  const first = api.ctx.roundIndex === 0;
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!touched.current) pronunciation.speakSequence([{ text: sentence }, ...(first ? [whatToDo] : [])]);
    }, 500);
    return () => window.clearTimeout(id);
  }, [first, sentence, whatToDo]);
  return useCallback(() => {
    touched.current = true;
  }, []);
}
