import { del, get, set } from 'idb-keyval';
import type { Attachment } from '@/domain/types';

const key = (id: string) => `skemify:file:${id}`;

export const uid = () => crypto.randomUUID();

export async function putFile(id: string, blob: Blob): Promise<void> {
  await set(key(id), blob);
}

export async function getFile(id: string): Promise<Blob | undefined> {
  return get<Blob>(key(id));
}

export async function delFile(id: string): Promise<void> {
  await del(key(id));
}

const MAX_SIDE = 2400;

/** Ubah gambar apa pun yang bisa dibaca browser menjadi JPEG berlatar putih, supaya pasti bisa disematkan ke PDF. */
async function normalizeImage(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal mengonversi gambar'))), 'image/jpeg', 0.9),
  );
}

export function kindOf(file: File): 'pdf' | 'image' | null {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf';
  if (file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|jfif)$/i.test(file.name)) return 'image';
  return null;
}

export interface StoredFile {
  attachment: Attachment;
  blob: Blob;
}

/** Simpan satu berkas bukti ke IndexedDB. Melempar error bila format tidak didukung. */
export async function storeFile(file: File): Promise<StoredFile> {
  const kind = kindOf(file);
  if (!kind) throw new Error(`Format "${file.name}" tidak didukung. Pakai PDF, JPG, PNG, atau WebP.`);
  let blob: Blob = file;
  if (kind === 'image') {
    try {
      blob = await normalizeImage(file);
    } catch {
      throw new Error(`"${file.name}" tidak bisa dibaca sebagai gambar. HEIC belum didukung browser, ekspor dulu ke JPG.`);
    }
  }
  const id = uid();
  await putFile(id, blob);
  return { attachment: { id, name: file.name, kind, size: blob.size }, blob };
}
