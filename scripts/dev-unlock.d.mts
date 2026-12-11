import type { Plugin } from 'vite';

/** The password `npm run dev` takes for "Unlock all" (OPS-17): .dev.vars's UNLOCK_PASSWORD, or `test`. */
export function devUnlockPassword(): string;
/** POST /unlock under `npm run dev`, as the Worker answers it live (OPS-17). */
export function unlockServer(): Plugin;
