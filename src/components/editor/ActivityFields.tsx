import { useEffect, useRef, useState } from 'react';
import { CATALOG, getCatalog } from '@/domain/catalog';
import { kreditFromText, kreditToText, sanitizeKredit } from '@/domain/kreditInput';
import { fmtRange } from '@/domain/dates';
import type { History } from '@/domain/entry';
import type { Entry } from '@/domain/types';
import { actions } from '@/state/store';
import { Field } from '@/components/ui/primitives';
import type { Bidang } from '@/domain/nilai';
import { NilaiPicker } from './NilaiPicker';

const LOKASI_CEPAT = ['Daring (Zoom Meeting)', 'Daring (Google Meet)', 'Kampus PENS, Surabaya'];
const LAMPIRAN_CEPAT = ['Sertifikat', 'Piagam', 'SK Kepengurusan', 'Surat Tugas', 'Surat Keterangan', 'Foto Kegiatan'];

function QuickPick({ values, current, onPick }: { values: string[]; current: string; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map((v) => (
        <button key={v} type="button" className="chip" aria-pressed={current === v} onClick={() => onPick(v)} style={current === v ? { background: 'var(--color-sun-soft)', borderColor: 'var(--color-navy)' } : undefined}>
          {v}
        </button>
      ))}
    </div>
  );
}

/** Menyimpan teks yang sedang diketik, supaya "0," dan "0,0" tidak langsung dibulatkan jadi "0" sebelum angka berikutnya masuk. */
function KreditInput({ id, value, onChange }: { id: string; value: number | null | undefined; onChange: (v: number | null) => void }) {
  const [text, setText] = useState(() => kreditToText(value));
  const emitted = useRef<number | null>(value ?? null);

  useEffect(() => {
    if ((value ?? null) !== emitted.current) {
      emitted.current = value ?? null;
      setText(kreditToText(value));
    }
  }, [value]);

  return (
    <input
      id={id}
      className="input font-mono"
      inputMode="decimal"
      placeholder="mis. 0,05"
      value={text}
      onChange={(e) => {
        const next = sanitizeKredit(e.target.value);
        const n = kreditFromText(next);
        setText(next);
        emitted.current = n;
        onChange(n);
      }}
    />
  );
}

export function ActivityFields({ entry, history }: { entry: Entry; history: History }) {
  const set = (patch: Partial<Entry>) => actions.updateEntry(entry.id, patch);
  const id = (n: string) => `e-${n}`;

  /** Ganti kategori; isian yang masih berupa bawaan kategori lama ikut diganti, isian yang sudah diedit dibiarkan. */
  const changeKategori = (next: string) => {
    const from = getCatalog(entry.kategori), to = getCatalog(next);
    set({
      kategori: next,
      aktivitasId: undefined,
      tingkat: undefined,
      peran: undefined,
      kredit: to.kredit ?? (from.kredit === entry.kredit ? null : entry.kredit),
      nama: !entry.nama || entry.nama === from.nama ? to.nama : entry.nama,
      penyelenggara: !entry.penyelenggara || entry.penyelenggara === from.penyelenggara ? (to.penyelenggara ?? '') : entry.penyelenggara,
      jenisLampiran: !entry.jenisLampiran || entry.jenisLampiran === from.jenisLampiran ? (to.jenisLampiran ?? '') : entry.jenisLampiran,
    });
  };

  const cat = getCatalog(entry.kategori);
  const printed = fmtRange(entry.tglMulai, entry.tglSelesai);
  const nama = entry.nama.trim();
  // Pedoman, "Kesalahan Umum Pengisian": nama kegiatan harus lengkap, bukan singkatan
  const singkat = cat.komponen === 3 && nama !== '' && (nama.split(/\s+/).length < 2 || /^[A-Z0-9 ]{2,12}$/.test(nama));

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Kategori SKEM" htmlFor={id('kategori')} className="sm:col-span-2" hint={`Komponen ${cat.komponen}. ${cat.hint}`}>
        <select id={id('kategori')} className="input" value={entry.kategori} onChange={(e) => changeKategori(e.target.value)}>
          {([1, 2, 3] as const).map((k) => (
            <optgroup key={k} label={`Komponen ${k}`}>
              {CATALOG.filter((c) => c.komponen === k).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </Field>

      {cat.komponen === 3 && <NilaiPicker entry={entry} bidang={cat.id as Bidang} />}

      <Field label="Nama kegiatan" htmlFor={id('nama')} className="sm:col-span-2" hint={singkat ? 'Tulis nama lengkap kegiatan, bukan singkatan. Contoh: "Kontes Robot Indonesia (KRI) Divisi Kontes Robot ABU Indonesia", bukan "KRI ABU".' : undefined}>
        <input id={id('nama')} className="input" list="dl-nama" value={entry.nama} aria-invalid={!entry.nama.trim()} onChange={(e) => set({ nama: e.target.value })} />
      </Field>

      <Field label="Tanggal kegiatan" htmlFor={id('mulai')}>
        <input id={id('mulai')} type="date" className="input font-mono" value={entry.tglMulai} aria-invalid={!entry.tglMulai} onChange={(e) => set({ tglMulai: e.target.value, tglSelesai: entry.tglSelesai && entry.tglSelesai <= e.target.value ? '' : entry.tglSelesai })} />
      </Field>
      <Field label="Sampai (jika lebih dari sehari)" htmlFor={id('selesai')} hint={printed ? `Tercetak: ${printed}` : undefined}>
        <input id={id('selesai')} type="date" className="input font-mono" min={entry.tglMulai || undefined} value={entry.tglSelesai} onChange={(e) => set({ tglSelesai: e.target.value })} />
      </Field>

      <Field label="Lokasi / platform" htmlFor={id('lokasi')} className="sm:col-span-2">
        <input id={id('lokasi')} className="input" list="dl-lokasi" value={entry.lokasi} aria-invalid={!entry.lokasi.trim()} onChange={(e) => set({ lokasi: e.target.value })} />
        <QuickPick values={LOKASI_CEPAT} current={entry.lokasi} onPick={(v) => set({ lokasi: v })} />
      </Field>

      <Field label="Penyelenggara" htmlFor={id('penyelenggara')} className="sm:col-span-2">
        <input id={id('penyelenggara')} className="input" list="dl-penyelenggara" value={entry.penyelenggara} aria-invalid={!entry.penyelenggara.trim()} onChange={(e) => set({ penyelenggara: e.target.value })} />
      </Field>

      <Field label="Jenis lampiran bukti kegiatan" htmlFor={id('lampiran')} className="sm:col-span-2">
        <input id={id('lampiran')} className="input" list="dl-lampiran" value={entry.jenisLampiran} aria-invalid={!entry.jenisLampiran.trim()} onChange={(e) => set({ jenisLampiran: e.target.value })} />
        <QuickPick values={LAMPIRAN_CEPAT} current={entry.jenisLampiran} onPick={(v) => set({ jenisLampiran: v })} />
      </Field>

      <Field label="Perkiraan nilai kredit" htmlFor={id('kredit')} hint={entry.aktivitasId ? "Terisi dari tabel pedoman. Boleh diubah jika berbeda. Tidak dicetak di formulir." : "Untuk penghitung progres saja, tidak dicetak di formulir."}>
        <KreditInput key={entry.id} id={id('kredit')} value={entry.kredit} onChange={(v) => set({ kredit: v })} />
      </Field>

      <datalist id="dl-nama">{history.nama.slice(0, 20).map((v) => <option key={v} value={v} />)}</datalist>
      <datalist id="dl-lokasi">{history.lokasi.slice(0, 20).map((v) => <option key={v} value={v} />)}</datalist>
      <datalist id="dl-penyelenggara">{history.penyelenggara.slice(0, 20).map((v) => <option key={v} value={v} />)}</datalist>
      <datalist id="dl-lampiran">{history.jenisLampiran.slice(0, 20).map((v) => <option key={v} value={v} />)}</datalist>
    </div>
  );
}
