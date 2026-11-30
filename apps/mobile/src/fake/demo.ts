// pnpm mobile:web only: the extension's synthetic demo account (fixtures/guide,
// no real name, student number or email), every time moved so "now" is when
// the page opened, plus made-up attendance. Nothing leaves the browser.

import seed from '../../../extension/fixtures/guide/demo-seed.json';
import { demoPresensi } from '../../../extension/scripts/lib/demo-presensi.mjs';
import type { KeyValueStore, UnixSeconds } from '@memotic/core/types';

const TIME_KEY = /At$|^at$|^dueAt$/;

/** Moves every timestamp by `shift` seconds (the same rule as scripts/lib/demo-storage.mjs). */
export function shiftTimes(value: unknown, shift: number, key = ''): unknown {
  if (Array.isArray(value)) return value.map((v) => shiftTimes(v, shift));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shiftTimes(v, shift, k)]));
  return typeof value === 'number' && TIME_KEY.test(key) && value > 1e9 ? value + shift : value;
}

type Task = { dueAt: number | null; eventId?: number; name?: string };

/** ?demo=banyak: this many tasks (performance measurements, scripts/perf-measure.mjs). */
export const MANY_TASKS = 50;

/**
 * ?demo=aman: nothing overdue; ?demo=kosong: no task at all; ?demo=satu: a
 * single task, three hours overdue (worried, then the celebration when it
 * is done); ?demo=panjang: the hero 59 minutes late, the widest time text;
 * ?demo=banyak: 50 tasks over the next weeks (copies of the demo's own).
 * Without it, the demo account as it is (three overdue tasks).
 */
export function demoVariant(tasks: readonly Task[], now: UnixSeconds, variant: string | null): Task[] {
  if (variant === 'kosong') return [];
  if (variant === 'banyak' && tasks.length > 0) {
    return Array.from({ length: MANY_TASKS }, (_, i) => {
      const t = tasks[i % tasks.length]!;
      return { ...t, eventId: 900_000 + i, name: `${t.name ?? ''} ${Math.floor(i / tasks.length) + 1}`.trim(), dueAt: now + 3600 * (6 + i * 9) };
    });
  }
  if (variant === 'aman') return tasks.filter((t) => t.dueAt === null || t.dueAt >= now + 86_400);
  // ?demo=panjang: the widest time text (core formatters, check-countdown-fit.mjs) on the hero, then the rest upcoming.
  if (variant === 'panjang') {
    const upcoming = tasks.filter((t) => t.dueAt !== null && t.dueAt > now);
    return upcoming.length > 0 ? [{ ...upcoming[0]!, dueAt: now - 59 * 60 - 30 }, ...upcoming.slice(1)] : [];
  }
  if (variant === 'satu') {
    const first = tasks.find((t) => t.dueAt !== null && t.dueAt > now);
    return first ? [{ ...first, dueAt: now - 3 * 3600 }] : [];
  }
  return [...tasks];
}

/** ?names=en: the demo's own course and task names in English, for a picture that will be read in English. */
const NAMA_EN: Record<string, string> = {
  'MEKANIKA FLUIDA': 'FLUID MECHANICS',
  'ETIKA PROFESI DAN KOMUNIKASI BMI': 'PROFESSIONAL ETHICS AND COMMUNICATION',
  'PERENCANAAN WILAYAH': 'REGIONAL PLANNING',
  'STATISTIKA I': 'STATISTICS I',
  'TEKNIK SIPIL': 'CIVIL ENGINEERING',
  'Praktikum Lapangan Terpadu': 'Integrated Field Practical',
  'Laporan praktikum aliran saluran terbuka': 'Lab report: open channel flow',
  'Tugas sudah dinilai': 'Task already graded',
};

/** Every string in the seeded data, through the English table; the numbered tasks and the slope analysis by rule. */
export function englishNames(value: unknown): unknown {
  if (typeof value === 'string') {
    if (NAMA_EN[value]) return NAMA_EN[value];
    const tugas = /^Tugas (\d+)$/.exec(value);
    if (tugas) return `Assignment ${tugas[1]}`;
    const lereng = /^Analisis kestabilan lereng dengan metode irisan dan perbandingan hasil terhadap perangkat lunak geoteknik bagian (\d+)$/.exec(value);
    if (lereng) return `Slope stability analysis, method of slices, part ${lereng[1]}`;
    return value;
  }
  if (Array.isArray(value)) return value.map(englishNames);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, englishNames(v)]));
  return value;
}

export async function seedDemo(store: KeyValueStore, now: UnixSeconds): Promise<void> {
  const params = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search);
  // ?presensi=none: attendance not fetched yet.
  const seeded = { ...(shiftTimes(seed.storage, now - seed.generatedAt) as Record<string, unknown>), ...(params.get('presensi') === 'none' ? {} : demoPresensi(now)) };
  // ?names=en: the same account with English course and task names (the store pictures).
  const data = (params.get('names') === 'en' ? englishNames(seeded) : seeded) as Record<string, unknown>;
  // The course without sessions opens on an empty detail (mobile only; the extension's demo stays as it is).
  const presensi = data['u:1:presensi'] as { details: Record<string, unknown>; recap: { fetchedAt: number } } | undefined;
  if (presensi) data['u:1:presensi'] = { ...presensi, details: { ...presensi.details, 9405: { fetchedAt: presensi.recap.fetchedAt, sessions: [] } } };
  data['u:1:tasks'] = demoVariant(data['u:1:tasks'] as Task[], now, params.get('demo'));
  // The demo's course list carries completion, as SOMAS reports it for the Progress screen.
  const courses = data['u:1:courses'] as Array<Record<string, unknown>> | undefined;
  if (courses) data['u:1:courses'] = courses.map((c, i) => ({ ...c, progress: [62, 41, 78, 25, 54, 33][i % 6], hasProgress: true }));
  // ?lang=en and ?nick=Ikrar: the language and the nickname for a screenshot.
  const prefs = (data['global:prefs'] ?? {}) as Record<string, unknown>;
  // ?grades=1: "Tampilkan nilai" on (NEOSIA screenshots).
  // The privacy notice is accepted in the demo, as it would be on a phone that has been used (privacy/consent.ts).
  data['global:prefs'] = { ...prefs, locale: params.get('lang') ?? prefs.locale ?? 'auto', nickname: params.get('nick') ?? '', consent: { version: 1, at: now - 30 * 86_400 }, ...(params.get('grades') === '1' ? { gradesShown: true } : {}) };
  // ?consent=1 shows the notice itself, for its picture.
  if (params.get('consent') === '1') data['global:prefs'] = { ...(data['global:prefs'] as object), consent: null };
  // A normal OUK week for the week board (calendar/timetable.ts), so a screenshot shows the grid
  // with classes in it rather than seven empty days. ?classes=0 keeps it empty.
  if (params.get('classes') !== '0')
    data['global:prefs'] = {
      ...(data['global:prefs'] as object),
      timetable: [
        { id: 'd1', name: 'Introduction to Statistics', day: 0, start: '08:00', end: '09:40', room: 'Lab 2', color: 1 },
        { id: 'd2', name: 'Academic Writing', day: 0, start: '14:00', end: '15:40', room: 'Online', color: 5 },
        { id: 'd3', name: 'Microeconomics', day: 1, start: '10:00', end: '11:40', room: 'Hall B', color: 4 },
        { id: 'd4', name: 'Introduction to Statistics', day: 2, start: '08:00', end: '09:40', room: 'Lab 2', color: 1 },
        { id: 'd5', name: 'Programming Fundamentals', day: 2, start: '16:00', end: '17:40', room: 'Lab 4', color: 2 },
        { id: 'd6', name: 'Microeconomics', day: 3, start: '13:00', end: '14:40', room: 'Hall B', color: 4 },
        { id: 'd7', name: 'Programming Fundamentals', day: 4, start: '10:00', end: '11:40', room: 'Lab 4', color: 2 },
      ],
    };
  // ?release=available|required: a newer version in the config (M8e E3), synthetic and far above any real build (9.1.0).
  const release = params.get('release');
  if (release === 'available' || release === 'required') {
    const config = (data['global:remoteConfig'] ?? { enabled: true, minIntervalMinutes: 30, message: '', fetchedAt: now, okAt: now }) as Record<string, unknown>;
    data['global:remoteConfig'] = { ...config, mobile: { ...((config.mobile as object) ?? {}), release: { versionCode: 90100, versionName: '9.1.0', url: 'https://github.com/Ikrar06/memotic/releases/download/v9.1.0/memotic-9.1.0-android.apk', sha256: '3f1c9a0e5b7d24c86e19af03b25d7c4e8a96f10d2bc35e47a8f9061d2c4b7e5a', minVersionCode: release === 'required' ? 90100 : 0, notes: { id: 'Memotic sekarang terhubung ke Sipakamase: progres MKPK, kegiatan yang belum dikonversi, dan pengingat klaim nilai. Kabar SOMAS juga sampai lebih cepat.', en: 'Memotic now connects to Sipakamase: MKPK progress, activities not yet converted and reminders to claim grades. SOMAS news arrives faster too.' } } } };
    // The iPhone reads only its own section (mobile.ios.release): the same release as an .ipa (web preview: ?os=ios).
    const android = data['global:remoteConfig'] as { mobile: { release: Record<string, unknown> } };
    data['global:remoteConfig'] = { ...android, mobile: { ...android.mobile, ios: { release: { ...android.mobile.release, url: 'https://github.com/Ikrar06/memotic/releases/download/v9.1.0/memotic-9.1.0-ios.ipa', size: 1_300_000 } } } };
  }
  // ?neosia=<stage> (src/fake/neosia.ts): NEOSIA connected, except for the invite.
  const neosia = params.get('neosia');
  if (neosia !== null && neosia !== 'invite') data['global:neosia'] = { enabled: true, changedAt: now - 86_400 };
  // Sipakamase connected with it (1.1.0); its data comes from the fake native store (src/fake/sipakamase.ts).
  // ?sipakamase=off keeps it off, for Ringkasan's "Hubungkan Sipakamase" card.
  if (neosia !== null && neosia !== 'invite' && params.get('sipakamase') !== 'off') data['global:sipakamase'] = { enabled: true, changedAt: now - 3 * 86_400 };
  for (const [key, value] of Object.entries(data)) await store.set(key, value);
}
