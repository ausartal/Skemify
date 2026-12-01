import { getCatalog, guessKategori } from '@/domain/catalog';
import { newEntry } from '@/domain/entry';
import { guessPilihan, nilaiOf, getAktivitas, type Bidang } from '@/domain/nilai';
import { guessNamaFromFilename, suggestFromLines, type TextSuggestion } from '@/domain/guess';
import type { Entry, Profile } from '@/domain/types';
import { getFile, kindOf, storeFile } from './files';
import { extractPdfLines } from './pdfjs';

const cache = new Map<string, TextSuggestion>();

/** Saran isian dari lapisan teks PDF bukti. Gambar tidak dibaca (tanpa OCR). Hasil di-cache per berkas. */
export async function suggestionsForFile(fileId: string): Promise<TextSuggestion | null> {
  const hit = cache.get(fileId);
  if (hit) return hit;
  const blob = await getFile(fileId);
  if (!blob || blob.type !== 'application/pdf') return null;
  try {
    const s = suggestFromLines(await extractPdfLines(blob));
    cache.set(fileId, s);
    return s;
  } catch {
    return null;
  }
}

/** Satu tanggal/rentang saja yang dianggap yakin; kalau ada beberapa, biarkan pengguna memilih. */
function confidentDate(s: TextSuggestion): { start: string; end: string } | null {
  const distinct = new Map(s.dates.map((d) => [`${d.start}|${d.end}`, d]));
  if (distinct.size !== 1) return null;
  const only = [...distinct.values()][0];
  return { start: only.start, end: only.end };
}

export interface IntakeResult {
  entries: Entry[];
  errors: string[];
}

/** Buat satu kegiatan per berkas bukti, isi otomatis yang bisa ditebak dari nama berkas dan teks PDF. */
export async function entriesFromFiles(files: File[], profile: Profile): Promise<IntakeResult> {
  const entries: Entry[] = [];
  const errors: string[] = [];

  for (const file of files) {
    if (!kindOf(file)) {
      errors.push(`"${file.name}" bukan PDF atau gambar.`);
      continue;
    }
    try {
      const stored = await storeFile(file);
      const sug = stored.attachment.kind === 'pdf' ? await suggestionsForFile(stored.attachment.id) : null;
      const fromName = guessNamaFromFilename(file.name);
      // hanya nama berkas dan baris judul; baris lain memuat nama penyelenggara yang menyesatkan tebakan
      const kategori = guessKategori(`${file.name} ${sug?.judul.join(' ') ?? ''}`) ?? 'penalaran';
      const date = sug ? confidentDate(sug) : null;
      const entry = newEntry(kategori, profile, {
        files: [stored.attachment],
        tglMulai: date?.start ?? '',
        tglSelesai: date?.end ?? '',
      });
      const isK3 = getCatalog(kategori).komponen === 3;
      const pilihan = isK3 ? guessPilihan(`${file.name} ${sug?.judul.join(' ') ?? ''}`, kategori as Bidang, `${file.name} ${sug?.lines.join(' ') ?? ''}`) : null;
      if (pilihan) {
        const akt = getAktivitas(pilihan.aktivitasId);
        Object.assign(entry, pilihan, { kredit: nilaiOf(pilihan.aktivitasId, pilihan.tingkat, pilihan.peran) });
        if (akt) entry.jenisLampiran = akt.lampiran[0];
      }
      entry.nama = fromName || sug?.judul[0] || entry.nama;
      entry.penyelenggara = entry.penyelenggara || sug?.penyelenggara[0] || '';
      entry.lokasi = sug?.lokasi[0] ?? '';
      entries.push(entry);
    } catch (err) {
      errors.push(err instanceof Error ? err.message : `Gagal membaca "${file.name}".`);
    }
  }
  return { entries, errors };
}
