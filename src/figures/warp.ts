import type { Camera, FigureKind, Stroke, Zone } from '../data/types';
import type { Gender } from './Figure';

/*
 * Les massages sont saisis dans un repère de référence (voir massages.ts) : 200 unités de large,
 * symétrique autour de x = 100. Les corps affichés sont des rendus 3D dont les proportions diffèrent
 * légèrement, et d'un modèle à l'autre. Ce module recale tout point saisi sur le rendu choisi,
 * par interpolation des déplacements mesurés sur des repères anatomiques (méthode de Shepard).
 *
 * Chaque repère : [x saisi, y saisi, x rendu, y rendu], côté gauche de l'image ou sur l'axe.
 * Les repères hors de l'axe sont dupliqués par symétrie.
 */
type Pair = readonly [number, number, number, number];

const BACK_COMMON: Pair[] = [
  [100, 15, 100, 6],
  [100, 34, 100, 28],
  [100, 98, 100, 90],
  [100, 128, 100, 128],
  [100, 172, 100, 145],
  [88, 188, 88, 160],
  [79, 112, 80, 108],
];

const PAIRS: Record<FigureKind, Record<Gender, Pair[]>> = {
  back: {
    elle: [
      ...BACK_COMMON,
      [100, 57, 100, 54],
      [100, 70, 100, 64],
      [100, 204, 100, 176],
      [100, 238, 100, 214],
      [84, 68, 86, 63],
      [76, 74, 74, 69],
      [60, 82, 61, 78],
      [65, 110, 67, 108],
      [65, 124, 69, 116],
      [73, 172, 72.5, 142],
      [61, 214, 60, 186],
      [57.5, 114, 57.7, 107],
      [53, 158, 48.9, 142],
      [51.5, 204, 39.4, 181],
      [51.5, 216, 36.6, 196],
      [62, 250, 57, 215],
      [80, 262, 75.5, 224],
      [71, 300, 57, 281],
      [81, 300, 69.5, 281],
      [91, 300, 82, 281],
      [82, 340, 62.5, 322],
      [83.5, 366, 60.5, 362],
      [83.5, 374, 60, 384],
    ],
    lui: [
      ...BACK_COMMON,
      [100, 57, 100, 52],
      [100, 70, 100, 62],
      [100, 204, 100, 169],
      [100, 238, 100, 208],
      [84, 68, 85, 61],
      [76, 74, 72, 68],
      [60, 82, 55, 77],
      [65, 110, 65, 108],
      [65, 124, 65, 116],
      [73, 172, 69.7, 142],
      [61, 214, 63, 182],
      [57.5, 114, 51.7, 104],
      [53, 158, 44.1, 139],
      [51.5, 204, 31.9, 177],
      [51.5, 216, 28.1, 192],
      [62, 250, 57, 212],
      [80, 262, 75.5, 219],
      [71, 300, 56, 280],
      [81, 300, 67.5, 280],
      [91, 300, 79, 280],
      [82, 340, 60.5, 322],
      [83.5, 366, 56, 362],
      [83.5, 374, 55, 384],
    ],
  },
  face: {
    elle: [
      [100, 37, 100, 10],
      [100, 55, 100, 45],
      [100, 74, 100, 56],
      [70, 78, 70, 59],
      [80, 82, 78, 66],
      [80, 97, 78, 74],
      [100, 116, 100, 92],
      [100, 134, 100, 105],
      [100, 147, 100, 121],
      [52, 98, 58, 84],
      [56, 70, 66, 52],
      [66, 125, 77, 112],
      [75, 110, 80, 95],
      [84, 150, 86, 135],
      [100, 160, 100, 148],
      [70, 176, 60, 152],
      [40, 190, 20, 165],
      [20, 220, 0, 185],
    ],
    lui: [
      [100, 37, 100, 10],
      [100, 55, 100, 50],
      [100, 74, 100, 59],
      [70, 78, 70, 61],
      [80, 82, 78, 67],
      [80, 97, 78, 75],
      [100, 116, 100, 92],
      [100, 134, 100, 106],
      [100, 147, 100, 124],
      [52, 98, 58, 85],
      [56, 70, 66, 55],
      [66, 125, 78, 115],
      [75, 110, 80, 97],
      [84, 150, 85, 138],
      [100, 160, 100, 150],
      [70, 176, 52, 145],
      [40, 190, 20, 155],
      [20, 220, 0, 172],
    ],
  },
  soles: { elle: [], lui: [] },
  baby: { elle: [], lui: [] },
};

// Plantes : images recadrées pour que le pied aille des orteils (y = 18) au talon (y = 226).
const SOLES: Pair[] = [
  [80, 30, 72.3, 29.2],
  [66, 25, 56.7, 26.1],
  [56, 28, 44.3, 32.3],
  [48, 34, 31.9, 41.6],
  [41.5, 42, 19.4, 60.3],
  [66, 62, 55.2, 88.2],
  [88, 74, 89.4, 85.1],
  [42, 72, 8.6, 96.0],
  [78, 142, 80.0, 158.2],
  [63, 142, 52.1, 150.4],
  [48, 142, 19.4, 150.4],
  [80, 206, 76.9, 197.0],
  [63, 208, 55.2, 200.1],
  [46, 208, 30.3, 197.0],
  [63, 228, 55.2, 223.4],
];
PAIRS.soles = { elle: SOLES, lui: SOLES };

const BABY: Pair[] = [
  [100, 24, 100, 10],
  [100, 64, 100, 40],
  [86, 68, 88, 45],
  [100, 86, 100, 58],
  [100, 104, 100, 68],
  [60, 64, 78, 42],
  [100, 130, 100, 100],
  [100, 160, 100, 130],
  [100, 172, 100, 143],
  [100, 190, 100, 160],
  [100, 222, 100, 182],
  [61, 130, 72, 105],
  [60, 166, 71, 135],
  [74, 112, 72.7, 89],
  [56, 140, 42.4, 116],
  [44, 166, 18, 136],
  [88, 205, 84, 180],
  [76, 222, 78, 203],
  [67, 240, 73, 227],
  [68, 266, 63, 272],
  [66, 274, 62, 284],
];
PAIRS.baby = { elle: BABY, lui: BABY };

const expand = (ps: Pair[]) => ps.flatMap((p) => (Math.abs(p[0] - 100) < 0.01 ? [p] : [p, [200 - p[0], p[1], 200 - p[2], p[3]] as Pair]));
const TABLE = Object.fromEntries(
  Object.entries(PAIRS).map(([k, g]) => [k, { elle: expand(g.elle), lui: expand(g.lui) }]),
) as Record<FigureKind, Record<Gender, Pair[]>>;

export type Warp = (x: number, y: number) => [number, number];

const cache = new Map<string, Warp>();

/** Fonction de recalage du repère de saisie vers le rendu d'un modèle. */
export function warpFor(kind: FigureKind, gender: Gender): Warp {
  const key = `${kind}-${gender}`;
  let w = cache.get(key);
  if (w) return w;
  const ps = TABLE[kind][kind === 'baby' ? 'elle' : gender];
  w = (x, y) => {
    let sw = 0;
    let dx = 0;
    let dy = 0;
    for (const [ox, oy, nx, ny] of ps) {
      const d2 = (x - ox) ** 2 + (y - oy) ** 2;
      if (d2 < 1e-6) return [nx, ny];
      // Poids en 1/d³ : chaque repère domine son voisinage, la transition reste douce.
      const k = 1 / (d2 * Math.sqrt(d2));
      sw += k;
      dx += k * (nx - ox);
      dy += k * (ny - oy);
    }
    return [x + dx / sw, y + dy / sw];
  };
  cache.set(key, w);
  return w;
}

/** Échelle locale du recalage autour d'un point (moyenne des deux axes). */
export function localScale(w: Warp, x: number, y: number, h = 8) {
  const [ax, ay] = w(x - h, y);
  const [bx, by] = w(x + h, y);
  const [cx, cy] = w(x, y - h);
  const [dx, dy] = w(x, y + h);
  return (Math.hypot(bx - ax, by - ay) + Math.hypot(dx - cx, dy - cy)) / (4 * h);
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** Recale un tracé SVG en commandes absolues (M, L, C, Q, Z) : chaque couple de nombres est un point. */
export function warpPath(w: Warp, d: string) {
  const nums = d.match(/-?\d+(\.\d+)?/g) ?? [];
  const out: string[] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const [x, y] = w(parseFloat(nums[i]), parseFloat(nums[i + 1]));
    out.push(`${r2(x)} ${r2(y)}`);
  }
  let k = 0;
  return d.replace(/-?\d+(\.\d+)?[\s,]+-?\d+(\.\d+)?/g, () => out[k++]);
}

/** Recale un cadrage : son centre suit le corps, sa taille suit l'échelle locale. */
export function warpCam(w: Warp, [x, y, cw, ch]: Camera): Camera {
  const [cx, cy] = w(x + cw / 2, y + ch / 2);
  const [lx] = w(x + cw * 0.25, y + ch / 2);
  const [rx] = w(x + cw * 0.75, y + ch / 2);
  const [, ty] = w(x + cw / 2, y + ch * 0.25);
  const [, by] = w(x + cw / 2, y + ch * 0.75);
  const sx = Math.max(0.6, Math.min(1.6, (rx - lx) / (cw / 2)));
  const sy = Math.max(0.6, Math.min(1.6, (by - ty) / (ch / 2)));
  const nw = cw * sx;
  const nh = ch * sy;
  return [cx - nw / 2, cy - nh / 2, nw, nh];
}

export function warpZone(w: Warp, z: Zone): Zone {
  const [x, y] = w(z.x, z.y);
  return { ...z, x, y, r: z.r * localScale(w, z.x, z.y) };
}

export function warpStroke(w: Warp, st: Stroke): Stroke {
  if (st.kind === 'glide') return { ...st, d: warpPath(w, st.d) };
  const [x, y] = w(st.x, st.y);
  const k = localScale(w, st.x, st.y);
  if (st.kind === 'circle') return { ...st, x, y, r: st.r * k };
  return { ...st, x, y, r: st.r === undefined ? undefined : st.r * k };
}
