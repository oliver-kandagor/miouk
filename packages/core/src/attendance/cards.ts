// Attendance as stat cards (owner's ask, 30 Nov 2026): the units attended, the
// assignments, the CATs and the exams of every course the student follows,
// plus one overall gauge and one card per course.
//
// Pure. It reads only what Memotic already keeps — the course list, the calendar
// tasks, their local state and the attendance recap — so opening the screen
// still contacts SOMAS for nothing.
//
// Where the numbers come from:
// - units: the sessions SOMAS's attendance activity recorded for the course
//   (RecapRow.taken). That is the "number of modules attended" the student
//   sees on SOMAS.
// - assignments: calendar tasks whose module is 'assign'.
// - CATs and exams: calendar tasks whose module is 'quiz', told apart by the
//   name SOMAS gives them ("CONTINOUS ASSESSMENT TEST 1_2026/2027",
//   "FINAL EXAMINATION_OCTOBER 2026"). Practice quizzes are neither.
// A task counts as done when it is marked done here, when SOMAS stopped
// listing it (handed in), or when Memotic read a grade for it.

import type { CourseId, Task, UnixSeconds } from '../types';
import { averagePercent } from '../presensi/service';
import type { RecapRow, SessionRow } from '../presensi/types';
import { gradedCmIds } from '../tasks/grade-view';
import { getTaskState, type TaskStateMap } from '../tasks/local-state';

/** The kind of graded assessment a quiz task is, from the name SOMAS gives it. */
export type AssessmentKind = 'cat' | 'exam' | 'quiz';

const EXAM = /\bexam(?:ination)?s?\b|\bfinal\b|end of (?:module|semester) (?:assessment|exam(?:ination)?)/i;
const CAT = /\bcat\b|\bcats\b|continuous assessment|continous assessment|assessment test/i;

/** "FINAL EXAMINATION_OCTOBER 2026" -> 'exam'; "CONTINOUS ASSESSMENT TEST 1" -> 'cat'. */
export function classifyAssessment(name: string): AssessmentKind {
  if (EXAM.test(name)) return 'exam';
  if (CAT.test(name)) return 'cat';
  return 'quiz';
}

/** How many of a kind there are, and how many are finished. */
export interface Count {
  done: number;
  total: number;
}

/** One course's row of numbers. */
export interface CourseProgress {
  courseId: CourseId;
  /** The attendance percent SOMAS gives; null when it has no sessions yet. */
  percent: number | null;
  /** Sessions attended (the modules SOMAS recorded). */
  units: number;
  assignments: Count;
  cats: Count;
  exams: Count;
}

/** A slice of the split bar under the gauge. */
export interface GaugeBucket {
  key: 'onTrack' | 'behind' | 'noData';
  /** Courses in this slice. */
  courses: number;
}

export interface AttendanceCards {
  /** Courses in each slice, the same order as the bar. */
  buckets: GaugeBucket[];
  /** Average attendance across the courses that have sessions; null when none has. */
  percent: number | null;
  /** Units attended across every followed course. */
  units: number;
  /** How many followed courses have attendance on SOMAS at all. */
  withSessions: number;
  totals: { assignments: Count; cats: Count; exams: Count };
  courses: CourseProgress[];
}

export interface CardsInput {
  /** The followed courses, in the order the screen shows them. */
  followed: readonly CourseId[];
  tasks: readonly Task[];
  taskState: TaskStateMap;
  /** The attendance recap rows (presensi/service.ts), any order. */
  rows: readonly RecapRow[] | undefined;
  /** Attendance percent at or above which a course counts as on track. */
  goal: number;
  now: UnixSeconds;
  /** cmids Memotic knows were graded (tasks/grade-view.ts gradedCmIds); optional. */
  graded?: ReadonlySet<number>;
}

/** The default goal of the gauge: 75% attendance. */
export const ATTENDANCE_GOAL = 75;

const empty = (): Count => ({ done: 0, total: 0 });

/** The card a quiz task belongs to; null for the practice quizzes nobody is counted on. */
function kindOfQuiz(name: string): 'cats' | 'exams' | null {
  const kind = classifyAssessment(name);
  return kind === 'quiz' ? null : kind === 'cat' ? 'cats' : 'exams';
}

/** A task is finished when it was marked done, left SOMAS's list, or was graded. */
function isDone(task: Task, state: TaskStateMap, graded: ReadonlySet<number>): boolean {
  if (getTaskState(state, task.eventId).doneManually) return true;
  if (task.missingSince !== null) return true;
  return task.cmId !== null && graded.has(task.cmId);
}

export function buildAttendanceCards(input: CardsInput): AttendanceCards {
  const graded = input.graded ?? new Set<number>();
  const byCourse = new Map(input.followed.map((id) => [id, { id, assignments: empty(), cats: empty(), exams: empty() }]));
  const followed = new Set(input.followed);

  for (const task of input.tasks) {
    const slot = byCourse.get(task.courseId);
    if (!slot || !followed.has(task.courseId)) continue;
    if (task.module !== 'assign' && task.module !== 'quiz') continue;
    // A quiz beyond its kind (practice, knowledge checks) is not an assessment the student is counted on.
    const kind = task.module === 'assign' ? 'assignments' : kindOfQuiz(task.name);
    if (kind === null) continue;
    const count = slot[kind];
    count.total += 1;
    if (isDone(task, input.taskState, graded)) count.done += 1;
  }

  const rowOf = new Map((input.rows ?? []).map((r) => [r.courseId, r]));
  const courses: CourseProgress[] = input.followed.map((courseId) => {
    const slot = byCourse.get(courseId)!;
    const row = rowOf.get(courseId);
    return {
      courseId,
      percent: row?.percent ?? null,
      units: row?.taken ?? 0,
      assignments: slot.assignments,
      cats: slot.cats,
      exams: slot.exams,
    };
  });

  const totals = { assignments: empty(), cats: empty(), exams: empty() };
  for (const c of courses) {
    totals.assignments.done += c.assignments.done;
    totals.assignments.total += c.assignments.total;
    totals.cats.done += c.cats.done;
    totals.cats.total += c.cats.total;
    totals.exams.done += c.exams.done;
    totals.exams.total += c.exams.total;
  }

  // The gauge averages the courses that have a percent, like attendanceSummary does,
  // so one course without sessions does not drag the average down to nothing.
  const scored = courses.filter((c) => c.percent !== null);
  const buckets: GaugeBucket[] = [
    { key: 'onTrack', courses: scored.filter((c) => (c.percent as number) >= input.goal).length },
    { key: 'behind', courses: scored.filter((c) => (c.percent as number) < input.goal).length },
    { key: 'noData', courses: courses.length - scored.length },
  ];

  return {
    buckets,
    percent: averagePercent(input.rows ?? []),
    units: courses.reduce((sum, c) => sum + c.units, 0),
    withSessions: scored.length,
    totals,
    courses,
  };
}

/** The share of the followed courses in a bucket, 0 to 100; null when no course is followed. */
export function bucketShare(buckets: readonly GaugeBucket[], key: GaugeBucket['key']): number | null {
  const total = buckets.reduce((sum, b) => sum + b.courses, 0);
  if (total === 0) return null;
  const bucket = buckets.find((b) => b.key === key);
  return bucket ? Math.round((bucket.courses / total) * 100) : null;
}

/** "3 of 5 finished", the line under an assessment card; a kind with nothing is "none yet". */
export function countPercent(count: Count): number | null {
  return count.total === 0 ? null : Math.round((count.done / count.total) * 100);
}

/** One course's assignments, CATs and exams for the detail view, the same rules as the cards above. */
export interface AssessmentItem {
  eventId: number;
  name: string;
  kind: 'assignment' | 'cat' | 'exam';
  done: boolean;
  dueAt: UnixSeconds | null;
}

export function assessmentItems(input: { courseId: CourseId; tasks: readonly Task[]; taskState: TaskStateMap; graded?: ReadonlySet<number> }): AssessmentItem[] {
  const graded = input.graded ?? new Set<number>();
  const out: AssessmentItem[] = [];
  for (const task of input.tasks) {
    if (task.courseId !== input.courseId) continue;
    if (task.module !== 'assign' && task.module !== 'quiz') continue;
    const kind = task.module === 'assign' ? 'assignment' : classifyAssessment(task.name);
    if (kind === 'quiz') continue;
    out.push({ eventId: task.eventId, name: task.name, kind, done: isDone(task, input.taskState, graded), dueAt: task.dueAt });
  }
  return out.sort((a, b) => (a.dueAt ?? Number.POSITIVE_INFINITY) - (b.dueAt ?? Number.POSITIVE_INFINITY) || a.name.localeCompare(b.name));
}

/** What the sessions of one course contain, by status; `attended` is present, late or excused. */
export interface SessionBreakdown {
  total: number;
  present: number;
  late: number;
  excused: number;
  absent: number;
  unknown: number;
  attended: number;
}

export function sessionBreakdown(sessions: readonly SessionRow[]): SessionBreakdown {
  const out: SessionBreakdown = { total: sessions.length, present: 0, late: 0, excused: 0, absent: 0, unknown: 0, attended: 0 };
  for (const s of sessions) out[s.status] += 1;
  out.attended = out.present + out.late + out.excused;
  return out;
}

/** Where a course stands against the attendance goal, from its points (not a guess from its percent). */
export interface GoalProjection {
  kind: 'above' | 'below' | 'unknown';
  /** Sessions still missable (above) or needed to reach the goal (below). */
  sessions: number;
  /** Points of percentage between the course and the goal; 0 above it. */
  gap: number;
  /** The attendance percent the projection used; null when there is no number yet. */
  percent: number | null;
}

export function goalProjection(row: RecapRow, goal: number): GoalProjection {
  const percent = row.percent ?? (row.points && row.points.max > 0 ? (row.points.got / row.points.max) * 100 : null);
  if (percent === null || row.taken <= 0) return { kind: 'unknown', sessions: 0, gap: 0, percent };
  const g = goal / 100;
  if (!row.points || row.points.max <= 0) return { kind: percent >= goal ? 'above' : 'below', sessions: 0, gap: percent >= goal ? 0 : Math.round((goal - percent) * 10) / 10, percent };
  // Each recorded session carries the same share of the points, so the next ones do too.
  const perSession = row.points.max / row.taken;
  if (percent >= goal) {
    const missable = Math.floor((row.points.got / g - row.points.max) / perSession + 1e-9);
    return { kind: 'above', sessions: Math.max(0, missable), gap: 0, percent };
  }
  const needed = Math.ceil((g * row.points.max - row.points.got) / (perSession * (1 - g)) - 1e-9);
  return { kind: 'below', sessions: Math.max(1, needed), gap: Math.round((goal - percent) * 10) / 10, percent };
}
