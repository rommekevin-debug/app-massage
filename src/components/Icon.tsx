import { useId } from 'react';
import type { CategoryId } from '../data/types';

/** Jeu d'icônes au trait, 24 × 24, dessiné pour l'application. */
const PATHS = {
  home: 'M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z',
  grid: 'M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  sparkle: 'M10 3.5l1.7 4.8 4.8 1.7-4.8 1.7L10 16.5l-1.7-4.8L3.5 10l4.8-1.7zM17.5 13.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z',
  back: 'M14.5 5 8 12l6.5 7',
  chevron: 'M9.5 5.5 16 12l-6.5 6.5',
  close: 'M6 6l12 12M18 6 6 18',
  play: 'M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z',
  pause: 'M8 5v14M16 5v14',
  stop: 'M6.5 6.5h11v11h-11z',
  prev: 'M18 6v12L9 12zM6 6v12',
  next: 'M6 6v12l9-6zM18 6v12',
  restart: 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20',
  clock: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v4.2l2.8 1.8',
  hand: 'M8 12.5V6.8a1.4 1.4 0 0 1 2.8 0V11M10.8 10.5V5.4a1.4 1.4 0 0 1 2.8 0V11M13.6 10.8V6.4a1.4 1.4 0 0 1 2.8 0v6.2M16.4 9.8a1.4 1.4 0 0 1 2.8 0V14a6.5 6.5 0 0 1-6.5 6.5h-.6a6 6 0 0 1-4.6-2.2L4.9 15a1.5 1.5 0 0 1 2.2-2l.9.9',
  shield: 'M12 3.5 5 6.2v5.3c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6.2zM9 12l2.2 2.2L15.5 10',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  moon: 'M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z',
  auto: 'M12 20a8 8 0 1 0 0-16zM12 4a8 8 0 0 1 0 16',
  check: 'M5 12.5 10 17.5 19 7',
  info: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 11v5M12 8h.01',
  alert: 'M12 4 2.8 19.5h18.4zM12 10v4.5M12 17h.01',
  bulb: 'M9.5 18h5M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  vibrate: 'M8.5 4h7a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM4 8.5v7M20 8.5v7M1.5 10.5v3M22.5 10.5v3',
  screen: 'M7 3.5h10a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1zM10.5 17.5h3',
  book: 'M5 4.5h5.5A2.5 2.5 0 0 1 13 7v13a2 2 0 0 0-2-2H5zM19 4.5h-3.5A2.5 2.5 0 0 0 13 7',
  replay: 'M20 12a8 8 0 1 1-8-8c2.5 0 4.6 1.1 6 2.9M18.5 3v4h-4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  layers: 'M12 4 3 8.5 12 13l9-4.5zM3 12.5 12 17l9-4.5M3 16.5 12 21l9-4.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  // Catégories
  leaf: 'M5 19C5 10 10 5 19.5 4.5 19 14 14 19 5 19zM5 19l8-8',
  spine: 'M12 3v18M8.5 6h7M8 10h8M8 14h8M8.5 18h7',
  bolt: 'M13 3 5.5 13.5H11L10 21l8-11h-5.5z',
  wave: 'M3 9c3 0 3-3 6-3s3 3 6 3 3-3 6-3M3 15c3 0 3-3 6-3s3 3 6 3 3-3 6-3',
  lotus: 'M12 19c-4 0-8-2.5-9-6 3 0 5.2.8 6.6 2M12 19c4 0 8-2.5 9-6-3 0-5.2.8-6.6 2M12 19c-2.2-1.6-3.5-4.2-3.5-7S10 6.8 12 5c2 1.8 3.5 4.2 3.5 7s-1.3 5.4-3.5 7z',
} as const;

export type IconName = keyof typeof PATHS;

const FILLED: Partial<Record<IconName, true>> = { play: true };

interface Props {
  name: IconName;
  size?: number;
  filled?: boolean;
  stroke?: number;
  className?: string;
}

export function Icon({ name, size = 22, filled, stroke = 1.8, className }: Props) {
  const fill = filled || FILLED[name];
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export const CATEGORY_ICON: Record<CategoryId, IconName> = {
  relaxant: 'leaf',
  'dos-nuque': 'spine',
  sportif: 'bolt',
  tonique: 'wave',
  traditions: 'lotus',
};

/**
 * Logo : un « P. » penché (la lettre de la police de l'appli) sur fond crème ; le point doré est le point de contact.
 * Couleurs du thème (variables --logo-* de styles.css) : crème et terre cuite en clair, graphite et cuivre clair en sombre.
 */
const LOGO_P =
  'M27.65 37.18V31.57H34.64Q35.99 31.57 37.07 31.02Q38.16 30.47 38.8 29.41Q39.45 28.36 39.45 26.85Q39.45 25.35 38.8 24.29Q38.16 23.23 37.07 22.68Q35.99 22.14 34.64 22.14H27.65V16.52H35.67Q38.78 16.52 41.26 17.78Q43.75 19.03 45.2 21.34Q46.65 23.65 46.65 26.85Q46.65 30.02 45.2 32.35Q43.75 34.67 41.26 35.92Q38.78 37.18 35.67 37.18ZM22.11 49V16.52H29.35V49Z';

/** Nom de l'application, avec le P penché comme dans le logo. Partout où le nom s'affiche. */
export function AppName() {
  return (
    <span className="app-name" aria-label="Paume">
      <span aria-hidden="true">
        <span className="brand-p">P</span>aume
      </span>
    </span>
  );
}

export function Logo({ size = 34 }: { size?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--logo-bg1)' }} />
          <stop offset="1" style={{ stopColor: 'var(--logo-bg2)' }} />
        </linearGradient>
        <radialGradient id={`${id}d`} cx=".35" cy=".3" r=".75">
          <stop offset="0" stopColor="#F2BE78" />
          <stop offset="1" stopColor="#D08A3C" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id}t)`} />
      <rect x=".75" y=".75" width="62.5" height="62.5" rx="17.3" fill="none" style={{ stroke: 'var(--logo-edge)' }} strokeWidth="1.5" />
      <g transform="rotate(-14 32 32) translate(-3.5 0)" style={{ fill: 'var(--logo-p)' }}>
        <path d={LOGO_P} />
        <circle cx="45" cy="45.6" r="4.6" fill={`url(#${id}d)`} />
      </g>
    </svg>
  );
}
