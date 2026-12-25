// Games still being built, for development only: `/?game=<id>` opens one as
// the Reading app opens (ReadingApp.tsx), as it does any game on a shelf. None
// is in GAMES, so none reaches the shelf, the voice's checks of GAMES, or
// production.

import type { AnyGameDef } from '@/apps/reading/engine/types';

export const UNFINISHED: AnyGameDef[] = [];
