// The extension's dashboard as the extension draws it: its shell (sidebar,
// header) and one of its pages, with the sample data.
import { NEOSIA_PAGES, type Page } from '@miouk/core/dashboard/routes';
import { dashFor } from '@miouk/core/i18n/dashboard';
import type { DashboardData } from '@miouk/core/view/dashboard-data';
import { I18nProvider } from '@miouk/ui/i18n';
import { PrivacyProvider } from '@miouk/ui/private';
import { ToastProvider } from '@miouk/ui/ui/toast';
import type { ComponentType } from 'react';
import { DashboardShell } from '../../../extension/components/dashboard/Shell';
import { KalenderPage } from '../../../extension/components/dashboard/pages/Kalender';
import { MataKuliahPage } from '../../../extension/components/dashboard/pages/MataKuliah';
import { PengaturanPage } from '../../../extension/components/dashboard/pages/Pengaturan';
import { PresensiPage } from '../../../extension/components/dashboard/pages/Presensi';
import { RingkasanPage } from '../../../extension/components/dashboard/pages/Ringkasan';
import { TugasPage } from '../../../extension/components/dashboard/pages/Tugas';
import type { PageProps } from '../../../extension/components/dashboard/types';
import type { Bahasa } from '../teks';

const noop = () => undefined;

/** The dashboard pages the landing page shows (Bantuan, Tentang, Kabar and the NEOSIA pages are not part of Miouk any more). */
export type HalamanDasbor = 'ringkasan' | 'tugas' | 'mata-kuliah' | 'presensi' | 'kalender' | 'pengaturan';
const HALAMAN: Record<HalamanDasbor, ComponentType<PageProps>> = {
  ringkasan: RingkasanPage,
  tugas: TugasPage,
  'mata-kuliah': MataKuliahPage,
  presensi: PresensiPage,
  kalender: KalenderPage,
  pengaturan: PengaturanPage,
};
/** As in the extension (dashboard/App.tsx): only these pages show "Diperbarui ... / Perbarui"; Mata kuliah has the button alone. */
const BISA_DIPERBARUI: ReadonlySet<Page> = new Set(['ringkasan', 'tugas', 'kalender']);

export function LayarLaptop({ data, bahasa, halaman = 'ringkasan', rincian = null }: { data: DashboardData; bahasa: Bahasa; halaman?: HalamanDasbor; rincian?: string | null }) {
  const d = dashFor(bahasa);
  const actions = { updateUser: async () => true, setPrefs: async () => undefined, send: async () => undefined, sync: async () => null, openTab: noop };
  const Halaman = HALAMAN[halaman];
  return (
    <I18nProvider locale={bahasa}>
      <PrivacyProvider value={false}>
        <ToastProvider viewportClassName="bottom-6 db-toasts">
          <DashboardShell page={halaman} d={d} unseen={data.view.updatesUnseen} lastSyncAt={data.view.lastSyncAt} now={data.now} syncing={false} onRefresh={BISA_DIPERBARUI.has(halaman) || halaman === 'mata-kuliah' ? async () => true : null} showUpdated={BISA_DIPERBARUI.has(halaman)} onOpenPrivacy={noop} hiddenPages={NEOSIA_PAGES} privacy={null}>
            <div className="ext-page-in">
              <Halaman d={d} data={data} actions={actions as never} route={{ page: halaman, detail: rincian }} />
            </div>
          </DashboardShell>
        </ToastProvider>
      </PrivacyProvider>
    </I18nProvider>
  );
}
