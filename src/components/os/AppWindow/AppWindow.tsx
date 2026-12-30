import React, { useState, type ReactNode } from 'react';
import styles from './AppWindow.module.scss';

interface AppWindowProps {
  /** opens with no motion of its own: the browser may have slid it in (DES-45) */
  still?: boolean;
  children: ReactNode;
}

/**
 * The window an app opens in: the frame only. The app puts its own header in
 * it (AppHeader, DES-8), so there is one header inside an app and no status
 * bar or home-indicator strip.
 */
export const AppWindow: React.FC<AppWindowProps> = ({ still = false, children }) => {
  // as it opened: a later Back inside it changes nothing here
  const [opensStill] = useState(still);
  return (
    <div className={styles.appWindowOverlay} data-state={opensStill ? 'still' : undefined}>
      <main className={styles.appWindowContent}>{children}</main>
    </div>
  );
};
