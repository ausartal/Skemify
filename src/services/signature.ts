const MAX_WIDTH = 600;
const PAD = 6;

/** Potong ruang kosong di sekitar goresan dan hasilkan PNG transparan. Null kalau kanvas kosong. */
function cropToPng(source: HTMLCanvasElement): string | null {
  const ctx = source.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const { width, height } = source;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  const x0 = Math.max(0, minX - PAD), y0 = Math.max(0, minY - PAD);
  const w = Math.min(width, maxX + PAD) - x0, h = Math.min(height, maxY + PAD) - y0;
  const scale = Math.min(1, MAX_WIDTH / w);
  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(w * scale));
  out.height = Math.max(1, Math.round(h * scale));
  out.getContext('2d')?.drawImage(source, x0, y0, w, h, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

export function signatureFromCanvas(canvas: HTMLCanvasElement): string | null {
  return cropToPng(canvas);
}

/**
 * Foto tanda tangan di kertas: tentukan warna kertas dari piksel paling terang, ubah kertas menjadi transparan
 * dan pertahankan tintanya, lalu potong. Hasilnya bisa ditempel di atas formulir tanpa kotak putih.
 */
export async function signatureFromImage(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bmp.width * scale));
  canvas.height = Math.max(1, Math.round(bmp.height * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas tidak tersedia');
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const lum = (i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) hist[Math.round(lum(i))]++;
  const total = d.length / 4;
  let acc = 0, paper = 255;
  for (let v = 255; v >= 0; v--) {
    acc += hist[v];
    if (acc >= total * 0.5) {
      paper = v;
      break;
    }
  }
  for (let i = 0; i < d.length; i += 4) {
    const diff = paper - lum(i);
    const alpha = Math.min(1, Math.max(0, (diff - 22) / 70));
    d[i] = 16;
    d[i + 1] = 24;
    d[i + 2] = 43;
    d[i + 3] = Math.round(alpha * 255);
  }
  ctx.putImageData(img, 0, 0);
  const png = cropToPng(canvas);
  if (!png) throw new Error('Tanda tangan tidak terdeteksi di gambar. Pakai foto dengan tinta gelap di kertas terang.');
  return png;
}
