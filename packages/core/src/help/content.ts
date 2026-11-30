// Help: how Memotic works and the FAQ, in both languages. Written once as data
// (same pattern as lib/privacy/content.ts) for the dashboard's Help page and,
// later, the landing page. Bundled, so it opens without internet.
// Plain words for students (lib/i18n/glossary.md): no "sync", "request",
// "sesskey" or "server".

export type Lang = 'id' | 'en';
export type Text = Record<Lang, string>;

export interface HelpSection {
  heading: Text;
  paragraphs: Text[];
}

export interface FaqEntry {
  /** Stable anchor: #bantuan/<id>. */
  id: string;
  q: Text;
  a: Text[];
}

export const HOW_IT_WORKS: HelpSection[] = [
  {
    heading: { id: 'Dari mana tugasmu datang', en: 'Where your tasks come from' },
    paragraphs: [
      {
        id: 'Memotic membaca SOMAS dengan sesi SOMAS yang sudah ada di browsermu, persis seperti saat kamu membuka SOMAS sendiri. Memotic tidak pernah meminta atau menyimpan password.',
        en: 'Memotic reads SOMAS with the sign-in already in your browser, just like when you open SOMAS yourself. Memotic never asks for or keeps your password.',
      },
      {
        id: 'Tugas dan tenggat diambil dari kalender SOMAS, untuk mata kuliah yang kamu pantau. Memotic hanya membaca; ia tidak mengumpulkan tugas dan tidak mengubah apa pun di SOMAS.',
        en: 'Tasks and due dates come from the SOMAS calendar, for the courses you follow. Memotic only reads; it never hands in work or changes anything on SOMAS.',
      },
    ],
  },
  {
    heading: { id: 'Kapan Memotic mengecek', en: 'When Memotic checks' },
    paragraphs: [
      {
        id: 'Memotic mengecek kira-kira tiap 3 jam selama browser terbuka dan kamu sedang memakai laptop, sebentar setelah browser dibuka, dan saat kamu mengeklik "Perbarui". Pukul 00.00 sampai 06.00 Memotic tidak mengecek. Membuka popup atau dashboard tidak mengecek tugas baru; halaman Tugas hanya membaca halaman nilai mata kuliah, paling sering sekali tiap 10 menit.',
        en: 'Memotic checks about every 3 hours while the browser is open and you are using your laptop, shortly after the browser starts, and when you click "Update". It doesn’t check from 00:00 to 06:00. Opening the popup or the dashboard never checks for new tasks; the Tasks page only reads the courses’ grades pages, at most once every 10 minutes.',
      },
      {
        id: 'Memotic mengecek dengan hemat supaya tidak membebani SOMAS, jadi kadang data baru muncul beberapa saat kemudian.',
        en: 'Memotic checks sparingly to go easy on SOMAS, so new data sometimes shows up a little later.',
      },
      {
        id: 'Kalau kamu menyalakan "Pantau tugas baru" di Pengaturan, Memotic mengecek tiap 15 menit selama komputermu dipakai dan saat kamu membuka popup (paling sering tiap 2 menit), lalu memberi tahu kalau ada tugas, tenggat, atau kabar baru. Selama itu sesi SOMAS-mu tetap aktif di browser ini. Setelah 7 hari Memotic tidak dibuka, pantauan berhenti sampai kamu membukanya lagi.',
        en: 'If you turn on "Watch for new tasks" in Settings, Memotic checks every 15 minutes while your computer is in use and when you open the popup (at most every 2 minutes), then tells you about new tasks, deadlines or updates. Meanwhile your SOMAS session stays active in this browser. After 7 days without Memotic being opened, watching stops until you open it again.',
      },
    ],
  },
  {
    heading: { id: 'Di mana datamu disimpan', en: 'Where your data is kept' },
    paragraphs: [
      {
        id: 'Semuanya tersimpan di browsermu sendiri. Tidak ada yang dikirim ke pengembang, tidak ada iklan, tidak ada pelacakan. Kalender akademik dan satu berkas pengaturan kecil diambil dari repo data publik Memotic tanpa membawa informasi apa pun tentangmu.',
        en: 'Everything stays in your own browser. Nothing is sent to the developer, no ads, no tracking. The academic calendar and one small settings file come from Memotic’s public data repository, carrying nothing about you.',
      },
    ],
  },
];

export const FAQ: FaqEntry[] = [
  {
    id: 'aman',
    q: { id: 'Apakah Memotic aman?', en: 'Is Memotic safe?' },
    a: [
      {
        id: 'Memotic hanya membaca data akunmu sendiri di SOMAS, tidak meminta password, dan tidak mengirim data ke mana pun. Kodenya tidak memuat apa pun dari luar ekstensi. Izinnya hanya SOMAS, penyimpanan, alarm, notifikasi, dan izin untuk tahu apakah laptopmu sedang dipakai. Izin untuk NEOSIA hanya diminta kalau kamu menyalakan "Hubungkan NEOSIA".',
        en: 'Memotic only reads your own account’s data on SOMAS, never asks for your password and sends your data nowhere. It loads no code from outside the extension. Its permissions are SOMAS, storage, alarms, notifications and whether your laptop is in use. Permission for NEOSIA is asked for only if you turn on "Connect NEOSIA".',
      },
      {
        id: 'Pakai Memotic di laptopmu sendiri, jangan di komputer bersama.',
        en: 'Use Memotic on your own laptop, not on a shared computer.',
      },
    ],
  },
  {
    id: 'password',
    q: { id: 'Apakah Memotic perlu password SOMAS?', en: 'Does Memotic need my SOMAS password?' },
    a: [
      {
        id: 'Tidak. Masuk ke SOMAS seperti biasa di browser yang sama. Memotic memakai sesi itu dan tidak pernah melihat password-mu.',
        en: 'No. Sign in to SOMAS as usual in the same browser. Memotic uses that sign-in and never sees your password.',
      },
    ],
  },
  {
    id: 'tugas-tidak-muncul',
    q: { id: 'Kenapa ada tugas yang tidak muncul?', en: 'Why is a task missing?' },
    a: [
      {
        id: 'Biasanya karena salah satu ini: mata kuliahnya belum dipantau (dashboard, halaman Mata kuliah); tugasnya belum dibuka dosen atau tidak punya tenggat di kalender SOMAS; tenggatnya lebih dari 90 hari lagi; atau kamu sudah menandainya selesai. Tugas yang sudah dikumpulkan bisa hilang dari kalender SOMAS, dan Memotic menyebutnya "mungkin sudah dikumpulkan".',
        en: 'Usually one of these: the course isn’t followed (the dashboard’s Courses page); the lecturer hasn’t opened the task yet or it has no due date in the SOMAS calendar; it is due more than 90 days away; or you marked it as done. Handed-in tasks can drop out of the SOMAS calendar, and Memotic calls them "probably handed in".',
      },
    ],
  },
  {
    id: 'nilai-tugas',
    q: { id: 'Dari mana nilai tugas di halaman Tugas?', en: 'Where do the task grades on the Tasks page come from?' },
    a: [
      {
        id: 'Dari halaman nilai tiap mata kuliah yang dipantau di SOMAS. Memotic membacanya saat kamu membuka halaman Tugas (paling sering sekali tiap 10 menit) dan saat memperbarui. Yang dibaca hanya nilai, tidak pernah komentar dosen.',
        en: 'From the grades page of each course you follow on SOMAS. Memotic reads it when you open the Tasks page (at most once every 10 minutes) and when it updates. It reads the grade only, never the lecturer’s comments.',
      },
      {
        id: 'Tugas yang sudah dinilai otomatis ditandai selesai, termasuk tugas lama yang tidak ada di kalender SOMAS; semuanya ada di saringan Semua. Angkanya tersembunyi sampai kamu memilih Tampilkan nilai, dan tidak pernah masuk notifikasi.',
        en: 'A graded task is marked as done on its own, old ones missing from the SOMAS calendar included; they are all under the All filter. The numbers stay hidden until you choose Show grades, and never appear in notifications.',
      },
    ],
  },
  {
    id: 'tidak-diperbarui',
    q: { id: 'Kenapa daftarku tidak berubah?', en: 'Why isn’t my list changing?' },
    a: [
      {
        id: 'Pertama, pastikan kamu masih masuk di SOMAS: buka SOMAS, dan kalau diminta, masuk lagi. Setelah itu klik Perbarui di popup atau dashboard, lalu tunggu sebentar. Kalau kamu offline, daftar terakhir tetap tampil. Memotic juga tidak mengecek saat laptop tidak dipakai atau pada pukul 00.00 sampai 06.00.',
        en: 'First, make sure you are still signed in to SOMAS: open SOMAS and sign in again if it asks. Then click Update in the popup or the dashboard and wait a moment. When you are offline, the last list stays. Memotic also doesn’t check while the laptop isn’t in use or from 00:00 to 06:00.',
      },
    ],
  },
  {
    id: 'masuk-lagi',
    q: { id: 'Kenapa Memotic minta aku masuk lagi ke SOMAS?', en: 'Why does Memotic ask me to sign in to SOMAS again?' },
    a: [
      {
        id: 'Sesi SOMAS punya batas waktu. Memotic tidak memperpanjangnya. Begitu kamu masuk lagi di SOMAS, Memotic langsung memperbarui datanya sendiri. Pengingat tetap jalan walaupun belum masuk lagi.',
        en: 'A SOMAS sign-in lasts only so long, and Memotic doesn’t extend it. As soon as you sign in to SOMAS again, Memotic updates its data by itself. Reminders keep coming even before you sign in again.',
      },
    ],
  },
  {
    id: 'pengingat',
    q: { id: 'Kenapa pengingat tidak muncul?', en: 'Why don’t reminders show up?' },
    a: [
      {
        id: 'Coba "Kirim notifikasi uji" di Pengaturan. Kalau tidak muncul, nyalakan notifikasi untuk Chrome di komputermu: di macOS lewat Pengaturan Sistem, Notifikasi, Google Chrome; di Windows lewat Pengaturan, Sistem, Notifikasi, lalu matikan "Fokus" atau "Jangan ganggu".',
        en: 'Try "Send a test notification" in Settings. If nothing shows, turn on notifications for Chrome on your computer: on macOS in System Settings, Notifications, Google Chrome; on Windows in Settings, System, Notifications, and turn off Focus or Don’t disturb.',
      },
      {
        id: 'Pengingat juga diam selama jam tenang (bawaan 22.00 sampai 06.00, kecuali pengingat terakhir), untuk mata kuliah yang tidak dipantau, dan untuk tugas yang sudah kamu tandai selesai.',
        en: 'Reminders also stay quiet during quiet hours (22:00 to 06:00 by default, except the last reminder), for courses you don’t follow, and for tasks you marked as done.',
      },
    ],
  },
  {
    id: 'macos',
    q: { id: 'Di macOS, di mana tombol "Tunda" dan "Tandai selesai" pada notifikasi?', en: 'On macOS, where are "Snooze" and "Mark as done" on a notification?' },
    a: [
      {
        id: 'macOS menyembunyikannya di balik tombol "Opsi" pada notifikasi. Pilih gaya "Peringatan" untuk Chrome kalau ingin notifikasi tetap tampil sampai ditutup. Aksi yang sama juga ada di menu "⋯" pada tugas di popup.',
        en: 'macOS hides them behind the "Options" button on the notification. Choose the "Alerts" style for Chrome to keep notifications until you close them. The same actions are in the "⋯" menu of a task in the popup.',
      },
    ],
  },
  {
    id: 'kabar-lama',
    q: { id: 'Kenapa ada kabar materi baru padahal materinya sudah lama ada?', en: 'Why is a material "new" when it has been there a while?' },
    a: [
      {
        id: 'Pengecekan pertama tiap mata kuliah hanya mencatat keadaan awal, tanpa kabar. Setelah itu Memotic mengecek isi mata kuliah paling sering 6 jam sekali, dan paling banyak lima mata kuliah sekaligus. Jadi materi yang baru ditampilkan dosen, atau tugas yang tenggatnya baru masuk 90 hari ke depan, muncul sebagai kabar baru walau sudah lama ada.',
        en: 'The first check of each course only notes what’s there, with no updates. After that Memotic looks inside a course at most every 6 hours, up to five at a time. So a material the lecturer just unhid, or a task whose due date just came within 90 days, shows up as new even if it’s old.',
      },
    ],
  },
  {
    id: 'mata-kuliah-aktif',
    q: { id: 'Bagaimana cara memilih mata kuliah yang dipantau?', en: 'How do I choose the courses Memotic follows?' },
    a: [
      {
        id: 'Buka dashboard, halaman Mata kuliah, lalu klik tombol di kanan mata kuliah untuk memantau atau berhenti memantaunya. Kalau mata kuliah baru belum ada di daftar, klik "Muat ulang daftar".',
        en: 'Open the dashboard’s Courses page and use the switch on the right of a course to follow it or stop. If a new course isn’t listed yet, click "Reload list".',
      },
    ],
  },
  {
    id: 'presensi-diperbarui',
    q: { id: 'Seberapa sering presensi diperbarui?', en: 'How often is attendance updated?' },
    a: [
      {
        id: 'Rekap presensi diperbarui otomatis paling sering sekali sehari. Rincian per pertemuan diambil saat kamu membukanya.',
        en: 'The attendance recap updates automatically at most once a day. Per-session details load when you open them.',
      },
    ],
  },
  {
    id: 'akun-lain',
    q: { id: 'Apa yang terjadi kalau aku masuk SOMAS dengan akun lain?', en: 'What happens if I sign in to SOMAS with another account?' },
    a: [
      {
        id: 'Memotic langsung menyembunyikan tugas akun sebelumnya dan berhenti mengecek serta mengingatkan. Popup bertanya: "Pakai akun ini" menghapus data akun sebelumnya di Memotic dan memulai pengaturan untuk akun baru; "Nanti" membiarkan semuanya tersembunyi sampai kamu masuk lagi dengan akun sebelumnya. Data di SOMAS tidak tersentuh.',
        en: 'Memotic hides the previous account’s tasks at once and stops checking and reminding. The popup asks: "Use this account" deletes the previous account’s data in Memotic and starts setup for the new one; "Later" keeps everything hidden until you sign in with the previous account again. Nothing on SOMAS is touched.',
      },
    ],
  },
  {
    id: 'hapus-data',
    q: { id: 'Bagaimana cara menghapus semua data Memotic?', en: 'How do I delete all of Memotic’s data?' },
    a: [
      {
        id: 'Di Pengaturan, bagian "Hapus data", pilih "Hapus semua data". Ini menghapus tugas, mata kuliah, pengingat, kabar terbaru, dan pengaturan di browser ini. Data di SOMAS tidak tersentuh. Mencopot ekstensi juga menghapus semuanya.',
        en: 'In Settings, under "Delete data", choose "Delete all data". It deletes tasks, courses, reminders, latest updates and settings in this browser. Nothing on SOMAS is touched. Removing the extension deletes everything too.',
      },
    ],
  },
  {
    id: 'resmi',
    q: { id: 'Apakah Memotic resmi dari Unhas?', en: 'Is Memotic official?' },
    a: [
      {
        id: 'Tidak. Memotic adalah aplikasi tidak resmi dan tidak berafiliasi dengan Universitas Hasanuddin. Untuk hal penting, selalu cek SOMAS dan dokumen resmi kampus.',
        en: 'No. Memotic isn’t an official app and isn’t affiliated with Universitas Hasanuddin. For anything important, always check SOMAS and the university’s official documents.',
      },
    ],
  },
  {
    id: 'sikola-berubah',
    q: { id: 'Bagaimana kalau SOMAS berubah?', en: 'What if SOMAS changes?' },
    a: [
      {
        id: 'Kalau Memotic tidak lagi bisa membaca SOMAS dengan benar, popup menulis "Memotic belum bisa membaca SOMAS dengan benar" dan Memotic tidak menebak isinya. Daftar terakhir tetap tampil. Klik "Salin info" dan kirim teksnya ke pengelola; teks itu tidak memuat data pribadi.',
        en: 'If Memotic can no longer read SOMAS properly, the popup says "Memotic can’t read SOMAS properly yet" and Memotic doesn’t guess. Your last list stays. Click "Copy info" and send the text to the developer; it holds no personal data.',
      },
    ],
  },
  {
    id: 'langganan-kalender',
    q: { id: 'Bagaimana cara berlangganan kalender akademik?', en: 'How do I subscribe to the academic calendar?' },
    a: [
      {
        id: 'Di halaman Kalender, bagian "Tambahkan ke kalendermu", klik "Google Kalender" pada kalender yang kamu mau (Inti S1, Wisuda, atau Libur nasional). Google Kalender versi web terbuka dan meminta konfirmasi; setelah itu kalendernya muncul juga di HP. Outlook, Apple, dan "Salin alamat" untuk aplikasi lain ada di menu di sebelahnya. Kalender-kalender ini hanya berisi tanggal akademik umum, tanpa data pribadi.',
        en: 'On the Calendar page, under "Add to your calendar", click "Google Calendar" on the calendar you want (S1 core, Graduation or National holidays). Google Calendar on the web opens and asks you to confirm; after that the calendar also shows on your phone. Outlook, Apple and "Copy address" for other apps are in the menu next to it. These calendars hold public academic dates only, nothing personal.',
      },
    ],
  },
  {
    id: 'langganan-terlambat',
    q: { id: 'Kenapa langganan di Google Kalender terlambat diperbarui?', en: 'Why is my Google Calendar subscription late?' },
    a: [
      {
        id: 'Google Kalender memperbarui kalender langganan dengan jadwalnya sendiri, bisa berjam-jam sampai sehari. Memotic tidak bisa mempercepatnya. Untuk tanggal terbaru, lihat halaman Kalender di dashboard.',
        en: 'Google Calendar refreshes subscribed calendars on its own schedule, from hours up to a day. Memotic can’t speed that up. For the latest dates, look at the Calendar page in the dashboard.',
      },
    ],
  },
  {
    id: 'neosia',
    q: { id: 'Bagaimana Memotic membaca NEOSIA?', en: 'How does Memotic read NEOSIA?' },
    a: [
      {
        id: 'Hanya kalau kamu menyalakan "Hubungkan NEOSIA" di Pengaturan. Setelah itu, saat kamu membuka NEOSIA sendiri, Memotic membaca data yang sudah dimuat halaman itu: jadwal, KRS, status bayar, survei, dan nilai. Memotic tidak pernah menghubungi NEOSIA, jadi datanya baru diperbarui saat kamu membuka NEOSIA lagi.',
        en: 'Only if you turn on "Connect NEOSIA" in Settings. After that, when you open NEOSIA yourself, Memotic reads what that page already loaded: schedule, KRS, payment status, survey and grades. Memotic never contacts NEOSIA, so the data is updated only when you open NEOSIA again.',
      },
      {
        id: 'Data yang tidak boleh disimpan dibuang di halaman NEOSIA itu juga, sebelum sampai ke Memotic. "Putuskan dan hapus data" menghapus semuanya dan mencabut izinnya.',
        en: 'What may not be kept is dropped right there on the NEOSIA page, before it reaches Memotic. "Disconnect and delete data" deletes everything and removes the permission.',
      },
    ],
  },
  {
    id: 'tidak-disimpan',
    q: { id: 'Data apa yang tidak pernah disimpan?', en: 'What is never kept?' },
    a: [
      {
        id: 'Password SOMAS dan NEOSIA, token login NEOSIA, NIM, NIK, NISN, kontak (email dan nomor HP), alamat, tanggal lahir, nominal dan bank pembayaran, nilai angka, nomor induk dosen, dan tautan survei. Untuk dosen, yang disimpan hanya namanya. Memotic juga tidak membaca data mahasiswa lain.',
        en: 'SOMAS and NEOSIA passwords, the NEOSIA sign-in token, student number, national ID, school ID, contact details (email and phone), address, date of birth, payment amounts and bank, numeric grades, lecturers’ ID numbers and the survey link. For lecturers, only the name is kept. Memotic never reads other students’ data either.',
      },
      {
        id: 'Nilai huruf, IPS, dan IPK memang disimpan di browsermu, tetapi tersembunyi sampai kamu memilih Tampilkan, dan tidak pernah masuk notifikasi, ekspor, daftar yang disalin, berkas kalender, atau info laporan bug.',
        en: 'Letter grades, semester GPA and GPA are kept in your browser, but hidden until you choose Show, and never appear in notifications, exports, copied lists, calendar files or bug report info.',
      },
    ],
  },
  {
    id: 'ipk-nilai',
    q: { id: 'Bagaimana Memotic menghitung IPK di halaman Nilai?', en: 'How does Memotic work out the GPA on the Grades page?' },
    a: [
      {
        id: 'IPK yang tampil di atas halaman Nilai adalah angka resmi dari NEOSIA. Memotic juga menghitung sendiri dari transkripmu (mata kuliah yang dihitung NEOSIA, dikali SKS) untuk grafik IPS dan simulasi. Kalau hitungan Memotic berbeda dari NEOSIA, Memotic memberi tahu, dan angka resmi tetap dari NEOSIA.',
        en: "The GPA at the top of the Grades page is NEOSIA's official figure. Memotic also works it out from your transcript (the courses NEOSIA counts, weighted by credits) for the semester chart and the simulation. If Memotic's figure differs from NEOSIA's, Memotic says so, and NEOSIA's stays the official one.",
      },
      {
        id: 'Simulasi hanya perkiraan. Bobot nilai huruf yang dipakai (A = 4 sampai E = 0) belum diverifikasi dari aturan resmi, dan simulasi tidak disimpan.',
        en: 'The simulation is only an estimate. The letter weights it uses (A = 4 down to E = 0) aren’t yet verified against the official rules, and the simulation isn’t saved.',
      },
    ],
  },
  {
    id: 'buka-neosia',
    q: { id: 'Kenapa harus membuka NEOSIA dulu?', en: 'Why do I have to open NEOSIA first?' },
    a: [
      {
        id: 'Memotic tidak pernah menghubungi NEOSIA sendiri. Buka Beranda dan Kartu Hasil Studi sekali. Setelah itu cukup buka Kartu Hasil Studi setiap ada nilai baru, dan Beranda atau KRS di awal semester.',
        en: 'Memotic never contacts NEOSIA. Open the Home page and the study results card (KHS) once. After that, open the KHS whenever new grades are out, and Home or KRS at the start of each semester.',
      },
    ],
  },
  {
    id: 'mkpk-belum-lulus',
    q: { id: 'Apa artinya "belum lulus di Sipakamase"?', en: 'What does "not passed in Sipakamase yet" mean?' },
    a: [
      {
        id: 'Mata kuliah MKPK itu ada di KRS-mu semester ini, tetapi Sipakamase belum mencatatnya lulus. Nilai MKPK berasal dari kegiatan yang dikonversi di Sipakamase lalu diklaim ke NEOSIA.',
        en: 'That MKPK course is in your KRS this semester, but Sipakamase has not recorded it as passed. MKPK grades come from activities converted in Sipakamase and then claimed into NEOSIA.',
      },
      {
        id: 'Menurut Peraturan Rektor Unhas Nomor 29/UN4.1/2023 Pasal 41, mata kuliah yang nilainya belum masuk sampai batas penginputan nilai bisa tercatat T (tunda). Aturan dan batasnya bisa berbeda tiap prodi: konfirmasi ke PA atau KPS.',
        en: 'Under Unhas Rector Regulation No. 29/UN4.1/2023, Article 41, a course whose grade is not in by the grade-entry deadline can be recorded as T (deferred). Rules and dates can differ by program: confirm with your advisor or KPS.',
      },
    ],
  },
  {
    id: 'sipakamase-aman',
    q: { id: 'Apa yang dilakukan Memotic di Sipakamase?', en: 'What does Memotic do in Sipakamase?' },
    a: [
      {
        id: 'Hanya membaca lima halaman MKPK-mu: kegiatan berjalan, riwayat, alokasi SKS, mata kuliah yang lulus, dan klaim. Memotic tidak mengisi, menghapus, mengonversi, atau mengklaim apa pun, dan tidak membaca NIM, kontak, nama dosen, obrolan, atau angka nilai.',
        en: 'It only reads five pages of your MKPK data: activities in progress, history, credit allocation, passed courses and claims. Memotic never fills in, deletes, converts or claims anything, and never reads your student number, contacts, lecturer names, chats or numeric grades.',
      },
      {
        id: 'Selama ada yang kamu tunggu, Memotic mengambil satu halaman tiap 3 jam supaya datamu terbaru dan kamu tidak diminta masuk terus. Kalau tidak ada yang ditunggu, Memotic berhenti sampai kamu membuka Sipakamase atau menekan Perbarui sekarang. Putuskan di Pengaturan menghapus semuanya.',
        en: 'While you are waiting for something, Memotic reads one page every 3 hours so your data stays current and you are not asked to sign in again and again. When nothing is pending, it stops until you open Sipakamase or press Update now. Disconnect in Settings deletes everything.',
      },
    ],
  },
];
