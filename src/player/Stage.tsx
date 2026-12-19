import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Camera, FigureKind, Stroke, Zone } from '../data/types';
import { Figure, silhouetteSrc, type Gender } from '../figures/Figure';
import { DEFAULT_CYCLE } from '../data/rythmes';
import { mirrorPath, VIEWBOX } from '../figures/geometry';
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
  const [bw, bh] = VIEWBOX[kind];
  const body = { href: silhouetteSrc(kind, gender), w: bw, h: bh };
  const bodyMask = `${shadowId}-body`;
  const hand: HandCtx = { scale: handScale(kind, gender), base: (x, y) => baseAngle(kind, x, y), shadowId, contact, hands, body };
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
            {/* Zones et tracés restent sur le corps : ils sont découpés par sa silhouette. */}
            <mask id={bodyMask} maskUnits="userSpaceOnUse" x={0} y={0} width={bw} height={bh} style={{ maskType: 'alpha' }}>
              <image href={body.href} x={0} y={0} width={bw} height={bh} preserveAspectRatio="none" />
            </mask>
            <g mask={`url(#${bodyMask})`}>
              {zones.map((z, i) => (
                <ZoneMark key={`z${i}`} zone={z} u={u} />
              ))}
              {t !== undefined && strokes.map((st, i) => <StrokeGuide key={`g${i}`} stroke={st} u={u} t={t} />)}
            </g>
            {t !== undefined &&
              strokes.map((st, i) => {
                const o = handTurn(strokes, i, t);
                return (
                  o > 0 && (
                    <g key={`t${i}`} opacity={o}>
                      <StrokeTouch stroke={st} u={u} t={t} pose={st.shape ?? poseFor(st, contact)} hand={hand} index={i} land={landing(t)} />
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

/** Pointe de flèche pleine, en (x, y), orientée selon `a` (radians). */
function Arrow({ x, y, a, k, o = 0.9 }: { x: number; y: number; a: number; k: number; o?: number }) {
  const p = (r: number, da: number) => `${x - k * r * Math.cos(a + da)} ${y - k * r * Math.sin(a + da)}`;
  const d = `M${x + k * 0.25 * Math.cos(a)} ${y + k * 0.25 * Math.sin(a)} L${p(1, 0.55)} L${p(0.62, 0)} L${p(1, -0.55)} Z`;
  return (
    <>
      <path d={d} fill="#fff" stroke="#fff" strokeOpacity={0.6} strokeWidth={k * 0.45} strokeLinejoin="round" opacity={0.55} />
      <path d={d} fill="var(--accent)" fillOpacity={o} stroke="none" />
    </>
  );
}

/**
 * Tracé du geste : chemin avec flèche, cercle de friction, saisie du pétrissage.
 * Chaque trait est doublé d'un liseré clair pour rester lisible sur toutes les peaux.
 */
function StrokeGuide({ stroke: st, u, t }: { stroke: Stroke; u: number; t: number }) {
  const dash = `${5 * u} ${4.5 * u}`;
  const line = { fill: 'none', stroke: 'var(--accent)', strokeWidth: 2.2 * u, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const halo = { fill: 'none', stroke: '#fff', strokeOpacity: 0.5, strokeWidth: 4.6 * u, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (st.kind === 'glide') {
    const paths = st.mirror ? [st.d, mirrorPath(st.d)] : [st.d];
    const p = samplePath(st.d);
    const prog = glideProgress(t, cycleOf(st), p.closed);
    return (
      <>
        {paths.map((d, i) => {
          const sp = samplePath(d);
          // Flèche en bout de tracé, ou au milieu d'une boucle (sens du geste).
          const tip = pointAt(sp, sp.closed ? 0.5 : 1);
          const back = pointAt(sp, sp.closed ? 0.47 : Math.max(0, 1 - (7 * u) / sp.length));
          const a = Math.atan2(tip.y - back.y, tip.x - back.x);
          return (
            <g key={i}>
              <path d={d} {...halo} strokeDasharray={dash} />
              <path d={d} {...line} strokeOpacity={0.75} strokeDasharray={dash} />
              <path d={d} {...line} strokeWidth={3 * u} strokeOpacity={0.85 * prog.trail} pathLength={1} strokeDasharray={`${prog.f} 1`} />
              <Arrow x={tip.x} y={tip.y} a={a} k={7.5 * u} />
            </g>
          );
        })}
      </>
    );
  }
  if (st.kind === 'circle') {
    const at = st.mirror ? [st.x, mx(st.x)] : [st.x];
    const k = Math.min(7 * u, st.r * 1.1);
    return (
      <>
        {at.map((x, i) => {
          // Flèche en haut du cercle : sens de rotation (les deux mains tournent en miroir).
          const s = (st.ccw ? -1 : 1) * (i === 0 ? 1 : -1);
          return (
            <g key={i}>
              <circle cx={x} cy={st.y} r={st.r} {...halo} strokeDasharray={dash} />
              <circle cx={x} cy={st.y} r={st.r} {...line} strokeOpacity={0.8} strokeDasharray={dash} />
              <Arrow x={x + s * k * 0.35} y={st.y - st.r} a={s > 0 ? 0 : Math.PI} k={k} />
            </g>
          );
        })}
      </>
    );
  }
  if (st.kind === 'knead') {
    // Deux flèches qui se rejoignent : la main rassemble le muscle, puis le relâche.
    const r = (st.r ?? 7) * 0.8;
    const at = st.mirror ? [st.x, mx(st.x)] : [st.x];
    const k = Math.min(6 * u, r * 0.7);
    return (
      <>
        {at.map((x, i) => (
          <g key={i}>
            {[-1, 1].map((sd) => (
              <g key={sd}>
                <path d={`M${x + sd * r} ${st.y} L${x + sd * r * 0.35} ${st.y}`} {...halo} />
                <path d={`M${x + sd * r} ${st.y} L${x + sd * r * 0.35} ${st.y}`} {...line} strokeOpacity={0.8} />
                <Arrow x={x + sd * r * 0.25} y={st.y} a={sd > 0 ? Math.PI : 0} k={k} />
              </g>
            ))}
          </g>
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
  return { f: 1 - ease(r), lift: Math.sin(Math.PI * r) * 0.45, trail: 1 - smooth(0, 0.5, r) };
}

interface HandCtx {
  scale: number;
  /** Orientation de repos des doigts en un point. */
  base: (x: number, y: number) => number;
  shadowId: string;
  contact: Contact;
  /** Consigne « mains » de l'étape : elle peut nommer les doigts qui travaillent. */
  hands: string;
  body: { href: string; w: number; h: number };
}

const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

/**
 * Orientation d'une main qui glisse. Les bras viennent toujours du même côté (voir baseAngle) : la main ne se
 * retourne jamais. Elle s'incline vers le trajet quand il part en biais (éventail, diagonale) et garde son
 * orientation quand elle avance droit devant, recule (on la ramène en arrière) ou glisse de côté.
 * Paume ou main entière : jusqu'à 18° (au-delà, c'est le poignet qui plie, pas l'avant-bras) ; pouces et bouts
 * des doigts : la main reste presque fixe.
 */
function glideAngle(base: number, pose: HandPose, from: { x: number; y: number }, to: { x: number; y: number }) {
  if (Math.hypot(to.x - from.x, to.y - from.y) < 1e-3) return base;
  const along = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI + 90;
  const dev = (wrap(along - base) * Math.PI) / 180;
  // Près de l'axe du corps, les deux mains sont côte à côte : elles pivotent peu, sans que les bras se croisent.
  const center = smooth(2, 24, Math.abs(to.x - 100));
  const amp = (pose === 'flat' || pose === 'open' || pose === 'forearm' ? 18 : 8) * center;
  return base + amp * Math.sin(2 * dev);
}

/** Glissé mené par le bout des doigts : la main pointe dans le sens du trajet, à `max` degrés au plus de son repos. */
function leadAngle(base: number, from: { x: number; y: number }, to: { x: number; y: number }, max: true | number) {
  const along = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI + 90;
  const lim = max === true ? 180 : max;
  return base + Math.max(-lim, Math.min(lim, wrap(along - base)));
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
  const { scale, shadowId, contact } = hand;
  // Orientation de repos : réglée par le geste (et symétrique pour la main en miroir), sinon la règle générale.
  const base = (x: number, y: number, mirrored = false) => (st.angle === undefined ? hand.base(x, y) : mirrored ? -st.angle : st.angle);
  const h = (p: { key: number | string; x: number; y: number; angle?: number; lift?: number; press?: number; opacity?: number; pose?: HandPose; side?: boolean }) => {
    const angle = p.angle ?? base(p.x, p.y, p.side);
    const lift = Math.min(1, (p.lift ?? 0) + (1 - land));
    return (
      <Hand
        key={p.key}
        pose={p.pose ?? pose}
        spots={spotsFor(contact, p.pose ?? pose, hand.hands)}
        x={p.x}
        y={p.y}
        angle={angle}
        right={isRightHand(p.x, angle, p.side ?? index % 2 === 1)}
        scale={scale}
        lift={lift}
        press={(p.press ?? 0) * land}
        opacity={(p.opacity ?? 1) * (0.35 + 0.65 * land)}
        shadowId={shadowId}
        body={hand.body}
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
          return h({ key: i, x: pt.x, y: pt.y, angle: st.lead ? leadAngle(base(pt.x, pt.y, i === 1), a, b, st.lead) : glideAngle(base(pt.x, pt.y, i === 1), pose, a, b), lift: prog.lift, opacity: 1 - prog.lift * 0.25, side: i === 1 });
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
          return h({ key: i, x: x + Math.cos(a) * st.r, y: st.y + Math.sin(a) * st.r, angle: base(x, st.y, i === 1) + s * 7 * Math.sin(ph * TAU), side: i === 1 });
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
          const common = { x: x + sx, y: st.y + r * 0.2 * grip, angle: base(x, st.y, i === 1) - side * 8 * grip, lift: grip * 0.3, side: i === 1 };
          return (
            <g key={i}>
              {st.shape ? h({ ...common, key: 's' }) : open > 0 && h({ ...common, key: 'o', pose: 'open', opacity: open })}
              {!st.shape && shut > 0 && h({ ...common, key: 'c', pose: 'closed', opacity: shut })}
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
            {h({ key: 'h', x: x + dx, y: st.y + dy, angle: base(x, st.y, i === 1) + dx * 0.8, side: i === 1 })}
          </g>
        ))}
      </>
    );
  }

  // hold : main posée, qui accompagne lentement la respiration.
  const breath = 0.5 - 0.5 * Math.cos(ph * TAU);
  return <>{xs.map((x, i) => h({ key: i, x, y: st.y - breath * 1.2 * u, press: breath * 0.6, side: i === 1 }))}</>;
}
