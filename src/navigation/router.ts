// The app's addresses (DES-45). The app draws the screen for the one it's at
// (useScreen, in ./screens.ts, which also says what may open). One that may
// not, or that doesn't exist, opens the library, which asks for the grade
// first when there is none.
//
//   /                 the home screen
//   /library          the library
//   /shelf            Luna's Squishy Shelf
//   /play/<game>      a game, on its start page
//   /lesson/<lesson>  a lesson, on its start page

import { createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router';
import { App } from '../App';
import { layThePathTo, startHistory } from './history';
import { hasGrade, loadUnfinished, mayOpen } from './screens';

const root = createRootRoute({
  component: App,
  beforeLoad: ({ location }) => {
    // `/?game=<id>`: any game, one still being built too
    if (import.meta.env.DEV && location.state.anyGame && hasGrade()) return loadUnfinished();
    if (!mayOpen(location.pathname)) throw redirect({ to: '/library', replace: true });
  }
});
const routes = ['/', '/library', '/shelf', '/play/$gameId', '/lesson/$lessonId', '$'].map(path =>
  createRoute({ getParentRoute: () => root, path })
);

/** The router, at the screen the address asks for. */
export function startRouter() {
  const history = startHistory();
  const asked = history.location.pathname;
  layThePathTo(mayOpen(asked) ? asked : '/library');
  return createRouter({ routeTree: root.addChildren(routes), history });
}
