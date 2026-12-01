import { useEffect, useRef } from 'react';
import { BRAND, SCRIPTA } from '@/domain/brand';
import { actions, useStore } from '@/state/store';
import { Icon } from '@/components/ui/icons';

export function ScriptaMark({ size = 44 }: { size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-[6px] border-2 border-ink bg-sun font-display font-extrabold text-ink shadow-[3px_3px_0_var(--color-ink)]"
      style={{ width: size, height: size, fontSize: size * 0.58 }}
      aria-hidden="true"
    >
      S
    </span>
  );
}

/** Popup perkenalan SCRIPTA Team: tampil sekali tiap sesi browser, bisa dibuka lagi dari menu Data. */
export function ScriptaPromo() {
  const open = useStore((s) => s.promoOpen);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => actions.setPromo(false);

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="promo m-auto w-[min(540px,94vw)] overflow-visible rounded-[6px] border-2 border-ink bg-sheet p-0 text-ink shadow-[7px_7px_0_var(--color-ink)] backdrop:bg-ink/60 backdrop:backdrop-blur-[2px]"
    >
      <div className="relative overflow-hidden rounded-[4px]">
        <div className="flex items-center gap-4 border-b-2 border-ink bg-navy px-6 py-5 text-sheet">
          <ScriptaMark size={52} />
          <div>
            <p className="font-mono text-[11px] tracking-widest text-sun uppercase">Dipersembahkan oleh</p>
            <h2 className="font-display text-[28px] leading-none font-extrabold">{SCRIPTA.team}</h2>
          </div>
        </div>

        <div className="flex flex-col gap-4 px-6 py-5">
          <p className="text-[15.5px] leading-relaxed">
            <strong>{BRAND.name}</strong> adalah project hasil karya <strong>{SCRIPTA.team}</strong>, dibuat untuk membantu mahasiswa PENS menyelesaikan urusan SKEM tanpa mengetik ulang formulir berkali-kali.
          </p>

          <div className="rounded-[4px] border-2 border-dashed border-ink/40 bg-sun-soft/70 p-4">
            <p className="font-display text-[18px] leading-snug font-bold">Punya ide project sejenis?</p>
            <p className="mt-1 text-[14px] leading-relaxed text-ink/80">
              Butuh website, aplikasi, atau tools yang menyelesaikan masalah nyata di kampus, organisasi, atau bisnismu? Ceritakan kebutuhanmu, {SCRIPTA.team} siap membantu mewujudkannya.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={SCRIPTA.siteUrl} target="_blank" rel="noreferrer" className="btn btn-primary flex-1 py-2.5">
              <Icon name="link" size={15} /> Kunjungi {SCRIPTA.site}
            </a>
            <a href={SCRIPTA.mailto} className="btn btn-outline flex-1 py-2.5">
              Hubungi kami
            </a>
          </div>
          <p className="text-center text-[12.5px] text-muted">
            Email: <a className="font-semibold text-navy underline underline-offset-2" href={SCRIPTA.mailto}>{SCRIPTA.email}</a>
          </p>

          <button type="button" onClick={close} className="btn btn-ghost mx-auto">
            Lanjut ke {BRAND.name}
          </button>
        </div>
      </div>
    </dialog>
  );
}

/** Baris kredit kecil di bawah halaman. */
export function CreditFooter({ className = '' }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-muted ${className}`}>
      <ScriptaMark size={20} />
      <span>
        Dibuat oleh <strong className="text-ink">{SCRIPTA.team}</strong>
      </span>
      <span aria-hidden="true">·</span>
      <a className="font-semibold text-navy underline underline-offset-2" href={SCRIPTA.siteUrl} target="_blank" rel="noreferrer">{SCRIPTA.site}</a>
      <span aria-hidden="true">·</span>
      <a className="font-semibold text-navy underline underline-offset-2" href={SCRIPTA.mailto}>{SCRIPTA.email}</a>
    </p>
  );
}
