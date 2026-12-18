import { heroStep } from '../data/massages';
import type { Camera, Massage } from '../data/types';
import { VIEWBOX } from '../figures/geometry';
import { Stage } from '../player/Stage';
import { useLoopClock } from '../player/usePlayer';

/** Élargit le cadre d'une étape pour un aperçu, sans sortir de la figure. */
function widen([x, y, w, h]: Camera, [W, H]: readonly [number, number], k = 1.3): Camera {
  const nw = Math.min(W, w * k);
  const nh = Math.min(H, h * k);
  const nx = Math.min(Math.max(0, x + w / 2 - nw / 2), W - nw);
  const ny = Math.min(Math.max(0, y + h / 2 - nh / 2), H - nh);
  return [nx, ny, nw, nh];
}

/**
 * Aperçu animé d'un massage : son étape la plus parlante, jouée en boucle.
 * L'horloge vit ici pour que seule l'illustration se redessine à chaque image.
 */
export function Preview({ m, gender, className, inset = 0.1 }: { m: Massage; gender: 'elle' | 'lui'; className?: string; inset?: number }) {
  const t = useLoopClock();
  const hs = heroStep(m);
  return (
    <Stage
      kind={m.figure}
      gender={gender}
      cam={widen(hs.cam, VIEWBOX[m.figure])}
      zones={hs.zones}
      strokes={hs.strokes}
      hands={hs.hands}
      t={t}
      inset={inset}
      label={`Aperçu animé : ${hs.title}`}
      className={className}
    />
  );
}
