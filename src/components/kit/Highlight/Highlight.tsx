/**
 * Highlight: words with the words searched for marked in them (DES-38), as
 * a search on a Mac marks what it found. For grown-ups' screens (the
 * teacher's corner); a child never searches.
 *
 * Props:  text: the words · find: the words to mark, matched without case
 *         and inside a word ("comma" marks "Commas"); none marks nothing
 * States: plain · marked (each match on the accent, the role for
 *         highlights, in its ink)
 * Tokens: --mark-fill, --mark-ink
 * Reads:  --accent, --accent-ink, --radius-tag
 * Board:  none (DES-38); Alex OKs it on the Kit page
 */

import styles from './Highlight.module.scss';

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function Highlight({ text, find }: { text: string; find: readonly string[] }) {
  // the longest first, so "commas" is marked whole before "comma" could be
  const words = [...find].filter(Boolean).sort((a, b) => b.length - a.length);
  if (!words.length) return <>{text}</>;
  // split on a capture: every odd part is a match
  const parts = text.split(new RegExp(`(${words.map(escape).join('|')})`, 'gi'));
  // one span, so a flex box (a Chip) lays it out as one piece of text
  return (
    <span>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className={styles.mark} data-shot="mark">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </span>
  );
}
