import { useRef } from 'react';
import { CATALOG, KOMPONEN_INFO } from '@/domain/catalog';
import { fmtKredit } from '@/domain/progress';
import { importFiles } from '@/state/commands';
import { actions } from '@/state/store';
import { CreditFooter } from '@/components/layout/ScriptaPromo';
import { Icon } from '@/components/ui/icons';
import { KOMPONEN_STYLE } from '@/components/ui/komponen';

/** Area drop sertifikat: klik untuk memilih berkas, atau seret banyak berkas sekaligus. */
export function DropArea({ big = false }: { big?: boolean }) {
  const picker = useRef<HTMLInputElement>(null);
  return (
    <>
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
        className={`group flex w-full flex-col items-center gap-2 rounded-[4px] border-2 border-dashed border-navy/45 bg-sheet text-center transition-colors hover:border-navy hover:bg-sun-soft/50 ${big ? 'px-6 py-12' : 'px-6 py-9'}`}
      >
        <span className="grid size-14 place-items-center rounded-full border-2 border-ink bg-sun text-ink shadow-[3px_3px_0_var(--color-ink)] transition-transform group-hover:-translate-y-0.5">
          <Icon name="upload" size={24} />
        </span>
        <span className="font-display text-[19px] font-bold">Seret sertifikat ke sini</span>
        <span className="text-[13px] text-muted">atau klik untuk memilih. PDF, JPG, PNG, WebP. Boleh banyak sekaligus.</span>
      </button>
    </>
  );
}

/** Pilihan jenis kegiatan per komponen; setiap pilihan membuat formulir yang sudah terisi bawaannya. */
export function CatalogGrid({ columns = 2 }: { columns?: 2 | 3 }) {
  return (
    <div className="flex flex-col gap-4">
      {([1, 2, 3] as const).map((k) => (
        <div key={k}>
          <p className="mb-1.5 flex items-center gap-2 text-[12px] font-bold tracking-wide text-navy uppercase">
            <i className={`inline-block size-2.5 rounded-full ${KOMPONEN_STYLE[k].dot}`} />
            Komponen {k} · {KOMPONEN_INFO[k].nama}
          </p>
          <div className={`grid grid-cols-1 gap-1.5 ${columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
            {CATALOG.filter((c) => c.komponen === k).map((c) => (
              <button key={c.id} type="button" onClick={() => actions.addEntry(c.id)} className="flex items-center justify-between gap-2 rounded-[3px] border border-line bg-sheet px-3 py-2 text-left transition-all hover:-translate-y-px hover:border-navy hover:bg-white hover:shadow-[2px_2px_0_var(--color-navy)]">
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
  );
}

/** Layar "kegiatan baru" di kolom editor, dipakai saat daftar sudah berisi. */
export function Picker() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <header>
        <h2 className="font-display text-[26px] leading-tight font-bold">Kegiatan baru</h2>
        <p className="mt-1 max-w-prose text-[14.5px] text-muted">Jatuhkan sertifikat untuk membuat formulir otomatis, atau mulai dari jenis kegiatan di bawah.</p>
      </header>
      <DropArea />
      <div>
        <h3 className="mb-3 border-t-2 border-ink pt-3 font-display text-[16px] font-bold">Atau mulai dari jenis kegiatan</h3>
        <CatalogGrid />
      </div>
      <CreditFooter className="border-t border-line pt-4" />
    </div>
  );
}
