import type { Camera, Step } from './types';

/*
 * Cadrages et gestes réutilisables. Les coordonnées sont saisies dans le repère de référence de chaque vue
 * (src/figures/geometry.ts), puis recalées sur le corps affiché par src/figures/warp.ts.
 * `mirror: true` reproduit le geste de l'autre côté du corps.
 */

export const BACK_FULL: Camera = [0, 0, 200, 400];
export const BACK_HEAD: Camera = [30, 0, 140, 92];
export const BACK_UPPER: Camera = [10, 36, 180, 200];
export const BACK_NECK: Camera = [30, 14, 140, 118];
export const BACK_LOWER: Camera = [20, 128, 160, 120];
export const BACK_LEGS: Camera = [10, 222, 180, 168];
export const BACK_ARMS: Camera = [0, 52, 200, 184];
export const BACK_HANDS: Camera = [0, 150, 200, 90];
/** Gros plan sur la main et l'avant-bras gauches (de dos) : on travaille un côté, puis l'autre. */
export const BACK_HAND_L: Camera = [14, 150, 76, 90];
export const FACE_FULL: Camera = [0, 18, 200, 202];
export const FACE_MID: Camera = [22, 46, 156, 120];
export const FACE_TOP: Camera = [22, 18, 156, 110];
export const FACE_LOW: Camera = [20, 86, 160, 110];
export const SOLES_FULL: Camera = [0, 8, 200, 232];
export const SOLES_TOES: Camera = [10, 8, 180, 110];
export const SOLES_HEEL: Camera = [10, 140, 180, 98];

/** Grand effleurage du dos : remonte le long de la colonne, s'ouvre sur l'épaule, redescend par le flanc. */
export const BACK_LOOP = 'M94 200 C93 150 92 110 80 84 C75 90 76 124 79 160 C81 182 86 196 94 200';

/** Ce qu'une étape montre : cadrage, zones et gestes animés. */
export type Geste = Pick<Step, 'cam' | 'zones' | 'strokes'>;

const MOLLET = 'M86 366 C84 344 82 326 82 310';
const CUISSE = 'M82 300 C80 284 80 270 82 256';
const TALON_EPAULE = 'M86 366 C84 320 82 280 84 240 C88 200 92 150 90 110 C88 96 82 86 72 82';
const TOES = [
  [83, 30, 2.6],
  [66, 28, 2.1],
  [55, 30, 1.8],
  [46, 35, 1.5],
  [38.5, 40.5, 1.2],
] as const;

/** Série d'appuis le long d'une ligne verticale du dos, de chaque côté. */
const ligne = (x: number, ys: number[], cycle = 3): Geste => ({
  cam: BACK_UPPER,
  zones: [{ x, y: (ys[0] + ys[ys.length - 1]) / 2, r: 8, mirror: true }],
  strokes: ys.map((y) => ({ kind: 'press' as const, x, y, mirror: true, cycle })),
});

export const G = {
  // ---- Dos, vue de dos (adulte allongé sur le ventre, ou assis) ----
  dosContact: { cam: BACK_UPPER, strokes: [{ kind: 'hold', x: 100, y: 110, r: 16 }, { kind: 'hold', x: 100, y: 186, r: 16 }] },
  dosVague: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 6 }] },
  dosVagueLente: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 9 }] },
  dosDiagonale: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M76 200 C88 160 104 120 124 88', mirror: true, cycle: 6 }] },
  dosEtirementCroise: { cam: BACK_UPPER, strokes: [{ kind: 'hold', x: 80, y: 104, r: 14 }, { kind: 'hold', x: 118, y: 196, r: 14 }] },
  dosPaumes: ligne(90, [96, 124, 152, 180], 3.5),
  dosPetrissage: { cam: BACK_UPPER, zones: [{ x: 80, y: 100, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 80, y: 100, r: 8, mirror: true, cycle: 1.5 }] },
  dosTapotements: { cam: BACK_UPPER, zones: [{ x: 78, y: 96, r: 14, mirror: true }], strokes: [{ kind: 'tap', x: 78, y: 92, mirror: true, cycle: 0.48 }, { kind: 'tap', x: 80, y: 118, mirror: true, cycle: 0.48 }] },
  dosVibration: { cam: BACK_UPPER, strokes: [{ kind: 'vibrate', x: 100, y: 118, r: 16 }] },
  dosRoulement: { cam: BACK_UPPER, zones: [{ x: 84, y: 130, r: 16, mirror: true }], strokes: [{ kind: 'circle', x: 86, y: 108, r: 4, mirror: true, cycle: 0.9 }, { kind: 'circle', x: 86, y: 150, r: 4, mirror: true, cycle: 0.9 }] },
  dosPalperRouler: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M90 200 C89 160 88 124 88 90', mirror: true, cycle: 7 }] },
  dosPalperDiagonale: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M92 190 C88 178 84 166 78 152', mirror: true, cycle: 5 }, { kind: 'glide', d: 'M92 140 C86 128 80 118 70 108', mirror: true, cycle: 5 }] },
  dosFrottement: { cam: BACK_LOWER, zones: [{ x: 100, y: 190, r: 22 }], strokes: [{ kind: 'glide', d: 'M74 190 C86 188 114 188 126 190', cycle: 1.4 }] },
  colonneRemontee: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M93 200 L93 84', mirror: true, cycle: 5 }] },
  colonneDescente: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M93 84 L93 200', mirror: true, cycle: 4 }] },
  colonneAvantBras: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M86 84 C86 120 86 160 88 200', mirror: true, cycle: 9 }] },
  colonnePouces1: ligne(92, [92, 116, 140, 164, 188]),
  colonnePouces2: ligne(84, [96, 124, 152, 180]),
  omoplatesCercles: { cam: BACK_UPPER, zones: [{ x: 80, y: 112, r: 14, mirror: true }], strokes: [{ kind: 'circle', x: 80, y: 112, r: 10, mirror: true, cycle: 2.5 }] },
  omoplateBord: { cam: BACK_UPPER, zones: [{ x: 86, y: 104, r: 12, mirror: true }], strokes: [{ kind: 'glide', d: 'M94 120 C88 104 84 92 80 80', mirror: true, cycle: 3.5 }] },
  omoplatePressions: { cam: BACK_UPPER, zones: [{ x: 85, y: 116, r: 12, mirror: true }], strokes: [{ kind: 'press', x: 87, y: 100, mirror: true, cycle: 3.5 }, { kind: 'press', x: 85, y: 116, mirror: true, cycle: 3.5 }, { kind: 'press', x: 83, y: 132, mirror: true, cycle: 3.5 }] },
  flancsPetrissage: { cam: BACK_UPPER, zones: [{ x: 83, y: 166, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 83, y: 166, r: 6, mirror: true, cycle: 1.5 }] },
  flancsRemontee: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M81 200 C80 180 78 152 76 126', mirror: true, cycle: 3.5 }] },
  lombairesEffleurage: { cam: BACK_LOWER, strokes: [{ kind: 'glide', d: 'M94 212 C93 190 92 170 90 152 C82 152 76 170 76 190 C78 204 86 212 94 212', mirror: true, cycle: 5 }] },
  lombairesCercles: { cam: BACK_LOWER, zones: [{ x: 88, y: 188, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 88, y: 188, r: 7, mirror: true, cycle: 3 }] },
  lombairesPaumes: { cam: BACK_LOWER, zones: [{ x: 88, y: 188, r: 14, mirror: true }], strokes: [{ kind: 'press', x: 88, y: 188, mirror: true, cycle: 4 }] },
  sacrum: { cam: BACK_LOWER, zones: [{ x: 92, y: 206, r: 10, mirror: true }], strokes: [{ kind: 'press', x: 91, y: 198, mirror: true, cycle: 3.5 }, { kind: 'press', x: 93, y: 214, mirror: true, cycle: 3.5 }] },
  fessiers: { cam: BACK_LOWER, zones: [{ x: 80, y: 214, r: 13, mirror: true }], strokes: [{ kind: 'press', x: 80, y: 214, mirror: true, cycle: 5 }] },

  // ---- Nuque, épaules et tête, vue de dos ----
  epaulesContact: { cam: BACK_NECK, strokes: [{ kind: 'hold', x: 76, y: 94, r: 12, mirror: true }] },
  epaulesPaumes: { cam: BACK_NECK, zones: [{ x: 76, y: 92, r: 12, mirror: true }], strokes: [{ kind: 'press', x: 76, y: 94, mirror: true, cycle: 3 }] },
  trapezesGlisse: { cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 10, mirror: true }], strokes: [{ kind: 'glide', d: 'M97 66 C90 70 80 75 64 84', mirror: true, cycle: 3, lead: 55 }] },
  trapezesGlisseLent: { cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 10, mirror: true }], strokes: [{ kind: 'glide', d: 'M97 66 C90 70 80 75 64 84', mirror: true, cycle: 6, lead: 55 }] },
  trapezesPetrissage: { cam: BACK_NECK, zones: [{ x: 80, y: 78, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 80, y: 82, r: 7, mirror: true, cycle: 1.6 }] },
  epaulesTapotements: { cam: BACK_NECK, zones: [{ x: 76, y: 82, r: 11, mirror: true }], strokes: [{ kind: 'tap', x: 76, y: 82, mirror: true, cycle: 0.48 }] },
  trapezePoint: { cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 7, mirror: true }], strokes: [{ kind: 'press', x: 80, y: 76, mirror: true, cycle: 8 }] },
  angulairePoint: { cam: BACK_NECK, zones: [{ x: 85, y: 90, r: 7, mirror: true }], strokes: [{ kind: 'press', x: 85, y: 90, mirror: true, cycle: 8 }] },
  rhomboidesPoint: { cam: BACK_UPPER, zones: [{ x: 89, y: 112, r: 7, mirror: true }], strokes: [{ kind: 'press', x: 89, y: 112, mirror: true, cycle: 8 }] },
  sousEpineuxPoint: { cam: BACK_UPPER, zones: [{ x: 75, y: 116, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 75, y: 116, mirror: true, cycle: 8 }] },
  carreLombesPoint: { cam: BACK_LOWER, zones: [{ x: 80, y: 184, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 80, y: 184, mirror: true, cycle: 8 }] },
  moyenFessierPoint: { cam: BACK_LOWER, zones: [{ x: 74, y: 210, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 74, y: 210, mirror: true, cycle: 8 }] },
  nuqueGlisse: { cam: BACK_NECK, strokes: [{ kind: 'glide', d: 'M95 50 C95 56 94 62 92 68', mirror: true, cycle: 2.5 }] },
  // Une seule main en pince sur la nuque : on voit le dos de la main, les doigts passent de l'autre côté du cou.
  nuquePinceGlisse: { cam: BACK_NECK, strokes: [{ kind: 'glide', d: 'M100 50 C100 56 100 62 100 68', cycle: 2.5, shape: 'closed', angle: 65 }] },
  nuquePince: { cam: BACK_NECK, zones: [{ x: 100, y: 60, r: 9 }], strokes: [{ kind: 'knead', x: 100, y: 60, r: 5, cycle: 1.8, angle: 65 }] },
  nuquePressions: { cam: BACK_NECK, zones: [{ x: 95, y: 60, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 95, y: 54, mirror: true, cycle: 3 }, { kind: 'press', x: 94, y: 66, mirror: true, cycle: 3 }] },
  baseCrane: { cam: BACK_NECK, zones: [{ x: 93, y: 50, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 93, y: 50, r: 3, mirror: true, cycle: 2 }] },
  teteContact: { cam: BACK_HEAD, strokes: [{ kind: 'hold', x: 100, y: 28, r: 14 }] },
  teteCuirChevelu: { cam: BACK_HEAD, strokes: [{ kind: 'circle', x: 91, y: 29, r: 3.5, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 92, y: 42, r: 4, mirror: true, cycle: 1.4 }] },
  teteFrictionsVives: { cam: BACK_HEAD, strokes: [{ kind: 'circle', x: 90, y: 30, r: 5, mirror: true, cycle: 0.9 }] },
  teteTapotements: { cam: BACK_HEAD, strokes: [{ kind: 'tap', x: 92, y: 22, mirror: true, cycle: 0.4 }] },
  teteLissage: { cam: BACK_HEAD, strokes: [{ kind: 'glide', d: 'M96 20 C94 32 93 42 93 52', mirror: true, cycle: 3 }] },

  // ---- Bras et mains, vue de dos ----
  brasLong: { cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M96 70 C82 76 66 80 56 92 C53 120 52 160 51 196', mirror: true, cycle: 4, lead: true }] },
  brasRetour: { cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M51 196 C52 160 53 120 56 92 C66 80 82 76 96 70', mirror: true, cycle: 4, lead: true }] },
  brasPetrissage: { cam: BACK_ARMS, zones: [{ x: 52, y: 130, r: 10, mirror: true }], strokes: [{ kind: 'knead', x: 52, y: 130, r: 6, mirror: true, cycle: 1.5 }] },
  brasPressions: { cam: BACK_ARMS, strokes: [{ kind: 'press', x: 55, y: 104, mirror: true, cycle: 3 }, { kind: 'press', x: 52, y: 140, mirror: true, cycle: 3 }, { kind: 'press', x: 50, y: 176, mirror: true, cycle: 3 }] },
  avantBrasPouces: { cam: BACK_HAND_L, strokes: [{ kind: 'glide', d: 'M52 198 C51 186 51 174 52 162', cycle: 2.5 }] },
  poignets: { cam: BACK_HAND_L, zones: [{ x: 51, y: 201, r: 4 }], strokes: [{ kind: 'circle', x: 51, y: 201, r: 1.8, cycle: 1.6 }] },
  paumes: { cam: BACK_HAND_L, zones: [{ x: 52, y: 214, r: 5 }], strokes: [{ kind: 'circle', x: 52, y: 214, r: 1.6, cycle: 1.4 }] },
  mainTenue: { cam: BACK_HAND_L, strokes: [{ kind: 'hold', x: 52, y: 214, r: 8 }] },
  doigts: { cam: BACK_HAND_L, strokes: [{ kind: 'glide', d: 'M52 220 C51.5 225 51 229 50 233', cycle: 1.6 }] },
  dosMain: { cam: BACK_HAND_L, strokes: [{ kind: 'glide', d: 'M52 201 C52 206 52 211 52 218', cycle: 2.5 }] },
  avantBrasGlisse: { cam: BACK_HAND_L, strokes: [{ kind: 'glide', d: 'M52 212 C51 196 50 182 52 160', cycle: 3 }] },

  // ---- Jambes et pieds, vue de dos ----
  jambesLong: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 3 }, { kind: 'glide', d: CUISSE, mirror: true, cycle: 3 }] },
  jambesLongLent: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 7 }, { kind: 'glide', d: CUISSE, mirror: true, cycle: 7 }] },
  jambesRapide: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 1.2 }, { kind: 'glide', d: CUISSE, mirror: true, cycle: 1.2 }] },
  cuissesGlisse: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: CUISSE, mirror: true, cycle: 3 }] },
  cuissesAvantBras: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: CUISSE, mirror: true, cycle: 8 }] },
  cuissesPetrissage: { cam: BACK_LEGS, zones: [{ x: 78, y: 276, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 78, y: 276, r: 7, mirror: true, cycle: 1.5 }] },
  cuissesPalperRouler: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M80 296 C79 282 79 268 80 254', mirror: true, cycle: 5 }] },
  cuissesTapotements: { cam: BACK_LEGS, zones: [{ x: 78, y: 276, r: 12, mirror: true }], strokes: [{ kind: 'tap', x: 82, y: 272, mirror: true, cycle: 0.48 }, { kind: 'tap', x: 82, y: 288, mirror: true, cycle: 0.48 }] },
  cuissesPaumes: { cam: BACK_LEGS, strokes: [{ kind: 'press', x: 82, y: 262, mirror: true, cycle: 3 }, { kind: 'press', x: 82, y: 286, mirror: true, cycle: 3 }] },
  cuissesCercles: { cam: BACK_LEGS, zones: [{ x: 82, y: 272, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 82, y: 286, r: 6, mirror: true, cycle: 3 }, { kind: 'circle', x: 82, y: 262, r: 6, mirror: true, cycle: 3 }] },
  cuissesPompage: { cam: BACK_LEGS, zones: [{ x: 82, y: 262, r: 10, mirror: true }], strokes: [{ kind: 'press', x: 82, y: 262, mirror: true, cycle: 4 }] },
  molletsGlisse: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 3 }] },
  molletsPouces: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M87 362 C85 346 84 330 84 314', mirror: true, cycle: 4 }] },
  molletsPetrissage: { cam: BACK_LEGS, zones: [{ x: 78, y: 330, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 78, y: 330, r: 6, mirror: true, cycle: 1.5 }] },
  molletsCercles: { cam: BACK_LEGS, zones: [{ x: 78, y: 332, r: 11, mirror: true }], strokes: [{ kind: 'circle', x: 79, y: 340, r: 4.5, mirror: true, cycle: 3 }, { kind: 'circle', x: 76, y: 322, r: 4.5, mirror: true, cycle: 3 }] },
  molletsPompage: { cam: BACK_LEGS, zones: [{ x: 84, y: 330, r: 10, mirror: true }], strokes: [{ kind: 'press', x: 84, y: 330, mirror: true, cycle: 4 }] },
  molletsTapotements: { cam: BACK_LEGS, strokes: [{ kind: 'tap', x: 84, y: 330, mirror: true, cycle: 0.48 }] },
  jambesSecouements: { cam: BACK_LEGS, strokes: [{ kind: 'vibrate', x: 82, y: 280, r: 12, mirror: true }] },
  jambesPressions: { cam: BACK_LEGS, strokes: [{ kind: 'press', x: 82, y: 270, mirror: true, cycle: 3 }, { kind: 'press', x: 84, y: 326, mirror: true, cycle: 3 }, { kind: 'press', x: 85, y: 352, mirror: true, cycle: 3 }] },
  chevilles: { cam: BACK_LEGS, zones: [{ x: 82.5, y: 364, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 82.5, y: 364, r: 3, mirror: true, cycle: 1.6 }] },
  piedsDos: { cam: BACK_LEGS, zones: [{ x: 84, y: 374, r: 7, mirror: true }], strokes: [{ kind: 'circle', x: 84, y: 374, r: 3.5, mirror: true, cycle: 1.5 }] },
  piedsDosPressions: { cam: BACK_LEGS, strokes: [{ kind: 'press', x: 84, y: 374, mirror: true, cycle: 3 }] },

  // ---- Corps entier ----
  grandGlisse: { cam: BACK_FULL, strokes: [{ kind: 'glide', d: TALON_EPAULE, mirror: true, cycle: 9 }] },
  bercement: { cam: BACK_FULL, strokes: [{ kind: 'vibrate', x: 100, y: 200, r: 20 }] },
  repos: { cam: BACK_FULL, strokes: [{ kind: 'hold', x: 100, y: 120, r: 18 }] },
  reposDosJambes: { cam: BACK_FULL, strokes: [{ kind: 'hold', x: 100, y: 186, r: 16 }, { kind: 'hold', x: 84, y: 330, r: 12, mirror: true }] },

  // ---- Plantes des pieds ----
  piedsContact: { cam: SOLES_FULL, strokes: [{ kind: 'hold', x: 63, y: 130, r: 22, mirror: true }] },
  planteGlisse: { cam: SOLES_FULL, strokes: [{ kind: 'glide', d: 'M63 206 C62 170 62 120 66 74', mirror: true, cycle: 3 }] },
  planteLignes: { cam: SOLES_FULL, strokes: [{ kind: 'glide', d: 'M63 206 C62 170 62 120 66 74', mirror: true, cycle: 5 }, { kind: 'glide', d: 'M72 200 C72 168 72 128 76 84', mirror: true, cycle: 5 }] },
  arche: { cam: SOLES_FULL, zones: [{ x: 79, y: 140, r: 9, mirror: true }], strokes: [{ kind: 'glide', d: 'M79 196 C78 170 76 140 80 110 C83 90 84 72 82 50', mirror: true, cycle: 5 }] },
  bordExterne: { cam: SOLES_FULL, zones: [{ x: 48, y: 140, r: 12, mirror: true }], strokes: [{ kind: 'glide', d: 'M48 74 C46 110 46 160 50 200', mirror: true, cycle: 5 }] },
  sousOrteils: { cam: SOLES_TOES, zones: [{ x: 66, y: 66, r: 10, mirror: true }], strokes: [{ kind: 'glide', d: 'M86 72 C76 66 62 64 46 70', mirror: true, cycle: 4 }] },
  plexus: { cam: SOLES_FULL, zones: [{ x: 68, y: 96, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 68, y: 96, mirror: true, cycle: 6 }] },
  planteMilieu: { cam: SOLES_FULL, zones: [{ x: 63, y: 142, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 63, y: 142, r: 6, mirror: true, cycle: 2.2 }] },
  plantePaumes: { cam: SOLES_FULL, zones: [{ x: 63, y: 130, r: 18, mirror: true }], strokes: [{ kind: 'press', x: 63, y: 130, mirror: true, cycle: 3.5 }] },
  plantePoints: { cam: SOLES_FULL, strokes: [{ kind: 'press', x: 70, y: 108, mirror: true, cycle: 3 }, { kind: 'press', x: 60, y: 150, mirror: true, cycle: 3 }, { kind: 'press', x: 64, y: 190, mirror: true, cycle: 3 }] },
  talonPetrissage: { cam: SOLES_HEEL, zones: [{ x: 63, y: 200, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 63, y: 200, r: 8, mirror: true, cycle: 1.6 }] },
  talonCercles: { cam: SOLES_HEEL, zones: [{ x: 63, y: 204, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 63, y: 204, r: 6, mirror: true, cycle: 2 }] },
  talonTapotements: { cam: SOLES_HEEL, strokes: [{ kind: 'tap', x: 63, y: 204, mirror: true, cycle: 0.48 }] },
  orteils: { cam: SOLES_TOES, strokes: TOES.map(([x, y, r]) => ({ kind: 'circle' as const, x, y, r, mirror: true, cycle: 1.2, angle: -30 })) },
  orteilsPressions: { cam: SOLES_TOES, strokes: TOES.map(([x, y]) => ({ kind: 'press' as const, x, y, mirror: true, cycle: 3, angle: -30 })) },
  piedTorsion: { cam: SOLES_FULL, strokes: [{ kind: 'hold', x: 70, y: 80, r: 14, mirror: true }, { kind: 'hold', x: 63, y: 200, r: 14, mirror: true }] },

  // ---- Visage, de face ----
  visageContact: { cam: FACE_FULL, strokes: [{ kind: 'hold', x: 100, y: 50, r: 18 }] },
  visageCoupe: { cam: FACE_FULL, strokes: [{ kind: 'hold', x: 60, y: 96, r: 16, mirror: true }] },
  cuirChevelu: { cam: FACE_TOP, strokes: [{ kind: 'circle', x: 82, y: 44, r: 5, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 66, y: 62, r: 5, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 100, y: 45, r: 4.5, cycle: 1.4 }] },
  front: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M98 76 C88 74 76 76 62 82', mirror: true, cycle: 3 }] },
  frontTapotements: { cam: FACE_TOP, zones: [{ x: 86, y: 64, r: 10, mirror: true }], strokes: [{ kind: 'tap', x: 86, y: 64, mirror: true, cycle: 0.32 }] },
  sourcils: { cam: FACE_MID, zones: [{ x: 84, y: 84, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 90, y: 84, mirror: true, cycle: 1.6, shape: 'tips' }, { kind: 'press', x: 80, y: 84, mirror: true, cycle: 1.6, shape: 'tips' }] },
  tourDesYeux: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M90 104 C84 106 76 106 68 102', mirror: true, cycle: 3 }] },
  tempes: { cam: FACE_MID, zones: [{ x: 63, y: 90, r: 7, mirror: true }], strokes: [{ kind: 'circle', x: 63, y: 90, r: 4, mirror: true, cycle: 2.5 }] },
  tempesPressions: { cam: FACE_MID, zones: [{ x: 60, y: 88, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 60, y: 88, mirror: true, cycle: 3 }] },
  pommettes: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M92 114 C84 113 74 114 62 118', mirror: true, cycle: 3 }] },
  pommettesRemontee: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M92 122 C82 114 70 102 60 90', mirror: true, cycle: 2 }] },
  pommettesPetrissage: { cam: FACE_MID, zones: [{ x: 76, y: 114, r: 9, mirror: true }], strokes: [{ kind: 'knead', x: 76, y: 114, r: 5, mirror: true, cycle: 1 }] },
  machoire: { cam: FACE_MID, zones: [{ x: 70, y: 122, r: 8, mirror: true }], strokes: [{ kind: 'circle', x: 70, y: 122, r: 4, mirror: true, cycle: 2.2 }] },
  machoireLigne: { cam: FACE_LOW, strokes: [{ kind: 'glide', d: 'M96 152 C88 148 76 140 66 126', mirror: true, cycle: 2.2 }] },
  bouche: { cam: FACE_LOW, zones: [{ x: 88, y: 136, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 88, y: 136, r: 3, mirror: true, cycle: 1.6 }] },
  couCote: { cam: FACE_LOW, strokes: [{ kind: 'glide', d: 'M70 128 C75 140 78 154 81 168', mirror: true, cycle: 3.5 }] },
  oreilles: { cam: FACE_MID, strokes: [{ kind: 'press', x: 57, y: 106, mirror: true, cycle: 2 }] },
} satisfies Record<string, Geste>;
