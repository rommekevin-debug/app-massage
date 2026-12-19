import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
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

const SheetClose = createContext<(() => void) | null>(null);

/** Ferme la feuille qui contient le composant, avec la même descente que le geste du doigt. */
export function useSheetClose(fallback: () => void) {
  return useContext(SheetClose) ?? fallback;
}

/**
 * Feuille qui monte du bas de l'écran. Elle se ferme avec la croix, en touchant le fond, avec Échap,
 * ou en la tirant vers le bas du doigt (depuis la poignée, ou n'importe où quand son contenu est en haut).
 */
export function Sheet({ onClose, label, children }: SheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  /** Fait descendre la feuille et pâlir le fond, puis ferme. */
  const close = useCallback(() => {
    const el = ref.current;
    if (closing.current) return;
    closing.current = true;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || reduce) return onClose();
    el.style.transition = 'transform .26s cubic-bezier(.4,0,1,1)';
    el.style.transform = 'translateY(100%)';
    if (backdrop.current) {
      backdrop.current.style.transition = 'opacity .26s ease';
      backdrop.current.style.opacity = '0';
    }
    window.setTimeout(onClose, 250);
  }, [onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  // Glisser vers le bas pour fermer.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let startY = 0;
    let lastY = 0;
    let lastT = 0;
    let speed = 0;
    let dy = 0;
    let armed = false;
    let dragging = false;
    const set = (y: number) => {
      el.style.transform = y > 0 ? `translateY(${y}px)` : '';
      if (backdrop.current) backdrop.current.style.opacity = String(Math.max(0, 1 - y / (el.offsetHeight || 1)));
    };
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 1 || closing.current) return;
      startY = lastY = e.touches[0].clientY;
      lastT = e.timeStamp;
      speed = dy = 0;
      dragging = false;
      // On ne tire la feuille que si son contenu est déjà en haut : sinon le geste fait défiler la liste.
      armed = el.scrollTop <= 0 || (e.target as HTMLElement).closest('.grabber') !== null;
    };
    const move = (e: TouchEvent) => {
      if (!armed) return;
      const y = e.touches[0].clientY;
      const d = y - startY;
      if (!dragging) {
        if (d < 6) {
          if (d < -6) armed = false;
          return;
        }
        dragging = true;
        el.style.transition = 'none';
        if (backdrop.current) backdrop.current.style.transition = 'none';
      }
      e.preventDefault();
      const dt = Math.max(1, e.timeStamp - lastT);
      speed = 0.4 * speed + 0.6 * ((y - lastY) / dt);
      lastY = y;
      lastT = e.timeStamp;
      dy = Math.max(0, d - 6);
      set(dy);
    };
    const end = () => {
      if (!dragging) return;
      dragging = false;
      armed = false;
      // Assez tirée, ou lancée d'un geste vif : elle se ferme ; sinon elle remonte en place.
      if (dy > Math.min(140, el.offsetHeight * 0.3) || (speed > 0.4 && dy > 24)) return close();
      el.style.transition = 'transform .32s cubic-bezier(.2,.9,.3,1.15)';
      if (backdrop.current) backdrop.current.style.transition = 'opacity .32s ease';
      set(0);
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
  }, [close]);

  return (
    <>
      <div ref={backdrop} className="sheet-backdrop" onClick={close} />
      <div ref={ref} className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <div className="grabber" aria-hidden="true" />
        <SheetClose.Provider value={close}>{children}</SheetClose.Provider>
      </div>
    </>
  );
}

/** Croix de fermeture d'une feuille : la feuille redescend avant de disparaître. */
export function SheetCloseButton({ onClose }: { onClose: () => void }) {
  const close = useSheetClose(onClose);
  return (
    <button type="button" className="icon-btn" aria-label="Fermer" onClick={close}>
      <Icon name="close" size={20} />
    </button>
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
