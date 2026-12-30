// The way between screens (DES-45): each has an address, and the browser's Back
// does what that screen's own back button does, because the button goes back
// through the same history. The addresses are in ./router.ts.
//
// Under a screen in the history is always the one its button goes to: the home
// screen, then the library, then a game, a lesson or the Squishy Shelf. One
// that follows another ("Another game", "See my shelf") takes its place.
//
// What Back undoes within a screen has entries too, at the same address: an
// open window, so Back closes it even on the home screen, where there is
// nothing else of ours to go back to; and a game's round and its how to play.

import { createBrowserHistory, type RouterHistory } from '@tanstack/react-router';
import { closeAllHere, closeLeftBehind, onLayersChange, stepBack, stepsHere } from '@/utils/backLayers';

declare module '@tanstack/react-router' {
  interface HistoryState {
    /** the address under this one, when we put it there */
    under?: string;
    /** how many steps this entry is above its screen (utils/backLayers.ts) */
    steps?: number;
    /** development only: `/?game=<id>` opens any game, at any grade */
    anyGame?: boolean;
  }
}

let history: RouterHistory;
/** A trip back of ours has started and hasn't landed: the browser takes a moment. */
let travelling = false;
/** A back button was tapped: a second tap before it lands mustn't go back twice. */
let leaving = false;
/** What was asked for on the way, done as it lands. */
let waiting: (() => void)[] = [];
let cameByBrowser = false;

/** The screen came from the browser's own Back, Forward or a swipe, which may have slid it in already. */
export const arrivedByBrowser = () => cameByBrowser;

const stateHere = () => history.location.state;

// each one lands by itself: the router's history folds two in a row into one
function push(path: string, state: { under?: string; steps?: number; anyGame?: boolean }) {
  history.push(path, state);
  history.flush();
}
function replace(path: string, state: { under?: string; anyGame?: boolean }) {
  history.replace(path, state);
  history.flush();
}

function goBack(steps: number) {
  travelling = true;
  history.go(-steps);
}

/** An entry for each step there is to undo here, and none left over. */
function matchSteps() {
  if (travelling) return; // again as it lands
  const open = stepsHere();
  const here = stateHere();
  const have = here.steps ?? 0;
  if (open < have) goBack(have - open);
  for (let n = have + 1; n <= open; n++) push(history.location.href, { under: here.under, anyGame: here.anyGame, steps: n });
}

function onceStill(go: () => void) {
  matchSteps();
  if (travelling) waiting.push(go);
  else go();
}

/** Opens a screen above this one. */
export function openScreen(path: string, { anyGame }: { anyGame?: boolean } = {}) {
  onceStill(() => {
    cameByBrowser = false;
    push(path, { under: history.location.pathname, anyGame });
  });
}

/** Opens a screen in this one's place, so Back never walks through old games. */
export function replaceScreen(path: string) {
  onceStill(() => {
    cameByBrowser = false;
    replace(path, { under: stateHere().under });
  });
}

/** A screen's own back button: back to the one under it. */
export function leaveTo(path: string) {
  if (leaving) return;
  leaving = true;
  onceStill(() => {
    if (history.location.pathname === path) leaving = false;
    else if (stateHere().under === path) goBack(1 + (stateHere().steps ?? 0));
    else {
      // nothing of ours under it, or something else: only after a guard sent it elsewhere
      leaving = false;
      replace(path, { under: stateHere().under });
    }
  });
}

/**
 * An address opened from outside (a bookmark, a link) gets the screens it
 * would have come through put under it, so its Back is the same as ever.
 */
export function layThePathTo(path: string) {
  if (path === '/' || stateHere().under) return;
  replace('/', {});
  if (path !== '/library') push('/library', { under: '/' });
  push(path, { under: path === '/library' ? '/' : '/library' });
}

export function startHistory(): RouterHistory {
  history = createBrowserHistory();

  history.subscribe(({ action }) => {
    if (action.type === 'PUSH' || action.type === 'REPLACE') return;
    const ours = travelling;
    travelling = false;
    leaving = false;
    cameByBrowser = !ours;
    if (!ours) {
      closeLeftBehind();
      if (stepsHere() > (stateHere().steps ?? 0)) {
        if (stateHere().steps) stepBack();
        else closeAllHere();
      }
    }
    const due = waiting;
    waiting = [];
    due.forEach(go => go());
    // once React has closed what it's closing: Forward onto a closed window's
    // entry steps off it again, and one that stays open gets its entry back
    window.setTimeout(matchSteps, 0);
  });

  // a window that gives way to another closes and opens in the same moment
  onLayersChange(() => queueMicrotask(matchSteps));
  // a reload with a window open leaves its entry and no window: step off it
  window.setTimeout(matchSteps, 0);
  return history;
}
