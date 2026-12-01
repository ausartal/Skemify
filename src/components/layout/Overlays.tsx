import { useStore } from '@/state/store';
import { Icon } from '@/components/ui/icons';

export function Toast() {
  const notice = useStore((s) => s.notice);
  if (!notice) return null;
  return (
    <div role="status" className={`fixed bottom-16 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 rounded-[3px] border-2 border-ink px-4 py-2 text-[13.5px] font-medium shadow-[3px_3px_0_var(--color-ink)] lg:bottom-6 ${notice.tone === 'error' ? 'bg-brick-soft text-brick' : 'bg-sheet text-ink'}`}>
      {notice.text}
    </div>
  );
}

export function DropOverlay({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center bg-navy/70 backdrop-blur-[1px]">
      <div className="flex flex-col items-center gap-2 rounded-[4px] border-2 border-dashed border-sun bg-ink/90 px-10 py-8 text-sheet">
        <Icon name="upload" size={32} className="text-sun" />
        <p className="font-display text-[20px] font-bold">Lepas untuk membuat formulir</p>
        <p className="text-[13px] opacity-80">Satu formulir per berkas, terisi dari nama dan teks sertifikat.</p>
      </div>
    </div>
  );
}
