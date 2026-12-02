/**
 * FullscreenButton: fills the screen with the whole page, and back (DES-34).
 * On a laptop or the classroom's whiteboard it hides the browser's tabs and
 * address bar. It sits beside the day/night button on the home screen's
 * status bar and at the end of every app header (AppHeader), so every screen
 * has it; full screen stays on from screen to screen. A child may tap it,
 * like day/night: no grown-up gate.
 *
 * Props:  none
 * States: off (four corners pointing out, "Full screen") · on (pointing in,
 *         "Leave full screen"); it follows the page, so Esc, or Safari's own
 *         exit, turns it back too (utils/fullscreen.ts)
 *         none at all where the browser can't (an iPhone): it renders nothing
 * Built from ChunkyButton's icon variant, a 48px square like the day/night
 * button and the apple, so it's icon-only at every size, phones and the iPad
 * mini included. Its name is its label, for screen readers.
 * Tokens: none of its own (ChunkyButton's)
 * Reads:  nothing directly
 * Board:  none: not on the round 2 boards (Alex's idea, 2026-11-30)
 */

import { ChunkyButton } from '@/components/kit';
import { canFullscreen, toggleFullscreen, useFullscreen } from '@/utils/fullscreen';

export function FullscreenButton() {
  const on = useFullscreen();
  if (!canFullscreen()) return null;
  return (
    <ChunkyButton
      variant="icon"
      icon={on ? 'shrink' : 'expand'}
      aria-label={on ? 'Leave full screen' : 'Full screen'}
      data-shot="full-screen"
      onClick={toggleFullscreen}
    />
  );
}
