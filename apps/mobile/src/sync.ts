// Syncs on Android started by the user: opening the app, "Perbarui", or
// right after signing in. Those count as real activity, so MemoticSession sends
// nosessionupdate=false for them; runSync keeps its own rules (2-minute
// cooldown for "manual", budget, queue, backoff). A SOMAS session ends after
// some hours without activity (measured up to about 8, docs/RISIKO.md);
// background checks happen only with "Pantau tugas baru" on (watch-native.ts).

import { createMoodleClient, type MoodleClient } from '@memotic/core/moodle/client';
import { refreshPresensiForCurrent, type PresensiOutcome } from '@memotic/core/presensi/service';
import { courseGradesForCurrent, taskGradeForCurrent, type CourseGradeOutcome, type TaskGradeOutcome } from '@memotic/core/tasks/grade-service';
import { gradeSweep, SWEEP_OPEN, type SweepResult } from '@memotic/core/tasks/grade-sweep';
import { MANUAL_COOLDOWN_SEC, SIKOLA_ORIGIN } from '@memotic/core/moodle/limits';
import { calls } from '@memotic/core/moodle/calls';
import { parseCall } from '@memotic/core/moodle/schemas';
import { refreshCourseContents as fetchCourseContents } from '@memotic/core/courses/contents';
import { writeSession, readSession } from '@memotic/core/moodle/session';
import { createSessionAgeLogger } from '@memotic/core/net/session-age';
import type { Platform } from '@memotic/core/platform';
import { readUser, currentUser, writeUserIfCurrent } from '@memotic/core/storage';
import { runSync, type SyncDeps } from '@memotic/core/sync/run-sync';
import type { SyncOutcome, UnixSeconds } from '@memotic/core/types';
import { NATIVE_SESSKEY, createSessionHttp } from './platform/http';
import { MemoticSession } from './session';
import { recordTimeRemaining } from './dev-log';

/** Opening the app syncs fully when the data is older than this. */
export const RESUME_STALE_SEC = 15 * 60;
/** Between this and RESUME_STALE_SEC, opening the app runs one light check instead (1.1.0). */
export const RESUME_CHECK_SEC = 5 * 60;

/** SOMAS through MemoticSession, with the core client's budget, queue and backoff. */
export function sikolaClient(platform: Platform, options: { userInitiated: boolean; dev?: boolean; dailyBudget?: number }): MoodleClient {
  const { store, clock } = platform;
  const http = createSessionHttp(options.userInitiated, (body) => void recordTimeRemaining(store, clock.now(), body));
  return createMoodleClient({
    fetch: http.request,
    store,
    clock,
    baseUrl: SIKOLA_ORIGIN,
    // The real sesskey never reaches JavaScript; MemoticSession inserts it.
    getSesskey: async () => NATIVE_SESSKEY,
    noSessionUpdate: !options.userInitiated,
    ...(options.dailyBudget !== undefined ? { dailyBudget: options.dailyBudget } : {}),
    // Every build since 26 Nov 2026 (owner's decision, docs/ios/PENJAGA-SESI.md A2): the Diagnostik screen shows it.
    sessionAge: createSessionAgeLogger(store),
    // One login answer is never enough: a second, separate ask after 2 to 5 seconds must agree.
    confirmLogin: { wait: () => new Promise((resolve) => setTimeout(resolve, confirmDelayMs())) },
    // Only then does the vault end the session (the one place that decides; native MemoticSession.endSession).
    onSessionEnded: async (why) => void (await MemoticSession.endSession({ reason: why })),
    // A kill switch stays in the sync contract; Memotic has no release feed of its own to enforce.
    updateRequired: async () => false,
  });
}

/** 2 to 5 seconds, so the second ask is a separate moment. */
export const confirmDelayMs = (random: () => number = Math.random): number => 2000 + Math.floor(random() * 3000);

export async function syncNow(platform: Platform, options: { userInitiated: boolean; dev?: boolean; onStage?: SyncDeps['onStage'] }): Promise<SyncOutcome> {
  // pnpm mobile:web: the demo account stays as it is (no request ever leaves the browser).
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return fakeStages(platform, options.onStage);
  // Offline: nothing to try, the latest data stays.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { status: 'offline' };
  return runSync({ client: sikolaClient(platform, options), store: platform.store, clock: platform.clock, trigger: 'manual', onStage: options.onStage });
}

/** Presensi's Perbarui or an opened view: always the user's own request. */
export function refreshPresensi(platform: Platform, target: 'recap' | 'detail', courseId: number | null, force: boolean): Promise<PresensiOutcome> {
  // ?presensi=slow keeps it loading, for the skeleton's screenshot.
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return new Promise((resolve) => setTimeout(() => resolve({ status: 'fresh' }), new URLSearchParams(location.search).get('presensi') === 'slow' ? 60_000 : 0));
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve({ status: 'failed', reason: 'offline' });
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return refreshPresensiForCurrent({ client: sikolaClient(platform, { userInitiated: true }), store: platform.store, clock: platform.clock, timeZone }, target, courseId, force);
}

/** The client for "Lihat nilai": SOMAS through MemoticSession, or the made-up pages of pnpm mobile:web. */
async function gradesClient(platform: Platform): Promise<MoodleClient> {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return (await import('./fake/grades')).fakeGradesClient(platform.store);
  return sikolaClient(platform, { userInitiated: true });
}

/** "Lihat nilai" on a task: its course's grade report, or its own page (tasks/grade-service.ts); only on a tap. */
export async function taskGrade(platform: Platform, cmid: number, again: boolean): Promise<TaskGradeOutcome> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { status: 'failed', reason: 'offline' };
  return taskGradeForCurrent({ client: await gradesClient(platform), store: platform.store, clock: platform.clock }, cmid, again);
}

/** Tugas opened: the grade reports of the followed courses not read in a day, a few at a time (tasks/grade-sweep.ts). */
export async function sweepGrades(platform: Platform): Promise<SweepResult> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { read: 0, markedDone: 0 };
  return gradeSweep({ client: await gradesClient(platform), store: platform.store, clock: platform.clock }, SWEEP_OPEN);
}

/** "Lihat nilai" on a course (the dashboard's course filter): one page for all its assignments; only on a tap. */
export async function courseGrades(platform: Platform, courseId: number, again: boolean): Promise<CourseGradeOutcome> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { status: 'failed', reason: 'offline' };
  return courseGradesForCurrent({ client: await gradesClient(platform), store: platform.store, clock: platform.clock }, courseId, again);
}

/** After a successful sign-in: forget "expired" and fetch right away. */
export async function syncAfterLogin(platform: Platform, dev = false, onStage?: SyncDeps['onStage']): Promise<SyncOutcome> {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') {
    const { seedDemo } = await import('./fake/demo');
    await seedDemo(platform.store, platform.clock.now());
    return fakeStages(platform, onStage);
  }
  if ((await readSession(platform.store)).state === 'EXPIRED') await writeSession(platform.store, platform.clock, 'UNKNOWN');
  return syncNow(platform, { userInitiated: true, dev, onStage });
}

export async function lastSyncAt(platform: Platform): Promise<UnixSeconds | null> {
  const userId = await currentUser(platform.store);
  return userId === null ? null : ((await readUser(platform.store, userId, 'sync')).lastSyncAt ?? null);
}

/**
 * Perbarui within core's 2-minute pause after a good sync (runSync answers
 * FRESH and sends nothing): the app says "Sudah terbaru" without a spinner.
 */
export async function manualFresh(platform: Platform): Promise<boolean> {
  const last = await lastSyncAt(platform);
  return last !== null && platform.clock.now() - last < MANUAL_COOLDOWN_SEC;
}

/** Back in the foreground: sync only when the data is older than 15 minutes. */
export function resumeNeedsSync(last: UnixSeconds | null, now: UnixSeconds): boolean {
  return last === null || now - last >= RESUME_STALE_SEC;
}

/**
 * Back in the foreground with data from 5 to 15 minutes ago: one light
 * check (session, calendar, notifications; core's trigger "popup", the
 * opening of the app), so news found since then shows without a full sync.
 * The screen is already on, so it wakes nothing that was asleep.
 */
export function resumeNeedsCheck(last: UnixSeconds | null, now: UnixSeconds): boolean {
  return last !== null && now - last >= RESUME_CHECK_SEC && now - last < RESUME_STALE_SEC;
}

/** The light check when the app opens: the user's own activity, like a sync on open. */
export async function checkNow(platform: Platform): Promise<SyncOutcome> {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return { status: 'skipped', reason: 'FRESH' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { status: 'offline' };
  return runSync({ client: sikolaClient(platform, { userInitiated: true }), store: platform.store, clock: platform.clock, trigger: 'popup' });
}

/** The Progress screen's Perbarui: the course list alone, so its completion percentages are fresh. */
export async function refreshProgress(platform: Platform): Promise<{ status: 'ok' } | { status: 'failed'; reason: string }> {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return { status: 'ok' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { status: 'failed', reason: 'offline' };
  const userId = await currentUser(platform.store);
  if (userId === null) return { status: 'failed', reason: 'no_user' };
  const outcome = await sikolaClient(platform, { userInitiated: true }).callBatch([calls.enrolledCourses('all')], { source: 'manual' });
  if (outcome.kind !== 'ok') return { status: 'failed', reason: outcome.kind };
  const parsed = parseCall('core_course_get_enrolled_courses_by_timeline_classification', outcome.results[0]!);
  if (!parsed.ok) return { status: 'failed', reason: parsed.status === 'CALL_ERROR' ? parsed.errorcode : parsed.status };
  const reported = new Map(parsed.data.courses.map((c) => [c.id, c] as const));
  const courses = await readUser(platform.store, userId, 'courses');
  const next = courses.map((course) => {
    const item = reported.get(course.id);
    if (!item) return course;
    const progress = typeof item.progress === 'number' ? Math.round(item.progress) : null;
    return { ...course, progress, hasProgress: item.hasprogress ?? progress !== null };
  });
  await writeUserIfCurrent(platform.store, userId, 'courses', next);
  const sync = await readUser(platform.store, userId, 'sync');
  await writeUserIfCurrent(platform.store, userId, 'sync', { ...sync, lastCourseListAt: platform.clock.now() });
  return { status: 'ok' };
}

/** A course detail's units: sections, modules and their completion state. Cached 6 hours. */
export async function refreshCourseUnits(platform: Platform, courseId: number, force = false) {
  if (__MEMOTIC_WEB_FAKE__ && import.meta.env.MODE === 'web') return { status: 'ok' as const, contents: { fetchedAt: platform.clock.now(), units: [] } };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { status: 'failed' as const, reason: 'offline' };
  const userId = await currentUser(platform.store);
  if (userId === null) return { status: 'failed' as const, reason: 'no_user' };
  return fetchCourseContents({ client: sikolaClient(platform, { userInitiated: true }), store: platform.store, clock: platform.clock, userId, courseId, force });
}

/**
 * pnpm mobile:web: the demo's stages at a believable pace (no request ever
 * leaves the browser). ?prep=fail fails the tasks, ?prep=partial the attendance.
 */
async function fakeStages(platform: Platform, onStage?: SyncDeps['onStage']): Promise<SyncOutcome> {
  const mode = new URLSearchParams(location.search).get('prep');
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await wait(500);
  if (mode === 'fail') {
    onStage?.('tasks', 'failed');
    return { status: 'server_error' };
  }
  onStage?.('tasks', 'ok');
  await wait(300);
  onStage?.('courses', 'ok');
  await wait(400);
  onStage?.('attendance', mode === 'partial' ? 'failed' : 'ok');
  return { status: 'ok', at: platform.clock.now(), tasks: 0, courseListFetched: false };
}
