import type { FigureKind, Stroke } from '../data/types';
import type { Gender } from '../figures/Figure';

/*
 * Main réaliste (rendu 3D d'une main gauche vue de dessus, doigts vers le haut) posée sur le corps.
 * Les gestes sont des images rendues dans un même cadre de 200 unités, poignet en (100, 150) :
 * `box` est la zone utile de chaque image dans ce cadre, `at` le point qui suit le tracé du geste
 * (pour la paume, son bord côté pouce : deux mains de part et d'autre de la colonne ne se chevauchent pas).
 * La main droite est la même image retournée.
 */
export type HandPose = 'flat' | 'thumb' | 'tips' | 'open' | 'closed' | 'fist';

const SPRITES: Record<HandPose, { box: readonly [number, number, number, number]; at: readonly [number, number] }> = {
  flat: { box: [68.8, 46, 64.2, 142], at: [116, 112] },
  thumb: { box: [72.5, 72.8, 84.5, 115.2], at: [154.3, 116.3] },
  tips: { box: [72.5, 71.2, 59.2, 116.8], at: [121.5, 79.2] },
  open: { box: [70.8, 53, 82.2, 135], at: [130.2, 80.9] },
  closed: { box: [72.8, 75.5, 59.8, 112.5], at: [130.2, 80.9] },
  fist: { box: [73.2, 83.8, 56.2, 104.2], at: [96.7, 94.8] },
};

export const HAND_POSES = Object.keys(SPRITES) as HandPose[];

const src = (p: HandPose) => `${import.meta.env.BASE_URL}hands/${p}.webp`;

/** Unités de figure par unité de l'image de main : taille réelle de la main, réduite sur les gros plans. */
const UPM: Record<FigureKind, Record<Gender, number>> = {
  back: { elle: 239, lui: 220.8 },
  face: { elle: 539.2, lui: 516.4 },
  soles: { elle: 994.8, lui: 800.6 },
  baby: { elle: 467, lui: 467 },
};
const REDUCE: Record<FigureKind, number> = { back: 1, face: 0.5, soles: 0.45, baby: 0.55 };
export const handScale = (kind: FigureKind, gender: Gender) => (UPM[kind][gender] / 650) * REDUCE[kind];

const clamp1 = (v: number) => Math.max(-1, Math.min(1, v));

/**
 * Orientation de repos des doigts en un point, en degrés (0 : vers le haut de l'image).
 * Visage : on masse depuis la tête, les mains enveloppent les côtés pour ne pas cacher les traits.
 * Visage du bébé : les mains viennent des épaules, doigts vers le front.
 */
export function baseAngle(kind: FigureKind, x: number, y: number) {
  const side = clamp1((100 - x) / 12);
  if (kind === 'face') return 180 - 55 * side;
  if (kind === 'baby' && y < 75) return 40 * side;
  return 0;
}

/** Geste de la main d'après la technique et la description de l'étape. */
export function poseFor(st: Stroke, hands: string): HandPose {
  const h = hands.toLowerCase();
  if (st.kind === 'tap') return h.includes('doigt') ? 'tips' : 'fist';
  if (h.includes('pouce')) return 'thumb';
  if ((h.includes('doigts') && !h.includes('paume')) || h.includes('index')) return 'tips';
  if (/coupe|anneau|autour|sous les|pierre/.test(h) && !h.includes('posées')) return st.kind === 'glide' || st.kind === 'circle' ? 'open' : 'closed';
  return 'flat';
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
}

export function Hand({ pose, x, y, angle, right, scale, lift = 0, press = 0, opacity = 1, shadowId }: HandProps) {
  const sp = SPRITES[pose];
  const [bx, by, bw, bh] = sp.box;
  const k = scale * (1 + lift * 0.07 - press * 0.035);
  // Ombre portée : la lumière vient d'en haut à gauche ; elle s'éloigne et s'adoucit quand la main se lève.
  const off = scale * (5 + lift * 16);
  const t = (sx: number, sy: number) =>
    `translate(${x + sx} ${y + sy}) rotate(${angle}) scale(${right ? -k : k} ${k}) translate(${-sp.at[0]} ${-sp.at[1]})`;
  const img = <image href={src(pose)} x={bx} y={by} width={bw} height={bh} preserveAspectRatio="none" />;
  return (
    <g opacity={opacity} className="hand">
      <g transform={t(off * 0.55, off)} filter={`url(#${shadowId})`} opacity={0.55 - lift * 0.25}>
        {img}
      </g>
      <g transform={t(0, 0)}>{img}</g>
    </g>
  );
}

/** Filtre de l'ombre : silhouette sombre et floue de l'image de main. */
export function HandShadowDef({ id }: { id: string }) {
  return (
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0.8 0" />
      <feGaussianBlur stdDeviation="4" />
    </filter>
  );
}

/** Précharge les images de main, pour qu'elles soient prêtes à la première étape. */
export function preloadHands() {
  for (const p of HAND_POSES) {
    const i = new Image();
    i.src = src(p);
  }
}
