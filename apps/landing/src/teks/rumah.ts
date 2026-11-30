// The home page's sections below the hero, Indonesian and English. English is
// written again, not translated word for word. Memotic reads SOMAS and the Open
// University of Kenya's academic calendar, and nothing else: the optional
// NEOSIA and Sipakamase sources are gone (29 Nov 2026).
import type { Bahasa } from '../teks';

export const rumah = {
  id: {
    fakta: {
      label: 'Yang perlu kamu tahu',
      isi: ['Tidak pernah meminta kata sandi', 'Data tetap di perangkatmu', 'Tanpa iklan dan pelacak', 'Kode terbuka'],
    },
    sumber: {
      judul: 'Datanya dari mana?',
      intro: 'Dua sumber saja: akun SOMAS-mu dan kalender resmi Open University of Kenya.',
      sikola: { nama: 'SOMAS', isi: 'Tugas, tenggat, nilai tugas, materi baru, dan presensi. Hanya dibaca, tidak pernah diubah.' },
      kalender: { nama: 'Kalender akademik', isi: 'Sesi kuliah, ujian tengah dan akhir sesi, dan libur nasional Kenya, dari kalender OUK.' },
      memotic: { nama: 'Memotic', isi: 'Satu daftar tugas, satu jadwal mingguan, dan pengingat yang datang tepat waktu.' },
    },
    sehari: {
      judul: 'Sehari bareng Memotic',
      intro: 'Dari bangun sampai tidur, ini yang Memotic kerjakan untukmu.',
      baru: 'sekarang',      momen: [
        { jam: '06.30', judul: 'Ringkasan pagi', isi: 'Satu notifikasi tanpa suara berisi tenggat hari ini dan besok.' },
        { jam: '09.40', judul: 'Kuliah dan presensi', isi: 'Rekap presensimu per unit. Memotic hanya membacanya, tidak pernah mengisinya.' },
        { jam: '13.15', judul: 'Jadwal pekan ini', isi: 'Unit yang kamu tambahkan sendiri muncul di papan Pekan, bersama tenggat dari SOMAS.' },
        { jam: '19.00', judul: 'Mengerjakan', isi: 'Semua tugas di satu daftar, urut dari yang paling dekat, termasuk yang kamu catat sendiri. Tambahkan ke kalendermu kalau perlu.' },
        { jam: '21.00', judul: 'Pengingat', isi: 'Memotic mengingatkan tenggat besok. Pengingat yang jatuh di jam tenang, 22.00 sampai 06.00, ditunda sampai pagi.' },
      ],
    },
    tumpuk: {
      judul: 'Notifikasi menumpuk. Memotic merapikannya.',
      intro: 'Tenggat SOMAS datang satu per satu, di layar kunci dan di grup kelas. Memotic menyusunnya jadi satu daftar, urut dari yang paling dekat.',
      kalimat: 'Satu aplikasi untuk semua tenggat SOMAS-mu.',
    },
  },
  en: {
    fakta: {
      label: 'What you should know',
      isi: ['Never asks for your password', 'Your data stays on your device', 'No ads, no trackers', 'Open source'],
    },
    sumber: {
      judul: 'Where does it come from?',
      intro: 'Two sources, and no more: your own SOMAS account and the Open University of Kenya’s official calendar.',
      sikola: { nama: 'SOMAS', isi: 'Tasks, deadlines, task grades, new course material and attendance. Read only, never changed.' },
      kalender: { nama: 'Academic calendar', isi: 'Teaching sessions, mid-session and end-of-session examinations, and Kenyan public holidays, from OUK’s calendar.' },
      memotic: { nama: 'Memotic', isi: 'One task list, one weekly timetable, and reminders that come on time.' },
    },
    sehari: {
      judul: 'A day with Memotic',
      intro: 'From waking up to going to bed, here is what Memotic does for you.',
      baru: 'now',
      momen: [
        { jam: '06.30', judul: 'Morning summary', isi: 'One silent notification with what is due today and tomorrow.' },
        { jam: '09.40', judul: 'Classes and attendance', isi: 'Your attendance for each unit, at a glance. Memotic only reads it and never fills it in.' },
        { jam: '13.15', judul: 'This week’s timetable', isi: 'The units you add yourself sit in the Week board, next to the deadlines SOMAS knows.' },
        { jam: '19.00', judul: 'Getting it done', isi: 'Every task in one list, the closest first, including the ones you wrote down yourself. Add one to your calendar if you like.' },
        { jam: '21.00', judul: 'A reminder', isi: "Tomorrow's deadline, flagged. A reminder that falls in quiet hours, 22.00 to 06.00, waits until morning." },
      ],
    },
    tumpuk: {
      judul: 'Notifications pile up. Memotic tidies them.',
      intro: 'SOMAS deadlines arrive one at a time: on the lock screen, in the class group. Memotic puts them in one list, the closest first.',
      kalimat: 'One app for every SOMAS deadline you have.',
    },
  },
} as const satisfies Record<Bahasa, unknown>;
