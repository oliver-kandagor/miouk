// The app's side of background watching (M8c.3): it writes the plan
// package the native worker follows, reads the worker's queued answers
// when the app opens (before any sync the user starts), and shows the
// worker's timings. The worker announces news; core here records every
// change as handled afterwards, so nothing is announced twice and changes
// found while the app is open never notify.

import { parseRelease } from '@memotic/core/remote/release';
import { readPending } from '@memotic/core/account/pending';
import { activeCourseIds } from '@memotic/core/courses/active-score';
import { courseAlias } from '@memotic/core/courses/display-name';
import { messagesFor, resolveLocale } from '@memotic/core/i18n';
import { Capacitor } from '@capacitor/core';
import { isReadOnly } from './read-only';
import { mobileWords } from '@memotic/core/i18n/mobile';
import type { Platform } from '@memotic/core/platform';
import { readPrefs } from '@memotic/core/prefs';
import { keepAliveFrom } from '@memotic/core/remote/keep-alive';
import { readRemoteConfig } from '@memotic/core/remote/remote-config';
import { REMOTE_CONFIG_URL } from '@memotic/core/moodle/limits';
import { currentUser, readUser } from '@memotic/core/storage';
import type { CheckTiming } from '@memotic/core/watch/sleep-help';
import { buildWatchPlan } from '@memotic/core/watch/plan';
import type { RemoteConfig } from '@memotic/core/types';
import { sourcesFrom } from '@memotic/core/remote/sources';
import { localParts } from '@memotic/core/reminders/zoned';
import { applyWatchAnswers, markChangesHandled, type WatchAnswer } from '@memotic/core/watch/queue';
import { MemoticSession } from './session';
import { readWatch } from './watch';
import { readChannelPlan } from './notify-sound';

/** Where the worker reads the config: the official file, or in a debug build the dev screen's test config (the worker re-checks both). */
async function workerConfigUrl(platform: Platform): Promise<string> {
  if (!__MEMOTIC_DEV__) return REMOTE_CONFIG_URL;
  const test = await platform.store.get<{ url: string }>('mobile:dev:testConfig').catch(() => null);
  return test?.url ?? REMOTE_CONFIG_URL;
}

/** Writes the plan the worker follows (disabled when anything is off: it then stops at once). */
export async function applyWatchPlan(platform: Platform): Promise<void> {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return;
  const { store, clock } = platform;
  const userId = await currentUser(store);
  // No account, or another account waiting for the user's answer: no plan in force (never the previous account's for the new session).
  // "Lihat data terakhir" (read-only.ts): the keeper stops too.
  if (userId === null || isReadOnly() || (await readPending(store)) !== null) return void (await MemoticSession.watchApply({ plan: JSON.stringify({ enabled: false }) }).catch(() => undefined));
  const [channels, watch, config, prefs, session, tasks, courses, snapshots, radar, changes] = await Promise.all([
    // The same channel plan the app's own notifications use: the worker reads the chosen sound from here.
    readChannelPlan(store),
    readWatch(platform),
    readRemoteConfig(store),
    readPrefs(store),
    MemoticSession.status().catch(() => ({ status: 'none' as const })),
    readUser(store, userId, 'tasks'),
    readUser(store, userId, 'courses'),
    readUser(store, userId, 'snapshots'),
    readUser(store, userId, 'radar'),
    readUser(store, userId, 'changes'),
  ]);
  const active = activeCourseIds(courses);
  // Radar takes the courses checked longest ago first.
  const rotation = [...active].sort((a, b) => (radar.stateCheckedAt[String(a)] ?? 0) - (radar.stateCheckedAt[String(b)] ?? 0));
  const w = mobileWords(resolveLocale(prefs.locale, navigator.language));
  const plan = buildWatchPlan({
    now: clock.now(),
    userId,
    userEnabled: watch.enabled,
    keepAlive: keepAliveFrom(config),
    globalEnabled: config.enabled,
    sessionConnected: session.status === 'connected',
    remoteRead: { okAt: config.okAt ?? 0, readAt: config.fetchedAt, url: await workerConfigUrl(platform) },
    // A required update holds the worker too (it compares with its own versionCode).
    minVersionCode: parseRelease(config.mobile)?.minVersionCode,
    tasks,
    calendarBaseline: radar.calendarBaseline,
    notificationLastId: radar.notificationsLastId,
    radarCourseIds: rotation,
    snapshots: Object.fromEntries(Object.entries(snapshots).filter(([id]) => active.has(Number(id)))),
    announcedCms: changes.filter((e) => e.notify && (e.change.kind === 'added' || e.change.kind === 'shown')).map((e) => ('cmId' in e.change ? e.change.cmId : null)).filter((c): c is number => c !== null),
    updates: prefs.updates,
    quiet: prefs.reminders.quiet,
    courseNames: Object.fromEntries(courses.map((c) => [String(c.id), courseAlias(c)])),
    templates: w.watch.templates,
    channels,
    sipakamase: undefined,
  });
  // iPhone: the keeper (PENJAGA-SESI.md A3) only pings and offers "Masuk lagi"; it needs the words and the morning time.
  const n = messagesFor(resolveLocale(prefs.locale, navigator.language));
  const ios =
    Capacitor.getPlatform() === 'ios'
      ? {
          ios: {
            morningOn: prefs.reminders.enabled && prefs.reminders.morning.enabled,
            morningAtMin: prefs.reminders.morning.atMin,
            morningTitle: n.notify.morningFullTitle,
            reloginLine: n.notify.morningRelogin(['SOMAS']),
            noticeTitle: n.notify.sessionTitle,
            noticeBody: n.notify.sessionBody,
          },
        }
      : {};
  await MemoticSession.watchApply({ plan: JSON.stringify({ ...plan, ...ios }) }).catch(() => undefined);
}

/**
 * Before any sync on opening: the worker's answers go through core (Zod,
 * diff, Kabar terbaru, reminders); then every change entry is handled.
 * Returns whether the worker asks for a full sync (queue overflowed or an
 * answer could not be read).
 */
export async function processWatchQueue(platform: Platform): Promise<{ applied: number; fullSync: boolean }> {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return { applied: 0, fullSync: false };
  const taken = await MemoticSession.watchTake().catch(() => ({ answers: [] as string[], fullSync: false }));
  const answers = taken.answers.map((a) => JSON.parse(a) as WatchAnswer);
  const applied = answers.length > 0 ? await applyWatchAnswers({ store: platform.store, clock: platform.clock }, answers) : [];
  await markChangesHandled(platform.store, platform.clock.now());
  return { applied: applied.length, fullSync: taken.fullSync || applied.some((a) => a.outcome.status === 'unreadable') };
}

export interface WatchTiming extends CheckTiming {
  ms: number;
  bytes: number;
  outcome: string;
  /** News found by that check (the worker's own count). */
  changes?: number;
}

/** The worker's last checks and session ends (times, durations, sizes, outcome codes). */
export async function readWatchStatus(): Promise<{ timings: WatchTiming[]; sessionEnds: { at: number; sinceLastOkSec: number | null; heldBack: boolean }[]; plannedAt: number; queued: number; backgroundRefresh: string | null }> {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return { timings: [], sessionEnds: [], plannedAt: 0, queued: 0, backgroundRefresh: null };
  const s = await MemoticSession.watchStatus().catch(() => null);
  if (!s) return { timings: [], sessionEnds: [], plannedAt: 0, queued: 0, backgroundRefresh: null };
  return { timings: JSON.parse(s.timings) as WatchTiming[], sessionEnds: JSON.parse(s.sessionEnds), plannedAt: s.plannedAt, queued: s.queued, backgroundRefresh: s.backgroundRefresh ?? null };
}

