// The privacy notice's acceptance, as the app stores it.
//
// Play's policy asks for the notice to be shown before anything is read and for
// the person to accept it, not for the acceptance to be assumed. Memotic reads a
// student's SOMAS account, so the acceptance is recorded once, with the version
// of the notice it belongs to: a notice that changes needs accepting again.
//
// Nothing here touches the network. The record is a number and a date in the
// same local preferences as everything else.
import type { Prefs } from '../prefs';

/** Bump when the notice changes in a way a reader should see again. */
export const CONSENT_VERSION = 1;

export interface Consent {
  version: number;
  /** Unix seconds, for "accepted on" in the privacy screen. */
  at: number;
}

/** True when the reader accepted this version of the notice. */
export function hasConsent(prefs: Prefs): boolean {
  return prefs.consent !== null && prefs.consent.version >= CONSENT_VERSION;
}

/** The record to store when they accept. */
export function accepted(now: number, version: number = CONSENT_VERSION): Consent {
  return { version, at: Math.floor(now) };
}
