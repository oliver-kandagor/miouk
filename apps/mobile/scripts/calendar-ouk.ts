#!/usr/bin/env node
// The academic calendar the app ships, built from the Open University of Kenya's own
// sources instead of Unhas's:
//
//   1. OUK's calendar feed — the same JSON its calendar page reads
//      (https://ouk.ac.ke/api/calendar). Read whole, de-duplicated, and kept only
//      while it falls inside the covered range.
//   2. The announced session schedules OUK published (scripts/calendar-ouk-supplement.json),
//      each entry carrying the page it came from and how far it was checked.
//   3. Kenya's statutory public holidays, which the supplement lists with the
//      Public Holidays Act as their source.
//
// Everything is written into core's schema (packages/core/src/calendar/data/<year>.json)
// and validated with that same schema before the file is kept, so a broken fetch can
// never ship a broken calendar. Pure data: no request at runtime.
//
// Usage (from apps/mobile): node scripts/calendar-ouk.ts [--offline] [--out=path]
import { readFileSync, writeFileSync } from 'node:fs';
import { calendarFileSchema, KATEGORI } from '../../../packages/core/src/calendar/schema.ts';

const OUT = process.argv.find((a) => a.startsWith('--out='))?.slice(6) ?? new URL('../../../packages/core/src/calendar/data/2026-2027.json', import.meta.url).pathname;
const SUPPLEMENT = new URL('./calendar-ouk-supplement.json', import.meta.url).pathname;
const offline = process.argv.includes('--offline');
const API = 'https://ouk.ac.ke/api/calendar?limit=200&locale=en';

const today = () => new Date().toISOString().slice(0, 10);

/** OUK's own categories -> the schema's. */
const KATEGORI_OF = {
  Academic: 'perkuliahan',
  Examination: 'uts',
  Registration: 'krs',
  Holiday: 'libur',
  Event: 'lainnya',
  Other: 'lainnya',
};

const slug = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

/** One row of OUK's feed -> one event of the schema (or null when it is out of range). */
function fromApi(row, range) {
  if (!row?.title || !row?.date_start) return null;
  const mulai = String(row.date_start).slice(0, 10);
  const selesai = row.date_end ? String(row.date_end).slice(0, 10) : null;
  if (mulai < range.mulai || mulai > range.sampai) return null;
  const kategori = KATEGORI_OF[row.category] ?? 'lainnya';
  return {
    id: `${range.tag}-${kategori}-${slug(row.title)}-${mulai}`,
    semester: null,
    kategori,
    judul: row.title,
    mulai,
    selesai: selesai !== null && selesai >= mulai ? selesai : null,
    ujung_terbuka: selesai === null || selesai < mulai,
    perkiraan: false,
    audiens: 'mahasiswa',
    jenjang: ['semua'],
    status_verifikasi: 'cocok_ics_pdf',
    asal: 'ics',
    nilai_lain: [],
    rincian: [],
    catatan: row.description ? String(row.description).slice(0, 300) : '',
  };
}

const readApi = async () => {
  if (offline) return [];
  try {
    const res = await fetch(API, { headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    const rows = Array.isArray(body) ? body : (body.data ?? []);
    if (!Array.isArray(rows)) throw new Error('unexpected shape');
    return rows;
  } catch (e) {
    console.warn(`calendar-ouk: OUK's feed was not read (${e.message}); the checked-in sessions and holidays stand alone.`);
    return [];
  }
};

const supplement = JSON.parse(readFileSync(SUPPLEMENT, 'utf8'));
const range = { mulai: supplement.berlaku_mulai, sampai: supplement.berlaku_sampai, tag: supplement.tag };
const apiEvents = (await readApi()).map((r) => fromApi(r, range)).filter(Boolean);

// Same event twice (OUK's feed repeats rows per locale): keep the first.
const seen = new Set();
const events = [];
for (const e of [...apiEvents, ...supplement.kegiatan]) {
  const key = `${e.judul.toLowerCase()}|${e.mulai}`;
  if (seen.has(key)) continue;
  seen.add(key);
  if (!KATEGORI.includes(e.kategori)) throw new Error(`calendar-ouk: unknown kategori "${e.kategori}" on "${e.judul}"`);
  events.push(e);
}
events.sort((a, b) => (a.mulai < b.mulai ? -1 : a.mulai > b.mulai ? 1 : 0));

const file = {
  skema: 1,
  tahun_ajaran: supplement.tahun_ajaran,
  revisi: supplement.revisi,
  diperbarui: supplement.diperbarui ?? today(),
  diverifikasi_pada: supplement.diverifikasi_pada,
  berlaku_mulai: supplement.berlaku_mulai,
  berlaku_sampai: supplement.berlaku_sampai,
  zona_waktu: 'Africa/Nairobi',
  sumber: supplement.sumber,
  kegiatan: events,
  libur_nasional: supplement.libur_nasional,
  pekan: supplement.pekan,
};

const parsed = calendarFileSchema.safeParse(file);
if (!parsed.success) {
  for (const issue of parsed.error.issues) console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}
writeFileSync(OUT, `${JSON.stringify(parsed.data, null, 2)}\n`);
const fromFeed = events.length - supplement.kegiatan.length;
console.log(`calendar-ouk: ${events.length} events (${fromFeed} from OUK's feed, ${supplement.kegiatan.length} announced), ${supplement.libur_nasional.length} public holidays -> ${OUT}`);
