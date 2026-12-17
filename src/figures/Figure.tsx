import { memo, useId } from 'react';
import type { FigureKind } from '../data/types';
import { babyShapes, backShapes, faceShapes, soleShapes } from './geometry';

interface Props {
  kind: FigureKind;
  gender: 'elle' | 'lui';
}

const line = { stroke: 'var(--skin-line)', strokeWidth: 1.3, vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const };
const detail = { fill: 'none', stroke: 'var(--skin-line)', strokeOpacity: 0.45, strokeWidth: 1.1, strokeLinecap: 'round' as const, vectorEffect: 'non-scaling-stroke' as const };

/** Dégradés communs : un modelé horizontal (bords plus sombres) et un reflet en haut à gauche. */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style={{ stopColor: 'var(--skin3)' }} />
        <stop offset=".28" style={{ stopColor: 'var(--skin1)' }} />
        <stop offset=".62" style={{ stopColor: 'var(--skin2)' }} />
        <stop offset="1" style={{ stopColor: 'var(--skin3)' }} />
      </linearGradient>
      <radialGradient id={`${id}-sheen`} cx=".35" cy=".25" r=".7">
        <stop offset="0" stopColor="#fff" stopOpacity=".35" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-floor`}>
        <stop offset="0" stopColor="#000" stopOpacity=".28" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function Back({ id, gender }: { id: string; gender: 'elle' | 'lui' }) {
  const b = backShapes(gender);
  const skin = `url(#${id}-skin)`;
  return (
    <g>
      <ellipse cx="100" cy="382" rx="58" ry="8" fill={`url(#${id}-floor)`} />
      <clipPath id={`${id}-clip`}>
        <path d={b.torso} />
        <path d={b.legL} />
        <path d={b.legR} />
      </clipPath>
      <path d={b.legL} fill={skin} {...line} />
      <path d={b.legR} fill={skin} {...line} />
      <ellipse cx={b.feet[0]} cy="372" rx="9" ry="5.5" fill="var(--skin2)" {...line} />
      <ellipse cx={b.feet[1]} cy="372" rx="9" ry="5.5" fill="var(--skin2)" {...line} />
      <path d={b.armL} fill={skin} {...line} />
      <path d={b.armR} fill={skin} {...line} />
      <ellipse cx={b.hands[0]} cy="216" rx="6.5" ry="11" fill={skin} {...line} />
      <ellipse cx={b.hands[1]} cy="216" rx="6.5" ry="11" fill={skin} {...line} />
      <path d={b.torso} fill={skin} {...line} />
      <path d={b.torso} fill={`url(#${id}-sheen)`} />
      <g clipPath={`url(#${id}-clip)`} fill="var(--cloth)">
        <path d="M0 204 L200 204 L200 262 L0 262 Z" />
        {b.top && <path d={b.top} />}
      </g>
      <path d="M100 206 L100 232" {...detail} strokeOpacity={0.3} />
      <path d={b.details} {...detail} />
      <ellipse cx="100" cy="34" rx="15.5" ry="19" fill={skin} {...line} />
      <path d={b.hair} fill="var(--hair)" />
      {b.bun > 0 && <circle cx="100" cy="13" r={b.bun} fill="var(--hair)" />}
    </g>
  );
}

function Face({ id, gender }: { id: string; gender: 'elle' | 'lui' }) {
  const f = faceShapes(gender);
  const skin = `url(#${id}-skin)`;
  return (
    <g>
      {f.hairBack && <path d={f.hairBack} fill="var(--hair)" />}
      <path d={f.shoulders} fill={skin} {...line} />
      <path d={f.neck} fill={skin} {...line} />
      <path d={f.ears[0]} fill="var(--skin2)" {...line} />
      <path d={f.ears[1]} fill="var(--skin2)" {...line} />
      <ellipse {...f.head} fill={skin} {...line} />
      <ellipse {...f.head} fill={`url(#${id}-sheen)`} />
      <path d={f.hairFront} fill="var(--hair)" />
      <path d={f.features} fill="none" stroke="var(--skin-line)" strokeWidth={1.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </g>
  );
}

function Soles({ id }: { id: string }) {
  const s = soleShapes();
  const skin = `url(#${id}-skin)`;
  return (
    <g>
      <ellipse cx="100" cy="228" rx="90" ry="7" fill={`url(#${id}-floor)`} />
      {s.toes.map((t, i) => (
        <ellipse key={i} {...t} fill={skin} {...line} />
      ))}
      <path d={s.feet[0]} fill={skin} {...line} />
      <path d={s.feet[1]} fill={skin} {...line} />
      <path d={s.feet[0]} fill={`url(#${id}-sheen)`} />
      <path d={s.feet[1]} fill={`url(#${id}-sheen)`} />
      <path d={s.details} {...detail} />
    </g>
  );
}

function Baby({ id }: { id: string }) {
  const b = babyShapes();
  const skin = `url(#${id}-skin)`;
  return (
    <g>
      <ellipse cx="100" cy="286" rx="62" ry="7" fill={`url(#${id}-floor)`} />
      <clipPath id={`${id}-bclip`}>
        <path d={b.torso} />
        <path d={b.legL} />
        <path d={b.legR} />
      </clipPath>
      <path d={b.legL} fill={skin} {...line} />
      <path d={b.legR} fill={skin} {...line} />
      <ellipse cx={b.feet[0]} cy="274" rx="9" ry="7" fill="var(--skin2)" {...line} />
      <ellipse cx={200 - b.feet[0]} cy="274" rx="9" ry="7" fill="var(--skin2)" {...line} />
      <path d={b.armL} fill={skin} {...line} />
      <path d={b.armR} fill={skin} {...line} />
      <circle cx={b.hands[0]} cy={b.hands[1]} r="9" fill={skin} {...line} />
      <circle cx={200 - b.hands[0]} cy={b.hands[1]} r="9" fill={skin} {...line} />
      <path d={b.torso} fill={skin} {...line} />
      <path d={b.torso} fill={`url(#${id}-sheen)`} />
      <g clipPath={`url(#${id}-bclip)`}>
        <path d={b.diaper} fill="var(--cloth-soft)" />
      </g>
      <circle cx="100" cy="64" r="40" fill={skin} {...line} />
      <circle cx="100" cy="64" r="40" fill={`url(#${id}-sheen)`} />
      <path d={b.cheeks} fill="var(--blush)" />
      <path d={b.features} fill="none" stroke="var(--skin-line)" strokeWidth={1.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d={b.curl} fill="none" stroke="var(--hair)" strokeWidth={2.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/** Contenu SVG d'une silhouette, sans l'élément <svg> : la scène qui l'affiche choisit le cadrage. */
export const Figure = memo(function Figure({ kind, gender }: Props) {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <Defs id={id} />
      {kind === 'back' && <Back id={id} gender={gender} />}
      {kind === 'face' && <Face id={id} gender={gender} />}
      {kind === 'soles' && <Soles id={id} />}
      {kind === 'baby' && <Baby id={id} />}
    </g>
  );
});
