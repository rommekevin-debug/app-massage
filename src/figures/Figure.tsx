import { memo } from 'react';
import type { FigureKind } from '../data/types';
import { VIEWBOX } from './geometry';

export type Gender = 'elle' | 'lui';

/*
 * Corps rendus en 3D (modèles MakeHuman, licence CC0), éclairés et exportés en images détourées.
 * Chaque image couvre exactement le repère de sa vue (VIEWBOX) : 200 unités de large.
 * Le script de rendu et ses réglages sont décrits dans README.md.
 */
const FILE: Record<FigureKind, (g: Gender) => string> = {
  back: (g) => `${g}-back`,
  face: (g) => `${g}-face`,
  soles: (g) => `${g}-soles`,
};

export const figureSrc = (kind: FigureKind, gender: Gender) => `${import.meta.env.BASE_URL}figures/${FILE[kind](gender)}.webp`;

/** Silhouette adoucie du corps (masque) : tracés et doigts qui passent derrière le corps s'y effacent. */
export const silhouetteSrc = (kind: FigureKind, gender: Gender) => `${import.meta.env.BASE_URL}figures/${FILE[kind](gender)}-silhouette.webp`;

/** Image du corps, sans l'élément <svg> : la scène qui l'affiche choisit le cadrage. */
export const Figure = memo(function Figure({ kind, gender }: { kind: FigureKind; gender: Gender }) {
  const [w, h] = VIEWBOX[kind];
  return <image href={figureSrc(kind, gender)} x={0} y={0} width={w} height={h} preserveAspectRatio="none" className="figure-img" />;
});
