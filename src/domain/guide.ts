/** Isi halaman Info Nilai SKEM. Sumber: Sosialisasi SKEM PENS 2026, Kemahasiswaan PENS. */
import { LINK } from './catalog';

export const SUMBER = 'Sosialisasi Satuan Kredit Ekstrakurikuler Mahasiswa (SKEM) PENS, Kemahasiswaan PENS, 2026';

export const FAKTA: Array<{ nilai: string; label: string; catatan: string }> = [
  { nilai: '3,0', label: 'Nilai minimum', catatan: 'Berlaku untuk program D3 maupun STr.' },
  { nilai: '3', label: 'Komponen wajib', catatan: 'Ketiganya harus terpenuhi (program reguler).' },
  { nilai: '1 th', label: 'Batas pengajuan', catatan: 'Maksimal 1 tahun sejak kegiatan dilaksanakan.' },
  { nilai: '2024+', label: 'Berlaku untuk', catatan: 'Mahasiswa angkatan 2024 dan setelahnya.' },
];

export const KOMPONEN_1 = [
  { id: 'pkkmb', kegiatan: 'PKKMB', nilai: 0.35 },
  { id: 'opp', kegiatan: 'OPP', nilai: 0.2 },
  { id: 'lkmm-pratd', kegiatan: 'LKMM Pra-TD', nilai: 0.3 },
  { id: 'lkmm-td', kegiatan: 'LKMM TD', nilai: 0.4 },
] as const;

export const KOMPONEN_2 = [{ id: 'mentoring', kegiatan: 'Mentoring Keagamaan', nilai: 0.5 }] as const;

export const KOMPONEN_3: Array<{ kategori: string; contoh: string }> = [
  { kategori: 'Organisasi & Kepemimpinan', contoh: 'Pengurus HIMA, BEM, UKM, tim kompetisi, kepanitiaan' },
  { kategori: 'Penalaran & Kewirausahaan', contoh: 'Lomba karya ilmiah, PKM, seminar, jurnal, wirausaha' },
  { kategori: 'Minat & Bakat', contoh: 'Kompetisi olahraga, seni, kerohanian' },
  { kategori: 'Lainnya', contoh: 'Upacara bendera, asisten laboratorium, mentor keagamaan' },
];

export const FAKTOR_NILAI = ['Jenis kegiatan', 'Skala kegiatan', 'Keterlibatan', 'Peran atau prestasi'];

export const PJJ = [
  'Ketiga komponen bersifat opsional. Kegiatan boleh dipilih bebas.',
  'Nilai akumulatif tetap harus mencapai 3,0.',
  'Nilai tiap kegiatan PJJ lebih tinggi daripada program reguler.',
  'Komponen 3 punya tambahan pilihan kegiatan bidang profesi.',
];

export interface Langkah {
  judul: string;
  isi: string;
  tautan?: { teks: string; href: string };
}

export const ALUR: Langkah[] = [
  { judul: 'Persiapan', isi: 'Pastikan kegiatan termasuk kategori SKEM, sudah selesai dilaksanakan, dan buktinya tersedia.' },
  { judul: 'Isi formulir', isi: 'Isi Formulir Kegiatan SKEM. Di Skemify ini selesai dalam hitungan detik.', tautan: { teks: 'pens.id/skem-form', href: LINK.form } },
  { judul: 'Verifikasi Dosen Wali', isi: 'Serahkan formulir ke Dosen Wali untuk diperiksa dan ditandatangani.' },
  { judul: 'Pengajuan SKEM', isi: 'Isi dan unggah data kegiatan beserta formulir terverifikasi (PDF) dan bukti.', tautan: { teks: 'pens.id/skem-daftar', href: LINK.daftar } },
  { judul: 'Pantau status', isi: 'Cek nilai, status, dan riwayat pengajuan kapan saja.', tautan: { teks: 'pens.id/skem-monitor', href: LINK.monitor } },
];

export const KETENTUAN: Array<{ kondisi: string; dampak: string }> = [
  { kondisi: 'Nilai akumulatif SKEM belum mencapai 3,0', dampak: 'Tidak dapat dinyatakan lulus meskipun seluruh kewajiban akademik telah selesai.' },
  { kondisi: 'Pengajuan lebih dari 1 tahun sejak kegiatan dilaksanakan', dampak: 'Kegiatan tersebut tidak mendapat pengakuan SKEM.' },
  { kondisi: 'Ditemukan pemalsuan bukti kegiatan', dampak: 'Dikenakan sanksi disiplin sesuai peraturan PENS.' },
  { kondisi: 'Kondisi khusus yang menghalangi keikutsertaan', dampak: 'Dapat mengajukan dispensasi melalui Dosen Wali ke Bagian Kemahasiswaan.' },
];

export const PERALIHAN = [
  'Berlaku bagi mahasiswa angkatan 2024 dan setelahnya.',
  'Kegiatan sebelum tanggal penetapan pedoman tetap dapat diajukan tanpa batasan 1 tahun, selama bukti tersedia.',
  'Mahasiswa yang pernah mengambil MPK dapat mengonversi kegiatan tersebut menjadi SKEM sesuai prosedur konversi.',
  'Hal yang belum diatur akan disesuaikan lebih lanjut sesuai kebijakan institusi.',
];

export const FAQ: Array<{ tanya: string; jawab: string }> = [
  { tanya: 'Apakah kegiatan sebelum masuk kuliah bisa diajukan?', jawab: 'Tidak. Kegiatan yang diakui hanya yang dilaksanakan selama masa studi aktif di PENS.' },
  { tanya: 'Bolehkah mengajukan lebih dari satu kegiatan sekaligus?', jawab: 'Boleh. Kegiatan diajukan secara terpisah melalui sistem, selama masing-masing memenuhi ketentuan yang berlaku.' },
  { tanya: 'Bagaimana jika nama di sertifikat berbeda dengan data akademik?', jawab: 'Wajib menyertakan surat keterangan dari penyelenggara yang menyatakan bahwa nama tersebut merujuk pada mahasiswa yang bersangkutan.' },
  { tanya: 'Apakah kegiatan online atau daring bisa diajukan?', jawab: 'Bisa, selama termasuk kategori SKEM dan disertai bukti partisipasi yang sah.' },
  { tanya: 'Bagaimana jika nilai SKEM belum cukup menjelang kelulusan?', jawab: 'Mahasiswa tidak dapat dinyatakan lulus. Segera ikuti kegiatan SKEM tambahan dan ajukan sebelum batas waktu kelulusan.' },
  { tanya: 'Apakah satu kegiatan bisa diajukan dua kali jika diikuti dua kali?', jawab: 'Boleh. Jika mengikuti kegiatan yang sama di periode berbeda, dapat diajukan sebagai pengajuan terpisah.' },
];

export const DASAR_HUKUM = ['UU No. 12 Tahun 2012 tentang Pendidikan Tinggi', 'Peraturan Akademik PENS Tahun 2024 Pasal 30, pemenuhan SKEM sebagai syarat kelulusan'];
