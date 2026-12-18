import type { Stroke, TechniqueId } from './types';

/*
 * Cadences de référence : durée d'un cycle de geste, en secondes (un aller, un cercle, une saisie, un appui).
 * Tirées des protocoles publiés (voir SOURCES dans catalog.ts) :
 * - massage avant l'effort (Arabaci, 2008) : effleurage 30 à 50 passages par minute, friction circulaire
 *   et pétrissage 60 à 70 par minute, hachures 240 à 260 contacts par minute, secouements 60 à 70 par minute ;
 * - vitesse des gestes (Science of Massage) : gestes lents apaisants, gestes vifs stimulants ; une compression
 *   par expiration ;
 * - shiatsu : 3 à 10 s par point, appui puis relâchement progressifs ; acupression : appuis de 10 à 15 s ;
 * - drainage lymphatique manuel (Vodder) : gestes très légers, lents et rythmés, 5 à 7 répétitions par zone.
 * Le haut de chaque fourchette correspond aux versions lentes (relaxation), le bas aux versions vives.
 */
type Range = readonly [number, number];

/** Durée d'un cycle quand un geste n'en précise pas. */
export const DEFAULT_CYCLE: Record<Stroke['kind'], number> = { glide: 3, circle: 1.2, knead: 1.2, press: 4, tap: 0.48, vibrate: 1, hold: 4 };

export const CADENCE: Partial<Record<TechniqueId, Partial<Record<Stroke['kind'], Range>>>> = {
  effleurage: { glide: [1.2, 9], circle: [1.2, 3] },
  'glisse-profond': { glide: [3.5, 10] },
  'palper-rouler': { glide: [3, 8] },
  petrissage: { knead: [0.85, 1.8] },
  friction: { circle: [0.85, 3], glide: [1, 2] },
  roulement: { circle: [0.85, 2.5], glide: [4, 8] },
  // Deux mains en alternance : un cycle de 0,48 s par main fait environ 250 contacts par minute.
  percussion: { tap: [0.3, 0.6] },
  acupression: { press: [3, 10], glide: [3, 6] },
  pression: { press: [1.6, 15], glide: [2, 4] },
  drainage: { press: [3, 5], circle: [1, 3] },
};

export function cadenceRange(technique: TechniqueId, kind: Stroke['kind']): Range | undefined {
  return CADENCE[technique]?.[kind];
}

/** Ramène un cycle dans la fourchette de sa technique (s'il y en a une). */
export function clampCycle(technique: TechniqueId, kind: Stroke['kind'], cycle: number): number {
  const r = cadenceRange(technique, kind);
  return r ? Math.min(r[1], Math.max(r[0], cycle)) : cycle;
}

/** Applique un tempo (1 : inchangé, 1,3 : plus lent) aux gestes rythmés, dans les fourchettes de référence. */
export function withTempo(strokes: Stroke[], technique: TechniqueId, tempo: number): Stroke[] {
  return strokes.map((st) => {
    if (st.kind === 'tap' || st.kind === 'vibrate' || st.kind === 'hold') return st;
    const c = (st.cycle ?? DEFAULT_CYCLE[st.kind]) * tempo;
    return { ...st, cycle: Math.round(clampCycle(technique, st.kind, c) * 100) / 100 };
  });
}
