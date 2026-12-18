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

/** Zones qui touchent la peau, dans le cadre de l'image (ellipses cx, cy, rx, ry). */
type Spot = readonly [number, number, number, number];
export function spotsFor(contact: Contact, pose: HandPose): readonly Spot[] {
  if (contact === 'pierre') return [];
  // Pétrissage : la main entière saisit et relâche, quelle que soit la partie annoncée.
  if (pose === 'open') return [[104, 106, 29, 35]];
  if (pose === 'closed') return [[102, 112, 24, 26]];
  switch (contact) {
    case 'avant-bras':
      return [[101, 170, 13, 19]];
    case 'poing':
      return [[100, 96, 22, 9]];
    case 'tranche':
      return [[76, 118, 6, 32]];
    case 'pouce':
      return [[149, 116, 11, 11]];
    case 'pince':
      return [
        [149, 116, 11, 11],
        [104, 82, 17, 7],
      ];
    case 'doigts':
      return [[102, 80, 24, 8]];
    default:
      return [[100, 112, 22, 26]];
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
  // La zone de contact, discrète, se renforce quand la main appuie et s'éteint quand elle se lève.
  const glow = Math.max(0, Math.min(1, (0.42 + press * 0.4) * (1 - lift)));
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
              {spots.map(([cx, cy, rx, ry], i) => (
                <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${shadowId}-spot)`} />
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
        <stop offset="0" stopColor="var(--accent2)" stopOpacity=".85" />
        <stop offset=".5" stopColor="var(--accent)" stopOpacity=".45" />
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
