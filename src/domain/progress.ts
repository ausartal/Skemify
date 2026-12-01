import { KOMPONEN_INFO, TARGET_SKEM, getCatalog } from './catalog';
import type { Entry } from './types';

export interface KomponenSum {
  komponen: 1 | 2 | 3;
  sah: number;
  menunggu: number;
  target: number | null;
}

export interface Progress {
  sah: number;
  menunggu: number;
  total: number;
  target: number;
  tanpaNilai: number;
  komponen: KomponenSum[];
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Disetujui dihitung "sah"; draf sampai diajukan dihitung "menunggu"; ditolak tidak dihitung. */
export function computeProgress(entries: Entry[]): Progress {
  const komponen: KomponenSum[] = ([1, 2, 3] as const).map((k) => ({
    komponen: k,
    sah: 0,
    menunggu: 0,
    target: KOMPONEN_INFO[k].target,
  }));
  let tanpaNilai = 0;
  for (const e of entries) {
    if (e.status === 'ditolak') continue;
    if (e.kredit == null) {
      tanpaNilai++;
      continue;
    }
    const k = komponen[getCatalog(e.kategori).komponen - 1];
    if (e.status === 'disetujui') k.sah += e.kredit;
    else k.menunggu += e.kredit;
  }
  komponen.forEach((k) => {
    k.sah = round(k.sah);
    k.menunggu = round(k.menunggu);
  });
  const sah = round(komponen.reduce((a, k) => a + k.sah, 0));
  const menunggu = round(komponen.reduce((a, k) => a + k.menunggu, 0));
  return { sah, menunggu, total: round(sah + menunggu), target: TARGET_SKEM, tanpaNilai, komponen };
}

export function fmtKredit(n: number): string {
  // satu desimal minimal, mengikuti penulisan pedoman: 1,0 / 0,35 / 0,05
  return n.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 3 });
}
