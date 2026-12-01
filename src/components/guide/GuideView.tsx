import { LINK } from '@/domain/catalog';
import { ALUR, DASAR_HUKUM, FAKTA, FAKTOR_NILAI, FAQ, KETENTUAN, KOMPONEN_1, KOMPONEN_2, KOMPONEN_3, PERALIHAN, PJJ, SUMBER } from '@/domain/guide';
import { fmtKredit } from '@/domain/progress';
import { actions, useStore } from '@/state/store';
import { Icon } from '@/components/ui/icons';
import { CreditFooter } from '@/components/layout/ScriptaPromo';
import { KOMPONEN_STYLE } from '@/components/ui/komponen';

function Heading({ no, title, lead }: { no: string; title: string; lead?: string }) {
  return (
    <header className="mb-4">
      <p className="font-mono text-[12px] tracking-widest text-muted uppercase">{no}</p>
      <h2 className="font-display text-[26px] leading-tight font-bold">{title}</h2>
      {lead && <p className="mt-1 max-w-2xl text-[14.5px] text-muted">{lead}</p>}
    </header>
  );
}

function ScoreTable({ komponen, rows, owned }: { komponen: 1 | 2; rows: ReadonlyArray<{ id: string; kegiatan: string; nilai: number }>; owned: Set<string> }) {
  const st = KOMPONEN_STYLE[komponen];
  const total = rows.reduce((a, r) => a + r.nilai, 0);
  return (
    <div className="overflow-hidden rounded-[3px] border-2 border-ink bg-sheet shadow-[4px_4px_0_var(--color-ink)]">
      <div className={`flex items-center justify-between px-4 py-2.5 ${st.soft}`}>
        <h3 className="font-display text-[17px] font-bold">Komponen {komponen}</h3>
        <span className="font-mono text-[13px] font-medium">Total {fmtKredit(total)}</span>
      </div>
      <ul>
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-3 border-t border-line-soft px-4 py-2.5">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${owned.has(r.id) ? 'border-leaf bg-leaf text-white' : 'border-line bg-white text-transparent'}`} aria-label={owned.has(r.id) ? 'Sudah ada di daftarmu' : 'Belum ada di daftarmu'}>
              <Icon name="check" size={12} />
            </span>
            <span className="min-w-0 flex-1 text-[14.5px] font-semibold">{r.kegiatan}</span>
            <span className="font-mono text-[15px] font-medium">{fmtKredit(r.nilai)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Pita komposisi 3,0: dua komponen wajib bernilai tetap, sisanya datang dari Komponen 3. */
function Composition() {
  const k1 = KOMPONEN_1.reduce((a, r) => a + r.nilai, 0);
  const k2 = KOMPONEN_2.reduce((a, r) => a + r.nilai, 0);
  const sisa = Math.round((3 - k1 - k2) * 100) / 100;
  const part = (n: number, label: string, k: 1 | 2 | 3) => (
    <div className="flex min-w-0 flex-col justify-between border-r-2 border-ink px-3 py-2 last:border-r-0" style={{ width: `${(n / 3) * 100}%`, background: KOMPONEN_STYLE[k].bar }}>
      <span className="font-mono text-[17px] font-medium text-ink">{fmtKredit(n)}</span>
      <span className="truncate text-[11.5px] font-semibold text-ink/80">{label}</span>
    </div>
  );
  return (
    <div>
      <div className="flex h-20 overflow-hidden rounded-[3px] border-2 border-ink shadow-[4px_4px_0_var(--color-ink)]" role="img" aria-label={`Komposisi 3,0: Komponen 1 ${k1}, Komponen 2 ${k2}, Komponen 3 sisanya ${sisa}`}>
        {part(k1, 'Komponen 1', 1)}
        {part(k2, 'Komp. 2', 2)}
        {part(sisa, 'Komponen 3 (sisa)', 3)}
      </div>
      <p className="mt-2 text-[12.5px] text-muted">Komponen 1 dan 2 punya kegiatan dan nilai tetap. Jika keduanya terpenuhi penuh, sisa {fmtKredit(sisa)} dikumpulkan dari Komponen 3 (selisih dihitung dari tabel di atas).</p>
    </div>
  );
}

export function GuideView() {
  const entries = useStore((s) => s.entries);
  const owned = new Set(entries.filter((e) => e.status !== 'ditolak').map((e) => e.kategori));

  return (
    <div className="pb-14">
      <section className="border-b-2 border-ink bg-navy text-sheet">
        <div className="mx-auto max-w-5xl px-5 py-9">
          <p className="font-mono text-[12px] tracking-widest text-sun uppercase">Info Nilai SKEM</p>
          <h1 className="mt-1 max-w-3xl font-display text-[34px] leading-[1.08] font-extrabold sm:text-[44px]">Berapa nilai tiap kegiatan, dan apa saja yang wajib?</h1>
          <p className="mt-3 max-w-2xl text-[15.5px] text-sheet/80">Ringkasan aturan SKEM PENS dari materi sosialisasi Kemahasiswaan, supaya kamu tahu mana kegiatan yang perlu dikejar lebih dulu.</p>
          <dl className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {FAKTA.map((f) => (
              <div key={f.label} className="rounded-[3px] border-2 border-sheet/25 bg-white/5 p-3.5">
                <dt className="font-display text-[30px] leading-none font-extrabold text-sun">{f.nilai}</dt>
                <dd className="mt-1.5 text-[13px] font-semibold">{f.label}</dd>
                <dd className="mt-0.5 text-[12px] leading-snug text-sheet/65">{f.catatan}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto flex max-w-5xl flex-col gap-12 px-5 pt-10">
        <section>
          <Heading no="01 · Nilai kegiatan" title="Dua komponen tetap, satu bebas" lead="Centang hijau menandai kegiatan yang sudah ada di daftar Skemify-mu." />
          <div className="grid gap-5 md:grid-cols-2">
            <ScoreTable komponen={1} rows={KOMPONEN_1} owned={owned} />
            <div className="flex flex-col gap-5">
              <ScoreTable komponen={2} rows={KOMPONEN_2} owned={owned} />
              <div className="rounded-[3px] border-2 border-ink bg-sheet p-4 shadow-[4px_4px_0_var(--color-ink)]">
                <h3 className="font-display text-[17px] font-bold">Nilai ditentukan oleh</h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {FAKTOR_NILAI.map((f) => <li key={f} className="rounded-full border border-line bg-white px-3 py-1 text-[13px] font-medium">{f}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section>
          <Heading no="02 · Komponen 3" title="Minat, bakat, organisasi, dan kompetisi" lead="Bentuknya fleksibel tetapi tetap wajib. Nilai bervariasi menurut tingkat kegiatan dan peran atau prestasi, dan setiap kegiatan wajib disertai bukti resmi." />
          <div className="grid gap-3 sm:grid-cols-2">
            {KOMPONEN_3.map((k, i) => (
              <article key={k.kategori} className="flex gap-3 rounded-[3px] border-2 border-ink bg-sheet p-4">
                <span className="font-display text-[28px] leading-none font-extrabold text-sun [-webkit-text-stroke:1.5px_var(--color-ink)]">{i + 1}</span>
                <div>
                  <h3 className="font-display text-[16.5px] font-bold">{k.kategori}</h3>
                  <p className="mt-0.5 text-[13.5px] text-muted">{k.contoh}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <Heading no="03 · Komposisi" title="Bagaimana 3,0 terbentuk" />
          <Composition />
        </section>

        <section>
          <Heading no="04 · Alur" title="Dari kegiatan sampai nilai tercatat" />
          <ol className="grid gap-3 md:grid-cols-5">
            {ALUR.map((a, i) => (
              <li key={a.judul} className="relative flex flex-col rounded-[3px] border-2 border-ink bg-sheet p-3.5">
                <span className="mb-2 grid size-8 place-items-center rounded-full border-2 border-ink bg-sun font-display text-[16px] font-extrabold">{i + 1}</span>
                <h3 className="font-display text-[15.5px] leading-tight font-bold">{a.judul}</h3>
                <p className="mt-1 flex-1 text-[13px] leading-snug text-muted">{a.isi}</p>
                {a.tautan && (
                  <a href={a.tautan.href} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-navy underline underline-offset-2">
                    <Icon name="link" size={12} />{a.tautan.teks}
                  </a>
                )}
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => actions.setView('form')} className="btn btn-primary mt-5">
            <Icon name="plus" size={15} /> Mulai isi formulir
          </button>
        </section>

        <section className="grid gap-8 md:grid-cols-2">
          <div>
            <Heading no="05 · Perhatikan" title="Ketentuan dan konsekuensi" />
            <ul className="flex flex-col gap-2">
              {KETENTUAN.map((k) => (
                <li key={k.kondisi} className="rounded-[3px] border border-line bg-sheet p-3.5">
                  <p className="text-[14px] font-semibold">{k.kondisi}</p>
                  <p className="mt-0.5 flex gap-1.5 text-[13.5px] text-muted"><Icon name="chevron" size={14} className="mt-0.5" />{k.dampak}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-8">
            <div>
              <Heading no="06 · Program PJJ" title="Bedanya dengan reguler" />
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[14px] marker:text-sun">
                {PJJ.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
            <div>
              <Heading no="07 · Peralihan" title="Ketentuan peralihan" />
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[14px] marker:text-sun">
                {PERALIHAN.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section>
          <Heading no="08 · Tanya jawab" title="Pertanyaan yang sering muncul" />
          <div className="flex flex-col gap-2">
            {FAQ.map((f) => (
              <details key={f.tanya} className="group rounded-[3px] border border-line bg-sheet open:border-ink open:shadow-[3px_3px_0_var(--color-ink)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[14.5px] font-semibold [&::-webkit-details-marker]:hidden">
                  {f.tanya}
                  <Icon name="chevron" size={16} className="transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-4 pb-3.5 text-[14px] text-muted">{f.jawab}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="border-t-2 border-ink pt-4 text-[12.5px] leading-relaxed text-muted">
          <p>Sumber: {SUMBER}. Dasar pelaksanaan: {DASAR_HUKUM.join('; ')}.</p>
          <p className="mt-1">
            Rujukan resmi:{' '}
            <a className="font-semibold text-navy underline underline-offset-2" href={LINK.pedoman} target="_blank" rel="noreferrer">pens.id/skem-pedoman</a>. Nilai Komponen 3 per kegiatan mengikuti pedoman tersebut dan dapat berubah, selalu cek versi terbaru.
          </p>
          <CreditFooter className="mt-4" />
        </footer>
      </div>
    </div>
  );
}
