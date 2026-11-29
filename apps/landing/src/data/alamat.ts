// Every address the landing page links to, in one place: its own pages in
// both languages, and the few outside ones (the code, the app's privacy page,
// the release notes, the tip jar). Links only: nothing is loaded from them.
import { CREATOR_LINKS, CREATOR_NAME, FEEDBACK_FORM_URL } from '@miouk/core/links';
import type { Bahasa } from '../teks';

/** The public repository the releases come from (brief 9.2; the page goes live with 1.0.0, once it is public). */
export const REPO = 'https://github.com/oliver-kandagor/miouk';
export const RILIS = `${REPO}/releases`;
export const ISU = `${REPO}/issues/new/choose`;
export const LISENSI = `${REPO}/blob/main/LICENSE`;
/** The maker, the tip jar and the feedback form: the apps' own (packages/core/src/links.ts), never a copy. */
export const PEMBUAT = CREATOR_NAME;
/** Where the maker's name leads: the portfolio. */
export const PROFIL = CREATOR_LINKS.find((l) => l.id === 'web')?.url ?? 'https://ikrar.dev';
/** The tip jar: one address, the maker's Ko-fi page. */
export const KOFI = 'https://ko-fi.com/its_kanda';
export const TRAKTEER = KOFI;
/** "Lapor masalah": the app's own feedback form (no account needed); GitHub issues are named in the FAQ. */
export const MASUKAN = FEEDBACK_FORM_URL;
/** The apps' privacy page, kept where it has always been (miouk-data). */
export const PRIVASI_APLIKASI: Record<Bahasa, string> = {
  id: 'https://oliver-kandagor.github.io/miouk/privasi.html',
  en: 'https://oliver-kandagor.github.io/miouk/privacy.html',
};

export type Perangkat = 'android';

/** The site is English only: every page sits at its plain address, with no locale prefix. */
const awal = (_bahasa: Bahasa) => '';
export const pathRumah = (bahasa: Bahasa) => `${awal(bahasa)}/`;
export const pathPasang = (bahasa: Bahasa, perangkat?: Perangkat) => `${awal(bahasa)}/pasang/${perangkat ? `${perangkat}/` : ''}`;
/** The user guide: its first page, or the app's own guide. */
export type Aplikasi = 'android';
export const pathPakai = (bahasa: Bahasa, aplikasi?: Aplikasi) => `${awal(bahasa)}/panduan/${aplikasi ? `${aplikasi}/` : ''}`;
/** "Yang baru di Miouk": what each version changed (1.1.0). */
export const pathYangBaru = (bahasa: Bahasa) => `${awal(bahasa)}/yang-baru/`;
/** The technical list of a version, on GitHub (the release's page). */
export const rilisGithub = (versi: string) => `${REPO}/releases/tag/v${versi}`;
/** The same page in the other language. */
export const pathLain = (path: string, bahasa: Bahasa) => (bahasa === 'en' ? path.replace(/^\/en(\/|$)/, '/') : `/en${path}`);
