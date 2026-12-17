import type { Camera, Massage } from './types';

/*
 * Les 12 massages de la V1. Les coordonnées (zones, tracés, caméras) sont saisies dans le repère de référence
 * de chaque vue (src/figures/geometry.ts), puis recalées sur le corps affiché par src/figures/warp.ts.
 * `mirror: true` reproduit le geste de l'autre côté du corps.
 */

const BACK_FULL: Camera = [0, 0, 200, 400];
const BACK_UPPER: Camera = [10, 36, 180, 200];
const BACK_NECK: Camera = [30, 14, 140, 118];
const BACK_LOWER: Camera = [20, 128, 160, 120];
const BACK_LEGS: Camera = [10, 222, 180, 168];
const BACK_ARMS: Camera = [0, 52, 200, 184];
const FACE_FULL: Camera = [0, 18, 200, 202];
const FACE_MID: Camera = [22, 46, 156, 120];
const FACE_TOP: Camera = [22, 18, 156, 110];
const SOLES_FULL: Camera = [0, 8, 200, 232];
const SOLES_TOES: Camera = [10, 8, 180, 110];
const SOLES_HEEL: Camera = [10, 140, 180, 98];
const BABY_FULL: Camera = [0, 0, 200, 300];
const BABY_BELLY: Camera = [30, 96, 140, 124];
const BABY_LEGS: Camera = [10, 176, 180, 118];
const BABY_ARMS: Camera = [0, 84, 200, 120];
const BABY_FACE: Camera = [36, 14, 128, 100];

/** Grand effleurage du dos : remonte le long de la colonne, s'ouvre sur l'épaule, redescend par le flanc. */
const BACK_LOOP = 'M94 200 C93 150 92 110 78 82 C70 86 68 120 72 160 C74 180 82 196 94 200';

export const MASSAGES: Massage[] = [
  {
    id: 'californien',
    name: 'Massage californien du dos',
    short: 'De longs gestes enveloppants pour une détente profonde.',
    category: 'relaxant',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['dos', 'nuque', 'epaules', 'lombaires'],
    level: 'Débutant',
    position: 'Allongé sur le ventre, un coussin sous les chevilles. Vous êtes sur le côté, à hauteur de la taille.',
    intro:
      'Né en Californie dans les années 1970, ce massage enchaîne des mouvements longs, lents et continus. Le rythme compte plus que la force : vos mains ne quittent presque jamais la peau.',
    origin: 'États-Unis, années 1970',
    benefits: ['Relâche les tensions du dos et des épaules', 'Apaise et favorise le sommeil', 'Facile à apprendre'],
    material: ['Huile végétale neutre (amande douce, jojoba, tournesol)', 'Deux serviettes', 'Un coussin'],
    prep: [
      'Pièce chaude, autour de 24 °C, lumière tamisée.',
      'Tiédissez l’huile entre vos paumes avant de toucher la peau.',
      'Retirez bagues et montre, ongles courts.',
    ],
    cautions: ['Restez à côté de la colonne, jamais dessus.'],
    steps: [
      { title: 'Prise de contact', seconds: 45, technique: 'contact', hands: 'Paumes à plat', pressure: 1, text: 'Posez une main entre les omoplates, l’autre au bas du dos. Respirez lentement avec la personne, sans bouger.', cam: BACK_UPPER, strokes: [{ kind: 'hold', x: 100, y: 110, r: 16 }, { kind: 'hold', x: 100, y: 186, r: 16 }] },
      { title: 'Répartir l’huile', seconds: 60, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Huile tiédie dans les mains, remontez de chaque côté de la colonne jusqu’aux épaules, puis redescendez par les flancs.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 6 }] },
      { title: 'Grands effleurages', seconds: 120, technique: 'effleurage', hands: 'Paumes à plat', pressure: 2, text: 'Répétez ce grand tour, un peu plus appuyé à la montée, très léger à la descente. Gardez un rythme régulier, comme une vague.', tip: 'Comptez environ six secondes par tour.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 6 }] },
      { title: 'Effleurage des trapèzes', seconds: 90, technique: 'effleurage', hands: 'Paumes et doigts', pressure: 1, text: 'Glissez de la base de la nuque vers la pointe des épaules, une main après l’autre.', cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 10, mirror: true }], strokes: [{ kind: 'glide', d: 'M97 66 C90 70 80 75 64 84', mirror: true, cycle: 3 }] },
      { title: 'Pétrissage des épaules', seconds: 120, technique: 'petrissage', hands: 'Pouce et doigts', pressure: 2, text: 'Saisissez le muscle entre le pouce et les doigts, soulevez-le et roulez-le doucement. Ne pincez pas la peau.', cam: BACK_NECK, zones: [{ x: 78, y: 80, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 78, y: 80, r: 7, mirror: true, cycle: 1.6 }] },
      { title: 'Lissage le long de la colonne', seconds: 120, technique: 'effleurage', hands: 'Pouces', pressure: 2, text: 'Pouces à deux doigts de la colonne, remontez lentement du bas du dos jusqu’entre les omoplates.', tip: 'Jamais d’appui sur les vertèbres elles-mêmes.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M93 200 L93 84', mirror: true, cycle: 5 }] },
      { title: 'Cercles autour des omoplates', seconds: 90, technique: 'friction', hands: 'Bout des doigts', pressure: 1, text: 'Dessinez de petits cercles autour de chaque omoplate, en suivant son bord intérieur.', cam: BACK_UPPER, zones: [{ x: 78, y: 112, r: 15, mirror: true }], strokes: [{ kind: 'circle', x: 78, y: 112, r: 11, mirror: true, cycle: 2.5 }] },
      { title: 'Drainage des flancs', seconds: 90, technique: 'effleurage', hands: 'Mains en coupe', pressure: 1, text: 'Mains en coupe, remontez des hanches vers les aisselles en enveloppant les côtes.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M76 200 C74 180 72 152 70 126', mirror: true, cycle: 3.5 }] },
      { title: 'Cercles sur les lombaires', seconds: 90, technique: 'friction', hands: 'Paumes', pressure: 1, text: 'Paumes posées de part et d’autre de la colonne, faites de larges cercles lents sur le bas du dos.', cam: BACK_LOWER, zones: [{ x: 88, y: 188, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 88, y: 188, r: 7, mirror: true, cycle: 3 }] },
      { title: 'Effleurages de fin', seconds: 75, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Ralentissez peu à peu, allégez la pression, puis gardez les mains immobiles quelques secondes avant de les retirer.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M94 80 C93 120 93 160 94 200', mirror: true, cycle: 6 }] },
    ],
  },
  {
    id: 'pierres-chaudes',
    name: 'Massage aux pierres chaudes',
    short: 'La chaleur du basalte pour dénouer le dos en douceur.',
    category: 'relaxant',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['dos', 'epaules', 'lombaires'],
    level: 'Intermédiaire',
    position: 'Allongé sur le ventre, couvert d’une serviette. Vous êtes sur le côté.',
    intro:
      'Des galets de basalte chauffés prolongent la chaleur de vos mains. Le basalte garde longtemps la chaleur, ce qui détend les muscles sans avoir à appuyer fort.',
    benefits: ['Détente musculaire par la chaleur', 'Sensation enveloppante', 'Pression légère suffisante'],
    material: [
      '6 à 10 galets de basalte lisses (2 grands, les autres moyens)',
      'Chauffe-pierres, ou casserole d’eau et thermomètre de cuisine',
      'Huile végétale',
      'Serviettes fines et une grande serviette',
    ],
    prep: [
      'Chauffez l’eau entre 50 et 55 °C, jamais au-delà de 60 °C.',
      'Testez chaque pierre : 10 secondes dans votre main, puis sur l’intérieur de votre avant-bras. Si vous ne pouvez pas la garder, elle est trop chaude.',
      'Une pierre posée immobile va toujours sur une serviette, jamais sur la peau nue.',
    ],
    cautions: ['Retirez une pierre dès que la personne la trouve trop chaude.', 'Ne laissez jamais la personne seule avec des pierres posées.'],
    warnings: ['Déconseillé pendant la grossesse', 'Avis médical si diabète ou varices'],
    steps: [
      { title: 'Préparer et tester', seconds: 60, technique: 'contact', hands: 'Votre avant-bras', pressure: 1, text: 'Sortez les pierres de l’eau, essuyez-les et testez chacune sur l’intérieur de votre avant-bras. Pendant ce temps, posez une main sur le dos de la personne.', cam: BACK_FULL, strokes: [{ kind: 'hold', x: 100, y: 120, r: 18 }] },
      { title: 'Répartir l’huile', seconds: 60, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Huilez le dos avec de grands effleurages, des lombaires aux épaules.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 6 }] },
      { title: 'Pierres le long de la colonne', seconds: 60, technique: 'pression', hands: 'Pierres posées', pressure: 1, text: 'Sur une serviette fine, posez une rangée de pierres de chaque côté de la colonne, à deux doigts des vertèbres. Laissez la chaleur pénétrer.', cam: BACK_UPPER, zones: [{ x: 88, y: 100, r: 8, mirror: true }, { x: 88, y: 132, r: 8, mirror: true }, { x: 88, y: 164, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 88, y: 100, mirror: true, cycle: 4 }, { kind: 'press', x: 88, y: 132, mirror: true, cycle: 4 }, { kind: 'press', x: 88, y: 164, mirror: true, cycle: 4 }] },
      { title: 'Glissés avec les pierres', seconds: 150, technique: 'effleurage', hands: 'Une pierre à plat dans chaque main', pressure: 2, text: 'Retirez la rangée. Une pierre chaude dans chaque main, faites glisser les pierres à plat sur le dos huilé, en grands tours lents.', tip: 'Changez de pierre dès qu’elle tiédit.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 7 }] },
      { title: 'Cercles sur les épaules', seconds: 120, technique: 'friction', hands: 'Pierre et paume', pressure: 2, text: 'Faites rouler la pierre en petits cercles sur le haut des épaules et autour des omoplates.', cam: BACK_NECK, zones: [{ x: 76, y: 86, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 76, y: 86, r: 8, mirror: true, cycle: 2.5 }] },
      { title: 'Trapèzes au chaud', seconds: 90, technique: 'effleurage', hands: 'Tranche de la pierre', pressure: 1, text: 'Glissez la tranche arrondie de la pierre de la base de la nuque vers la pointe de l’épaule.', cam: BACK_NECK, strokes: [{ kind: 'glide', d: 'M97 66 C90 70 80 75 64 84', mirror: true, cycle: 3 }] },
      { title: 'Lombaires', seconds: 120, technique: 'friction', hands: 'Pierre à plat', pressure: 1, text: 'Larges cercles lents sur le bas du dos, de part et d’autre de la colonne.', cam: BACK_LOWER, zones: [{ x: 88, y: 188, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 88, y: 188, r: 7, mirror: true, cycle: 3 }] },
      { title: 'Retirer et envelopper', seconds: 60, technique: 'contact', hands: 'Paumes à plat', pressure: 1, text: 'Retirez toutes les pierres, couvrez le dos d’une serviette et laissez vos mains posées une trentaine de secondes.', cam: BACK_UPPER, strokes: [{ kind: 'hold', x: 100, y: 110, r: 16 }, { kind: 'hold', x: 100, y: 186, r: 16 }] },
    ],
  },
  {
    id: 'cranien',
    name: 'Massage crânien et visage',
    short: 'Cuir chevelu, front, tempes et mâchoire : la tête se vide.',
    category: 'relaxant',
    audience: ['elle', 'lui'],
    figure: 'face',
    bodyZones: ['tete'],
    level: 'Débutant',
    position: 'Allongé sur le dos, la tête sur un petit coussin. Vous êtes assis derrière sa tête.',
    intro:
      'Le visage et le cuir chevelu concentrent beaucoup de tensions : mâchoire serrée, front plissé, tempes. Des gestes lents du bout des doigts suffisent à les relâcher.',
    benefits: ['Relâche la mâchoire et le front', 'Calme avant le coucher', 'Se pratique sans huile'],
    material: ['Rien pour le cuir chevelu', 'Une noisette de crème neutre pour le visage, si vous le souhaitez'],
    prep: ['Demandez de retirer lunettes, lentilles et bijoux d’oreilles.', 'Mains propres et tièdes, ongles courts.'],
    cautions: ['Jamais d’appui sur les yeux ni sur l’avant du cou.'],
    steps: [
      { title: 'Respiration et contact', seconds: 45, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Posez doucement vos paumes sur le front, sans appuyer. Invitez la personne à respirer lentement par le nez.', cam: FACE_FULL, strokes: [{ kind: 'hold', x: 100, y: 64, r: 18 }] },
      { title: 'Cuir chevelu', seconds: 120, technique: 'friction', hands: 'Bout des doigts', pressure: 2, text: 'Doigts écartés dans les cheveux, faites bouger la peau du crâne en petits cercles, sans glisser, comme un shampoing lent.', cam: FACE_TOP, strokes: [{ kind: 'circle', x: 82, y: 44, r: 5, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 66, y: 62, r: 5, mirror: true, cycle: 1.4 }, { kind: 'circle', x: 100, y: 38, r: 5, cycle: 1.4 }] },
      { title: 'Lissage du front', seconds: 90, technique: 'effleurage', hands: 'Pouces', pressure: 1, text: 'Pouces au centre du front, glissez vers les tempes. Recommencez un peu plus haut, jusqu’à la racine des cheveux.', cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M98 76 C88 74 76 76 62 82', mirror: true, cycle: 3 }] },
      { title: 'Cercles sur les tempes', seconds: 90, technique: 'friction', hands: 'Index et majeur', pressure: 1, text: 'Petits cercles très lents sur les tempes, dans un sens puis dans l’autre.', cam: FACE_MID, zones: [{ x: 60, y: 88, r: 8, mirror: true }], strokes: [{ kind: 'circle', x: 60, y: 88, r: 5, mirror: true, cycle: 2.5 }] },
      { title: 'Pommettes', seconds: 75, technique: 'effleurage', hands: 'Bout des doigts', pressure: 1, text: 'Sous l’os de la pommette, glissez du nez vers les oreilles.', cam: FACE_MID, strokes: [{ kind: 'glide', d: 'M92 114 C84 113 74 114 62 118', mirror: true, cycle: 3 }] },
      { title: 'Mâchoire', seconds: 90, technique: 'friction', hands: 'Bout des doigts', pressure: 2, text: 'Repérez le muscle qui se gonfle quand on serre les dents, juste devant l’oreille. Faites-y de petits cercles, bouche entrouverte.', tip: 'Demandez de desserrer les dents.', cam: FACE_MID, zones: [{ x: 66, y: 124, r: 9, mirror: true }], strokes: [{ kind: 'circle', x: 66, y: 124, r: 5, mirror: true, cycle: 2.2 }] },
      { title: 'Lobes des oreilles', seconds: 60, technique: 'pression', hands: 'Pouce et index', pressure: 1, text: 'Pincez délicatement les lobes, faites-les rouler puis étirez-les doucement vers le bas.', cam: FACE_MID, strokes: [{ kind: 'press', x: 52, y: 108, mirror: true, cycle: 2 }] },
      { title: 'Mains en coupe', seconds: 45, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Enveloppez les côtés du visage avec vos paumes, sans appuyer, puis retirez lentement les mains.', cam: FACE_FULL, strokes: [{ kind: 'hold', x: 60, y: 96, r: 16, mirror: true }] },
    ],
  },
  {
    id: 'suedois',
    name: 'Massage suédois du dos',
    short: 'Pétrissages, frictions et tapotements pour réveiller le dos.',
    category: 'tonique',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['dos', 'epaules'],
    level: 'Intermédiaire',
    position: 'Allongé sur le ventre, un coussin sous les chevilles. Vous êtes sur le côté.',
    intro:
      'Le massage suédois est la base de nombreux massages occidentaux. Il alterne cinq gestes : effleurage, pétrissage, friction, percussion et vibration, sur un rythme plus soutenu que le californien.',
    origin: 'Europe du Nord, XIXᵉ siècle',
    benefits: ['Réveille et tonifie', 'Assouplit le haut du dos', 'Fait découvrir les 5 gestes de base'],
    material: ['Huile végétale', 'Deux serviettes'],
    prep: ['Échauffez vos mains en les frottant.', 'Demandez à la personne de vous guider sur la pression.'],
    cautions: ['Les tapotements se font uniquement sur les muscles du haut du dos et des épaules, jamais sur la colonne ni sur les lombaires (zone des reins).'],
    steps: [
      { title: 'Effleurage d’ouverture', seconds: 90, technique: 'effleurage', hands: 'Paumes à plat', pressure: 2, text: 'Répartissez l’huile avec de grands effleurages, des lombaires vers les épaules.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 5 }] },
      { title: 'Pétrissage du haut du dos', seconds: 120, technique: 'petrissage', hands: 'Mains entières', pressure: 2, text: 'Saisissez, soulevez et roulez les muscles entre les omoplates et les épaules, une main après l’autre.', cam: BACK_UPPER, zones: [{ x: 80, y: 100, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 80, y: 100, r: 8, mirror: true, cycle: 1.4 }] },
      { title: 'Pétrissage des flancs', seconds: 90, technique: 'petrissage', hands: 'Mains entières', pressure: 2, text: 'Même geste sur les flancs, en tirant doucement le muscle vers la colonne.', cam: BACK_UPPER, zones: [{ x: 76, y: 168, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 76, y: 168, r: 8, mirror: true, cycle: 1.4 }] },
      { title: 'Frictions le long de la colonne', seconds: 120, technique: 'friction', hands: 'Pouces', pressure: 2, text: 'Pouces à côté de la colonne, petits cercles appuyés qui ne glissent pas. Remontez d’un cran tous les trois cercles.', tip: 'À côté des vertèbres, jamais dessus.', cam: BACK_UPPER, strokes: [{ kind: 'circle', x: 92, y: 104, r: 3.5, mirror: true, cycle: 1 }, { kind: 'circle', x: 92, y: 140, r: 3.5, mirror: true, cycle: 1 }, { kind: 'circle', x: 92, y: 176, r: 3.5, mirror: true, cycle: 1 }] },
      { title: 'Tapotements', seconds: 60, technique: 'percussion', hands: 'Tranche des mains, poignets souples', pressure: 2, text: 'Tapotez rapidement avec la tranche des mains, en alternance, sur les épaules et le haut du dos.', tip: 'Ni colonne, ni lombaires.', cam: BACK_UPPER, zones: [{ x: 78, y: 96, r: 14, mirror: true }], strokes: [{ kind: 'tap', x: 78, y: 92, mirror: true, cycle: 0.35 }, { kind: 'tap', x: 80, y: 118, mirror: true, cycle: 0.35 }] },
      { title: 'Vibrations', seconds: 45, technique: 'vibration', hands: 'Paume à plat', pressure: 1, text: 'Paume posée entre les omoplates, faites trembler finement la main pendant quelques secondes, puis déplacez-la.', cam: BACK_UPPER, strokes: [{ kind: 'vibrate', x: 100, y: 118, r: 16 }] },
      { title: 'Effleurage de fin', seconds: 75, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Revenez à de grands effleurages de plus en plus lents et légers.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 7 }] },
    ],
  },
  {
    id: 'nuque-trapezes',
    name: 'Nuque et trapèzes, assis',
    short: 'Huit minutes sur une chaise pour dénouer les épaules.',
    category: 'dos-nuque',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['nuque', 'epaules', 'tete'],
    level: 'Débutant',
    position: 'Assis sur une chaise, dos droit. Vous êtes debout derrière.',
    intro: 'Le massage idéal au bureau ou en fin de journée : il se fait habillé, à travers un t-shirt fin, ou sur peau nue.',
    benefits: ['Soulage les épaules crispées par l’écran', 'Sans huile ni préparation', 'Rapide'],
    material: ['Une chaise', 'Un t-shirt fin ou la peau nue'],
    prep: ['Réglez la hauteur pour garder votre dos droit.'],
    cautions: ['Jamais d’appui sur l’avant ni sur les côtés du cou.'],
    steps: [
      { title: 'Mains sur les épaules', seconds: 30, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Posez vos mains sur les épaules. Invitez la personne à les laisser tomber en expirant.', cam: BACK_NECK, strokes: [{ kind: 'hold', x: 74, y: 80, r: 12, mirror: true }] },
      { title: 'Pétrissage des trapèzes', seconds: 120, technique: 'petrissage', hands: 'Pouce et doigts', pressure: 2, text: 'Saisissez le haut des épaules entre le pouce, derrière, et les doigts, devant. Pressez, roulez, relâchez.', cam: BACK_NECK, zones: [{ x: 80, y: 76, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 80, y: 76, r: 7, mirror: true, cycle: 1.6 }] },
      { title: 'Le long de la nuque', seconds: 90, technique: 'effleurage', hands: 'Pouce et index', pressure: 1, text: 'Pouce et index de part et d’autre de la nuque, descendez de la base du crâne jusqu’aux épaules.', cam: BACK_NECK, strokes: [{ kind: 'glide', d: 'M95 50 C95 56 94 62 92 68', mirror: true, cycle: 2.5 }] },
      { title: 'Base du crâne', seconds: 75, technique: 'friction', hands: 'Bout des doigts', pressure: 1, text: 'Petits cercles lents dans les deux creux sous le crâne, de chaque côté de la nuque. Soutenez le front de l’autre main si besoin.', cam: BACK_NECK, zones: [{ x: 93, y: 50, r: 5, mirror: true }], strokes: [{ kind: 'circle', x: 93, y: 50, r: 3, mirror: true, cycle: 2 }] },
      { title: 'Le long des omoplates', seconds: 90, technique: 'effleurage', hands: 'Pouces', pressure: 2, text: 'Pouces entre la colonne et l’omoplate, remontez en biais vers la pointe de l’épaule.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M94 120 C88 104 84 92 80 80', mirror: true, cycle: 3 }] },
      { title: 'Des épaules aux bras', seconds: 60, technique: 'effleurage', hands: 'Paumes', pressure: 1, text: 'Glissez de la nuque vers les épaules, puis jusqu’aux coudes, comme pour chasser la tension vers le bas.', cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M96 66 C84 72 70 78 58 92 C55 110 53 130 52 150', mirror: true, cycle: 3.5 }] },
      { title: 'Relâchement', seconds: 45, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Mains posées sur les épaules, trois respirations lentes ensemble, puis retirez les mains.', cam: BACK_NECK, strokes: [{ kind: 'hold', x: 74, y: 80, r: 12, mirror: true }] },
    ],
  },
  {
    id: 'lombaires',
    name: 'Détente lombaire',
    short: 'Chaleur et gestes lents sur le bas du dos.',
    category: 'dos-nuque',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['lombaires', 'dos'],
    level: 'Débutant',
    position: 'Allongé sur le ventre, un coussin sous le ventre et un sous les chevilles. Vous êtes sur le côté.',
    intro: 'Le bas du dos supporte la position assise toute la journée. Des gestes lents et chauds le détendent, sans jamais appuyer sur la colonne.',
    benefits: ['Réchauffe et détend le bas du dos', 'Soulage la sensation de raideur'],
    material: ['Huile végétale', 'Deux coussins', 'Une serviette'],
    prep: ['Placez le coussin sous le ventre pour que le bas du dos ne se creuse pas.'],
    cautions: ['En cas de lumbago, de sciatique ou de douleur vive : pas de massage sans avis médical.', 'Pas de tapotement sur les lombaires.'],
    steps: [
      { title: 'Chaleur des mains', seconds: 45, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Frottez vos mains pour les chauffer, puis posez-les à plat sur le bas du dos. Restez immobile.', cam: BACK_LOWER, strokes: [{ kind: 'hold', x: 88, y: 188, r: 14, mirror: true }] },
      { title: 'Effleurages en éventail', seconds: 120, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Partez du bas de la colonne et ouvrez les mains vers les hanches, en éventail.', cam: BACK_LOWER, strokes: [{ kind: 'glide', d: 'M96 204 C92 194 84 186 74 182', mirror: true, cycle: 3 }] },
      { title: 'Pétrissage des flancs', seconds: 90, technique: 'petrissage', hands: 'Mains entières', pressure: 2, text: 'Saisissez la taille et roulez doucement le muscle vers la colonne, une main après l’autre.', cam: BACK_LOWER, zones: [{ x: 76, y: 178, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 76, y: 178, r: 7, mirror: true, cycle: 1.6 }] },
      { title: 'Pouces en éventail', seconds: 120, technique: 'friction', hands: 'Pouces', pressure: 2, text: 'Pouces à côté de la colonne, glissez en courtes lignes vers l’extérieur, en remontant d’un cran à chaque passage.', tip: 'Allégez au-dessus des côtes flottantes.', cam: BACK_LOWER, strokes: [{ kind: 'glide', d: 'M94 198 C90 196 84 196 78 194', mirror: true, cycle: 1.8 }, { kind: 'glide', d: 'M94 182 C90 180 84 180 78 178', mirror: true, cycle: 1.8 }] },
      { title: 'Cercles sur le haut des fesses', seconds: 75, technique: 'friction', hands: 'Paumes', pressure: 1, text: 'Paumes à plat juste sous la ceinture, larges cercles lents vers l’extérieur.', cam: BACK_LOWER, zones: [{ x: 86, y: 204, r: 12, mirror: true }], strokes: [{ kind: 'circle', x: 86, y: 204, r: 6, mirror: true, cycle: 3 }] },
      { title: 'Glissé jusqu’aux épaules', seconds: 75, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Pour finir, remontez lentement du bas du dos jusqu’aux épaules, puis redescendez par les flancs.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 7 }] },
    ],
  },
  {
    id: 'recuperation-jambes',
    name: 'Récupération des jambes',
    short: 'Mollets et cuisses détendus après le sport.',
    category: 'sportif',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['jambes', 'pieds'],
    level: 'Intermédiaire',
    position: 'Allongé sur le ventre, un coussin sous les chevilles. Massez une jambe, puis l’autre.',
    intro:
      'Après l’effort, un massage doux aide surtout à se sentir détendu. Les études ne montrent pas d’effet net sur l’élimination de l’acide lactique ni sur la force : c’est un moment de confort, pas un traitement.',
    benefits: ['Sensation de jambes légères', 'Moment de retour au calme', 'Repère les zones tendues'],
    material: ['Huile ou crème de massage', 'Une serviette', 'Un coussin'],
    prep: ['Attendez d’avoir récupéré : douche, hydratation, respiration calme.', 'Les gestes remontent toujours de la cheville vers le genou, puis du genou vers la cuisse.'],
    cautions: [
      'Pas de massage sur une douleur vive, une crampe en cours ou une suspicion de claquage : voyez un kinésithérapeute.',
      'Jamais d’appui dans le creux derrière le genou.',
      'Mollet chaud, gonflé et douloureux : consultez sans attendre.',
    ],
    steps: [
      { title: 'Effleurages remontants', seconds: 120, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Huilez la jambe en remontant de la cheville au genou, puis du genou vers le haut de la cuisse. Contournez le creux du genou.', cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M86 366 C84 344 82 326 82 310', mirror: true, cycle: 3 }, { kind: 'glide', d: 'M82 292 C80 280 80 270 82 262', mirror: true, cycle: 3 }] },
      { title: 'Pétrissage des mollets', seconds: 150, technique: 'petrissage', hands: 'Mains entières', pressure: 2, text: 'Saisissez le mollet à pleines mains, soulevez et roulez le muscle, en remontant lentement vers le genou.', cam: BACK_LEGS, zones: [{ x: 84, y: 330, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 84, y: 330, r: 7, mirror: true, cycle: 1.5 }] },
      { title: 'Pouces sur le mollet', seconds: 120, technique: 'effleurage', hands: 'Pouces', pressure: 2, text: 'Pouces côte à côte au milieu du mollet, remontez du talon vers le genou en écartant légèrement les pouces.', tip: 'Arrêtez-vous quatre doigts sous le creux du genou.', cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M87 362 C85 346 84 330 84 314', mirror: true, cycle: 3 }] },
      { title: 'Arrière des cuisses', seconds: 150, technique: 'petrissage', hands: 'Mains entières', pressure: 2, text: 'Pétrissez l’arrière de la cuisse, du dessus du genou vers le haut, en gardant une pression confortable.', cam: BACK_LEGS, zones: [{ x: 82, y: 278, r: 13, mirror: true }], strokes: [{ kind: 'knead', x: 82, y: 278, r: 8, mirror: true, cycle: 1.5 }] },
      { title: 'Secouements', seconds: 60, technique: 'vibration', hands: 'Mains en coupe', pressure: 1, text: 'Mollet posé dans vos mains, secouez-le doucement de droite à gauche pour relâcher le muscle.', cam: BACK_LEGS, strokes: [{ kind: 'vibrate', x: 84, y: 332, r: 12, mirror: true }] },
      { title: 'Effleurages de fin', seconds: 90, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Revenez aux grands effleurages remontants, de plus en plus lents.', cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M86 366 C84 344 82 326 82 310', mirror: true, cycle: 4 }, { kind: 'glide', d: 'M82 292 C80 280 80 270 82 262', mirror: true, cycle: 4 }] },
    ],
  },
  {
    id: 'epaules-bras-sport',
    name: 'Épaules et bras du sportif',
    short: 'Après la muscu, la natation ou le tennis.',
    category: 'sportif',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['bras', 'epaules'],
    level: 'Débutant',
    position: 'Allongé sur le ventre, bras le long du corps. Vous êtes sur le côté.',
    intro: 'Les épaules et les bras travaillent beaucoup dans les sports de raquette, de lancer ou de nage. Ce massage enchaîne effleurages et pétrissages, de l’épaule à la main.',
    benefits: ['Détend deltoïdes et bras', 'Assouplit les avant-bras et les mains'],
    material: ['Huile ou crème de massage', 'Une serviette'],
    prep: ['Massez un bras, puis l’autre, avec le même temps de chaque côté.'],
    cautions: ['Pas de massage sur une épaule douloureuse ou récemment luxée.', 'Pas d’appui dans le creux du coude.'],
    steps: [
      { title: 'De l’épaule à la main', seconds: 90, technique: 'effleurage', hands: 'Paumes', pressure: 1, text: 'Glissez de la base de la nuque vers l’épaule, puis le long du bras jusqu’au poignet.', cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M96 66 C80 72 64 78 54 92 C51 120 50 160 50 200', mirror: true, cycle: 4 }] },
      { title: 'Pétrissage des épaules', seconds: 120, technique: 'petrissage', hands: 'Mains entières', pressure: 2, text: 'Saisissez le galbe de l’épaule et roulez le muscle entre vos doigts et votre paume.', cam: BACK_ARMS, zones: [{ x: 56, y: 96, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 56, y: 96, r: 7, mirror: true, cycle: 1.5 }] },
      { title: 'Pétrissage du bras', seconds: 120, technique: 'petrissage', hands: 'Mains entières', pressure: 2, text: 'Même geste le long du bras, de l’épaule vers le coude.', cam: BACK_ARMS, zones: [{ x: 52, y: 130, r: 11, mirror: true }], strokes: [{ kind: 'knead', x: 52, y: 130, r: 6, mirror: true, cycle: 1.5 }] },
      { title: 'Avant-bras aux pouces', seconds: 90, technique: 'effleurage', hands: 'Pouces', pressure: 2, text: 'Pouces côte à côte, remontez du poignet vers le coude en écartant légèrement les pouces.', cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M48 202 C49 188 50 174 51 162', mirror: true, cycle: 2.5 }] },
      { title: 'Paume et doigts', seconds: 75, technique: 'friction', hands: 'Pouces', pressure: 1, text: 'Petits cercles dans la paume, puis étirez doucement chaque doigt.', cam: BACK_ARMS, zones: [{ x: 48, y: 216, r: 8, mirror: true }], strokes: [{ kind: 'circle', x: 48, y: 214, r: 3.5, mirror: true, cycle: 1.4 }] },
      { title: 'Retour vers l’épaule', seconds: 75, technique: 'effleurage', hands: 'Paumes', pressure: 1, text: 'Remontez de la main vers l’épaule et la nuque, en enveloppant le bras.', cam: BACK_ARMS, strokes: [{ kind: 'glide', d: 'M50 200 C50 160 51 120 54 92 C64 78 80 72 96 66', mirror: true, cycle: 4 }] },
    ],
  },
  {
    id: 'abhyanga',
    name: 'Abhyanga',
    short: 'Le massage ayurvédique à l’huile tiède.',
    category: 'traditions',
    audience: ['elle', 'lui'],
    figure: 'back',
    bodyZones: ['dos', 'bras', 'jambes', 'pieds'],
    level: 'Intermédiaire',
    position: 'Allongé sur le ventre, sur une vieille serviette (l’huile tache). Vous êtes sur le côté.',
    intro:
      'Pratique quotidienne de l’ayurvéda, la médecine traditionnelle indienne. L’huile, tiédie, est appliquée généreusement : mouvements longs sur les membres, cercles sur les articulations.',
    origin: 'Inde',
    benefits: ['Nourrit la peau', 'Sensation d’enveloppement et de chaleur', 'Rituel apaisant'],
    material: ['Huile de sésame (ou de coco l’été), tiédie au bain-marie', 'Vieilles serviettes', 'Un plaid'],
    prep: ['Tiédissez l’huile au bain-marie, puis vérifiez sa température sur votre poignet.', 'Gardez la personne au chaud : découvrez seulement la zone massée.'],
    cautions: ['Pas juste après un repas copieux.', 'Testez l’huile sur une petite zone en cas de peau réactive ou d’allergie.'],
    warnings: ['Avis médical pendant la grossesse'],
    steps: [
      { title: 'Huile tiède sur le dos', seconds: 60, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Versez l’huile tiède dans vos mains, posez-les au bas du dos, puis répartissez l’huile en remontant.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: 'M94 200 C94 160 94 120 94 84', mirror: true, cycle: 5 }] },
      { title: 'Longs mouvements sur le dos', seconds: 120, technique: 'effleurage', hands: 'Paumes à plat', pressure: 2, text: 'De grands mouvements de haut en bas, des épaules aux hanches et retour, sans jamais quitter la peau.', cam: BACK_UPPER, strokes: [{ kind: 'glide', d: BACK_LOOP, mirror: true, cycle: 5 }] },
      { title: 'Cercles sur les épaules', seconds: 90, technique: 'friction', hands: 'Paumes', pressure: 2, text: 'Faites des cercles autour de chaque articulation de l’épaule, paume bien huilée.', cam: BACK_ARMS, zones: [{ x: 58, y: 90, r: 11, mirror: true }], strokes: [{ kind: 'circle', x: 58, y: 90, r: 7, mirror: true, cycle: 2 }] },
      { title: 'Bras : longs et circulaires', seconds: 120, technique: 'effleurage', hands: 'Mains entières', pressure: 2, text: 'Allers-retours le long du bras, puis cercles autour du coude et du poignet.', cam: BACK_ARMS, zones: [{ x: 51, y: 158, r: 8, mirror: true }, { x: 49, y: 204, r: 7, mirror: true }], strokes: [{ kind: 'glide', d: 'M54 96 C52 130 51 170 49 204', mirror: true, cycle: 3 }, { kind: 'circle', x: 51, y: 158, r: 4, mirror: true, cycle: 1.6 }] },
      { title: 'Jambes : longs mouvements', seconds: 150, technique: 'effleurage', hands: 'Mains entières', pressure: 2, text: 'Allers-retours de la cheville au haut de la cuisse, en contournant le creux du genou.', cam: BACK_LEGS, strokes: [{ kind: 'glide', d: 'M86 366 C84 344 82 326 82 310', mirror: true, cycle: 3 }, { kind: 'glide', d: 'M82 292 C80 280 80 270 82 262', mirror: true, cycle: 3 }] },
      { title: 'Cercles aux chevilles', seconds: 90, technique: 'friction', hands: 'Bout des doigts', pressure: 1, text: 'Petits cercles autour des chevilles, puis faites glisser l’huile sous la plante des pieds.', cam: BACK_LEGS, zones: [{ x: 86, y: 364, r: 8, mirror: true }], strokes: [{ kind: 'circle', x: 86, y: 364, r: 4.5, mirror: true, cycle: 1.6 }] },
      { title: 'Repos', seconds: 60, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Couvrez la personne d’un plaid. L’huile peut agir 5 à 15 minutes avant une douche tiède.', cam: BACK_FULL, strokes: [{ kind: 'hold', x: 100, y: 120, r: 18 }] },
    ],
  },
  {
    id: 'reflexologie-douce',
    name: 'Massage des pieds, inspiré de la réflexologie',
    short: 'Pouces, voûte, orteils : une détente qui part des pieds.',
    category: 'traditions',
    audience: ['elle', 'lui'],
    figure: 'soles',
    bodyZones: ['pieds'],
    level: 'Débutant',
    position: 'Allongé sur le dos, les pieds sur un coussin. Vous êtes assis face aux pieds.',
    intro:
      'La réflexologie associe des zones du pied à d’autres parties du corps. Ce massage en reprend les gestes pour la détente uniquement : il ne prétend rien soigner.',
    benefits: ['Détente générale', 'Pieds légers en fin de journée'],
    material: ['Une crème ou une huile légère', 'Une serviette', 'Un coussin'],
    prep: ['Pieds propres, ou passez une serviette tiède.', 'Tenez toujours le pied d’une main pendant que l’autre travaille.'],
    cautions: ['Pas sur une verrue, une mycose, une plaie ou une zone douloureuse.', 'Diabète : pieds fragiles, douceur et avis médical.'],
    warnings: ['Avis d’un professionnel pendant la grossesse'],
    steps: [
      { title: 'Accueillir les pieds', seconds: 45, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Enveloppez chaque pied entre vos paumes, sans bouger, pour le réchauffer.', cam: SOLES_FULL, strokes: [{ kind: 'hold', x: 63, y: 130, r: 22, mirror: true }] },
      { title: 'Effleurages de la plante', seconds: 90, technique: 'effleurage', hands: 'Paume', pressure: 1, text: 'Répartissez la crème en glissant du talon vers les orteils.', cam: SOLES_FULL, strokes: [{ kind: 'glide', d: 'M63 206 C62 170 62 120 66 74', mirror: true, cycle: 3 }] },
      { title: 'Arche intérieure', seconds: 120, technique: 'effleurage', hands: 'Pouce', pressure: 2, text: 'Pouce le long du bord intérieur du pied, remontez à petits pas du talon jusqu’au gros orteil.', cam: SOLES_FULL, strokes: [{ kind: 'glide', d: 'M79 196 C78 170 76 140 80 110 C83 90 84 72 82 50', mirror: true, cycle: 4 }] },
      { title: 'Sous la base des orteils', seconds: 90, technique: 'pression', hands: 'Pouce', pressure: 2, text: 'Trouvez le petit creux au centre de la plante, juste sous le coussinet. Appuyez 5 secondes en expirant, relâchez.', cam: SOLES_FULL, zones: [{ x: 68, y: 96, r: 8, mirror: true }], strokes: [{ kind: 'press', x: 68, y: 96, mirror: true, cycle: 5 }] },
      { title: 'Orteils un par un', seconds: 120, technique: 'friction', hands: 'Pouce et index', pressure: 1, text: 'Faites rouler chaque orteil entre le pouce et l’index, du plus gros au plus petit, puis tirez-le très doucement.', cam: SOLES_TOES, strokes: [{ kind: 'circle', x: 80, y: 30, r: 3, mirror: true, cycle: 1.2 }, { kind: 'circle', x: 66, y: 25, r: 2.5, mirror: true, cycle: 1.2 }, { kind: 'circle', x: 56, y: 28, r: 2.2, mirror: true, cycle: 1.2 }, { kind: 'circle', x: 48, y: 34, r: 2, mirror: true, cycle: 1.2 }, { kind: 'circle', x: 41.5, y: 42, r: 1.8, mirror: true, cycle: 1.2 }] },
      { title: 'Talon', seconds: 75, technique: 'petrissage', hands: 'Doigts', pressure: 2, text: 'Pétrissez le talon à pleins doigts, comme pour l’assouplir.', cam: SOLES_HEEL, zones: [{ x: 63, y: 200, r: 14, mirror: true }], strokes: [{ kind: 'knead', x: 63, y: 200, r: 8, mirror: true, cycle: 1.6 }] },
      { title: 'Pieds enveloppés', seconds: 45, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Enveloppez de nouveau les pieds, puis couvrez-les d’une serviette.', cam: SOLES_FULL, strokes: [{ kind: 'hold', x: 63, y: 130, r: 22, mirror: true }] },
    ],
  },
  {
    id: 'bebe-ventre',
    name: 'Bébé : ventre et confort digestif',
    short: 'Cercles, « I Love U » et pédalage pour les petits ventres.',
    category: 'bebe',
    audience: ['bebe'],
    figure: 'baby',
    bodyZones: ['b-ventre', 'b-jambes'],
    level: 'Débutant',
    position: 'Bébé allongé sur le dos, sur une serviette chaude. Vous êtes face à lui, à sa hauteur.',
    intro:
      'Des gestes lents dans le sens des aiguilles d’une montre, qui suivent le trajet de l’intestin. Ce moment calme peut aider bébé à évacuer les gaz ; il ne remplace pas un avis médical.',
    benefits: ['Moment de complicité', 'Peut soulager les gaz et les ballonnements'],
    material: ['Huile végétale neutre, sans parfum (tournesol, par exemple)', 'Une serviette chaude', 'Une couche propre à portée de main'],
    prep: [
      'Attendez que le cordon soit tombé et que le nombril soit cicatrisé.',
      'Massez à distance des repas, au moins 30 minutes après.',
      'Pièce chaude, mains chaudes, aucune huile essentielle.',
    ],
    cautions: [
      'Arrêtez si bébé pleure ou se crispe : vous réessaierez plus tard.',
      'Consultez si les pleurs durent, en cas de fièvre, de vomissements ou si le ventre est dur et gonflé.',
    ],
    warnings: ['Nombril cicatrisé', 'Sans huile essentielle'],
    steps: [
      { title: 'Demander la permission', seconds: 30, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Frottez vos mains huilées, posez-les doucement sur son ventre. Regardez-le, parlez-lui.', cam: BABY_FULL, strokes: [{ kind: 'hold', x: 100, y: 166, r: 20 }] },
      { title: 'Cercles dans le sens horaire', seconds: 90, technique: 'effleurage', hands: 'Paume à plat', pressure: 1, text: 'Paume à plat, dessinez de grands cercles autour du nombril, dans le sens des aiguilles d’une montre.', tip: 'Ce sens suit le trajet de l’intestin.', cam: BABY_BELLY, zones: [{ x: 100, y: 168, r: 22 }], strokes: [{ kind: 'circle', x: 100, y: 168, r: 16, cycle: 3.5 }] },
      { title: 'Le « I Love U »', seconds: 120, technique: 'effleurage', hands: 'Bout des doigts', pressure: 1, text: 'Tracez un U à l’envers : remontez le long de son côté droit, traversez sous les côtes, redescendez le long de son côté gauche.', tip: 'Sur l’écran, son côté droit est à votre gauche.', cam: BABY_BELLY, strokes: [{ kind: 'glide', d: 'M82 190 C82 166 82 152 88 150 C96 148 104 148 112 150 C118 152 118 166 118 190', cycle: 4 }] },
      { title: 'Pédalage', seconds: 90, technique: 'mobilisation', hands: 'Mains autour des chevilles', pressure: 1, text: 'Tenez ses chevilles et ramenez doucement un genou vers le ventre, puis l’autre, comme à vélo. 5 à 10 fois.', cam: BABY_LEGS, zones: [{ x: 66, y: 236, r: 12, mirror: true }], strokes: [{ kind: 'knead', x: 66, y: 236, r: 6, mirror: true, cycle: 2 }] },
      { title: 'Genoux vers le ventre', seconds: 60, technique: 'mobilisation', hands: 'Mains sous les genoux', pressure: 1, text: 'Ramenez les deux genoux ensemble vers le ventre, tenez 5 secondes, relâchez. Sans forcer.', cam: BABY_FULL, strokes: [{ kind: 'glide', d: 'M66 240 C74 224 84 206 92 192', mirror: true, cycle: 5 }] },
      { title: 'Cercles de fin', seconds: 45, technique: 'effleurage', hands: 'Paume à plat', pressure: 1, text: 'Revenez à quelques grands cercles lents, puis gardez la main posée un instant.', cam: BABY_BELLY, strokes: [{ kind: 'circle', x: 100, y: 168, r: 16, cycle: 4 }] },
    ],
  },
  {
    id: 'bebe-coucher',
    name: 'Bébé : rituel du coucher',
    short: 'Torse, membres et visage pour un endormissement serein.',
    category: 'bebe',
    audience: ['bebe'],
    figure: 'baby',
    bodyZones: ['b-torse', 'b-jambes', 'b-pieds', 'b-bras', 'b-visage'],
    level: 'Débutant',
    position: 'Bébé allongé sur le dos, sur une serviette chaude. Vous êtes face à lui, à sa hauteur.',
    intro: 'Un enchaînement court et régulier, à refaire chaque soir au même moment : bébé apprend à y reconnaître le signal du coucher.',
    benefits: ['Rituel rassurant avant le sommeil', 'Contact peau à peau'],
    material: ['Huile végétale neutre, sans parfum', 'Une serviette chaude', 'Son pyjama, prêt'],
    prep: ['Nombril cicatrisé, à distance des repas.', 'Pièce chaude, lumière douce, téléphone en silencieux.', 'Pas de massage pendant 48 h à l’endroit d’un vaccin.'],
    cautions: ['Arrêtez s’il pleure ou détourne le regard : il vous dit stop.', 'Pas de massage s’il a de la fièvre ou s’il est malade.'],
    warnings: ['Nombril cicatrisé', 'Sans huile essentielle'],
    steps: [
      { title: 'Contact et regard', seconds: 30, technique: 'contact', hands: 'Paumes', pressure: 1, text: 'Posez vos mains huilées sur son torse. Regardez-le et annoncez-lui le massage.', cam: BABY_FULL, strokes: [{ kind: 'hold', x: 100, y: 128, r: 20 }] },
      { title: 'Livre ouvert', seconds: 60, technique: 'effleurage', hands: 'Paumes à plat', pressure: 1, text: 'Mains jointes au centre du torse, ouvrez-les vers les épaules comme on ouvre un livre.', cam: BABY_ARMS, strokes: [{ kind: 'glide', d: 'M100 124 C92 118 82 114 72 116', mirror: true, cycle: 2.5 }] },
      { title: 'Jambes : traite indienne', seconds: 90, technique: 'effleurage', hands: 'Mains en anneau', pressure: 1, text: 'Entourez sa cuisse de vos mains et glissez jusqu’au pied, une main après l’autre.', cam: BABY_LEGS, strokes: [{ kind: 'glide', d: 'M86 202 C76 214 64 228 60 248 C60 258 62 266 66 272', mirror: true, cycle: 2.5 }] },
      { title: 'Plante des pieds', seconds: 75, technique: 'friction', hands: 'Pouces', pressure: 1, text: 'Pouces sous la plante, petits cercles du talon vers les orteils.', cam: BABY_LEGS, zones: [{ x: 66, y: 274, r: 8, mirror: true }], strokes: [{ kind: 'circle', x: 66, y: 274, r: 3, mirror: true, cycle: 1.4 }] },
      { title: 'Petits orteils', seconds: 45, technique: 'pression', hands: 'Pouce et index', pressure: 1, text: 'Faites rouler chaque orteil, très délicatement.', cam: BABY_LEGS, strokes: [{ kind: 'press', x: 66, y: 280, mirror: true, cycle: 1.2 }] },
      { title: 'Bras : traite indienne', seconds: 75, technique: 'effleurage', hands: 'Mains en anneau', pressure: 1, text: 'Même geste sur les bras, de l’épaule jusqu’à la main.', cam: BABY_ARMS, strokes: [{ kind: 'glide', d: 'M74 116 C62 126 50 142 44 160', mirror: true, cycle: 2.5 }] },
      { title: 'Ouvrir les mains', seconds: 45, technique: 'friction', hands: 'Pouces', pressure: 1, text: 'Ouvrez doucement ses petits poings et faites de petits cercles dans la paume.', cam: BABY_ARMS, zones: [{ x: 44, y: 166, r: 8, mirror: true }], strokes: [{ kind: 'circle', x: 44, y: 166, r: 3, mirror: true, cycle: 1.4 }] },
      { title: 'Front et sourire', seconds: 45, technique: 'effleurage', hands: 'Pouces', pressure: 1, text: 'Pouces au milieu du front, glissez doucement vers les tempes. Puis dessinez un sourire au-dessus de sa bouche, du centre vers les joues.', tip: 'Évitez les yeux et ne mettez presque pas d’huile sur le visage.', cam: BABY_FACE, strokes: [{ kind: 'glide', d: 'M97 46 C90 44 82 46 74 52', mirror: true, cycle: 2.5 }, { kind: 'glide', d: 'M97 80 C92 82 86 82 81 78', mirror: true, cycle: 2.5 }] },
      { title: 'Caresse de fin', seconds: 45, technique: 'effleurage', hands: 'Paumes', pressure: 1, text: 'De grandes caresses des épaules jusqu’aux pieds, puis enfilez-lui son pyjama.', cam: BABY_FULL, strokes: [{ kind: 'glide', d: 'M80 112 C76 150 76 190 70 230 C66 250 66 262 66 272', mirror: true, cycle: 4 }] },
    ],
  },
];

export const massageById = (id: string) => MASSAGES.find((m) => m.id === id);

export const totalSeconds = (m: Massage) => m.steps.reduce((sum, s) => sum + s.seconds, 0);

/** « 15 min », « 7 min 15 ». */
export function durationLabel(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m} min ${String(s).padStart(2, '0')}` : `${m} min`;
}

/** Étape qui illustre le mieux le massage (vignettes, fiche) : la première qui montre des zones. */
export const previewStep = (m: Massage) => m.steps.find((s) => s.zones?.length) ?? m.steps[1] ?? m.steps[0];

/** Étape animée en tête de fiche : la première qui contient un glissé, sinon l'étape d'aperçu. */
export const heroStep = (m: Massage) => m.steps.find((s) => s.strokes?.some((k) => k.kind === 'glide')) ?? previewStep(m);
