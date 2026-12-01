import { KOMPONEN_INFO, LINK } from '@/domain/catalog';
import { deadlineOf, fmtDate } from '@/domain/dates';
import { entryTitle } from '@/domain/entry';
import { computeProgress, fmtKredit } from '@/domain/progress';
import { STATUS_LABEL, STATUS_ORDER } from '@/domain/types';
import { actions, useStore } from '@/state/store';
import { CreditFooter } from '@/components/layout/ScriptaPromo';
import { Icon } from '@/components/ui/icons';
import { Section, StatusBadge } from '@/components/ui/primitives';

function Bar({ sah, menunggu, target, tall = false }: { sah: number; menunggu: number; target: number; tall?: boolean }) {
  const pct = (n: number) => `${Math.min(100, (n / target) * 100)}%`;
  return (
    <div className={`relative overflow-hidden rounded-full border-2 border-ink bg-sheet ${tall ? 'h-6' : 'h-3.5'}`} role="img" aria-label={`${fmtKredit(sah)} disetujui, ${fmtKredit(menunggu)} menunggu, target ${fmtKredit(target)}`}>
      <div className="absolute inset-y-0 left-0 bg-sun" style={{ width: pct(sah + menunggu) }} />
      <div className="absolute inset-y-0 left-0 bg-leaf" style={{ width: pct(sah) }} />
    </div>
  );
}

export function ProgressView() {
  const entries = useStore((s) => s.entries);
  const profile = useStore((s) => s.profile);
  const p = computeProgress(entries);
  const reguler = profile.program === 'reguler';
  const sisa = Math.max(0, Math.round((p.target - p.total) * 1000) / 1000);

  const attention = entries
    .filter((e) => e.status !== 'disetujui' && e.status !== 'ditolak')
    .map((e) => ({ e, d: deadlineOf(e.tglMulai, e.tglSelesai) }))
    .filter((x) => x.d && (x.d.state === 'dekat' || x.d.state === 'lewat'))
    .sort((a, b) => a.d!.sisaHari - b.d!.sisaHari);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-5 pb-12">
      <header>
        <p className="font-mono text-[12px] tracking-wider text-muted uppercase">Syarat kelulusan</p>
        <h2 className="font-display text-[34px] leading-none font-extrabold">
          {fmtKredit(p.total)} <span className="text-muted">dari {fmtKredit(p.target)} SKEM</span>
        </h2>
        <div className="mt-3"><Bar sah={p.sah} menunggu={p.menunggu} target={p.target} tall /></div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
          <span><i className="mr-1.5 inline-block size-2.5 rounded-full bg-leaf align-middle" />Disetujui <b className="font-mono">{fmtKredit(p.sah)}</b></span>
          <span><i className="mr-1.5 inline-block size-2.5 rounded-full bg-sun align-middle" />Menunggu <b className="font-mono">{fmtKredit(p.menunggu)}</b></span>
          <span className="text-muted">{sisa > 0 ? `Kurang ${fmtKredit(sisa)} lagi` : 'Target tercapai jika semua disetujui'}</span>
        </p>
        {p.tanpaNilai > 0 && <p className="mt-2 text-[13px] text-[#8a5a00]">{p.tanpaNilai} kegiatan belum diberi perkiraan nilai kredit, jadi belum terhitung di atas.</p>}
      </header>

      <Section no="" title={reguler ? 'Tiga komponen wajib' : 'Komponen (PJJ: semuanya opsional)'}>
        <ul className="flex flex-col gap-4">
          {p.komponen.map((k) => {
            const info = KOMPONEN_INFO[k.komponen];
            const target = k.target ?? Math.max(1.25, k.sah + k.menunggu);
            const done = k.target != null && k.sah >= k.target;
            return (
              <li key={k.komponen}>
                <div className="mb-1 flex items-baseline justify-between gap-3 text-[14px]">
                  <span className="font-semibold">
                    <span className="mr-2 font-mono text-[12px] text-muted">K{k.komponen}</span>{info.nama}
                  </span>
                  <span className="font-mono text-[13px]">
                    {fmtKredit(k.sah + k.menunggu)}{k.target != null && <span className="text-muted"> / {fmtKredit(k.target)}</span>}
                    {done && <Icon name="check" size={14} className="ml-1 inline text-leaf" />}
                  </span>
                </div>
                <Bar sah={k.sah} menunggu={k.menunggu} target={target} />
                {k.komponen === 3 && <p className="mt-1 text-[12px] text-muted">Bebas dipilih. Sisa nilai menuju {fmtKredit(p.target)} dikumpulkan dari sini.</p>}
              </li>
            );
          })}
        </ul>
      </Section>

      <Section no="" title="Status pengajuan">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {STATUS_ORDER.map((s) => (
            <li key={s} className="flex items-center justify-between rounded-[3px] border border-line bg-sheet px-3 py-2">
              <StatusBadge status={s} />
              <span className="font-mono text-[18px] font-medium">{entries.filter((e) => e.status === s).length}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section no="" title="Perlu perhatian">
        {attention.length === 0 ? (
          <p className="text-[13.5px] text-muted">Tidak ada kegiatan yang mendekati atau melewati batas 1 tahun.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {attention.map(({ e, d }) => (
              <li key={e.id}>
                <button type="button" onClick={() => actions.select(e.id)} className="flex w-full items-center justify-between gap-3 rounded-[3px] border border-line bg-sheet px-3 py-2 text-left hover:border-navy">
                  <span className="min-w-0 truncate text-[14px] font-semibold">{entryTitle(e)}</span>
                  <span className={`shrink-0 text-[12.5px] ${d!.state === 'lewat' ? 'font-semibold text-brick' : 'text-[#8a5a00]'}`}>
                    {d!.state === 'lewat' ? `Lewat sejak ${fmtDate(d!.batas)}` : `Batas ${fmtDate(d!.batas)} (${d!.sisaHari} hari)`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <p className="text-[12.5px] leading-relaxed text-muted">
        Angka di sini berasal dari data yang kamu isi di Skemify. Nilai resmi tetap yang tampil di{' '}
        <a className="font-semibold text-navy underline underline-offset-2" href={LINK.monitor} target="_blank" rel="noreferrer">Sistem Monitoring SKEM</a>.
        Status: {STATUS_LABEL.disetujui} dihitung sah, {STATUS_LABEL.ditolak} tidak dihitung.
      </p>
      <CreditFooter />
    </div>
  );
}
