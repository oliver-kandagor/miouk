import { describe, expect, it } from 'vitest';
import { calendarReminders, notifyKindOf, type CalendarEventLite } from '@memotic/core/calendar/notify';
import { DEFAULT_CALENDAR_NOTIFY } from '@memotic/core/calendar/notify-settings';
import { bundledCalendar } from '@memotic/core/calendar/remote';
import { id } from '@memotic/core/i18n/id';
import { en } from '@memotic/core/i18n/en';
import { planReminders, type PlanInput } from '@memotic/core/reminders/plan';
import { DEFAULT_REMINDERS } from '@memotic/core/reminders/settings';
import { noticeView } from '@memotic/core/reminders/text';
import { zonedToUnix } from '@memotic/core/reminders/zoned';
import { DEFAULT_SYNC_STATUS, DEFAULTS } from '@memotic/core/storage';
import { DEFAULT_REMOTE_CONFIG } from '@memotic/core/remote/remote-config';
import { buildPopupView } from '@memotic/core/view/popup-view';
import { calendarHighlight } from '@memotic/core/calendar/highlight';

const TZ = 'Africa/Nairobi';
const cal = bundledCalendar();
const at = (day: string, hour: number, minute = 0) => zonedToUnix(day, hour * 60 + minute, TZ);
const SOURCE = cal.sumber.sk;

const plan = (now: number, sent: Record<string, number> = {}, patch: Partial<PlanInput> = {}) =>
  planReminders({
    now,
    timeZone: TZ,
    tasks: [],
    taskState: {},
    activeCourseIds: new Set(),
    settings: DEFAULT_REMINDERS,
    sent,
    session: { state: 'OK', expiredAt: null },
    calendar: { events: cal.kegiatan, settings: DEFAULT_CALENDAR_NOTIFY, source: SOURCE },
    ...patch,
  });

const of = (id: string) => cal.kegiatan.find((k) => k.id === id)!;

describe('which calendar events notify', () => {
  it('kinds from the data: registration, mid-session and end-of-session examinations; nothing else', () => {
    const kinds = new Map<string, number>();
    for (const k of cal.kegiatan) {
      const kind = notifyKindOf(k);
      if (kind) kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
    }
    expect(Object.fromEntries(kinds)).toEqual({ krs: 1, uts: 2, uas: 1 });
  });

  it('estimates and admissions never notify', () => {
    const may = of('2026-27-perkuliahan-may-aug-2026');
    expect(notifyKindOf({ ...may, perkiraan: true })).toBeNull();
    const registration = of('2026-27-krs-course-registration-jan-2026');
    expect(notifyKindOf({ ...registration, audiens: 'calon_mahasiswa' })).toBeNull();
  });

  it('H-7 for registration and end-of-session exams; H-1 for all; the last day for a window', () => {
    const krs = of('2026-27-krs-course-registration-jan-2026');
    const uas = of('2026-27-uas-end-session-apr-may-2026');
    const r = calendarReminders([krs, uas], DEFAULT_CALENDAR_NOTIFY);
    expect(r.map((x) => [x.kind, x.stage, x.day])).toEqual([
      ['krs', 'h7', '2026-01-12'],
      ['krs', 'h1', '2026-01-18'],
      ['krs', 'h1-akhir', '2026-01-22'],
      ['uas', 'h7', '2026-04-13'],
      ['uas', 'h1', '2026-04-19'],
    ]);
    expect(r[0]!.key).toBe(`k:${krs.id}:h7:2026-01-12`);
  });

  it('a kind turned off in the settings gives nothing', () => {
    const krs = of('2026-27-krs-course-registration-jan-2026');
    expect(calendarReminders([krs], { ...DEFAULT_CALENDAR_NOTIFY, krs: false })).toEqual([]);
  });
});

describe('calendar reminders in the planner (M3 engine)', () => {
  const krs = of('2026-27-krs-course-registration-jan-2026');
  const key = `k:${krs.id}:h1:2026-01-18`;

  it('sends on its day at the morning time, records the key, and never twice', () => {
    const early = plan(at('2026-01-18', 6, 30));
    expect(early.send.filter((n) => n.kind === 'calendar')).toEqual([]);
    expect(early.nextAt).toBe(at('2026-01-18', 7));
    const due = plan(at('2026-01-18', 7, 5));
    expect(due.send).toEqual([{ kind: 'calendar', key, stage: 'h1', event: krs, source: SOURCE }]);
    expect(due.markSent).toContain(key);
    expect(plan(at('2026-01-18', 9), { [key]: at('2026-01-18', 7, 5) }).send.filter((n) => n.kind === 'calendar')).toEqual([]);
  });

  it('a reminder missed while the browser was closed is dropped, not sent late', () => {
    const later = plan(at('2026-01-19', 8));
    expect(later.send.some((n) => n.kind === 'calendar' && n.key === key)).toBe(false);
    expect(later.markSent).toContain(key);
  });

  it('quiet hours hold it until they end that day', () => {
    const settings = { ...DEFAULT_REMINDERS, quiet: { enabled: true, startMin: 22 * 60, endMin: 9 * 60 } };
    const held = plan(at('2026-01-18', 7, 30), {}, { settings });
    expect(held.send.some((n) => n.kind === 'calendar')).toBe(false);
    expect(held.nextAt).toBe(at('2026-01-18', 9));
    expect(plan(at('2026-01-18', 9, 1), {}, { settings }).send.some((n) => n.kind === 'calendar')).toBe(true);
  });

  it('task reminders being off does not silence calendar reminders', () => {
    const off = plan(at('2026-01-18', 8), {}, { settings: { ...DEFAULT_REMINDERS, enabled: false } });
    expect(off.send.some((n) => n.kind === 'calendar')).toBe(true);
  });

  it('text names the event, the dates and the source, in both languages', () => {
    const notice = plan(at('2026-01-18', 8)).send.find((n) => n.kind === 'calendar')!;
    const ctx = { now: at('2026-01-18', 8), timeZone: TZ, courseName: () => '' };
    const shown = noticeView(notice, { ...ctx, m: id });
    expect(shown.title).toBe('Course registration & SOMAS 101 mulai besok');
    expect(shown.message).toContain('19 Jan sampai 23 Jan 2026');
    expect(shown.message).toContain('Public Holidays Act');
    expect(shown.icon).toBe('urgent');
    expect(noticeView(notice, { ...ctx, m: en }).title).toBe('Course registration & SOMAS 101 starts tomorrow');
  });
});

describe('popup "Important dates" line', () => {
  it('the background picks the nearest date; nothing once the calendar is out of date', () => {
    expect(calendarHighlight(cal, '2026-09-28')).toMatchObject({ judul: 'Mid-session examinations', mulai: '2026-10-05' });
    expect(calendarHighlight(cal, '2027-07-01')).toBeNull();
  });

  it('the popup shows it with a countdown, only once set up', () => {
    const input = {
      user: { ...DEFAULTS, onboarding: { completedAt: 1, confirmedInProgress: [], reviewSuggested: [] } },
      session: 'OK' as const,
      syncStatus: DEFAULT_SYNC_STATUS,
      remoteConfig: DEFAULT_REMOTE_CONFIG,
      budget: { date: '2026-09-28', used: 0 },
      budgetLimit: 40,
      now: at('2026-09-28', 10),
      timeZone: TZ,
      calendarHighlight: calendarHighlight(cal, '2026-09-28'),
    };
    expect(buildPopupView(input).important).toEqual({ judul: 'Mid-session examinations', countdown: { kind: 'days', n: 7 } });
    expect(buildPopupView({ ...input, user: DEFAULTS }).important).toBeNull();
  });
});

// The lite shape is all a notice keeps from the calendar file.
const _lite: CalendarEventLite = cal.kegiatan[0]!;
void _lite;

describe('title shortening (word boundary + "…")', () => {
  it('keeps a title that fits, untouched', async () => {
    const { shorten } = await import('@memotic/core/reminders/text');
    expect(shorten('Mid-session examinations', 64)).toBe('Mid-session examinations');
  });
  it('cuts at the last whole word and never goes over the limit', async () => {
    const { shorten } = await import('@memotic/core/reminders/text');
    const long = 'Learning activities, January–April 2026 session, with orientation for new students';
    const out = shorten(long, 40);
    expect(out.endsWith('…')).toBe(true);
    expect(out.length).toBeLessThanOrEqual(40);
  });
});
