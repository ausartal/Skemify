/** Warna per komponen SKEM, dipakai konsisten di daftar, editor, progres, dan halaman info. */
export const KOMPONEN_STYLE: Record<1 | 2 | 3, { dot: string; soft: string; text: string; bar: string }> = {
  1: { dot: 'bg-sky', soft: 'bg-sky-soft', text: 'text-sky', bar: 'var(--color-sky)' },
  2: { dot: 'bg-leaf', soft: 'bg-leaf-soft', text: 'text-leaf', bar: 'var(--color-leaf)' },
  3: { dot: 'bg-sun', soft: 'bg-sun-soft', text: 'text-[#7a5b00]', bar: 'var(--color-sun)' },
};
