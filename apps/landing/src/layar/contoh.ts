// The sample data every app screen on the landing page shows: the apps' own
// synthetic demo account (apps/extension/fixtures/guide, no person, student
// number or email) with the mockups' coursework titles (scripts/lib/mockup-data.mjs,
// the README hero's), at one fixed moment, so every build shows the same.
// Built once at build time; the browser never computes it again.
import { loadDashboardData, type DashboardData } from '@memotic/core/view/dashboard-data';
import { seedDemo } from '../../../mobile/src/fake/demo';
import { setDone, type TaskStateMap } from '@memotic/core/tasks/local-state';
import type { TaskGrades } from '@memotic/core/tasks/grade-service';
import type { OwnTask } from '@memotic/core/tasks/own';
import type { CourseRecord, Task } from '@memotic/core/types';
import { livelyTasks } from '../../../../scripts/lib/mockup-data.mjs';
import { memoryStore } from './ganti/memory-store';
import type { Bahasa } from '../teks';

export const ZONA = 'Asia/Makassar';
/** Wednesday 25 November 2026, 07.30 WITA: a morning, like the hero's sky. */
export const SEKARANG = Date.UTC(2026, 10, 24, 23, 30) / 1000;
const jam = { now: () => SEKARANG, localDate: () => '2026-11-25', localHour: () => 7 };

const siap = new Map<string, Promise<DashboardData>>();

async function bangun(bahasa: Bahasa, baru: boolean): Promise<DashboardData> {
  const store = memoryStore();
  await seedDemo(store, SEKARANG);
  type Tugas = Parameters<typeof livelyTasks>[0][number];
  await store.set('u:1:tasks', livelyTasks((await store.get<Tugas[]>('u:1:tasks')) ?? [], SEKARANG));
  const prefs = (await store.get<Record<string, unknown>>('global:prefs')) ?? {};
  await store.set('global:prefs', { ...prefs, locale: bahasa, nickname: '', theme: 'system' });
  if (baru) await tambahBaru(store, bahasa);
  return loadDashboardData(store, jam as never, ZONA, true);
}

/** Made-up graded assignments of the sample courses, as a course's grades page would give them. */
const NILAI = ['88,00 (A)', '91,00 (A)', '84,00 (A-)'];

/**
 * The graded sample tasks a few guide pages show: three earlier assignments read from their courses'
 * grades pages, graded and so marked done (as Memotic does), and one task the student added.
 */
async function tambahBaru(store: ReturnType<typeof memoryStore>, bahasa: Bahasa): Promise<void> {
  const courses = (await store.get<CourseRecord[]>('u:1:courses')) ?? [];
  const tasks = (await store.get<Task[]>('u:1:tasks')) ?? [];
  const nama = bahasa === 'id' ? ['Tugas pekan 2', 'Laporan praktikum 1', 'Kuis esai pekan 3'] : ['Week 2 assignment', 'Lab report 1', 'Week 3 essay quiz'];
  const lama: Task[] = nama.map((name, i) => {
    const course = courses[i % Math.max(1, courses.length)]!;
    const cmId = 900_101 + i;
    return { eventId: -cmId, cmId: cmId as Task['cmId'], courseId: course.id, name, module: 'assign', dueAt: null, url: `https://somas.ouk.ac.ke/mod/assign/view.php?id=${cmId}`, overdue: false, firstSeenAt: SEKARANG - 86_400, lastSeenAt: SEKARANG - 86_400, missingSince: SEKARANG - 86_400, fromReport: true };
  });
  await store.set('u:1:tasks', [...tasks, ...lama]);
  const grades: TaskGrades = Object.fromEntries(lama.map((t, i) => [String(t.cmId), { fetchedAt: SEKARANG - 3600, requestAt: SEKARANG - 3600, grade: { kind: 'graded', text: NILAI[i]!, got: Number.parseFloat(NILAI[i]!.replace(',', '.')), max: null, letter: /\(([^)]+)\)/.exec(NILAI[i]!)?.[1] ?? null } }]));
  await store.set('u:1:taskGrades', grades);
  let state = (await store.get<TaskStateMap>('u:1:taskState')) ?? {};
  for (const t of lama) state = setDone(state, t.eventId, true);
  await store.set('u:1:taskState', state);
  const sendiri: OwnTask = { id: -1, title: bahasa === 'id' ? 'Presentasi kelompok' : 'Group presentation', courseId: courses[1]?.id ?? courses[0]?.id ?? null, dueAt: SEKARANG + 5 * 3600, createdAt: SEKARANG - 86_400 };
  await store.set('u:1:ownTasks', [sendiri]);
}

/**
 * The sample data in one language (the dates and words follow it). With `baru`,
 * the graded sample tasks that a few guide pages show. The site is English only,
 * so the demo account's own words are put into English here: the apps' fixtures
 * still carry the earlier university's Indonesian unit and task names.
 */
export function dataContoh(bahasa: Bahasa, baru = false): Promise<DashboardData> {
  const kunci = `${bahasa}:${baru}`;
  if (!siap.has(kunci)) siap.set(kunci, bangun(bahasa, baru).then(english));
  return siap.get(kunci)!;
}

/** Unit and task names as an English-speaking OUK student would see them. */
const NAMA: readonly [RegExp, string][] = [
  [/^MEKANIKA FLUIDA$/i, 'Fluid Mechanics'],
  [/^STATISTIKA I$/i, 'Introduction to Statistics'],
  [/^ETIKA PROFESI DAN KOMUNIKASI BMI$/i, 'Professional Ethics and Communication'],
  [/^PERENCANAAN WILAYAH$/i, 'Regional Planning'],
  [/^Praktikum Lapangan Terpadu$/i, 'Field Practical'],
  [/^Laporan praktikum aliran dalam pipa$/i, 'Lab report: flow in pipes'],
  [/^Laporan praktikum aliran saluran terbuka$/i, 'Lab report: open-channel flow'],
  [/^Kuis pekan (\d+)$/i, 'Week $1 quiz'],
  [/^Kuis pekan (\d+): (.*)$/i, 'Week $1 quiz: $2'],
  [/^Tugas besar: (.*)$/i, 'Major assignment: $1'],
  [/^Ringkasan bab (.*)$/i, 'Chapter summary: $1'],
  [/^Ringkasan bacaan: (.*)$/i, 'Reading summary: $1'],
  [/^Presentasi kelompok: (.*)$/i, 'Group presentation: $1'],
  [/^Sketsa (.*)$/i, 'Sketch: $1'],
  [/^Tinjauan dokumen (.*)$/i, 'Document review: $1'],
  [/^Esai singkat (.*)$/i, 'Short essay: $1'],
  [/^Peta tata guna lahan (.*)$/i, 'Land-use map: $1'],
  [/^Analisis kepadatan penduduk$/i, 'Population density analysis'],
  [/^Laporan survei lapangan (.*)$/i, 'Field survey report: $1'],
  [/^Esai kode etik insinyur$/i, 'Essay: the engineer’s code of ethics'],
  [/^Lembar kerja (.*)$/i, 'Worksheet: $1'],
  [/^Refleksi kunju(?:ngan|ngan) laboratorium$/i, 'Lab visit reflection'],
  [/^Laporan praktikum ambang tajam$/i, 'Lab report: sharp-crested weir'],
  [/^Latihan soal bilangan Reynolds$/i, 'Practice: Reynolds number'],
  [/^Latihan soal aliran saluran terbuka$/i, 'Practice: open-channel flow'],
  [/^Logbook pekan (\d+)$/i, 'Week $1 logbook'],
  [/^Tugas (\d+)$/i, 'Assignment $1'],
  [/^Modul (\d+): (.*)$/i, 'Module $1: $2'],
  [/^Latihan soal (.*)$/i, 'Practice: $1'],
  [/^Analisis kestabilan lereng dengan metode irisan dan perbandingan hasil terhadap perangkat lunak geoteknik bagian (\d+)$/i, 'Slope stability by the method of slices, part $1'],
];

/** Names whose whole phrase needs a different English, not a translated tail. */
const UTUH: Record<string, string> = {
  'peta tata guna lahan kecamatan': 'Land-use map of the sub-county',
  'ringkasan bacaan: struktur ruang kota': 'Reading summary: urban spatial structure',
  'studi kasus: kegagalan konstruksi': 'Case study: structural failure',
  'laporan survei topografi': 'Topographic survey report',
  'esai singkat transportasi publik': 'Short essay: public transport',
  'analisis kepadatan penduduk': 'Population density analysis',
  'presentasi kelompok: kawasan pesisir': 'Group presentation: coastal areas',
  'sketsa rencana blok permukiman': 'Sketch: a housing block plan',
  'tinjauan dokumen rencana tata ruang': 'Document review: the spatial plan',
  'laporan survei lapangan pasar': 'Field survey report: the market',
  'modul 6: analisis lalu lintas': 'Module 6: traffic analysis',
};

const englishName = (value: string): string => {
  const exact = UTUH[value.trim().toLowerCase()];
  if (exact) return exact;
  for (const [pattern, replacement] of NAMA) if (pattern.test(value)) return value.replace(pattern, replacement);
  return value;
};

/** Every string in the sample data that names a unit or a task, translated once at build time. */
function english(data: DashboardData): DashboardData {
  const walk = (value: unknown): unknown => {
    if (typeof value === 'string') return englishName(value);
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v)]));
    return value;
  };
  return walk(data) as DashboardData;
}
