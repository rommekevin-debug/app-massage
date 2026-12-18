import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Camera, FigureKind, Stroke, Zone } from '../data/types';
import { Figure, type Gender } from '../figures/Figure';
import { DEFAULT_CYCLE } from '../data/rythmes';
import { mirrorPath } from '../figures/geometry';
import { warpCam, warpFor, warpStroke, warpZone } from '../figures/warp';
import { baseAngle, contactFor, Hand, HandShadowDef, handScale, isRightHand, poseFor, spotsFor, type Contact, type HandPose } from './Hand';
import { pointAt, samplePath } from './path';

/*
 * Scène animée : le corps, cadré par une « caméra » qui glisse d'une étape à l'autre,
 * les zones à masser et les mains qui exécutent les gestes.
 * Les coordonnées saisies sont recalées sur le rendu du modèle choisi (voir figures/warp.ts).
 * Le temps `t` (secondes depuis le début de l'étape) est fourni par le lecteur : la pause fige tout.
 */


const TAU = Math.PI * 2;
const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const smooth = (a: number, b: number, x: number) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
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
  gender: Gender;
  cam: Camera;
  zones?: Zone[];
  strokes?: Stroke[];
  /** Ce qui touche la peau (« Pouces », « Paumes à plat »…) : choisit le geste de la main. */
  hands?: string;
  /** Temps local de l’étape, en secondes. Absent : image fixe, sans mains. */
  t?: number;
  /** Marge autour du cadre, en fraction (0.06 = 6 %). */
  inset?: number;
  className?: string;
  label?: string;
  children?: ReactNode;
}

export function Stage({ kind, gender, cam: rawCam, zones: rawZones, strokes: rawStrokes, hands = '', t, inset = 0.06, className = '', label, children }: StageProps) {
  const [ref, size] = useSize<HTMLDivElement>();
  const shadowId = `hs${useId().replace(/:/g, '')}`;
  const { cam, zones, strokes } = useMemo(() => {
    const w = warpFor(kind, gender);
    return {
      cam: warpCam(w, rawCam),
      zones: (rawZones ?? []).map((z) => warpZone(w, z)),
      strokes: (rawStrokes ?? []).map((st) => warpStroke(w, st)),
    };
  }, [kind, gender, rawCam, rawZones, rawStrokes]);
  const contact = contactFor(hands);
  const hand: HandCtx = { scale: handScale(kind, gender), base: (x) => baseAngle(kind, x), shadowId, contact };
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
            <HandShadowDef id={shadowId} />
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
            {t !== undefined &&
              strokes.map((st, i) => {
                const o = handTurn(strokes, i, t);
                return (
                  o > 0 && (
                    <g key={`t${i}`} opacity={o}>
                      <StrokeTouch stroke={st} u={u} t={t} pose={poseFor(st, contact)} hand={hand} index={i} land={landing(t)} />
                    </g>
                  )
                );
              })}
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

/** Au début d'un geste, les mains descendent se poser au lieu d'apparaître d'un coup (0 : en l'air, 1 : posées). */
const landing = (t: number) => (t <= 0 ? 1 : smooth(0, 0.7, t));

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
              <path d={d} {...common} strokeOpacity={0.3} strokeDasharray={dash} />
              <path d={d} {...common} strokeWidth={2.4 * u} strokeOpacity={0.6 * prog.trail} pathLength={1} strokeDasharray={`${prog.f} 1`} />
              {!sp.closed && (
                <path
                  d={`M${end.x - k * Math.cos(a - 0.5)} ${end.y - k * Math.sin(a - 0.5)} L${end.x} ${end.y} L${end.x - k * Math.cos(a + 0.5)} ${end.y - k * Math.sin(a + 0.5)}`}
                  {...common}
                  strokeOpacity={0.45}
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
    const k = Math.min(4 * u, st.r * 0.6);
    return (
      <>
        {at.map((x, i) => {
          // Petite flèche en haut du cercle : sens de rotation (les deux mains tournent en miroir).
          const s = (st.ccw ? -1 : 1) * (i === 0 ? 1 : -1);
          const ty = st.y - st.r;
          return (
            <g key={i}>
              <circle cx={x} cy={st.y} r={st.r} {...common} strokeOpacity={0.4} strokeDasharray={dash} />
              <path d={`M${x - s * k * 0.2} ${ty - k * 0.7} L${x + s * k * 0.8} ${ty} L${x - s * k * 0.2} ${ty + k * 0.7}`} {...common} strokeOpacity={0.6} strokeLinejoin="round" />
            </g>
          );
        })}
      </>
    );
  }
  if (st.kind === 'knead') {
    const r = st.r ?? 7;
    const at = st.mirror ? [st.x, mx(st.x)] : [st.x];
    return (
      <>
        {at.map((x, i) => (
          <path key={i} d={`M${x - r} ${st.y} L${x + r} ${st.y}`} {...common} strokeOpacity={0.3} strokeDasharray={dash} />
        ))}
      </>
    );
  }
  return null;
}

/**
 * Avancement d'un glissé. Boucle fermée : la main ne quitte pas la peau. Tracé ouvert : aller appuyé et régulier,
 * puis la main se soulève à peine et revient au départ en effleurant, plus vite (environ un quart du cycle).
 * `lift` : hauteur de la main (0 posée, 1 levée) ; `trail` : visibilité du trait parcouru.
 */
function glideProgress(t: number, cycle: number, closed: boolean) {
  const p = (((t % cycle) + cycle) % cycle) / cycle;
  if (closed) return { f: ease(p) * 0.15 + p * 0.85, lift: 0, trail: 1 };
  const go = 0.76;
  if (p < go) return { f: ease(p / go), lift: 0, trail: 1 };
  const r = (p - go) / (1 - go);
  return { f: 1 - ease(r), lift: Math.sin(Math.PI * r) * 0.7, trail: 1 - smooth(0, 0.5, r) };
}

interface HandCtx {
  scale: number;
  /** Orientation de repos des doigts en un point. */
  base: (x: number, y: number) => number;
  shadowId: string;
  contact: Contact;
}

const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

/** Orientation d'une main qui glisse : elle suit le trajet sans jamais se retourner (on tire la main en arrière plutôt). */
/**
 * Orientation d'une main qui glisse. Paume ou main en coupe : les doigts mènent le mouvement ; sur une boucle,
 * la main ne se retourne jamais (on la tire en arrière plutôt). Pouce ou bout des doigts : la main garde
 * sa position de repos et s'incline à peine vers le trajet.
 */
function glideAngle(base: number, pose: HandPose, closed: boolean, from: { x: number; y: number }, to: { x: number; y: number }) {
  if (Math.hypot(to.x - from.x, to.y - from.y) < 1e-3) return base;
  const along = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI + 90;
  let dev = wrap(along - base);
  if (pose === 'flat' || pose === 'open') {
    if (!closed) return base + dev;
    if (Math.abs(dev) > 90) dev -= Math.sign(dev) * 180;
    return base + dev * 0.65;
  }
  if (Math.abs(dev) > 90) dev -= Math.sign(dev) * 180;
  return base + Math.max(-25, Math.min(25, dev * 0.4));
}

const handsOf = (st: Stroke) => (st.mirror ? 2 : 1);

/**
 * On ne montre jamais plus de deux mains : quand une étape compte plusieurs gestes (par exemple trois points
 * le long de la colonne), les mains passent de l'un à l'autre. Renvoie l'opacité des mains du geste `i`.
 */
function handTurn(strokes: Stroke[], i: number, t: number) {
  const groups: number[] = [];
  let g = 0;
  let n = 0;
  strokes.forEach((st) => {
    if (n + handsOf(st) > 2) {
      g++;
      n = 0;
    }
    n += handsOf(st);
    groups.push(g);
  });
  const count = g + 1;
  if (count === 1) return 1;
  const dwell = Math.max(3, 2 * Math.max(...strokes.map(cycleOf)));
  const k = Math.floor(t / dwell) % count;
  if (groups[i] !== k) return 0;
  const local = t % dwell;
  // Pas de fondu d'entrée au tout début de l'étape : les mains sont déjà en place.
  return Math.min(1, t < dwell ? 1 : local / 0.3, (dwell - local) / 0.3);
}

/** Anneau d'appui, autour du point de contact. */
function Ring({ x, y, r, o, u }: { x: number; y: number; r: number; o: number; u: number }) {
  return <circle cx={x} cy={y} r={r} fill="none" stroke="var(--accent)" strokeWidth={2 * u} strokeOpacity={o} />;
}

interface TouchProps {
  stroke: Stroke;
  u: number;
  t: number;
  pose: HandPose;
  hand: HandCtx;
  index: number;
  /** 0 : mains en l'air, 1 : posées (voir landing). */
  land: number;
}

function StrokeTouch({ stroke: st, u, t, pose, hand, index, land }: TouchProps) {
  const c = cycleOf(st);
  const ph = (((t % c) + c) % c) / c;
  const { scale, base, shadowId, contact } = hand;
  const h = (p: { key: number | string; x: number; y: number; angle?: number; lift?: number; press?: number; opacity?: number; pose?: HandPose; side?: boolean }) => {
    const angle = p.angle ?? base(p.x, p.y);
    const lift = Math.min(1, (p.lift ?? 0) + (1 - land));
    return (
      <Hand
        key={p.key}
        pose={p.pose ?? pose}
        spots={spotsFor(contact, p.pose ?? pose)}
        x={p.x}
        y={p.y}
        angle={angle}
        right={isRightHand(p.x, angle, p.side ?? index % 2 === 1)}
        scale={scale}
        lift={lift}
        press={(p.press ?? 0) * land}
        opacity={(p.opacity ?? 1) * (0.35 + 0.65 * land)}
        shadowId={shadowId}
      />
    );
  };

  if (st.kind === 'glide') {
    const paths = st.mirror ? [st.d, mirrorPath(st.d)] : [st.d];
    const closed = samplePath(st.d).closed;
    const prog = glideProgress(t, c, closed);
    return (
      <>
        {paths.map((d, i) => {
          const sp = samplePath(d);
          const pt = pointAt(sp, prog.f);
          // Tangente prise sur une fenêtre assez large : la main tourne avec souplesse, sans à-coups.
          const a = pointAt(sp, Math.max(0, prog.f - 0.08));
          const b = pointAt(sp, Math.min(1, prog.f + 0.08));
          return h({ key: i, x: pt.x, y: pt.y, angle: glideAngle(base(pt.x, pt.y), pose, closed, a, b), lift: prog.lift, opacity: 1 - prog.lift * 0.35, side: i === 1 });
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
          // Les deux mains tournent en miroir l'une de l'autre ; le poignet accompagne un peu le mouvement.
          const s = dir * (i === 0 ? 1 : -1);
          const a = s * ph * TAU - Math.PI / 2;
          return h({ key: i, x: x + Math.cos(a) * st.r, y: st.y + Math.sin(a) * st.r, angle: base(x, st.y) + s * 7 * Math.sin(ph * TAU), side: i === 1 });
        })}
      </>
    );
  }

  if (st.kind === 'knead') {
    // La main saisit (fermée), soulève, puis relâche (ouverte). Les deux images se relaient vite,
    // la main fermée passant par-dessus, pour éviter l'effet de transparence.
    const grip = 0.5 - 0.5 * Math.cos(ph * TAU);
    const shut = smooth(0.3, 0.55, grip);
    const open = 1 - smooth(0.5, 0.75, grip);
    const r = st.r ?? 7;
    return (
      <>
        {xs.map((x, i) => {
          const side = i === 0 ? 1 : -1;
          const sx = side * r * 0.25 * (1 - grip);
          // En saisissant, le poignet pivote légèrement : la main « roule » le muscle vers elle.
          const common = { x: x + sx, y: st.y + r * 0.2 * grip, angle: base(x, st.y) - side * 8 * grip, lift: grip * 0.3, side: i === 1 };
          return (
            <g key={i}>
              {open > 0 && h({ ...common, key: 'o', pose: 'open', opacity: open })}
              {shut > 0 && h({ ...common, key: 'c', pose: 'closed', opacity: shut })}
            </g>
          );
        })}
      </>
    );
  }

  if (st.kind === 'press') {
    // Appui progressif (35 %), tenue (40 %), relâchement (25 %).
    const depth = ph < 0.35 ? ease(ph / 0.35) : ph < 0.75 ? 1 : 1 - ease((ph - 0.75) / 0.25);
    const ring = (st.r ?? 6) + 4 * u;
    return (
      <>
        {xs.map((x, i) => (
          <g key={i}>
            <Ring x={x} y={st.y} r={ring + depth * 5 * u} o={0.12 + 0.4 * depth} u={u} />
            {h({ key: 'h', x, y: st.y, press: depth, lift: (1 - depth) * 0.25, side: i === 1 })}
          </g>
        ))}
      </>
    );
  }

  if (st.kind === 'tap') {
    // Les deux mains frappent en alternance ; une onde marque chaque impact.
    return (
      <>
        {xs.map((x, i) => {
          const q = (ph + i * 0.5) % 1;
          const up = Math.sin(q * Math.PI);
          return (
            <g key={i}>
              <Ring x={x} y={st.y} r={(st.r ?? 6) * (0.4 + q * 1.2) + 3 * u} o={(1 - q) * 0.6} u={u} />
              {h({ key: 'h', x, y: st.y - up * 4 * u, lift: up, side: i === 1 })}
            </g>
          );
        })}
      </>
    );
  }

  if (st.kind === 'vibrate') {
    const dx = Math.sin(t * TAU * 11) * 1.3 * u;
    const dy = Math.sin(t * TAU * 7.3) * 0.9 * u;
    return (
      <>
        {xs.map((x, i) => (
          <g key={i}>
            <Ring x={x} y={st.y} r={(st.r ?? 6) + 4 * u + Math.abs(dx) * 2} o={0.45} u={u} />
            {h({ key: 'h', x: x + dx, y: st.y + dy, angle: base(x, st.y) + dx * 0.8, side: i === 1 })}
          </g>
        ))}
      </>
    );
  }

  // hold : main posée, qui accompagne lentement la respiration.
  const breath = 0.5 - 0.5 * Math.cos(ph * TAU);
  return <>{xs.map((x, i) => h({ key: i, x, y: st.y - breath * 1.2 * u, press: breath * 0.6, side: i === 1 }))}</>;
}
