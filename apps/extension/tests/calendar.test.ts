import { describe, expect, it } from 'vitest';
import { bundledCalendar } from '@memotic/core/calendar/remote';
import { calendarFileSchema } from '@memotic/core/calendar/schema';
import { calendarStatus } from '@memotic/core/calendar/status';

// The dates the app ships, against the sources they were built from
// (apps/mobile/scripts/calendar-ouk.ts): OUK's own session schedules and
// Kenya's Public Holidays Act. A change here means the converter or the
// supplement moved — read both before touching an expectation.
const cal = bundledCalendar();

describe('the shipped calendar is the Open University of Kenya year', () => {
  it('is the shape the schema promises, in Kenya time', () => {
    expect(calendarFileSchema.safeParse(cal).success).toBe(true);
    expect(cal.tahun_ajaran).toBe('2026/2027');
    expect(cal.zona_waktu).toBe('Africa/Nairobi');
    expect(cal.berlaku_mulai).toBe('2026-01-01');
    expect(cal.berlaku_sampai).toBe('2027-04-30');
  });

  it('names its sources', () => {
    expect(cal.sumber.halaman_url).toBe('https://ouk.ac.ke/admissions/calendar');
    expect(cal.sumber.api_url).toBe('https://ouk.ac.ke/api/calendar?limit=200&locale=en');
    expect(cal.sumber.sk).toContain('Public Holidays Act');
    expect(cal.sumber.judul).toContain('Open University of Kenya');
  });

  it('carries the January–April 2026 session as OUK announced it', () => {
    const of = (id: string) => cal.kegiatan.find((k) => k.id === id)!;
    expect(of('2026-27-penerimaan-orientation-jan-2026')).toMatchObject({ mulai: '2026-01-12', selesai: '2026-01-16' });
    expect(of('2026-27-krs-course-registration-jan-2026')).toMatchObject({ mulai: '2026-01-19', selesai: '2026-01-23', kategori: 'krs' });
    expect(of('2026-27-perkuliahan-learning-jan-apr-2026')).toMatchObject({ mulai: '2026-01-26', selesai: '2026-04-17' });
    expect(of('2026-27-uts-mid-session-mar-2026')).toMatchObject({ mulai: '2026-03-09', selesai: '2026-03-20', kategori: 'uts' });
    expect(of('2026-27-uas-end-session-apr-may-2026')).toMatchObject({ mulai: '2026-04-20', selesai: '2026-05-04', kategori: 'uas' });
  });

  it('carries the September–December 2026 examination window', () => {
    const uts = cal.kegiatan.find((k) => k.id === '2026-27-uts-mid-session-oct-2026')!;
    expect(uts).toMatchObject({ mulai: '2026-10-05', selesai: '2026-10-16', perkiraan: false });
  });

  it('marks what OUK has not published as an estimate, and says so', () => {
    const estimates = cal.kegiatan.filter((k) => k.perkiraan);
    expect(estimates.length).toBeGreaterThanOrEqual(3);
    for (const e of estimates) {
      expect(e.status_verifikasi).toBe('perlu_cek');
      expect(e.catatan.length).toBeGreaterThan(20);
    }
  });

  it('every event sits inside the covered days and is for students', () => {
    for (const k of cal.kegiatan) {
      expect(k.mulai >= cal.berlaku_mulai).toBe(true);
      expect(k.mulai <= cal.berlaku_sampai).toBe(true);
      expect(k.audiens).toBe('mahasiswa');
    }
  });

  it('has no duplicate ids and no duplicate title-day pairs', () => {
    const ids = [...cal.kegiatan.map((k) => k.id), ...cal.libur_nasional.map((l) => l.id)];
    expect(new Set(ids).size).toBe(ids.length);
    const pairs = cal.kegiatan.map((k) => `${k.judul}|${k.mulai}`);
    expect(new Set(pairs).size).toBe(pairs.length);
  });
});

describe('Kenyan public holidays', () => {
  const has = (s: string) => expect(cal.libur_nasional.some((l) => l.nama.startsWith(s)), s).toBe(true);

  it('the statutory days of 2026 and 2027 are all there', () => {
    for (const name of ['New Year', 'Good Friday', 'Easter Monday', 'Labour Day', 'Madaraka Day', 'Huduma Day', 'Mashujaa Day', 'Jamhuri Day', 'Christmas Day', 'Utamaduni Day']) has(name);
  });

  it('each is a day or a range, and the moon-dependent ones say so', () => {
    for (const l of cal.libur_nasional) {
      expect(l.jenis).toBe('libur_nasional');
      expect(l.selesai >= l.mulai).toBe(true);
    }
    const idd = cal.libur_nasional.filter((l) => l.nama.startsWith('Idd-ul-Fitr'));
    expect(idd).toHaveLength(2);
    for (const l of idd) expect(l.catatan).toContain('moon');
  });

  it('a Sunday holiday gets its observed Monday', () => {
    const observed = cal.libur_nasional.filter((l) => l.nama.includes('(observed)'));
    expect(observed.length).toBeGreaterThanOrEqual(3);
    for (const l of observed) {
      const weekday = new Date(`${l.mulai}T00:00:00Z`).getUTCDay();
      expect(weekday).toBe(1);
      expect(l.selesai).toBe(l.mulai);
    }
  });
});

describe('teaching weeks', () => {
  for (const semester of ['awal', 'akhir'] as const) {
    it(`${semester}: numbered weeks, each starting on a Monday`, () => {
      const pekan = cal.pekan[semester]!;
      pekan.pekan.forEach((p, i) => {
        expect(p.nomor).toBe(i + 1);
        expect(new Date(`${p.mulai}T00:00:00Z`).getUTCDay()).toBe(1);
      });
      expect(pekan.uts_pekan).toBeGreaterThan(0);
      expect(pekan.uas_pekan).toBeGreaterThanOrEqual(pekan.uts_pekan!);
    });
  }

  it('the examination week lands on the published window', () => {
    const awal = cal.pekan.awal!;
    const utsMonday = awal.pekan[awal.uts_pekan! - 1]!.mulai;
    const uts = cal.kegiatan.find((k) => k.id === '2026-27-uts-mid-session-mar-2026')!;
    expect(utsMonday).toBe(uts.mulai);
  });
});

describe('the calendar knows when it is out of date', () => {
  it('is current inside its days and expired after them', () => {
    expect(calendarStatus(cal, '2026-11-28').kind).not.toBe('expired');
    expect(calendarStatus(cal, '2027-09-01').kind).toBe('expired');
  });
});
