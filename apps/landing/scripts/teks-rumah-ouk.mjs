// One-off copy pass for the home page's second half (29 Nov 2026): Memotic is an
// unofficial companion for Open University of Kenya students and reads SOMAS and
// OUK's calendar only. Exact strings; misses are reported.
import { readFileSync, writeFileSync } from 'node:fs';

const id = [
  ["kabar: { judul: 'Tenggat diundur dosen?', isi: 'Kabar terbaru mencatat tugas baru dan tenggat yang berubah.' },", "kabar: { judul: 'Tenggat diundur dosen?', isi: 'Tenggat yang berubah muncul sendiri di daftar tugas, dan di papan Pekan.' },"],
  ["kalender: { judul: 'Kapan ujian mulai?', isi: 'Tanggal UTS, UAS, dan libur, langsung dari kalender resmi Unhas.' },", "kalender: { judul: 'Kapan ujian mulai?', isi: 'Tanggal ujian tengah dan akhir sesi, dan libur nasional Kenya, dari kalender resmi OUK.' },"],
  ["nama: { judul: 'Kenapa namanya Memotic?', isi: 'Memotic berarti obor dalam bahasa Bugis dan Makassar.' },", "nama: { judul: 'Kenapa namanya Memotic?', isi: 'Gabungan mi, milikku, dan OUK, universitasmu.' },"],
  ["          { host: 'ikrar06.github.io', ket: 'Kalender akademik, pengaturan jarak jauh, dan info versi baru. Tanpa data apa pun tentangmu.' },", "          { host: 'ikrar06.github.io', ket: 'Pengaturan jarak jauh dan info versi baru. Tanpa data apa pun tentangmu.' },"],
  ["          { host: 'sipakamase.unhas.ac.id', ket: 'Pilihan, baru aktif kalau kamu nyalakan. Lima halaman MKPK-mu, hanya dibaca.' },\n", ""],
  ["        neosia: 'Memotic tidak pernah mengirim permintaan ke NEOSIA. Kalau kamu menghubungkan NEOSIA, Memotic hanya membaca halaman NEOSIA yang kamu buka sendiri.',\n", ""],
  ["          { nama: 'NEOSIA, pilihan', ket: 'Hanya diminta saat kamu menghubungkan NEOSIA, dicabut saat kamu memutuskannya.' },\n", ""],
  ["          { nama: 'Sipakamase, pilihan', ket: 'Hanya diminta saat kamu menghubungkan Sipakamase, dicabut saat kamu memutuskannya.' },\n", ""],
  ["{ id: 'pembuat', t: 'Siapa yang membuat Memotic?', j: 'Ikrar Gempur Tirani, mahasiswa Teknik Informatika Unhas. Kodenya terbuka di GitHub.' },", "{ id: 'pembuat', t: 'Siapa yang membuat Memotic?', j: 'Dibuat oleh seorang mahasiswa, untuk dipakai sendiri dan teman-teman satu angkatan. Kodenya terbuka di GitHub.' },"],
  ["{ id: 'resmi', t: 'Apakah Memotic aplikasi resmi Unhas?', j: 'Bukan. Memotic dibuat oleh seorang mahasiswa dan tidak berafiliasi dengan Universitas Hasanuddin. Memotic hanya membaca data dari akunmu sendiri.' },", "{ id: 'resmi', t: 'Apakah Memotic aplikasi resmi OUK?', j: 'Bukan. Memotic dibuat oleh seorang mahasiswa dan tidak berafiliasi dengan Open University of Kenya. Memotic hanya membaca data dari akunmu sendiri.' },"],
  ["{ id: 'lapor', t: 'Bagaimana cara melapor masalah?', j: 'Lewat formulir masukan, tanpa perlu akun. Kalau punya akun GitHub, boleh juga lewat halaman Issues. Jangan kirim NIM, kata sandi, atau nilai.' },", "{ id: 'lapor', t: 'Bagaimana cara melapor masalah?', j: 'Lewat halaman Issues di GitHub, tanpa perlu akun khusus. Jangan kirim nomor pendaftaran, kata sandi, atau nilai.' },"],
  ["      formulir: 'Buka formulir masukan',\n      isu: 'Buka GitHub Issues',", "      isu: 'Buka GitHub Issues',"],
  ["tidakResmi: 'Memotic adalah aplikasi tidak resmi dan tidak berafiliasi dengan Universitas Hasanuddin.',", "tidakResmi: 'Memotic adalah aplikasi tidak resmi dan tidak berafiliasi dengan Open University of Kenya.',"],
  ["pembuat: (nama: string) => `${nama}, Teknik Informatika Unhas`,", "pembuat: (nama: string) => nama,"],
];

const en = [
  ["kabar: { judul: 'A deadline moved?', isi: 'Kabar terbaru keeps track of new tasks and changed deadlines.' },", "kabar: { judul: 'A deadline moved?', isi: 'A changed deadline shows up in the task list and on the Week board.' },"],
  ["kalender: { judul: 'When do exams start?', isi: 'Midterms, finals and holidays from the official Unhas calendar.' },", "kalender: { judul: 'When do exams start?', isi: 'Mid-session and end-of-session examination dates, and Kenyan public holidays, from OUK’s official calendar.' },"],
  ["nama: { judul: 'Why the name Memotic?', isi: 'Memotic means torch in Bugis and Makassarese.' },", "nama: { judul: 'Why the name Memotic?', isi: 'It joins mi, mine, and OUK, your university.' },"],
  ["          { host: 'sipakamase.unhas.ac.id', ket: 'Optional, off until you turn it on. Five pages of your MKPK data, read only.' },\n", ""],
  ["        neosia: 'Memotic never sends a request to NEOSIA. If you connect NEOSIA, Memotic only reads the NEOSIA pages you open yourself.',\n", ""],
  ["          { nama: 'NEOSIA, optional', ket: 'Asked for only when you connect NEOSIA, removed when you disconnect it.' },\n", ""],
  ["          { nama: 'Sipakamase, optional', ket: 'Asked for only when you connect Sipakamase, removed when you disconnect it.' },\n", ""],
  ["{ id: 'pembuat', t: 'Who made Memotic?', j: 'Ikrar Gempur Tirani, an Informatics student at Unhas. The code is open on GitHub.' },", "{ id: 'pembuat', t: 'Who made Memotic?', j: 'A student, for their own use and for classmates. The code is open on GitHub.' },"],
  ["{ id: 'resmi', t: 'Is this an official Unhas app?', j: 'No. A student made Memotic, and it is not affiliated with Universitas Hasanuddin. It only reads data from your own account.' },", "{ id: 'resmi', t: 'Is this an official OUK app?', j: 'No. A student made Memotic, and it is not affiliated with the Open University of Kenya. It only reads data from your own account.' },"],
  ["pembuat: (nama: string) => `${nama}, Informatics, Unhas`,", "pembuat: (nama: string) => nama,"],
];

let bad = 0;
for (const [file, pairs] of [
  ['src/teks/rumah-2.ts', [...id, ...en]],
]) {
  let src = readFileSync(file, 'utf8');
  for (const [from, to] of pairs) {
    if (!src.includes(from)) {
      console.log(`MISS ${file}: ${from.slice(0, 80)}`);
      bad++;
      continue;
    }
    src = src.replace(from, to);
  }
  writeFileSync(file, src);
}
console.log(bad === 0 ? 'all replacements applied' : `${bad} missed`);
