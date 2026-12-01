import { entriesFromFiles } from '@/services/intake';
import { exportMerged, exportZip } from '@/services/exporter';
import { exportBackup, downloadBlob, importBackup } from '@/services/backup';
import { actions, getState, notify } from './store';

/** Buat satu kegiatan per berkas dan langsung buka yang pertama. */
export async function importFiles(files: File[]): Promise<void> {
  if (files.length === 0) return;
  notify(`Membaca ${files.length} berkas...`);
  const { entries, errors } = await entriesFromFiles(files, getState().profile);
  actions.addEntries(entries);
  if (entries.length > 0) notify(`${entries.length} formulir dibuat. Periksa isiannya satu per satu.`);
  if (errors.length > 0) notify(errors[0], 'error');
}

function byIds(ids: string[]) {
  const set = new Set(ids);
  return getState().entries.filter((e) => set.has(e.id));
}

function markPrinted(ids: string[]): void {
  const draft = byIds(ids).filter((e) => e.status === 'draf').map((e) => e.id);
  if (draft.length) actions.bulkUpdate(draft, { status: 'dicetak' });
}

export async function exportMergedFor(ids: string[]): Promise<void> {
  try {
    await exportMerged(getState().profile, byIds(ids));
    markPrinted(ids);
  } catch (e) {
    notify(e instanceof Error ? e.message : 'Gagal membuat PDF', 'error');
  }
}

export async function exportZipFor(ids: string[]): Promise<void> {
  try {
    await exportZip(getState().profile, byIds(ids));
    markPrinted(ids);
  } catch (e) {
    notify(e instanceof Error ? e.message : 'Gagal membuat ZIP', 'error');
  }
}

export async function backupNow(): Promise<void> {
  const { profile, entries } = getState();
  downloadBlob(await exportBackup({ profile, entries }), `skemify-cadangan-${new Date().toISOString().slice(0, 10)}.json`);
}

export async function restoreFrom(file: File): Promise<void> {
  try {
    actions.replaceAll(await importBackup(file));
    notify('Cadangan dipulihkan');
  } catch (e) {
    notify(e instanceof Error ? e.message : 'Gagal memulihkan cadangan', 'error');
  }
}
