import { useId } from 'react';
import type { FigureKind, Stroke } from '../data/types';
import type { Gender } from '../figures/Figure';

/*
 * Main réaliste (rendu 3D d'une main gauche vue de dessus, doigts vers le haut) posée sur le corps.
 * L'avant-bras s'efface en long fondu : on devine le bras de la personne qui masse.
 * Les gestes sont des images rendues dans un même cadre de 200 unités de large, poignet en (100, 150) :
 * `box` est la zone utile de chaque image dans ce cadre, `at` le point qui suit le tracé du geste
 * (pour la paume, son bord côté pouce : deux mains de part et d'autre de la colonne ne se chevauchent pas).
 * La main droite est la même image retournée.
 */
export type HandPose = 'flat' | 'thumb' | 'tips' | 'open' | 'closed' | 'fist' | 'forearm';

type Sprite = {
  img: string;
  box: readonly [number, number, number, number];
  at: readonly [number, number];
};
const SPRITES: Record<HandPose, Sprite> = {
  flat: { img: 'flat', box: [72.5, 50.5, 57.5, 171.2], at: [112, 108] },
  thumb: { img: 'thumb', box: [73, 73, 84, 148.8], at: [154.3, 116.3] },
  tips: { img: 'tips', box: [72.8, 71.5, 58.8, 150.2], at: [124, 80] },
  // Pétrissage : c'est le creux de la main qui saisit le muscle.
  open: { img: 'open', box: [71, 53.2, 81.8, 168.5], at: [106, 100] },
  closed: { img: 'closed', box: [73.2, 75.8, 59, 146], at: [106, 100] },
  fist: { img: 'fist', box: [73.8, 84, 55.2, 137.8], at: [100, 100] },
  // Avant-bras : la même main fermée, mais c'est le haut de l'avant-bras qui suit le tracé.
  forearm: { img: 'fist', box: [73.8, 84, 55.2, 137.8], at: [101, 172] },
};

/** Ligne des articulations des doigts, dans le cadre de l'image : au-delà, les doigts peuvent passer derrière le corps. */
const KNUCKLES = 96;

const IMAGES = [...new Set(Object.values(SPRITES).map((s) => s.img))];

const src = (img: string) => `${import.meta.env.BASE_URL}hands/${img}.webp`;

/**
 * Partie de la main qui travaille, lue dans le champ « mains » de l'étape. Elle choisit l'image de la main,
 * la zone mise en évidence sur cette image et l'étiquette affichée dans le lecteur.
 */
export type Contact = 'paume' | 'main' | 'pouce' | 'pince' | 'doigts' | 'poing' | 'tranche' | 'avant-bras' | 'pierre';

export const CONTACT_LABEL: Record<Contact, string> = {
  paume: 'Paume',
  main: 'Main entière',
  pouce: 'Pouce',
  pince: 'Pouce et doigts',
  doigts: 'Bout des doigts',
  poing: 'Poing souple',
  tranche: 'Tranche de la main',
  'avant-bras': 'Avant-bras',
  pierre: 'Pierre chaude',
};

export function contactFor(hands: string): Contact {
  const h = hands.toLowerCase();
  if (h.includes('avant-bras')) return 'avant-bras';
  if (/poing|dos de la main/.test(h)) return 'poing';
  if (h.includes('pierre')) return 'pierre';
  if (h.includes('tranche')) return 'tranche';
  if (/pouces? et (doigts|index)|index et pouce/.test(h)) return 'pince';
  if (h.includes('pouce')) return 'pouce';
  if (/doigt|index|annulaire|majeur/.test(h) && !h.includes('paume')) return 'doigts';
  if (/entières|coupe|anneau|autour|sous les|de part et/.test(h)) return 'main';
  return 'paume';
}

/** Image de la main pour un geste, d'après la partie qui travaille. */
export function poseFor(st: Stroke, contact: Contact): HandPose {
  const moving = st.kind === 'glide' || st.kind === 'circle';
  switch (contact) {
    case 'avant-bras':
      return 'forearm';
    case 'poing':
      return 'fist';
    case 'pouce':
    case 'pince':
      return 'thumb';
    case 'doigts':
      return 'tips';
    case 'tranche':
      return 'flat';
    case 'main':
      return moving ? 'open' : 'closed';
    case 'pierre':
      return moving ? 'open' : 'flat';
    default:
      return 'flat';
  }
}

/**
 * Repères des articulations sur chaque image (bout et base de chaque doigt), relevés au rendu 3D
 * (tools/render, hands/marks.json). La base des doigts et le poignet sont les mêmes pour toutes les poses.
 */
type Pt = readonly [number, number];
type Finger = 'Thumb' | 'Index' | 'Middle' | 'Ring' | 'Pinky';
const BASES: Record<Finger, Pt> = { Thumb: [114.1, 128.6], Index: [115.2, 90.2], Middle: [100, 90.9], Ring: [88.9, 94], Pinky: [78.2, 99.4] };
const TIPS: Record<Exclude<HandPose, 'forearm'>, Record<Finger, Pt>> = {
  flat: { Thumb: [129.4, 87.8], Index: [110.1, 68], Middle: [99.2, 54.7], Ring: [88.5, 66.9], Pinky: [79.8, 85.2] },
  thumb: { Thumb: [154.3, 116.3], Index: [131.4, 86.9], Middle: [126.6, 79.8], Ring: [114.3, 76.6], Pinky: [93.7, 86.8] },
  tips: { Thumb: [123.4, 96.1], Index: [129.9, 84.6], Middle: [123.4, 77.4], Ring: [111.1, 75.6], Pinky: [91.4, 86.8] },
  open: { Thumb: [150.7, 106], Index: [125.8, 65.6], Middle: [109.6, 55.7], Ring: [93.3, 59.4], Pinky: [78.1, 77.2] },
  closed: { Thumb: [119.5, 91.5], Index: [131.3, 95.6], Middle: [129, 90.9], Ring: [118, 85.9], Pinky: [96.6, 92.1] },
  fist: { Thumb: [111.1, 94.1], Index: [121, 112], Middle: [116.6, 114.8], Ring: [107.7, 110.1], Pinky: [91.4, 107.3] },
};

/** Zone qui touche la peau, dans le cadre de l'image : ellipse (centre, rayons) tournée de `rot` degrés. */
export type Spot = readonly [cx: number, cy: number, rx: number, ry: number, rot: number];

/** Pulpe d'un doigt : petite ellipse juste en retrait du bout, dans l'axe du doigt. */
function pad(pose: Exclude<HandPose, 'forearm'>, f: Finger, size = 1): Spot {
  const [tx, ty] = TIPS[pose][f];
  const [bx, by] = BASES[f];
  const len = Math.hypot(tx - bx, ty - by) || 1;
  const ux = (tx - bx) / len;
  const uy = (ty - by) / len;
  const back = f === 'Thumb' ? 6 : 4.5;
  return [tx - ux * back, ty - uy * back, (f === 'Thumb' ? 7 : 5.5) * size, (f === 'Thumb' ? 9.5 : 7.5) * size, (Math.atan2(uy, ux) * 180) / Math.PI + 90];
}

const PALM: Spot = [100, 115, 20, 22, 0];
const FOUR: Finger[] = ['Index', 'Middle', 'Ring', 'Pinky'];

/**
 * Zones de la main qui touchent la peau, comme sur le pictogramme du lecteur : paume, pouce, pulpe des doigts,
 * tranche, poing ou avant-bras. Elles sont calées sur l'image de la pose affichée.
 */
export function spotsFor(contact: Contact, pose: HandPose, hands = ''): readonly Spot[] {
  if (contact === 'pierre') return [];
  if (contact === 'avant-bras' || pose === 'forearm') return [[101, 172, 12, 24, 0]];
  // Main qui saisit (pétrissage, pince de la nuque) : la paume et toute la pulpe des doigts.
  if (pose === 'open' || pose === 'closed') return [[100, pose === 'open' ? 118 : 116, 19, 20, 0], ...(['Thumb', ...FOUR] as Finger[]).map((f) => pad(pose, f))];
  switch (contact) {
    case 'poing':
      // Le plat des premières phalanges, poing souple.
      return [[99, 104, 23, 9, -8]];
    case 'tranche':
      return [[80, 118, 9, 31, 2]];
    case 'pouce':
      return [pad(pose, 'Thumb', 1.35)];
    case 'pince':
      return [pad(pose, 'Thumb', 1.25), pad(pose, 'Index', 1.15), pad(pose, 'Middle', 1.15)];
    case 'doigts': {
      // Les doigts nommés dans la consigne (« annulaires », « index et majeur »), sinon les quatre.
      const h = hands.toLowerCase();
      const named = FOUR.filter((f) => (f === 'Index' && h.includes('index')) || (f === 'Middle' && h.includes('majeur')) || (f === 'Ring' && h.includes('annulaire')));
      return (named.length ? named : FOUR).map((f) => pad(pose, f, 1.15));
    }
    case 'main':
      return [PALM, ...(['Thumb', ...FOUR] as Finger[]).map((f) => pad(pose, f))];
    default:
      return [PALM];
  }
}

/** Unités de figure par unité de l'image de main : taille réelle de la main, réduite sur les gros plans. */
const UPM: Record<FigureKind, Record<Gender, number>> = {
  back: { elle: 239, lui: 220.8 },
  face: { elle: 539.2, lui: 516.4 },
  soles: { elle: 994.8, lui: 800.6 },
};
const REDUCE: Record<FigureKind, number> = {
  back: 1,
  face: 0.62,
  soles: 0.45,
};
export const handScale = (kind: FigureKind, gender: Gender) => (UPM[kind][gender] / 650) * REDUCE[kind];

const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));

/**
 * Orientation de repos des doigts en un point, en degrés (0 : vers le haut de l'image).
 * Elle dépend de l'endroit où se tient la personne qui masse, d'où viennent ses bras :
 * - dos et plantes : en bas de l'image (au bout de la table, ou derrière la personne assise), doigts vers la tête ou les orteils ;
 * - visage : à la tête, au-dessus de l'image. Sur le front, les mains descendent doigts vers le menton ;
 *   plus bas (tempes, joues, mâchoire), elles arrivent par les côtés, coudes écartés, sans cacher les yeux.
 */
export function baseAngle(kind: FigureKind, x: number, y = 0) {
  if (kind === 'face') {
    let k = Math.max(0, Math.min(1, (y - 84) / 28));
    k = k * k * (3 - 2 * k);
    const side = clamp1((100 - x) / (30 - 22 * k));
    return 180 - side * (14 + 42 * k);
  }
  return 0;
}

/** La main droite est l'image retournée : on choisit celle dont le pouce regarde l'axe du corps. */
export function isRightHand(x: number, angle: number, fallback: boolean) {
  const thumbX = Math.cos((angle * Math.PI) / 180);
  if (Math.abs(x - 100) < 4) return fallback;
  return x < 100 ? thumbX < 0 : thumbX > 0;
}

interface HandProps {
  pose: HandPose;
  x: number;
  y: number;
  /** Orientation des doigts, en degrés. */
  angle: number;
  right: boolean;
  scale: number;
  /** 0 : posée sur la peau, 1 : levée. */
  lift?: number;
  /** Écrasement de l'appui (0 à 1). */
  press?: number;
  opacity?: number;
  shadowId: string;
  /** Zones de la main qui touchent la peau, mises en évidence. */
  spots?: readonly Spot[];
  /**
   * Silhouette du corps (image et taille, dans le repère de la figure). Les doigts qui en sortent passent
   * derrière le corps (une main qui enveloppe une épaule ou un membre) : ils sont masqués.
   */
  body?: { href: string; w: number; h: number };
}

export function Hand({ pose, x, y, angle, right, scale, lift = 0, press = 0, opacity = 1, shadowId, spots = [], body }: HandProps) {
  const uid = useId().replace(/:/g, '');
  const maskId = `hm${uid}`;
  const wrapId = `hw${uid}`;
  const sp = SPRITES[pose];
  const [bx, by, bw, bh] = sp.box;
  const k = scale * (1 + lift * 0.07 - press * 0.035);
  // Ombre portée : la lumière vient d'en haut à gauche ; elle s'éloigne et s'adoucit quand la main se lève.
  const off = scale * (5 + lift * 16);
  const t = (sx: number, sy: number) => `translate(${x + sx} ${y + sy}) rotate(${angle}) scale(${right ? -k : k} ${k}) translate(${-sp.at[0]} ${-sp.at[1]})`;
  const img = <image href={src(sp.img)} x={bx} y={by} width={bw} height={bh} preserveAspectRatio="none" />;
  // La zone de contact se voit toujours ; elle s'intensifie quand la main appuie et pâlit quand elle se lève.
  const glow = Math.max(0, Math.min(1, (0.78 + press * 0.22) * (1 - lift * 0.5)));
  return (
    <g opacity={opacity} className="hand" mask={body ? `url(#${wrapId})` : undefined}>
      {body && (
        <mask id={wrapId} maskUnits="userSpaceOnUse" x={-body.w} y={-body.h} width={body.w * 3} height={body.h * 3} style={{ maskType: 'alpha' }}>
          <image href={body.href} x={0} y={0} width={body.w} height={body.h} preserveAspectRatio="none" />
          <linearGradient id={`${wrapId}-g`} gradientUnits="userSpaceOnUse" x1={0} y1={KNUCKLES - 16} x2={0} y2={KNUCKLES + 4}>
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <rect transform={t(0, 0)} x={-400} y={KNUCKLES - 16} width={1000} height={1000} fill={`url(#${wrapId}-g)`} />
        </mask>
      )}
      <g transform={t(off * 0.55, off)} filter={`url(#${shadowId})`} opacity={0.55 - lift * 0.25}>
        {img}
      </g>
      <g transform={t(0, 0)}>
        {img}
        {spots.length > 0 && glow > 0.02 && (
          <>
            <mask id={maskId} maskUnits="userSpaceOnUse" x={bx} y={by} width={bw} height={bh} style={{ maskType: 'alpha' }}>
              {img}
            </mask>
            <g mask={`url(#${maskId})`} opacity={glow}>
              {spots.map(([cx, cy, rx, ry, rot], i) => (
                <ellipse
                  key={i}
                  cx={cx}
                  cy={cy}
                  rx={rx}
                  ry={ry}
                  transform={rot ? `rotate(${rot} ${cx} ${cy})` : undefined}
                  fill={`url(#${shadowId}-spot)`}
                  stroke="var(--accent)"
                  strokeWidth={2.2}
                  strokeOpacity={0.9}
                />
              ))}
            </g>
          </>
        )}
      </g>
    </g>
  );
}

/** Filtre de l'ombre (silhouette sombre et floue de l'image de main) et dégradé des zones de contact. */
export function HandShadowDef({ id }: { id: string }) {
  return (
    <>
      <radialGradient id={`${id}-spot`}>
        <stop offset="0" stopColor="var(--accent)" stopOpacity=".8" />
        <stop offset=".6" stopColor="var(--accent)" stopOpacity=".68" />
        <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
      </radialGradient>
      <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0.8 0" />
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </>
  );
}

/** Précharge les images de main, pour qu'elles soient prêtes à la première étape. */
export function preloadHands() {
  for (const p of IMAGES) {
    const i = new Image();
    i.src = src(p);
  }
}
