import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HumanAvatar, loadHumanPackage } from './hf/runtime';

/*
 * Banc de rendu : produit des images haute définition des silhouettes (fond transparent)
 * et la position projetée des repères anatomiques, dans le repère 200 unités de l'application.
 */

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const hemi = new THREE.HemisphereLight(0xfff4ea, 0x3a2c24, 0.7);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff0e0, 2.8);
const fill = new THREE.DirectionalLight(0xe8eeff, 0.7);
const rim = new THREE.DirectionalLight(0xffffff, 1.2);
scene.add(key, fill, rim, key.target, fill.target, rim.target);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -1.2; key.shadow.camera.right = 1.2; key.shadow.camera.top = 2.2; key.shadow.camera.bottom = -0.2;
key.shadow.camera.near = 0.1; key.shadow.camera.far = 20;
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; key.shadow.radius = 6;

let pkgP: ReturnType<typeof loadHumanPackage> | null = null;
const getPkg = () => (pkgP ??= loadHumanPackage('/human'));

type View = 'back' | 'face' | 'soles' | 'baby' | 'hand';
type Who = 'elle' | 'lui' | 'bebe';
interface Opts {
  gender: Who;
  view: View;
  px: number; // largeur de l'image en pixels
  clothes?: boolean;
  hand?: string; // geste de la main (vue « hand »)
  debug?: boolean;
}

const avatars = new Map<string, HumanAvatar>();

async function getAvatar(gender: Who) {
  let a = avatars.get(gender);
  if (a) return a;
  const full = await getPkg();
  let pkg = full;
  if (gender === 'bebe') {
    // Bébé d'un an : forme calculée à partir des cibles « baby » de MakeHuman (voir mh/), sans les morphes adultes.
    const buf = await (await fetch('/human/baby.bin')).arrayBuffer();
    pkg = { ...full, base: new Float32Array(buf), morphs: new Map([...full.morphs].filter(([k]) => !k.startsWith('macro/'))) };
  }
  a = new HumanAvatar(pkg);
  const elle = gender !== 'lui';
  const bebe = gender === 'bebe';
  await a.setConfig({
    gender: elle ? 0.02 : 0.98,
    age: 0.12,
    muscle: elle ? 0.55 : 0.62,
    weight: 0.45,
    height: 0.5,
    proportions: 0.7,
    cupSize: 0.45,
    firmness: 0.6,
    african: 0.1,
    asian: 0.1,
    caucasian: 0.8,
    // Bébé : texture sans maquillage (celle de la femme fardait les paupières).
    skin: bebe ? ((window as any).__babySkin ?? 'young_caucasian_male') : elle ? 'young_caucasian_female2' : 'young_caucasian_male',
    skinTint: bebe ? '#f6dccb' : elle ? '#f2d6c0' : '#f3dcc8',
    hair: bebe ? null : elle ? 'rehmanpolanski_hair_bun_brown' : 'short02',
    hairColor: elle ? '#3a2418' : '#2a1d16',
    eyebrowColor: bebe ? '#b8977a' : '#3a2418',
    clothes: ['female_sportsuit01'],
    // Bébé : visage rond, menton effacé, yeux plus petits, sans sourcils d'adulte.
    ...(bebe
      ? {
          eyebrows: null,
          eyelashes: (window as any).__babyLashes ?? 'eyelashes01',
          detail: { eyeSize: -0.5, faceFat: 0.15, headRound: 0.35, cheekVolume: 0.3, chinProminence: -0.35, ...((window as any).__babyDetail ?? {}) },
        }
      : {}),
  });
  avatars.set(gender, a);
  return a;
}

const bone = (a: HumanAvatar, name: string) => a.bones.find((b) => b.name === `mixamorig:${name}`)!;

/** Pose détendue : bras légèrement écartés du corps, mains à plat. */
function pose(a: HumanAvatar, view: View) {
  for (const b of a.bones) b.userData.rest ??= b.quaternion.clone();
  for (const b of a.bones) b.quaternion.copy(b.userData.rest);
  const rot = (name: string, x: number, y: number, z: number) => {
    const b = bone(a, name);
    b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)));
  };
  // Valeurs réglées à l'œil sur les rendus de contrôle.
  (window as any).__pose?.(rot, view, (window as any).__handPose);
  a.group.updateMatrixWorld(true);
}

function setClip(a: HumanAvatar, gender: Who, view: View) {
  // Vêtement de sport découpé en brassière (elle) et en short (les deux).
  const y = (n: string) => bone(a, n).getWorldPosition(new THREE.Vector3()).y;
  const hips = y('Hips');
  const knee = y('LeftLeg');
  const chest = y('Spine2');
  const k = (bone(a, 'Head').getWorldPosition(new THREE.Vector3()).y + 0.12) / 1.7;
  const bebe = gender === 'bebe';
  const shortTop = hips + (bebe ? 0.09 : 0.07) * k;
  const shortBottom = hips - (hips - knee) * (bebe ? 0.3 : 0.42);
  const garments: THREE.SkinnedMesh[] = [];
  a.group.traverse((o) => {
    if (o instanceof THREE.SkinnedMesh && o.name.startsWith('clothes-') && !o.name.endsWith('-top')) garments.push(o);
  });
  garments.forEach((o) => {
    const m = o.material as THREE.MeshStandardMaterial;
    m.color.set(gender === 'bebe' ? 0xf4efe8 : gender === 'elle' ? 0x5e3a2b : 0x34363c);
    m.map = null;
    m.roughness = 0.85;
    m.polygonOffset = true;
    m.polygonOffsetFactor = -4;
    m.polygonOffsetUnits = -8;
    m.needsUpdate = true;
    // Le short est un premier exemplaire ; la brassière, une copie découpée plus haut.
    m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), shortTop), new THREE.Plane(new THREE.Vector3(0, 1, 0), -shortBottom)];
    const old = o.parent?.getObjectByName(`${o.name}-top`);
    if (old) old.parent!.remove(old);
    if (view === 'face') {
      const top = new THREE.SkinnedMesh(o.geometry, m.clone());
      top.name = `${o.name}-top`;
      top.bind(o.skeleton, o.bindMatrix);
      top.frustumCulled = false;
      const t = chest + 0.5;
      const b = shortTop;
      const w = 0.4;
      (top.material as THREE.MeshStandardMaterial).color.set(0xefe6dc);
      (top.material as THREE.MeshStandardMaterial).polygonOffsetFactor = -12;
      (top.material as THREE.MeshStandardMaterial).polygonOffsetUnits = -80;
      (top.material as THREE.MeshStandardMaterial).clippingPlanes = [
        new THREE.Plane(new THREE.Vector3(0, -1, 0), t),
        new THREE.Plane(new THREE.Vector3(0, 1, 0), -b),
        new THREE.Plane(new THREE.Vector3(-1, 0, 0), w),
        new THREE.Plane(new THREE.Vector3(1, 0, 0), w),
      ];
      o.parent!.add(top);
    }
  });
  // Calotte opaque sous les cheveux : bouche les trous de transparence qui laissaient voir le crâne.
  const caps: THREE.SkinnedMesh[] = [];
  a.group.traverse((o) => { if (o instanceof THREE.SkinnedMesh && o.name.startsWith('hair') && !o.name.endsWith('-cap')) caps.push(o); });
  caps.forEach((o) => {
    const hm = o.material as THREE.MeshStandardMaterial;
    hm.alphaTest = 0.02;
    hm.needsUpdate = true;
    if (gender !== 'elle') return; // frange posée sur le front : une calotte y créerait des taches
    o.parent?.getObjectByName(`${o.name}-cap`)?.removeFromParent();
    const cap = new THREE.SkinnedMesh(o.geometry, new THREE.MeshStandardMaterial({
      color: gender === 'elle' ? 0x2b1a12 : 0x161413, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6,
    }));
    cap.name = `${o.name}-cap`;
    cap.bind(o.skeleton, o.bindMatrix);
    cap.frustumCulled = false;
    cap.renderOrder = -1;
    o.parent!.add(cap);
  });
  const hipW = Math.abs(bone(a, 'LeftUpLeg').getWorldPosition(new THREE.Vector3()).x) + 0.11 * k;
  return [shortTop - 0.05 * k, shortBottom, hipW] as const;
}


/**
 * Lissage : le maillage de MakeHuman est assez grossier, ses facettes se voient sur les contours en gros plan.
 * Juste avant le rendu, on fige la pose de chaque maillage de peau ou de vêtement (squelette et expressions appliqués)
 * et on le subdivise (Loop), ce qui arrondit les silhouettes. Les originaux sont masqués le temps du rendu.
 */
const smoothed = new THREE.Group();

/**
 * Subdivision de Loop sur un maillage soudé (une seule copie de chaque sommet, coutures de texture comprises) ;
 * les coordonnées de texture suivent chaque coin de triangle, interpolées linéairement.
 */
function loopSubdivide(P: Float32Array, T: Uint32Array, UV: Float32Array | null) {
  const nV = P.length / 3;
  const nT = T.length / 3;
  const ek = (a: number, b: number) => (a < b ? a * nV + b : b * nV + a);
  const edges = new Map<number, number>(); // clé → indice d'arête
  const eA: number[] = [], eB: number[] = [], eOpp: number[][] = [];
  const triE = new Uint32Array(nT * 3);
  for (let t = 0; t < nT; t++) {
    for (let k = 0; k < 3; k++) {
      const a = T[t * 3 + k], b = T[t * 3 + ((k + 1) % 3)], c = T[t * 3 + ((k + 2) % 3)];
      const key = ek(a, b);
      let e = edges.get(key);
      if (e === undefined) { e = eA.length; edges.set(key, e); eA.push(a); eB.push(b); eOpp.push([]); }
      eOpp[e].push(c);
      triE[t * 3 + k] = e;
    }
  }
  const nE = eA.length;
  // Voisins de chaque sommet, et voisins de bord.
  const nb: Set<number>[] = Array.from({ length: nV }, () => new Set());
  const bnb: number[][] = Array.from({ length: nV }, () => []);
  for (let e = 0; e < nE; e++) {
    nb[eA[e]].add(eB[e]); nb[eB[e]].add(eA[e]);
    if (eOpp[e].length !== 2) { bnb[eA[e]].push(eB[e]); bnb[eB[e]].push(eA[e]); }
  }
  const out = new Float32Array((nV + nE) * 3);
  for (let v = 0; v < nV; v++) {
    const o = v * 3;
    if (bnb[v].length) {
      if (bnb[v].length === 2) {
        const [m, n] = bnb[v];
        for (let i = 0; i < 3; i++) out[o + i] = 0.75 * P[o + i] + 0.125 * (P[m * 3 + i] + P[n * 3 + i]);
      } else for (let i = 0; i < 3; i++) out[o + i] = P[o + i];
      continue;
    }
    const n = nb[v].size;
    const beta = n === 3 ? 3 / 16 : 3 / (8 * n);
    for (let i = 0; i < 3; i++) {
      let sum = 0;
      for (const u of nb[v]) sum += P[u * 3 + i];
      out[o + i] = (1 - n * beta) * P[o + i] + beta * sum;
    }
  }
  for (let e = 0; e < nE; e++) {
    const o = (nV + e) * 3, a = eA[e] * 3, b = eB[e] * 3;
    const opp = eOpp[e];
    if (opp.length === 2) {
      const c = opp[0] * 3, d = opp[1] * 3;
      for (let i = 0; i < 3; i++) out[o + i] = 0.375 * (P[a + i] + P[b + i]) + 0.125 * (P[c + i] + P[d + i]);
    } else for (let i = 0; i < 3; i++) out[o + i] = 0.5 * (P[a + i] + P[b + i]);
  }
  const T2 = new Uint32Array(nT * 12);
  const UV2 = UV ? new Float32Array(nT * 24) : null;
  for (let t = 0; t < nT; t++) {
    const [a, b, c] = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]];
    const [ab, bc, ca] = [nV + triE[t * 3], nV + triE[t * 3 + 1], nV + triE[t * 3 + 2]];
    T2.set([a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca], t * 12);
    if (UV && UV2) {
      const u = (k: number) => [UV[t * 6 + k * 2], UV[t * 6 + k * 2 + 1]];
      const m = (x: number[], y: number[]) => [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2];
      const [ua, ub, uc] = [u(0), u(1), u(2)];
      const [uab, ubc, uca] = [m(ua, ub), m(ub, uc), m(uc, ua)];
      UV2.set([...ua, ...uab, ...uca, ...uab, ...ub, ...ubc, ...uca, ...ubc, ...uc, ...uab, ...ubc, ...uca], t * 24);
    }
  }
  return { P: out, T: T2, UV: UV2 };
}

/** Géométrie finale : sommets dédoublés par coin (pour les coordonnées de texture), normales lissées sur le maillage soudé. */
function toGeometry(P: Float32Array, T: Uint32Array, UV: Float32Array | null) {
  const nV = P.length / 3;
  const N = new Float32Array(nV * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < T.length; t += 3) {
    const [i0, i1, i2] = [T[t], T[t + 1], T[t + 2]];
    a.fromArray(P, i0 * 3); b.fromArray(P, i1 * 3); c.fromArray(P, i2 * 3);
    c.sub(b); a.sub(b); c.cross(a);
    for (const i of [i0, i1, i2]) { N[i * 3] += c.x; N[i * 3 + 1] += c.y; N[i * 3 + 2] += c.z; }
  }
  const pos = new Float32Array(T.length * 3), nor = new Float32Array(T.length * 3);
  for (let k = 0; k < T.length; k++) {
    const i = T[k] * 3;
    const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
    pos.set([P[i], P[i + 1], P[i + 2]], k * 3);
    nor.set([N[i] / l, N[i + 1] / l, N[i + 2] / l], k * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (UV) g.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
  return g;
}

function bakeSmooth(root: THREE.Object3D) {
  smoothed.clear();
  const hidden: THREE.Object3D[] = [];
  const iter = Number((window as any).__smooth ?? 2);
  if (!iter) return () => {};
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!(o instanceof THREE.SkinnedMesh) || !o.visible) return;
    if (!(o.name === 'body' || o.name.startsWith('clothes-') || o.name.startsWith('hair'))) return;
    const g = o.geometry;
    const n = g.attributes.position.count;
    const pos = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      o.getVertexPosition(i, v);
      v.applyMatrix4(o.matrixWorld);
      pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
    }
    // Soudure : un indice par position (les coutures de texture dédoublent les sommets).
    const weld = new Map<string, number>();
    const wid = new Uint32Array(n);
    const P: number[] = [];
    for (let i = 0; i < n; i++) {
      const k = `${Math.round(pos[i * 3] * 1e6)},${Math.round(pos[i * 3 + 1] * 1e6)},${Math.round(pos[i * 3 + 2] * 1e6)}`;
      let j = weld.get(k);
      if (j === undefined) { j = weld.size; weld.set(k, j); P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); }
      wid[i] = j;
    }
    const idx = g.index ? (g.index.array as ArrayLike<number>) : Array.from({ length: n }, (_, i) => i);
    const end = Math.min(idx.length, g.drawRange.start + g.drawRange.count);
    const tris = Math.floor((end - g.drawRange.start) / 3);
    let T = new Uint32Array(tris * 3);
    const uvA = g.attributes.uv as THREE.BufferAttribute | undefined;
    let UV: Float32Array | null = uvA ? new Float32Array(tris * 6) : null;
    for (let k = 0; k < tris * 3; k++) {
      const vi = idx[g.drawRange.start + k];
      T[k] = wid[vi];
      if (uvA && UV) { UV[k * 2] = uvA.getX(vi); UV[k * 2 + 1] = uvA.getY(vi); }
    }
    let Pw = new Float32Array(P);
    for (let it = 0; it < iter; it++) ({ P: Pw, T, UV } = loopSubdivide(Pw, T, UV));
    const sub = toGeometry(Pw, T, UV);
    const mesh = new THREE.Mesh(sub, o.material);
    mesh.name = `${o.name}-smooth`;
    mesh.castShadow = o.castShadow;
    mesh.receiveShadow = o.receiveShadow;
    mesh.renderOrder = o.renderOrder;
    smoothed.add(mesh);
    hidden.push(o);
  });
  hidden.forEach((o) => (o.visible = false));
  return () => hidden.forEach((o) => (o.visible = true));
}

/** Repères anatomiques (têtes d'os) projetés dans l'image. */
const LANDMARKS = [
  'Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandMiddle1', 'LeftHandMiddle3',
  'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightArm', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'RightHand',
];

async function render(o: Opts) {
  const a = await getAvatar(o.gender);
  scene.clear();
  scene.add(hemi, key, fill, rim, key.target, fill.target, rim.target);
  key.target.position.set(0, 0, 0);
  scene.add(a.group);
  (window as any).__handPose = o.hand;
  pose(a, o.view);
  const shortsRange = setClip(a, o.gender, o.view);
  const body0 = (a as unknown as { body: THREE.SkinnedMesh }).body;
  a.group.traverse((m) => {
    if (m instanceof THREE.SkinnedMesh && !m.name.startsWith('clothes-')) {
      const mat = m.material as THREE.MeshStandardMaterial;
      // Vue des plantes : on ne garde que les pieds (sous les chevilles).
      const sh = shortsRange;
      mat.clipIntersection = o.view !== 'soles' && m === body0;
      mat.clippingPlanes =
        o.view === 'soles'
          ? [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.13)]
          : m === body0 && o.clothes !== false
            ? [
                new THREE.Plane(new THREE.Vector3(0, 1, 0), -(sh[0] - 0.012)),
                new THREE.Plane(new THREE.Vector3(0, -1, 0), sh[1] + (o.gender === "bebe" ? 0.002 : 0.012)),
                new THREE.Plane(new THREE.Vector3(1, 0, 0), -sh[2]),
                new THREE.Plane(new THREE.Vector3(-1, 0, 0), -sh[2]),
              ]
            : [];
      mat.needsUpdate = true;
    }
  });
  if (o.view === 'hand') {
    const body = (a as unknown as { body: THREE.SkinnedMesh }).body;
    a.group.traverse((m) => { if (m instanceof THREE.Mesh) m.visible = m === body; });
  } else a.group.traverse((m) => { if (m instanceof THREE.Mesh && !m.name.startsWith('clothes-')) m.visible = true; });
  if (o.view === 'soles') a.group.traverse((m) => m.name.startsWith('clothes-') && (m.visible = false));
  else if (o.view !== 'hand') a.group.traverse((m) => m.name.startsWith('clothes-') && (m.visible = o.clothes !== false));
  const closed = o.view === 'face' || o.view === 'baby' ? 1 : 0;
  a.setExpression('eyeBlinkLeft', closed);
  a.setExpression('eyeBlinkRight', closed);
  if (o.gender === 'bebe') {
    // Léger sourire de bébé endormi ; peau unie et douce (la texture d'adulte maquillait les paupières).
    a.setExpression('mouthSmile', (window as any).__babySmile ?? 0.15);
    const skin = (a as unknown as { skinMat: THREE.MeshStandardMaterial }).skinMat;
    if ((window as any).__babyFlat === 1) {
      skin.map = null;
      skin.normalMap = null;
      skin.color.set((window as any).__babyColor ?? '#f0c9ae');
      skin.roughness = 0.62;
      skin.needsUpdate = true;
    }
  }
  a.group.traverse((m) => { if (m instanceof THREE.Mesh) { m.castShadow = !m.name.startsWith('hair') && !m.name.startsWith('eye'); m.receiveShadow = true; } });
  a.group.updateMatrixWorld(true);

  const box = new THREE.Box3();
  const body = (a as unknown as { body: THREE.SkinnedMesh }).body;
  box.setFromObject(body, true);

  let W = 200;
  let H = 400;
  const cam = new THREE.OrthographicCamera();
  let upm = 1; // unités par mètre
  let origin = new THREE.Vector3();
  let handCam = false;
  if (o.view === 'back') {
    H = 400;
    const top = box.max.y;
    upm = 384 / (top - 0.0);
    // x = 100 au centre, y = 8 au sommet du crâne
    cam.position.set(0, 0, -10);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    origin = new THREE.Vector3(0, top + 8 / upm, 0);
    key.position.set(1.5, 3, -3); fill.position.set(-2, 1, -2); rim.position.set(0, 2, 3);
  } else if (o.view === 'face') {
    H = 220;
    const top = box.max.y;
    const arm = bone(a, 'LeftArm').getWorldPosition(new THREE.Vector3()).y;
    // tête et épaules : sommet du crâne à y = 16, ligne des épaules à y = 196
    upm = 180 / (top - arm);
    cam.position.set(0, 0, 10);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    origin = new THREE.Vector3(0, top + 16 / upm, 0);
    key.position.set(-1.5, 2.5, 3); fill.position.set(2, 0.5, 2); rim.position.set(0, 2, -3);
  } else if (o.view === 'baby') {
    H = 300;
    const top = box.max.y;
    upm = 280 / (top - box.min.y);
    cam.position.set(0, 0, 10);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    origin = new THREE.Vector3(0, top + 10 / upm, 0);
    key.position.set(-1.5, 2.5, 3); fill.position.set(2, 0.5, 2); rim.position.set(0, 2, -3);
  } else if (o.view === 'hand') {
    // Main gauche vue du dos, doigts vers le haut de l'image, poignet à y = 150 ; l'avant-bras est coupé 9 cm avant le poignet.
    W = 200; H = 200;
    const P = (n: string) => bone(a, n).getWorldPosition(new THREE.Vector3());
    const wrist = P('LeftHand');
    const dir = P('LeftHandMiddle1').sub(wrist).normalize();
    const across = P('LeftHandIndex1').sub(P('LeftHandPinky1')).normalize();
    const normal = new THREE.Vector3().crossVectors(across, dir).normalize().multiplyScalar((window as any).__flip ? -1 : 1);
    upm = 650;
    const center = wrist.clone().addScaledVector(dir, 50 / upm);
    cam.position.copy(center).addScaledVector(normal, 5);
    cam.up.copy(dir);
    cam.lookAt(center);
    handCam = true;
    const cut = wrist.clone().addScaledVector(dir, -0.09);
    const m = body.material as THREE.MeshStandardMaterial;
    m.clipIntersection = false;
    const tipEnd = wrist.clone().addScaledVector(dir, 0.24);
    const back = center.clone().addScaledVector(normal, -0.075);
    m.clippingPlanes = [
      new THREE.Plane(dir.clone(), -dir.dot(cut)),
      new THREE.Plane(dir.clone().negate(), dir.dot(tipEnd)),
      new THREE.Plane(normal.clone(), -normal.dot(back)),
      new THREE.Plane(across.clone(), -across.dot(center) + 0.13),
      new THREE.Plane(across.clone().negate(), across.dot(center) + 0.13),
    ];
    m.needsUpdate = true;
    const k0 = cam.position.clone().addScaledVector(normal, 1).addScaledVector(dir, 2).addScaledVector(across, -1.5);
    key.position.copy(k0); key.target.position.copy(center);
    fill.position.copy(center).addScaledVector(normal, 2).addScaledVector(across, 3);
    rim.position.copy(center).addScaledVector(normal, -1).addScaledVector(dir, 3);
  } else {
    // Un seul pied (le gauche), centré ; l'autre est obtenu par symétrie à l'assemblage.
    W = 100;
    H = 240;
    const ankle = bone(a, 'LeftFoot').getWorldPosition(new THREE.Vector3());
    const toe = bone(a, 'LeftToeBase').getWorldPosition(new THREE.Vector3());
    const heel = ankle.z - 0.105;
    const tip = toe.z + 0.085;
    upm = 200 / (tip - heel);
    cam.up.set(0, 0, 1);
    origin = new THREE.Vector3(ankle.x * 0.6 + toe.x * 0.4, 0, tip + 20 / upm);
    key.position.set(-1.5, -3, 2); fill.position.set(2, -2, -1); rim.position.set(0, 2, 0);
  }
  // Repère image : (x, y) en unités → monde
  const halfW = W / 2 / upm;
  const halfH = H / 2 / upm;
  if (handCam) {
    /* caméra déjà placée */
  } else if (o.view === 'soles') {
    cam.position.set(origin.x, -10, origin.z - halfH);
    cam.lookAt(origin.x, 0, origin.z - halfH);
  } else {
    const cy = origin.y - halfH;
    cam.position.set(0, cy, cam.position.z);
    cam.lookAt(0, cy, 0);
  }
  cam.left = -halfW; cam.right = halfW; cam.top = halfH; cam.bottom = -halfH;
  cam.near = 0.1; cam.far = 30;
  cam.updateProjectionMatrix();

  const px = o.px;
  renderer.setPixelRatio(1);
  renderer.setSize(px, Math.round((px * H) / W));
  const restore = bakeSmooth(a.group);
  scene.add(smoothed);
  renderer.render(scene, cam);
  restore();

  const toUnits = (v: THREE.Vector3) => {
    const p = v.clone().project(cam);
    return [Math.round(((p.x + 1) / 2) * W * 10) / 10, Math.round(((1 - p.y) / 2) * H * 10) / 10];
  };
  const marks: Record<string, number[]> = {};
  if (o.view === 'hand') {
    // Bouts des doigts : tête de la 3e phalange prolongée de 60 % de sa longueur.
    const P = (n: string) => bone(a, n).getWorldPosition(new THREE.Vector3());
    for (const f of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) {
      const b3 = P(`LeftHand${f}3`);
      const tip = b3.clone().add(b3.clone().sub(P(`LeftHand${f}2`)).multiplyScalar(0.6));
      marks[`${f}Tip`] = toUnits(tip);
      marks[`${f}1`] = toUnits(P(`LeftHand${f}1`));
    }
    marks.Wrist = toUnits(P('LeftHand'));
  } else for (const n of LANDMARKS) marks[n] = toUnits(bone(a, n).getWorldPosition(new THREE.Vector3()));
  return { png: renderer.domElement.toDataURL('image/png'), marks, size: [W, H], upm };
}

(window as any).render = render;
(window as any).ready = true;
