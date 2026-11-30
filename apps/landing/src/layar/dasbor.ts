// The screens the user guide shows, by name: the Android app's
// (/screens/<bahasa>/hp/<name>/auto/), which page of it, and which detail to
// open on it. A page is drawn at build time and stays a picture; only the ones
// with drop-downs or an opened detail are hydrated, because those show nothing
// until the page's own code has run.
import type { DashboardData } from '@memotic/core/view/dashboard-data';
import type { ScreenName } from '../../../mobile/src/shell/nav';

/** A detail picked from the sample data: the nearest task still to do, the first graded one, or the first course with recorded attendance. */
type Rincian = 'tugas' | 'nilai' | 'presensi' | string;

interface Hp {
  layar: ScreenName;
  rincian?: Rincian;
  baru?: boolean;
}

export const LAYAR_HP = {
  ringkasan: { layar: 'ringkasan' },
  presensi: { layar: 'presensi' },
  'presensi-rincian': { layar: 'presensi', rincian: 'presensi' },
  tugas: { layar: 'tugas' },
  'tugas-rincian': { layar: 'tugas', rincian: 'tugas' },
  kalender: { layar: 'kalender' },
  lainnya: { layar: 'lainnya' },
  'mata-kuliah': { layar: 'mata-kuliah' },
  pengaturan: { layar: 'pengaturan' },
  'baru-tugas': { layar: 'tugas', baru: true },
} as const satisfies Record<string, Hp>;
export type LayarHpNama = keyof typeof LAYAR_HP;
export const hp = (nama: LayarHpNama): Hp => LAYAR_HP[nama];

/** The detail's id in the sample data ("tugas": the nearest task still to do; "presensi": the first followed course with sessions). */
export function rincianDari(data: DashboardData, rincian: Rincian | undefined): string | null {
  if (!rincian) return null;
  if (rincian === 'tugas') {
    const tugas = (data.user?.tasks ?? []).filter((t) => t.dueAt !== null && t.dueAt > data.now).sort((a, b) => a.dueAt! - b.dueAt!)[0];
    return tugas ? String(tugas.eventId) : null;
  }
  if (rincian === 'nilai') {
    const answers = data.user?.taskGrades ?? {};
    const graded = (data.user?.tasks ?? []).find((t) => t.cmId !== null && answers[String(t.cmId)]?.grade?.kind === 'graded');
    return graded ? String(graded.eventId) : null;
  }
  if (rincian === 'presensi') {
    const baris = data.user?.presensi?.recap?.rows ?? [];
    const pertama = baris.find((r) => (r.taken ?? 0) > 0) ?? baris[0];
    return pertama ? String(pertama.courseId) : null;
  }
  return rincian;
}
