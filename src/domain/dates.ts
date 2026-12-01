export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const pad = (n: number) => String(n).padStart(2, '0');

export function toISO(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

export function parseISO(iso: string): { y: number; m: number; d: number } | null {
  const mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!mt) return null;
  const y = +mt[1], m = +mt[2], d = +mt[3];
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return { y, m, d };
}

export function todayISO(): string {
  const n = new Date();
  return toISO(n.getFullYear(), n.getMonth() + 1, n.getDate());
}

export function fmtDate(iso: string): string {
  const p = parseISO(iso);
  return p ? `${p.d} ${BULAN[p.m - 1]} ${p.y}` : '';
}

/** Format resmi contoh pedoman: "12 Mei 2026", "10 – 14 Mei 2026", "28 Mei – 2 Juni 2026" */
export function fmtRange(start: string, end: string): string {
  const a = parseISO(start);
  if (!a) return '';
  const b = end ? parseISO(end) : null;
  if (!b || end === start) return fmtDate(start);
  if (a.y === b.y && a.m === b.m) return `${a.d} – ${b.d} ${BULAN[a.m - 1]} ${a.y}`;
  if (a.y === b.y) return `${a.d} ${BULAN[a.m - 1]} – ${b.d} ${BULAN[b.m - 1]} ${a.y}`;
  return `${fmtDate(start)} – ${fmtDate(end)}`;
}

export function addYears(iso: string, n: number): string {
  const p = parseISO(iso);
  if (!p) return '';
  const d = new Date(p.y + n, p.m - 1, p.d);
  // 29 Feb jatuh ke 1 Maret di tahun non-kabisat; mundurkan ke 28 Feb
  if (d.getMonth() !== p.m - 1) d.setDate(0);
  return toISO(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function daysBetween(fromISO: string, toISOStr: string): number {
  const a = parseISO(fromISO), b = parseISO(toISOStr);
  if (!a || !b) return 0;
  const A = Date.UTC(a.y, a.m - 1, a.d), B = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((B - A) / 86400000);
}

/** Tanggal penetapan pedoman (SK Direktur, 2 Juni 2026). Kegiatan sebelum tanggal ini tidak dibatasi 1 tahun. */
export const PEDOMAN_BERLAKU = '2026-06-02';

export interface Deadline {
  batas: string;
  sisaHari: number;
  /** bebas: ketentuan peralihan, kegiatan sebelum pedoman ditetapkan tidak dibatasi 1 tahun */
  state: 'aman' | 'dekat' | 'lewat' | 'bebas';
}

/**
 * Pengajuan maksimal 1 tahun ke belakang (Pedoman SKEM, Mekanisme Umum no. 4).
 * Ketentuan Peralihan no. 2: kegiatan sebelum 2 Juni 2026 tetap dapat diajukan tanpa batas 1 tahun.
 */
export function deadlineOf(tglMulai: string, tglSelesai: string, today = todayISO()): Deadline | null {
  const dasar = tglSelesai || tglMulai;
  if (!parseISO(dasar)) return null;
  const batas = addYears(dasar, 1);
  const sisaHari = daysBetween(today, batas);
  if (dasar < PEDOMAN_BERLAKU) return { batas, sisaHari, state: 'bebas' };
  return { batas, sisaHari, state: sisaHari < 0 ? 'lewat' : sisaHari <= 30 ? 'dekat' : 'aman' };
}
