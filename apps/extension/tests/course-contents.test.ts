import { describe, expect, it } from 'vitest';
import { unitProgress, unitsFromState } from '@memotic/core/courses/contents';
import type { FunctionData } from '@memotic/core/moodle/schemas';

const state = {
  course: { id: 2 },
  section: [
    { id: 10, number: 1, title: 'Unit 1: Foundations', visible: true, cmlist: [101, 102, 103], current: false },
    { id: 11, number: 2, title: '', rawtitle: 'Unit 2', visible: true, cmlist: [], current: false },
    { id: 12, number: 3, title: 'Hidden unit', visible: false, cmlist: [], current: false },
  ],
  cm: [
    { id: 101, name: 'Assignment 1', modname: 'Assignment', module: 'assign', url: 'https://somas.ouk.ac.ke/mod/assign/view.php?id=101', visible: true, uservisible: true, sectionid: 10 },
    { id: 102, name: 'Reading', modname: 'File', module: 'resource', visible: true, uservisible: true, sectionid: 10 },
    { id: 103, name: 'Hidden task', modname: 'Assignment', module: 'assign', visible: false, uservisible: false, sectionid: 10 },
  ],
} as unknown as FunctionData<'core_courseformat_get_state'>;

const statuses = [
  { cmid: 101, state: 1, tracking: 2 },
  { cmid: 102, state: 0, tracking: 0 },
  { cmid: 103, state: 0, tracking: 1 },
] as FunctionData<'core_completion_get_activities_completion_status'>['statuses'];

describe("a course's units and modules", () => {
  it('keeps visible sections and modules, and reads the completion state', () => {
    const units = unitsFromState(state, statuses);
    expect(units).toHaveLength(2);
    expect(units[0]).toMatchObject({ id: 10, section: 1, name: 'Unit 1: Foundations' });
    expect(units[0]!.modules.map((m) => m.cmId)).toEqual([101, 102]);
    expect(units[0]!.modules[0]).toMatchObject({ done: true, completion: 2, url: 'https://somas.ouk.ac.ke/mod/assign/view.php?id=101' });
    expect(units[0]!.modules[1]).toMatchObject({ done: false, completion: 0 });
    expect(units[1]).toMatchObject({ section: 2, name: 'Unit 2' });
  });

  it("counts only tracked, visible activities in a unit's progress", () => {
    expect(unitProgress(unitsFromState(state, statuses)[0]!)).toEqual({ done: 1, total: 1, percent: 100 });
  });

  it('still lists modules when the site reports no completion data', () => {
    const units = unitsFromState(state, []);
    expect(units[0]!.modules).toHaveLength(2);
    expect(unitProgress(units[0]!)).toEqual({ done: 0, total: 0, percent: null });
  });
});
