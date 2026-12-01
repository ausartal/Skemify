export type Status = 'draf' | 'dicetak' | 'ditandatangani' | 'diajukan' | 'disetujui' | 'ditolak';

export const STATUS_ORDER: Status[] = ['draf', 'dicetak', 'ditandatangani', 'diajukan', 'disetujui', 'ditolak'];

export const STATUS_LABEL: Record<Status, string> = {
  draf: 'Draf',
  dicetak: 'Dicetak',
  ditandatangani: 'Sudah TTD',
  diajukan: 'Diajukan',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
};

export interface Profile {
  nama: string;
  nrp: string;
  prodi: string;
  departemen: string;
  verifikator: string;
  jabatanVerifikator: string;
  kota: string;
  program: 'reguler' | 'pjj';
  /** data URL PNG tanda tangan mahasiswa (opsional) */
  tandaTangan: string;
}

export const EMPTY_PROFILE: Profile = {
  nama: '',
  nrp: '',
  prodi: '',
  departemen: '',
  verifikator: '',
  jabatanVerifikator: 'Dosen Wali',
  kota: 'Surabaya',
  program: 'reguler',
  tandaTangan: '',
};

export interface Attachment {
  id: string;
  name: string;
  kind: 'image' | 'pdf';
  size: number;
}

export interface Entry {
  id: string;
  createdAt: number;
  kategori: string;
  nama: string;
  /** ISO yyyy-mm-dd */
  tglMulai: string;
  tglSelesai: string;
  lokasi: string;
  penyelenggara: string;
  jenisLampiran: string;
  /** true: nama dan jabatan verifikator dicetak di formulir */
  isiVerifikator: boolean;
  /** null berarti tanggal hari ekspor */
  tanggalSurat: string | null;
  /** perkiraan nilai kredit; null kalau belum diketahui */
  kredit: number | null;
  /** pilihan dari tabel nilai Komponen 3: jenis kegiatan, tingkat, dan peran atau prestasi */
  aktivitasId?: string;
  tingkat?: string;
  peran?: string;
  status: Status;
  files: Attachment[];
  catatan: string;
}

export interface AppData {
  profile: Profile;
  entries: Entry[];
}
