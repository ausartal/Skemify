import { toISO } from './dates';

const BULAN_MAP: Record<string, number> = {
  januari: 1, jan: 1, january: 1,
  februari: 2, feb: 2, february: 2, pebruari: 2,
  maret: 3, mar: 3, march: 3,
  april: 4, apr: 4,
  mei: 5, may: 5,
  juni: 6, jun: 6, june: 6,
  juli: 7, jul: 7, july: 7,
  agustus: 8, agu: 8, agt: 8, agus: 8, aug: 8, august: 8,
  september: 9, sep: 9, sept: 9,
  oktober: 10, okt: 10, oct: 10, october: 10,
  november: 11, nov: 11, nopember: 11,
  desember: 12, des: 12, dec: 12, december: 12,
};

const MONTH_RE = Object.keys(BULAN_MAP)
  .sort((a, b) => b.length - a.length)
  .join('|');

const SEP = String.raw`(?:-|–|—|s\/d|s\.d\.?|sd|sampai(?:\s+dengan)?|hingga|&|dan)`;

const RE_RANGE = new RegExp(
  String.raw`(\d{1,2})(?:\s*(${MONTH_RE})\.?)?(?:\s+(\d{4}))?\s*${SEP}\s*(\d{1,2})\s*(${MONTH_RE})\.?\s+(\d{4})`,
  'gi',
);
const RE_SINGLE = new RegExp(String.raw`(\d{1,2})\s*(${MONTH_RE})\.?\s+(\d{4})`, 'gi');
const RE_EN = new RegExp(String.raw`(${MONTH_RE})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})`, 'gi');
const RE_NUM = /(\d{1,2})[/.](\d{1,2})[/.](\d{4})/g;
const RE_ISO = /(\d{4})-(\d{2})-(\d{2})/g;

export interface DateHit {
  start: string;
  end: string;
  raw: string;
  index: number;
}

function valid(y: number, m: number, d: number): boolean {
  if (y < 2000 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(y, m - 1, d);
  return dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** Cari tanggal atau rentang tanggal di teks bebas (Indonesia dan Inggris), urut sesuai kemunculan. */
export function findDates(text: string): DateHit[] {
  const hits: DateHit[] = [];
  const taken: Array<[number, number]> = [];
  const free = (i: number, len: number) => !taken.some(([a, b]) => i < b && i + len > a);
  const add = (i: number, raw: string, start: string, end: string) => {
    taken.push([i, i + raw.length]);
    hits.push({ start, end, raw: raw.trim(), index: i });
  };

  for (const m of text.matchAll(RE_RANGE)) {
    const d1 = +m[1], d2 = +m[4];
    const m2 = BULAN_MAP[m[5].toLowerCase()];
    const m1 = m[2] ? BULAN_MAP[m[2].toLowerCase()] : m2;
    const y2 = +m[6];
    const y1 = m[3] ? +m[3] : y2;
    if (!valid(y1, m1, d1) || !valid(y2, m2, d2)) continue;
    const a = toISO(y1, m1, d1), b = toISO(y2, m2, d2);
    if (b <= a || !free(m.index, m[0].length)) continue;
    add(m.index, m[0], a, b);
  }
  for (const m of text.matchAll(RE_SINGLE)) {
    const y = +m[3], mo = BULAN_MAP[m[2].toLowerCase()], d = +m[1];
    if (!valid(y, mo, d) || !free(m.index, m[0].length)) continue;
    add(m.index, m[0], toISO(y, mo, d), '');
  }
  for (const m of text.matchAll(RE_EN)) {
    const y = +m[3], mo = BULAN_MAP[m[1].toLowerCase()], d = +m[2];
    if (!valid(y, mo, d) || !free(m.index, m[0].length)) continue;
    add(m.index, m[0], toISO(y, mo, d), '');
  }
  for (const m of text.matchAll(RE_ISO)) {
    const y = +m[1], mo = +m[2], d = +m[3];
    if (!valid(y, mo, d) || !free(m.index, m[0].length)) continue;
    add(m.index, m[0], toISO(y, mo, d), '');
  }
  for (const m of text.matchAll(RE_NUM)) {
    const d = +m[1], mo = +m[2], y = +m[3];
    if (!valid(y, mo, d) || !free(m.index, m[0].length)) continue;
    add(m.index, m[0], toISO(y, mo, d), '');
  }
  return hits.sort((a, b) => a.index - b.index);
}

const NOISE = /\b(sertifikat|certificate|e-?certificate|scan|scanned|salinan|copy|final|revisi|img|dsc|whatsapp|image|screenshot|pdf)\b/gi;

/** Tebak nama kegiatan dari nama berkas: buang ekstensi, pemisah, dan kata umum. */
export function guessNamaFromFilename(filename: string): string {
  let s = filename.replace(/\.[a-z0-9]{2,5}$/i, '');
  s = s.replace(/[_]+/g, ' ').replace(/%20/g, ' ');
  s = s.replace(NOISE, ' ');
  s = s.replace(/\(\d+\)/g, ' ').replace(/\s*-\s*/g, ' - ');
  s = s.replace(/\s{2,}/g, ' ').replace(/^[\s-]+|[\s-]+$/g, '');
  if (/^[\d\s-]*$/.test(s)) return '';
  return s;
}

export interface TextSuggestion {
  dates: DateHit[];
  penyelenggara: string[];
  lokasi: string[];
  /** baris teks yang kemungkinan berisi judul kegiatan */
  judul: string[];
  /** seluruh baris, untuk dipilih manual */
  lines: string[];
}

const PLATFORM = [
  [/zoom/i, 'Zoom Meeting'],
  [/google\s*meet|gmeet/i, 'Google Meet'],
  [/microsoft\s*teams|ms\s*teams/i, 'Microsoft Teams'],
  [/youtube/i, 'YouTube Live'],
  [/webex/i, 'Cisco Webex'],
] as const;

const KATA_JUDUL = /(webinar|seminar|workshop|pelatihan|lomba|kompetisi|kejuaraan|kepanitiaan|bootcamp|talkshow|training|kuliah umum|sosialisasi|festival|kongres|konferensi|lokakarya|olimpiade|hackathon)/i;

function clean(s: string): string {
  return s.replace(/\s{2,}/g, ' ').replace(/^[\s:;,.\-–]+|[\s:;,.\-–]+$/g, '').trim();
}

/** Ekstrak saran isian dari baris teks sertifikat (lapisan teks PDF atau teks yang ditempel). */
export function suggestFromLines(rawLines: string[]): TextSuggestion {
  const lines = rawLines.map(clean).filter((l) => l.length >= 3 && l.length <= 160);
  const text = lines.join('\n');
  const penyelenggara = new Set<string>();
  const lokasi = new Set<string>();
  const judul = new Set<string>();

  for (const line of lines) {
    const org = /(?:diselenggarakan|dilaksanakan|diadakan|dipersembahkan|organized|hosted|presented)\s+(?:oleh|by)\s*:?\s*(.{3,100})/i.exec(line);
    if (org) penyelenggara.add(clean(org[1]));
    const org2 = /^(?:penyelenggara|organizer)\s*:\s*(.{3,100})/i.exec(line);
    if (org2) penyelenggara.add(clean(org2[1]));
    const loc = /^(?:tempat|lokasi|venue|location|platform)\s*:\s*(.{3,100})/i.exec(line);
    if (loc) lokasi.add(clean(loc[1]));
    if (KATA_JUDUL.test(line) && !/^(?:telah|yang|dengan|atas|sebagai|pada|diberikan|this|has)\b/i.test(line)) judul.add(line);
  }
  for (const [re, nama] of PLATFORM) {
    if (re.test(text)) lokasi.add(`Daring (${nama})`);
  }
  if (/\b(daring|online|virtual)\b/i.test(text) && ![...lokasi].some((l) => /daring/i.test(l))) lokasi.add('Daring');

  return {
    dates: findDates(text),
    penyelenggara: [...penyelenggara].slice(0, 4),
    lokasi: [...lokasi].slice(0, 4),
    judul: [...judul].slice(0, 6),
    lines: lines.slice(0, 60),
  };
}
