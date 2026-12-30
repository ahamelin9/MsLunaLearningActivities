// Helpers for a check that plays for real, so it takes a minute and not ten
// (OPS-25). Kept out of library.mjs, which nearly every check uses: a change
// there runs them all again.
//
//   import { partsWanted, shortPlays } from './plays.mjs';
//   await shortPlays(page, 3);        // on the home screen, before the library opens; again after a reload
//   const want = partsWanted();       // only=first,last
//   if (want('first')) { … }

/**
 * Makes every play this many rounds long, for a check about what comes after a
 * play: 20 rounds take a minute or two, 3 take ten seconds. Keep one play of
 * 20 where the 20 is what's being checked.
 */
export const shortPlays = (page, rounds) =>
  page.evaluate(async n => {
    const { GAMES } = await import('/src/apps/reading/games/index.ts');
    const { READING_CURRICULUM } = await import('/src/data/readingCurriculum.ts');
    for (const game of GAMES) game.roundsPerPlay = n;
    // a lesson's play is built from its data as the library opens
    for (const skill of Object.values(READING_CURRICULUM).flat()) for (const lesson of skill.lessons) lesson.perPlay = n;
  }, rounds);

/** The parts to run: `only=a,b`, or every one. */
export const partsWanted = () => {
  const only = process.argv.find(a => a.startsWith('only='))?.slice(5).split(',');
  return part => !only || only.includes(part);
};
