import React, { type ReactNode } from 'react';
import { cx, dataState } from '@/utils/cx';
import type { Mistake } from '../rounds';
import styles from './Part.module.scss';

// What a sentence needs: a capital, spaces and an end mark. Each has a picture
// and a colour of its own, the same in how to play, on the steps and on a
// mistake (GAME-23h; Alex, 2026-12-24: "different colors to help differentiate
// to the kid"). The picture says it too, so it's never the colour alone.

/** On anything with a `data-part`: its --part (the fill) and --part-edge. */
export const partColours = styles.colours;

/** Each one's picture. */
export const PartPicture: React.FC<{ part: Mistake }> = ({ part }) =>
  part === 'spaces' ? <span className={styles.gap} aria-hidden="true" /> : <span aria-hidden="true">{part === 'capital' ? 'a → A' : '. ?'}</span>;

/** One of the three, named in its colour; plain when it isn't `lit`. */
export const PartTag: React.FC<{ part: Mistake; children: ReactNode; lit?: boolean; small?: boolean }> = ({ part, children, lit = true, small }) => (
  <span className={cx(styles.colours, styles.tag)} data-part={part} data-state={dataState(lit && 'lit', small && 'small')} data-shot="part-tag">
    <PartPicture part={part} />
    {children}
  </span>
);

/**
 * The place of one of the three in a sentence as it's written, in its colour:
 * round the letter, the space or the mark that's there, or empty where it's
 * missing (`gone`).
 */
export const PartMark: React.FC<{ part: Mistake; children?: ReactNode; lit?: boolean; gone?: boolean }> = ({ part, children, lit = true, gone }) => (
  <span className={cx(styles.colours, styles.mark)} data-part={part} data-state={dataState(lit && 'lit', gone && 'gone')} data-shot="part-mark">
    {children}
  </span>
);

/** A sentence written with a mistake, and its place marked: where it went wrong, never which one is right. */
export const Miswritten: React.FC<{ text: string; mistake: Mistake }> = ({ text, mistake }) => {
  if (mistake === 'capital')
    return (
      <>
        <PartMark part="capital">{text[0].toLowerCase()}</PartMark>
        {text.slice(1)}
      </>
    );
  if (mistake === 'end')
    return (
      <>
        {text.slice(0, -1)}
        <PartMark part="end" gone />
      </>
    );
  return text.split(' ').map((word, i) => (
    <React.Fragment key={i}>
      {i > 0 && <PartMark part="spaces" gone />}
      {word}
    </React.Fragment>
  ));
};

/** What's wrong with one, beside it once it's been picked. */
const REASON: Record<Mistake, string> = {
  capital: 'It starts with a little letter.',
  spaces: 'It has no spaces.',
  end: 'It has no end mark.'
};
export const WhatsWrong: React.FC<{ mistake: Mistake }> = ({ mistake }) => (
  <PartTag part={mistake} small>
    {REASON[mistake]}
  </PartTag>
);
