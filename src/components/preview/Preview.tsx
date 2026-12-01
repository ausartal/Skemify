import { useEffect, useRef } from 'react';
import { entryMissing, profileMissing } from '@/domain/entry';
import type { Entry, Profile } from '@/domain/types';
import { usePdfBytes } from '@/hooks/hooks';
import { loadPdfjs } from '@/services/pdfjs';
import { Icon } from '@/components/ui/icons';

/** Gambar ulang halaman PDF ke canvas. Canvas baru dirakit dulu lalu ditukar sekaligus agar tidak berkedip. */
function PdfPages({ bytes }: { bytes: Uint8Array }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;

    const render = async () => {
      const pdfjs = await loadPdfjs();
      const task = pdfjs.getDocument({ data: bytes.slice() });
      const doc = await task.promise;
      const width = el.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const canvases: HTMLCanvasElement[] = [];
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: (width / base.width) * dpr });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = '100%';
        canvas.style.display = 'block';
        canvas.className = 'paper-edge mb-4 bg-white';
        await page.render({ canvas, viewport }).promise;
        canvases.push(canvas);
        if (cancelled) break;
      }
      await task.destroy();
      if (!cancelled) el.replaceChildren(...canvases);
    };

    void render();
    return () => {
      cancelled = true;
    };
  }, [bytes]);

  return <div ref={host} className="w-full" />;
}

interface PreviewProps {
  profile: Profile;
  entry: Entry | null;
}

export function Preview({ profile, entry }: PreviewProps) {
  const sample: Entry[] = entry ? [entry] : [];
  const { bytes, busy, error } = usePdfBytes(profile, sample);
  const missing = entry ? [...profileMissing(profile), ...entryMissing(entry)] : [];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-2.5">
        <p className="flex items-center gap-2 text-[12px] font-bold tracking-wider text-navy uppercase">
          <Icon name="eye" size={15} /> Pratinjau formulir
        </p>
        {entry && (
          <span className={`text-[12px] ${busy ? 'text-muted' : missing.length ? 'text-[#8a5a00]' : 'text-leaf'}`}>
            {busy ? 'Menyusun...' : missing.length ? `${missing.length} kolom kosong` : 'Sama dengan hasil unduhan'}
          </span>
        )}
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-auto bg-[#d9d3c3] p-4">
        {!entry && <p className="mx-auto mt-16 max-w-xs text-center text-[14px] text-[#4a4538]">Pilih atau buat kegiatan untuk melihat formulirnya di sini.</p>}
        {error && <p className="rounded-[3px] bg-brick-soft p-3 text-[13px] text-brick">{error}</p>}
        {entry && bytes && (
          <div className="mx-auto max-w-[640px]">
            <PdfPages bytes={bytes} />
          </div>
        )}
      </div>
    </div>
  );
}
