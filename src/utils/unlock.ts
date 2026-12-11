// "Unlock all"'s password (OPS-17), checked where it's kept: by the Worker on
// the live site (the secret UNLOCK_PASSWORD, worker/gate.ts), by Vite's dev
// server on the Mac (scripts/dev-unlock.mjs). It never reaches the app's code.

/** right: turn it on · wrong: that's not it · unreachable: no answer (offline, or no server to ask) */
export type UnlockAnswer = 'right' | 'wrong' | 'unreachable';

export async function checkUnlockPassword(password: string): Promise<UnlockAnswer> {
  try {
    const res = await fetch('/unlock', { method: 'POST', body: new URLSearchParams({ password }), cache: 'no-store' });
    if (res.status === 204) return 'right';
    if (res.status === 403) return 'wrong';
    return 'unreachable';
  } catch {
    return 'unreachable';
  }
}
