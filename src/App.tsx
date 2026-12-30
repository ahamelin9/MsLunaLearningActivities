import { useState, useEffect, useLayoutEffect } from 'react';
import type { UserProgress } from './types/user';
import type { GradeLevel } from './types/reading';
import { APP_REGISTRY } from './apps/registry';
import { storageService } from './utils/storage';
import { soundManager } from './utils/audio';
import { pronunciation } from './utils/pronunciation';
import { useReducedMotion } from './utils/motion';
import { useTheme } from './utils/theme';
import { arrivedByBrowser, leaveTo, openScreen } from './navigation/history';
import { useScreen } from './navigation/screens';
import { StatusBar } from './components/os/StatusBar/StatusBar';
import { HomeScreen } from './components/os/HomeScreen/HomeScreen';
import { AppWindow } from './components/os/AppWindow/AppWindow';
import { SettingsModal } from './components/os/SettingsModal/SettingsModal';
import { TrophyModal } from './components/os/TrophyModal/TrophyModal';
import { ReadingApp } from './apps/reading/ReadingApp';
import styles from './App.module.scss';

export function App() {
  const [progress, setProgress] = useState<UserProgress>(storageService.getProgress());
  // the address says which screen shows (DES-45): home, or one inside the app
  const screen = useScreen();
  const atHome = screen.at === 'home';
  // Luna stops as any screen is left, by a button or the browser's Back: a
  // layout effect, so it comes before the next screen's first line
  useLayoutEffect(() => () => soundManager.stopSpeaking(), [screen.at, screen.id]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTrophyOpen, setIsTrophyOpen] = useState(false);

  // less motion: the Settings switch or the iPad's own setting (DES-6)
  useReducedMotion(progress.settings.reducedMotion);

  // light or dark: the saved choice, or the iPad's own setting (DES-16)
  const theme = useTheme(progress.settings.theme);

  // Ms. Luna's voice is a set of pre-rendered clips, so it can be loaded
  // immediately rather than waiting for a tap: decoding audio works on a
  // suspended AudioContext, and only playback needs a gesture. By the time a
  // child touches a letter, every phoneme is already decoded and waiting.
  useEffect(() => {
    void pronunciation.init().then(ready => {
      if (ready) void pronunciation.prewarmPhonics();
    });
  }, []);

  // Subscribe to persistent storage updates
  useEffect(() => {
    const unsubscribe = storageService.subscribe(newProgress => {
      setProgress(newProgress);
    });
    return () => unsubscribe();
  }, []);

  // the one launch sound and the one close sound (BUG-11)
  const handleLaunchApp = () => {
    soundManager.playAppLaunch();
    // straight to a game, `/?game=sentence-bakery`, one still being built too
    // (src/dev/unfinished.ts): dev only, so the production build drops it
    const game = import.meta.env.DEV && new URLSearchParams(location.search).get('game');
    if (game) openScreen(`/play/${game}`, { anyGame: true });
    else openScreen('/library');
  };

  const handleCloseApp = () => {
    soundManager.playPop();
    leaveTo('/');
  };

  const handleOpenSettings = () => {
    soundManager.playPop();
    setIsSettingsOpen(true);
  };

  // the home screen's day/night button saves the same choice as Settings (DES-16)
  const handleToggleTheme = () => {
    soundManager.playPop();
    storageService.updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' });
  };

  const handleGradeChange = (grade: GradeLevel) => {
    storageService.setGrade(grade);
  };

  return (
    <div className={styles.tabletOsRoot}>
      {/* the home screen's status bar, as on the round 2 Home board: the time and
          the gear (DES-9a); inside an app, the app's own header takes its place (DES-8) */}
      {atHome && <StatusBar onOpenSettings={handleOpenSettings} theme={theme} onToggleTheme={handleToggleTheme} />}

      {/* Main OS View: Either Home Screen or Active App Window */}
      <div className={styles.osViewport}>
        {atHome ? (
          <HomeScreen
            apps={APP_REGISTRY}
            onLaunchApp={handleLaunchApp}
          />
        ) : (
          // a swipe forward has slid it in already
          <AppWindow still={arrivedByBrowser()}>
            <ReadingApp
              progress={progress}
              onReturnToHome={handleCloseApp}
              onOpenSettings={handleOpenSettings}
              onOpenTrophies={() => {
                soundManager.playPop();
                setIsTrophyOpen(true);
              }}
              onGradeChange={handleGradeChange}
            />
          </AppWindow>
        )}
      </div>

      {/* Settings Dialog Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        progress={progress}
        onClose={() => setIsSettingsOpen(false)}
        onGradeChange={handleGradeChange}
      />

      {/* the Trophy room opens from the library's sticker tin (DES-9b); PRG-5's
          squishy shelf takes that over */}
      <TrophyModal
        isOpen={isTrophyOpen}
        progress={progress}
        onClose={() => setIsTrophyOpen(false)}
      />
    </div>
  );
}

export default App;
