import * as THREE from 'three';

/**
 * Cheveux courts « sculptés » pour l'homme : une coque épousant le crâne (tirée du corps lissé),
 * plus épaisse sur le dessus, avec une ligne de cheveux naturelle (tempes, pattes, nuque) qui se fond
 * dans la peau et de fines mèches peintes dans le shader. Remplace la coupe au bol de MakeHuman.
 */

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Hauteur de la ligne de cheveux (y de la direction normalisée) selon l'azimut |az| (0 devant, π derrière). */
const LINE: [number, number][] = [
  [0, 0.5], [0.42, 0.53], [0.62, 0.44], [0.95, 0.3], [1.18, -0.02], [1.32, -0.06], [1.45, 0.14], [1.62, 0.2], [1.9, 0.1], [2.25, -0.3], [2.7, -0.42], [Math.PI, -0.44],
];
function hairline(az: number) {
  const a = Math.abs(az);
  for (let i = 1; i < LINE.length; i++) {
    const [a1, e1] = LINE[i];
    const [a0, e0] = LINE[i - 1];
    if (a <= a1) {
      const t = (a - a0) / (a1 - a0);
      const s = t * t * (3 - 2 * t);
      return e0 + (e1 - e0) * s;
    }
  }
  return LINE[LINE.length - 1][1];
}

export interface ShellOpts { color: string; center: THREE.Vector3; radii: THREE.Vector3 }

export function hairShell(body: THREE.Mesh, o: ShellOpts) {
  const g = body.geometry;
  const pos = g.attributes.position, nor = g.attributes.normal;
  const P: number[] = [], N: number[] = [], C: number[] = [];
  const p = new THREE.Vector3(), n = new THREE.Vector3(), d = new THREE.Vector3();
  const corner = (i: number) => {
    p.fromBufferAttribute(pos, i);
    n.fromBufferAttribute(nor, i);
    d.copy(p).sub(o.center).divide(o.radii);
    const r = d.length();
    d.normalize();
    const az = Math.atan2(d.x, d.z);
    const above = d.y - hairline(az);
    return { r, above, az, y: d.y, x: d.x };
  };
  for (let t = 0; t < pos.count; t += 3) {
    const cs = [corner(t), corner(t + 1), corner(t + 2)];
    // Crâne seulement : ni oreilles (loin du centre), ni visage, ni cou.
    if (cs.every((c) => c.above < -0.03) || cs.some((c) => c.r > 1.4 || c.r < 0.7 || (Math.abs(c.x) > 0.7 && c.y < 0.4 && c.r > 1.15))) continue;
    for (let k = 0; k < 3; k++) {
      const c = cs[k];
      p.fromBufferAttribute(pos, t + k);
      n.fromBufferAttribute(nor, t + k);
      // Au-dessus des oreilles : on s'efface en douceur (le haut de l'oreille ne doit pas se couvrir).
      const ear = 1 - smooth(0.8, 0.92, Math.abs(c.x)) * (1 - smooth(0.12, 0.3, c.y));
      const grow = smooth(-0.02, 0.22, c.above) * ear;
      // Plus de volume sur le dessus, ras sur les côtés et la nuque.
      const thick = 0.0015 + grow * (0.003 + 0.009 * smooth(0.1, 0.85, c.y));
      p.addScaledVector(n, thick);
      P.push(p.x, p.y, p.z);
      N.push(n.x, n.y, n.z);
      // Côtés plus ras : la peau transparaît un peu (dégradé).
      const alpha = ear * smooth(-0.03, 0.06, c.above) * (0.72 + 0.28 * smooth(-0.15, 0.5, c.y));
      C.push(1, 1, 1, alpha);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
  const mat = new THREE.MeshStandardMaterial({ color: o.color, roughness: 0.7, metalness: 0, vertexColors: true, transparent: true, depthWrite: true });
  const cx = o.center.toArray().map((v) => v.toFixed(5)).join(',');
  const rx = o.radii.toArray().map((v) => v.toFixed(5)).join(',');
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vHd;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvHd = (position - vec3(${cx})) / vec3(${rx});`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vHd;
float h1(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
float vn(float x) { float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec3 dd = normalize(vHd);
        // Mèches : lignes qui partent de l'épi (sommet arrière) vers le front et les côtés.
        vec3 K = normalize(vec3(0.12, 0.82, -0.56));
        vec3 U = normalize(cross(K, vec3(0.0, 0.0, 1.0)));
        vec3 W = cross(K, U);
        float psi = atan(dot(dd, W), dot(dd, U));
        float ang = acos(clamp(dot(dd, K), -1.0, 1.0));
        float q = psi * 70.0 + ang * 9.0;
        float s = 0.55 * vn(q) + 0.3 * vn(q * 2.7 + 13.0) + 0.15 * vn(q * 6.1 + 41.0);
        diffuseColor.rgb *= 0.72 + 0.5 * s;
        // Bord irrégulier et fondu, comme une vraie ligne de cheveux.
        float a = diffuseColor.a;
        diffuseColor.a = clamp(a * 1.25 + (vn(q * 4.0) - 0.5) * 0.5 * (1.0 - a), 0.0, 1.0);
        diffuseColor.a = smoothstep(0.05, 0.95, diffuseColor.a);
      }`);
  };
  mat.customProgramCacheKey = () => `hair-shell-${cx}-${rx}`;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'hair-shell';
  mesh.renderOrder = 3;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}
