import { useRef, useState } from 'react';
import type { Entry } from '@/domain/types';
import { storeFile } from '@/services/files';
import { actions, notify } from '@/state/store';
import { Icon } from '@/components/ui/icons';
import { Button } from '@/components/ui/primitives';

const kb = (n: number) => (n > 1_048_576 ? `${(n / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function EvidenceFiles({ entry }: { entry: Entry }) {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  const add = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true);
    for (const f of files) {
      try {
        const stored = await storeFile(f);
        actions.attach(entry.id, [stored.attachment]);
      } catch (e) {
        notify(e instanceof Error ? e.message : 'Gagal menambah berkas', 'error');
      }
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        data-dropzone
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
          void add(Array.from(e.dataTransfer.files));
        }}
        className={`flex flex-wrap items-center justify-between gap-2 rounded-[3px] border-2 border-dashed px-3 py-2.5 transition-colors ${over ? 'border-navy bg-sun-soft' : 'border-line bg-sheet'}`}
      >
        <p className="text-[13px] text-muted">{busy ? 'Memproses berkas...' : 'Seret PDF atau gambar sertifikat ke sini'}</p>
        <input ref={picker} type="file" accept="application/pdf,image/*" multiple hidden onChange={(e) => { void add(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
        <Button icon="upload" onClick={() => picker.current?.click()}>
          Pilih berkas
        </Button>
      </div>

      {entry.files.length > 0 && (
        <ul className="flex flex-col gap-1">
          {entry.files.map((f) => (
            <li key={f.id} className="flex items-center gap-2 rounded-[3px] border border-line-soft bg-sheet px-2.5 py-1.5 text-[13px]">
              <Icon name="file" className="text-navy" />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="font-mono text-[11px] text-muted">{f.kind === 'pdf' ? 'PDF' : 'GAMBAR'} · {kb(f.size)}</span>
              <button type="button" aria-label={`Hapus ${f.name}`} className="rounded p-1 text-muted hover:bg-brick-soft hover:text-brick" onClick={() => void actions.detach(entry.id, f.id)}>
                <Icon name="close" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
