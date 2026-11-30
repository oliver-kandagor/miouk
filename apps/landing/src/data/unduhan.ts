// What the download buttons say and where they lead, read from src/data/rilis.json alone: the hero, the
// install section, the closing block and the guide all show the same thing.
//
// Memotic is an Android app: one button, the APK, and one way on to the install guide. The extension and the
// iPhone build are not offered here any more (29 Nov 2026).
//
// Before a release's file is out, the button says so and cannot be pressed, never a dead link.
import rilis from './rilis.json';
import { PRATINJAU } from './mode';
import { pathPasang } from './alamat';
import { teks, type Bahasa } from '../teks';

/** A test build's size, for a preview. */
const UKURAN_PRATINJAU = 5_300_000;

export const mb = (bytes: number, bahasa: Bahasa) => `${(bytes / 1_000_000).toLocaleString(bahasa === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: 1 })}\u00a0MB`;

export interface Berkas {
  /** Pressable: the file is out, or this is a preview (then it leads to the guide). */
  aktif: boolean;
  href: string;
  /** Size on the button, or the "not yet" word when the file is not out. */
  ukuran: string;
  versi: string;
  sha256: string;
  /** A real download (the file itself), not a page. */
  unduhan: boolean;
}

export function berkas(bahasa: Bahasa): Berkas {
  const r = rilis.android as { tersedia: boolean; versi?: string; url?: string; ukuranByte?: number; sha256?: string };
  const panduan = pathPasang(bahasa, 'android');
  if (r.tersedia && r.url && r.ukuranByte && r.versi && r.sha256) return { aktif: true, href: r.url, ukuran: mb(r.ukuranByte, bahasa), versi: r.versi, sha256: r.sha256, unduhan: true };
  if (PRATINJAU) return { aktif: true, href: panduan, ukuran: mb(UKURAN_PRATINJAU, bahasa), versi: '0.0.1', sha256: '', unduhan: false };
  return { aktif: false, href: '', ukuran: teks[bahasa].segeraTersedia, versi: '', sha256: '', unduhan: false };
}

export interface Tombol {
  /** Kept as the CSS's hook: the Android button, shown whenever scripting is off. */
  untuk: string;
  label: string;
  ukuran: string;
  href: string;
  aktif: boolean;
  unduhan: boolean;
  ringan?: boolean;
}

export interface Catatan {
  untuk: string;
  teks: string;
  href?: string;
}

export function tombolUnduh(bahasa: Bahasa): { tombol: Tombol[]; catatan: Catatan[] } {
  const t = teks[bahasa];
  const apk = berkas(bahasa);
  return {
    tombol: [{ untuk: 'tanpa-js android', label: t.unduhAndroid, ukuran: apk.ukuran, href: apk.href, aktif: apk.aktif, unduhan: apk.unduhan }],
    catatan: [
      { untuk: 'tanpa-js', teks: t.catatan.android },
      { untuk: 'android', teks: t.catatan.android },
    ],
  };
}

/** "See how to install"], to the Android guide. */
export function tombolPanduan(bahasa: Bahasa): { untuk: string; href: string }[] {
  return [{ untuk: 'tanpa-js android', href: pathPasang(bahasa, 'android') }];
}
