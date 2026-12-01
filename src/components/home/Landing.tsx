import { useRef } from 'react';
import { BRAND } from '@/domain/brand';
import { importFiles } from '@/state/commands';
import { actions } from '@/state/store';
import { CatalogGrid, DropArea } from '@/components/editor/Picker';
import { CreditFooter } from '@/components/layout/ScriptaPromo';
import { Icon, type IconName } from '@/components/ui/icons';

/** Ilustrasi dekoratif: tumpukan formulir dengan kolom yang terisi dan maskot. */
function HeroArt() {
  const row = (label: string, value: string, hot = false) => (
    <div className="flex items-center gap-2 border-t border-line px-2.5 py-1.5 text-[11px] first:border-t-0">
      <span className="w-[72px] shrink-0 text-muted">{label}</span>
      <span className={`min-w-0 truncate rounded-[2px] px-1 font-semibold ${hot ? 'bg-sun' : ''}`}>{value}</span>
    </div>
  );
  return (
    <div className="relative mx-auto h-[400px] w-full max-w-[470px] select-none" aria-hidden="true">
      <div className="absolute top-8 left-3 h-[290px] w-[290px] rotate-[-7deg] rounded-[4px] border-2 border-ink bg-sheet shadow-[5px_5px_0_var(--color-ink)]" />
      <div className="absolute top-5 left-8 h-[290px] w-[290px] rotate-[-2.5deg] rounded-[4px] border-2 border-ink bg-white shadow-[5px_5px_0_var(--color-ink)]" />
      <div className="animate-float absolute top-2 left-8 w-[300px] rotate-[3deg] rounded-[4px] border-2 border-ink bg-white shadow-[6px_6px_0_var(--color-ink)]">
        <div className="flex items-center gap-2 border-b-2 border-ink bg-navy px-3 py-2 text-sheet">
          <span className="font-display text-[12px] font-extrabold tracking-wide">FORMULIR KEGIATAN SKEM</span>
        </div>
        <div className="m-2.5 rounded-[2px] border border-line">
          {row('Nama', 'Budi Santoso')}
          {row('NRP', '3124500001')}
          {row('Kegiatan', 'Webinar Keamanan Siber', true)}
          {row('Tanggal', '12 Mei 2026', true)}
          {row('Platform', 'Zoom Meeting', true)}
          {row('Penyelenggara', 'HMIF', true)}
        </div>
        <p className="px-3 pb-2.5 text-[10.5px] font-semibold text-leaf">Terisi dari sertifikat</p>
      </div>

      <div className="absolute -top-1 right-0 grid size-[104px] rotate-[10deg] place-items-center rounded-full border-2 border-ink bg-sun text-center shadow-[3px_3px_0_var(--color-ink)]">
        <span className="font-display text-[21px] leading-none font-extrabold">0,02<span className="block text-[11px] font-bold tracking-wide">SKEM</span></span>
      </div>
      <span className="absolute bottom-24 left-0 rotate-[-5deg] rounded-full border-2 border-ink bg-leaf-soft px-3 py-1 text-[12px] font-bold text-[#1c6a38] shadow-[2px_2px_0_var(--color-ink)]">PDF siap cetak</span>
      <div className="animate-float-slow absolute right-[-6px] bottom-[-30px] grid size-[236px] place-items-center rounded-full border-2 border-ink bg-navy shadow-[5px_5px_0_var(--color-ink)]">
        <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" className="w-[158px] translate-x-1" />
      </div>
    </div>
  );
}

const STEPS: Array<{ icon: IconName; judul: string; isi: string }> = [
  { icon: 'upload', judul: 'Jatuhkan sertifikat', isi: 'Satu atau puluhan sekaligus. Satu berkas menjadi satu formulir, terisi dari nama berkas dan teks di dalam PDF.' },
  { icon: 'eye', judul: 'Cek di pratinjau', isi: 'Formulir resmi PENS tampil langsung dan berubah saat kamu mengetik. Yang kamu lihat adalah yang tercetak.' },
  { icon: 'layers', judul: 'Cetak, minta TTD, ajukan', isi: 'Satu PDF gabungan untuk dicetak sekali jalan, atau ZIP satu PDF per kegiatan untuk diunggah.' },
];

export function Landing() {
  const picker = useRef<HTMLInputElement>(null);

  return (
    <div className="pb-4">
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pt-10 pb-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-sheet px-3 py-1 text-[12.5px] font-bold shadow-[2px_2px_0_var(--color-ink)]">
            <i className="size-2 rounded-full bg-leaf" /> Untuk mahasiswa PENS
          </p>
          <h1 className="font-display text-[44px] leading-[1.02] font-extrabold tracking-tight sm:text-[60px]">
            Sertifikat masuk,
            <br />
            <span className="relative inline-block">
              <span className="absolute inset-x-[-6px] bottom-[3px] -z-0 h-[0.42em] -rotate-1 bg-sun" aria-hidden="true" />
              <span className="relative">formulir jadi.</span>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink/85">
            Syarat lulusnya 3,0 SKEM, sementara satu kegiatan sering cuma bernilai 0,02 sampai 0,1. Artinya belasan sampai puluhan formulir yang isinya hampir sama, semuanya diketik ulang dan dicetak satu per satu.
          </p>
          <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-ink/85">
            <strong>{BRAND.name}</strong> membaca sertifikatmu, mengisi formulir resmi PENS, dan menyusunnya siap cetak. Kamu tinggal memeriksa, mencetak, lalu mengumpulkan tanda tangan sekali jalan.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <input ref={picker} type="file" multiple accept="application/pdf,image/*" hidden onChange={(e) => { void importFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
            <button type="button" onClick={() => picker.current?.click()} className="btn btn-primary px-5 py-3 text-[15px]">
              <Icon name="upload" size={18} /> Mulai dari sertifikat
            </button>
            <button type="button" onClick={() => actions.setView('guide')} className="btn btn-outline px-5 py-3 text-[15px]">
              Lihat info nilai SKEM
            </button>
          </div>
          <p className="mt-3 text-[12.5px] text-muted">Tanpa akun dan tanpa unggah ke server. Semua berjalan di browsermu.</p>
        </div>
        <HeroArt />
      </section>

      <section className="border-y-2 border-ink bg-navy text-sheet">
        <dl className="mx-auto grid max-w-6xl grid-cols-1 divide-sheet/20 px-5 sm:grid-cols-3 sm:divide-x">
          {[
            ['3,0', 'SKEM minimum untuk lulus'],
            ['±60', 'formulir bila tiap kegiatan bernilai 0,05'],
            ['1×', 'isi identitas, dipakai di semua formulir'],
          ].map(([n, t]) => (
            <div key={t} className="flex items-center gap-4 py-5 sm:px-6 sm:first:pl-0">
              <dt className="font-display text-[40px] leading-none font-extrabold text-sun">{n}</dt>
              <dd className="max-w-[16ch] text-[13.5px] leading-snug text-sheet/85">{t}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <p className="font-mono text-[12px] tracking-widest text-muted uppercase">Cara kerja</p>
        <h2 className="font-display text-[32px] leading-tight font-bold">Tiga langkah, bukan tiga puluh kali ketik</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.judul} className="relative rounded-[4px] border-2 border-ink bg-sheet p-5 shadow-[4px_4px_0_var(--color-ink)]">
              <span className="absolute -top-4 left-4 grid size-8 place-items-center rounded-full border-2 border-ink bg-sun font-display text-[16px] font-extrabold">{i + 1}</span>
              <Icon name={s.icon} size={26} className="mt-2 text-navy" />
              <h3 className="mt-3 font-display text-[19px] font-bold">{s.judul}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-muted">{s.isi}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-5 pb-12 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="font-display text-[26px] font-bold">Mulai sekarang</h2>
          <p className="mb-4 mt-1 text-[14.5px] text-muted">Cukup jatuhkan sertifikat. Identitasmu diisi sekali saat formulir pertama terbuka.</p>
          <DropArea big />
        </div>
        <div>
          <h2 className="font-display text-[26px] font-bold">Atau pilih jenis kegiatan</h2>
          <p className="mb-4 mt-1 text-[14.5px] text-muted">PKKMB, OPP, LKMM, dan Mentoring sudah membawa nama dan nilai kreditnya.</p>
          <CatalogGrid />
        </div>
      </section>

      <div className="mx-auto max-w-6xl border-t border-line px-5 pt-5 pb-6">
        <CreditFooter />
      </div>
    </div>
  );
}
