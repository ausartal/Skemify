/** Teks isian nilai kredit: hanya angka dan satu pemisah desimal. Titik atau koma sama-sama diterima, ditampilkan sebagai koma. */
export function sanitizeKredit(raw: string): string {
  let out = '';
  let sep = false;
  for (const ch of raw) {
    if (ch >= '0' && ch <= '9') out += ch;
    else if ((ch === ',' || ch === '.') && !sep) {
      sep = true;
      out += ',';
    }
  }
  return out.slice(0, 8);
}

/** Nilai angka dari teks isian. Kosong atau hanya pemisah dianggap belum diisi. */
export function kreditFromText(text: string): number | null {
  const t = text.replace(',', '.').trim();
  if (t === '' || t === '.') return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function kreditToText(value: number | null | undefined): string {
  return value == null ? '' : String(value).replace('.', ',');
}
