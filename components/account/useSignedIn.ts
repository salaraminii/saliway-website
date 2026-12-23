'use client';

import { useSyncExternalStore } from 'react';
import { HINT_COOKIE } from '@/lib/account/hint';

const CHANGED = 'saliway-account';

const read = () => document.cookie.split('; ').includes(`${HINT_COOKIE}=1`);
function subscribe(update: () => void) {
  window.addEventListener(CHANGED, update);
  // Signed in or out in another tab.
  window.addEventListener('focus', update);
  return () => {
    window.removeEventListener(CHANGED, update);
    window.removeEventListener('focus', update);
  };
}

/** Only for what the page shows. The server checks the real session (lib/account/session.ts). */
export const useSignedIn = (): boolean => useSyncExternalStore(subscribe, read, () => false);

/** Call it after a sign-in or a sign-out, so the header follows at once. */
export const accountChanged = () => window.dispatchEvent(new Event(CHANGED));
