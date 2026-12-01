import type { AppData } from '@/domain/types';
import { getFile, putFile } from './files';

interface BackupFile {
  app: 'skemify';
  version: 1;
  exportedAt: string;
  data: AppData;
  files: Record<string, { type: string; base64: string }>;
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] ?? '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

function fromBase64(base64: string, type: string): Blob {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}

/** Cadangan satu berkas JSON berisi profil, kegiatan, dan seluruh bukti, karena data hanya tersimpan di browser. */
export async function exportBackup(data: AppData): Promise<Blob> {
  const files: BackupFile['files'] = {};
  for (const entry of data.entries) {
    for (const f of entry.files) {
      const blob = await getFile(f.id);
      if (blob) files[f.id] = { type: blob.type, base64: await toBase64(blob) };
    }
  }
  const payload: BackupFile = { app: 'skemify', version: 1, exportedAt: new Date().toISOString(), data, files };
  return new Blob([JSON.stringify(payload)], { type: 'application/json' });
}

export async function importBackup(file: File): Promise<AppData> {
  let parsed: BackupFile;
  try {
    parsed = JSON.parse(await file.text()) as BackupFile;
  } catch {
    throw new Error('Berkas cadangan tidak bisa dibaca.');
  }
  if (parsed.app !== 'skemify' || !parsed.data || !Array.isArray(parsed.data.entries)) {
    throw new Error('Ini bukan berkas cadangan Skemify.');
  }
  for (const [id, f] of Object.entries(parsed.files ?? {})) {
    await putFile(id, fromBase64(f.base64, f.type));
  }
  return parsed.data;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
