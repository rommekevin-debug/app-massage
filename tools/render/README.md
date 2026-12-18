# Rendus 3D des corps et des mains

Les images de `public/figures` et `public/hands` sont rendues ici, avec three.js dans Chromium (Playwright).
Les modèles viennent de MakeHuman / MPFB2 (licence CC0, voir `public/human/LICENSE.md`), chargés par
une copie du moteur humanforge (licence MIT, `src/hf/LICENSE`). Seul `src/hf/runtime.ts` est modifié :
le corps n'est pas masqué sous les vêtements (`keepBody`).

## Refaire les images

```bash
cd tools/render
npm install
npx vite --port 5199 --strictPort &      # page de rendu, laissée ouverte

node shoot.cjs final '[{"gender":"elle","view":"back","px":1200},{"gender":"lui","view":"back","px":1200},
  {"gender":"elle","view":"face","px":1200},{"gender":"lui","view":"face","px":1200},
  {"gender":"elle","view":"soles","px":1200},{"gender":"lui","view":"soles","px":1200}]'

node shoot.cjs hands '[{"gender":"elle","view":"hand","px":800,"hand":"flat","name":"flat"},
  {"gender":"elle","view":"hand","px":800,"hand":"thumb","name":"thumb"},
  {"gender":"elle","view":"hand","px":800,"hand":"tips","name":"tips"},
  {"gender":"elle","view":"hand","px":800,"hand":"open","name":"open"},
  {"gender":"elle","view":"hand","px":800,"hand":"closed","name":"closed"},
  {"gender":"elle","view":"hand","px":800,"hand":"fist","name":"fist"}]'

python3 export.py
```

- Réglages des vues (cadrage, lumières, yeux fermés) : `src/main.ts`.
- Short : découpé dans le shader (`cutShader`), avec un ourlet qui suit la jambe et une bande d'ourlet plus sombre ;
  le tissu est légèrement décollé de la peau pour qu'elle ne le transperce pas.
- Cheveux : l'homme a une coupe courte sculptée sur le crâne (`src/hairShell.ts`), à la place de la coupe au bol
  de MakeHuman ; la nuque du chignon de la femme est arrondie (`napeCut`).
- Lissage : avant chaque rendu, la peau, les vêtements et les cheveux sont figés dans la pose puis subdivisés deux fois
  (Loop, sur le maillage soudé), pour des contours arrondis. `window.__smooth = 0` dans la page désactive le lissage.
- Poses (bras, doigts des six gestes de main) : `pose.js`.
- `final/marks.json` donne la position des articulations dans chaque image et l'échelle (`upm`, unités par mètre).
  Si un cadrage change, reportez ces mesures dans `src/figures/warp.ts` (repères anatomiques)
  et `src/player/Hand.tsx` (`UPM`, `SPRITES`).
