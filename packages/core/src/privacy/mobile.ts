// The Android app's privacy notice (M8c): what is stored, where, how it is
// protected, every server the app contacts, and how to delete it all.
// Same shape as privacy/content.ts so the same renderer shows it. Keep it
// true to the app: when the app starts contacting anything new, say so here.

import { SIPAKAMASE_CONSENT, type Block, type Section, type Text } from './content.ts';

export const MOBILE_PRIVACY_UPDATED: Text = { id: '30 November 2026', en: '30 November 2026' };

/** The three points shown first, each restating a section below (no new claim). */
export const MOBILE_PRIVACY_SUMMARY: readonly { icon: 'key' | 'shield' | 'eye'; title: Text; body: Text }[] = [
  {
    icon: 'key',
    title: { id: 'Password tidak pernah dilihat', en: 'Your password is never seen' },
    body: { id: 'Kamu masuk di halaman SOMAS sendiri.', en: 'You sign in on SOMAS’s own page.' },
  },
  {
    icon: 'shield',
    title: { id: 'Data tetap di HP ini', en: 'Data stays on this phone' },
    body: { id: 'Tanpa server Memotic, analitik, iklan, atau pelacakan.', en: 'No Memotic server, analytics, ads or tracking.' },
  },
  {
    icon: 'eye',
    title: { id: 'SOMAS hanya dibaca', en: 'SOMAS is only read' },
    body: { id: 'Memotic tidak mengubah apa pun di SOMAS.', en: 'Memotic changes nothing on SOMAS.' },
  },
];

/** The section listing every server: shown as its own card of rows. */
export const MOBILE_PRIVACY_SERVERS_HEADING = 'Servers the app contacts';

export const MOBILE_PRIVACY_TITLE: Text = { id: 'Privasi di aplikasi Android', en: 'Privacy in the Android app' };

export const MOBILE_PRIVACY_INTRO: Block[] = [
  {
    kind: 'p',
    text: {
      id: 'Memotic tidak resmi dan tidak berafiliasi dengan Open University of Kenya. Singkatnya: datamu tetap di HP ini, sesi SOMAS disimpan terenkripsi, dan Memotic hanya menghubungi SOMAS serta repo data publik Memotic.',
      en: 'Memotic is unofficial and not affiliated with The Open University of Kenya. In short: your data stays on this phone, the SOMAS session is stored encrypted, and Memotic only contacts SOMAS and Memotic’s public data repository.',
    },
  },
];

export const MOBILE_PRIVACY_SECTIONS: Section[] = [
  {
    heading: { id: 'Apa yang disimpan', en: 'What is stored' },
    blocks: [
      {
        kind: 'ul',
        items: [
          { id: 'Tugas dan tenggat dari SOMAS, tugas yang kamu tambahkan sendiri, serta catatan, langkah, dan tenggat pribadi yang kamu isi.', en: 'Tasks and deadlines from SOMAS, the tasks you add yourself, and the notes, steps and personal deadlines you add.' },
          { id: 'Daftar mata kuliah, termasuk nama dan warna yang kamu pilih.', en: 'Your course list, including the names and colors you choose.' },
          { id: 'Struktur mata kuliah untuk Kabar terbaru (nama dan jenis kegiatan, tanpa isinya).', en: 'Course structures for Latest updates (activity names and kinds, not their content).' },
          { id: 'Rekap presensi untuk mata kuliah yang dipantau, dan rincian per pertemuan yang kamu buka.', en: 'The attendance recap for the courses you follow, and the per-session details you open.' },
          { id: 'Tugas yang sudah selesai atau lewat tenggat, sampai akhir semester mata kuliahnya.', en: 'Finished and past-due tasks, until their course ends for the semester.' },
          { id: 'Nilai tugas yang kamu lihat lewat Lihat nilai, selama tugasnya ada di Memotic. Tidak pernah dikirim, disalin, atau muncul di notifikasi.', en: 'Task grades you looked at with See grade, while the task is in Memotic. Never sent, copied or shown in a notification.' },
          { id: 'Pengaturan, dan sesi SOMAS.', en: 'Your settings, and the SOMAS session.' },
          {
            id: 'Catatan sesi: kapan sesi SOMAS berakhir, berapa menit setelah masuk dan setelah aktivitas terakhir. Tanpa isi cookie atau token. Dipakai untuk mengatur jarak penjaga sesi dan ditampilkan di layar Diagnostik. Tidak pernah dikirim, terhapus saat Keluar.',
            en: 'Session notes: when the SOMAS session ended, and how many minutes after signing in and after the last activity. No cookie or token content. Used to pace the session keeper and shown on the Diagnostik screen. Never sent, deleted when you sign out.',
          },
        ],
      },
      {
        kind: 'p',
        text: {
          id: 'Yang tidak pernah disimpan atau dibaca: password SOMAS, isi kuis, dan data mahasiswa lain.',
          en: 'Never stored or read: your SOMAS password, quiz content, and other students’ data.',
        },
      },
      {
        kind: 'p',
        text: {
          id: 'Data terikat ke akun SOMAS-mu. Kalau akun lain masuk, data akun sebelumnya langsung disembunyikan dan Memotic berhenti mengecek serta mengingatkan, termasuk pemantauan latar belakang. Data itu baru dihapus setelah kamu memilih "Pakai akun ini".',
          en: 'Data is tied to your SOMAS account. When another account signs in, the previous account’s data is hidden at once and Memotic stops checking and reminding, background watching included. That data is deleted only after you choose "Use this account".',
        },
      },
    ],
  },
  {
    heading: { id: 'Di mana disimpan', en: 'Where it is stored' },
    blocks: [
      {
        kind: 'p',
        text: {
          id: 'Semuanya di penyimpanan pribadi aplikasi di HP ini, yang tidak bisa dibaca aplikasi lain. Cadangan Android dan pemindahan data ke HP lain dimatikan untuk Memotic, jadi datanya tidak ikut ke cadangan cloud.',
          en: 'Everything is in the app’s private storage on this phone, which other apps cannot read. Android backup and transfer to another phone are turned off for Memotic, so the data never goes into a cloud backup.',
        },
      },
      {
        kind: 'p',
        text: {
          id: 'Tambah ke kalender HP membuka layar acara baru di aplikasi kalender HP-mu, dan kamu yang menyimpannya di sana. Memotic tidak membaca atau menulis kalender sendiri, dan tidak meminta izin Kalender.',
          en: 'Add to the phone’s calendar opens the new-event screen of your calendar app, and you save it there. Memotic neither reads nor writes the calendar itself, and asks for no calendar permission.',
        },
      },
    ],
  },
  {
    heading: { id: 'Enkripsi', en: 'Encryption' },
    blocks: [
      {
        kind: 'ul',
        items: [
          { id: 'Sesi SOMAS dienkripsi dengan AES-256-GCM. Kuncinya ada di Android Keystore dan tidak bisa dikeluarkan dari HP.', en: 'The SOMAS session is encrypted with AES-256-GCM. Its key lives in the Android Keystore and cannot leave the phone.' },
          { id: 'Sesi itu tidak pernah sampai ke bagian tampilan aplikasi, tidak masuk log, dan tidak ikut info laporan bug.', en: 'The session never reaches the app’s interface code, never goes into a log, and is never part of the bug report info.' },
          { id: 'Kunci aplikasi (opsional) meminta sidik jari atau kunci layar HP setiap Memotic dibuka.', en: 'The optional app lock asks for your fingerprint or the phone’s screen lock whenever Memotic opens.' },
          { id: 'Data Memotic baru bisa dibuka setelah HP dibuka pertama kali sejak dinyalakan. Kalau kunci sesi hilang atau tidak bisa dipakai lagi, sesi yang tidak terbaca dihapus dan Memotic meminta kamu masuk lagi.', en: 'Memotic’s data can only be opened after the phone has been unlocked once since it was turned on. If the session key is lost or can no longer be used, the unreadable session is deleted and Memotic asks you to sign in again.' },
        ],
      },
    ],
  },
  {
    heading: { id: 'Server yang dihubungi', en: 'Servers the app contacts' },
    blocks: [
      {
        kind: 'ul',
        items: [
          {
            id: 'somas.ouk.ac.ke: masuk di halaman SOMAS sendiri, lalu membaca tugas, kalender, mata kuliah, dan presensi. Hanya membaca; Memotic tidak mengubah apa pun di SOMAS. Permintaan menyebut dirinya Memotic dan versinya.',
            en: 'somas.ouk.ac.ke: you sign in on SOMAS’s own page, then Memotic reads tasks, the calendar, courses and attendance. Read only; Memotic changes nothing on SOMAS. Requests name themselves as Memotic and its version.',
          },
          {
            id: 'ikrar06.github.io: repo data publik Memotic, untuk dua berkas data saja, yaitu pengaturan jarak jauh (termasuk apakah pemantauan sedang dimatikan pengelola) dan kalender akademik terbaru. Kalender dibaca paling sering sekali sehari, ditambah saat aplikasi dibuka kalau bacaan terakhir lebih dari 6 jam. Pengaturan jarak jauh dibaca paling sering tiap 6 jam, oleh aplikasi saat dibuka atau oleh pemantauan latar belakang kalau menyala. Permintaannya tidak membawa cookie atau apa pun yang mengenali kamu.',
            en: 'ikrar06.github.io: Memotic’s public data repository, for two data files only: the remote settings (including whether the developer has turned watching off) and the latest academic calendar. The calendar is read at most once a day, plus when you open the app and the last read is over 6 hours old. The remote settings are read at most every 6 hours, by the app when you open it or by background watching if it is on. The request carries no cookie and nothing that identifies you.',
          },
          {
            id: 'Tidak ada server lain. Tidak ada server Memotic, analitik, iklan, atau pelacakan. Kalender akademik juga ikut di dalam aplikasi, jadi tetap ada tanpa jaringan.',
            en: 'No other server. No Memotic server, analytics, ads or tracking. The academic calendar also ships inside the app, so it is there without a connection.',
          },
          {
            id: 'Tautan yang kamu ketuk (Google Kalender, SOMAS) dibuka di browser. Memotic tidak mengirim data apa pun ke sana.',
            en: 'Links you tap (Google Calendar, SOMAS) open in your browser. Memotic sends nothing to them.',
          },
        ],
      },
    ],
  },
  {
    heading: { id: 'Kapan Memotic mengecek SOMAS', en: 'When Memotic checks SOMAS' },
    blocks: [
      {
        kind: 'p',
        text: {
          id: 'Karena tindakanmu: setelah masuk, saat membuka aplikasi kalau data lebih tua dari 15 menit, tarik untuk memperbarui, atau tombol Perbarui. Ditambah pemantauan latar belakang kalau kamu menyalakannya (bagian berikut). Rekap presensi diperbarui paling sering sekali sehari saat aplikasi dibuka, tidak pernah di latar belakang; rincian per pertemuan diambil saat kamu membukanya. Nilai tugas diambil dari halaman nilai tiap mata kuliah yang dipantau saat kamu membuka Tugas (paling sering sekali tiap 10 menit, tiap mata kuliah paling sering sejam sekali), saat Memotic memperbarui (tiap mata kuliah paling sering 6 jam sekali), dan saat kamu memilih Lihat nilai; tanpa komentar dosen. Pengingat dijadwalkan di HP dari data terakhir.',
          en: 'Because of something you do: after signing in, when you open the app and the data is older than 15 minutes, pull to update, or the Update button. Plus background watching if you turn it on (next section). The attendance recap updates at most once a day when the app is opened, never in the background; per-session details are fetched when you open them. Task grades are read from the grade page of each course you follow when you open Tasks (at most once every 10 minutes, each course at most once an hour), when Memotic updates (each course at most every 6 hours), and when you choose See grade; never lecturer comments. Reminders are scheduled on the phone from the latest data.',
        },
      },
    ],
  },
  {
    heading: { id: 'Pemantauan latar belakang (pilihan)', en: 'Background watching (optional)' },
    blocks: [
      {
        kind: 'ul',
        items: [
          {
            id: 'Kalau "Pantau tugas baru" menyala, Memotic mengecek SOMAS berkala walau aplikasi tertutup: sekitar tiap 20 menit pukul 06.00-22.59 dan tiap 110 menit di malam hari. Setiap cek satu permintaan yang hanya membaca tugas, kabar, dan sisa waktu sesi.',
            en: 'With "Watch for new tasks" on, Memotic checks SOMAS regularly even when the app is closed: about every 20 minutes from 06:00 to 22:59 and every 110 minutes at night. Each check is one request that only reads tasks, updates and the session’s time left.',
          },
          {
            id: 'Selama fitur ini menyala, sesi SOMAS-mu tetap aktif di HP ini, karena cek berkala dihitung SOMAS sebagai aktivitas. Matikan fitur ini kalau kamu tidak mau sesimu tetap aktif.',
            en: 'While it is on, your SOMAS session stays active on this phone, because SOMAS counts the checks as activity. Turn it off if you do not want your session kept active.',
          },
          {
            id: 'Mematikannya: Lainnya, Pengaturan, Notifikasi, "Pantau tugas baru". Cek berhenti seketika; sesudah itu Memotic hanya mengecek saat kamu membuka aplikasi, menarik layar, atau mengetuk Perbarui.',
            en: 'To turn it off: More, Settings, Notifications, "Watch for new tasks". Checks stop at once; after that Memotic only checks when you open the app, pull down, or tap Update.',
          },
          {
            id: 'Pengelola Memotic bisa mematikan atau memperlambat pemantauan untuk semua pengguna lewat pengaturan jarak jauh, misalnya kalau ada keberatan dari kampus. Pemantauan membaca pengaturan itu sendiri paling sering tiap 6 jam, jadi perubahannya berlaku tanpa kamu membuka aplikasi. Kalau pengaturan tidak terbaca selama 72 jam, pemantauan berhenti mengecek SOMAS sampai terbaca lagi.',
            en: 'Memotic’s developer can turn watching off or slow it down for everyone through the remote settings, for example if the university objects. Watching reads those settings itself at most every 6 hours, so a change applies without you opening the app. If the settings cannot be read for 72 hours, watching stops checking SOMAS until they can.',
          },
          {
            id: 'Kalau kamu tidak membuka Memotic selama 7 hari, pemantauan berhenti dengan satu notifikasi. Buka Memotic untuk melanjutkannya.',
            en: 'If you do not open Memotic for 7 days, watching stops with one notification. Open Memotic to resume it.',
          },
          {
            id: 'Cek berkala ikut batas harian yang sama dengan pengecekan lain, dan tidak pernah mengambil rekap presensi.',
            en: 'The checks count against the same daily limits as every other check, and never fetch the attendance recap.',
          },
        ],
      },
    ],
  },
  {
    heading: { id: 'Cara menghapus', en: 'How to delete it' },
    blocks: [
      {
        kind: 'ul',
        items: [
          { id: 'Lainnya, Pengaturan, Keluar dan hapus data: menghapus sesi, kuncinya di Keystore, semua data Memotic, dan semua pengingat terjadwal di HP ini.', en: 'More, Settings, Sign out and delete data: deletes the session, its Keystore key, all of Memotic’s data and every scheduled reminder on this phone.' },
          { id: 'Menghapus aplikasi juga menghapus semuanya.', en: 'Uninstalling the app deletes everything too.' },
          { id: 'Data di SOMAS tidak tersentuh.', en: 'Nothing on SOMAS changes.' },
          { id: 'Persetujuan privasi bisa ditarik kapan saja di Pengaturan: persetujuan dicabut dan semua data Memotic di HP ini dihapus.', en: 'You can withdraw your consent at any time in Settings: consent is withdrawn and all of Memotic’s data on this phone is deleted.' },
        ],
      },
    ],
  },
  {
    heading: { id: 'Yang tidak pernah dikumpulkan', en: 'What Memotic never collects' },
    blocks: [
      {
        kind: 'ul',
        items: [
          { id: 'Tanpa analitik, tanpa iklan, tanpa pelacak, dan tanpa ID perangkat untuk iklan.', en: 'No analytics, no ads, no trackers, and no advertising identifier.' },
          { id: 'Tanpa lokasi, kontak, foto, mikrofon, atau kamera. Memotic tidak meminta izin untuk semuanya itu.', en: 'No location, contacts, photos, microphone or camera. Memotic asks for none of those permissions.' },
          { id: 'Tidak ada data yang dijual atau dibagikan ke pihak ketiga, karena tidak ada yang dikumpulkan untuk itu.', en: 'No data is sold or shared with third parties, because none is collected for that.' },
          { id: 'Tidak ada akun Memotic: tidak ada nama, email, atau nomor HP yang kamu berikan ke Memotic.', en: 'No Memotic account: you give Memotic no name, email address or phone number.' },
        ],
      },
    ],
  },
  {
    heading: { id: 'Anak-anak', en: 'Children' },
    blocks: [
      {
        kind: 'p',
        text: {
          id: 'Memotic dibuat untuk mahasiswa di perguruan tinggi dan tidak diarahkan ke anak-anak. Memotic tidak dengan sengaja mengumpulkan data dari anak di bawah 13 tahun.',
          en: 'Memotic is made for university students and is not directed at children. It does not knowingly collect data from children under 13.',
        },
      },
    ],
  },
  {
    heading: { id: 'Perubahan dan kontak', en: 'Changes and contact' },
    blocks: [
      {
        kind: 'ul',
        items: [
          { id: 'Kalau kebijakan ini berubah, tanggal di atas ikut berubah dan aplikasi meminta persetujuan lagi sebelum membaca apa pun.', en: 'If this policy changes, the date above changes with it and the app asks for your agreement again before reading anything.' },
          { id: 'Pertanyaan soal privasi: buka github.com/oliver-kandagor/miouk/issues, atau kirim lewat Laporan bug di Pengaturan.', en: 'Privacy questions: open github.com/oliver-kandagor/miouk/issues, or send them through Report a bug in Settings.' },
        ],
      },
    ],
  },
];
