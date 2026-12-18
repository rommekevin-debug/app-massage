import { useEffect, type ReactNode } from 'react';
import { LEVELS } from '../data/catalog';
import type { Level } from '../data/types';
import { Icon, type IconName } from './Icon';

interface SegmentedProps<T extends string> {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}

/** Sélecteur segmenté ; la pastille glisse sous l'option choisie. */
export function Segmented<T extends string>({ value, options, onChange, label }: SegmentedProps<T>) {
  const i = Math.max(0, options.findIndex((o) => o.id === value));
  return (
    <div className="segmented" role="group" aria-label={label}>
      <span className="seg-pill" style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${i * 100}%)` }} />
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" className="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} />;
}

interface SheetProps {
  onClose: () => void;
  label: string;
  children: ReactNode;
}

/** Feuille qui monte du bas de l'écran. */
export function Sheet({ onClose, label, children }: SheetProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <div className="grabber" />
        {children}
      </div>
    </>
  );
}

export function Bullets({ items, icon = 'check', warn }: { items: string[]; icon?: IconName; warn?: boolean }) {
  return (
    <ul className={`bullets${warn ? ' warn' : ''}`}>
      {items.map((it) => (
        <li key={it}>
          <Icon name={icon} size={18} stroke={2} />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export function Pressure({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="pressure" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= level ? 'on' : undefined} />
      ))}
    </span>
  );
}

/** Une, deux ou trois barres selon le niveau. */
export function LevelBars({ level }: { level: Level }) {
  const n = LEVELS.findIndex((l) => l.id === level) + 1;
  return (
    <span className="level-bars" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? 'on' : undefined} style={{ height: 4 + i * 3 }} />
      ))}
    </span>
  );
}
