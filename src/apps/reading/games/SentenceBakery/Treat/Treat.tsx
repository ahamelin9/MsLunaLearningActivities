import React, { useId, useMemo } from 'react';
import type { TreatInfo } from '../treats';
import { treatArt, treatShape } from './treatArt';
import styles from './Treat.module.scss';

interface TreatProps {
  treat: TreatInfo;
  /** not baked yet: a plain shape, with no name said */
  gone?: boolean;
  className?: string;
}

/**
 * One of the bakery's treats (GAME-23f), drawn as on the look page Alex picked
 * from, with its face. It fills the width it's given.
 */
export const Treat: React.FC<TreatProps> = ({ treat, gone, className }) => {
  const id = useId();
  // our own drawing, the same every time, so it's drawn once
  const drawing = useMemo(() => ({ __html: gone ? treatShape(treat) : treatArt(treat, id) }), [treat, gone, id]);
  return (
    <svg
      className={[styles.treat, className].filter(Boolean).join(' ')}
      viewBox="0 0 120 120"
      role={gone ? undefined : 'img'}
      aria-label={gone ? undefined : treat.name}
      aria-hidden={gone || undefined}
      data-shot="treat"
      data-treat={treat.id}
      dangerouslySetInnerHTML={drawing}
    />
  );
};
