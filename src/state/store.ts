import { useSyncExternalStore } from 'react';
import { newEntry } from '@/domain/entry';
import { EMPTY_PROFILE, type AppData, type Attachment, type Entry, type Profile } from '@/domain/types';
import { delFile } from '@/services/files';

const STORAGE_KEY = 'skemify:data:v1';

export type View = 'form' | 'progress' | 'guide';

export interface State extends AppData {
  selectedId: string | null;
  checked: string[];
  view: View;
  /** popup SCRIPTA: terbuka sekali per sesi browser */
  promoOpen: boolean;
  notice: { id: number; text: string; tone: 'info' | 'error' } | null;
}

function load(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as Partial<AppData>;
      return {
        profile: { ...EMPTY_PROFILE, ...data.profile },
        entries: Array.isArray(data.entries) ? data.entries : [],
      };
    }
  } catch {
    // data rusak: mulai dari kosong
  }
  return { profile: { ...EMPTY_PROFILE }, entries: [] };
}

const PROMO_KEY = 'skemify:promo-seen';
const promoSeen = (() => {
  try {
    return sessionStorage.getItem(PROMO_KEY) === '1';
  } catch {
    return false;
  }
})();

let state: State = { ...load(), selectedId: null, checked: [], view: 'form', promoOpen: !promoSeen, notice: null };
state.selectedId = state.entries[0]?.id ?? null;

const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function persist(): void {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const data: AppData = { profile: state.profile, entries: state.entries };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      notify('Penyimpanan browser penuh. Ekspor cadangan lalu hapus data yang tidak perlu.', 'error');
    }
  }, 150);
}

function set(next: Partial<State>, save = true): void {
  state = { ...state, ...next };
  if (save) persist();
  listeners.forEach((l) => l());
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => select(state),
  );
}

export const getState = (): State => state;

let noticeSeq = 0;
export function notify(text: string, tone: 'info' | 'error' = 'info'): void {
  const id = ++noticeSeq;
  set({ notice: { id, text, tone } }, false);
  setTimeout(() => {
    if (state.notice?.id === id) set({ notice: null }, false);
  }, 4500);
}

export const actions = {
  setView: (view: View) => set({ view }, false),

  setPromo(open: boolean): void {
    if (!open) {
      try {
        sessionStorage.setItem(PROMO_KEY, '1');
      } catch {
        // mode privat: popup boleh muncul lagi di sesi berikutnya
      }
    }
    set({ promoOpen: open }, false);
  },

  updateProfile(patch: Partial<Profile>): void {
    set({ profile: { ...state.profile, ...patch } });
  },

  select(id: string | null): void {
    set({ selectedId: id, view: 'form' }, false);
  },

  toggleChecked(id: string): void {
    const on = state.checked.includes(id);
    set({ checked: on ? state.checked.filter((x) => x !== id) : [...state.checked, id] }, false);
  },

  setChecked(ids: string[]): void {
    set({ checked: ids }, false);
  },

  addEntry(kategori: string, overrides: Partial<Entry> = {}): Entry {
    const entry = newEntry(kategori, state.profile, overrides);
    set({ entries: [entry, ...state.entries], selectedId: entry.id, view: 'form' });
    return entry;
  },

  addEntries(entries: Entry[]): void {
    if (entries.length === 0) return;
    set({ entries: [...entries, ...state.entries], selectedId: entries[0].id, view: 'form' });
  },

  updateEntry(id: string, patch: Partial<Entry>): void {
    set({ entries: state.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)) });
  },

  bulkUpdate(ids: string[], patch: Partial<Entry>): void {
    const target = new Set(ids);
    set({ entries: state.entries.map((e) => (target.has(e.id) ? { ...e, ...patch } : e)) });
  },

  /** Salin kegiatan beserta rujukan ke berkas yang sama; status kembali ke draf. */
  duplicate(id: string): void {
    const src = state.entries.find((e) => e.id === id);
    if (!src) return;
    const copy: Entry = {
      ...src,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      status: 'draf',
      tglMulai: '',
      tglSelesai: '',
      files: [],
    };
    const idx = state.entries.findIndex((e) => e.id === id);
    const entries = [...state.entries];
    entries.splice(idx, 0, copy);
    set({ entries, selectedId: copy.id, view: 'form' });
  },

  async remove(ids: string[]): Promise<void> {
    const target = new Set(ids);
    const files = state.entries.filter((e) => target.has(e.id)).flatMap((e) => e.files);
    const entries = state.entries.filter((e) => !target.has(e.id));
    const selectedId = state.selectedId && target.has(state.selectedId) ? (entries[0]?.id ?? null) : state.selectedId;
    set({ entries, selectedId, checked: state.checked.filter((x) => !target.has(x)) });
    await Promise.all(files.map((f) => delFile(f.id)));
  },

  attach(id: string, files: Attachment[]): void {
    set({ entries: state.entries.map((e) => (e.id === id ? { ...e, files: [...e.files, ...files] } : e)) });
  },

  async detach(id: string, fileId: string): Promise<void> {
    set({ entries: state.entries.map((e) => (e.id === id ? { ...e, files: e.files.filter((f) => f.id !== fileId) } : e)) });
    await delFile(fileId);
  },

  replaceAll(data: AppData): void {
    set({ profile: { ...EMPTY_PROFILE, ...data.profile }, entries: data.entries, selectedId: data.entries[0]?.id ?? null, checked: [], view: 'form' });
  },
};
