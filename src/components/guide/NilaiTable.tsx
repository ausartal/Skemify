import { useState } from 'react';
import { BIDANG_LABEL, AKTIVITAS, INTERNASIONAL, NASIONAL, REGIONAL, KAMPUS_LEVEL, aktivitasByBidang, type Aktivitas, type Bidang } from '@/domain/nilai';
import { fmtKredit } from '@/domain/progress';

const BIDANG: Bidang[] = ['organisasi', 'penalaran', 'minat-bakat', 'lainnya'];
const HURUF: Record<Bidang, string> = { organisasi: 'A', penalaran: 'B', 'minat-bakat': 'C', lainnya: 'D' };
const FILTERS = ['Semua', INTERNASIONAL, NASIONAL, REGIONAL, KAMPUS_LEVEL] as const;

const heat = (n: number) => ({ background: `color-mix(in srgb, var(--color-sun) ${Math.max(8, Math.min(100, (n / 1.5) * 100))}%, white)` });

function Matrix({ a, filter }: { a: Aktivitas; filter: string }) {
  const tingkat = [...new Set(a.opsi.map((o) => o.tingkat))].filter((t) => filter === 'Semua' || t.startsWith(filter));
  if (tingkat.length === 0) return null;
  const peran = [...new Set(a.opsi.map((o) => o.peran))];
  const hasTingkat = a.tingkatLabel !== '' && tingkat.some((t) => t !== '');

  return (
    <article className="overflow-hidden rounded-[3px] border-2 border-ink bg-sheet">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 border-b-2 border-ink bg-white px-4 py-3">
        <h4 className="max-w-2xl font-display text-[15.5px] leading-snug font-bold">{a.judul}</h4>
        <p className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          {a.durasi && <span className="rounded-full border border-line bg-sheet px-2 py-0.5 font-semibold">{a.durasi}</span>}
          <span className="text-muted">Bukti: {a.lampiran.join(' / ')}</span>
        </p>
      </header>
      <div className="scroll-thin overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-[13px]">
          <thead>
            <tr className="bg-line-soft/60 text-left">
              {hasTingkat && <th className="px-4 py-2 text-[11.5px] font-bold tracking-wide text-navy uppercase">{a.tingkatLabel}</th>}
              {peran.map((p) => (
                <th key={p} className="px-3 py-2 text-center text-[11.5px] font-bold tracking-wide text-navy uppercase">
                  {p || 'Nilai'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tingkat.map((t) => (
              <tr key={t} className="border-t border-line-soft">
                {hasTingkat && (
                  <th scope="row" className={`px-4 py-1.5 text-left font-semibold ${t.startsWith(INTERNASIONAL) ? 'text-navy' : ''}`}>
                    {t}
                    {t === INTERNASIONAL && <span className="ml-1.5 rounded-[2px] bg-ink px-1 py-px text-[9.5px] font-bold tracking-wider text-sun uppercase">tertinggi</span>}
                  </th>
                )}
                {peran.map((p) => {
                  const o = a.opsi.find((x) => x.tingkat === t && x.peran === p);
                  return (
                    <td key={p} className="px-1.5 py-1 text-center">
                      {o ? (
                        <span className="inline-block min-w-12 rounded-[3px] px-2 py-1 font-mono text-[13px] font-medium" style={heat(o.nilai)}>
                          {fmtKredit(o.nilai)}
                        </span>
                      ) : (
                        <span className="text-muted/50">–</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

/** Tabel nilai Komponen 3 lengkap, per bidang, dengan penyaring tingkat. Warna sel makin pekat makin tinggi nilainya. */
export function NilaiTable() {
  const [bidang, setBidang] = useState<Bidang>('organisasi');
  const [filter, setFilter] = useState<string>('Semua');
  const list = aktivitasByBidang(bidang);
  const adaTingkat = list.some((a) => a.opsi.some((o) => o.tingkat !== ''));

  return (
    <div>
      <div role="tablist" aria-label="Bidang kegiatan" className="flex flex-wrap gap-1.5">
        {BIDANG.map((b) => (
          <button
            key={b}
            type="button"
            role="tab"
            aria-selected={bidang === b}
            onClick={() => setBidang(b)}
            className={`rounded-[3px] border-2 px-3 py-1.5 text-left text-[13px] font-semibold transition-colors ${bidang === b ? 'border-ink bg-ink text-sheet' : 'border-line bg-sheet text-navy hover:border-navy'}`}
          >
            <span className={`mr-1.5 font-mono ${bidang === b ? 'text-sun' : 'text-muted'}`}>{HURUF[b]}</span>
            {BIDANG_LABEL[b]}
            <span className="ml-1.5 font-mono text-[11px] opacity-70">{AKTIVITAS.filter((a) => a.bidang === b).length}</span>
          </button>
        ))}
      </div>

      {adaTingkat && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[12px] font-semibold text-muted">Tingkat:</span>
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className="chip" style={filter === f ? { background: 'var(--color-sun)', borderColor: 'var(--color-ink)', fontWeight: 700 } : undefined}>
              {f}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-4">
        {list.map((a) => (
          <Matrix key={a.id} a={a} filter={adaTingkat ? filter : 'Semua'} />
        ))}
      </div>
    </div>
  );
}
