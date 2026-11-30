// The user guide's shape (/guide/): what Memotic is for, how it connects to
// SOMAS, and the Android app's features, each beside the app's own screen.
// The words are in pakai-en.ts; this file is only the shape they must fit.
// The facts follow the app's own help (packages/core/src/help) and its words
// (packages/core/src/i18n): a number or a name that changes there changes here.
// The landing's rule holds: no separator characters between phrases.
import type { LayarHpNama } from '../layar/dasbor';

/** A picture of one of the app's own screens, always the phone's. */
export type GambarPakai = { jenis: 'hp'; nama: LayarHpNama } & {
  /** What the picture shows: its caption, and its name for a screen reader. */
  ket: string;
};

export interface BagianPakai {
  id: string;
  /** At most six words (the landing's budget for a section title). */
  judul: string;
  isi: readonly string[];
  /** "What you can do here", one action a line. */
  bisa?: readonly string[];
  gambar?: readonly GambarPakai[];
  /** One note that matters, in a quiet box. */
  catatan?: string;
  /** The phone guide: what is true of this app and worth its own box. */
  iphone?: string;
}

export interface HalamanPakai {
  nama: string;
  judul: string;
  kenapa: string;
  deskripsi: string;
  bagian: readonly BagianPakai[];
}

export interface KataPakai {
  remah: string;
  beranda: string;
  panduan: string;
  /** The footer's link: long enough to be a touch target by itself. */
  kaki: string;
  isiHalaman: string;
  dataContoh: string;
  /** Under a screen on a phone, where it is drawn small: opens the screen itself, which can be zoomed. */
  perbesar: string;
  lain: string;
  belumPasang: string;
  caraPasang: string;
  /** The home page's block that leads here, after the features. */
  arah: { judul: string; isi: string; mulai: { nama: string; isi: string } };
  bantuanTitle: string;
  bantuanIsi: string;
  kirimMasukan: string;
  indeks: {
    judul: string;
    kenapa: string;
    deskripsi: string;
    fungsi: { judul: string; isi: readonly string[]; gambar: readonly GambarPakai[] };
    sumber: { judul: string; isi: string; daftar: readonly { nama: string; label: string; isi: string; dapat: readonly string[] }[] };
    tidak: { judul: string; daftar: readonly string[] };
    sikola: { judul: string; isi: string; android: { nama: string; langkah: readonly string[] }; catatan: string };
    pilih: { judul: string; isi: string; android: { nama: string; isi: string } };
  };
  android: HalamanPakai;
}
