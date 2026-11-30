// Words for "Pantau tugas baru" in the extension (1.1.0), Indonesian and
// English. The phone has its own words for the same feature (i18n/mobile.ts).

import type { Locale } from './index';

const id = {
  title: 'Pantau tugas baru',
  body: 'Memotic mengecek SOMAS tiap 15 menit selama komputermu dipakai dan memberi tahu kalau ada tugas, tenggat, atau kabar baru.',
  session: 'Selama ini menyala, sesi SOMAS-mu tetap aktif di browser ini.',
  // Settings: the card already says "Pantau tugas baru", so the switch says what it does.
  switchLabel: 'Cek SOMAS tiap 15 menit',
  short: 'Juga saat kamu membuka Memotic. Sesi SOMAS-mu tetap aktif di browser ini.',
  closed: 'Saat browser ditutup, Memotic tidak bisa mengecek. Ia menyusul begitu browser dibuka lagi.',
  stopped: 'Pantauan sedang dihentikan pengelola Memotic.',
  idleTitle: 'Memotic berhenti menjaga koneksi',
  idleBody: 'Memotic tidak dibuka 7 hari, jadi pantauan SOMAS dan penjagaan sesi berhenti. Buka Memotic untuk menyalakannya lagi.',
  idleNote: 'Pantauan berhenti karena Memotic 7 hari tidak dibuka. Menyala lagi sekarang.',
  whatsNew: {
    title: 'Kabar SOMAS lebih cepat',
    body: 'Nyalakan supaya Memotic mengecek SOMAS tiap 15 menit. Selama menyala, sesi SOMAS-mu tetap aktif di browser ini.',
  },
};

export type WatchWords = typeof id;

const en: WatchWords = {
  title: 'Watch for new tasks',
  body: 'Memotic checks SOMAS every 15 minutes while your computer is in use and tells you about new tasks, deadlines and updates.',
  session: 'While this is on, your SOMAS session stays active in this browser.',
  switchLabel: 'Check SOMAS every 15 minutes',
  short: 'Also when you open Memotic. Your SOMAS session stays active in this browser.',
  closed: 'While the browser is closed, Memotic cannot check. It catches up as soon as the browser opens again.',
  stopped: "Watching is paused by Memotic's maintainer.",
  idleTitle: 'Memotic stopped keeping connections',
  idleBody: 'Memotic was not opened for 7 days, so SOMAS watching and session keeping stopped. Open Memotic to start them again.',
  idleNote: 'Watching stopped because Memotic was not opened for 7 days. It is on again now.',
  whatsNew: {
    title: 'SOMAS news arrives faster',
    body: 'Turn it on and Memotic checks SOMAS every 15 minutes. While it is on, your SOMAS session stays active in this browser.',
  },
};

export function watchWords(locale: Locale): WatchWords {
  return locale === 'en' ? en : id;
}
