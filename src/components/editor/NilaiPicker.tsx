import { fmtKredit } from '@/domain/progress';
import {
  INTERNASIONAL,
  NILAI_TERTINGGI,
  TINGKAT_DEFINISI,
  aktivitasByBidang,
  getAktivitas,
  nilaiOf,
  peranOptions,
  tingkatOptions,
  type Bidang,
} from '@/domain/nilai';
import type { Entry } from '@/domain/types';
import { actions } from '@/state/store';
import { Field } from '@/components/ui/primitives';

interface Choice {
  aktivitasId: string;
  tingkat: string;
  peran: string;
}

/** Pilihan yang tidak valid untuk kegiatan terpilih dikosongkan; bila hanya ada satu opsi, langsung dipilih. */
function normalize(c: Choice): Choice {
  const a = getAktivitas(c.aktivitasId);
  if (!a) return { aktivitasId: '', tingkat: '', peran: '' };
  const tOpts = tingkatOptions(a);
  const tingkat = tOpts.includes(c.tingkat) ? c.tingkat : tOpts.length === 1 ? tOpts[0] : '';
  const pOpts = tingkat === '' && tOpts.length > 1 ? [] : peranOptions(a, tingkat);
  const peran = pOpts.includes(c.peran) ? c.peran : pOpts.length === 1 ? pOpts[0] : '';
  return { aktivitasId: a.id, tingkat, peran };
}

/**
 * Hitung nilai kredit Komponen 3 dari tabel Lampiran 2 pedoman: jenis kegiatan, tingkat, lalu peran atau prestasi.
 * Hasilnya mengisi perkiraan kredit dan jenis lampiran bukti.
 */
export function NilaiPicker({ entry, bidang }: { entry: Entry; bidang: Bidang }) {
  const aktivitas = aktivitasByBidang(bidang);
  const a = getAktivitas(entry.aktivitasId);
  const tOpts = a ? tingkatOptions(a) : [];
  const pOpts = a && (entry.tingkat || tOpts.length === 1) ? peranOptions(a, entry.tingkat ?? tOpts[0] ?? '') : [];
  const showTingkat = a && a.tingkatLabel !== '' && tOpts.length > 0 && tOpts[0] !== '';
  const showPeran = a && a.peranLabel !== '' && pOpts.length > 0 && pOpts[0] !== '';
  const value = a ? nilaiOf(a.id, entry.tingkat ?? '', entry.peran ?? '') : null;

  const apply = (patch: Partial<Choice>) => {
    const next = normalize({ aktivitasId: entry.aktivitasId ?? '', tingkat: entry.tingkat ?? '', peran: entry.peran ?? '', ...patch });
    const target = getAktivitas(next.aktivitasId);
    const kredit = target ? nilaiOf(target.id, next.tingkat, next.peran) : null;
    const prev = getAktivitas(entry.aktivitasId);
    const lampiranBawaan = !entry.jenisLampiran || prev?.lampiran.includes(entry.jenisLampiran) || entry.jenisLampiran === 'Sertifikat';
    actions.updateEntry(entry.id, {
      ...next,
      kredit,
      ...(target && patch.aktivitasId !== undefined && lampiranBawaan ? { jenisLampiran: target.lampiran[0] } : {}),
    });
  };

  return (
    <div className="rounded-[3px] border-2 border-ink bg-sheet p-3.5 shadow-[3px_3px_0_var(--color-ink)] sm:col-span-2">
      <div className="mb-2.5 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-[15.5px] font-bold">Hitung nilai dari tabel pedoman</p>
          <p className="text-[12.5px] text-muted">Pilih sesuai sertifikat. Nilai kredit terisi otomatis.</p>
        </div>
        <div className={`shrink-0 rounded-[3px] border-2 px-3 py-1.5 text-center ${value != null ? (entry.tingkat === INTERNASIONAL ? 'border-ink bg-sun' : 'border-ink bg-sun-soft') : 'border-line bg-white'}`}>
          <p className="font-mono text-[10px] tracking-wider text-muted uppercase">Nilai</p>
          <p className="font-mono text-[20px] leading-none font-medium">{value != null ? fmtKredit(value) : '–'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Jenis kegiatan" htmlFor="n-aktivitas" className="sm:col-span-2">
          <select id="n-aktivitas" className="input" value={entry.aktivitasId ?? ''} onChange={(e) => apply({ aktivitasId: e.target.value })}>
            <option value="">Pilih jenis kegiatan...</option>
            {aktivitas.map((x) => (
              <option key={x.id} value={x.id}>
                {x.judul}
                {x.durasi ? ` (${x.durasi})` : ''}
              </option>
            ))}
          </select>
        </Field>

        {showTingkat && (
          <Field label={a.tingkatLabel} htmlFor="n-tingkat">
            <select id="n-tingkat" className="input" value={entry.tingkat ?? ''} onChange={(e) => apply({ tingkat: e.target.value })}>
              <option value="">Pilih...</option>
              {tOpts.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
        )}

        {showPeran && (
          <Field label={a.peranLabel} htmlFor="n-peran">
            <select id="n-peran" className="input" value={entry.peran ?? ''} onChange={(e) => apply({ peran: e.target.value })}>
              <option value="">Pilih...</option>
              {pOpts.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>

      {a && showTingkat && a.tingkatLabel === 'Tingkat' && (
        <details className="mt-3 text-[12.5px]">
          <summary className="cursor-pointer font-semibold text-navy">Cara menentukan tingkat</summary>
          <ul className="mt-1.5 flex flex-col gap-1 text-muted">
            {TINGKAT_DEFINISI.map((t) => (
              <li key={t.tingkat}>
                <strong className="text-ink">{t.tingkat}:</strong> {t.aturan}
              </li>
            ))}
            <li>Tingkat dilihat dari asal peserta, bukan lokasi acara. Lomba yang pesertanya dari seluruh Indonesia tetap Nasional walau digelar di Surabaya.</li>
          </ul>
        </details>
      )}
      {a && entry.tingkat !== INTERNASIONAL && a.opsi.some((o) => o.nilai === NILAI_TERTINGGI) && (
        <p className="mt-2 text-[12px] text-muted">Tingkat Internasional bernilai paling tinggi, hingga {fmtKredit(NILAI_TERTINGGI)} untuk kegiatan ini.</p>
      )}
    </div>
  );
}
