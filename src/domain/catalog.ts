/** Kegiatan dan nilai kredit mengacu pada Sosialisasi SKEM PENS 2026 (angkatan 2024 dan setelahnya, program reguler). */
export interface CatalogItem {
  id: string;
  komponen: 1 | 2 | 3;
  label: string;
  hint: string;
  nama: string;
  kredit: number | null;
  penyelenggara?: string;
  jenisLampiran?: string;
  /** kata kunci untuk menebak kategori dari nama berkas / teks sertifikat */
  kata?: RegExp;
}

export const KAMPUS = 'Politeknik Elektronika Negeri Surabaya';

export const CATALOG: CatalogItem[] = [
  { id: 'pkkmb', komponen: 1, label: 'PKKMB', hint: 'Interpersonal & Manajerial', nama: 'PKKMB', kredit: 0.35, penyelenggara: KAMPUS, jenisLampiran: 'Sertifikat', kata: /pkkmb/i },
  { id: 'opp', komponen: 1, label: 'OPP', hint: 'Interpersonal & Manajerial', nama: 'OPP', kredit: 0.2, penyelenggara: KAMPUS, jenisLampiran: 'Sertifikat', kata: /\bopp\b/i },
  { id: 'lkmm-pratd', komponen: 1, label: 'LKMM Pra-TD', hint: 'Interpersonal & Manajerial', nama: 'LKMM Pra-TD', kredit: 0.3, jenisLampiran: 'Sertifikat', kata: /lkmm[\s_-]*pra/i },
  { id: 'lkmm-td', komponen: 1, label: 'LKMM TD', hint: 'Interpersonal & Manajerial', nama: 'LKMM TD', kredit: 0.4, jenisLampiran: 'Sertifikat', kata: /lkmm[\s_-]*td/i },
  { id: 'mentoring', komponen: 2, label: 'Mentoring Keagamaan', hint: 'Spiritual', nama: 'Mentoring Keagamaan', kredit: 0.5, jenisLampiran: 'Sertifikat', kata: /mentoring/i },
  { id: 'organisasi', komponen: 3, label: 'Organisasi & Kepemimpinan', hint: 'Pengurus organisasi, panitia kegiatan, pelatihan LKMM', nama: '', kredit: null, jenisLampiran: 'Sertifikat', kata: /\b(hima|bem|ukm|bso|panitia|kepanitiaan|pengurus|kepengurusan|himpunan|lkmm[ _-]*(?:lanjut|menengah))\b/i },
  { id: 'penalaran', komponen: 3, label: 'Penalaran, Kreativitas & Kewirausahaan', hint: 'Lomba karya ilmiah/inovatif, seminar, workshop, jurnal, paten, wirausaha', nama: '', kredit: null, jenisLampiran: 'Sertifikat', kata: /\b(webinar|seminar|workshop|pelatihan|talkshow|lomba|kompetisi|kontes|juara|hackathon|pkm|jurnal|konferensi|paten|hak cipta|karya ilmiah|wirausaha|bootcamp|training|mawapres)\b/i },
  { id: 'minat-bakat', komponen: 3, label: 'Minat & Bakat', hint: 'Prestasi olahraga, seni, kerohanian, pelatih, karya seni', nama: '', kredit: null, jenisLampiran: 'Sertifikat', kata: /\b(olahraga|olah raga|futsal|basket|voli|badminton|renang|catur|seni|musik|tari|paduan suara|kerohanian|mtq|turnamen|kejuaraan|konser|pameran)\b/i },
  { id: 'lainnya', komponen: 3, label: 'Lainnya', hint: 'Upacara bendera, Tim PPK, pemandu LKMM, asisten lab, mentor keagamaan', nama: '', kredit: null, jenisLampiran: 'Sertifikat', kata: /\b(asisten|upacara|laboratorium|ppk|pemandu|mentor)\b/i },
];

export const KOMPONEN_INFO: Record<1 | 2 | 3, { nama: string; target: number | null }> = {
  1: { nama: 'Interpersonal & Manajerial', target: 1.25 },
  2: { nama: 'Spiritual', target: 0.5 },
  3: { nama: 'Minat, Bakat, Organisasi & Kompetisi', target: null },
};

export const TARGET_SKEM = 3;

export function getCatalog(id: string): CatalogItem {
  return CATALOG.find((c) => c.id === id) ?? CATALOG[CATALOG.length - 1];
}

/** Urutan pengecekan tebakan kategori. Kata organisasi sering muncul di nama penyelenggara, jadi dicek paling akhir. */
const GUESS_ORDER = ['pkkmb', 'opp', 'lkmm-pratd', 'lkmm-td', 'mentoring', 'minat-bakat', 'penalaran', 'organisasi', 'lainnya'];

export function guessKategori(text: string): string | null {
  for (const id of GUESS_ORDER) {
    const c = CATALOG.find((x) => x.id === id);
    if (c?.kata?.test(text)) return c.id;
  }
  return null;
}

export const LINK = {
  daftar: 'https://pens.id/skem-daftar',
  monitor: 'https://pens.id/skem-monitor',
  form: 'https://pens.id/skem-form',
  pedoman: 'https://pens.id/skem-pedoman',
};
