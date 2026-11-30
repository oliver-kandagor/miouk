// A course's sections (units) and modules, read only when its detail opens.
// The course format state carries the sections and their module order;
// core_completion says which activities the student has completed. Together
// they give per-unit progress without a separate course-contents call.

import { calls } from '../moodle/calls';
import type { MoodleClient } from '../moodle/client';
import { parseCall, type FunctionData } from '../moodle/schemas';
import { readUser, writeUserIfCurrent } from '../storage';
import type { Clock, CourseContents, CourseId, CourseModuleInfo, CourseUnitInfo, KeyValueStore, UserId } from '../types';

/** A course's unit list is re-read after this; opening the detail uses the stored one. */
export const COURSE_CONTENTS_TTL_SEC = 6 * 3600;

type State = FunctionData<'core_courseformat_get_state'>;
type Status = FunctionData<'core_completion_get_activities_completion_status'>['statuses'][number];

/** State sections plus completion statuses reduced to what the phone shows. */
export function unitsFromState(state: State, statuses: readonly Status[]): CourseUnitInfo[] {
  const modules = new Map(state.cm.map((cm) => [cm.id, cm] as const));
  const byCm = new Map(statuses.map((status) => [status.cmid, status] as const));
  return state.section
    .filter((section) => section.visible)
    .sort((a, b) => a.number - b.number)
    .map((section) => ({
      id: section.id,
      section: section.number,
      name: (section.title || section.rawtitle || '').trim(),
      visible: section.visible,
      modules: section.cmlist
        .map((cmId) => modules.get(cmId))
        .filter((cm): cm is NonNullable<typeof cm> => cm !== undefined && cm.visible)
        .map((cm): CourseModuleInfo => {
          const status = byCm.get(cm.id);
          const completion = status?.tracking ?? 0;
          const done = status !== undefined && (status.state === 1 || status.state === 2);
          return {
            cmId: cm.id,
            name: cm.name,
            modname: cm.module,
            url: cm.url ?? null,
            visible: cm.visible,
            uservisible: cm.uservisible,
            completion,
            done,
          };
        }),
    }));
}

/** Completed tracked activities over all tracked ones; null when the unit tracks none. */
export function unitProgress(unit: CourseUnitInfo): { done: number; total: number; percent: number | null } {
  const tracked = unit.modules.filter((module) => module.uservisible && module.completion > 0);
  const done = tracked.filter((module) => module.done).length;
  return { done, total: tracked.length, percent: tracked.length === 0 ? null : Math.round((done / tracked.length) * 100) };
}

export async function readCourseContents(store: KeyValueStore, userId: UserId, courseId: CourseId): Promise<CourseContents | null> {
  const all = await readUser(store, userId, 'courseContents');
  return all[String(courseId)] ?? null;
}

export interface CourseContentsDeps {
  client: MoodleClient;
  store: KeyValueStore;
  clock: Clock;
  userId: UserId;
  courseId: CourseId;
  /** The app bar's Perbarui: read even within the cache window. */
  force?: boolean;
}

export type CourseContentsOutcome = { status: 'ok' | 'fresh'; contents: CourseContents } | { status: 'failed'; reason: string };

export async function refreshCourseContents(deps: CourseContentsDeps): Promise<CourseContentsOutcome> {
  const cached = await readCourseContents(deps.store, deps.userId, deps.courseId);
  if (!deps.force && cached && deps.clock.now() - cached.fetchedAt < COURSE_CONTENTS_TTL_SEC) return { status: 'fresh', contents: cached };

  const outcome = await deps.client.callBatch([calls.courseformatState(deps.courseId)], { source: 'manual' });
  if (outcome.kind !== 'ok') return { status: 'failed', reason: outcome.kind };
  const state = parseCall('core_courseformat_get_state', outcome.results[0]!);
  if (!state.ok) return { status: 'failed', reason: state.status === 'CALL_ERROR' ? state.errorcode : state.status };

  // Completion tracking is optional on a Moodle site. If SOMAS does not expose it,
  // still show the units and modules; they just carry no progress.
  let statuses: Status[] = [];
  const statusOutcome = await deps.client.callBatch([calls.completionStatus(deps.courseId, deps.userId)], { source: 'manual' });
  if (statusOutcome.kind === 'ok') {
    const status = parseCall('core_completion_get_activities_completion_status', statusOutcome.results[0]!);
    if (status.ok) statuses = status.data.statuses;
  }

  const contents: CourseContents = { fetchedAt: deps.clock.now(), units: unitsFromState(state.data, statuses) };
  const all = await readUser(deps.store, deps.userId, 'courseContents');
  await writeUserIfCurrent(deps.store, deps.userId, 'courseContents', { ...all, [String(deps.courseId)]: contents });
  return { status: 'ok', contents };
}
