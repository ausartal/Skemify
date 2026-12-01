type PdfJs = typeof import('pdfjs-dist');

let loader: Promise<PdfJs> | null = null;

/** pdf.js dimuat malas karena ukurannya besar dan baru dipakai setelah ada berkas atau pratinjau. */
export function loadPdfjs(): Promise<PdfJs> {
  loader ??= (async () => {
    const [lib, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  })();
  return loader;
}

/** Baca lapisan teks PDF (bukan OCR). Mengembalikan baris-baris teks halaman awal, urut dari atas ke bawah. */
export async function extractPdfLines(blob: Blob, maxPages = 2): Promise<string[]> {
  const pdfjs = await loadPdfjs();
  const data = new Uint8Array(await blob.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  const doc = await task.promise;
  const lines: string[] = [];
  try {
    const n = Math.min(doc.numPages, maxPages);
    for (let p = 1; p <= n; p++) {
      const page = await doc.getPage(p);
      const content = await page.getTextContent();
      const rows = new Map<number, Array<{ x: number; s: string }>>();
      for (const item of content.items) {
        if (!('str' in item) || !item.str.trim()) continue;
        const y = Math.round(item.transform[5] / 3);
        const row = rows.get(y) ?? [];
        row.push({ x: item.transform[4], s: item.str });
        rows.set(y, row);
      }
      [...rows.entries()]
        .sort((a, b) => b[0] - a[0])
        .forEach(([, row]) => lines.push(row.sort((a, b) => a.x - b.x).map((r) => r.s).join(' ').replace(/\s{2,}/g, ' ').trim()));
    }
  } finally {
    await task.destroy();
  }
  return lines;
}
