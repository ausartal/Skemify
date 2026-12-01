import { describe, expect, it } from 'vitest';
import { addYears, deadlineOf, fmtRange } from './dates';
import { findDates, guessNamaFromFilename, suggestFromLines } from './guess';
import { AKTIVITAS, NILAI_TERTINGGI, guessPilihan, nilaiOf, peranOptions, tingkatOptions, getAktivitas } from './nilai';
import { computeProgress } from './progress';
import type { Entry } from './types';

describe('fmtRange', () => {
  it('satu hari', () => expect(fmtRange('2026-05-12', '')).toBe('12 Mei 2026'));
  it('satu bulan', () => expect(fmtRange('2026-05-12', '2026-05-14')).toBe('12 – 14 Mei 2026'));
  it('beda bulan', () => expect(fmtRange('2026-05-28', '2026-06-02')).toBe('28 Mei – 2 Juni 2026'));
  it('beda tahun', () => expect(fmtRange('2025-12-30', '2026-01-02')).toBe('30 Desember 2025 – 2 Januari 2026'));
});

describe('batas 1 tahun', () => {
  it('29 Februari', () => expect(addYears('2028-02-29', 1)).toBe('2029-02-28'));
  it('masih aman', () => expect(deadlineOf('2026-07-10', '', '2026-08-01')?.state).toBe('aman'));
  it('dekat', () => expect(deadlineOf('2026-07-10', '', '2027-06-25')?.state).toBe('dekat'));
  it('lewat', () => expect(deadlineOf('2026-07-10', '', '2027-07-11')?.state).toBe('lewat'));
  it('pakai tanggal selesai', () => expect(deadlineOf('2026-07-10', '2026-07-20', '2027-07-15')?.state).toBe('dekat'));
  it('kegiatan sebelum pedoman terbit tidak dibatasi (ketentuan peralihan)', () => {
    expect(deadlineOf('2025-03-01', '', '2026-12-01')?.state).toBe('bebas');
    expect(deadlineOf('2026-06-01', '', '2027-12-01')?.state).toBe('bebas');
    expect(deadlineOf('2026-06-02', '', '2027-06-03')?.state).toBe('lewat');
  });
});

describe('findDates', () => {
  it('tanggal tunggal', () => {
    const d = findDates('Diselenggarakan pada 12 Mei 2026 secara daring');
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ start: '2026-05-12', end: '' });
  });
  it('rentang satu bulan', () => {
    const d = findDates('Tanggal 12 - 14 Mei 2026');
    expect(d[0]).toMatchObject({ start: '2026-05-12', end: '2026-05-14' });
  });
  it('rentang dengan s/d', () => {
    const d = findDates('12 s/d 14 Mei 2026');
    expect(d[0]).toMatchObject({ start: '2026-05-12', end: '2026-05-14' });
  });
  it('rentang beda bulan', () => {
    const d = findDates('28 Mei - 2 Juni 2026');
    expect(d[0]).toMatchObject({ start: '2026-05-28', end: '2026-06-02' });
  });
  it('singkatan bulan dan Inggris', () => {
    expect(findDates('Surabaya, 3 Agu 2026')[0].start).toBe('2026-08-03');
    expect(findDates('Issued May 12, 2026')[0].start).toBe('2026-05-12');
  });
  it('numerik dan ISO', () => {
    expect(findDates('12/05/2026')[0].start).toBe('2026-05-12');
    expect(findDates('2026-05-12')[0].start).toBe('2026-05-12');
  });
  it('mengabaikan tanggal tidak valid', () => {
    expect(findDates('31 Februari 2026')).toHaveLength(0);
  });
  it('beberapa tanggal urut kemunculan', () => {
    const d = findDates('Acara 12 Mei 2026. Terbit 20 Mei 2026.');
    expect(d.map((x) => x.start)).toEqual(['2026-05-12', '2026-05-20']);
  });
});

describe('guessNamaFromFilename', () => {
  it('membuang kata umum', () => {
    expect(guessNamaFromFilename('Sertifikat_Webinar Cyber Security (1).pdf')).toBe('Webinar Cyber Security');
  });
  it('nama angka saja jadi kosong', () => expect(guessNamaFromFilename('IMG_20260512.jpg')).toBe(''));
});

describe('suggestFromLines', () => {
  it('menangkap penyelenggara, platform, judul', () => {
    const s = suggestFromLines([
      'SERTIFIKAT',
      'Webinar Nasional Keamanan Siber',
      'diselenggarakan oleh Himpunan Mahasiswa Informatika',
      'via Zoom Meeting',
      '12 Mei 2026',
    ]);
    expect(s.penyelenggara[0]).toBe('Himpunan Mahasiswa Informatika');
    expect(s.lokasi).toContain('Daring (Zoom Meeting)');
    expect(s.judul[0]).toBe('Webinar Nasional Keamanan Siber');
    expect(s.dates[0].start).toBe('2026-05-12');
  });
});

describe('computeProgress', () => {
  const base: Entry = {
    id: 'x', createdAt: 0, kategori: 'pkkmb', nama: '', tglMulai: '', tglSelesai: '', lokasi: '', penyelenggara: '',
    jenisLampiran: '', isiVerifikator: true, tanggalSurat: null, kredit: 0.35, status: 'draf', files: [], catatan: '',
  };
  it('memisahkan sah dan menunggu, mengabaikan ditolak', () => {
    const p = computeProgress([
      { ...base, status: 'disetujui' },
      { ...base, id: 'b', kategori: 'mentoring', kredit: 0.5, status: 'diajukan' },
      { ...base, id: 'c', kategori: 'penalaran', kredit: 0.02, status: 'draf' },
      { ...base, id: 'd', kategori: 'penalaran', kredit: null },
      { ...base, id: 'e', status: 'ditolak' },
    ]);
    expect(p.sah).toBe(0.35);
    expect(p.menunggu).toBe(0.52);
    expect(p.total).toBe(0.87);
    expect(p.tanpaNilai).toBe(1);
  });
});

describe('tabel nilai Komponen 3 (pedoman)', () => {
  it('nilai tertinggi adalah 1,5 dan hanya di tingkat internasional', () => {
    expect(NILAI_TERTINGGI).toBe(1.5);
    for (const a of AKTIVITAS) {
      for (const o of a.opsi) if (o.nilai === 1.5) expect(o.tingkat).toBe('Internasional');
    }
  });
  it('nilai contoh sesuai lampiran', () => {
    expect(nilaiOf('pen-lomba', 'Internasional', 'Juara I')).toBe(1.5);
    expect(nilaiOf('pen-lomba', 'Nasional', 'Juara I')).toBe(1.2);
    expect(nilaiOf('org-pengurus', 'Program Studi (Hima)', 'Ketua')).toBe(0.9);
    expect(nilaiOf('org-panitia', 'Program Studi', 'Anggota Panitia')).toBe(0.05);
    expect(nilaiOf('pen-seminar', 'Internasional', 'Pembicara')).toBe(1.5);
    expect(nilaiOf('pen-seminar', 'Kampus', 'Peserta Daring')).toBe(0.05);
    expect(nilaiOf('pen-workshop', 'Regional', 'Peserta Luring')).toBe(0.15);
    expect(nilaiOf('pen-jurnal', 'Nasional Terakreditasi (S5-S6)', 'Anggota')).toBe(0.2);
    expect(nilaiOf('pen-wirausaha', 'Usaha Mandiri', 'Anggota')).toBe(0.05);
    expect(nilaiOf('min-karya', 'Nasional', '')).toBe(1.1);
    expect(nilaiOf('lain-ppk', '', '')).toBe(0.35);
  });
  it('mawapres tidak punya tingkat internasional', () => {
    expect(tingkatOptions(getAktivitas('pen-mawapres')!)).not.toContain('Internasional');
  });
  it('setiap kombinasi tingkat dan peran unik', () => {
    for (const a of AKTIVITAS) {
      const keys = a.opsi.map((o) => `${o.tingkat}|${o.peran}`);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
  it('tebakan dari teks sertifikat', () => {
    const g = guessPilihan('International Poster Design Competition Juara 1', 'penalaran');
    expect(g).toEqual({ aktivitasId: 'pen-lomba', tingkat: 'Internasional', peran: 'Juara I' });
    const w = guessPilihan('Webinar Nasional Keamanan Siber sebagai Peserta', 'penalaran');
    expect(w?.aktivitasId).toBe('pen-seminar');
    expect(w?.tingkat).toBe('Nasional');
    expect(w?.peran).toBe('Peserta Daring');
    expect(peranOptions(getAktivitas('pen-seminar')!, 'Nasional')).toContain('Peserta Daring');
  });
});
