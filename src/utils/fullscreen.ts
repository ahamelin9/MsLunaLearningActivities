// Full screen for the whole page (DES-34): on a laptop or the classroom's
// whiteboard, the browser's tabs and address bar take room from the app, and
// a child can't hide them. The header's button (os/FullscreenButton) turns
// the page (<html>) full screen and back; the app never reloads, so it stays
// on from screen to screen. Esc leaves too, and the button follows through
// the change events. Safari on an older iPad has only the webkit forms; an
// iPhone has none, so it shows no button.

import { useEffect, useState } from 'react';

type WebkitDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
};
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => void };

const page = () => document as WebkitDocument;

/** Whether this browser can put the page in full screen (an iPhone can't). */
export const canFullscreen = () => Boolean(page().fullscreenEnabled || page().webkitFullscreenEnabled);

const isFullscreen = () => Boolean(page().fullscreenElement || page().webkitFullscreenElement);

/** Fills the screen with the page, or leaves full screen if it's on. */
export function toggleFullscreen() {
  const doc = page();
  if (isFullscreen()) {
    if (doc.exitFullscreen) void doc.exitFullscreen().catch(() => {});
    else doc.webkitExitFullscreen?.();
    return;
  }
  const html = document.documentElement as WebkitElement;
  // a refusal (no tap behind it, or the browser says no) leaves things as they are
  if (html.requestFullscreen) void html.requestFullscreen().catch(() => {});
  else html.webkitRequestFullscreen?.();
}

/** True while the page is full screen, however it got there or left. */
export function useFullscreen(): boolean {
  const [on, setOn] = useState(isFullscreen);
  useEffect(() => {
    const follow = () => setOn(isFullscreen());
    follow();
    document.addEventListener('fullscreenchange', follow);
    document.addEventListener('webkitfullscreenchange', follow);
    return () => {
      document.removeEventListener('fullscreenchange', follow);
      document.removeEventListener('webkitfullscreenchange', follow);
    };
  }, []);
  return on;
}
