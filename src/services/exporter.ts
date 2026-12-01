import { zipSync } from 'fflate';
import type { Entry, Profile } from '@/domain/types';
import { downloadBlob } from './backup';
import { getFile } from './files';
import { buildPdf, suggestedFilename } from './pdfFill';

const asBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });

export const build = (profile: Profile, entries: Entry[]) => buildPdf({ profile, entries, getFile });

/** Semua kegiatan dalam satu PDF, urut sesuai daftar, supaya bisa dicetak dan dimintakan TTD sekali jalan. */
export async function exportMerged(profile: Profile, entries: Entry[]): Promise<void> {
  const bytes = await build(profile, entries);
  const stamp = new Date().toISOString().slice(0, 10);
  downloadBlob(asBlob(bytes), `SKEM_${profile.nrp || 'NRP'}_${entries.length}-kegiatan_${stamp}.pdf`);
}

export async function exportSingle(profile: Profile, entry: Entry): Promise<void> {
  downloadBlob(asBlob(await build(profile, [entry])), suggestedFilename(profile, entry));
}

/** Satu PDF per kegiatan dalam ZIP, sesuai kebutuhan unggah satu pengajuan per kegiatan di pens.id/skem-daftar. */
export async function exportZip(profile: Profile, entries: Entry[]): Promise<void> {
  const files: Record<string, Uint8Array> = {};
  const used = new Set<string>();
  for (const entry of entries) {
    let name = suggestedFilename(profile, entry);
    for (let n = 2; used.has(name); n++) name = name.replace(/(-\d+)?\.pdf$/, `-${n}.pdf`);
    used.add(name);
    files[name] = await build(profile, [entry]);
  }
  const zip = zipSync(files, { level: 0 });
  downloadBlob(new Blob([zip as BlobPart], { type: 'application/zip' }), `SKEM_${profile.nrp || 'NRP'}_${entries.length}-kegiatan.zip`);
}
