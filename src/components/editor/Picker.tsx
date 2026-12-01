import { useRef } from 'react';
import { CATALOG, KOMPONEN_INFO } from '@/domain/catalog';
import { fmtKredit } from '@/domain/progress';
import { importFiles } from '@/state/commands';
import { actions } from '@/state/store';
import { CreditFooter } from '@/components/layout/ScriptaPromo';
import { Icon } from '@/components/ui/icons';

/** Layar awal dan layar "kegiatan baru": mulai dari sertifikat, atau dari jenis kegiatan. */
export function Picker({ hasEntries }: { hasEntries: boolean }) {
  const picker = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-6 pb-8">
      <header>
        <h2 className="font-display text-[26px] leading-tight font-bold">{hasEntries ? 'Kegiatan baru' : 'Isi sekali, ekspor banyak.'}</h2>
        <p className="mt-1 max-w-prose text-[14.5px] text-muted">
          Jatuhkan semua sertifikatmu sekaligus. Skemify membuat satu formulir per berkas dan mengisi apa yang bisa dibaca. Sisanya tinggal dicek.
        </p>
      </header>

      <input ref={picker} type="file" multiple accept="application/pdf,image/*" hidden onChange={(e) => { void importFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
      <button
        type="button"
        data-dropzone
        onClick={() => picker.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void importFiles(Array.from(e.dataTransfer.files));
        }}
        className="group flex flex-col items-center gap-2 rounded-[3px] border-2 border-dashed border-navy/40 bg-sheet px-6 py-9 text-center transition-colors hover:border-navy hover:bg-sun-soft/50"
      >
        <span className="grid size-12 place-items-center rounded-full border-2 border-ink bg-sun text-ink shadow-[2px_2px_0_var(--color-ink)]">
          <Icon name="upload" size={22} />
        </span>
        <span className="font-display text-[17px] font-bold">Seret sertifikat ke sini</span>
        <span className="text-[13px] text-muted">atau klik untuk memilih. PDF, JPG, PNG, WebP. Boleh banyak sekaligus.</span>
      </button>

      <div>
        <h3 className="mb-2 border-t-2 border-ink pt-3 font-display text-[16px] font-bold">Atau mulai dari jenis kegiatan</h3>
        <div className="flex flex-col gap-4">
          {([1, 2, 3] as const).map((k) => (
            <div key={k}>
              <p className="mb-1.5 text-[12px] font-semibold tracking-wide text-navy uppercase">
                Komponen {k} · {KOMPONEN_INFO[k].nama}
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {CATALOG.filter((c) => c.komponen === k).map((c) => (
                  <button key={c.id} type="button" onClick={() => actions.addEntry(c.id)} className="flex items-center justify-between gap-2 rounded-[3px] border border-line bg-sheet px-3 py-2 text-left transition-colors hover:border-navy hover:bg-white">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold">{c.label}</span>
                      <span className="block truncate text-[12px] text-muted">{c.hint}</span>
                    </span>
                    {c.kredit != null && <span className="font-mono text-[13px] font-medium text-navy">{fmtKredit(c.kredit)}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <CreditFooter className="border-t border-line pt-4" />
    </div>
  );
}
