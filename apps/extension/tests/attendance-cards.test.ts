import { describe, expect, it } from 'vitest';
import { ATTENDANCE_GOAL, bucketShare, buildAttendanceCards, classifyAssessment, countPercent } from '@memotic/core/attendance/cards';
import type { RecapRow } from '@memotic/core/presensi/types';
import type { Task } from '@memotic/core/types';

const NOW = 1_800_000_000;

function task(id: number, courseId: number, module: 'assign' | 'quiz', name: string, extra: Partial<Task> = {}): Task {
  return { eventId: id, cmId: id * 10, courseId, name, module, dueAt: null, url: '', overdue: false, firstSeenAt: NOW, lastSeenAt: NOW, missingSince: null, ...extra };
}

const row = (courseId: number, taken: number, percent: number | null, got = 0, max = 0): RecapRow => ({ courseId, cmid: courseId * 100, taken, points: max > 0 ? { got, max } : null, percent });

describe('telling a CAT and an exam apart by the name SOMAS gives', () => {
  it.each([
    ['CONTINOUS ASSESSMENT TEST 1_2026/2027', 'cat'],
    ['Continuous Assessment Test 2', 'cat'],
    ['CAT 1', 'cat'],
    ['FINAL EXAMINATION_OCTOBER 2026', 'exam'],
    ['CSF 123: 2026 AUGUST FINAL EXAMINATION', 'exam'],
    ['EXAMINATION - 7 OCTOBER 2026', 'exam'],
    ['End of module assessment', 'exam'],
    ['Knowledge check', 'quiz'],
    ['Practical task', 'quiz'],
    ['Module 1 - Quiz', 'quiz'],
  ] as const)('%s -> %s', (name, kind) => {
    expect(classifyAssessment(name)).toBe(kind);
  });
});

describe('the attendance cards', () => {
  const tasks = [
    task(1, 10, 'assign', 'Assignment 1'),
    task(2, 10, 'assign', 'Assignment 2', { missingSince: NOW }),
    task(3, 10, 'quiz', 'CONTINOUS ASSESSMENT TEST 1'),
    task(4, 10, 'quiz', 'FINAL EXAMINATION'),
    task(5, 10, 'quiz', 'Knowledge check'),
    task(6, 20, 'assign', 'Module 3 Assignment'),
    task(7, 20, 'quiz', 'CAT 2'),
  ];

  it('counts every kind per course, ignoring other courses and practice quizzes', () => {
    const cards = buildAttendanceCards({ followed: [10, 20], tasks, taskState: {}, rows: undefined, goal: ATTENDANCE_GOAL, now: NOW });
    expect(cards.courses).toHaveLength(2);
    expect(cards.courses[0]).toMatchObject({ courseId: 10, units: 0, assignments: { done: 1, total: 2 }, cats: { done: 0, total: 1 }, exams: { done: 0, total: 1 } });
    expect(cards.courses[1]).toMatchObject({ courseId: 20, assignments: { done: 0, total: 1 }, cats: { done: 0, total: 1 }, exams: { done: 0, total: 0 } });
    expect(cards.totals.assignments).toEqual({ done: 1, total: 3 });
    expect(cards.totals.cats).toEqual({ done: 0, total: 2 });
    expect(cards.totals.exams).toEqual({ done: 0, total: 1 });
  });

  it('counts a task done when it is marked done or read as graded', () => {
    const state = { '3': { eventId: 3, doneManually: true, snoozedUntil: null, steps: [], note: '' } };
    const cards = buildAttendanceCards({ followed: [10], tasks, taskState: state, rows: undefined, goal: ATTENDANCE_GOAL, now: NOW, graded: new Set([40]) });
    expect(cards.totals.cats).toEqual({ done: 1, total: 1 });
    expect(cards.totals.exams).toEqual({ done: 1, total: 1 });
  });

  it('takes the units from the attendance recap and splits the courses against the goal', () => {
    const cards = buildAttendanceCards({
      followed: [10, 20, 30],
      tasks: [],
      taskState: {},
      rows: [row(10, 7, 87.5, 14, 16), row(20, 3, 40, 2, 10)],
      goal: ATTENDANCE_GOAL,
      now: NOW,
    });
    expect(cards.units).toBe(10);
    expect(cards.withSessions).toBe(2);
    expect(cards.percent).toBe(61.5);
    expect(cards.buckets).toEqual([
      { key: 'onTrack', courses: 1 },
      { key: 'behind', courses: 1 },
      { key: 'noData', courses: 1 },
    ]);
    expect(bucketShare(cards.buckets, 'noData')).toBe(33);
  });

  it('has no share and no percent when nothing is followed or fetched', () => {
    const cards = buildAttendanceCards({ followed: [], tasks: [], taskState: {}, rows: undefined, goal: ATTENDANCE_GOAL, now: NOW });
    expect(cards.percent).toBeNull();
    expect(cards.units).toBe(0);
    expect(bucketShare(cards.buckets, 'onTrack')).toBeNull();
    expect(cards.totals.assignments).toEqual({ done: 0, total: 0 });
  });

  it('a kind with nothing known has no percent', () => {
    expect(countPercent({ done: 0, total: 0 })).toBeNull();
    expect(countPercent({ done: 1, total: 4 })).toBe(25);
  });
});
