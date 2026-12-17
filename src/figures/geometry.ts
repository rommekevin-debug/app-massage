/**
 * Repères des vues. Chacune fait 200 unités de large et est symétrique autour de x = 100 :
 * - back : adulte vu de dos (ou allongé sur le ventre, vu du dessus), 200 × 400 ;
 * - face : tête et épaules de face, 200 × 220 ;
 * - soles : plantes des deux pieds, 200 × 240 ;
 * - baby : bébé allongé sur le dos, vu du dessus, 200 × 300.
 * Les coordonnées saisies dans massages.ts sont recalées sur chaque rendu par warp.ts.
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
