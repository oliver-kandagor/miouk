// The student's own weekly timetable (28 Nov 2026): the classes Memotic cannot
// read anywhere — SOMAS has no timetable service and OUK publishes none —
// entered once on the phone, plus what SOMAS does know: assignment deadlines
// with their times. Pure, so the board is tested without a phone.
//
// One board is a week: seven days from Monday, and SLOT_HOURS slots of three
// hours each. A class or a deadline lands in the slot its start time falls in;
// a slot may hold several, so a cell grows instead of dropping one.

import { z } from 'zod';
import { addDays, weekday } from './dates.ts';

/** Monday first, as the board reads. */
export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const CLASS_NAME_MAX = 60;
export const ROOM_MAX = 24;
/** A phone timetable stays small: 40 classes is already 8 a day. */
export const MAX_CLASSES = 40;

const timeOf = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const classSlotSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{1,40}$/),
    name: z.string().trim().min(1).max(CLASS_NAME_MAX),
    /** 0 = Monday … 6 = Sunday, the board's own order. */
    day: z.number().int().min(0).max(6),
    start: timeOf,
    end: timeOf,
    room: z.string().trim().max(ROOM_MAX).catch(''),
    /** The course tint the block takes, 1 to 7. */
    color: z.number().int().min(1).max(7),
  })
  .superRefine((v, ctx) => {
    if (v.end <= v.start) ctx.addIssue({ code: 'custom', message: 'end must come after start' });
  });

export type ClassSlot = z.infer<typeof classSlotSchema>;

/** Anything unreadable falls back to an empty timetable instead of a broken screen. */
export const timetableSchema = z.array(classSlotSchema).max(MAX_CLASSES).catch([]);

/** The board's rows: three hours each from 07:00 to 22:00. */
export const SLOT_START_HOURS = [7, 10, 13, 16, 19] as const;
export const SLOT_MINUTES = 180;

export function minutesOf(time: string): number {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return h * 60 + m;
}

/** "HH:MM" for a count of minutes since midnight. */
export function timeOf_(minutes: number): string {
  const h = Math.floor((((minutes % 1440) + 1440) % 1440) / 60);
  const m = ((minutes % 60) + 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** The row a start time belongs to; anything before 07:00 sits in the first, after 22:00 in the last. */
export function slotOf(time: string): number {
  const minutes = minutesOf(time);
  const index = Math.floor((minutes - SLOT_START_HOURS[0]! * 60) / SLOT_MINUTES);
  return Math.min(SLOT_START_HOURS.length - 1, Math.max(0, index));
}

/** Where the now-line sits, as a share of the whole grid; null outside 07:00–22:00. */
export function nowFraction(nowMinute: number): number | null {
  const from = SLOT_START_HOURS[0]! * 60;
  const to = from + SLOT_MINUTES * SLOT_START_HOURS.length;
  if (nowMinute < from || nowMinute > to) return null;
  return (nowMinute - from) / (to - from);
}

/** A deadline as the board reads it: the time is already local. */
export interface BoardTask {
  id: string;
  title: string;
  /** The course it belongs to, when it is known. */
  courseName: string;
  dateKey: string;
  time: string;
  color: number;
}

export interface BoardBlock {
  kind: 'class' | 'task';
  id: string;
  title: string;
  /** "08:00–09:40" for a class, "due 23:59" for a deadline. */
  time: string;
  /** The room, or the course a deadline belongs to; may be ''. */
  detail: string;
  color: number;
}

export interface BoardDay {
  dateKey: string;
  weekday: Weekday;
  /** One entry per slot, in SLOT_START_HOURS order. */
  slots: BoardBlock[][];
}

/** Monday of the week `dateKey` falls in. */
export function mondayOf(dateKey: string): string {
  return addDays(dateKey, -((weekday(dateKey) + 6) % 7));
}

/** The seven days of the week `dateKey` falls in, Monday first. */
export function weekOf(dateKey: string): string[] {
  const monday = mondayOf(dateKey);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Classes now showing on the board, and deadlines in the same days. */
export function weekBoard({ dates, classes, tasks }: { dates: readonly string[]; classes: readonly ClassSlot[]; tasks: readonly BoardTask[] }): BoardDay[] {
  return dates.map((dateKey, day) => {
    const slots: BoardBlock[][] = SLOT_START_HOURS.map(() => []);
    for (const c of classes) {
      if (c.day !== day) continue;
      slots[slotOf(c.start)]!.push({ kind: 'class', id: c.id, title: c.name, time: `${c.start}–${c.end}`, detail: c.room, color: c.color });
    }
    for (const t of tasks) {
      if (t.dateKey !== dateKey) continue;
      slots[slotOf(t.time)]!.push({ kind: 'task', id: t.id, title: t.title, time: `due ${t.time}`, detail: t.courseName, color: t.color });
    }
    for (const cell of slots) cell.sort((a, b) => a.time.localeCompare(b.time));
    return { dateKey, weekday: WEEKDAYS[day]!, slots };
  });
}

/** How many blocks the board holds, and how many are deadlines. */
export function boardCounts(days: readonly BoardDay[]): { blocks: number; tasks: number; classes: number } {
  let tasks = 0;
  let classes = 0;
  for (const d of days) for (const cell of d.slots) for (const b of cell) (b.kind === 'task' ? tasks++ : classes++);
  return { blocks: tasks + classes, tasks, classes };
}
