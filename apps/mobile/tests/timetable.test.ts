// The week board's arithmetic (calendar/timetable.ts): which row a start time
// falls in, which seven days a week has, and where a class and a deadline land.

import { describe, expect, it } from 'vitest';
import { boardCounts, mondayOf, nowFraction, slotOf, weekBoard, weekOf, type BoardTask, type ClassSlot } from '@memotic/core/calendar/timetable';

const slot = (over: Partial<ClassSlot> = {}): ClassSlot => ({ id: 'c1', name: 'Intro to Statistics', day: 0, start: '08:00', end: '09:40', room: 'Lab 2', color: 1, ...over });
const task = (over: Partial<BoardTask> = {}): BoardTask => ({ id: 't1', title: 'CAT 1', courseName: 'Statistics', dateKey: '2026-12-02', time: '23:59', color: 2, ...over });

describe('the week', () => {
  it('starts on Monday, so Sunday belongs to the week before it', () => {
    expect(mondayOf('2026-11-30')).toBe('2026-11-30');
    expect(mondayOf('2026-12-06')).toBe('2026-11-30');
    expect(weekOf('2026-12-02')).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  });
});

describe('rows', () => {
  it('hold the three hours from their start', () => {
    expect(slotOf('07:00')).toBe(0);
    expect(slotOf('09:59')).toBe(0);
    expect(slotOf('10:00')).toBe(1);
    expect(slotOf('13:05')).toBe(2);
    expect(slotOf('16:00')).toBe(3);
    expect(slotOf('19:30')).toBe(4);
  });

  it('take an early or late time into the nearest row', () => {
    expect(slotOf('06:00')).toBe(0);
    expect(slotOf('23:59')).toBe(4);
  });

  it('show a now line only inside 07:00–22:00', () => {
    expect(nowFraction(6 * 60)).toBeNull();
    expect(nowFraction(22 * 60 + 1)).toBeNull();
    expect(nowFraction(7 * 60)).toBe(0);
    expect(nowFraction(22 * 60)).toBe(1);
    expect(Math.abs(nowFraction(14 * 60 + 30)! - 0.5)).toBeLessThan(1e-9);
  });
});

describe('the board', () => {
  it('repeats a class on its weekday and puts a deadline on its own date', () => {
    const days = weekBoard({
      dates: weekOf('2026-12-02'),
      classes: [slot(), slot({ id: 'c2', day: 2, name: 'Microeconomics', start: '14:00', end: '16:00', color: 4 })],
      tasks: [task()],
    });
    expect(days).toHaveLength(7);
    expect(days[0]!.slots[0]).toHaveLength(1);
    expect(days[0]!.slots[0]![0]).toMatchObject({ kind: 'class', time: '08:00–09:40', detail: 'Lab 2' });
    expect(days[2]!.slots[2]![0]!.title).toBe('Microeconomics');
    // Wednesday 23:59 is the last row, and it reads as a deadline.
    expect(days[2]!.slots[4]).toHaveLength(1);
    expect(days[2]!.slots[4]![0]).toMatchObject({ kind: 'task', time: 'due 23:59' });
    expect(boardCounts(days)).toEqual({ blocks: 3, tasks: 1, classes: 2 });
  });

  it('keeps two classes in one row, earliest first', () => {
    const days = weekBoard({
      dates: weekOf('2026-11-30'),
      classes: [slot({ id: 'late', start: '09:00', end: '09:50', name: 'Late' }), slot({ id: 'early', start: '07:30', end: '08:20', name: 'Early' })],
      tasks: [],
    });
    expect(days[0]!.slots[0]!.map((b) => b.title)).toEqual(['Early', 'Late']);
  });

  it('does not draw a deadline from another week', () => {
    const days = weekBoard({ dates: weekOf('2027-01-06'), classes: [], tasks: [task()] });
    expect(boardCounts(days).blocks).toBe(0);
  });
});
