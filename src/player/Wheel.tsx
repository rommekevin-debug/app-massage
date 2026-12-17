import { clock } from '../lib/time';

export type WheelMode = 'step' | 'total';

interface Props {
  mode: WheelMode;
  onToggle: () => void;
  /** Avancement de 0 à 1 dans le mode affiché. */
  progress: number;
  remaining: number;
  /** Fractions (0 → 1) où commencent les étapes, pour le mode « total ». */
  marks: number[];
  current: number;
  /** Secondes écoulées : fait tourner l'aiguille des secondes, comme un chronomètre. */
  seconds: number;
}

const SIZE = 128;
const C = SIZE / 2;
const R_TICK = 58;
const R_ARC = 47;

function polar(r: number, f: number) {
  const a = f * Math.PI * 2 - Math.PI / 2;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
}

/** Roue graduée : 60 graduations, arc d'avancement, aiguille des secondes. Toucher change de mode. */
export function Wheel({ mode, onToggle, progress, remaining, marks, current, seconds }: Props) {
  const p = Math.min(1, Math.max(0, progress));
  const circ = 2 * Math.PI * R_ARC;
  const tip = polar(R_ARC, p);
  const hand = (seconds % 60) / 60;
  const segStart = mode === 'total' ? marks[current] : 0;
  const segEnd = mode === 'total' ? (marks[current + 1] ?? 1) : 1;

  return (
    <button
      type="button"
      className="wheel"
      onClick={onToggle}
      aria-label={`${mode === 'step' ? 'Temps restant pour l’étape' : 'Temps restant au total'} : ${clock(remaining)}. Toucher pour changer d’affichage.`}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id="wheel-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--accent2)' }} />
            <stop offset="1" style={{ stopColor: 'var(--accent)' }} />
          </linearGradient>
        </defs>
        {Array.from({ length: 60 }, (_, i) => {
          const f = i / 60;
          const major = i % 5 === 0;
          const a = polar(R_TICK, f);
          const b = polar(R_TICK - (major ? 6 : 3.5), f);
          const passed = f <= p;
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={passed ? 'var(--accent)' : 'var(--text)'}
              strokeOpacity={passed ? 0.9 : major ? 0.32 : 0.16}
              strokeWidth={major ? 1.8 : 1.1}
              strokeLinecap="round"
            />
          );
        })}
        <circle cx={C} cy={C} r={R_ARC} fill="none" stroke="var(--text)" strokeOpacity={0.08} strokeWidth={5} />
        {mode === 'total' && (
          <circle
            cx={C}
            cy={C}
            r={R_ARC}
            fill="none"
            stroke="var(--accent)"
            strokeOpacity={0.18}
            strokeWidth={5}
            strokeDasharray={`${(segEnd - segStart) * circ} ${circ}`}
            transform={`rotate(${segStart * 360 - 90} ${C} ${C})`}
          />
        )}
        <circle
          cx={C}
          cy={C}
          r={R_ARC}
          fill="none"
          stroke="url(#wheel-arc)"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={`${p * circ} ${circ}`}
          transform={`rotate(-90 ${C} ${C})`}
        />
        {mode === 'total' &&
          marks.slice(1).map((f, i) => {
            const a = polar(R_ARC, f);
            return <circle key={i} cx={a.x} cy={a.y} r={2.2} fill="var(--surface)" stroke="var(--accent)" strokeWidth={1.2} />;
          })}
        <circle cx={polar(51.5, hand).x} cy={polar(51.5, hand).y} r={1.7} fill="var(--accent)" />
        <circle cx={tip.x} cy={tip.y} r={5} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2.4} />
      </svg>
      <span className="read">
        <span className="time">{clock(remaining)}</span>
        <span className="lbl">{mode === 'step' ? 'Étape' : 'Total'}</span>
      </span>
    </button>
  );
}
