// One place that asks for the privacy notice, at the moment it matters: the
// tap on "Sign in to SOMAS", before the login page opens.
//
// Play asks for a prominent disclosure and for the person to agree before the
// app reads their account. Both sign-in entry points (the onboarding and the
// "Sign in again" line after a session ends) await askConsent() first, so the
// gate cannot be skipped by starting from a different screen. Once accepted for
// the current version of the notice (privacy/consent.ts), no sheet appears.

import { readPrefs, writePrefs } from '@memotic/core/prefs';
import { accepted, hasConsent } from '@memotic/core/privacy/consent';
import type { Platform } from '@memotic/core/platform';

/** The answer to the open sheet, if one is open. */
let pending: ((ok: boolean) => void) | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((fn) => fn());

/** True while the sheet waits for an answer. */
export function consentPending(): boolean {
  return pending !== null;
}

/** Re-render on every open and close. */
export function subscribeConsent(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * True when the notice is accepted for this version: immediately, or once the
 * person answers the sheet it opens. False means the login must not start.
 */
export async function askConsent(platform: Platform): Promise<boolean> {
  if (hasConsent(await readPrefs(platform.store))) return true;
  return new Promise<boolean>((resolve) => {
    pending = resolve;
    tell();
  });
}

/** The sheet's answer: "Agree" is written down before the login page opens. */
export async function answerConsent(platform: Platform, ok: boolean): Promise<void> {
  if (ok) await writePrefs(platform.store, { consent: accepted(Date.now() / 1000) });
  const resolve = pending;
  pending = null;
  tell();
  resolve?.(ok);
}
