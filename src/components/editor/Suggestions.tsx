import { useEffect, useState } from 'react';
import { fmtRange } from '@/domain/dates';
import type { TextSuggestion } from '@/domain/guess';
import type { Entry } from '@/domain/types';
import { suggestionsForFile } from '@/services/intake';
import { actions } from '@/state/store';

/** Saran dari lapisan teks PDF bukti: klik untuk mengisi kolom. Tanpa OCR dan tanpa AI, hanya membaca teks yang sudah ada di PDF. */
export function Suggestions({ entry }: { entry: Entry }) {
  const pdf = entry.files.find((f) => f.kind === 'pdf');
  const [sug, setSug] = useState<TextSuggestion | null>(null);
  const [showLines, setShowLines] = useState(false);

  useEffect(() => {
    let alive = true;
    setSug(null);
    if (pdf) void suggestionsForFile(pdf.id).then((s) => alive && setSug(s));
    return () => {
      alive = false;
    };
  }, [pdf?.id]);

  if (!sug) return null;
  const fill = (patch: Partial<Entry>) => actions.updateEntry(entry.id, patch);

  const dates = sug.dates.filter((d, i, a) => a.findIndex((x) => x.start === d.start && x.end === d.end) === i);
  const groups: Array<{ title: string; items: Array<{ key: string; text: string; apply: () => void; done: boolean }> }> = [
    {
      title: 'Tanggal',
      items: dates.map((d) => ({
        key: `${d.start}${d.end}`,
        text: fmtRange(d.start, d.end),
        done: entry.tglMulai === d.start && entry.tglSelesai === d.end,
        apply: () => fill({ tglMulai: d.start, tglSelesai: d.end }),
      })),
    },
    { title: 'Nama kegiatan', items: sug.judul.map((t) => ({ key: t, text: t, done: entry.nama === t, apply: () => fill({ nama: t }) })) },
    { title: 'Penyelenggara', items: sug.penyelenggara.map((t) => ({ key: t, text: t, done: entry.penyelenggara === t, apply: () => fill({ penyelenggara: t }) })) },
    { title: 'Lokasi / platform', items: sug.lokasi.map((t) => ({ key: t, text: t, done: entry.lokasi === t, apply: () => fill({ lokasi: t }) })) },
  ].filter((g) => g.items.length > 0);

  if (groups.length === 0 && sug.lines.length === 0) return null;

  return (
    <div className="rounded-[3px] border border-line bg-sun-soft/60 p-3">
      <p className="mb-2 flex items-center gap-2 text-[12px] font-bold tracking-wide text-[#7a5b00] uppercase">
        Terbaca dari {pdf?.name}
      </p>
      <div className="flex flex-col gap-2">
        {groups.map((g) => (
          <div key={g.title} className="flex flex-wrap items-center gap-1.5">
            <span className="w-full text-[12px] text-muted sm:w-28 sm:shrink-0">{g.title}</span>
            {g.items.map((it) => (
              <button key={it.key} type="button" className="chip" onClick={it.apply} title="Klik untuk mengisi" style={it.done ? { background: 'var(--color-leaf-soft)', borderColor: 'var(--color-leaf)' } : undefined}>
                <span className="truncate">{it.text}</span>
              </button>
            ))}
          </div>
        ))}
        {groups.length === 0 && <p className="text-[13px] text-muted">Tidak ada tanggal atau penyelenggara yang dikenali. Pilih dari teks di bawah.</p>}
        {sug.lines.length > 0 && (
          <div>
            <button type="button" className="text-[12.5px] font-semibold text-navy underline underline-offset-2" onClick={() => setShowLines((v) => !v)}>
              {showLines ? 'Sembunyikan teks sertifikat' : 'Tampilkan semua teks sertifikat'}
            </button>
            {showLines && (
              <ul className="scroll-thin mt-2 max-h-44 overflow-auto rounded-[3px] border border-line bg-sheet">
                {sug.lines.map((l, i) => (
                  <li key={`${i}-${l}`} className="flex items-center gap-2 border-b border-line-soft px-2 py-1 text-[12.5px] last:border-0">
                    <span className="min-w-0 flex-1 truncate">{l}</span>
                    <button type="button" className="chip" onClick={() => fill({ nama: l })}>Nama</button>
                    <button type="button" className="chip" onClick={() => fill({ penyelenggara: l })}>Penyelenggara</button>
                    <button type="button" className="chip" onClick={() => fill({ lokasi: l })}>Lokasi</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
