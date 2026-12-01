import { useMemo, useState } from 'react';
import { collectHistory, entryMissing, entryTitle, profileMissing } from '@/domain/entry';
import { getCatalog } from '@/domain/catalog';
import type { Entry } from '@/domain/types';
import { todayISO } from '@/domain/dates';
import { exportSingle } from '@/services/exporter';
import { actions, notify, useStore } from '@/state/store';
import { KOMPONEN_STYLE } from '@/components/ui/komponen';
import { Button, Section, StatusBadge } from '@/components/ui/primitives';
import { ActivityFields } from './ActivityFields';
import { EvidenceFiles } from './EvidenceFiles';
import { ProfileForm } from './ProfileForm';
import { SignatureControl } from './SignatureDialog';
import { StatusPanel } from './StatusPanel';
import { Suggestions } from './Suggestions';

function ProfileSection() {
  const profile = useStore((s) => s.profile);
  const missing = profileMissing(profile);
  // Terbuka hanya jika profil belum lengkap saat bagian ini muncul; tidak menutup sendiri saat sedang diketik.
  const [open, setOpen] = useState(() => missing.length > 0);

  return (
    <Section
      no="I."
      title="Identitas Mahasiswa"
      aside={
        <Button variant="ghost" icon={open ? 'check' : 'edit'} disabled={open && missing.length > 0} onClick={() => setOpen((v) => !v)}>
          {open ? 'Selesai' : 'Ubah'}
        </Button>
      }
    >
      {open ? (
        <>
          <p className="mb-3 text-[13px] text-muted">Isi sekali saja. Data ini dipakai di semua formulir dan tersimpan di browser ini.</p>
          <ProfileForm />
        </>
      ) : (
        <p className="text-[14px] leading-relaxed">
          <strong>{profile.nama}</strong> <span className="font-mono text-[13px] text-muted">{profile.nrp}</span>
          <br />
          <span className="text-muted">{[profile.prodi, profile.departemen].filter(Boolean).join(' · ')}</span>
        </p>
      )}
    </Section>
  );
}

function VerifierSection({ entry }: { entry: Entry }) {
  const profile = useStore((s) => s.profile);
  return (
    <Section no="III." title="Verifikasi">
      <label className="flex cursor-pointer items-start gap-2 text-[14px]">
        <input type="checkbox" className="mt-1 size-4 accent-[var(--color-navy)]" checked={entry.isiVerifikator} onChange={(e) => actions.updateEntry(entry.id, { isiVerifikator: e.target.checked })} />
        <span>
          Cetak nama dan jabatan verifikator
          <span className="block text-[12.5px] text-muted">
            {entry.isiVerifikator && profile.verifikator
              ? `${profile.verifikator}, ${profile.jabatanVerifikator}. Ubah di bagian Identitas.`
              : 'Dikosongkan, Dosen Wali menulis sendiri.'}
          </span>
        </span>
      </label>
      <p className="mt-2 text-[12.5px] text-muted">Tanggal verifikasi, keputusan, dan tanda tangan diisi langsung oleh dosen di kertas.</p>
    </Section>
  );
}

function StatementSection({ entry }: { entry: Entry }) {
  const auto = entry.tanggalSurat === null;
  return (
    <Section no="IV." title="Pernyataan Mahasiswa">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-[14px]">
          <input type="checkbox" className="size-4 accent-[var(--color-navy)]" checked={auto} onChange={(e) => actions.updateEntry(entry.id, { tanggalSurat: e.target.checked ? null : todayISO() })} />
          Tanggal hari ekspor (otomatis)
        </label>
        {!auto && <input type="date" aria-label="Tanggal pernyataan" className="input w-auto font-mono" value={entry.tanggalSurat ?? ''} onChange={(e) => actions.updateEntry(entry.id, { tanggalSurat: e.target.value || null })} />}
      </div>
      <div className="mt-3 flex flex-col gap-1.5">
        <span className="label">Tanda tangan mahasiswa</span>
        <SignatureControl />
      </div>
    </Section>
  );
}

export function EntryEditor({ entry }: { entry: Entry }) {
  const profile = useStore((s) => s.profile);
  const entries = useStore((s) => s.entries);
  const history = useMemo(() => collectHistory(entries), [entries]);
  const missing = [...profileMissing(profile), ...entryMissing(entry)];

  const download = async () => {
    try {
      await exportSingle(profile, entry);
      if (entry.status === 'draf') actions.updateEntry(entry.id, { status: 'dicetak' });
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Gagal membuat PDF', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`inline-block rounded-[3px] px-2 py-0.5 font-mono text-[11px] font-medium tracking-wider uppercase ${KOMPONEN_STYLE[getCatalog(entry.kategori).komponen].soft} ${KOMPONEN_STYLE[getCatalog(entry.kategori).komponen].text}`}>Komponen {getCatalog(entry.kategori).komponen} · {getCatalog(entry.kategori).label}</p>
          <h2 className="font-display text-[22px] leading-tight font-bold break-words">{entryTitle(entry)}</h2>
          <div className="mt-1.5">
            <StatusBadge status={entry.status} />
          </div>
        </div>
        <div className="flex gap-1.5">
          <Button variant="ghost" icon="copy" onClick={() => actions.duplicate(entry.id)} title="Salin isian ke kegiatan baru">
            Duplikat
          </Button>
          <Button variant="danger" icon="trash" onClick={() => void actions.remove([entry.id])} aria-label="Hapus kegiatan" />
        </div>
      </header>

      {missing.length > 0 ? (
        <p className="rounded-[3px] border border-sun bg-sun-soft px-3 py-2 text-[13px]">
          <strong>Belum lengkap:</strong> {missing.join(', ')}.
        </p>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-[3px] border border-leaf/40 bg-leaf-soft px-3 py-2 text-[13px] text-[#1c6a38]">
          <span>
            <strong>Siap dicetak.</strong> Semua kolom formulir terisi.
          </span>
          <Button variant="primary" icon="download" onClick={() => void download()}>
            Unduh PDF
          </Button>
        </div>
      )}

      <ProfileSection />

      <Section no="II." title="Informasi Kegiatan">
        <div className="flex flex-col gap-4">
          <EvidenceFiles entry={entry} />
          <Suggestions entry={entry} />
          <ActivityFields entry={entry} history={history} />
        </div>
      </Section>

      <VerifierSection entry={entry} />
      <StatementSection entry={entry} />

      <Section no="" title="Status dan langkah berikutnya">
        <StatusPanel entry={entry} profile={profile} />
      </Section>
    </div>
  );
}
