import { BACK_ARMS, BACK_FULL, BACK_HAND_L, BACK_HANDS, BACK_HEAD, BACK_LEGS, BACK_LOWER, BACK_NECK, BACK_UPPER, FACE_FULL, FACE_LOW, FACE_MID, FACE_TOP, G, SOLES_FULL, SOLES_HEEL, SOLES_TOES, type Geste } from './gestes';
import { withTempo } from './rythmes';
import type { Camera, Step, TechniqueId } from './types';

/*
 * Passages : dans les protocoles publiés, une technique se travaille par séries de quelques dizaines de secondes
 * à deux minutes, séparées par des effleurages qui relâchent la zone avant de reprendre. Une étape longue
 * (plus de 2 min 30) est donc découpée ici en passages, avec un effleurage de liaison de 30 s entre deux.
 */

export interface Phase extends Pick<Step, 'technique' | 'hands' | 'pressure' | 'cam' | 'zones' | 'strokes'> {
  /** Début du passage, en secondes depuis le début de l'étape. */
  at: number;
  seconds: number;
  /** Nom du passage, s'il diffère de l'étape (liaison). */
  label?: string;
  /** Consigne propre au passage (liaison). Absente : celle de l'étape. */
  text?: string;
}

const PASS_MAX = 150;
const LIAISON = 30;

/** Techniques qu'on ne coupe pas : mains posées, bercements. */
export const WHOLE: TechniqueId[] = ['contact', 'balancement', 'vibration'];
/** Techniques déjà glissées : la liaison reprend le même trajet, plus lent et plus léger. */
const GLIDING: TechniqueId[] = ['effleurage', 'drainage'];

const key = (c: Camera) => c.join(',');
/** Effleurage de liaison pour chaque cadrage. */
const LINK: Record<string, Geste> = {
  [key(BACK_FULL)]: G.grandGlisse,
  [key(BACK_HEAD)]: G.teteLissage,
  [key(BACK_UPPER)]: G.dosVague,
  [key(BACK_NECK)]: G.trapezesGlisseLent,
  [key(BACK_LOWER)]: G.lombairesEffleurage,
  [key(BACK_LEGS)]: G.jambesLong,
  [key(BACK_ARMS)]: G.brasRetour,
  [key(BACK_HANDS)]: G.avantBrasGlisse,
  [key(BACK_HAND_L)]: G.avantBrasGlisse,
  [key(FACE_FULL)]: G.front,
  [key(FACE_MID)]: G.front,
  [key(FACE_TOP)]: { ...G.front, cam: FACE_TOP },
  [key(FACE_LOW)]: G.couCote,
  [key(SOLES_FULL)]: G.planteGlisse,
  [key(SOLES_TOES)]: G.planteGlisse,
  [key(SOLES_HEEL)]: G.planteGlisse,
};

function liaison(s: Step): Omit<Phase, 'at' | 'seconds'> {
  if (GLIDING.includes(s.technique) || !LINK[key(s.cam)]) {
    return {
      label: 'Plus lent, plus léger',
      text: 'Garde le même trajet en ralentissant et en allégeant la pression, le temps de quelques passages. Puis reprends le rythme.',
      technique: s.technique,
      hands: s.hands,
      pressure: 1,
      cam: s.cam,
      zones: s.zones,
      strokes: withTempo(s.strokes ?? [], s.technique, 1.5),
    };
  }
  const g = LINK[key(s.cam)];
  const face = s.cam === FACE_FULL || s.cam === FACE_MID || s.cam === FACE_TOP || s.cam === FACE_LOW;
  return {
    label: 'Effleurage de liaison',
    text: face
      ? 'Quelques lissages très légers du bout des doigts, pour détendre la zone. Puis reprends.'
      : 'Quelques effleurages légers, mains à plat, pour relâcher le muscle et répartir la chaleur. Puis reprends.',
    technique: 'effleurage',
    hands: face ? 'Bout des doigts' : 'Paumes à plat',
    pressure: 1,
    cam: g.cam,
    zones: g.zones,
    strokes: g.strokes,
  };
}

/** Découpe une étape en passages. Une étape courte, ou faite de mains posées, reste d'un seul tenant. */
export function phasesOf(s: Step): Phase[] {
  const whole: Phase = { at: 0, seconds: s.seconds, technique: s.technique, hands: s.hands, pressure: s.pressure, cam: s.cam, zones: s.zones, strokes: s.strokes };
  if (s.seconds <= PASS_MAX || WHOLE.includes(s.technique) || /posée?s?\b/i.test(s.hands)) return [whole];
  const n = Math.ceil((s.seconds + LIAISON) / (PASS_MAX + LIAISON));
  const pass = (s.seconds - (n - 1) * LIAISON) / n;
  const link = liaison(s);
  const out: Phase[] = [];
  let at = 0;
  for (let i = 0; i < n; i++) {
    out.push({ ...whole, at, seconds: pass });
    at += pass;
    if (i < n - 1) {
      out.push({ ...link, at, seconds: LIAISON });
      at += LIAISON;
    }
  }
  return out;
}

/** Passage en cours à `t` secondes du début de l'étape. */
export function phaseAt(phases: Phase[], t: number): number {
  let i = 0;
  while (i + 1 < phases.length && phases[i + 1].at <= t) i++;
  return i;
}
