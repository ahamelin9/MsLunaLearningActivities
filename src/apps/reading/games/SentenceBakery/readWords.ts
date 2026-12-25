import { pronunciation } from '@/utils/pronunciation';

/** Between two words of a read-back. */
const BETWEEN_MS = 90;
/** The longest a word of a read-back may take, for the shell's own limit on it. */
export const WORD_MS = 1500;

/**
 * Luna reads a child's words back one at a time, lighting each: `onWord` gets
 * its place, then -1 as it ends. Anything that cuts in ends it, so she never
 * reads on under another line (VOX-6).
 */
export function readWords(words: string[], onWord: (i: number) => void, done: () => void) {
  const turn = pronunciation.speechTurn();
  let i = 0;
  const step = () => {
    if (i >= words.length || pronunciation.speechTurn() !== turn) {
      onWord(-1);
      done();
      return;
    }
    onWord(i);
    pronunciation.speakWord(words[i], {
      interrupt: false,
      onEnd: () => {
        i += 1;
        window.setTimeout(step, BETWEEN_MS);
      }
    });
  };
  step();
}
