import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from 'pdf-lib';
import { fmtDate, fmtRange, todayISO } from '@/domain/dates';
import type { Entry, Profile } from '@/domain/types';

/**
 * Koordinat diukur dari Formulir SKEM PENS (FM.MHS.PENGAJUANSKEM.2026, rev. 1, 23 Nov. 2025), A4 595.4 x 841.8 pt.
 * Sistem koordinat PDF: titik asal di kiri bawah, y adalah garis dasar teks.
 */
const L = {
  valueX: 184,
  valueRight: 541,
  nama: 588.4,
  nrp: 571.4,
  prodi: 554.1,
  dept: 536.9,
  kegiatan: 492.3,
  tanggal: 475.1,
  lokasi: 457.9,
  penyelenggara: 440.9,
  jenis: 423.7,
  jenisLine2: 409.1,
  verifNama: 364.5,
  verifJabatan: 347.3,
  suratCenter: 288.2,
  suratY: 151.4,
  ttdBox: { x: 238, y: 102, w: 100, h: 44 },
  namaY: 88.2,
  nrpY: 75.2,
  halaman: { x: 446.1, y: 684.8 },
  attach: { x0: 42, x1: 553, y0: 54, y1: 766 },
};

const INK = rgb(0, 0, 0);
const WHITE = rgb(1, 1, 1);

let templatePromise: Promise<ArrayBuffer> | null = null;

function loadTemplate(): Promise<ArrayBuffer> {
  templatePromise ??= fetch(`${import.meta.env.BASE_URL}templates/formulir-skem.pdf`).then((r) => {
    if (!r.ok) throw new Error('Template formulir tidak ditemukan');
    return r.arrayBuffer();
  });
  return templatePromise;
}

function safe(font: PDFFont, text: string): string {
  const set = new Set(font.getCharacterSet());
  let out = '';
  for (const ch of text.replace(/[\r\n\t]+/g, ' ')) {
    const map: Record<string, string> = { '‘': "'", '’': "'", '“': '"', '”': '"', '…': '...', ' ': ' ', '—': '–' };
    const c = map[ch] ?? ch;
    out += set.has(c.codePointAt(0)!) ? c : '?';
  }
  return out;
}

function wrap(font: PDFFont, text: string, size: number, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(t, size) <= maxW || !cur) cur = t;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function ellipsize(font: PDFFont, line: string, size: number, maxW: number): string {
  if (font.widthOfTextAtSize(line, size) <= maxW) return line;
  let s = line;
  while (s.length > 1 && font.widthOfTextAtSize(`${s}...`, size) > maxW) s = s.slice(0, -1);
  return `${s.trimEnd()}...`;
}

export interface FitResult {
  lines: string[];
  size: number;
  truncated: boolean;
}

/** Perkecil huruf sampai muat; kalau masih panjang, pecah jadi beberapa baris; lewat batas dipotong dengan "...". */
export function fitText(font: PDFFont, text: string, maxW: number, maxSize: number, minSize: number, maxLines: number): FitResult {
  const t = safe(font, text).trim();
  for (let size = maxSize; size >= minSize - 0.001; size -= 0.5) {
    const lines = wrap(font, t, size, maxW);
    if (lines.length <= maxLines && lines.every((l) => font.widthOfTextAtSize(l, size) <= maxW)) return { lines, size, truncated: false };
  }
  const lines = wrap(font, t, minSize, maxW);
  const kept = lines.slice(0, maxLines).map((l) => ellipsize(font, l, minSize, maxW));
  if (lines.length > maxLines) kept[kept.length - 1] = ellipsize(font, `${kept[kept.length - 1]} ${lines[maxLines]}`, minSize, maxW);
  return { lines: kept, size: minSize, truncated: true };
}

interface FieldOpts {
  maxSize?: number;
  minSize?: number;
  maxLines?: number;
  /** jarak baris untuk dua baris; null = pakai jarak ringkas di dalam satu sel */
  lineStep?: number | null;
}

function putField(page: PDFPage, font: PDFFont, text: string, baseline: number, o: FieldOpts = {}): void {
  if (!text.trim()) return;
  const { maxSize = 11, minSize = 8, maxLines = 2, lineStep = null } = o;
  const maxW = L.valueRight - L.valueX;
  const fit = fitText(font, text, maxW, maxSize, minSize, maxLines);
  const n = fit.lines.length;
  fit.lines.forEach((line, i) => {
    let y = baseline;
    if (n > 1) {
      if (lineStep) y = baseline - i * lineStep;
      else {
        const step = fit.size * 1.02;
        y = baseline + ((n - 1) / 2) * step - i * step - fit.size * 0.1 + 0.6;
      }
    }
    page.drawText(line, { x: L.valueX, y, size: fit.size, font, color: INK });
  });
}

function center(page: PDFPage, font: PDFFont, text: string, cx: number, y: number, size = 11): void {
  const t = safe(font, text);
  page.drawText(t, { x: cx - font.widthOfTextAtSize(t, size) / 2, y, size, font, color: INK });
}

/** Teks pengisi yang melebihi batas dan terpaksa dipotong, untuk peringatan di antarmuka. */
export function overflowFields(font: PDFFont, entry: Entry, profile: Profile): string[] {
  const maxW = L.valueRight - L.valueX;
  const checks: Array<[string, string, number]> = [
    ['Nama kegiatan', entry.nama, 2],
    ['Lokasi / Platform', entry.lokasi, 2],
    ['Penyelenggara', entry.penyelenggara, 2],
    ['Nama lengkap', profile.nama, 2],
    ['Program studi', profile.prodi, 2],
    ['Departemen', profile.departemen, 2],
  ];
  return checks.filter(([, v, n]) => v && fitText(font, v, maxW, 11, 8, n).truncated).map(([k]) => k);
}

interface AttachItem {
  kind: 'image' | 'pdf';
  image?: Awaited<ReturnType<PDFDocument['embedJpg']>>;
  page?: Awaited<ReturnType<PDFDocument['embedPdf']>>[number];
}

async function prepareAttachments(out: PDFDocument, entry: Entry, getFile: (id: string) => Promise<Blob | undefined>): Promise<AttachItem[]> {
  const items: AttachItem[] = [];
  for (const a of entry.files) {
    const blob = await getFile(a.id);
    if (!blob) continue;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    try {
      if (a.kind === 'pdf') {
        const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const idx = src.getPageIndices().slice(0, 20);
        const pages = await out.embedPdf(src, idx);
        pages.forEach((page) => items.push({ kind: 'pdf', page }));
      } else {
        const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
        items.push({ kind: 'image', image: isPng ? await out.embedPng(bytes) : await out.embedJpg(bytes) });
      }
    } catch {
      // berkas rusak dilewati; antarmuka sudah memperingatkan lewat pratinjau yang kosong
    }
  }
  return items;
}

function drawAttachment(page: PDFPage, item: AttachItem): void {
  const { x0, x1, y0, y1 } = L.attach;
  const boxW = x1 - x0, boxH = y1 - y0;
  const src = item.kind === 'image' ? item.image! : item.page!;
  const w = src.width, h = src.height;
  const s = Math.min(boxW / w, boxH / h);
  const dw = w * s, dh = h * s;
  const x = x0 + (boxW - dw) / 2;
  const y = y1 - dh;
  if (item.kind === 'image') page.drawImage(item.image!, { x, y, width: dw, height: dh });
  else page.drawPage(item.page!, { x, y, width: dw, height: dh });
  page.drawRectangle({ x, y, width: dw, height: dh, borderColor: rgb(0.78, 0.78, 0.78), borderWidth: 0.5 });
}

function fillPageOne(page: PDFPage, font: PDFFont, profile: Profile, entry: Entry, totalPages: number, ttd: Awaited<ReturnType<PDFDocument['embedPng']>> | null): void {
  putField(page, font, profile.nama, L.nama, { maxLines: 1 });
  putField(page, font, profile.nrp, L.nrp, { maxLines: 1 });
  putField(page, font, profile.prodi, L.prodi, { maxLines: 1 });
  putField(page, font, profile.departemen, L.dept, { maxLines: 1 });

  putField(page, font, entry.nama, L.kegiatan);
  putField(page, font, fmtRange(entry.tglMulai, entry.tglSelesai), L.tanggal, { maxLines: 1 });
  putField(page, font, entry.lokasi, L.lokasi);
  putField(page, font, entry.penyelenggara, L.penyelenggara);
  putField(page, font, entry.jenisLampiran, L.jenis, { maxLines: 2, minSize: 9, lineStep: L.jenis - L.jenisLine2 });

  if (entry.isiVerifikator) {
    putField(page, font, profile.verifikator, L.verifNama, { maxLines: 1 });
    putField(page, font, profile.jabatanVerifikator, L.verifJabatan, { maxLines: 1 });
  }

  if (totalPages !== 2) {
    page.drawRectangle({ x: L.halaman.x - 1, y: L.halaman.y - 2.6, width: 62, height: 13, color: WHITE });
    page.drawText(`1 dari ${totalPages}`, { x: L.halaman.x, y: L.halaman.y, size: 11, font, color: INK });
  }

  // Ganti "Surabaya, ………" dan "(Nama Mahasiswa) (NRP Mahasiswa)" dengan isian
  page.drawRectangle({ x: 204, y: L.suratY - 3, width: 168, height: 15, color: WHITE });
  page.drawRectangle({ x: 204, y: L.nrpY - 3.5, width: 168, height: L.namaY - L.nrpY + 15.5, color: WHITE });
  const kota = profile.kota.trim() || 'Surabaya';
  center(page, font, `${kota}, ${fmtDate(entry.tanggalSurat ?? todayISO())}`, L.suratCenter, L.suratY);
  if (ttd) {
    const b = L.ttdBox;
    const s = Math.min(b.w / ttd.width, b.h / ttd.height);
    const dw = ttd.width * s, dh = ttd.height * s;
    page.drawImage(ttd, { x: L.suratCenter - dw / 2, y: b.y + (b.h - dh) / 2, width: dw, height: dh });
  }
  center(page, font, profile.nama, L.suratCenter, L.namaY);
  center(page, font, profile.nrp, L.suratCenter, L.nrpY);
}

export interface BuildOptions {
  profile: Profile;
  entries: Entry[];
  getFile: (id: string) => Promise<Blob | undefined>;
}

/** Bangun satu PDF: tiap kegiatan = halaman formulir + satu halaman lampiran per berkas/halaman bukti. */
export async function buildPdf({ profile, entries, getFile }: BuildOptions): Promise<Uint8Array> {
  const tpl = await PDFDocument.load(await loadTemplate());
  const out = await PDFDocument.create();
  const font = await out.embedFont(StandardFonts.Helvetica);
  const ttd = profile.tandaTangan ? await out.embedPng(profile.tandaTangan).catch(() => null) : null;

  for (const entry of entries) {
    const items = await prepareAttachments(out, entry, getFile);
    const total = 1 + Math.max(1, items.length);
    const [p1] = await out.copyPages(tpl, [0]);
    out.addPage(p1);
    fillPageOne(p1, font, profile, entry, total, ttd);

    if (items.length === 0) {
      const [p2] = await out.copyPages(tpl, [1]);
      out.addPage(p2);
    } else {
      for (const item of items) {
        const [p2] = await out.copyPages(tpl, [1]);
        out.addPage(p2);
        drawAttachment(p2, item);
      }
    }
  }
  out.setTitle(entries.length === 1 ? `Formulir SKEM - ${entries[0].nama || 'Kegiatan'}` : `Formulir SKEM (${entries.length} kegiatan)`);
  out.setProducer('Skemify');
  out.setCreator('Skemify');
  return out.save();
}

/** Ukur kolom yang terpotong tanpa membangun PDF penuh. */
export async function measureOverflow(entry: Entry, profile: Profile): Promise<string[]> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  return overflowFields(font, entry, profile);
}

export function suggestedFilename(profile: Profile, entry: Entry): string {
  const slug = (s: string) => s.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 48);
  return `SKEM_${slug(profile.nrp) || 'NRP'}_${slug(entry.nama) || 'kegiatan'}.pdf`;
}
