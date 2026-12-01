import { EMPTY_PROFILE } from '@/domain/types';
import { actions, useStore } from '@/state/store';
import { Field } from '@/components/ui/primitives';
import { SignatureControl } from './SignatureDialog';

export function ProfileForm() {
  const profile = useStore((s) => s.profile);
  const set = actions.updateProfile;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Field label="Nama lengkap" htmlFor="p-nama" className="sm:col-span-2">
        <input id="p-nama" className="input" autoComplete="name" value={profile.nama} onChange={(e) => set({ nama: e.target.value })} />
      </Field>
      <Field label="NRP" htmlFor="p-nrp">
        <input id="p-nrp" className="input font-mono" inputMode="numeric" value={profile.nrp} onChange={(e) => set({ nrp: e.target.value })} />
      </Field>
      <Field label="Program" htmlFor="p-program" hint="PJJ: ketiga komponen opsional.">
        <select id="p-program" className="input" value={profile.program} onChange={(e) => set({ program: e.target.value as 'reguler' | 'pjj' })}>
          <option value="reguler">Reguler</option>
          <option value="pjj">PJJ</option>
        </select>
      </Field>
      <Field label="Program studi" htmlFor="p-prodi">
        <input id="p-prodi" className="input" placeholder="mis. D3 Teknik Informatika" value={profile.prodi} onChange={(e) => set({ prodi: e.target.value })} />
      </Field>
      <Field label="Departemen" htmlFor="p-dept">
        <input id="p-dept" className="input" value={profile.departemen} onChange={(e) => set({ departemen: e.target.value })} />
      </Field>
      <Field label="Verifikator (Dosen Wali)" htmlFor="p-verif">
        <input id="p-verif" className="input" value={profile.verifikator} onChange={(e) => set({ verifikator: e.target.value })} />
      </Field>
      <Field label="Jabatan verifikator" htmlFor="p-jab">
        <input id="p-jab" className="input" value={profile.jabatanVerifikator} onChange={(e) => set({ jabatanVerifikator: e.target.value })} />
      </Field>
      <Field label="Kota pada pernyataan" htmlFor="p-kota">
        <input id="p-kota" className="input" value={profile.kota || EMPTY_PROFILE.kota} onChange={(e) => set({ kota: e.target.value })} />
      </Field>
      <Field label="Tanda tangan mahasiswa (opsional)" className="sm:col-span-2">
        <SignatureControl />
      </Field>
    </div>
  );
}
