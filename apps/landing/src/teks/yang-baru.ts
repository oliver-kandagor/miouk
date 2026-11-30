// "Yang baru di Memotic" (/yang-baru/): what each version changed, newest first, in the students' words. Memotic
// 0.0.1 is the first release for Open University of Kenya students: SOMAS, OUK's own calendar, a weekly
// timetable board, reminders. Every feature names the devices that get it and shows the apps' own screens
// with sample data. Same voice and rules as the other pages: "kamu", no separators between phrases.
import type { Bahasa } from '../teks';
import type { GambarPakai } from './pakai';

export type PerangkatBaru = 'android';

export interface FiturBaru {
  id: string;
  /** At most six words (a section title). */
  judul: string;
  perangkat: readonly PerangkatBaru[];
  isi: readonly string[];
  poin?: readonly string[];
  gambar?: GambarPakai;
  /** A drawn picture in place of a screen (the iPhone's own add-event sheet: no app screen shows it). */
  ilustrasi?: 'kalender';
  /** A link under the section, to a page of this site (its path is made in the component). */
  tautan?: { teks: string; ke: 'privasi' | 'panduan-hp' };
  /** One of the version's most requested features: first, on a card. */
  sorot?: true;
}

interface Halaman {
  judul: string;
  kenapa: string;
  deskripsi: string;
  remah: string;
  isiHalaman: string;
  perangkat: Record<PerangkatBaru, string>;
  untuk: string;
  versi: (v: string) => string;
  tanggal: (t: string) => string;
  /** The day this version came out, as the card's cap says it. */
  terbit: string;
  ringkas: string;
  /** The version card's other half: where this version runs. */
  tersedia: { judul: string; ket: Record<PerangkatBaru, string> };
  fitur: readonly FiturBaru[];
  kecil: { id: string; judul: string; daftar: readonly string[] };
  dibaca: { id: string; judul: string; isi: string; daftar: readonly string[]; tautan: string };
  perbarui: { id: string; judul: string; isi: string; cara: Record<PerangkatBaru, string>; panduanIphone: string };
  sebelumnya: { id: string; judul: string; tanggal: string; isi: string; daftar: readonly string[] };
  teknis: string;
  dataContoh: string;
  kalender: { judul: string; batal: string; tambah: string; mulai: string; selesai: string; tugas: string; waktuMulai: string; waktuSelesai: string; catatan: string };
}

export const yangBaru: Record<Bahasa, Halaman> = {
  id: {
    judul: 'Yang baru di Memotic.',
    kenapa: 'Apa saja yang berubah di tiap versi Memotic, dari yang terbaru. Tiap fitur menyebut perangkat yang mendapatkannya, dan gambarnya diambil dari layar Memotic sendiri.',
    deskripsi: 'Rilis pertama Memotic 0.0.1: pendamping akademik untuk mahasiswa Open University of Kenya, dari SOMAS dan kalender OUK.',
    remah: 'Yang baru',
    isiHalaman: 'Isi halaman',
    perangkat: { android: 'Android' },
    untuk: 'Untuk',
    versi: (v) => `Versi ${v}`,
    tanggal: (t) => `Terbit ${t}`,
    terbit: '29 November 2026',
    ringkas: 'Rilis pertama: SOMAS dalam satu tempat, kalender akademik OUK dengan tanggal Kenya, papan Pekan untuk jadwal kuliahmu, dan pengingat yang datang tepat waktu.',
    tersedia: { judul: 'Tersedia untuk', ket: { android: 'Android 8 ke atas' } },
    fitur: [
      {
        id: 'somas',
        judul: 'SOMAS dalam satu tempat',
        sorot: true,
        perangkat: ['android'],
        isi: [
          'Semua tugas SOMAS-mu di satu daftar, urut dari yang paling dekat tenggatnya, lengkap dengan unit dan tautan ke tugasnya.',
          'Memotic membaca dari sesi SOMAS-mu sendiri, tanpa pernah meminta kata sandi, dan menyimpan semuanya di perangkatmu.',
        ],
        poin: [
          'Ringkasan pagi: satu notifikasi tanpa suara berisi tenggat hari ini dan besok.',
          'Presensi per unit, hanya dibaca dan tidak pernah diisi.',
          'Nilai tugas dari SOMAS menandai tugas yang sudah dinilai sebagai selesai.',
        ],
        gambar: { jenis: 'hp', nama: 'ringkasan', ket: 'Ringkasan di dashboard: tugas terdekat dan tiga angka minggu ini.' },
      },
      {
        id: 'kalender',
        judul: 'Kalender akademik OUK',
        perangkat: ['android'],
        isi: [
          'Tanggal dari kalender resmi Open University of Kenya: sesi kuliah, pendaftaran unit, ujian tengah dan akhir sesi, dan libur nasional Kenya.',
          'Tanggal yang belum diumumkan universitas ditandai sebagai perkiraan, bukan disajikan sebagai fakta.',
        ],
        poin: [
          'Tampilan Daftar dan Bulan untuk melihat kegiatan dan tenggat di hari yang sama.',
          'Zona waktu Africa/Nairobi, jadi tanggalnya tidak bergeser di HP-mu.',
          'Tiap kegiatan menyebut sumbernya.',
        ],
        gambar: { jenis: 'hp', nama: 'kalender', ket: 'Kalender di HP: kegiatan akademik OUK dan tenggat tugas dalam satu tampilan.' },
      },
      {
        id: 'pekan',
        judul: 'Papan Pekan untuk jadwalmu',
        perangkat: ['android'],
        isi: [
          'SOMAS tidak menyimpan jadwal kuliah, jadi Memotic membiarkanmu menambahkan unit, hari, dan jamnya sekali. Papan Pekan menggambarnya tiap pekan, bersama tenggat dari SOMAS.',
          'Jadwal ini hanya tersimpan di perangkatmu, dan bisa kamu ubah atau hapus kapan saja.',
        ],
        poin: [
          'Tujuh kolom hari dan baris jam, dengan garis merah di jam sekarang.',
          'Ketuk satu blok untuk membaca unit, jam, dan ruangnya.',
          'Saring unit yang ingin ditampilkan.',
        ],
      },
      {
        id: 'tugas-sendiri',
        judul: 'Tambah tugas sendiri',
        perangkat: ['android'],
        isi: [
          'Tugas dari dosen yang tidak ada di SOMAS, misalnya presentasi kelompok atau proyek, bisa kamu catat di Memotic dengan judul, unit, dan tenggatnya.',
          'Memotic mengingatkannya seperti tugas dari SOMAS. Tugas ini hanya tersimpan di perangkatmu.',
        ],
        poin: ['Di dashboard, tekan Tambah tugas di kanan atas halaman Tugas.', 'Di HP, ketuk tombol + di atas tab Tugas.', 'Langkah, catatan, dan pengingatnya bekerja seperti tugas lain.'],
        gambar: { jenis: 'hp', nama: 'baru-tugas', ket: 'Tugas sendiri, Presentasi kelompok, di antara tugas dari SOMAS, dengan tombol Tambah tugas di atas.' },
      },
    ],
    kecil: {
      id: 'kecil',
      judul: 'Perubahan kecil',
      daftar: [
        'Gerak kecil yang membantu: rincian bergeser masuk dan keluar, lingkaran selesai sedikit meletup, dan batang mingguan tumbuh sekali. Mode gerak dikurangi dan mode ringan tetap diam.',
        'Papan Pekan: satu blok per kelas, dan tenggat yang jatuh di jam yang sama ikut di barisnya.',
        'Perbarui manual paling sering tiap 5 menit.',
        'Tugas yang sudah selesai tidak lagi menawarkan tambah ke kalender.',
        'Di HP tidak ada scrollbar, dan teks aplikasi tidak terblok saat ditekan lama.',
        'Tiap tombol di HP berbentuk pil, dan teksnya tidak pernah dua kali lebih besar dari judulnya.',
      ],
    },
    dibaca: {
      id: 'dibaca',
      judul: 'Yang Memotic baca',
      isi: 'Supaya jelas sejak awal, ini yang dibaca Memotic 0.0.1. Semuanya hanya dibaca dan tersimpan di perangkatmu.',
      daftar: [
        'Tugas, tenggat, materi baru, dan rekap presensi dari mata kuliah yang kamu pantau di SOMAS.',
        'Halaman nilai tiap mata kuliah yang kamu pantau: hanya kolom nilai dan tautan tugas, tanpa komentar dosen.',
        'Kalender akademik OUK dari alamat publik universitas, tanpa data apa pun tentangmu.',
        'Di iPhone dengan iOS 16, izin Kalender, hanya saat kamu menambah tugas ke Kalender iPhone. Memotic tidak membaca kalendermu.',
      ],
      tautan: 'Baca kebijakan privasi lengkap',
    },
    perbarui: {
      id: 'perbarui',
      judul: 'Cara memasang 0.0.1',
      isi: 'Datamu tetap ada di semua perangkat.',
      cara: {
        android: 'Memotic memberi tahu saat ada versi baru. Ketuk Unduh, lalu pasang APK-nya di atas versi lama.',
      },
      panduanIphone: 'Buka panduan iPhone',
    },
    sebelumnya: {
      id: 'versi-0-0-1',
      judul: 'Rilis pertama',
      tanggal: 'Mulai 29 November 2026',
      isi: 'Memotic 0.0.1 adalah rilis pertama, dan belum ada versi sebelumnya.',
      daftar: [],
    },
    teknis: 'Rincian teknis tiap versi di GitHub',
    dataContoh: 'Gambar layar memakai data contoh, bukan data siapa pun.',
    kalender: { judul: 'New Event', batal: 'Batal', tambah: 'Tambah', mulai: 'Mulai', selesai: 'Selesai', tugas: 'Tugas Statistika (Pengantar Statistika)', waktuMulai: 'Rab, 25 Nov 10.00', waktuSelesai: '10.30', catatan: 'Tugas Pengantar Statistika di SOMAS.' },
  },
  en: {
    judul: 'What’s new in Memotic.',
    kenapa: 'What each version of Memotic changed, newest first. Each feature names the devices that get it, and the pictures are Memotic’s own screens.',
    deskripsi: 'Memotic 0.0.1, the first release: a study companion for Open University of Kenya students, built on SOMAS and OUK’s own calendar.',
    remah: 'What’s new',
    isiHalaman: 'On this page',
    perangkat: { android: 'Android' },
    untuk: 'For',
    versi: (v) => `Version ${v}`,
    tanggal: (t) => `Released ${t}`,
    terbit: '29 November 2026',
    ringkas: 'The first release: SOMAS in one place, OUK’s academic calendar with Kenyan dates, a Week board for your class times, and reminders that arrive on time.',
    tersedia: { judul: 'Available for', ket: { android: 'Android 8 or later' } },
    fitur: [
      {
        id: 'somas',
        judul: 'SOMAS in one place',
        sorot: true,
        perangkat: ['android'],
        isi: [
          'Every SOMAS task in one list, closest deadline first, with its unit and a link to the task.',
          'Memotic reads from your own SOMAS session, never asks for a password, and keeps everything on your device.',
        ],
        poin: ['A morning summary: one silent notification with what is due today and tomorrow.', 'Attendance per unit, read only and never filled in.', 'Task grades from SOMAS mark graded tasks as done.'],
        gambar: { jenis: 'hp', nama: 'ringkasan', ket: 'Overview on the dashboard: the task due soonest and this week’s three numbers.' },
      },
      {
        id: 'kalender',
        judul: 'The OUK academic calendar',
        perangkat: ['android'],
        isi: [
          'Dates from the Open University of Kenya’s own calendar: teaching sessions, unit registration, mid-session and end-of-session examinations, and Kenyan public holidays.',
          'Dates the university has not announced are marked as estimates instead of being presented as fact.',
        ],
        poin: ['List and Month views for the events and deadlines of a day.', 'Africa/Nairobi time, so dates do not shift on your phone.', 'Each event names its source.'],
        gambar: { jenis: 'hp', nama: 'kalender', ket: 'The calendar on a phone: OUK academic dates and task deadlines in one view.' },
      },
      {
        id: 'pekan',
        judul: 'A Week board for your classes',
        perangkat: ['android'],
        isi: [
          'SOMAS does not keep a timetable, so Memotic lets you add each unit, day and time once. The Week board draws them every week, next to the deadlines SOMAS knows.',
          'The timetable stays on your device, and you can change or delete it whenever you like.',
        ],
        poin: ['Seven day columns and hour rows, with a red line at the current hour.', 'Tap a block to read its unit, time and room.', 'Filter the units shown.'],
      },
      {
        id: 'tugas-sendiri',
        judul: 'Add your own tasks',
        perangkat: ['android'],
        isi: [
          'A lecturer’s task that is not in SOMAS, such as a group presentation or a project, can be written into Memotic with a title, a unit and a deadline.',
          'Memotic reminds you about it like a SOMAS task. It stays on your device.',
        ],
        poin: ['On the dashboard, press Add task at the top right of the Tasks page.', 'On a phone, tap the + button above the Tasks tab.', 'Steps, notes and reminders work like any other task.'],
        gambar: { jenis: 'hp', nama: 'baru-tugas', ket: 'Your own task, Group presentation, among the SOMAS tasks, with Add task above.' },
      },
    ],
    kecil: {
      id: 'kecil',
      judul: 'Smaller changes',
      daftar: [
        'Small motion that helps: details slide in and out, the done circle gives a slight pop, and the weekly bar grows once. Reduced motion and the light mode stay still.',
        'The Week board: one block per class, and a deadline at the same hour sits in its row.',
        'A manual update at most every 5 minutes.',
        'A finished task no longer offers to be added to your calendar.',
        'No scrollbars on a phone, and its text is not selected by a long press.',
        'The extension’s popup always shows Open dashboard, and every button in the extension is a pill like on a phone.',
      ],
    },
    dibaca: {
      id: 'dibaca',
      judul: 'What Memotic reads',
      isi: 'To be clear from the start, this is what Memotic 0.0.1 reads. All of it is read only and stays on your device.',
      daftar: [
        'Tasks, deadlines, new material and attendance from the courses you watch on SOMAS.',
        'The grades page of each course you watch: only the grade column and the task link, never a lecturer’s comments.',
        'OUK’s academic calendar from the university’s public address, with no data about you.',
        'On iOS 16, the Calendar permission, only when you add a task to the iPhone Calendar. Memotic does not read your calendars.',
      ],
      tautan: 'Read the full privacy policy',
    },
    perbarui: {
      id: 'perbarui',
      judul: 'How to install 0.0.1',
      isi: 'Your data stays on every device.',
      cara: {
        android: 'Memotic tells you when a new version is out. Tap Download, then install the APK over the old one.',
      },
      panduanIphone: 'Open the iPhone guide',
    },
    sebelumnya: {
      id: 'versi-0-0-1',
      judul: 'The first release',
      tanggal: 'From 29 November 2026',
      isi: 'Memotic 0.0.1 is the first release, and there is nothing before it.',
      daftar: [],
    },
    teknis: 'Each version’s technical details on GitHub',
    dataContoh: 'The screens use sample data, nobody’s real data.',
    kalender: { judul: 'New Event', batal: 'Cancel', tambah: 'Add', mulai: 'Starts', selesai: 'Ends', tugas: 'Statistics task (Introduction to Statistics)', waktuMulai: 'Wed, 25 Nov 10:00', waktuSelesai: '10:30', catatan: 'Introduction to Statistics task on SOMAS.' },
  },
};
