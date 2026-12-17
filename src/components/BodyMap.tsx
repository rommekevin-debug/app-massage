import { BODY_ZONES } from '../data/catalog';
import type { Audience, BodyZoneId } from '../data/types';
import { Figure } from '../figures/Figure';
import { warpFor } from '../figures/warp';

/** Côté où s'affiche l'étiquette de chaque zone, pour que les traits de rappel ne se croisent pas. */
const SIDE: Record<BodyZoneId, 'l' | 'r'> = {
  tete: 'r',
  nuque: 'l',
  epaules: 'r',
  dos: 'l',
  lombaires: 'r',
  bras: 'l',
  jambes: 'r',
  pieds: 'l',
  'b-visage': 'r',
  'b-torse': 'l',
  'b-ventre': 'r',
  'b-bras': 'r',
  'b-jambes': 'l',
  'b-pieds': 'r',
};

const ADULT: BodyZoneId[] = ['tete', 'nuque', 'epaules', 'dos', 'lombaires', 'bras', 'jambes', 'pieds'];
const BABY: BodyZoneId[] = ['b-visage', 'b-torse', 'b-ventre', 'b-bras', 'b-jambes', 'b-pieds'];

interface Props {
  audience: Audience;
  selected: BodyZoneId | null;
  counts: Partial<Record<BodyZoneId, number>>;
  onSelect: (z: BodyZoneId) => void;
}

/** Carte du corps : la silhouette de dos (ou le bébé), avec des zones à toucher et leurs étiquettes. */
export function BodyMap({ audience, selected, counts, onSelect }: Props) {
  const baby = audience === 'bebe';
  const ids = baby ? BABY : ADULT;
  const h = baby ? 300 : 400;
  const gender = audience === 'lui' ? 'lui' : 'elle';
  const warp = warpFor(baby ? 'baby' : 'back', gender);
  const zones = BODY_ZONES.filter((z) => ids.includes(z.id)).map((z) => {
    const [x, y] = warp(z.x, z.y);
    return { ...z, x, y, ly: y };
  });
  // Étiquettes d'un même côté espacées d'au moins 28 unités ; le trait de rappel rejoint le point.
  for (const side of ['l', 'r'] as const) {
    const col = zones.filter((z) => SIDE[z.id] === side).sort((a, b) => a.y - b.y);
    col.forEach((z, i) => {
      if (i > 0) z.ly = Math.max(z.ly, col[i - 1].ly + 28);
    });
  }
  return (
    <svg viewBox={`-96 -6 392 ${h + 12}`} role="group" aria-label="Carte du corps : touchez une zone">
      {/* La clé force le remontage : la silhouette apparaît en fondu quand on change de public. */}
      <g key={audience} style={{ animation: 'fade .5s both' }}>
        <Figure kind={baby ? 'baby' : 'back'} gender={gender} />
      </g>
      {zones.map((z) => {
        const side = SIDE[z.id];
        const n = counts[z.id] ?? 0;
        const label = z.label;
        const w = label.length * 6.6 + (n ? 34 : 20);
        const lx = side === 'l' ? -90 : 290 - w;
        const edge = side === 'l' ? lx + w : lx;
        const dir = side === 'l' ? 1 : -1;
        const on = selected === z.id;
        return (
          <g
            key={z.id}
            className={`zone-hit${on ? ' on' : ''}`}
            role="button"
            tabIndex={0}
            aria-label={`${label}, ${n} massage${n > 1 ? 's' : ''}`}
            onClick={() => onSelect(z.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(z.id))}
          >
            <path d={`M${z.x} ${z.y} L${edge + dir * 14} ${z.y} L${edge + dir * 4} ${z.ly} L${edge} ${z.ly}`} fill="none" stroke="var(--accent)" strokeOpacity={on ? 0.8 : 0.35} strokeWidth={1} strokeDasharray={on ? undefined : '2 3'} />
            <rect
              x={lx}
              y={z.ly - 11}
              width={w}
              height={22}
              rx={11}
              fill={on ? 'var(--accent)' : 'var(--surface)'}
              stroke="var(--line)"
              strokeWidth={on ? 0 : 0.8}
              style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.12))', transition: 'fill .3s' }}
            />
            <text x={lx + 10} y={z.ly + 4} fontSize={11.5} fontWeight={650} fill={on ? 'var(--on)' : 'var(--text)'} style={{ transition: 'fill .3s' }}>
              {label}
            </text>
            {n > 0 && (
              <text x={lx + w - 10} y={z.ly + 4} fontSize={10.5} fontWeight={700} textAnchor="end" fill={on ? 'var(--on)' : 'var(--accent)'} opacity={0.85}>
                {n}
              </text>
            )}
            {on && <circle className="zone-ring" cx={z.x} cy={z.y} r={11} fill="none" stroke="var(--accent)" strokeWidth={2} />}
            <circle cx={z.x} cy={z.y} r={18} fill="transparent" />
            <circle className="zone-dot" cx={z.x} cy={z.y} r={6.5} fill="url(#map-orb)" stroke="#fff" strokeWidth={1.6} />
          </g>
        );
      })}
      <defs>
        <radialGradient id="map-orb" cx=".34" cy=".28" r=".8">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".22" style={{ stopColor: 'var(--accent2)' }} />
          <stop offset=".62" style={{ stopColor: 'var(--accent)' }} />
          <stop offset="1" style={{ stopColor: 'var(--deep)' }} />
        </radialGradient>
      </defs>
    </svg>
  );
}
