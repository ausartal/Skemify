import { useRef, useState } from 'react';
import { deadlineOf } from '@/domain/dates';
import { entryMissing, entrySubtitle, entryTitle, profileMissing } from '@/domain/entry';
import { fmtKredit } from '@/domain/progress';
import { importFiles, exportMergedFor, exportZipFor } from '@/state/commands';
import { actions, useStore } from '@/state/store';
import { getCatalog } from '@/domain/catalog';
import { Icon } from '@/components/ui/icons';
import { KOMPONEN_STYLE } from '@/components/ui/komponen';
import { Button, StatusBadge } from '@/components/ui/primitives';
import { BulkDialog } from './BulkDialog';

type ExportMode = 'zip' | 'pdf';

const EXPORT_MODES: { id: ExportMode; judul: string; isi: string }[] = [
  { id: 'zip', judul: 'ZIP', isi: 'Satu PDF per kegiatan' },
  { id: 'pdf', judul: '1 PDF', isi: 'Semua digabung' },
];

const MODE_KEY = 'skemify.exportMode';

function readMode(): ExportMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'pdf' ? 'pdf' : 'zip';
  } catch {
    return 'zip';
  }
}

export function Sidebar({ onOpen }: { onOpen: () => void }) {
  const entries = useStore((s) => s.entries);
  const selectedId = useStore((s) => s.selectedId);
  const checked = useStore((s) => s.checked);
  const profile = useStore((s) => s.profile);
  const picker = useRef<HTMLInputElement>(null);
  const [bulk, setBulk] = useState(false);
  const [mode, setMode] = useState<ExportMode>(readMode);
  const chooseMode = (m: ExportMode) => {
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      /* penyimpanan dimatikan, pilihan hanya berlaku sesi ini */
    }
  };

  const exportIds = checked.length > 0 ? checked : entries.map((e) => e.id);
  const ready = entries.filter((e) => exportIds.includes(e.id));
  const blocked = profileMissing(profile).length > 0 || ready.some((e) => entryMissing(e).length > 0);
  const allChecked = entries.length > 0 && checked.length === entries.length;

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-line bg-paper">
      <div className="flex flex-col gap-2 border-b border-line p-3">
        <Button variant="primary" icon="plus" className="w-full" onClick={() => { actions.select(null); onOpen(); }}>
          Kegiatan baru
        </Button>
        <input ref={picker} type="file" multiple accept="application/pdf,image/*" hidden onChange={(e) => { void importFiles(Array.from(e.target.files ?? [])); e.target.value = ''; onOpen(); }} />
        <Button icon="upload" className="w-full" onClick={() => picker.current?.click()}>
          Dari banyak sertifikat
        </Button>
      </div>

      {entries.length > 0 && (
        <label className="flex items-center gap-2 border-b border-line-soft px-3 py-1.5 text-[12px] text-muted">
          <input type="checkbox" className="size-3.5 accent-[var(--color-navy)]" checked={allChecked} onChange={() => actions.setChecked(allChecked ? [] : entries.map((e) => e.id))} />
          {checked.length > 0 ? `${checked.length} dipilih` : `${entries.length} kegiatan`}
        </label>
      )}

      <ul className="scroll-thin min-h-0 flex-1 overflow-auto">
        {entries.length === 0 && <li className="p-4 text-[13px] text-muted">Belum ada kegiatan.</li>}
        {entries.map((e) => {
          const missing = entryMissing(e).length;
          const late = deadlineOf(e.tglMulai, e.tglSelesai)?.state === 'lewat' && e.status !== 'disetujui';
          const active = e.id === selectedId;
          return (
            <li key={e.id} className={`flex items-start gap-2 border-b border-line-soft px-3 py-2.5 ${active ? 'bg-sheet shadow-[inset_3px_0_0_var(--color-sun)]' : 'hover:bg-sheet/60'}`}>
              <input type="checkbox" aria-label={`Pilih ${entryTitle(e)}`} className="mt-1 size-3.5 accent-[var(--color-navy)]" checked={checked.includes(e.id)} onChange={() => actions.toggleChecked(e.id)} />
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => { actions.select(e.id); onOpen(); }}>
                <span className="flex items-center gap-1.5">
                  <i className={`size-2 shrink-0 rounded-full ${KOMPONEN_STYLE[getCatalog(e.kategori).komponen].dot}`} title={`Komponen ${getCatalog(e.kategori).komponen}`} />
                  <span className="block truncate text-[14px] font-semibold">{entryTitle(e)}</span>
                </span>
                <span className="block truncate text-[12px] text-muted">{entrySubtitle(e) || 'Belum ada tanggal'}</span>
                <span className="mt-1 flex items-center gap-2">
                  <StatusBadge status={e.status} />
                  {e.kredit != null && <span className="font-mono text-[11.5px] text-navy">{fmtKredit(e.kredit)}</span>}
                  {missing > 0 && <span className="text-[11.5px] text-[#8a5a00]">{missing} kosong</span>}
                  {late && <Icon name="warn" size={13} className="text-brick" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {entries.length > 0 && (
        <div className="flex flex-col gap-1.5 border-t border-line bg-sheet p-3">
          {blocked && <p className="text-[12px] text-[#8a5a00]">Lengkapi kolom yang kosong dulu sebelum ekspor.</p>}
          <div role="radiogroup" aria-label="Format unduhan" className="grid grid-cols-2 gap-1.5">
            {EXPORT_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                className="rounded-[4px] border-2 border-ink px-2 py-1.5 text-left leading-tight"
                style={mode === m.id ? { background: 'var(--color-sun-soft)' } : undefined}
                onClick={() => chooseMode(m.id)}
              >
                <span className="block text-[13px] font-bold">{m.judul}</span>
                <span className="block text-[11.5px] text-muted">{m.isi}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <Button
              variant="primary"
              className="flex-1"
              icon={mode === 'zip' ? 'archive' : 'layers'}
              disabled={blocked || ready.length === 0}
              onClick={() => void (mode === 'zip' ? exportZipFor(exportIds) : exportMergedFor(exportIds))}
            >
              {mode === 'zip' ? 'Unduh ZIP' : 'Unduh PDF gabungan'} ({ready.length})
            </Button>
            {checked.length > 0 && (
              <>
                <Button icon="edit" onClick={() => setBulk(true)} aria-label="Edit massal" title="Edit massal" />
                <Button variant="danger" icon="trash" onClick={() => void actions.remove(checked)} aria-label="Hapus yang dipilih" title="Hapus yang dipilih" />
              </>
            )}
          </div>
        </div>
      )}
      {bulk && <BulkDialog ids={checked} onClose={() => setBulk(false)} />}
    </aside>
  );
}
