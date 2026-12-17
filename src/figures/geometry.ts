/**
 * Tracés des silhouettes. Chaque vue a un repère de 200 unités de large, symétrique autour de x = 100 :
 * - back : adulte vu de dos (ou allongé sur le ventre, vu du dessus), 200 × 400 ;
 * - face : tête et épaules de face, 200 × 220 ;
 * - soles : plantes des deux pieds, 200 × 240 ;
 * - baby : bébé allongé sur le dos, vu du dessus, 200 × 300.
 */

/** Symétrique d'un tracé par rapport à l'axe x = 100. Le tracé ne doit contenir que des commandes absolues (M, L, C, Q, Z). */
export function mirrorPath(d: string): string {
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (m) => {
    const out = i % 2 === 0 ? String(Math.round((200 - parseFloat(m)) * 100) / 100) : m;
    i++;
    return out;
  });
}

export const VIEWBOX: Record<'back' | 'face' | 'soles' | 'baby', readonly [number, number]> = {
  back: [200, 400],
  face: [200, 220],
  soles: [200, 240],
  baby: [200, 300],
};

type Gender = 'elle' | 'lui';

function dims(g: Gender) {
  return g === 'elle' ? { s: 40, c: 35, w: 27, h: 39 } : { s: 46, c: 40, w: 31, h: 36 };
}

export interface BackShapes {
  torso: string;
  armL: string;
  armR: string;
  legL: string;
  legR: string;
  hands: [number, number];
  feet: [number, number];
  details: string;
  hair: string;
  bun: number;
  top: string;
}

export function backShapes(g: Gender): BackShapes {
  const { s, c, w, h } = dims(g);
  const L = (d: number) => 100 - d;
  const R = (d: number) => 100 + d;
  const torso =
    `M92 50 L92 64 C82 69 ${L(s - 8)} 72 ${L(s)} 82 C${L(s + 3)} 96 ${L(c)} 110 ${L(c)} 124 ` +
    `C${L(c)} 146 ${L(w)} 158 ${L(w)} 172 C${L(w)} 188 ${L(h)} 198 ${L(h)} 214 L${L(h - 2)} 238 ` +
    `L${R(h - 2)} 238 L${R(h)} 214 C${R(h)} 198 ${R(w)} 188 ${R(w)} 172 C${R(w)} 158 ${R(c)} 146 ${R(c)} 124 ` +
    `C${R(c)} 110 ${R(s + 3)} 96 ${R(s)} 82 C${R(s - 8)} 72 118 69 108 64 L108 50 Z`;
  const ax = L(s);
  const hx = L(h);
  const armL =
    `M${ax + 5} 82 C${ax - 6} 82 ${ax - 10} 96 ${ax - 11} 114 C${ax - 12} 134 ${ax - 13} 150 ${ax - 13} 158 ` +
    `L${ax - 14} 204 C${ax - 14} 211 ${ax - 3} 211 ${ax - 3} 204 L${ax - 1} 160 C${ax} 142 ${ax + 3} 124 ${ax + 6} 110 Z`;
  const legL =
    `M${hx} 210 C${hx - 1} 250 ${hx + 5} 280 ${hx + 8} 302 C${hx + 11} 330 ${hx + 14} 350 ${hx + 15} 368 ` +
    `L91 368 C91 345 92 325 92 302 C93 272 97 252 99 236 Z`;
  const blade = `M${L(c - 6)} 98 C${L(c - 14)} 94 ${L(c - 20)} 104 ${L(c - 21)} 128`;
  const dimple = 'M86 204 Q89 207 92 204';
  const calf = `M${hx + 12} 318 C${hx + 14} 330 ${hx + 17} 340 ${hx + 18} 352`;
  const knee = `M${hx + 10} 300 Q${(hx + 10 + 92) / 2} 304 91 300`;
  const elle = g === 'elle';
  return {
    torso,
    armL,
    armR: mirrorPath(armL),
    legL,
    legR: mirrorPath(legL),
    hands: [ax - 8.5, 200 - (ax - 8.5)],
    feet: [(hx + 15 + 91) / 2, 200 - (hx + 15 + 91) / 2],
    details: [
      'M100 70 L100 198',
      blade,
      mirrorPath(blade),
      dimple,
      mirrorPath(dimple),
      calf,
      mirrorPath(calf),
      knee,
      mirrorPath(knee),
    ].join(' '),
    hair: elle
      ? 'M84 40 C82 20 91 14 100 14 C109 14 118 20 116 40 C111 48 89 48 84 40 Z'
      : 'M84.5 34 C83 20 91 14 100 14 C109 14 117 20 115.5 34 C111 40 89 40 84.5 34 Z',
    bun: elle ? 7.5 : 0,
    // Haut de maillot pour « elle » : bandeau dorsal et bretelles, découpés par la silhouette.
    top: elle ? 'M0 112 L200 112 L200 138 L0 138 Z M90 60 L93 60 L90 112 L87 112 Z M110 60 L107 60 L110 112 L113 112 Z' : '',
  };
}

export interface FaceShapes {
  head: { cx: number; cy: number; rx: number; ry: number };
  shoulders: string;
  neck: string;
  ears: [string, string];
  hairBack: string;
  hairFront: string;
  features: string;
}

export function faceShapes(g: Gender): FaceShapes {
  const ear = 'M56 86 C46 84 44 104 52 112 C55 114 58 112 58 108 Z';
  const eye = 'M72 96 Q80 101 88 96';
  const brow = 'M70 84 Q80 79 90 83';
  const elle = g === 'elle';
  return {
    head: { cx: 100, cy: 92, rx: 44, ry: 55 },
    shoulders: elle
      ? 'M20 220 C22 196 40 182 70 176 L86 168 L114 168 L130 176 C160 182 178 196 180 220 Z'
      : 'M8 220 C10 192 34 178 66 172 L84 164 L116 164 L134 172 C166 178 190 192 192 220 Z',
    neck: elle ? 'M84 132 L84 172 C92 178 108 178 116 172 L116 132 Z' : 'M80 130 L81 170 C92 178 108 178 119 170 L120 130 Z',
    ears: [ear, mirrorPath(ear)],
    hairBack: elle
      ? 'M52 92 C46 40 74 26 100 26 C126 26 154 40 148 92 C152 130 150 160 142 178 L124 170 C134 140 134 110 132 92 L68 92 C66 110 66 140 76 170 L58 178 C50 160 48 130 52 92 Z'
      : '',
    hairFront: elle
      ? 'M56 80 C56 44 80 32 100 32 C124 32 146 46 144 80 C132 62 116 52 98 54 C84 56 66 64 56 80 Z'
      : 'M56 78 C54 46 76 30 100 30 C126 30 148 46 144 78 C138 64 128 54 112 52 C100 58 76 58 62 70 Z',
    features: [eye, mirrorPath(eye), brow, mirrorPath(brow), 'M100 98 L96 116 Q100 120 105 117', 'M89 132 Q100 138 111 132'].join(' '),
  };
}

export interface SoleShapes {
  feet: [string, string];
  toes: { cx: number; cy: number; rx: number; ry: number }[];
  details: string;
}

export function soleShapes(): SoleShapes {
  // Pied gauche vu par la plante : gros orteil côté intérieur (vers le centre).
  const foot =
    'M42 72 C38 50 52 42 66 42 C82 42 90 52 88 74 C86 100 77 118 78 142 C80 166 84 186 80 206 ' +
    'C76 228 50 230 46 208 C42 188 50 166 48 142 C46 118 44 96 42 72 Z';
  const toes = [
    { cx: 80, cy: 30, rx: 9, ry: 12 },
    { cx: 66, cy: 25, rx: 6, ry: 8.5 },
    { cx: 56, cy: 28, rx: 5.5, ry: 7.5 },
    { cx: 48, cy: 34, rx: 5, ry: 6.5 },
    { cx: 41.5, cy: 42, rx: 4.5, ry: 5.5 },
  ];
  const arch = 'M78 118 C74 132 74 150 77 164';
  const crease = 'M48 74 C58 80 74 80 86 74';
  return {
    feet: [foot, mirrorPath(foot)],
    toes: [...toes, ...toes.map((t) => ({ ...t, cx: 200 - t.cx }))],
    details: [arch, mirrorPath(arch), crease, mirrorPath(crease)].join(' '),
  };
}

export interface BabyShapes {
  torso: string;
  armL: string;
  armR: string;
  legL: string;
  legR: string;
  hands: [number, number];
  feet: [number, number];
  diaper: string;
  features: string;
  cheeks: string;
  curl: string;
}

export function babyShapes(): BabyShapes {
  const armL = 'M74 112 C60 118 48 134 40 156 C36 168 48 174 52 164 C58 146 66 134 78 128 Z';
  const legL = 'M84 194 C70 206 58 222 58 242 C58 254 60 262 62 268 C66 276 76 274 74 264 C72 252 72 242 78 230 C84 220 92 212 96 206 Z';
  const eye = 'M80 66 Q86 71 92 66';
  const cheek = 'M68 80 C68 76 80 76 80 80 C80 84 68 84 68 80 Z';
  return {
    torso: 'M70 112 C62 132 60 166 66 190 C72 212 128 212 134 190 C140 166 138 132 130 112 C120 100 80 100 70 112 Z',
    armL,
    armR: mirrorPath(armL),
    legL,
    legR: mirrorPath(legL),
    hands: [44, 166],
    feet: [66, 274],
    diaper: 'M60 184 C80 196 120 196 140 184 L140 222 C120 228 80 228 60 222 Z',
    features: [eye, mirrorPath(eye), 'M93 84 Q100 90 107 84', 'M98 172 Q100 175 102 172'].join(' '),
    cheeks: `${cheek} ${mirrorPath(cheek)}`,
    curl: 'M96 26 C92 16 104 12 108 20 C104 18 100 20 102 26',
  };
}
