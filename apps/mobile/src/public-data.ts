// The Android app's read from Memotic's public data repository (ikrar06.github.io):
// the remote config, which carries the mobile.backgroundKeepAlive switch.
// Through core's public fetcher: data only, validated, no cookie and nothing
// of Memotic's own in the request. At most once a day, plus when the app is
// opened and the last read is over 6 hours old. A failed or broken read keeps
// the last stored value (core).
//
// The academic calendar is not fetched: it ships in the APK, built from the
// University of Kenya's own sources (apps/mobile/scripts/calendar-ouk.ts), so
// the dates on screen are never an old copy from someone else's year.

import { isReadOnly } from './read-only';
import { REMOTE_CONFIG_URL } from '@memotic/core/moodle/limits';
import { createScheduler } from '@memotic/core/net/scheduler';
import type { Platform } from '@memotic/core/platform';
import { fetchSlotHour } from '@memotic/core/remote/fetch-public';
import { keepAliveFrom, type KeepAliveConfig } from '@memotic/core/remote/keep-alive';
import { readRemoteConfig, refreshRemoteConfig } from '@memotic/core/remote/remote-config';

/** Opening the app reads again once the last read is this old. */
export const OPENED_MIN_GAP_H = 6;

/** Reads what is due; `opened` when the app came to the foreground. Never throws. */
export async function refreshPublicData(platform: Platform, opened: boolean): Promise<void> {
  // pnpm mobile:web: nothing leaves the browser. "Lihat data terakhir": nothing leaves at all (read-only.ts).
  if ((__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') || isReadOnly()) return;
  const { store, clock } = platform;
  const scheduler = createScheduler({ fetch: (input, init) => fetch(input, { ...init, credentials: 'omit' }), store, clock, random: Math.random });
  const slot = await fetchSlotHour(store);
  const minGapHours = opened ? OPENED_MIN_GAP_H : undefined;
  await refreshRemoteConfig({ scheduler, store, clock, url: REMOTE_CONFIG_URL, fetchSlotHour: slot, minGapHours }).catch(() => undefined);
}

/** The background-watching settings in force (last good config, else the defaults). */
export async function readKeepAlive(platform: Platform): Promise<KeepAliveConfig> {
  return keepAliveFrom(await readRemoteConfig(platform.store));
}
