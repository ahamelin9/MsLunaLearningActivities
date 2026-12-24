// Opens the app in light or dark for a script's page (DES-42).
//
//   import { setTheme } from './set-theme.mjs';
//   await setTheme(page, 'dark');   // before the page opens
//
// The app starts in day mode and no longer follows the device by itself, so
// setting the browser's prefers-color-scheme alone leaves it light. This sets
// that too (the Kit page and "Match the system" read it), and for dark the
// saved choice, as the app reads it: whatever a script saves, its theme reads
// as dark. For scripts only; theme-check.mjs tests the real thing.

const KEY = 'ms_luna_learning_progress_v1';

export async function setTheme(page, theme, features = []) {
  const value = theme === 'dark' ? 'dark' : 'light';
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value }, ...features]);
  if (value !== 'dark') return;
  await page.evaluateOnNewDocument(key => {
    const read = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      const raw = read.call(this, name);
      if (name !== key) return raw;
      let saved = {};
      try { saved = JSON.parse(raw || '{}'); } catch { return raw; }
      return JSON.stringify({ ...saved, settings: { ...saved.settings, theme: 'dark', dayFirst: true } });
    };
  }, KEY);
}
