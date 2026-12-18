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
export const FACE_FULL: Camera = [0, 18, 200, 202];
export const FACE_MID: Camera = [22, 46, 156, 120];
export const FACE_TOP: Camera = [22, 18, 156, 110];
export const FACE_LOW: Camera = [20, 86, 160, 110];
export const SOLES_FULL: Camera = [0, 8, 200, 232];
export const SOLES_TOES: Camera = [10, 8, 180, 110];
export const SOLES_HEEL: Camera = [10, 140, 180, 98];
export const BABY_FULL: Camera = [0, 0, 200, 300];
export const BABY_BELLY: Camera = [30, 96, 140, 124];
export const BABY_LEGS: Camera = [10, 176, 180, 118];
export const BABY_ARMS: Camera = [0, 84, 200, 120];
export const BABY_FACE: Camera = [36, 14, 128, 100];

/** Grand effleurage du dos : remonte le long de la colonne, s'ouvre sur l'épaule, redescend par le flanc. */
export const BACK_LOOP = 'M94 200 C93 150 92 110 78 82 C70 86 68 120 72 160 C74 180 82 196 94 200';

/** Ce qu'une étape montre : cadrage, zones et gestes animés. */
export type Geste = Pick<Step, 'cam' | 'zones' | 'strokes'>;

const MOLLET = 'M86 366 C84 344 82 326 82 310';
const CUISSE = 'M82 300 C80 284 80 270 82 256';
const TALON_EPAULE = 'M86 366 C84 320 82 280 84 240 C88 200 92 150 90 110 C88 96 82 86 72 82';
const TOES = [
  [80, 30, 3],
  [66, 25, 2.5],
  [56, 28, 2.2],
  [48, 34, 2],
  [41.5, 42, 1.8],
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
  dosTapotements: { cam: BACK_UPPER, zones: [{ x: 78, y: 96, r: 14, mirror: true }], strokes: [{ kind: 'tap', x: 78, y: 92, mirror: true, cycle: 0.35 }, { kind: 'tap', x: 80, y: 118, mirror: true, cycle: 0.35 }] },
  dosVibration: { cam: BACK_UPPER, strokes: [{ kind: 'vibrate', x: 100, y: 118, r: 16 }] },
  dosRoulement: { cam: BACK_UPPER, zones: [{ x: 84, y: 130, r: 16, mirror: true }], strokes: [{ kind: 'circle', x: 86, y: 108, r: 4, mirror: true, cycle: 0.9 }, { kind: 'circle', x: 86, y: 150, r: 4, mirror: true, cycle: 0.9 }] },
  dosPalperRouler: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M90 200 C89 160 88 124 88 90', mirror: true, cycle: 7 }] },
  dosPalperDiagonale: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M92 190 C86 176 80 164 72 150', mirror: true, cycle: 5 }, { kind: 'glide', d: 'M92 140 C86 128 80 118 70 108', mirror: true, cycle: 5 }] },
  dosFrottement: { cam: BACK_LOWER, zones: [{ x: 100, y: 190, r: 22 }], strokes: [{ kind: 'glide', d: 'M74 190 C86 188 114 188 126 190', cycle: 1.4 }] },
  colonneRemontee: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M93 200 L93 84', mirror: true, cycle: 5 }] },
  colonneDescente: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M93 84 L93 200', mirror: true, cycle: 4 }] },
  colonneAvantBras: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M86 84 C86 120 86 160 88 200', mirror: true, cycle: 9 }] },
  colonnePouces1: ligne(92, [92, 116, 140, 164, 188]),
  colonnePouces2: ligne(84, [96, 124, 152, 180]),
  omoplatesCercles: { cam: BACK_UPPER, zones: [{ x: 78, y: 112, r: 15, mirror: true }], strokes: [{ kind: 'circle', x: 78, y: 112, r: 11, mirror: true, cycle: 2.5 }] },
  omoplateBord: { cam: BACK_UPPER, zones: [{ x: 86, y: 104, r: 12, mirror: true }], strokes: [{ kind: 'glide', d: 'M94 120 C88 104 84 92 80 80', mirror: true, cycle: 3.5 }] },
  omoplatePressions: { cam: BACK_UPPER, zones: [{ x: 85, y: 116, r: 12, mirror: true }], strokes: [{ kind: 'press', x: 87, y: 100, mirror: true, cycle: 3.5 }, { kind: 'press', x: 85, y: 116, mirror: true, cycle: 3.5 }, { kind: 'press', x: 83, y: 132, mirror: true, cycle: 3.5 }] },
  flancsPetrissage: { cam: BACK_UPPER, zones: [{ x: 76, y: 168, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 76, y: 168, r: 8, mirror: true, cycle: 1.5 }] },
  flancsRemontee: { cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M76 200 C74 180 72 152 70 126', mirror: true, cycle: 3.5 }] },
  lombairesCercles: { cam: BACK_LOWER, zones: [{ x: 88, y: 188, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 88, y: 188, r: 7, mirror: true, cycle: 3 }] },
  lombairesPaumes: { cam: BACK_LOWER, zones: [{ x: 88, y: 188, r: 14, mirror: true }], strokes: [{ kind: 'press', x: 88, y: 188, mirror: true, cycle: 4 }] },
  sacrum: { cam: BACK_LOWER, zones: [{ x: 92, y: 206, r: 10, mirror: true }], strokes: [{ kind: 'press', x: 91, y: 198, mirror: true, cycle: 3.5 }, { kind: 'press', x: 93, y: 214, mirror: true, cycle: 3.5 }] },
  fessiers: { cam: BACK_LOWER, zones: [{ x: 80, y: 214, r: 13, mirror: true }], strokes: [{ kind: 'press', x: 80, y: 214, mirror: true, cycle: 5 }] },

  // ---- Nuque, épaules et tête, vue de dos ----
  epaulesContact: { cam: BACK_NECK, strokes: [{ kind: 'hold', x: 74, y: 80, r: 12, mirror: true }] },
  epaulesPaumes: { cam: BACK_NECK, zones: [{ x: 74, y: 82, r: 12, mirror: true }], strokes: [{ kind: 'press', x: 74, y: 82, mirror: true, cycle: 3 }] },
  trapezesGlisse: { cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 10, mirror: true }], strokes: [{ kind: 'glide', d: 'M97 66 C90 70 80 75 64 84', mirror: true, cycle: 3 }] },
  trapezesGlisseLent: { cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 10, mirror: true }], strokes: [{ kind: 'glide', d: 'M97 66 C90 70 80 75 64 84', mirror: true, cycle: 6 }] },
  trapezesPetrissage: { cam: BACK_NECK, zones: [{ x: 80, y: 78, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 80, y: 76, r: 7, mirror: true, cycle: 1.6 }] },
  trapezePoint: { cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 7, mirror: true }], strokes: [{ kind: 'press', x: 80, y: 76, mirror: true, cycle: 8 }] },
  angulairePoint: { cam: BACK_NECK, zones: [{ x: 85, y: 90, r: 7, mirror: true }], strokes: [{ kind: 'press', x: 85, y: 90, mirror: true, cycle: 8 }] },
  rhomboidesPoint: { cam: BACK_UPPER, zones: [{ x: 89, y: 112, r: 7, mirror: true }], strokes: [{ kind: 'press', x: 89, y: 112, mirror: true, cycle: 8 }] },
  sousEpineuxPoint: { cam: BACK_UPPER, zones: [{ x: 75, y: 116, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 75, y: 116, mirror: true, cycle: 8 }] },
  carreLombesPoint: { cam: BACK_LOWER, zones: [{ x: 80, y: 184, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 80, y: 184, mirror: true, cycle: 8 }] },
  moyenFessierPoint: { cam: BACK_LOWER, zones: [{ x: 74, y: 210, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 74, y: 210, mirror: true, cycle: 8 }] },
  nuqueGlisse: { cam: BACK_NECK, strokes: [{ kind: 'glide', d: 'M95 50 C95 56 94 62 92 68', mirror: true, cycle: 2.5 }] },
  nuquePince: { cam: BACK_NECK, zones: [{ x: 100, y: 60, r: 9 }], strokes: [{ kind: 'knead', x: 100, y: 60, r: 5, cycle: 1.8 }] },
  nuquePressions: { cam: BACK_NECK, zones: [{ x: 95, y: 60, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 95, y: 54, mirror: true, cycle: 3 }, { kind: 'press', x: 94, y: 66, mirror: true, cycle: 3 }] },
  baseCrane: { cam: BACK_NECK, zones: [{ x: 93, y: 50, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 93, y: 50, r: 3, mirror: true, cycle: 2 }] },
  teteContact: { cam: BACK_HEAD, strokes: [{ kind: 'hold', x: 100, y: 28, r: 14 }] },
  teteCuirChevelu: { cam: BACK_HEAD, strokes: [{ kind: 'circle', x: 88, y: 26, r: 4, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 92, y: 42, r: 4, mirror: true, cycle: 1.4 }] },
  teteFrictionsVives: { cam: BACK_HEAD, strokes: [{ kind: 'circle', x: 90, y: 30, r: 5, mirror: true, cycle: 0.6 }] },
  teteTapotements: { cam: BACK_HEAD, strokes: [{ kind: 'tap', x: 92, y: 22, mirror: true, cycle: 0.3 }] },
  teteLissage: { cam: BACK_HEAD, strokes: [{ kind: 'glide', d: 'M96 14 C94 28 92 42 92 54', mirror: true, cycle: 3 }] },

  // ---- Bras et mains, vue de dos ----
  brasLong: { cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M96 66 C80 72 64 78 54 92 C51 120 50 160 50 200', mirror: true, cycle: 4 }] },
  brasRetour: { cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M50 200 C50 160 51 120 54 92 C64 78 80 72 96 66', mirror: true, cycle: 4 }] },
  brasPetrissage: { cam: BACK_ARMS, zones: [{ x: 52, y: 130, r: 10, mirror: true }], strokes: [{ kind: 'knead', x: 52, y: 130, r: 6, mirror: true, cycle: 1.5 }] },
  brasPressions: { cam: BACK_ARMS, strokes: [{ kind: 'press', x: 55, y: 104, mirror: true, cycle: 2.5 }, { kind: 'press', x: 52, y: 140, mirror: true, cycle: 2.5 }, { kind: 'press', x: 50, y: 176, mirror: true, cycle: 2.5 }] },
  avantBrasPouces: { cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M48 202 C49 188 50 174 51 162', mirror: true, cycle: 2.5 }] },
  poignets: { cam: BACK_HANDS, zones: [{ x: 50, y: 202, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 50, y: 202, r: 3, mirror: true, cycle: 1.6 }] },
  paumes: { cam: BACK_HANDS, zones: [{ x: 48, y: 214, r: 7, mirror: true }], strokes: [{ kind: 'circle', x: 48, y: 214, r: 3.5, mirror: true, cycle: 1.4 }] },
  doigts: { cam: BACK_HANDS, strokes: [{ kind: 'glide', d: 'M49 212 C48 218 47 224 46 230', mirror: true, cycle: 1.6 }] },
  avantBrasGlisse: { cam: BACK_HANDS, strokes: [{ kind: 'glide', d: 'M48 214 C49 196 50 180 51 160', mirror: true, cycle: 3 }] },

  // ---- Jambes et pieds, vue de dos ----
  jambesLong: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 3 }, { kind: 'glide', d: CUISSE, mirror: true, cycle: 3 }] },
  jambesLongLent: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 7 }, { kind: 'glide', d: CUISSE, mirror: true, cycle: 7 }] },
  jambesRapide: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 1.2 }, { kind: 'glide', d: CUISSE, mirror: true, cycle: 1.2 }] },
  cuissesGlisse: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: CUISSE, mirror: true, cycle: 3 }] },
  cuissesAvantBras: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: CUISSE, mirror: true, cycle: 8 }] },
  cuissesPetrissage: { cam: BACK_LEGS, zones: [{ x: 82, y: 278, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 82, y: 278, r: 8, mirror: true, cycle: 1.5 }] },
  cuissesPalperRouler: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M80 296 C79 282 79 268 80 254', mirror: true, cycle: 5 }] },
  cuissesTapotements: { cam: BACK_LEGS, zones: [{ x: 82, y: 278, r: 12, mirror: true }], strokes: [{ kind: 'tap', x: 82, y: 272, mirror: true, cycle: 0.35 }, { kind: 'tap', x: 82, y: 288, mirror: true, cycle: 0.35 }] },
  cuissesPaumes: { cam: BACK_LEGS, strokes: [{ kind: 'press', x: 82, y: 262, mirror: true, cycle: 3 }, { kind: 'press', x: 82, y: 286, mirror: true, cycle: 3 }] },
  cuissesCercles: { cam: BACK_LEGS, zones: [{ x: 82, y: 272, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 82, y: 286, r: 6, mirror: true, cycle: 3 }, { kind: 'circle', x: 82, y: 262, r: 6, mirror: true, cycle: 3 }] },
  cuissesPompage: { cam: BACK_LEGS, zones: [{ x: 82, y: 262, r: 10, mirror: true }], strokes: [{ kind: 'press', x: 82, y: 262, mirror: true, cycle: 4 }] },
  molletsGlisse: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: MOLLET, mirror: true, cycle: 3 }] },
  molletsPouces: { cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M87 362 C85 346 84 330 84 314', mirror: true, cycle: 4 }] },
  molletsPetrissage: { cam: BACK_LEGS, zones: [{ x: 84, y: 330, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 84, y: 330, r: 7, mirror: true, cycle: 1.5 }] },
  molletsCercles: { cam: BACK_LEGS, zones: [{ x: 84, y: 332, r: 11, mirror: true }], strokes: [{ kind: 'circle', x: 84, y: 340, r: 5, mirror: true, cycle: 3 }, { kind: 'circle', x: 84, y: 322, r: 5, mirror: true, cycle: 3 }] },
  molletsPompage: { cam: BACK_LEGS, zones: [{ x: 84, y: 330, r: 10, mirror: true }], strokes: [{ kind: 'press', x: 84, y: 330, mirror: true, cycle: 4 }] },
  molletsTapotements: { cam: BACK_LEGS, strokes: [{ kind: 'tap', x: 84, y: 330, mirror: true, cycle: 0.35 }] },
  jambesSecouements: { cam: BACK_LEGS, strokes: [{ kind: 'vibrate', x: 82, y: 280, r: 12, mirror: true }] },
  jambesPressions: { cam: BACK_LEGS, strokes: [{ kind: 'press', x: 82, y: 270, mirror: true, cycle: 3 }, { kind: 'press', x: 84, y: 326, mirror: true, cycle: 3 }, { kind: 'press', x: 85, y: 352, mirror: true, cycle: 3 }] },
  chevilles: { cam: BACK_LEGS, zones: [{ x: 86, y: 364, r: 7, mirror: true }], strokes: [{ kind: 'circle', x: 86, y: 364, r: 4.5, mirror: true, cycle: 1.6 }] },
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
  arche: { cam: SOLES_FULL, zones: [{ x: 79, y: 140, r: 12, mirror: true }], strokes: [{ kind: 'glide', d: 'M79 196 C78 170 76 140 80 110 C83 90 84 72 82 50', mirror: true, cycle: 5 }] },
  bordExterne: { cam: SOLES_FULL, zones: [{ x: 48, y: 140, r: 12, mirror: true }], strokes: [{ kind: 'glide', d: 'M48 74 C46 110 46 160 50 200', mirror: true, cycle: 5 }] },
  sousOrteils: { cam: SOLES_TOES, zones: [{ x: 66, y: 66, r: 10, mirror: true }], strokes: [{ kind: 'glide', d: 'M86 72 C76 66 62 64 46 70', mirror: true, cycle: 4 }] },
  plexus: { cam: SOLES_FULL, zones: [{ x: 68, y: 96, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 68, y: 96, mirror: true, cycle: 6 }] },
  planteMilieu: { cam: SOLES_FULL, zones: [{ x: 63, y: 142, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 63, y: 142, r: 6, mirror: true, cycle: 2.2 }] },
  plantePaumes: { cam: SOLES_FULL, zones: [{ x: 63, y: 130, r: 18, mirror: true }], strokes: [{ kind: 'press', x: 63, y: 130, mirror: true, cycle: 3.5 }] },
  plantePoints: { cam: SOLES_FULL, strokes: [{ kind: 'press', x: 70, y: 108, mirror: true, cycle: 3 }, { kind: 'press', x: 60, y: 150, mirror: true, cycle: 3 }, { kind: 'press', x: 64, y: 190, mirror: true, cycle: 3 }] },
  talonPetrissage: { cam: SOLES_HEEL, zones: [{ x: 63, y: 200, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 63, y: 200, r: 8, mirror: true, cycle: 1.6 }] },
  talonCercles: { cam: SOLES_HEEL, zones: [{ x: 63, y: 204, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 63, y: 204, r: 6, mirror: true, cycle: 2 }] },
  talonTapotements: { cam: SOLES_HEEL, strokes: [{ kind: 'tap', x: 63, y: 204, mirror: true, cycle: 0.4 }] },
  orteils: { cam: SOLES_TOES, strokes: TOES.map(([x, y, r]) => ({ kind: 'circle' as const, x, y, r, mirror: true, cycle: 1.2 })) },
  orteilsPressions: { cam: SOLES_TOES, strokes: TOES.map(([x, y]) => ({ kind: 'press' as const, x, y, mirror: true, cycle: 2 })) },
  piedTorsion: { cam: SOLES_FULL, strokes: [{ kind: 'hold', x: 70, y: 80, r: 14, mirror: true }, { kind: 'hold', x: 63, y: 200, r: 14, mirror: true }] },

  // ---- Visage, de face ----
  visageContact: { cam: FACE_FULL, strokes: [{ kind: 'hold', x: 100, y: 64, r: 18 }] },
  visageCoupe: { cam: FACE_FULL, strokes: [{ kind: 'hold', x: 60, y: 96, r: 16, mirror: true }] },
  cuirChevelu: { cam: FACE_TOP, strokes: [{ kind: 'circle', x: 82, y: 44, r: 5, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 66, y: 62, r: 5, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 100, y: 38, r: 5, cycle: 1.4 }] },
  front: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M98 76 C88 74 76 76 62 82', mirror: true, cycle: 3 }] },
  frontTapotements: { cam: FACE_TOP, zones: [{ x: 86, y: 64, r: 10, mirror: true }], strokes: [{ kind: 'tap', x: 86, y: 64, mirror: true, cycle: 0.25 }] },
  sourcils: { cam: FACE_MID, zones: [{ x: 84, y: 84, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 90, y: 84, mirror: true, cycle: 1.6 }, { kind: 'press', x: 80, y: 84, mirror: true, cycle: 1.6 }] },
  tourDesYeux: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M90 104 C84 106 76 106 68 102', mirror: true, cycle: 3 }] },
  tempes: { cam: FACE_MID, zones: [{ x: 60, y: 88, r: 8, mirror: true }], strokes: [{ kind: 'circle', x: 60, y: 88, r: 5, mirror: true, cycle: 2.5 }] },
  tempesPressions: { cam: FACE_MID, zones: [{ x: 60, y: 88, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 60, y: 88, mirror: true, cycle: 3 }] },
  pommettes: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M92 114 C84 113 74 114 62 118', mirror: true, cycle: 3 }] },
  pommettesRemontee: { cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M92 122 C82 114 70 102 60 90', mirror: true, cycle: 2 }] },
  pommettesPetrissage: { cam: FACE_MID, zones: [{ x: 76, y: 114, r: 9, mirror: true }], strokes: [{ kind: 'knead', x: 76, y: 114, r: 5, mirror: true, cycle: 1 }] },
  machoire: { cam: FACE_MID, zones: [{ x: 66, y: 124, r: 9, mirror: true }], strokes: [{ kind: 'circle', x: 66, y: 124, r: 5, mirror: true, cycle: 2.2 }] },
  machoireLigne: { cam: FACE_LOW, strokes: [{ kind: 'glide', d: 'M96 152 C88 148 76 140 66 126', mirror: true, cycle: 2.2 }] },
  bouche: { cam: FACE_LOW, zones: [{ x: 88, y: 136, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 88, y: 136, r: 3, mirror: true, cycle: 1.6 }] },
  couCote: { cam: FACE_LOW, strokes: [{ kind: 'glide', d: 'M62 130 C64 148 66 162 68 176', mirror: true, cycle: 3.5 }] },
  oreilles: { cam: FACE_MID, strokes: [{ kind: 'press', x: 52, y: 108, mirror: true, cycle: 2 }] },

  // ---- Bébé, allongé sur le dos ----
  bebeContact: { cam: BABY_FULL, strokes: [{ kind: 'hold', x: 100, y: 128, r: 20 }] },
  bebeVentreContact: { cam: BABY_FULL, strokes: [{ kind: 'hold', x: 100, y: 166, r: 20 }] },
  bebeLivre: { cam: BABY_ARMS, strokes: [{ kind: 'glide', d: 'M100 124 C92 118 82 114 72 116', mirror: true, cycle: 2.5 }] },
  bebeTorseCroise: { cam: BABY_ARMS, strokes: [{ kind: 'glide', d: 'M86 150 C94 138 102 128 114 118', mirror: true, cycle: 3 }] },
  bebeBrasTraite: { cam: BABY_ARMS, strokes: [{ kind: 'glide', d: 'M74 116 C62 126 50 142 44 160', mirror: true, cycle: 2.5 }] },
  bebeBrasEssorage: { cam: BABY_ARMS, zones: [{ x: 58, y: 138, r: 8, mirror: true }], strokes: [{ kind: 'knead', x: 58, y: 138, r: 4, mirror: true, cycle: 1.8 }] },
  bebeMains: { cam: BABY_ARMS, zones: [{ x: 44, y: 166, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 44, y: 166, r: 3, mirror: true, cycle: 1.4 }] },
  bebeBrasCroises: { cam: BABY_ARMS, strokes: [{ kind: 'glide', d: 'M48 150 C64 146 80 142 96 140', mirror: true, cycle: 3 }] },
  bebeVentreVagues: { cam: BABY_BELLY, strokes: [{ kind: 'glide', d: 'M100 140 C100 152 100 166 100 184', cycle: 2.2 }] },
  bebeVentreCercles: { cam: BABY_BELLY, zones: [{ x: 100, y: 168, r: 22 }], strokes: [{ kind: 'circle', x: 100, y: 168, r: 16, cycle: 3.5 }] },
  bebeJambesTraite: { cam: BABY_LEGS, strokes: [{ kind: 'glide', d: 'M86 202 C76 214 64 228 60 248 C60 258 62 266 66 272', mirror: true, cycle: 2.5 }] },
  bebeJambesRemontee: { cam: BABY_LEGS, strokes: [{ kind: 'glide', d: 'M66 272 C62 266 60 258 60 248 C64 228 76 214 86 202', mirror: true, cycle: 2.5 }] },
  bebeJambesEssorage: { cam: BABY_LEGS, zones: [{ x: 72, y: 232, r: 9, mirror: true }], strokes: [{ kind: 'knead', x: 72, y: 232, r: 5, mirror: true, cycle: 1.8 }] },
  bebeJambesCroisees: { cam: BABY_LEGS, strokes: [{ kind: 'glide', d: 'M66 268 C78 256 92 248 106 242', mirror: true, cycle: 3 }] },
  bebePlantes: { cam: BABY_LEGS, zones: [{ x: 66, y: 274, r: 6, mirror: true }], strokes: [{ kind: 'circle', x: 66, y: 274, r: 3, mirror: true, cycle: 1.4 }] },
  bebeOrteils: { cam: BABY_LEGS, strokes: [{ kind: 'press', x: 66, y: 280, mirror: true, cycle: 1.2 }] },
  bebeVisage: { cam: BABY_FACE, strokes: [{ kind: 'glide', d: 'M97 46 C90 44 82 46 74 52', mirror: true, cycle: 2.5 }, { kind: 'glide', d: 'M97 80 C92 82 86 82 81 78', mirror: true, cycle: 2.5 }] },
  bebeNez: { cam: BABY_FACE, strokes: [{ kind: 'glide', d: 'M98 54 C96 60 92 66 88 70', mirror: true, cycle: 2.5 }] },
  bebeCaresse: { cam: BABY_FULL, strokes: [{ kind: 'glide', d: 'M80 112 C76 150 76 190 70 230 C66 250 66 262 66 272', mirror: true, cycle: 4 }] },
} satisfies Record<string, Geste>;
