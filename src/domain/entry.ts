import { getCatalog } from './catalog';
import { fmtRange } from './dates';
import type { Entry, Profile } from './types';

export function newEntry(kategori: string, profile: Profile, overrides: Partial<Entry> = {}): Entry {
  const cat = getCatalog(kategori);
  return {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    kategori: cat.id,
    nama: cat.nama,
    tglMulai: '',
    tglSelesai: '',
    lokasi: '',
    penyelenggara: cat.penyelenggara ?? '',
    jenisLampiran: cat.jenisLampiran ?? 'Sertifikat',
    isiVerifikator: Boolean(profile.verifikator),
    tanggalSurat: null,
    kredit: cat.kredit,
    status: 'draf',
    files: [],
    catatan: '',
    ...overrides,
  };
}

export function profileMissing(p: Profile): string[] {
  const missing: string[] = [];
  if (!p.nama.trim()) missing.push('Nama lengkap');
  if (!p.nrp.trim()) missing.push('NRP');
  if (!p.prodi.trim()) missing.push('Program studi');
  if (!p.departemen.trim()) missing.push('Departemen');
  return missing;
}

/** Kolom wajib di formulir yang belum terisi (tidak termasuk identitas, itu dicek lewat profileMissing). */
export function entryMissing(e: Entry): string[] {
  const missing: string[] = [];
  if (!e.nama.trim()) missing.push('Nama kegiatan');
  if (!e.tglMulai) missing.push('Tanggal kegiatan');
  if (!e.lokasi.trim()) missing.push('Lokasi / platform');
  if (!e.penyelenggara.trim()) missing.push('Penyelenggara');
  if (!e.jenisLampiran.trim()) missing.push('Jenis lampiran');
  if (e.files.length === 0) missing.push('Berkas bukti');
  return missing;
}

export function entryTitle(e: Entry): string {
  return e.nama.trim() || getCatalog(e.kategori).label;
}

export function entrySubtitle(e: Entry): string {
  return [fmtRange(e.tglMulai, e.tglSelesai), e.penyelenggara.trim()].filter(Boolean).join(' · ');
}

export interface History {
  nama: string[];
  lokasi: string[];
  penyelenggara: string[];
  jenisLampiran: string[];
}

/** Nilai yang pernah diketik, terbanyak lebih dulu, untuk saran isian cepat. */
export function collectHistory(entries: Entry[]): History {
  const rank = (pick: (e: Entry) => string) => {
    const count = new Map<string, number>();
    for (const e of entries) {
      const v = pick(e).trim();
      if (v) count.set(v, (count.get(v) ?? 0) + 1);
    }
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
  };
  return {
    nama: rank((e) => e.nama),
    lokasi: rank((e) => e.lokasi),
    penyelenggara: rank((e) => e.penyelenggara),
    jenisLampiran: rank((e) => e.jenisLampiran),
  };
}
