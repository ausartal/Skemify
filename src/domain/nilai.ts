/**
 * Tabel nilai kredit Komponen 3, disalin dari Lampiran 2 "Daftar Kegiatan SKEM PENS",
 * Pedoman Pelaksanaan SKEM PENS (Keputusan Direktur No. 109/DST/PL14/KM.04/VI/2026, 2 Juni 2026).
 * Nilai kredit ditentukan oleh jenis kegiatan, tingkat, dan peran atau prestasi.
 */

export type Bidang = 'organisasi' | 'penalaran' | 'minat-bakat' | 'lainnya';

export const BIDANG_LABEL: Record<Bidang, string> = {
  organisasi: 'Organisasi dan Kepemimpinan',
  penalaran: 'Penalaran, Kreativitas dan Kewirausahaan',
  'minat-bakat': 'Minat dan Bakat',
  lainnya: 'Kegiatan Lainnya',
};

export interface Opsi {
  tingkat: string;
  peran: string;
  nilai: number;
}

export interface Aktivitas {
  id: string;
  bidang: Bidang;
  judul: string;
  durasi?: string;
  /** nama kolom tingkat di pedoman, mis. Tingkat, Jenjang, Bentuk usaha */
  tingkatLabel: string;
  /** nama kolom peran di pedoman, mis. Jabatan, Prestasi / Partisipasi */
  peranLabel: string;
  /** dasar penilaian: bukti yang diterima untuk kegiatan ini */
  lampiran: string[];
  /** kata kunci untuk menebak kegiatan dari nama berkas dan judul sertifikat */
  kata?: RegExp;
  opsi: Opsi[];
}

export const INTERNASIONAL = 'Internasional';
export const NASIONAL = 'Nasional';
export const REGIONAL = 'Regional';
export const KAMPUS_LEVEL = 'Kampus';

function grid(tingkat: string[], peran: string[], nilai: number[][]): Opsi[] {
  return tingkat.flatMap((t, i) => peran.map((p, j) => ({ tingkat: t, peran: p, nilai: nilai[i][j] })));
}

const TINGKAT_4 = [INTERNASIONAL, NASIONAL, REGIONAL, KAMPUS_LEVEL];
const PRESTASI = ['Juara I', 'Juara II', 'Juara III', 'Penghargaan Lain', 'Peserta'];
const PRESTASI_NILAI = [
  [1.5, 1.4, 1.3, 1.0, 0.6],
  [1.2, 1.1, 1.0, 0.6, 0.4],
  [0.8, 0.7, 0.6, 0.5, 0.2],
  [0.6, 0.5, 0.4, 0.3, 0.1],
];
const FORUM = ['Pembicara', 'Moderator', 'Peserta Luring', 'Peserta Daring'];
const KETUA_ANGGOTA = ['Ketua', 'Anggota'];
const SERT_SK = ['Sertifikat', 'Surat Keputusan'];

const base = { tingkatLabel: 'Tingkat', peranLabel: 'Peran', lampiran: SERT_SK };

export const AKTIVITAS: Aktivitas[] = [
  // A. Organisasi dan Kepemimpinan
  {
    ...base,
    id: 'org-pengurus',
    bidang: 'organisasi',
    judul: 'Pengurus Organisasi',
    durasi: '1 Periode',
    tingkatLabel: 'Jenis organisasi',
    peranLabel: 'Jabatan',
    lampiran: ['Surat Keputusan', 'Sertifikat'],
    kata: /\b(pengurus|kepengurusan|ketua umum|himpunan|hima|bem|ukm|bso)\b/i,
    opsi: grid(
      [INTERNASIONAL, NASIONAL, KAMPUS_LEVEL, 'Program Studi (Hima)', 'UKM / Tim Kompetisi', 'Program Studi (BSO)'],
      ['Ketua', 'Wakil Ketua', 'Pengurus Inti Lain', 'Anggota Pengurus'],
      [[1.5, 1.3, 1.0, 0.6], [1.2, 1.0, 0.8, 0.5], [1.0, 0.8, 0.6, 0.4], [0.9, 0.7, 0.5, 0.3], [0.9, 0.7, 0.5, 0.3], [0.7, 0.5, 0.3, 0.2]],
    ),
  },
  {
    ...base,
    id: 'org-panitia',
    bidang: 'organisasi',
    judul: 'Panitia dalam Suatu Kegiatan Kemahasiswaan atau Kegiatan Sosial',
    durasi: '1 Kegiatan',
    peranLabel: 'Jabatan',
    kata: /\b(panitia|kepanitiaan|committee|volunteer|relawan)\b/i,
    opsi: grid(
      [INTERNASIONAL, NASIONAL, KAMPUS_LEVEL, 'Program Studi'],
      ['Ketua', 'Wakil Ketua', 'Panitia Inti Lain', 'Anggota Panitia'],
      [[1.2, 1.1, 0.6, 0.4], [1.0, 0.9, 0.5, 0.3], [0.7, 0.5, 0.3, 0.1], [0.3, 0.2, 0.1, 0.05]],
    ),
  },
  {
    ...base,
    id: 'org-lkmm',
    bidang: 'organisasi',
    judul: 'Mengikuti Pelatihan LKMM',
    durasi: '1 Kegiatan',
    tingkatLabel: 'Jenjang',
    peranLabel: 'Partisipasi',
    kata: /\blkmm[\s_-]*(lanjut|menengah)\b/i,
    opsi: grid(['Lanjut', 'Menengah'], ['Peserta'], [[0.7], [0.6]]),
  },

  // B. Penalaran, Kreativitas dan Kewirausahaan
  {
    ...base,
    id: 'pen-lomba',
    bidang: 'penalaran',
    judul: 'Prestasi dalam Lomba Karya Ilmiah / Lingkungan Hidup / Kreativitas / Inovatif / Pemikiran Kritis / Entrepreneurship / Business Plan',
    peranLabel: 'Prestasi / Partisipasi',
    kata: /\b(lomba|kompetisi|kontes|juara|competition|hackathon|olimpiade|karya ilmiah|business plan|pkm)\b/i,
    opsi: grid(TINGKAT_4, PRESTASI, PRESTASI_NILAI),
  },
  {
    ...base,
    id: 'pen-dana',
    bidang: 'penalaran',
    judul: 'Mendapatkan Pendanaan Proposal (Penelitian, Kewirausahaan, atau Pengabdian Masyarakat)',
    kata: /\b(pendanaan|hibah|grant|pkm|insentif)\b/i,
    opsi: grid(TINGKAT_4, KETUA_ANGGOTA, [[0.9, 0.3], [0.7, 0.2], [0.5, 0.15], [0.4, 0.1]]),
  },
  {
    ...base,
    id: 'pen-seminar',
    bidang: 'penalaran',
    judul: 'Kegiatan / Forum Ilmiah: Seminar',
    peranLabel: 'Peran',
    kata: /\b(seminar|webinar|talkshow|kuliah umum|conference|forum)\b/i,
    opsi: grid(TINGKAT_4, FORUM, [[1.5, 0.6, 0.25, 0.2], [1.3, 0.5, 0.2, 0.15], [1.1, 0.4, 0.15, 0.1], [0.9, 0.3, 0.1, 0.05]]),
  },
  {
    ...base,
    id: 'pen-workshop',
    bidang: 'penalaran',
    judul: 'Kegiatan / Forum Ilmiah: Pelatihan atau Workshop',
    peranLabel: 'Peran',
    kata: /\b(workshop|pelatihan|training|bootcamp|lokakarya|bimtek)\b/i,
    opsi: grid(TINGKAT_4, FORUM, [[1.1, 0.5, 0.25, 0.2], [0.9, 0.4, 0.2, 0.15], [0.7, 0.3, 0.15, 0.1], [0.5, 0.2, 0.1, 0.05]]),
  },
  {
    ...base,
    id: 'pen-hakcipta',
    bidang: 'penalaran',
    judul: 'Temuan Inovasi Terdaftar Hak Cipta (IPTEK)',
    tingkatLabel: '',
    kata: /\b(hak cipta|haki|copyright)\b/i,
    opsi: grid([''], KETUA_ANGGOTA, [[0.2, 0.1]]),
  },
  {
    ...base,
    id: 'pen-paten',
    bidang: 'penalaran',
    judul: 'Temuan Inovasi yang Dipatenkan (desain industri, paten, paten sederhana)',
    tingkatLabel: '',
    kata: /\b(paten|patent|desain industri)\b/i,
    opsi: grid([''], KETUA_ANGGOTA, [[1.0, 0.3]]),
  },
  {
    ...base,
    id: 'pen-jurnal',
    bidang: 'penalaran',
    judul: 'Karya Ilmiah yang Dipublikasikan dalam Jurnal Ilmiah',
    tingkatLabel: 'Kategori jurnal',
    lampiran: ['Salinan Karya'],
    kata: /\b(jurnal|journal|sinta|scopus|terakreditasi)\b/i,
    opsi: grid(
      ['Internasional Bereputasi', 'Nasional Terakreditasi (S1-S2)', 'Nasional Terakreditasi (S3-S4)', 'Nasional Terakreditasi (S5-S6)', 'Tidak Terakreditasi'],
      KETUA_ANGGOTA,
      [[1.2, 0.8], [0.8, 0.4], [0.6, 0.3], [0.4, 0.2], [0.3, 0.1]],
    ),
  },
  {
    ...base,
    id: 'pen-konferensi',
    bidang: 'penalaran',
    judul: 'Karya Ilmiah yang Dipresentasikan dalam Konferensi Ilmiah',
    tingkatLabel: 'Kategori konferensi',
    lampiran: ['Salinan Karya'],
    kata: /\b(konferensi|conference|prosiding|proceeding|presentasi karya)\b/i,
    opsi: grid(['Internasional Bereputasi', INTERNASIONAL, NASIONAL], KETUA_ANGGOTA, [[0.8, 0.4], [0.6, 0.3], [0.4, 0.1]]),
  },
  {
    ...base,
    id: 'pen-mawapres',
    bidang: 'penalaran',
    judul: 'Mahasiswa Berprestasi (Mawapres)',
    peranLabel: 'Prestasi / Partisipasi',
    kata: /\b(mawapres|mahasiswa berprestasi)\b/i,
    opsi: grid([NASIONAL, REGIONAL, KAMPUS_LEVEL], PRESTASI, PRESTASI_NILAI.slice(1)),
  },
  {
    ...base,
    id: 'pen-wirausaha',
    bidang: 'penalaran',
    judul: 'Wirausaha Mandiri',
    tingkatLabel: 'Bentuk usaha',
    lampiran: ['SK Pendirian', 'Sertifikat PIRT', 'Sertifikat Halal', 'Sertifikat BPOM', 'Laporan Bisnis'],
    kata: /\b(wirausaha|usaha mandiri|pirt|halal|bpom|nib|startup)\b/i,
    opsi: grid(
      ['Perseroan Terbatas (PT)', 'Commanditaire Vennootschap (CV)', 'Unit Dagang (UD)', 'Usaha Mandiri'],
      KETUA_ANGGOTA,
      [[1.2, 0.5], [0.9, 0.3], [0.7, 0.1], [0.5, 0.05]],
    ),
  },

  // C. Minat dan Bakat
  {
    ...base,
    id: 'min-prestasi',
    bidang: 'minat-bakat',
    judul: 'Prestasi dalam Kegiatan Minat dan Bakat (Olah raga, Seni, Kerohanian, dll.)',
    peranLabel: 'Prestasi / Partisipasi',
    lampiran: ['Sertifikat', 'Surat Keputusan', 'Piagam'],
    kata: /\b(olahraga|olah raga|futsal|basket|voli|badminton|renang|catur|seni|musik|tari|paduan suara|kerohanian|mtq|turnamen|kejuaraan)\b/i,
    opsi: grid(TINGKAT_4, PRESTASI, PRESTASI_NILAI),
  },
  {
    ...base,
    id: 'min-pelatih',
    bidang: 'minat-bakat',
    judul: 'Menjadi Pelatih / Pembimbing Kegiatan Minat dan Bakat',
    peranLabel: '',
    kata: /\b(pelatih|pembimbing|coach|trainer|instruktur)\b/i,
    opsi: grid([NASIONAL, REGIONAL, KAMPUS_LEVEL, 'Sekolah'], [''], [[0.8], [0.6], [0.3], [0.2]]),
  },
  {
    ...base,
    id: 'min-karya',
    bidang: 'minat-bakat',
    judul: 'Menghasilkan Karya Seni (konser, pameran seni, puisi, fotografi, teater, dll.)',
    peranLabel: '',
    kata: /\b(konser|pameran|puisi|fotografi|teater|karya seni|exhibition)\b/i,
    opsi: grid([NASIONAL, REGIONAL, KAMPUS_LEVEL], [''], [[1.1], [0.9], [0.7]]),
  },

  // D. Kegiatan Lainnya
  { ...base, id: 'lain-upacara', bidang: 'lainnya', judul: 'Upacara Bendera', tingkatLabel: '', peranLabel: '', lampiran: ['Sertifikat', 'Surat Keputusan', 'Daftar Hadir'], kata: /\bupacara\b/i, opsi: [{ tingkat: '', peran: '', nilai: 0.1 }] },
  { ...base, id: 'lain-ppk', bidang: 'lainnya', judul: 'Tim PPK PENS', durasi: '1 Semester', tingkatLabel: '', peranLabel: '', kata: /\bppk\b/i, opsi: [{ tingkat: '', peran: '', nilai: 0.35 }] },
  { ...base, id: 'lain-pemandu', bidang: 'lainnya', judul: 'Pemandu LKMM', tingkatLabel: '', peranLabel: '', kata: /\bpemandu\b/i, opsi: [{ tingkat: '', peran: '', nilai: 0.4 }] },
  { ...base, id: 'lain-asisten', bidang: 'lainnya', judul: 'Asisten Peneliti / Asisten Laboratorium', durasi: '1 Semester', tingkatLabel: '', peranLabel: '', kata: /\b(asisten|assistant|laboratorium)\b/i, opsi: [{ tingkat: '', peran: '', nilai: 0.35 }] },
  { ...base, id: 'lain-mentor', bidang: 'lainnya', judul: 'Mentor Keagamaan', durasi: '1 Periode Mentoring', tingkatLabel: '', peranLabel: '', kata: /\bmentor\b/i, opsi: [{ tingkat: '', peran: '', nilai: 0.5 }] },
];

export function getAktivitas(id: string | undefined): Aktivitas | undefined {
  return id ? AKTIVITAS.find((a) => a.id === id) : undefined;
}

export function aktivitasByBidang(bidang: Bidang): Aktivitas[] {
  return AKTIVITAS.filter((a) => a.bidang === bidang);
}

export function tingkatOptions(a: Aktivitas): string[] {
  return [...new Set(a.opsi.map((o) => o.tingkat))];
}

export function peranOptions(a: Aktivitas, tingkat: string): string[] {
  return [...new Set(a.opsi.filter((o) => o.tingkat === tingkat).map((o) => o.peran))];
}

export function nilaiOf(id: string | undefined, tingkat: string, peran: string): number | null {
  const a = getAktivitas(id);
  const hit = a?.opsi.find((o) => o.tingkat === tingkat && o.peran === peran);
  return hit ? hit.nilai : null;
}

export const NILAI_TERTINGGI = Math.max(...AKTIVITAS.flatMap((a) => a.opsi.map((o) => o.nilai)));

/** Definisi tingkat kegiatan menurut pedoman: ditentukan asal peserta, bukan lokasi penyelenggaraan. */
export const TINGKAT_DEFINISI: Array<{ tingkat: string; aturan: string }> = [
  { tingkat: INTERNASIONAL, aturan: 'Peserta berasal dari sekurang-kurangnya 3 negara.' },
  { tingkat: NASIONAL, aturan: 'Peserta berasal dari sekurang-kurangnya 3 provinsi di Indonesia.' },
  { tingkat: REGIONAL, aturan: 'Peserta berasal dari sekurang-kurangnya 1 provinsi (3 kota/kabupaten).' },
  { tingkat: KAMPUS_LEVEL, aturan: 'Peserta berasal dari lingkungan PENS.' },
];

const TINGKAT_KATA: Array<[RegExp, string]> = [
  [/\b(international|internasional|asean|global|worldwide)\b/i, INTERNASIONAL],
  [/\b(nasional|national|se-?indonesia|seluruh indonesia)\b/i, NASIONAL],
  [/\b(regional|provinsi|jawa timur|se-?jatim|se-?jawa)\b/i, REGIONAL],
];

const PERAN_KATA: Array<[RegExp, string]> = [
  [/\b(juara|winner|champion)\s*(?:i|1|pertama|1st|first)\b|\b1st\s+(?:place|winner)\b/i, 'Juara I'],
  [/\b(juara|winner|runner[- ]?up)\s*(?:ii|2|kedua|2nd|second)\b|\b2nd\s+place\b/i, 'Juara II'],
  [/\b(juara|winner)\s*(?:iii|3|ketiga|3rd|third)\b|\b3rd\s+place\b/i, 'Juara III'],
  [/\b(pembicara|narasumber|speaker|keynote)\b/i, 'Pembicara'],
  [/\bmoderator\b/i, 'Moderator'],
  [/\b(finalis|harapan|favorit|best|penghargaan)\b/i, 'Penghargaan Lain'],
  [/\b(peserta|participant|attendee)\b/i, 'Peserta'],
];

const DARING = /\b(?:webinar|daring|online|virtual|zoom|google meet|teams)\b/i;

/** Cocokkan kata peran di teks dengan opsi yang tersedia; "Peserta" dipetakan ke Daring atau Luring bila opsinya terpisah. */
function pickPeran(text: string, options: string[]): string {
  for (const [re, peran] of PERAN_KATA) {
    if (!re.test(text)) continue;
    if (options.includes(peran)) return peran;
    const turunan = options.filter((o) => o.startsWith(peran));
    if (turunan.length > 0) return turunan.find((o) => (DARING.test(text) ? o.endsWith('Daring') : o.endsWith('Luring'))) ?? turunan[0];
  }
  return '';
}

export interface PilihanTebakan {
  aktivitasId: string;
  tingkat: string;
  peran: string;
}

/** Tebak jenis kegiatan, tingkat, dan peran dari teks bebas. Hasilnya hanya saran awal; tingkat resmi ditentukan oleh asal peserta. */
export function guessPilihan(text: string, bidang: Bidang, detail: string = text): PilihanTebakan | null {
  const kandidat = aktivitasByBidang(bidang);
  const a = kandidat.find((x) => x.kata?.test(text)) ?? kandidat[0];
  if (!a) return null;
  const tingkatOpts = tingkatOptions(a);
  const tingkat = tingkatOpts.length === 1 ? tingkatOpts[0] : (TINGKAT_KATA.find(([re, t]) => re.test(detail) && tingkatOpts.includes(t))?.[1] ?? '');
  const peranOpts = tingkat ? peranOptions(a, tingkat) : [];
  const peran = peranOpts.length === 1 ? peranOpts[0] : pickPeran(detail, peranOpts);
  return { aktivitasId: a.id, tingkat, peran };
}
