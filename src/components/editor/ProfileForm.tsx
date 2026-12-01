import { useRef } from 'react';
import { EMPTY_PROFILE } from '@/domain/types';
import { actions, notify, useStore } from '@/state/store';
import { Button, Field } from '@/components/ui/primitives';

/** Gambar tanda tangan diperkecil dan disimpan sebagai PNG supaya ringan di penyimpanan browser. */
async function toSignaturePng(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 600 / bmp.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return canvas.toDataURL('image/png');
}

export function ProfileForm() {
  const profile = useStore((s) => s.profile);
  const picker = useRef<HTMLInputElement>(null);
  const set = actions.updateProfile;

  const onSignature = async (file?: File) => {
    if (!file) return;
    try {
      set({ tandaTangan: await toSignaturePng(file) });
    } catch {
      notify('Gambar tanda tangan tidak bisa dibaca. Pakai JPG atau PNG.', 'error');
    }
  };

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
      <Field label="Tanda tangan (opsional)" hint="Foto tanda tangan di kertas putih. Tercetak di atas nama pada bagian IV.">
        <div className="flex items-center gap-2">
          <input ref={picker} type="file" accept="image/*" hidden onChange={(e) => onSignature(e.target.files?.[0])} />
          <Button icon="upload" onClick={() => picker.current?.click()}>
            {profile.tandaTangan ? 'Ganti' : 'Unggah'}
          </Button>
          {profile.tandaTangan && (
            <>
              <img src={profile.tandaTangan} alt="Tanda tangan tersimpan" className="h-9 rounded-[3px] border border-line bg-white px-1" />
              <Button variant="ghost" onClick={() => set({ tandaTangan: '' })}>
                Hapus
              </Button>
            </>
          )}
        </div>
      </Field>
    </div>
  );
}
