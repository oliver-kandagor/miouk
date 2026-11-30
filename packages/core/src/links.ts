// Links to outside services, opened only when the user clicks (docs/UI.md,
// "Tautan ke luar"). Plain links in a new tab; nothing from these services
// is loaded into any extension page. An empty value hides its link.

/** SOMAS's dashboard: where "Buka SOMAS" goes while signed in (SOMAS itself sends a signed-out visitor to its login). */
export const SIKOLA_HOME = 'https://somas.ouk.ac.ke/my/';
/** SOMAS's login page: only when the session expired or no account was ever connected. */
export const SIKOLA_LOGIN = 'https://somas.ouk.ac.ke/login/index.php';
/** NEOSIA's home: every "Buka NEOSIA" (NEOSIA itself asks for a login when needed). */
export const NEOSIA_HOME = 'https://neosia.unhas.ac.id/';
/** NEOSIA's login page. Not used in the extension (Memotic cannot know NEOSIA's login state); kept for the mobile version. */
export const NEOSIA_LOGIN = 'https://neosia.unhas.ac.id/login';

/** What Memotic knows about the SOMAS account. */
export type SikolaAccountState = 'connected' | 'expired' | 'mismatch' | 'none';

/** "Buka SOMAS": the login page only for an expired session or no account yet; otherwise SOMAS's dashboard. */
export function sikolaUrl(state: SikolaAccountState): string {
  return state === 'expired' || state === 'none' ? SIKOLA_LOGIN : SIKOLA_HOME;
}

/** "Buka NEOSIA": always NEOSIA's home. Memotic sends no request to NEOSIA, so it never knows whether you are signed in. */
export function neosiaUrl(): string {
  return NEOSIA_HOME;
}

/** The public source repository. Empty: the MIT line and its link stay hidden on About. */
export const REPO_URL = 'https://github.com/oliver-kandagor/miouk';

/** The tip jar: the maker's Ko-fi page, shown wherever a support link appears. */
export const KOFI_URL = 'https://ko-fi.com/its_kanda';
/** The old name for the same link, kept so no caller breaks. */
export const TRAKTEER_URL = KOFI_URL;

/**
 * The privacy policy the app and the store listing point at: one public page, always the current text.
 * Play asks for a reachable policy on the listing and from inside the app, and this is both.
 */
export const PRIVACY_URL = 'https://memotic.vercel.app/privacy/';

/** Unhas's own page on MKPK (load per cluster, rules, rubric): a plain link that opens a new tab. */
export const MKPK_INFO_URL = 'https://www.unhas.ac.id/mkpk/?lang=id';

export type CreatorLinkId = 'instagram' | 'linkedin' | 'github' | 'web';

/** "Dibuat oleh": the maintainer's public profiles. Empty URLs are hidden. */
export const CREATOR_NAME = 'Oliver Kandagor';
export const CREATOR_LINKS: readonly { id: CreatorLinkId; label: string; url: string }[] = [
  { id: 'github', label: 'GitHub', url: 'https://github.com/oliver-kandagor' },
];

/**
 * "Report a problem": the project's own issue page, so reports land with the code
 * and never in a stranger's form. Empty hides the button.
 */
export const FEEDBACK_FORM_URL = 'https://github.com/oliver-kandagor/miouk/issues/new/choose';

/** True for a link that may be shown: https and not empty. */
export function isShownLink(url: string): boolean {
  return /^https:\/\/\S+$/.test(url);
}

/** NEOSIA pages a "Buka" button opens (no student number or other identity in them). */
export const NEOSIA_TRANSKRIP = 'https://neosia.unhas.ac.id/transkrip-nilai';
export const NEOSIA_KRS = 'https://neosia.unhas.ac.id/kartu-rencana-studi';
export const NEOSIA_KHS = 'https://neosia.unhas.ac.id/kartu-hasil-studi';
export const NEOSIA_MATAKULIAH = 'https://neosia.unhas.ac.id/matakuliah';

/** Memotic's own site (the landing page and its guides). */
export const MEMOTIC_SITE = 'https://memotic.ikrar.dev';

/** "Yang baru di Memotic" on the site: what each version brought (1.1.0), in the app's language. */
export function whatsNewPage(locale: 'id' | 'en'): string {
  return `${MEMOTIC_SITE}${locale === 'en' ? '/en' : ''}/yang-baru/`;
}

/** The iPhone guide's "Memperbarui Memotic" part, in the app's language (owner's decision of 26 Nov 2026, C3). */
export function iosUpdateGuide(locale: 'id' | 'en'): string {
  return `${MEMOTIC_SITE}${locale === 'en' ? '/en' : ''}/pasang/iphone#perbarui`;
}
