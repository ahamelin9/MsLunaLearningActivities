/**
 * AppHeader: the one header inside an app (DES-8). A way back, the screen's
 * title, and what the screen puts at its end: the stars and the apple (the
 * Teacher's corner) on the library, a game's rounds and Again. Every header's
 * end holds the full-screen button (DES-34): after a game's rounds, before
 * the screen's own buttons, so those stay where they were.
 *
 * Props:  back: 'home' (leaves the app) | 'library' (from a game) · onBack
 *         title · beside?: what sits next to the title (the library's grade
 *         button, DES-21) · rounds?: { won, current, total }, a game's rounds
 *         as a bar and "Round 2 of 4" · children: the end of the header
 * Built from ChunkyButton, ProgressBar and the shell's FullscreenButton, with
 * roles and the space scale only. It lives with the tablet shell rather than
 * in the kit (Alex, 2026-10-11). It stays at the top while the screen under
 * it scrolls.
 * Board:  the round 2 Library, Round and Done headers (the full-screen
 *         button isn't on them: DES-34, Alex's idea)
 */

import type { ReactNode } from 'react';
import { ChunkyButton, ProgressBar } from '@/components/kit';
import { FullscreenButton } from '../FullscreenButton/FullscreenButton';
import styles from './AppHeader.module.scss';

interface AppHeaderProps {
  back: 'home' | 'library';
  onBack: () => void;
  title: string;
  beside?: ReactNode;
  rounds?: { won: number; current: number; total: number };
  children?: ReactNode;
}

export function AppHeader({ back, onBack, title, beside, rounds, children }: AppHeaderProps) {
  const round = rounds && `Round ${rounds.current} of ${rounds.total}`;
  return (
    <header className={styles.root}>
      {/* on a phone, the way back is its icon alone (DES-32a), so the title has room */}
      {back === 'home' ? (
        <ChunkyButton icon="home" onClick={onBack} data-shot="app-home" iconOnlyOnPhone>
          Home
        </ChunkyButton>
      ) : (
        // and on a portrait iPad too (DES-35), so a game's name has room
        <ChunkyButton icon="arrow-left" onClick={onBack} data-shot="shell-back" iconOnlyWhenNarrow>
          Library
        </ChunkyButton>
      )}

      <h1 className={styles.title}>{title}</h1>
      {beside}

      <div className={styles.end}>
        {rounds && (
          // the label changes each round: the shots and checks read it
          <span className={styles.rounds} data-shot="round-pips" aria-label={round}>
            <ProgressBar size="rounds" done={rounds.won} total={rounds.total} className={styles.roundsBar} />
            <span className={styles.roundText}>{round}</span>
          </span>
        )}
        {/* on every screen, where the browser can (DES-34) */}
        <FullscreenButton />
        {children}
      </div>
    </header>
  );
}
