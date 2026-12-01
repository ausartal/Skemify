import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { STATUS_LABEL, type Status } from '@/domain/types';
import { Icon, type IconName } from './icons';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  icon?: IconName;
}

export function Button({ variant = 'outline', icon, children, className = '', type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={`btn btn-${variant} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={15} />}
      {children}
    </button>
  );
}

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, hint, className = '', children }: FieldProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label htmlFor={htmlFor} className="label">
        {label}
      </label>
      {children}
      {hint && <p className="text-[12px] leading-snug text-muted">{hint}</p>}
    </div>
  );
}

const STATUS_STYLE: Record<Status, string> = {
  draf: 'bg-line-soft text-muted',
  dicetak: 'bg-sun-soft text-[#7a5b00]',
  ditandatangani: 'bg-sky-soft text-sky',
  diajukan: 'bg-navy/10 text-navy',
  disetujui: 'bg-leaf-soft text-leaf',
  ditolak: 'bg-brick-soft text-brick',
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-block rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

interface SectionProps {
  no: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}

/** Judul bagian bernomor romawi, meniru susunan formulir resmi (I. Identitas, II. Informasi Kegiatan, ...). */
export function Section({ no, title, aside, children }: SectionProps) {
  return (
    <section className="border-t-2 border-ink pt-3">
      <header className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[17px] font-bold text-ink">
          <span className="mr-2 font-mono text-[13px] font-medium text-muted">{no}</span>
          {title}
        </h3>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function Logo({ size = 40 }: { size?: number }) {
  return <img src={`${import.meta.env.BASE_URL}logo-sm.png`} alt="" width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}
