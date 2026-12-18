/** Public visé par un massage, et silhouette affichée sur la carte du corps. */
export type Audience = 'elle' | 'lui';

/** Illustration utilisée par un massage. Chaque vue a son propre repère (voir src/figures). */
export type FigureKind = 'back' | 'face' | 'soles';

export type CategoryId = 'relaxant' | 'tonique' | 'dos-nuque' | 'sportif' | 'traditions';

/** Zones de la carte du corps (accueil). */
export type BodyZoneId =
  | 'tete'
  | 'nuque'
  | 'epaules'
  | 'dos'
  | 'lombaires'
  | 'bras'
  | 'jambes'
  | 'pieds';

export type TechniqueId =
  | 'contact'
  | 'effleurage'
  | 'petrissage'
  | 'friction'
  | 'pression'
  | 'percussion'
  | 'vibration'
  | 'mobilisation'
  | 'acupression'
  | 'drainage'
  | 'etirement'
  | 'palper-rouler'
  | 'glisse-profond'
  | 'roulement'
  | 'balancement';

/** Cadre de la « caméra » : x, y, largeur, hauteur dans le repère de la figure. */
export type Camera = readonly [number, number, number, number];

/** Point à toucher, mis en lumière pendant l'étape. `mirror` le duplique de l'autre côté (x → 200 − x). */
export interface Zone {
  x: number;
  y: number;
  r: number;
  mirror?: boolean;
}

/**
 * Geste animé :
 * - glide : la main suit le tracé `d`, en boucle ;
 * - circle : petits cercles de rayon `r` autour de (x, y) ;
 * - knead : pétrissage, la main saisit puis relâche ;
 * - press : pression tenue puis relâchée ;
 * - tap : percussions rapides ;
 * - vibrate : vibration sur place ;
 * - hold : mains posées, immobiles.
 */
export type Stroke = (
  | { kind: 'glide'; d: string; mirror?: boolean; cycle?: number }
  | { kind: 'circle'; x: number; y: number; r: number; mirror?: boolean; cycle?: number; ccw?: boolean }
  | { kind: 'knead' | 'press' | 'tap' | 'vibrate' | 'hold'; x: number; y: number; r?: number; mirror?: boolean; cycle?: number }
) &
  HandSetting;

/** Forme de la main animée (rendus de public/hands). */
export type HandShape = 'flat' | 'thumb' | 'tips' | 'open' | 'closed' | 'fist';

/**
 * Réglages de la main pour un geste, quand la règle générale ne suffit pas (voir player/Hand.tsx) :
 * `angle` oriente les doigts (degrés, 0 vers le haut de l'image, sens horaire ; côté gauche, le miroir s'en déduit),
 * `shape` impose la forme de la main, `lead` fait mener le glissé par le bout des doigts
 * (la main s'oriente dans le sens du trajet, comme pour descendre le long d'un bras) ; un nombre limite
 * l'écart, en degrés, avec l'orientation de repos (les avant-bras ne se croisent pas).
 */
export interface HandSetting {
  angle?: number;
  shape?: HandShape;
  lead?: boolean | number;
}

export interface Step {
  title: string;
  seconds: number;
  technique: TechniqueId;
  /** Ce qui touche la peau : paumes, pouces, bout des doigts… Choisit le geste de la main animée (voir player/Hand.tsx). */
  hands: string;
  /** 1 légère, 2 moyenne, 3 appuyée. */
  pressure: 1 | 2 | 3;
  text: string;
  tip?: string;
  cam: Camera;
  zones?: Zone[];
  strokes?: Stroke[];
  /** Vue propre à l'étape, quand un massage passe d'une vue à l'autre (massage composé). Absente : celle du massage. */
  figure?: FigureKind;
}

/** Niveau de la personne qui masse. Règle les durées : 15 à 25 min, 25 à 45 min, 45 à 80 min. */
export type Level = 'Débutant' | 'Intermédiaire' | 'Expérimenté';

export interface Massage {
  id: string;
  name: string;
  /** Une phrase, affichée sur les cartes. */
  short: string;
  category: CategoryId;
  audience: Audience[];
  figure: FigureKind;
  bodyZones: BodyZoneId[];
  level: Level;
  position: string;
  intro: string;
  origin?: string;
  benefits: string[];
  material: string[];
  prep: string[];
  /** Points de vigilance propres à ce massage, en plus des précautions générales. */
  cautions: string[];
  /** Badges courts, affichés en tête de fiche. */
  warnings?: string[];
  steps: Step[];
}
