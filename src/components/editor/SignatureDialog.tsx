import { useEffect, useRef, useState } from 'react';
import { signatureFromCanvas, signatureFromImage } from '@/services/signature';
import { actions, notify, useStore } from '@/state/store';
import { Button } from '@/components/ui/primitives';

const W = 560;
const H = 220;

type Mode = 'draw' | 'upload';

function DrawPad({ canvasRef, onInk }: { canvasRef: React.RefObject<HTMLCanvasElement | null>; onInk: () => void }) {
  const last = useRef<{ x: number; y: number } | null>(null);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = pos(e);
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#10182b';
    ctx.beginPath();
    ctx.arc(last.current.x, last.current.y, 1.6 * (e.currentTarget.width / W), 0, Math.PI * 2);
    ctx.fill();
    onInk();
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const p = pos(e);
    const mid = { x: (last.current.x + p.x) / 2, y: (last.current.y + p.y) / 2 };
    ctx.strokeStyle = '#10182b';
    ctx.lineWidth = 3.2 * (e.currentTarget.width / W);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.quadraticCurveTo(last.current.x, last.current.y, mid.x, mid.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };

  return (
    <canvas
      ref={canvasRef}
      width={W * 2}
      height={H * 2}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => (last.current = null)}
      onPointerCancel={() => (last.current = null)}
      aria-label="Area menggambar tanda tangan"
      className="block w-full cursor-crosshair touch-none rounded-[3px] border-2 border-ink bg-white"
      style={{ aspectRatio: `${W} / ${H}`, backgroundImage: 'linear-gradient(transparent calc(100% - 44px), #d8d0bd calc(100% - 44px), #d8d0bd calc(100% - 43px), transparent calc(100% - 43px))' }}
    />
  );
}

/** Buat tanda tangan dengan menggambar di layar (mouse, jari, atau pena) atau dari foto tanda tangan. */
export function SignatureDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const existing = useStore((s) => s.profile.tandaTangan);
  const [mode, setMode] = useState<Mode>('draw');
  const [inked, setInked] = useState(false);
  const [uploaded, setUploaded] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const clear = () => {
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setInked(false);
    setUploaded('');
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      setUploaded(await signatureFromImage(file));
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Gambar tidak bisa dibaca', 'error');
    }
    setBusy(false);
  };

  const save = () => {
    const png = mode === 'draw' ? (canvasRef.current ? signatureFromCanvas(canvasRef.current) : null) : uploaded || null;
    if (!png) {
      notify('Belum ada tanda tangan untuk disimpan', 'error');
      return;
    }
    actions.updateProfile({ tandaTangan: png });
    notify('Tanda tangan disimpan');
    onClose();
  };

  const tab = (m: Mode, label: string) => (
    <button type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`flex-1 border-b-[3px] py-2 text-[13.5px] font-semibold ${mode === m ? 'border-sun text-ink' : 'border-transparent text-muted hover:text-ink'}`}>
      {label}
    </button>
  );

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(600px,94vw)] rounded-[4px] border-2 border-ink bg-sheet p-0 text-ink shadow-[5px_5px_0_var(--color-ink)] backdrop:bg-ink/50">
      <div className="flex flex-col gap-3 p-5">
        <div>
          <h2 className="font-display text-[20px] font-bold">Tanda tangan mahasiswa</h2>
          <p className="text-[13px] text-muted">Tercetak transparan di atas nama pada bagian IV. Tersimpan hanya di browser ini.</p>
        </div>

        <div role="tablist" className="flex border-b border-line">
          {tab('draw', 'Gambar langsung')}
          {tab('upload', 'Unggah foto')}
        </div>

        <div className={mode === 'draw' ? '' : 'hidden'}>
          <DrawPad canvasRef={canvasRef} onInk={() => setInked(true)} />
          <p className="mt-1.5 text-[12px] text-muted">Tanda tangan di dalam kotak. Garis abu-abu hanya penuntun, tidak ikut tercetak.</p>
        </div>

        {mode === 'upload' && (
          <div className="flex flex-col gap-2">
            <input ref={picker} type="file" accept="image/*" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
            <button
              type="button"
              onClick={() => picker.current?.click()}
              className="grid min-h-40 place-items-center rounded-[3px] border-2 border-dashed border-navy/40 bg-white p-4 text-center hover:border-navy"
            >
              {uploaded ? (
                <img src={uploaded} alt="Pratinjau tanda tangan" className="max-h-32" />
              ) : (
                <span className="text-[13.5px] text-muted">{busy ? 'Memproses...' : 'Klik untuk memilih foto tanda tangan. Latar kertas dihapus otomatis.'}</span>
              )}
            </button>
            <p className="text-[12px] text-muted">Foto tinta gelap di kertas putih dengan cahaya merata hasilnya paling bersih.</p>
          </div>
        )}

        {existing && (
          <div className="flex items-center gap-3 rounded-[3px] border border-line-soft bg-white px-3 py-2 text-[12.5px] text-muted">
            <img src={existing} alt="" className="h-8" /> Tanda tangan tersimpan saat ini akan diganti jika kamu menyimpan.
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" onClick={clear} disabled={!inked && !uploaded}>Hapus</Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>Batal</Button>
            <Button variant="primary" icon="check" onClick={save} disabled={mode === 'draw' ? !inked : !uploaded}>Simpan</Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** Ringkasan tanda tangan tersimpan dengan tombol membuat, mengganti, atau menghapus. */
export function SignatureControl() {
  const sig = useStore((s) => s.profile.tandaTangan);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {sig ? (
        <img src={sig} alt="Tanda tangan tersimpan" className="h-10 max-w-32 rounded-[3px] border border-line bg-white px-1.5 object-contain" />
      ) : (
        <span className="text-[13px] text-muted">Belum ada. Kolom tanda tangan dibiarkan kosong untuk diberi tanda tangan basah.</span>
      )}
      <Button icon="edit" onClick={() => setOpen(true)}>{sig ? 'Ganti' : 'Buat tanda tangan'}</Button>
      {sig && <Button variant="ghost" onClick={() => actions.updateProfile({ tandaTangan: '' })}>Hapus</Button>}
      {open && <SignatureDialog onClose={() => setOpen(false)} />}
    </div>
  );
}
