/**
 * Échantillonnage des tracés SVG (commandes absolues M, L, C, Q, Z) en polyligne,
 * pour faire suivre un tracé au point de contact sans dépendre du DOM.
 */
export interface SampledPath {
  pts: { x: number; y: number }[];
  /** Longueur cumulée jusqu'à chaque point. */
  acc: number[];
  length: number;
  closed: boolean;
}

const cache = new Map<string, SampledPath>();

export function samplePath(d: string, perSegment = 24): SampledPath {
  const hit = cache.get(d);
  if (hit) return hit;
  const tokens = d.match(/[MLCQZ]|-?\d*\.?\d+/gi) ?? [];
  const pts: { x: number; y: number }[] = [];
  let i = 0;
  let cmd = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const num = () => parseFloat(tokens[i++]);
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++].toUpperCase();
    if (cmd === 'M') {
      cx = sx = num();
      cy = sy = num();
      pts.push({ x: cx, y: cy });
      cmd = 'L';
    } else if (cmd === 'L') {
      cx = num();
      cy = num();
      pts.push({ x: cx, y: cy });
    } else if (cmd === 'C') {
      const [x1, y1, x2, y2, x, y] = [num(), num(), num(), num(), num(), num()];
      for (let k = 1; k <= perSegment; k++) {
        const t = k / perSegment;
        const u = 1 - t;
        pts.push({
          x: u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
          y: u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y,
        });
      }
      cx = x;
      cy = y;
    } else if (cmd === 'Q') {
      const [x1, y1, x, y] = [num(), num(), num(), num()];
      for (let k = 1; k <= perSegment; k++) {
        const t = k / perSegment;
        const u = 1 - t;
        pts.push({ x: u * u * cx + 2 * u * t * x1 + t * t * x, y: u * u * cy + 2 * u * t * y1 + t * t * y });
      }
      cx = x;
      cy = y;
    } else if (cmd === 'Z') {
      cx = sx;
      cy = sy;
      pts.push({ x: cx, y: cy });
      cmd = '';
    } else {
      i++;
    }
  }
  const acc = [0];
  for (let k = 1; k < pts.length; k++) acc.push(acc[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
  const length = acc[acc.length - 1] ?? 0;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const closed = !!first && !!last && Math.hypot(first.x - last.x, first.y - last.y) < 1.5;
  const out = { pts, acc, length, closed };
  cache.set(d, out);
  return out;
}

/** Point et direction (en radians) à la fraction `f` (0 → 1) de la longueur du tracé. */
export function pointAt(p: SampledPath, f: number): { x: number; y: number; angle: number } {
  if (p.pts.length === 0) return { x: 0, y: 0, angle: 0 };
  if (p.pts.length === 1) return { ...p.pts[0], angle: 0 };
  const target = Math.min(1, Math.max(0, f)) * p.length;
  let lo = 0;
  let hi = p.acc.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (p.acc[mid] < target) lo = mid;
    else hi = mid;
  }
  const a = p.pts[lo];
  const b = p.pts[hi];
  const seg = p.acc[hi] - p.acc[lo] || 1;
  const t = (target - p.acc[lo]) / seg;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) };
}
