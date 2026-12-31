// Moves the page's clock on as if the child had been playing all that time
// (BUG-42): a second at a time, with a tick of the countdown between each. One
// big jump of `window.__skip` is what a sleeping iPad looks like, and a round's
// countdown doesn't count that (RoundTimer.tsx).
//
//   import { playOn } from './play-on.mjs';
//   await playOn(page, 35000);   // 35 seconds of play, in about 4

export const playOn = (page, ms) =>
  page.evaluate(async ms => {
    for (let left = ms; left > 0; left -= 1000) {
      window.__skip += Math.min(1000, left);
      await new Promise(r => setTimeout(r, 110));
    }
  }, ms);
