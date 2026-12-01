import { useRef } from 'react';
import { fmtKredit, computeProgress } from '@/domain/progress';
import { BRAND } from '@/domain/brand';
import { LINK } from '@/domain/catalog';
import { backupNow, restoreFrom } from '@/state/commands';
import { actions, useStore, type View } from '@/state/store';
import { Icon } from '@/components/ui/icons';
import { Logo } from '@/components/ui/primitives';

export function Header() {
  const entries = useStore((s) => s.entries);
  const view = useStore((s) => s.view);
  const p = computeProgress(entries);
  const restore = useRef<HTMLInputElement>(null);
  const pct = Math.min(100, (p.total / p.target) * 100);
  const pctSah = Math.min(100, (p.sah / p.target) * 100);

  const tab = (v: View, label: string) => (
    <button
      type="button"
      onClick={() => actions.setView(v)}
      aria-current={view === v ? 'page' : undefined}
      className={`border-b-[3px] px-3 py-2 text-[13.5px] font-semibold transition-colors ${view === v ? 'border-sun text-ink' : 'border-transparent text-muted hover:text-ink'}`}
    >
      {label}
    </button>
  );

  return (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b-2 border-ink bg-sheet px-4 pt-1.5">
      <div className="flex items-center gap-2.5 pb-1.5">
        <Logo size={38} />
        <div className="leading-none">
          <h1 className="font-display text-[22px] font-extrabold tracking-tight text-navy">Skemify</h1>
          <p className="mt-0.5 hidden text-[11px] text-muted sm:block">{BRAND.slogan}</p>
        </div>
      </div>

      <nav className="flex">{tab('form', 'Formulir')}{tab('progress', 'Progres')}{tab('guide', 'Info Nilai SKEM')}</nav>

      <button type="button" onClick={() => actions.setView('progress')} className="ml-auto flex items-center gap-3 pb-1.5 text-left" title="Lihat progres SKEM">
        <span className="hidden w-40 sm:block">
          <span className="relative block h-2.5 overflow-hidden rounded-full border border-ink/70 bg-paper">
            <span className="absolute inset-y-0 left-0 bg-sun" style={{ width: `${pct}%` }} />
            <span className="absolute inset-y-0 left-0 bg-leaf" style={{ width: `${pctSah}%` }} />
          </span>
        </span>
        <span className="font-mono text-[13px] font-medium">
          {fmtKredit(p.total)} <span className="text-muted">/ {fmtKredit(p.target)}</span>
        </span>
      </button>

      <details className="relative pb-1.5">
        <summary className="btn btn-outline list-none [&::-webkit-details-marker]:hidden">
          <Icon name="archive" size={15} /> Data
        </summary>
        <div className="absolute right-0 z-30 mt-1.5 flex w-60 flex-col gap-1 rounded-[3px] border-2 border-ink bg-sheet p-2 shadow-[3px_3px_0_var(--color-ink)]">
          <input ref={restore} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void restoreFrom(f); e.target.value = ''; }} />
          <button type="button" className="btn btn-ghost justify-start" onClick={() => void backupNow()}><Icon name="download" size={15} /> Cadangkan semua data</button>
          <button type="button" className="btn btn-ghost justify-start" onClick={() => restore.current?.click()}><Icon name="upload" size={15} /> Pulihkan dari cadangan</button>
          <hr className="my-1 border-line" />
          <button type="button" className="btn btn-ghost justify-start" onClick={() => actions.setPromo(true)}><Icon name="user" size={15} /> Tentang SCRIPTA Team</button>
          <a className="btn btn-ghost justify-start" href={LINK.daftar} target="_blank" rel="noreferrer"><Icon name="link" size={15} /> Sistem Pengajuan</a>
          <a className="btn btn-ghost justify-start" href={LINK.monitor} target="_blank" rel="noreferrer"><Icon name="link" size={15} /> Sistem Monitoring</a>
          <a className="btn btn-ghost justify-start" href={LINK.pedoman} target="_blank" rel="noreferrer"><Icon name="link" size={15} /> Pedoman SKEM</a>
          <p className="px-2 pt-1 text-[11.5px] leading-snug text-muted">Data tersimpan hanya di browser ini. Cadangkan sebelum ganti perangkat atau menghapus data browser.</p>
        </div>
      </details>
    </header>
  );
}
