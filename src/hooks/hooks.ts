import { useEffect, useRef, useState } from 'react';
import type { Entry, Profile } from '@/domain/types';
import { build } from '@/services/exporter';

export function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export interface PdfState {
  bytes: Uint8Array | null;
  busy: boolean;
  error: string | null;
}

/** Bangun ulang PDF setiap isian berubah (ditunda sebentar), sehingga pratinjau selalu sama dengan hasil ekspor. */
export function usePdfBytes(profile: Profile, entries: Entry[]): PdfState {
  const [state, setState] = useState<PdfState>({ bytes: null, busy: true, error: null });
  const latest = useRef({ profile, entries });
  latest.current = { profile, entries };
  const key = useDebounced(JSON.stringify([profile, entries]), 250);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, busy: true }));
    build(latest.current.profile, latest.current.entries)
      .then((bytes) => alive && setState({ bytes, busy: false, error: null }))
      .catch((e: unknown) => alive && setState((s) => ({ ...s, busy: false, error: e instanceof Error ? e.message : 'Gagal membuat PDF' })));
    return () => {
      alive = false;
    };
  }, [key]);

  return state;
}

/** Seret berkas ke mana saja di jendela. Area bertanda data-dropzone menangani drop-nya sendiri. */
export function useGlobalDrop(onFiles: (files: File[]) => void): 'idle' | 'global' | 'zone' {
  const [mode, setMode] = useState<'idle' | 'global' | 'zone'>('idle');
  const handler = useRef(onFiles);
  handler.current = onFiles;

  useEffect(() => {
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
    const inZone = (e: Event) => e.target instanceof Element && Boolean(e.target.closest('[data-dropzone]'));
    let depth = 0;

    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth++;
      setMode(inZone(e) ? 'zone' : 'global');
    };
    const over = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setMode(inZone(e) ? 'zone' : 'global');
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setMode('idle');
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setMode('idle');
      if (inZone(e)) return;
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (files.length) handler.current(files);
    };

    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
    };
  }, []);

  return mode;
}
