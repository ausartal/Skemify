import { KOMPONEN_INFO } from '@/domain/catalog';
import { AKTIVITAS, INTERNASIONAL, NILAI_TERTINGGI } from '@/domain/nilai';
import { computeProgress, fmtKredit } from '@/domain/progress';
import { KOMPONEN_1, KOMPONEN_2 } from '@/domain/guide';
import { useStore } from '@/state/store';
import { Icon } from '@/components/ui/icons';

/** Judul pendek untuk daftar ringkas: ambil bagian setelah titik dua, buang keterangan di dalam kurung atau setelah garis miring. */
const shortTitle = (judul: string) => {
  const inti = judul.includes(':') ? judul.split(':').slice(1).join(':') : judul;
  return inti.split(/[(/]/)[0].replace(/^\s*Prestasi dalam /, '').trim();
};

const CONTOH_NILAI = [1.5, 1.2, 0.9, 0.6, 0.3, 0.15, 0.1, 0.05];

/** Sorotan: kegiatan bernilai tinggi (hampir semuanya internasional) dan berapa kegiatan yang dibutuhkan untuk menutup sisa Komponen 3. */
export function Strategi() {
  const entries = useStore((s) => s.entries);
  const reguler = useStore((s) => s.profile.program) === 'reguler';
  const p = computeProgress(entries);

  const wajib = KOMPONEN_1.reduce((a, r) => a + r.nilai, 0) + KOMPONEN_2.reduce((a, r) => a + r.nilai, 0);
  const k3 = p.komponen[2];
  const butuh = reguler ? Math.max(0, Math.round((p.target - wajib - k3.sah - k3.menunggu) * 1000) / 1000) : Math.max(0, Math.round((p.target - p.total) * 1000) / 1000);
  const dasarSisa = reguler ? p.target - wajib : p.target;

  const tinggi = AKTIVITAS.flatMap((a) => a.opsi.filter((o) => o.nilai >= 1.3).map((o) => ({ a, o })))
    .sort((x, y) => y.o.nilai - x.o.nilai || shortTitle(x.a.judul).localeCompare(shortTitle(y.a.judul)))
    .slice(0, 12);
  const semuaInternasional = tinggi.every(({ o }) => o.tingkat.startsWith(INTERNASIONAL));

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="rounded-[4px] border-2 border-ink bg-sheet p-5 shadow-[5px_5px_0_var(--color-ink)]">
        <p className="font-mono text-[11px] tracking-widest text-muted uppercase">Di mana poin terbesar</p>
        <h3 className="mt-1 font-display text-[24px] leading-tight font-extrabold">
          Satu prestasi internasional bisa bernilai {fmtKredit(NILAI_TERTINGGI)}.
        </h3>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          {reguler
            ? `Komponen 1 dan 2 memberi ${fmtKredit(wajib)}, jadi sisa ${fmtKredit(p.target - wajib)} datang dari Komponen 3. `
            : ''}
          Tingkat internasional (peserta dari sedikitnya 3 negara) adalah yang tertinggi di hampir semua jenis kegiatan.
          {semuaInternasional ? ' Semua kegiatan di bawah ini bernilai 1,3 atau lebih dan seluruhnya internasional.' : ''}
        </p>
        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {tinggi.map(({ a, o }) => (
            <li key={`${a.id}-${o.tingkat}-${o.peran}`} className="flex items-center gap-2.5 rounded-[3px] border border-line bg-white px-2.5 py-1.5">
              <span className="grid min-w-11 place-items-center rounded-[3px] bg-sun px-1.5 py-1 font-mono text-[13px] font-medium">{fmtKredit(o.nilai)}</span>
              <span className="min-w-0 text-[12.5px] leading-tight">
                <span className="block truncate font-semibold">{shortTitle(a.judul)}</span>
                <span className="block truncate text-muted">{[o.tingkat, o.peran].filter(Boolean).join(' · ')}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-[4px] border-2 border-ink bg-navy p-5 text-sheet shadow-[5px_5px_0_var(--color-ink)]">
        <p className="font-mono text-[11px] tracking-widest text-sun uppercase">Butuh berapa kegiatan?</p>
        <h3 className="mt-1 font-display text-[22px] leading-tight font-extrabold">
          {butuh > 0 ? `Untuk menutup sisa ${fmtKredit(butuh)}` : 'Sisa Komponen 3 sudah tertutup'}
        </h3>
        <p className="mt-1 text-[12.5px] text-sheet/70">
          {entries.length === 0
            ? `Dihitung dari ${fmtKredit(dasarSisa)}, belum ada kegiatan di daftarmu.`
            : `Dihitung dari datamu: ${fmtKredit(p.total)} dari ${fmtKredit(p.target)} (${KOMPONEN_INFO[3].nama}).`}
        </p>
        <ul className="mt-3 flex flex-col gap-1.5">
          {CONTOH_NILAI.map((n) => {
            const jumlah = Math.ceil((butuh > 0 ? butuh : dasarSisa) / n - 1e-9);
            return (
              <li key={n} className="flex items-center gap-3 text-[13px]">
                <span className="w-12 text-right font-mono text-sheet/80">{fmtKredit(n)}</span>
                <span className="relative h-5 flex-1 overflow-hidden rounded-[2px] bg-white/10">
                  <span className="absolute inset-y-0 left-0 bg-sun" style={{ width: `${Math.min(100, (jumlah / 26) * 100)}%` }} />
                </span>
                <span className="w-24 shrink-0 font-semibold">
                  <span className="font-mono text-[15px] text-sun">{jumlah}</span> kegiatan
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 flex items-start gap-1.5 text-[12.5px] leading-snug text-sheet/75">
          <Icon name="layers" size={14} className="mt-0.5" />
          Kegiatan bernilai kecil berarti banyak formulir. Di situlah Skemify menghemat waktumu.
        </p>
      </div>
    </div>
  );
}
