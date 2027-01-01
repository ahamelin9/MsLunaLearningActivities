// Opens the app in light or dark for a script's page (DES-42).
//
//   import { setTheme } from './set-theme.mjs';
//   await setTheme(page, 'dark');   // before the page opens
//
// The app itself is always in day mode (DES-46), so nothing in it can be asked
// for dark: this writes `data-theme` on <html> as the page is read, before any
// of the app runs. It keeps the night colours, still in the tokens, something
// a shot can look at. For scripts only; theme-check.mjs tests the real thing.

export async function setTheme(page, theme, features = []) {
  const value = theme === 'dark' ? 'dark' : 'light';
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value }, ...features]);
  if (value !== 'dark') return;
  await page.evaluateOnNewDocument(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState === 'interactive') document.documentElement.setAttribute('data-theme', 'dark');
    });
  });
}
