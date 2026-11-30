import { describe, expect, it } from 'vitest';
import { addDays, weekday } from '@memotic/core/calendar/dates';
import { buildFeed, buildIcs, escapeText, feedEvents, foldLine } from '@memotic/core/calendar/ics';
import { CALENDAR_FILE_KEY, CALENDAR_KEY, bundledCalendar, readCalendar, refreshCalendar } from '@memotic/core/calendar/remote';
import { buildRecurringEvent, expandOccurrences, planRecurrence, VTIMEZONE_NAIROBI, type RecurringClass } from '@memotic/core/calendar/rrule';
import { createScheduler } from '@memotic/core/net/scheduler';
import { fakeFetch, fixedClock, jsonResponse, memoryStore } from './helpers';

const cal = bundledCalendar();
const octets = (s: string) => new TextEncoder().encode(s).length;
const unfoldAll = (ics: string) => ics.replace(/\r\n /g, '');
const vevents = (ics: string) => unfoldAll(ics).split('BEGIN:VEVENT').slice(1);

describe('ICS writer', () => {
  it('escapes text and folds lines at 75 octets without splitting a character', () => {
    expect(escapeText('a, b; c\\d\ne')).toBe('a\\, b\\; c\\\\d\\ne');
    const long = `SUMMARY:${'é'.repeat(60)}`;
    const folded = foldLine(long);
    for (const part of folded.split('\r\n')) expect(octets(part)).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, '')).toBe(long);
  });

  it('one event: UID @memotic, exclusive DTEND, SEQUENCE and LAST-MODIFIED from the revision, CATEGORIES, URL, source in DESCRIPTION, no VALARM', () => {
    const uts = cal.kegiatan.find((k) => k.id === '2026-27-uts-mid-session-mar-2026')!;
    const ics = buildIcs([{ id: uts.id, judul: uts.judul, mulai: uts.mulai, selesai: uts.selesai, kategori: uts.kategori, keterangan: [] }], cal, { name: 'x', description: 'y' });
    const [event] = vevents(ics);
    expect(event).toContain(`UID:${uts.id}@memotic\r\n`);
    expect(event).toContain('DTSTART;VALUE=DATE:20260309\r\n');
    expect(event).toContain('DTEND;VALUE=DATE:20260321\r\n');
    expect(event).toContain('SEQUENCE:1\r\n');
    expect(event).toContain(`LAST-MODIFIED:${cal.diperbarui.replace(/-/g, '')}T000000Z\r\n`);
    expect(event).toContain('CATEGORIES:uts\r\n');
    expect(event).toContain(`URL:${cal.sumber.halaman_url}\r\n`);
    expect(event).toContain('Public Holidays Act');
    expect(event).toContain('Unofficial');
    expect(ics).not.toContain('VALARM');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    for (const line of ics.split('\r\n')) expect(octets(line)).toBeLessThanOrEqual(75);
  });

  it('a later revision raises SEQUENCE for the same UID', () => {
    const one = buildFeed('inti-s1', [cal]);
    const two = buildFeed('inti-s1', [{ ...cal, revisi: 2, diperbarui: '2026-12-01' }]);
    expect(one).toContain('SEQUENCE:1');
    expect(two).toContain('SEQUENCE:2');
    expect(two).toContain('LAST-MODIFIED:20261201T000000Z');
    expect(vevents(one).map((e) => /UID:(.*)\r\n/.exec(e)?.[1])).toEqual(vevents(two).map((e) => /UID:(.*)\r\n/.exec(e)?.[1]));
  });

  it('an open-ended event is shown as its first day and says it has no end', () => {
    const open = { id: 'probe-open', judul: 'Open-ended probe', mulai: '2026-05-11', selesai: null, kategori: 'perkuliahan' as const, semester: null, ujung_terbuka: true, perkiraan: false, audiens: 'mahasiswa' as const, jenjang: ['semua' as const], status_verifikasi: 'perlu_cek' as const, asal: 'pdf' as const, nilai_lain: [], rincian: [], catatan: '' };
    const ics = buildIcs(feedEvents('inti-s1', [{ ...cal, kegiatan: [open] }]).events, { ...cal, kegiatan: [open] }, { name: 'x', description: 'y' });
    const [event] = vevents(ics);
    expect(event).toContain('DTSTART;VALUE=DATE:20260511');
    expect(event).toContain('DTEND;VALUE=DATE:20260512');
    expect(event).toContain('Tanggal akhir belum ada');
  });
});

describe('three feeds', () => {
  it('core: teaching and examination events only, no graduation or private schedule', () => {
    const { events } = feedEvents('inti-s1', [cal]);
    const cats = new Set(events.map((e) => e.kategori));
    for (const c of ['wisuda', 'jadwal']) expect(cats.has(c)).toBe(false);
    for (const c of ['krs', 'uts', 'uas', 'perkuliahan']) expect(cats.has(c)).toBe(true);
  });

  it('graduation: nothing published yet for this year', () => {
    expect(feedEvents('wisuda', [cal]).events).toHaveLength(0);
  });

  it('national holidays: every one the supplement lists, live with its note', () => {
    const { events } = feedEvents('libur-nasional', [cal]);
    expect(events).toHaveLength(cal.libur_nasional.length);
    expect(cal.libur_nasional.length).toBeGreaterThan(20);
    expect(events.find((e) => e.id === 'libur-2026-03-20-idd-ul-fitr')!.keterangan.join(' ')).toContain('moon');
  });

  it('every UID is unique within a feed', () => {
    for (const feed of ['inti-s1', 'wisuda', 'libur-nasional'] as const) {
      const ids = feedEvents(feed, [cal]).events.map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe('recurring classes (RRULE, for M7)', () => {
  const awal = cal.pekan.awal!;
  const holidays = cal.libur_nasional.map((l) => ({ mulai: l.mulai, selesai: l.selesai }));
  const cls = (firstDate: string): RecurringClass => ({ uidBase: 'jadwal-tsi101-a-2026-2027-awal', summary: 'Mekanika Fluida (A)', firstDate, start: '08:00', end: '09:40' });
  const options = { pekan: awal, uasStart: '2026-04-20', holidays };

  it('UNTIL is UTC with Z, DTSTART and EXDATE carry the TZID, and a VTIMEZONE is available', () => {
    const lines = buildRecurringEvent(cls('2026-01-30'), options, '20261128T000000Z').join('\r\n').replace(/\r\n /g, '');
    expect(lines).toContain('DTSTART;TZID=Africa/Nairobi:20260130T080000');
    expect(lines).toMatch(/RRULE:FREQ=WEEKLY;BYDAY=FR;UNTIL=20260419T205959Z/);
    expect(lines).toMatch(/EXDATE;TZID=Africa\/Nairobi:20260313T080000,20260320T080000,20260403T080000\r\n/);
    expect(VTIMEZONE_NAIROBI).toContain('TZOFFSETTO:+0300');
  });

  it('a holiday on the meeting day is skipped (Good Friday, 3 April)', () => {
    expect(planRecurrence(cls('2026-01-30'), options).exdates).toContain('2026-04-03');
  });

  it('both defaults can be turned off', () => {
    const r = planRecurrence(cls('2026-01-30'), { ...options, excludeUtsWeek: false, endBeforeUas: false });
    expect(r.exdates).not.toContain('2026-03-13');
    expect(r.until >= '2026-04-17').toBe(true);
  });

  it('property: for any first meeting in week 1, meetings are weekly, never on a holiday, never in the UTS week, and end before UAS', () => {
    const utsMonday = awal.pekan[awal.uts_pekan! - 1]!.mulai;
    const isHoliday = (d: string) => holidays.some((h) => d >= h.mulai && d <= h.selesai);
    for (let i = 0; i < 6; i++) {
      const first = addDays('2026-01-26', i);
      const meetings = expandOccurrences(cls(first), planRecurrence(cls(first), options));
      expect(meetings.length).toBeGreaterThan(7);
      for (const d of meetings) {
        expect(weekday(d)).toBe(weekday(first));
        expect(isHoliday(d)).toBe(false);
        expect(d >= utsMonday && d <= addDays(utsMonday, 6)).toBe(false);
        expect(d < '2026-04-20').toBe(true);
      }
    }
  });
});

describe('calendar download from memotic-data', () => {
  const URL_ = 'https://ikrar06.github.io/sulo-data/calendar/latest.json';
  const deps = (body: unknown, store = memoryStore()) => {
    const fetch = fakeFetch(() => jsonResponse(body));
    const clock = fixedClock('2026-11-16', 10, 1_794_000_000);
    return { fetch, store, d: { scheduler: createScheduler({ fetch, store, clock }), store, clock, url: URL_ } };
  };

  it('keeps the bundled copy when the download is the same revision', async () => {
    const { d, store } = deps(cal);
    expect(await refreshCalendar(d)).toBe('kept');
    expect(store.dump()[CALENDAR_KEY]).toBeUndefined();
    expect((await readCalendar(store)).revisi).toBe(1);
  });

  it('takes a higher revision, and uses it from then on', async () => {
    const { d, store } = deps({ ...cal, revisi: 2 });
    expect(await refreshCalendar(d)).toBe('accepted');
    expect((await readCalendar(store)).revisi).toBe(2);
  });

  it('ignores an invalid file (data only, Zod-validated)', async () => {
    const { d, store } = deps({ ...cal, revisi: 5, kegiatan: [{ id: 'x' }] });
    expect(await refreshCalendar(d)).toBe('invalid');
    expect((await readCalendar(store)).revisi).toBe(1);
  });

  it('asks at most once a day, without cookies or headers', async () => {
    const { d, fetch, store } = deps(cal);
    await refreshCalendar(d);
    expect(fetch.calls[0]?.init).toMatchObject({ credentials: 'omit', cache: 'no-cache' });
    expect(fetch.calls[0]?.init?.headers).toBeUndefined();
    expect(store.dump()[CALENDAR_FILE_KEY]).toMatchObject({ fetchedAt: 1_794_000_000 });
    expect(await refreshCalendar(d)).toBe('not_due');
    expect(fetch.calls).toHaveLength(1);
  });

  it('a stored older revision never wins over a newer bundled copy', async () => {
    const store = memoryStore({ [CALENDAR_KEY]: { ...cal, revisi: 1, tahun_ajaran: '2025/2026' } });
    expect((await readCalendar(store)).tahun_ajaran).toBe('2026/2027');
  });
});
