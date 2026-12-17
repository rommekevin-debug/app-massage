import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Camera, FigureKind, Stroke, Zone } from '../data/types';
import { Figure } from '../figures/Figure';
import { mirrorPath } from '../figures/geometry';
import { pointAt, samplePath } from './path';

/*
 * Scène animée : la silhouette, cadrée par une « caméra » qui glisse d'une étape à l'autre,
 * les zones à masser et les points de contact qui exécutent les gestes.
 * Le temps `t` (secondes depuis le début de l'étape) est fourni par le lecteur : la pause fige tout.
 */

const DEFAULT_CYCLE: Record<Stroke['kind'], number> = { glide: 3, circle: 2, knead: 1.6, press: 3, tap: 0.42, vibrate: 1, hold: 4 };

const TAU = Math.PI * 2;
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const mx = (x: number) => 200 - x;

function useSize<T extends Element>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      setSize((s) => (s && Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - r.height) < 0.5 ? s : { w: r.width, h: r.height }));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

interface StageProps {
  kind: FigureKind;
  gender: 'elle' | 'lui';
  cam: Camera;
  zones?: Zone[];
  strokes?: Stroke[];
  /** Temps local de l'étape, en secondes. Absent : image fixe, sans point de contact. */
  t?: number;
  /** Marge autour du cadre, en fraction (0.06 = 6 %). */
  inset?: number;
  className?: string;
  label?: string;
  children?: ReactNode;
}

export function Stage({ kind, gender, cam, zones = [], strokes = [], t, inset = 0.06, className = '', label, children }: StageProps) {
  const [ref, size] = useSize<HTMLDivElement>();
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    if (!size || ready) return;
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, [size, ready]);

  const W = size?.w ?? 0;
  const H = size?.h ?? 0;
  const [cx, cy, cw, ch] = cam;
  const s = W && H ? Math.min(W / cw, H / ch) * (1 - inset * 2) : 1;
  const tx = W / 2 - (cx + cw / 2) * s;
  const ty = H / 2 - (cy + ch / 2) * s;
  /** Une unité « écran » exprimée dans le repère de la figure. */
  const u = 1 / s;

  return (
    <div ref={ref} className={className} role={label ? 'img' : undefined} aria-label={label}>
      {size && (
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
          <defs>
            <radialGradient id="stage-spot" cx=".5" cy=".5" r=".5">
              <stop offset="0" stopColor="#fff" stopOpacity=".22" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="touch-orb" cx=".34" cy=".28" r=".8">
              <stop offset="0" stopColor="#fff" />
              <stop offset=".22" style={{ stopColor: 'var(--accent2)' }} />
              <stop offset=".62" style={{ stopColor: 'var(--accent)' }} />
              <stop offset="1" style={{ stopColor: 'var(--deep)' }} />
            </radialGradient>
            <radialGradient id="touch-glow">
              <stop offset="0" style={{ stopColor: 'var(--accent2)' }} stopOpacity=".55" />
              <stop offset="1" style={{ stopColor: 'var(--accent2)' }} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={W / 2} cy={H * 0.46} rx={W * 0.5} ry={H * 0.46} fill="url(#stage-spot)" />
          <g
            className={ready ? 'cam' : undefined}
            style={{ transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0', transformBox: 'view-box' }}
          >
            <Figure kind={kind} gender={gender} />
            {zones.map((z, i) => (
              <ZoneMark key={`z${i}`} zone={z} u={u} />
            ))}
            {t !== undefined && strokes.map((st, i) => <StrokeGuide key={`g${i}`} stroke={st} u={u} t={t} />)}
            {t !== undefined && strokes.map((st, i) => <StrokeTouch key={`t${i}`} stroke={st} u={u} t={t} />)}
          </g>
        </svg>
      )}
      {children}
    </div>
  );
}

function ZoneMark({ zone, u }: { zone: Zone; u: number }) {
  const at = zone.mirror ? [zone.x, mx(zone.x)] : [zone.x];
  return (
    <>
      {at.map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={zone.y} r={zone.r} fill="var(--soft)" stroke="var(--accent)" strokeOpacity={0.35} strokeWidth={1.2 * u} />
          <circle className="zone-ring" cx={x} cy={zone.y} r={zone.r} fill="none" stroke="var(--accent)" strokeWidth={1.6 * u} />
        </g>
      ))}
    </>
  );
}

const cycleOf = (st: Stroke) => st.cycle ?? DEFAULT_CYCLE[st.kind];

/** Tracé du geste : chemin en pointillés avec flèche, cercle de friction, axe de pétrissage. */
function StrokeGuide({ stroke: st, u, t }: { stroke: Stroke; u: number; t: number }) {
  const dash = `${4 * u} ${5 * u}`;
  const common = { fill: 'none', stroke: 'var(--accent)', strokeWidth: 1.6 * u, strokeLinecap: 'round' as const };
  if (st.kind === 'glide') {
    const paths = st.mirror ? [st.d, mirrorPath(st.d)] : [st.d];
    const p = samplePath(st.d);
    const prog = glideProgress(t, cycleOf(st), p.closed);
    return (
      <>
        {paths.map((d, i) => {
          const sp = samplePath(d);
          const end = pointAt(sp, 1);
          const a = end.angle;
          const k = 5 * u;
          return (
            <g key={i}>
              <path d={d} {...common} strokeOpacity={0.45} strokeDasharray={dash} />
              <path d={d} {...common} strokeWidth={3 * u} strokeOpacity={0.85 * prog.alpha} pathLength={1} strokeDasharray={`${prog.f} 1`} />
              {!sp.closed && (
                <path
                  d={`M${end.x - k * Math.cos(a - 0.5)} ${end.y - k * Math.sin(a - 0.5)} L${end.x} ${end.y} L${end.x - k * Math.cos(a + 0.5)} ${end.y - k * Math.sin(a + 0.5)}`}
                  {...common}
                  strokeOpacity={0.6}
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}
      </>
    );
  }
  if (st.kind === 'circle') {
    const at = st.mirror ? [st.x, mx(st.x)] : [st.x];
    return (
      <>
        {at.map((x, i) => (
          <circle key={i} cx={x} cy={st.y} r={st.r} {...common} strokeOpacity={0.5} strokeDasharray={dash} />
        ))}
      </>
    );
  }
  if (st.kind === 'knead') {
    const r = st.r ?? 7;
    const at = st.mirror ? [st.x, mx(st.x)] : [st.x];
    return (
      <>
        {at.map((x, i) => (
          <path key={i} d={`M${x - r} ${st.y} L${x + r} ${st.y}`} {...common} strokeOpacity={0.4} strokeDasharray={dash} />
        ))}
      </>
    );
  }
  return null;
}

/** Avancement d'un glissé : aller lent, puis main levée qui revient au départ (sauf boucle fermée). */
function glideProgress(t: number, cycle: number, closed: boolean) {
  const p = (((t % cycle) + cycle) % cycle) / cycle;
  if (closed) return { f: ease(p) * 0.15 + p * 0.85, alpha: 1 };
  const go = 0.82;
  if (p < go) return { f: ease(p / go), alpha: Math.min(1, p / 0.06) };
  return { f: 1, alpha: Math.max(0, 1 - (p - go) / (1 - go)) };
}

function Touch({ x, y, u, scale = 1, alpha = 1, ring }: { x: number; y: number; u: number; scale?: number; alpha?: number; ring?: { r: number; o: number } }) {
  const r = 7.5 * u * scale;
  return (
    <g opacity={alpha}>
      {ring && <circle cx={x} cy={y} r={ring.r} fill="none" stroke="var(--accent)" strokeWidth={2 * u} strokeOpacity={ring.o} />}
      <circle cx={x} cy={y} r={r * 2.6} fill="url(#touch-glow)" />
      <circle cx={x} cy={y + r * 0.35} r={r} fill="#000" opacity={0.18} />
      <circle cx={x} cy={y} r={r} fill="url(#touch-orb)" stroke="#fff" strokeOpacity={0.85} strokeWidth={1.6 * u} />
    </g>
  );
}

function StrokeTouch({ stroke: st, u, t }: { stroke: Stroke; u: number; t: number }) {
  const c = cycleOf(st);
  const ph = (((t % c) + c) % c) / c;

  if (st.kind === 'glide') {
    const paths = st.mirror ? [st.d, mirrorPath(st.d)] : [st.d];
    const prog = glideProgress(t, c, samplePath(st.d).closed);
    return (
      <>
        {paths.map((d, i) => {
          const pt = pointAt(samplePath(d), prog.f);
          return <Touch key={i} x={pt.x} y={pt.y} u={u} alpha={prog.alpha} />;
        })}
      </>
    );
  }

  const xs = st.mirror ? [st.x, mx(st.x)] : [st.x];

  if (st.kind === 'circle') {
    const dir = st.ccw ? -1 : 1;
    return (
      <>
        {xs.map((x, i) => {
          // Les deux mains tournent en miroir l'une de l'autre.
          const a = dir * (i === 0 ? 1 : -1) * ph * TAU - Math.PI / 2;
          return <Touch key={i} x={x + Math.cos(a) * st.r} y={st.y + Math.sin(a) * st.r} u={u} />;
        })}
      </>
    );
  }

  if (st.kind === 'knead') {
    const r = st.r ?? 7;
    const gap = r * (0.35 + 0.65 * (0.5 + 0.5 * Math.cos(ph * TAU)));
    const squeeze = 1 - 0.18 * (0.5 - 0.5 * Math.cos(ph * TAU));
    return (
      <>
        {xs.map((x, i) => (
          <g key={i}>
            <Touch x={x - gap} y={st.y} u={u} scale={squeeze} />
            <Touch x={x + gap} y={st.y} u={u} scale={squeeze} />
          </g>
        ))}
      </>
    );
  }

  if (st.kind === 'press') {
    // Appui progressif (35 %), tenue (40 %), relâchement (25 %).
    const depth = ph < 0.35 ? ease(ph / 0.35) : ph < 0.75 ? 1 : 1 - ease((ph - 0.75) / 0.25);
    const base = (st.r ?? 6) + 4 * u;
    return (
      <>
        {xs.map((x, i) => (
          <Touch key={i} x={x} y={st.y} u={u} scale={1 - 0.22 * depth} ring={{ r: base + depth * 6 * u, o: 0.25 + 0.55 * depth }} />
        ))}
      </>
    );
  }

  if (st.kind === 'tap') {
    const hit = Math.abs(Math.sin(ph * Math.PI));
    return (
      <>
        {xs.map((x, i) => (
          <Touch key={i} x={x} y={st.y - hit * 3 * u} u={u} scale={0.85 + hit * 0.3} ring={{ r: (st.r ?? 6) * (0.4 + ph * 1.2) + 3 * u, o: (1 - ph) * 0.7 }} />
        ))}
      </>
    );
  }

  if (st.kind === 'vibrate') {
    const dx = Math.sin(t * TAU * 11) * 1.3 * u;
    const dy = Math.sin(t * TAU * 7.3) * 0.9 * u;
    return (
      <>
        {xs.map((x, i) => (
          <Touch key={i} x={x + dx} y={st.y + dy} u={u} ring={{ r: (st.r ?? 6) + 4 * u + Math.abs(dx) * 2, o: 0.5 }} />
        ))}
      </>
    );
  }

  // hold : paume posée, qui « respire » lentement.
  const breath = 0.5 - 0.5 * Math.cos(ph * TAU);
  const r = st.r ?? 14;
  return (
    <>
      {xs.map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={st.y} rx={r * (1 + breath * 0.08)} ry={r * 1.2 * (1 + breath * 0.08)} fill="var(--accent2)" fillOpacity={0.16 + breath * 0.1} stroke="var(--accent)" strokeOpacity={0.55} strokeWidth={1.6 * u} strokeDasharray={`${4 * u} ${4 * u}`} />
          <Touch x={x} y={st.y} u={u} scale={0.9 + breath * 0.1} />
        </g>
      ))}
    </>
  );
}
