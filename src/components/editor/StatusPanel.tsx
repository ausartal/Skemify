import { LINK } from '@/domain/catalog';
import { deadlineOf, fmtDate, fmtRange } from '@/domain/dates';
import { STATUS_LABEL, STATUS_ORDER, type Entry, type Profile } from '@/domain/types';
import { actions, notify } from '@/state/store';
import { Icon } from '@/components/ui/icons';

async function copy(label: string, value: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
    notify(`${label} disalin`);
  } catch {
    notify('Browser menolak akses clipboard', 'error');
  }
}

function DeadlineNote({ entry }: { entry: Entry }) {
  const d = deadlineOf(entry.tglMulai, entry.tglSelesai);
  if (!d || entry.status === 'disetujui' || entry.status === 'diajukan') return null;
  const tone = { aman: 'text-muted', bebas: 'text-leaf', dekat: 'text-[#8a5a00]', lewat: 'text-brick' }[d.state];
  const text =
    d.state === 'bebas'
      ? 'Kegiatan sebelum 2 Juni 2026 tidak dibatasi 1 tahun (ketentuan peralihan), selama bukti tersedia.'
      : d.state === 'lewat'
        ? `Lewat batas 1 tahun (${fmtDate(d.batas)}). Pengajuan setelah batas ini tidak diproses dan tidak dihitung sebagai nilai SKEM.`
        : `Batas pengajuan ${fmtDate(d.batas)}, sisa ${d.sisaHari} hari.`;
  return (
    <p className={`flex items-start gap-1.5 text-[13px] ${tone}`}>
      <Icon name={d.state === 'aman' || d.state === 'bebas' ? 'clock' : 'warn'} size={15} className="mt-0.5" />
      {text}
    </p>
  );
}

export function StatusPanel({ entry, profile }: { entry: Entry; profile: Profile }) {
  const afterSign = ['ditandatangani', 'diajukan', 'disetujui'].includes(entry.status);
  const rows: Array<[string, string]> = [
    ['NRP', profile.nrp],
    ['Nama kegiatan', entry.nama],
    ['Tanggal', fmtRange(entry.tglMulai, entry.tglSelesai)],
    ['Lokasi / platform', entry.lokasi],
    ['Penyelenggara', entry.penyelenggara],
    ...(entry.tingkat ? ([['Tingkat kegiatan', entry.tingkat]] as Array<[string, string]>) : []),
    ...(entry.peran ? ([['Peran dalam kegiatan', entry.peran]] as Array<[string, string]>) : []),
  ];

  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label="Status pengajuan" className="flex flex-wrap gap-1">
        {STATUS_ORDER.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={entry.status === s}
            onClick={() => actions.updateEntry(entry.id, { status: s })}
            className={`rounded-[3px] border px-2.5 py-1 text-[12.5px] font-semibold transition-colors ${entry.status === s ? 'border-ink bg-ink text-sheet' : 'border-line bg-sheet text-navy hover:border-navy'}`}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>
      <DeadlineNote entry={entry} />

      {afterSign && (
        <div className="rounded-[3px] border border-line bg-sheet p-3">
          <p className="mb-2 text-[13px] text-muted">
            Setelah formulir ditandatangani Dosen Wali, unggah PDF-nya beserta bukti di{' '}
            <a className="font-semibold text-navy underline underline-offset-2" href={LINK.daftar} target="_blank" rel="noreferrer">
              pens.id/skem-daftar
            </a>
            . Form daring di sana meminta kategori, nama kegiatan, tingkat, dan peran. Salin dari sini:
          </p>
          <ul className="flex flex-col gap-1">
            {rows.map(([k, v]) => (
              <li key={k} className="flex items-center gap-2 text-[13px]">
                <span className="w-32 shrink-0 text-muted">{k}</span>
                <span className="min-w-0 flex-1 truncate">{v || '-'}</span>
                <button type="button" disabled={!v} aria-label={`Salin ${k}`} className="rounded p-1 text-navy hover:bg-navy/10 disabled:opacity-30" onClick={() => void copy(k, v)}>
                  <Icon name="copy" size={14} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="label">Catatan pribadi</span>
        <textarea className="input min-h-16 resize-y" placeholder="Tidak dicetak di formulir" value={entry.catatan} onChange={(e) => actions.updateEntry(entry.id, { catatan: e.target.value })} />
      </label>
    </div>
  );
}
