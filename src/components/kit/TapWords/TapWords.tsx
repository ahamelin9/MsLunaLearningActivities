/**
 * TapWords: a sentence whose words are tapped. At rest it reads as plain text;
 * a word's tile comes up only around the one under the pointer or the finger,
 * and around one that's been picked. Its neighbours slide apart to make room
 * (GAME-28; Alex, 2027-01-01: "the border should only come around a word when
 * hovering or selected … so when the spacing comes in it looks fluid").
 *
 * Props:  words: each word's text, with its Choice state, colour and caption ·
 *         size: 'word' (the large answer type, the default) | 'phrase' (the
 *         reading type, for a few sentences) · onTap(i): a tap on word i; a
 *         found or wrong word still reports its tap · wordShot: data-shot for
 *         each word · className is layout only
 * States: each word's are Choice's; `open` is the one being touched
 * Tokens: --tap-gap (between the words at rest), --tap-reach (how far a tile
 *         reaches past its word), --tap-clear (between a tile and what's
 *         beside it)
 * Reads:  Choice's, --space-*, --target-answer, --dur-emphasis, --dur-quick
 *
 * The words keep their places in the layout and are moved with `left`, so an
 * open tile can't push a word to the next line. Where a line has too little
 * room for all its tiles, they reach less.
 */

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '@/utils/cx';
import { Choice, type ChoiceState } from '../Choice/Choice';
import styles from './TapWords.module.scss';

export interface TapWord {
  text: string;
  state?: ChoiceState;
  colour?: 'blue' | 'purple' | 'soft';
  /** what it is, under it once it's found */
  caption?: string;
}

interface TapWordsProps {
  words: readonly TapWord[];
  size?: 'word' | 'phrase';
  onTap?: (i: number) => void;
  wordShot?: string;
  className?: string;
  'data-shot'?: string;
}

/** Makes room for the tiles that are up, a line at a time. */
function makeRoom(row: HTMLElement) {
  const size = (name: string) => parseFloat(getComputedStyle(row).getPropertyValue(name)) || 0;
  const reach = size('--tap-reach');
  const clear = size('--tap-clear') / 2;
  const lines = new Map<number, HTMLElement[]>();
  for (const word of row.children as Iterable<HTMLElement>) {
    lines.set(word.offsetTop, [...(lines.get(word.offsetTop) ?? []), word]);
  }
  for (const line of lines.values()) {
    const up = line.filter(word => word.hasAttribute('data-up'));
    // a caption wider than its word always gets its width; the rest is shared out
    const caption = (word: HTMLElement) =>
      Math.max(0, ((word.querySelector<HTMLElement>('[data-caption]')?.offsetWidth ?? 0) - word.offsetWidth) / 2);
    const room = row.clientWidth - line.reduce((sum, word) => sum + word.offsetWidth, 0) - up.reduce((sum, word) => sum + 2 * caption(word), 0);
    const share = Math.max(0, Math.min(1, room / (up.length * 2 * (reach + clear) || 1)));
    // what a tile takes on each side of its word: its reach, and its half of the gap beside it
    const takes = (word: HTMLElement) => (up.includes(word) ? caption(word) + (reach + clear) * share : 0);
    let shift = -line.reduce((sum, word) => sum + takes(word), 0);
    for (const word of line) {
      shift += takes(word);
      word.style.setProperty('--tap-shift', `${shift}px`);
      word.style.setProperty('--tap-own', `${up.includes(word) ? takes(word) - clear * share : 0}px`);
      shift += takes(word);
    }
  }
}

export function TapWords({ words, size = 'word', onTap, wordShot, className, ...rest }: TapWordsProps) {
  const row = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState<number>();
  const leave = (i: number) => setNear(n => (n === i ? undefined : n));

  // after every change, and whenever the sentence gets wider or narrower
  useLayoutEffect(() => makeRoom(row.current!));
  const watch = useCallback((el: HTMLDivElement | null) => {
    row.current = el;
    if (!el) return;
    const seen = new ResizeObserver(() => makeRoom(el));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={watch} className={cx(styles.root, className)} data-size={size} {...rest}>
      {words.map(({ text, state = 'idle', colour, caption }, i) => {
        const open = near === i && state === 'idle';
        return (
          <Choice
            key={i}
            kind={size}
            mark
            plain
            className={styles.word}
            state={state}
            colour={colour}
            caption={caption}
            aria-disabled={state === 'found' || state === 'wrong' || undefined}
            data-up={open || (state !== 'idle' && state !== 'faded') ? '' : undefined}
            data-state={open ? 'open' : undefined}
            data-shot={wordShot}
            onClick={() => onTap?.(i)}
            // a finger counts as near while it's down, so a child sees which word it's on
            onPointerEnter={() => setNear(i)}
            onPointerLeave={() => leave(i)}
            onPointerCancel={() => leave(i)}
            onFocus={e => e.currentTarget.matches(':focus-visible') && setNear(i)}
            onBlur={() => leave(i)}
          >
            {text}
          </Choice>
        );
      })}
    </div>
  );
}
