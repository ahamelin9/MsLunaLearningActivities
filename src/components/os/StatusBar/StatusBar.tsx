import React, { useEffect, useState } from 'react';
import { ChunkyButton } from '@/components/kit';
import { FullscreenButton } from '../FullscreenButton/FullscreenButton';
import styles from './StatusBar.module.scss';

interface StatusBarProps {
  onOpenSettings: () => void;
}

/** "9:41", as an iPad shows it */
const clock = (now: Date) => `${now.getHours() % 12 || 12}:${String(now.getMinutes()).padStart(2, '0')}`;

/**
 * The home screen's status bar, as on the round 2 Home board: the time, and
 * the grown-ups' button (DES-9a; an apple for the Teacher's corner since
 * DES-29, once a gear), behind the grown-up gate: a 1.5s press and hold
 * (SET-1). Before it, the full-screen button (DES-34), where the browser can.
 * Inside an app there is none: the app's own header takes its place (DES-8),
 * with the same full-screen button at its end.
 */
export const StatusBar: React.FC<StatusBarProps> = ({ onOpenSettings }) => {
  const [time, setTime] = useState(() => clock(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setTime(clock(new Date())), 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className={styles.root} aria-label="Status bar">
      <span className={styles.time}>{time}</span>
      <span className={styles.buttons}>
        <FullscreenButton />
        <ChunkyButton
          variant="icon"
          icon="apple"
          aria-label="Grown-ups: Teacher’s corner"
          data-shot="open-settings"
          onHold={onOpenSettings}
        />
      </span>
    </header>
  );
};
