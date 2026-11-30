// One-off copy pass for the landing's guide texts (29 Nov 2026): Memotic reads
// SOMAS and OUK's academic calendar, so every NEOSIA, Sipakamase, KRS, UKT and
// Unhas mention goes. Exact strings only: anything that does not match is
// reported so nothing is silently left behind.
import { readFileSync, writeFileSync } from 'node:fs';

const id = [
  ['// SOMAS and NEOSIA, and every feature of the extension and of the Android', '// SOMAS, and every feature of the extension and of the Android'],
  ["tugas, presensi, kalender, sampai cara menghubungkan SOMAS dan NEOSIA.", "tugas, presensi, kalender, sampai cara menghubungkan SOMAS."],
  ["Fungsinya, dari mana datanya, dan cara menghubungkan SOMAS dan NEOSIA.", "Fungsinya, dari mana datanya, dan cara menghubungkan SOMAS."],
  ["kenapa: 'Memotic itu untuk apa, bagaimana ia terhubung ke SOMAS dan NEOSIA, dan apa saja yang bisa kamu lakukan di tiap halamannya.'", "kenapa: 'Memotic itu untuk apa, bagaimana ia terhubung ke SOMAS, dan apa saja yang bisa kamu lakukan di tiap halamannya.'"],
  ["deskripsi: 'Panduan lengkap Memotic: fungsinya, cara menghubungkan SOMAS dan NEOSIA, dan tiap fitur di ekstensi browser dan aplikasi Android.'", "deskripsi: 'Panduan lengkap Memotic: fungsinya, cara menghubungkan SOMAS, dan tiap fitur di ekstensi browser dan aplikasi Android.'"],
  ["'Urusan kuliah di Unhas tersebar: tugas dan presensi di SOMAS, jadwal, KRS, dan nilai di NEOSIA, tanggal ujian di PDF kalender akademik.',", "'Urusan kuliah di OUK tersebar: tugas dan presensi di SOMAS, tanggal sesi dan ujian di kalender akademik, jadwal kuliah mingguan di catatanmu sendiri.',"],
  ["'Memotic hanya menampilkan dan mengingatkan. Tugas tetap dikumpulkan di SOMAS, KRS tetap diisi di NEOSIA.',", "'Memotic hanya menampilkan dan mengingatkan. Tugas tetap dikumpulkan di SOMAS.',"],
  ["{ nama: 'Kalender akademik Unhas', label: 'Otomatis', isi: 'Dari kalender resmi (SK Rektor). Tidak perlu masuk ke mana pun.', dapat: ['Jadwal KRS dan pembayaran UKT', 'Masa kuliah, UTS, dan UAS', 'Libur nasional dan libur semester', 'Wisuda dan KKN'] },", "{ nama: 'Kalender akademik OUK', label: 'Otomatis', isi: 'Dari kalender resmi Open University of Kenya. Tidak perlu masuk ke mana pun.', dapat: ['Sesi kuliah dan pendaftaran unit', 'Ujian tengah sesi dan ujian akhir sesi', 'Libur nasional Kenya', 'Wisuda'] },"],
  ["'Tidak meminta, membaca, atau menyimpan password SOMAS, NEOSIA, maupun Sipakamase.',", "'Tidak meminta, membaca, atau menyimpan password SOMAS.',"],
  ["'Tidak mengubah apa pun di SOMAS, NEOSIA, atau Sipakamase. Memotic hanya membaca.',", "'Tidak mengubah apa pun di SOMAS. Memotic hanya membaca.',"],
  ["'Tidak mengumpulkan tugas, tidak mengisi KRS, survei, atau presensi.',", "'Tidak mengumpulkan tugas, tidak mengisi survei, tidak mengisi presensi.',"],
  ["'Bukan aplikasi resmi Unhas. Untuk hal penting, tetap cek SOMAS, NEOSIA, dan dokumen resmi kampus.',", "'Bukan aplikasi resmi Open University of Kenya. Untuk hal penting, tetap cek SOMAS dan dokumen resmi universitas.',"],
  ["kenapa: 'Semua yang bisa kamu lakukan di ekstensi Chrome dan Edge, dari popup sampai NEOSIA.'", "kenapa: 'Semua yang bisa kamu lakukan di ekstensi Chrome dan Edge, dari popup sampai kalender.'"],
  ["deskripsi: 'Panduan lengkap ekstensi Memotic untuk Chrome dan Edge: popup, dashboard, tugas, presensi, kabar terbaru, kalender akademik, pengingat, dan NEOSIA.'", "deskripsi: 'Panduan lengkap ekstensi Memotic untuk Chrome dan Edge: popup, dashboard, tugas, presensi, kalender akademik, dan pengingat.'"],
  ["'Kalender akademik Unhas dan tenggat tugasmu di satu kalender. Tiap kegiatan menyebut sumbernya dan menautkan PDF resminya.',", "'Kalender akademik OUK dan tenggat tugasmu di satu kalender. Tiap kegiatan menyebut sumbernya, dan tanggal perkiraan ditandai sebagai perkiraan.',"],
  ["'Klik ikon lonceng untuk mengatur notifikasi KRS, UKT, UTS, UAS, dan batas lainnya.',", "'Klik ikon lonceng untuk mengatur notifikasi pendaftaran unit, ujian tengah sesi, ujian akhir sesi, dan tanggal penting lainnya.',"],
  ["'Memilih tanggal kalender akademik yang diingatkan: KRS, UKT, UTS, UAS, dan batas lainnya.',", "'Memilih tanggal kalender akademik yang diingatkan: pendaftaran unit, ujian, dan tanggal penting lainnya.',"],
  ["kenapa: 'Semua yang bisa kamu lakukan di aplikasi Memotic untuk Android dan iPhone, dari Ringkasan sampai NEOSIA. Yang berbeda di iPhone ditandai di bagiannya.'", "kenapa: 'Semua yang bisa kamu lakukan di aplikasi Memotic untuk Android dan iPhone, dari Ringkasan sampai papan Pekan. Yang berbeda di iPhone ditandai di bagiannya.'"],
  ["deskripsi: 'Panduan lengkap aplikasi Memotic untuk Android dan iPhone: ringkasan, tugas, kalender akademik, presensi, kabar terbaru, pantau tugas baru, pengingat, dan NEOSIA.'", "deskripsi: 'Panduan lengkap aplikasi Memotic untuk Android dan iPhone: ringkasan, tugas, kalender akademik, presensi, papan Pekan, pantau tugas baru, dan pengingat.'"],
  ["'Kalender akademik Unhas dan tenggat tugasmu. Tanggalnya dari kalender resmi, dan tiap kegiatan menyebut sumbernya.'", "'Kalender akademik OUK dan tenggat tugasmu. Tanggalnya dari kalender resmi, dan tiap kegiatan menyebut sumbernya.'"],
  ["'Mengetuk ikon lonceng untuk memilih tanggal yang diingatkan: KRS, UKT, UTS, UAS, dan batas lainnya.',", "'Mengetuk ikon lonceng untuk memilih tanggal yang diingatkan: pendaftaran unit, ujian, dan tanggal penting lainnya.',"],
  ["'Pengaturan: pengingat, pemantauan, tampilan, NEOSIA, dan data.',", "'Pengaturan: pengingat, pemantauan, tampilan, dan data.',"],
  ["'Jadwal dan Nilai muncul di sini setelah NEOSIA terhubung.',", "'Papan Pekan ada di tab Kalender, berisi unit yang kamu tambahkan sendiri.',"],
];

const en = [
  ["todos, attendance, the calendar, and how to connect SOMAS and NEOSIA.", 'todos, attendance, the calendar, and how to connect SOMAS.'],
  ["What it does, where the data comes from, and how to connect SOMAS and NEOSIA.", 'What it does, where the data comes from, and how to connect SOMAS.'],
  ["kenapa: 'What Memotic is for, how it connects to SOMAS and NEOSIA, and what you can do on each of its pages.'", "kenapa: 'What Memotic is for, how it connects to SOMAS, and what you can do on each of its pages.'"],
  ["deskripsi: 'The full guide to Memotic: what it is for, how to connect SOMAS and NEOSIA, and every feature of the browser extension and the Android app.'", "deskripsi: 'The full guide to Memotic: what it is for, how to connect SOMAS, and every feature of the browser extension and the Android app.'"],
  ["'At Unhas, coursework lives in several places: tasks and attendance in SOMAS, your schedule, KRS and grades in NEOSIA, exam dates in a PDF of the academic calendar.',", "'At OUK, coursework lives in several places: tasks and attendance in SOMAS, session and exam dates in the academic calendar, and your weekly class times in your own notes.',"],
  ["'Memotic only shows and reminds. Tasks are still handed in on SOMAS, and KRS is still filled in on NEOSIA.',", "'Memotic only shows and reminds. Tasks are still handed in on SOMAS.',"],
  ["{ nama: 'Kalender akademik Unhas', label: 'Otomatis', isi: 'Dari kalender resmi (SK Rektor). Tidak perlu masuk ke mana pun.', dapat: ['Jadwal KRS dan pembayaran UKT', 'Masa kuliah, UTS, dan UAS', 'Libur nasional dan libur semester', 'Wisuda dan KKN'] },", "{ nama: 'OUK academic calendar', label: 'Automatic', isi: 'From the Open University of Kenya’s own calendar. Nowhere to sign in.', dapat: ['Teaching sessions and unit registration', 'Mid-session and end-of-session examinations', 'Kenyan public holidays', 'Graduation'] },"],
  ["'It never asks for, reads or keeps your SOMAS, NEOSIA or Sipakamase password.',", "'It never asks for, reads or keeps your SOMAS password.',"],
  ["'It changes nothing on SOMAS, NEOSIA or Sipakamase. Memotic only reads.',", "'It changes nothing on SOMAS. Memotic only reads.',"],
  ["'It is not an official Unhas app. For anything that matters, check SOMAS, NEOSIA and the official campus documents.',", "'It is not an official Open University of Kenya app. For anything that matters, check SOMAS and the university’s own documents.',"],
  ["kenapa: 'Everything you can do in the Chrome and Edge extension, from the popup to NEOSIA.'", "kenapa: 'Everything you can do in the Chrome and Edge extension, from the popup to the calendar.'"],
  ["deskripsi: \"The full guide to Memotic's extension for Chrome and Edge: popup, dashboard, tasks, attendance, latest updates, academic calendar, reminders and NEOSIA.\"", "deskripsi: \"The full guide to Memotic's extension for Chrome and Edge: popup, dashboard, tasks, attendance, academic calendar and reminders.\""],
  ["kenapa: \"Everything you can do in Memotic's app for Android and iPhone, from Overview to NEOSIA. What differs on iPhone is marked in its section.\"", "kenapa: \"Everything you can do in Memotic's app for Android and iPhone, from Overview to the Week board. What differs on iPhone is marked in its section.\""],
  ["deskripsi: \"The full guide to Memotic's app for Android and iPhone: overview, tasks, academic calendar, attendance, latest updates, watching for new tasks, reminders and NEOSIA.\"", "deskripsi: \"The full guide to Memotic's app for Android and iPhone: overview, tasks, academic calendar, attendance, the Week board, watching for new tasks and reminders.\""],
  ["'Settings: reminders, watching, appearance, NEOSIA and your data.',", "'Settings: reminders, watching, appearance and your data.',"],
  ["'Schedule and Grades appear here once NEOSIA is connected.',", "'The Week board lives in the Calendar tab, with the units you add yourself.',"],
];

let bad = 0;
for (const [file, pairs] of [
  ['src/teks/pakai.ts', id],
  ['src/teks/pakai-en.ts', en],
]) {
  let src = readFileSync(file, 'utf8');
  for (const [from, to] of pairs) {
    if (!src.includes(from)) {
      console.log(`MISS ${file}: ${from.slice(0, 70)}`);
      bad++;
      continue;
    }
    src = src.replace(from, to);
  }
  writeFileSync(file, src);
}
console.log(bad === 0 ? 'all replacements applied' : `${bad} missed`);
