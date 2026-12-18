# Paume — tutoriels de massage

Application web (PWA) pensée pour le téléphone : vingt-six massages guidés pas à pas, pour elle et lui, du niveau débutant au niveau expérimenté.
Chaque étape est animée (zones à masser, gestes, pression), avec une roue graduée qui décompte le temps.
L'onglet « Composer » construit un massage sur mesure à partir de la durée, des zones et de l'intensité choisies.

> « Paume » est un nom provisoire.

## Démarrer

```bash
npm install
npm run dev        # serveur de développement
npm test           # vérifications du contenu (zones, caméras, durées, cadences) et du composeur
npm run build      # version de production dans dist/
```

## Organisation

- `src/data/` : catégories, niveaux, techniques, précautions, sources ; `gestes.ts` (cadrages et gestes réutilisables) ; `massages.ts` et `massages-v2.ts` (les 26 massages, étape par étape) ;
  `rythmes.ts` (cadence de chaque technique, d'après les protocoles publiés) ; `passages.ts` (une étape de plus de 2 min 30 se fait
  en passages, séparés par un effleurage de liaison) ; `composer.ts` (moteur du composeur : ordre, répartition du temps par zone,
  choix des gestes selon l'intensité).
- `src/figures/` : corps rendus en 3D (dos, visage, plantes des pieds) et recalage des coordonnées saisies.
- `public/figures`, `public/hands` : images des corps et des gestes de la main, produites par `tools/render` (voir son README).
- `src/player/` : scène animée (la main exécute les gestes, la partie qui touche la peau s'allume), roue graduée et horloge du lecteur.
- `src/screens/` : présentation, accueil (carte du corps), catalogue, composeur, fiche, lecteur, favoris, réglages, sécurité.
- Logo (« P. » penché, point doré, fond crème) : composant `Logo` dans `src/components/Icon.tsx`, favicon `public/icon.svg` et icônes `public/icon-*.png`, `public/apple-touch-icon.png`.

## Mise en ligne

Version en ligne : https://app-massage-nine.vercel.app/ (republiée par Vercel à chaque envoi sur la branche principale du dépôt).

Le dossier `dist/` est un site statique : Vercel, Netlify ou GitHub Pages conviennent sans configuration
(commande de build `npm run build`, dossier de sortie `dist`). Une fois en ligne, l'application peut être
ajoutée à l'écran d'accueil du téléphone et fonctionne hors connexion.

## Avertissement

Massages de bien-être, sans visée thérapeutique. Le contenu ne remplace pas un avis médical.
