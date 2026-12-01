/**
 * Isi halaman Info Nilai SKEM.
 * Sumber utama: Pedoman Pelaksanaan SKEM PENS (Keputusan Direktur No. 109/DST/PL14/KM.04/VI/2026, 2 Juni 2026).
 * Pelengkap: materi Sosialisasi SKEM PENS 2026 (Kemahasiswaan PENS), terutama FAQ dan program PJJ.
 */
import { LINK } from './catalog';

export const SUMBER = [
  'Pedoman Pelaksanaan SKEM PENS, Kemahasiswaan PENS 2026 (Keputusan Direktur PENS No. 109/DST/PL14/KM.04/VI/2026, 2 Juni 2026)',
  'Sosialisasi Satuan Kredit Ekstrakurikuler Mahasiswa (SKEM) PENS, Kemahasiswaan PENS, 2026',
];

export const FAKTA: Array<{ nilai: string; label: string; catatan: string }> = [
  { nilai: '3,0', label: 'Nilai minimum', catatan: 'Untuk D3 dan STr. Syarat kelulusan.' },
  { nilai: '3', label: 'Komponen wajib', catatan: 'Ketiganya harus terpenuhi (program reguler).' },
  { nilai: '1,5', label: 'Nilai tertinggi', catatan: 'Per kegiatan, hanya di tingkat internasional.' },
  { nilai: '1 th', label: 'Batas pengajuan', catatan: 'Maksimal 1 tahun ke belakang dari tanggal pengajuan.' },
];

export const KOMPONEN_1 = [
  { id: 'pkkmb', kegiatan: 'PKKMB', nilai: 0.35 },
  { id: 'opp', kegiatan: 'OPP', nilai: 0.2 },
  { id: 'lkmm-pratd', kegiatan: 'LKMM Pra-TD', nilai: 0.3 },
  { id: 'lkmm-td', kegiatan: 'LKMM TD', nilai: 0.4 },
] as const;

export const KOMPONEN_2 = [{ id: 'mentoring', kegiatan: 'Mentoring Keagamaan (1 semester)', nilai: 0.5 }] as const;

export const FAKTOR_NILAI = ['Jenis kegiatan', 'Skala kegiatan', 'Tingkat keterlibatan', 'Peran atau prestasi'];

export const PJJ = [
  'Ketiga komponen bersifat opsional. Kegiatan boleh dipilih bebas.',
  'Nilai akumulatif tetap harus mencapai 3,0.',
  'Nilai tiap kegiatan PJJ lebih tinggi daripada program reguler.',
  'Komponen 3 punya tambahan pilihan kegiatan bidang profesi.',
  'Tabel nilai di halaman ini adalah untuk program reguler.',
];

export interface Langkah {
  judul: string;
  isi: string;
  tautan?: { teks: string; href: string };
}

export const ALUR: Langkah[] = [
  { judul: 'Pilih dan ikuti kegiatan', isi: 'Pilih kegiatan sesuai minat dan bakat, merujuk pada jenis kegiatan SKEM yang berlaku.' },
  { judul: 'Kumpulkan bukti', isi: 'Dapatkan bukti partisipasi resmi: sertifikat, piagam, atau surat keterangan. Siapkan dalam format PDF.' },
  { judul: 'Isi formulir dan minta TTD', isi: 'Isi formulir, lalu ajukan ke verifikator. Tanda tangan boleh luring atau daring, dan formulir disetujui wajib dikonversi ke PDF.', tautan: { teks: 'pens.id/skem-form', href: LINK.form } },
  { judul: 'Ajukan lewat sistem', isi: 'Isi form daring: informasi umum dan kategori, nama kegiatan, tingkat, peran, lalu unggah bukti dan formulir terverifikasi.', tautan: { teks: 'pens.id/skem-daftar', href: LINK.daftar } },
  { judul: 'Validasi', isi: 'Validator memeriksa secara administratif, berkala tiap akhir semester. Jika belum sesuai, perbaiki dan ajukan kembali.' },
  { judul: 'Pantau hasil', isi: 'Lihat nilai akumulatif, status, dan riwayat pengajuan di dashboard.', tautan: { teks: 'pens.id/skem-monitor', href: LINK.monitor } },
];

export const KETENTUAN_UMUM = [
  'SKEM adalah syarat wajib kelulusan bagi setiap mahasiswa PENS.',
  'Terdiri atas kegiatan wajib dan kegiatan pilihan yang ditetapkan institusi.',
  'Total minimal 3,0 satuan kredit untuk D3 dan STr.',
  'Kegiatan harus disertai bukti sah: sertifikat, surat keterangan, atau dokumen resmi lain.',
  'Besaran nilai mengikuti bobot kegiatan di lampiran pedoman.',
  'Setiap kegiatan hanya dapat diajukan satu kali.',
  'Pengajuan lewat sistem SKEM, dan hanya untuk kegiatan selama masa studi aktif.',
];

export const KETENTUAN: Array<{ kondisi: string; dampak: string }> = [
  { kondisi: 'Bobot SKEM minimum belum tercapai', dampak: 'Tidak dapat dinyatakan lulus meskipun seluruh kewajiban akademik telah selesai.' },
  { kondisi: 'Terlambat mengajukan bukti, atau tidak mengikuti mekanisme validasi sesuai jadwal', dampak: 'Kegiatan tersebut tidak memperoleh pengakuan SKEM. Pengajuan melewati 1 tahun tidak diproses dan tidak dihitung.' },
  { kondisi: 'Ditemukan pemalsuan bukti keikutsertaan', dampak: 'Dikenakan sanksi sesuai peraturan disiplin PENS.' },
  { kondisi: 'Kondisi khusus yang menghalangi keikutsertaan', dampak: 'Ajukan dispensasi atau penyesuaian ke Bagian Kemahasiswaan lewat dosen wali. Bentuknya ditetapkan dari rekomendasi dosen wali dan persetujuan pimpinan kampus.' },
];

export const PERALIHAN = [
  'Berlaku bagi mahasiswa angkatan 2024 dan setelahnya.',
  'Batas 1 tahun tidak berlaku untuk kegiatan sebelum 2 Juni 2026 (tanggal penetapan pedoman). Kegiatan sejak awal masa studi tetap dapat diajukan dengan bukti yang sah.',
  'Mahasiswa yang pernah mengambil MPK dapat mengonversinya menjadi SKEM dengan bukti dan prosedur konversi yang berlaku.',
  'Hal yang belum diatur akan diatur kemudian sesuai kebutuhan dan ketentuan yang berlaku.',
];

export const KESALAHAN_UMUM: Array<{ judul: string; isi: string }> = [
  { judul: 'Salah memilih kategori', isi: 'Pilih kategori yang tepat. Kompetisi robot didaftarkan sebagai kompetisi, bukan organisasi.' },
  { judul: 'Salah menentukan tingkat', isi: 'Tingkat dilihat dari lingkup peserta, bukan lokasi. Lomba yang pesertanya dari seluruh Indonesia tetap Nasional walau digelar di Surabaya.' },
  { judul: 'Nama kegiatan disingkat', isi: 'Tulis nama lengkap, misalnya "Kontes Robot Indonesia (KRI) Divisi Kontes Robot ABU Indonesia", bukan "KRI ABU".' },
  { judul: 'Dokumen tidak lengkap', isi: 'Unggah bukti kegiatan dan formulir verifikasi yang sudah ditandatangani dosen wali.' },
  { judul: 'Nama di sertifikat tidak sesuai', isi: 'Nama harus sama persis dengan data akademik. Jika berbeda, lampirkan surat keterangan dari penyelenggara.' },
];

export const FAQ: Array<{ tanya: string; jawab: string }> = [
  { tanya: 'Apakah kegiatan sebelum masuk kuliah bisa diajukan?', jawab: 'Tidak. Kegiatan yang diakui hanya yang dilaksanakan selama masa studi aktif di PENS.' },
  { tanya: 'Bolehkah mengajukan lebih dari satu kegiatan sekaligus?', jawab: 'Boleh. Kegiatan diajukan secara terpisah melalui sistem, selama masing-masing memenuhi ketentuan yang berlaku.' },
  { tanya: 'Bagaimana jika nama di sertifikat berbeda dengan data akademik?', jawab: 'Wajib menyertakan surat keterangan dari penyelenggara yang menyatakan bahwa nama tersebut merujuk pada mahasiswa yang bersangkutan.' },
  { tanya: 'Apakah kegiatan online atau daring bisa diajukan?', jawab: 'Bisa, selama termasuk kategori SKEM dan disertai bukti partisipasi yang sah. Untuk seminar dan pelatihan, peserta daring bernilai sedikit lebih kecil daripada luring.' },
  { tanya: 'Bagaimana jika nilai SKEM belum cukup menjelang kelulusan?', jawab: 'Mahasiswa tidak dapat dinyatakan lulus. Segera ikuti kegiatan SKEM tambahan dan ajukan sebelum batas waktu kelulusan.' },
  { tanya: 'Apakah satu kegiatan bisa diajukan dua kali jika diikuti dua kali?', jawab: 'Boleh. Jika mengikuti kegiatan yang sama di periode berbeda, dapat diajukan sebagai pengajuan terpisah.' },
  { tanya: 'Apakah tanda tangan Dosen Wali harus basah?', jawab: 'Tidak harus. Penandatanganan boleh luring maupun daring. Formulir yang sudah disetujui wajib dikonversi ke PDF sebelum diunggah.' },
];

export const DASAR_HUKUM = [
  'UU No. 12 Tahun 2012 tentang Pendidikan Tinggi',
  'Peraturan Akademik PENS Tahun 2024 Pasal 30, pemenuhan SKEM sebagai syarat kelulusan',
  'Keputusan Direktur PENS No. 109/DST/PL14/KM.04/VI/2026 tentang Penetapan Pedoman SKEM',
];
