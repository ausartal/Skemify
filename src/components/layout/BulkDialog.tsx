import { useEffect, useRef, useState } from 'react';
import { STATUS_LABEL, STATUS_ORDER, type Entry, type Status } from '@/domain/types';
import { actions } from '@/state/store';
import { Button, Field } from '@/components/ui/primitives';

/** Terapkan satu isian ke banyak kegiatan sekaligus. Kolom yang dikosongkan tidak mengubah apa pun. */
export function BulkDialog({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState({ penyelenggara: '', lokasi: '', jenisLampiran: '', status: '' });

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const apply = () => {
    const patch: Partial<Entry> = {};
    if (form.penyelenggara.trim()) patch.penyelenggara = form.penyelenggara.trim();
    if (form.lokasi.trim()) patch.lokasi = form.lokasi.trim();
    if (form.jenisLampiran.trim()) patch.jenisLampiran = form.jenisLampiran.trim();
    if (form.status) patch.status = form.status as Status;
    if (Object.keys(patch).length) actions.bulkUpdate(ids, patch);
    onClose();
  };

  const bind = (k: keyof typeof form) => ({ value: form[k], onChange: (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value }) });

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(420px,92vw)] rounded-[4px] border-2 border-ink bg-sheet p-0 text-ink backdrop:bg-ink/40">
      <form method="dialog" className="flex flex-col gap-3 p-5" onSubmit={(e) => { e.preventDefault(); apply(); }}>
        <h2 className="font-display text-[18px] font-bold">Edit massal ({ids.length} kegiatan)</h2>
        <p className="text-[13px] text-muted">Isi hanya kolom yang ingin diseragamkan. Yang kosong dibiarkan seperti semula.</p>
        <Field label="Penyelenggara" htmlFor="b-pen"><input id="b-pen" className="input" {...bind('penyelenggara')} /></Field>
        <Field label="Lokasi / platform" htmlFor="b-lok"><input id="b-lok" className="input" {...bind('lokasi')} /></Field>
        <Field label="Jenis lampiran" htmlFor="b-lam"><input id="b-lam" className="input" {...bind('jenisLampiran')} /></Field>
        <Field label="Status" htmlFor="b-st">
          <select id="b-st" className="input" {...bind('status')}>
            <option value="">(tidak diubah)</option>
            {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </Field>
        <div className="mt-1 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>Batal</Button>
          <Button variant="primary" type="submit">Terapkan</Button>
        </div>
      </form>
    </dialog>
  );
}
