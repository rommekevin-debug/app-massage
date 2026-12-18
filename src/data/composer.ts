import { G, type Geste } from './gestes';
import { withTempo } from './rythmes';
import { zoneLabel } from './catalog';
import type { BodyZoneId, CategoryId, FigureKind, Level, Massage, Step, TechniqueId } from './types';

/*
 * Composeur : construit un protocole à partir de la durée, des zones et de l'intensité choisies.
 * Ce n'est pas un tirage au hasard : le moteur applique les règles des protocoles publiés (voir SOURCES) :
 * - on ouvre par une prise de contact et des effleurages, on va du superficiel au profond, on termine
 *   par des effleurages plus lents puis des mains posées ;
 * - le temps est réparti entre les zones selon leur surface (les jambes, deux membres, en prennent le plus) ;
 * - chaque technique dure de 30 s à 2 min, sans jamais répéter deux fois de suite le même geste ;
 * - l'intensité choisit les techniques, la pression et le tempo (gestes lents : apaisants ; vifs : stimulants).
 * La variante (`seed`) change le choix et l'ordre des techniques, jamais ces règles.
 */

export type Intensity = 'doux' | 'equilibre' | 'tonique' | 'profond';

export interface ComposeParams {
  minutes: number;
  zones: BodyZoneId[];
  intensity: Intensity;
  seed: number;
}

export const COMPOSE_ID = 'compose';
export const DURATIONS = [10, 15, 20, 30, 45, 60, 75, 90];

export const INTENSITIES: { id: Intensity; label: string; blurb: string; tempo: number; pass: number }[] = [
  { id: 'doux', label: 'Doux', blurb: 'Gestes lents et légers, pour se détendre ou s’endormir.', tempo: 1.25, pass: 80 },
  { id: 'equilibre', label: 'Équilibré', blurb: 'Le classique suédois : effleurages, pétrissages, frictions.', tempo: 1, pass: 70 },
  { id: 'tonique', label: 'Tonique', blurb: 'Rythme vif, tapotements et secouements, pour se réveiller.', tempo: 0.8, pass: 55 },
  { id: 'profond', label: 'Profond', blurb: 'Gestes lents et appuyés, pressions tenues, pour dénouer.', tempo: 1.3, pass: 85 },
];
const intensityOf = (id: Intensity) => INTENSITIES.find((i) => i.id === id)!;

type Pressure = 1 | 2 | 3;
type Role = 'ouverture' | 'travail' | 'fin';

interface Module {
  title: string;
  role: Role;
  technique: TechniqueId;
  hands: string;
  text: string;
  geste: Geste;
  /** Pression pour chaque intensité où le geste a sa place. */
  p: Partial<Record<Intensity, Pressure>>;
  /** Durée d'un passage, en secondes. */
  s: readonly [number, number];
  /** 1 : superficiel, 2 : intermédiaire, 3 : profond. Percussions et secouements (4) viennent en fin de zone. */
  depth: 1 | 2 | 3 | 4;
}

const ALL: Module['p'] = { doux: 1, equilibre: 2, tonique: 2, profond: 2 };
const LIGHT: Module['p'] = { doux: 1, equilibre: 1, tonique: 1, profond: 1 };

const m = (title: string, role: Role, technique: TechniqueId, hands: string, geste: Geste, p: Module['p'], s: Module['s'], depth: Module['depth'], text: string): Module => ({
  title,
  role,
  technique,
  hands,
  geste,
  p,
  s,
  depth,
  text,
});

/** Bibliothèque de gestes par zone. Toutes les consignes se suffisent à elles-mêmes. */
const LIB: Record<BodyZoneId, Module[]> = {
  nuque: [
    m('Effleurage de la nuque', 'ouverture', 'effleurage', 'Paumes et doigts', G.nuqueGlisse, ALL, [30, 75], 1, 'Mains à plat, glissez de la base du crâne jusqu’aux épaules, une main après l’autre, sans appuyer sur les vertèbres.'),
    m('Pétrissage de la nuque', 'travail', 'petrissage', 'Pouce et doigts', G.nuquePince, { doux: 1, equilibre: 2, tonique: 2, profond: 2 }, [40, 90], 2, 'Saisissez doucement les muscles de la nuque entre le pouce et les doigts, soulevez, relâchez, en descendant vers les épaules.'),
    m('Base du crâne', 'travail', 'friction', 'Bout des doigts', G.baseCrane, ALL, [40, 90], 2, 'Petits cercles lents dans les deux creux sous le crâne, de chaque côté de la nuque. La peau bouge avec les doigts.'),
    m('Pressions le long de la nuque', 'travail', 'acupression', 'Pouces', G.nuquePressions, { doux: 1, equilibre: 2, profond: 3 }, [40, 90], 3, 'Pouces à un doigt de la colonne, appuyez quelques secondes à chaque étage de la nuque, puis relâchez lentement. Jamais sur les vertèbres.'),
    m('Lissage de la nuque', 'fin', 'effleurage', 'Bout des doigts', { ...G.nuqueGlisse, strokes: withTempo(G.nuqueGlisse.strokes, 'effleurage', 1.4) }, LIGHT, [30, 60], 1, 'Lissez la nuque de haut en bas, de plus en plus lentement, du bout des doigts.'),
  ],
  epaules: [
    m('Effleurage des trapèzes', 'ouverture', 'effleurage', 'Paumes à plat', G.trapezesGlisse, ALL, [30, 90], 1, 'Glissez de la base de la nuque vers la pointe des épaules, paumes bien à plat, une main après l’autre.'),
    m('Pétrissage des trapèzes', 'travail', 'petrissage', 'Pouce et doigts', G.trapezesPetrissage, { doux: 1, equilibre: 2, tonique: 2, profond: 3 }, [45, 120], 2, 'Saisissez le haut de l’épaule entre le pouce et les doigts, soulevez le muscle et roulez-le doucement, sans pincer la peau.'),
    m('Paumes sur les épaules', 'travail', 'pression', 'Paumes', G.epaulesPaumes, { doux: 1, equilibre: 2, profond: 2 }, [40, 90], 2, 'Posez les paumes sur le haut des épaules et appuyez vers les pieds, le temps d’une expiration, puis relâchez.'),
    m('Bord des omoplates', 'travail', 'effleurage', 'Pouces', G.omoplateBord, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Suivez le bord intérieur de chaque omoplate avec le pouce, du bas vers le haut, en glissant lentement.'),
    m('Point du trapèze', 'travail', 'acupression', 'Pouces', G.trapezePoint, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Au sommet de l’épaule, à mi-chemin entre la nuque et la pointe, appuyez avec le pouce 5 à 8 secondes, puis relâchez lentement. Recommencez.'),
    m('Coin de l’omoplate', 'travail', 'acupression', 'Pouces', G.angulairePoint, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Repérez le coin supérieur de l’omoplate, près de la nuque. Appuyez avec le pouce, tenez, relâchez. Restez sous le seuil de la douleur.'),
    m('Tapotements des épaules', 'travail', 'percussion', 'Tranche des mains', G.epaulesTapotements, { tonique: 2 }, [30, 60], 4, 'Poignets souples, frappez légèrement le haut des épaules avec la tranche des mains, en alternance, vite et sans appuyer.'),
    m('Lissage des épaules', 'fin', 'effleurage', 'Paumes à plat', G.trapezesGlisseLent, LIGHT, [30, 75], 1, 'Reprenez le glissé de la nuque vers les épaules, très lentement, en allégeant à chaque passage.'),
  ],
  dos: [
    m('Grands effleurages du dos', 'ouverture', 'effleurage', 'Paumes à plat', G.dosVague, ALL, [45, 120], 1, 'Remontez de chaque côté de la colonne jusqu’aux épaules, ouvrez vers les épaules, redescendez par les flancs. Appuyé à la montée, léger au retour.'),
    m('Glissés en diagonale', 'travail', 'effleurage', 'Paumes à plat', G.dosDiagonale, { doux: 1, equilibre: 2 }, [40, 90], 1, 'Glissez en diagonale, de la hanche vers l’épaule opposée, en alternant les mains, comme des vagues qui se croisent.'),
    m('Cercles autour des omoplates', 'travail', 'friction', 'Bout des doigts', G.omoplatesCercles, { doux: 1, equilibre: 2, tonique: 2 }, [40, 90], 2, 'Dessinez des cercles autour de chaque omoplate, en suivant son bord intérieur.'),
    m('Pétrissage du haut du dos', 'travail', 'petrissage', 'Mains entières', G.dosPetrissage, { doux: 1, equilibre: 2, tonique: 2, profond: 3 }, [45, 120], 2, 'Saisissez le muscle entre la paume et les doigts, soulevez-le, puis relâchez en alternant les mains, comme une pâte.'),
    m('Pétrissage des flancs', 'travail', 'petrissage', 'Mains entières', G.flancsPetrissage, { equilibre: 2, tonique: 2 }, [40, 90], 2, 'Sur les côtés de la taille, saisissez et relâchez le muscle en alternant les mains.'),
    m('Palper-rouler', 'travail', 'palper-rouler', 'Pouces et doigts', G.dosPalperRouler, { equilibre: 2, tonique: 2 }, [40, 90], 2, 'Pincez un pli de peau entre pouces et doigts et faites-le rouler en remontant le long du dos. S’il est douloureux, allégez.'),
    m('Pouces le long de la colonne', 'travail', 'effleurage', 'Pouces', G.colonneRemontee, { doux: 1, equilibre: 2, profond: 3 }, [40, 90], 3, 'Pouces à deux doigts de la colonne, remontez lentement du bas du dos jusqu’entre les omoplates. Jamais sur les vertèbres.'),
    m('Pressions le long de la colonne', 'travail', 'acupression', 'Pouces', G.colonnePouces1, { equilibre: 2, profond: 3 }, [45, 120], 3, 'De part et d’autre de la colonne, appuyez avec les pouces en expirant avec la personne, tenez 3 à 5 secondes, relâchez, descendez d’un cran.'),
    m('Avant-bras le long du dos', 'travail', 'glisse-profond', 'Avant-bras', G.colonneAvantBras, { profond: 3 }, [45, 120], 3, 'Posez l’avant-bras à côté de la colonne et glissez très lentement vers le bas du dos, en laissant le poids de votre corps faire le travail.'),
    m('Roulement du dos', 'travail', 'roulement', 'Poing souple', G.dosRoulement, { tonique: 2, profond: 2 }, [40, 90], 2, 'Poing souple, faites rouler le dos de la main d’avant en arrière sur les muscles, de part et d’autre de la colonne.'),
    m('Vibrations du dos', 'travail', 'vibration', 'Paume à plat', G.dosVibration, { doux: 1, tonique: 2 }, [30, 60], 4, 'Main à plat au milieu du dos, faites-la trembler finement, sans la déplacer, puis glissez un peu plus bas.'),
    m('Tapotements du dos', 'travail', 'percussion', 'Tranche des mains', G.dosTapotements, { tonique: 2 }, [30, 60], 4, 'Tranche des mains, poignets relâchés, tapotez vite et légèrement les muscles autour des omoplates. Jamais sur la colonne ni sur les reins.'),
    m('Effleurages lents du dos', 'fin', 'effleurage', 'Paumes à plat', G.dosVagueLente, LIGHT, [40, 90], 1, 'Reprenez le grand tour du dos, de plus en plus lentement et légèrement.'),
  ],
  lombaires: [
    m('Effleurage des lombaires', 'ouverture', 'effleurage', 'Paumes à plat', G.lombairesEffleurage, ALL, [30, 75], 1, 'Mains à plat, remontez de chaque côté de la colonne, ouvrez vers la taille et revenez en enveloppant le bas du dos.'),
    m('Cercles sur les lombaires', 'travail', 'friction', 'Paumes', G.lombairesCercles, { doux: 1, equilibre: 2, tonique: 2 }, [40, 90], 2, 'Paumes de part et d’autre de la colonne, faites de larges cercles sur le bas du dos.'),
    m('Frottement du bas du dos', 'travail', 'friction', 'Tranche des mains', G.dosFrottement, { equilibre: 2, tonique: 2 }, [30, 60], 2, 'Frottez vivement le bas du dos d’un côté à l’autre avec la tranche de la main, jusqu’à sentir la chaleur.'),
    m('Paumes sur les lombaires', 'travail', 'pression', 'Paumes', G.lombairesPaumes, { doux: 1, equilibre: 2, profond: 2 }, [40, 90], 2, 'Paumes à plat de chaque côté de la colonne, appuyez en expirant avec la personne, puis relâchez lentement.'),
    m('Autour du sacrum', 'travail', 'pression', 'Pouces', G.sacrum, { doux: 1, equilibre: 2, profond: 2 }, [40, 90], 2, 'Sur l’os plat au bas de la colonne, appuyez doucement avec les pouces de chaque côté, en descendant.'),
    m('Côtés du bas du dos', 'travail', 'acupression', 'Pouces', G.carreLombesPoint, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Entre la dernière côte et le haut de la hanche, sur le côté, appuyez avec le pouce, tenez, puis relâchez. Jamais sur les reins ni la colonne.'),
    m('Fessiers', 'travail', 'pression', 'Paumes', G.fessiers, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Talons des mains sur les fessiers, appuyez en douceur et faites de lents cercles.'),
    m('Lissage du bas du dos', 'fin', 'effleurage', 'Paumes à plat', { ...G.lombairesEffleurage, strokes: withTempo(G.lombairesEffleurage.strokes, 'effleurage', 1.4) }, LIGHT, [30, 60], 1, 'Reprenez l’effleurage du bas du dos, très lentement, mains à peine posées.'),
  ],
  bras: [
    m('Effleurage remontant des bras', 'ouverture', 'effleurage', 'Paumes à plat', G.brasRetour, ALL, [40, 90], 1, 'Mains en bracelet autour du bras, remontez du poignet vers l’épaule, puis redescendez sans appuyer.'),
    m('Pétrissage des bras', 'travail', 'petrissage', 'Mains entières', G.brasPetrissage, { doux: 1, equilibre: 2, tonique: 2, profond: 2 }, [45, 120], 2, 'Saisissez le muscle du bras, soulevez-le et relâchez-le en alternant les mains, de l’épaule au coude.'),
    m('Pressions sur les bras', 'travail', 'acupression', 'Pouces', G.brasPressions, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Appuyez avec le pouce à intervalles réguliers, de l’épaule vers le poignet. Tenez chaque appui le temps d’une expiration.'),
    m('Pouces sur l’avant-bras', 'travail', 'effleurage', 'Pouces', G.avantBrasPouces, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Pouces côte à côte, remontez lentement du poignet vers le coude, en ouvrant légèrement vers les côtés.'),
    m('Cercles autour des poignets', 'travail', 'friction', 'Bout des doigts', G.poignets, { doux: 1, equilibre: 2 }, [30, 75], 2, 'Petits cercles tout autour du poignet, entre les deux os.'),
    m('Paumes des mains', 'travail', 'friction', 'Pouces', G.paumes, ALL, [40, 90], 2, 'Ouvrez la main de la personne et faites des cercles avec les pouces dans le creux de la paume.'),
    m('Étirer les doigts', 'travail', 'etirement', 'Pouce et index', G.doigts, { doux: 1, equilibre: 1, tonique: 1 }, [30, 75], 1, 'Prenez chaque doigt à sa base et glissez jusqu’au bout en tirant légèrement, comme pour l’allonger.'),
    m('Lissage jusqu’aux mains', 'fin', 'effleurage', 'Paumes à plat', G.brasLong, LIGHT, [30, 75], 1, 'Glissez lentement de l’épaule jusqu’au bout des doigts, puis gardez la main de la personne quelques secondes dans les vôtres.'),
  ],
  jambes: [
    m('Effleurage remontant des jambes', 'ouverture', 'effleurage', 'Paumes à plat', G.jambesLong, ALL, [45, 120], 1, 'Remontez de la cheville vers le haut de la cuisse, mains bien à plat, puis redescendez sans appuyer. Évitez le creux du genou.'),
    m('Pétrissage des mollets', 'travail', 'petrissage', 'Mains entières', G.molletsPetrissage, { doux: 1, equilibre: 2, tonique: 2, profond: 3 }, [45, 120], 2, 'Saisissez le mollet entre la paume et les doigts, soulevez, relâchez, en alternant les mains.'),
    m('Pétrissage des cuisses', 'travail', 'petrissage', 'Mains entières', G.cuissesPetrissage, { doux: 1, equilibre: 2, tonique: 2, profond: 3 }, [45, 120], 2, 'Même geste à l’arrière de la cuisse : saisir, soulever, relâcher, comme une pâte.'),
    m('Cercles sur les mollets', 'travail', 'friction', 'Paumes', G.molletsCercles, { doux: 1, equilibre: 2 }, [40, 90], 2, 'Paumes sur le galbe du mollet, faites des cercles en remontant vers le genou.'),
    m('Cercles sur les cuisses', 'travail', 'friction', 'Paumes', G.cuissesCercles, { doux: 1, equilibre: 2, tonique: 2 }, [40, 90], 2, 'Paumes à plat sur l’arrière de la cuisse, faites de larges cercles en remontant.'),
    m('Pouces sur les mollets', 'travail', 'effleurage', 'Pouces', G.molletsPouces, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Pouces côte à côte, remontez lentement au milieu du mollet, de la cheville vers le genou, sans aller dans son creux.'),
    m('Avant-bras sur les cuisses', 'travail', 'glisse-profond', 'Avant-bras', G.cuissesAvantBras, { profond: 3 }, [45, 120], 3, 'Avant-bras à plat sur l’arrière de la cuisse, glissez très lentement du genou vers la fesse, en laissant peser votre corps.'),
    m('Pressions sur les jambes', 'travail', 'acupression', 'Paumes', G.jambesPressions, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Appuyez avec les paumes en remontant de la cheville à la cuisse, une pression par expiration. Jamais dans le creux du genou.'),
    m('Palper-rouler des cuisses', 'travail', 'palper-rouler', 'Pouces et doigts', G.cuissesPalperRouler, { equilibre: 2, tonique: 2 }, [40, 75], 2, 'Faites rouler un pli de peau entre pouces et doigts en remontant l’arrière de la cuisse.'),
    m('Pompages des mollets', 'travail', 'drainage', 'Mains en coupe', G.molletsPompage, { doux: 1 }, [40, 90], 1, 'Mains en coupe autour du mollet, appuyez très doucement vers le haut puis relâchez, lentement, comme une pompe.'),
    m('Tapotements des cuisses', 'travail', 'percussion', 'Tranche des mains', G.cuissesTapotements, { tonique: 2 }, [30, 60], 4, 'Tranche des mains, poignets souples, tapotez vite et légèrement l’arrière des cuisses.'),
    m('Secouements des jambes', 'travail', 'vibration', 'Mains entières', G.jambesSecouements, { tonique: 2 }, [30, 60], 4, 'Saisissez le muscle de la cuisse et secouez-le rapidement de droite à gauche, sans serrer.'),
    m('Effleurages lents des jambes', 'fin', 'effleurage', 'Paumes à plat', G.jambesLongLent, LIGHT, [40, 90], 1, 'Reprenez les longs glissés de la cheville vers la cuisse, de plus en plus lentement.'),
  ],
  pieds: [
    m('Effleurage des plantes', 'ouverture', 'effleurage', 'Pouces', G.planteGlisse, ALL, [30, 75], 1, 'Pouces sur la plante, glissez du talon jusqu’à la base des orteils, puis revenez sans appuyer.'),
    m('Cercles sur la plante', 'travail', 'friction', 'Pouces', G.planteMilieu, ALL, [40, 90], 2, 'Petits cercles avec les pouces au centre de la plante, en couvrant toute la voûte.'),
    m('Arche intérieure', 'travail', 'effleurage', 'Pouce', G.arche, { doux: 1, equilibre: 2, profond: 2 }, [40, 90], 2, 'Suivez la courbe intérieure du pied avec le pouce, du talon jusqu’au gros orteil.'),
    m('Bord extérieur du pied', 'travail', 'effleurage', 'Pouce', G.bordExterne, { equilibre: 2, profond: 2 }, [30, 75], 2, 'Glissez le long du bord extérieur, de la base du petit orteil vers le talon.'),
    m('Pétrissage du talon', 'travail', 'petrissage', 'Pouce et doigts', G.talonPetrissage, { equilibre: 2, tonique: 2, profond: 3 }, [40, 90], 2, 'Saisissez le talon entre le pouce et les doigts, pressez et relâchez en tournant autour.'),
    m('Orteils un par un', 'travail', 'friction', 'Pouce et index', G.orteils, { doux: 1, equilibre: 1, tonique: 1 }, [40, 90], 1, 'Prenez chaque orteil entre pouce et index, faites-le tourner doucement, puis étirez-le légèrement.'),
    m('Sous les orteils', 'travail', 'effleurage', 'Pouces', G.sousOrteils, { doux: 1, equilibre: 2 }, [30, 75], 1, 'Glissez le long du coussinet sous les orteils, du gros vers le petit.'),
    m('Point du plexus', 'travail', 'acupression', 'Pouces', G.plexus, { doux: 1, equilibre: 2, profond: 2 }, [30, 75], 3, 'Dans le creux sous la base des orteils, au centre, appuyez avec le pouce en expirant avec la personne, tenez quelques secondes, relâchez.'),
    m('Pressions sur la plante', 'travail', 'acupression', 'Pouces', G.plantePoints, { equilibre: 2, profond: 3 }, [40, 90], 3, 'Appuyez avec le pouce en trois points, de l’avant du pied vers le talon. Tenez chaque appui 3 à 5 secondes.'),
    m('Paumes sur la plante', 'travail', 'pression', 'Paumes', G.plantePaumes, { doux: 1, equilibre: 2 }, [30, 75], 2, 'Paumes à plat sur les plantes, appuyez doucement vers la tête de la personne, puis relâchez.'),
    m('Tapotements du talon', 'travail', 'percussion', 'Bout des doigts', G.talonTapotements, { tonique: 1 }, [30, 45], 4, 'Tapotez vivement le talon du bout des doigts, poignet souple.'),
    m('Lissages de fin', 'fin', 'effleurage', 'Paumes à plat', G.planteLignes, LIGHT, [30, 75], 1, 'Lissez la plante de tout le plat de la main, du talon aux orteils, de plus en plus lentement.'),
  ],
  tete: [
    m('Lissage du front', 'ouverture', 'effleurage', 'Pouces', G.front, LIGHT, [40, 90], 1, 'Pouces au centre du front, glissez vers les tempes. Recommencez un peu plus haut, jusqu’à la racine des cheveux.'),
    m('Cuir chevelu', 'travail', 'friction', 'Bout des doigts', G.cuirChevelu, { doux: 1, equilibre: 2, tonique: 2, profond: 2 }, [45, 120], 2, 'Doigts écartés dans les cheveux, faites bouger la peau du crâne en petits cercles, sans glisser, comme un shampoing lent.'),
    m('Cercles sur les tempes', 'travail', 'friction', 'Index et majeur', G.tempes, LIGHT, [30, 75], 1, 'Petits cercles très lents sur les tempes, dans un sens puis dans l’autre.'),
    m('Pincements des sourcils', 'travail', 'pression', 'Pouce et index', G.sourcils, LIGHT, [30, 60], 2, 'Pincez doucement chaque sourcil, de l’intérieur vers l’extérieur, en trois ou quatre prises.'),
    m('Pommettes', 'travail', 'effleurage', 'Bout des doigts', G.pommettes, LIGHT, [30, 75], 1, 'Sous l’os de la pommette, glissez du nez vers les oreilles.'),
    m('Mâchoire', 'travail', 'friction', 'Bout des doigts', G.machoire, { doux: 1, equilibre: 2, profond: 2 }, [40, 90], 2, 'Repérez le muscle qui se gonfle quand on serre les dents, devant l’oreille. Faites-y de petits cercles, dents desserrées.'),
    m('Ligne de la mâchoire', 'travail', 'effleurage', 'Bout des doigts', G.machoireLigne, LIGHT, [30, 60], 1, 'Glissez du menton vers les oreilles en suivant l’os de la mâchoire.'),
    m('Pressions sur les tempes', 'travail', 'acupression', 'Bout des doigts', G.tempesPressions, { equilibre: 1, profond: 2 }, [30, 60], 3, 'Posez le bout des doigts sur les tempes, appuyez doucement le temps d’une expiration, relâchez.'),
    m('Lobes des oreilles', 'travail', 'pression', 'Pouce et index', G.oreilles, LIGHT, [30, 60], 1, 'Pincez délicatement les lobes, faites-les rouler, puis étirez-les doucement vers le bas.'),
    m('Pianotage du front', 'travail', 'percussion', 'Bout des doigts', G.frontTapotements, { tonique: 1 }, [20, 40], 4, 'Tapotez le front du bout des doigts, très légèrement, comme une pluie fine.'),
    m('Côtés du cou', 'travail', 'effleurage', 'Bout des doigts', G.couCote, LIGHT, [30, 60], 1, 'Glissez de derrière l’oreille vers la clavicule, très légèrement. Jamais sur l’avant du cou.'),
    m('Mains en coupe', 'fin', 'contact', 'Paumes', G.visageCoupe, LIGHT, [30, 60], 1, 'Enveloppez les côtés du visage avec vos paumes, sans appuyer, puis retirez lentement les mains.'),
  ],
};

/** Ordre de passage : d'abord sur le ventre, de la nuque aux pieds, puis sur le dos pour la tête. */
const ORDER: BodyZoneId[] = ['nuque', 'epaules', 'dos', 'lombaires', 'bras', 'jambes', 'pieds', 'tete'];
/** Part du temps selon la surface : jambes et bras comptent deux membres. */
const WEIGHT: Record<BodyZoneId, number> = { nuque: 1.5, epaules: 2, dos: 3, lombaires: 1.5, bras: 2.5, jambes: 4.5, pieds: 2.5, tete: 3 };
const FIGURE: Record<BodyZoneId, FigureKind> = { nuque: 'back', epaules: 'back', dos: 'back', lombaires: 'back', bras: 'back', jambes: 'back', pieds: 'soles', tete: 'face' };
/** Pas plus de deux passages d'un même geste dans une zone. */
const MAX_REPEAT = 2;

const OPEN = 45;
const TURN = 45;
const CLOSE = 45;

/** Générateur pseudo-aléatoire reproductible (mulberry32) : une même variante donne toujours le même massage. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sorted = (zones: BodyZoneId[]) => ORDER.filter((z) => zones.includes(z));
const usable = (z: BodyZoneId, i: Intensity) => LIB[z].filter((mod) => mod.p[i] !== undefined);

function fixedSeconds(zones: BodyZoneId[]) {
  const z = sorted(zones);
  const turn = z.includes('tete') && z.some((x) => FIGURE[x] !== 'face') ? TURN : 0;
  return OPEN + turn + CLOSE;
}

/** Temps, en secondes, qu'une zone peut accueillir : un seul geste de travail au minimum, chacun deux fois au plus. */
function zoneBounds(z: BodyZoneId, intensity: Intensity): readonly [number, number] {
  const mods = usable(z, intensity);
  const role = (r: Role) => mods.filter((x) => x.role === r);
  const edges = (i: 0 | 1) => role('ouverture')[0].s[i] + role('fin')[0].s[i];
  return [edges(0) + Math.min(...role('travail').map((x) => x.s[0])), edges(1) + role('travail').reduce((a, x) => a + x.s[1] * MAX_REPEAT, 0)];
}

/** Durées possibles, en minutes, pour ces zones et cette intensité. */
export function durationBounds(zones: BodyZoneId[], intensity: Intensity) {
  if (!zones.length) return { min: Infinity, max: 0 };
  const fixed = fixedSeconds(zones);
  const b = zones.map((z) => zoneBounds(z, intensity));
  return { min: (fixed + b.reduce((a, x) => a + x[0], 0)) / 60, max: (fixed + b.reduce((a, x) => a + x[1], 0)) / 60 };
}

export const durationAllowed = (minutes: number, zones: BodyZoneId[], intensity: Intensity) => {
  const b = durationBounds(zones, intensity);
  return minutes >= b.min && minutes <= b.max;
};

/** Répartit `total` au prorata des poids, chaque part restant dans sa fourchette. */
function allocate(total: number, weights: number[], ranges: (readonly [number, number])[]): number[] {
  const out = ranges.map(([lo]) => lo);
  let free = weights.map((_, i) => i);
  for (let k = 0; k < 10 && free.length; k++) {
    const left = total - out.reduce((a, b) => a + b, 0);
    if (left < 0.5) break;
    const w = free.reduce((a, i) => a + weights[i], 0);
    const next: number[] = [];
    for (const i of free) {
      out[i] = Math.min(ranges[i][1], out[i] + (left * weights[i]) / w);
      if (out[i] < ranges[i][1]) next.push(i);
    }
    free = next;
  }
  return out;
}

interface Planned {
  mod: Module;
  zone: BodyZoneId;
  title: string;
  seconds: number;
}

/** Choisit les gestes d'une zone : ouverture, travail du superficiel au profond, fin. */
function planZone(z: BodyZoneId, budget: number, intensity: Intensity, rand: () => number): Planned[] {
  const mods = usable(z, intensity);
  const open = mods.find((x) => x.role === 'ouverture')!;
  const end = mods.find((x) => x.role === 'fin')!;
  const work = mods.filter((x) => x.role === 'travail');
  const { pass } = intensityOf(intensity);
  const maxN = work.length * MAX_REPEAT;
  const shuffled = (list: Module[]) =>
    list
      .map((x) => ({ x, k: rand() }))
      .sort((a, b) => a.k - b.k)
      .map((e) => e.x);
  const order1 = shuffled(work);
  const order2 = shuffled(work);
  const byDepth = (a: Module, b: Module) => a.depth - b.depth;
  // Premier tour : gestes tous différents, du superficiel au profond (percussions en dernier).
  // Second tour, seulement si le temps l'exige : on repart du superficiel, sans redoubler le geste qui précède.
  const pick = (n: number) => {
    const first = order1.slice(0, Math.min(n, work.length)).sort(byDepth);
    const k = Math.max(0, n - work.length);
    const last = first[first.length - 1];
    const second = (k < work.length ? order2.filter((x) => x !== last) : order2).slice(0, k).sort(byDepth);
    if (second[0] === last) [second[0], second[1]] = [second[1], second[0]];
    return { first, seq: [...first, ...second] };
  };
  const span = (seq: Module[], i: 0 | 1) => open.s[i] + end.s[i] + seq.reduce((a, x) => a + x.s[i], 0);
  // Autant de gestes différents que le temps le permet au rythme de l'intensité ; on n'en répète un que si
  // tous les gestes de la zone, allongés au maximum, ne suffisent pas à remplir le temps.
  let n = Math.max(1, Math.min(work.length, Math.round((budget - open.s[0] - end.s[0]) / pass)));
  let plan = pick(n);
  while (n < maxN && span(plan.seq, 1) < budget) plan = pick(++n);
  while (n > 1 && span(plan.seq, 0) > budget) plan = pick(--n);
  const { first, seq } = plan;

  const items: Planned[] = [
    { mod: open, zone: z, title: open.title, seconds: 0 },
    ...seq.map((mod, i) => ({ mod, zone: z, title: i >= first.length ? `${mod.title}, second passage` : mod.title, seconds: 0 })),
    { mod: end, zone: z, title: end.title, seconds: 0 },
  ];
  // Chaque geste reçoit du temps selon sa durée habituelle : un pétrissage dure plus qu'un lissage.
  const secs = allocate(
    budget,
    items.map((it) => it.mod.s[0] + it.mod.s[1]),
    items.map((it) => it.mod.s),
  );
  items.forEach((it, i) => (it.seconds = secs[i]));
  return items;
}

const CATEGORY: Record<Intensity, CategoryId> = { doux: 'relaxant', equilibre: 'relaxant', tonique: 'tonique', profond: 'dos-nuque' };
const levelFor = (min: number): Level => (min < 25 ? 'Débutant' : min < 45 ? 'Intermédiaire' : 'Expérimenté');

function step(mod: Module, title: string, seconds: number, intensity: Intensity, figure: FigureKind): Step {
  const g = mod.geste;
  return {
    title,
    seconds,
    technique: mod.technique,
    hands: mod.hands,
    pressure: mod.p[intensity] ?? 1,
    text: mod.text,
    cam: g.cam,
    zones: g.zones,
    strokes: withTempo(g.strokes ?? [], mod.technique, intensityOf(intensity).tempo),
    figure,
  };
}

/** Arrondit les durées à 5 s en gardant le total exact. */
function roundTo5(secs: number[], total: number) {
  const r = secs.map((s) => Math.max(5, Math.round(s / 5) * 5));
  let diff = total - r.reduce((a, b) => a + b, 0);
  for (let i = 0; diff !== 0 && i < r.length * 4; i++) {
    const k = i % r.length;
    const d = Math.sign(diff) * 5;
    if (r[k] + d >= 20) {
      r[k] += d;
      diff -= d;
    }
  }
  return r;
}

export interface Composition {
  massage: Massage;
  /** Part du temps par zone, dans l'ordre du massage. */
  shares: { zone: BodyZoneId; seconds: number }[];
}

/** Construit le massage. Renvoie null si la durée ne convient pas aux zones choisies. */
export function compose(params: ComposeParams): Composition | null {
  const zones = sorted(params.zones);
  const { intensity, minutes } = params;
  if (!zones.length || !durationAllowed(minutes, zones, intensity)) return null;
  const rand = rng(params.seed * 7919 + minutes * 31 + zones.length);
  const total = minutes * 60;
  const fixed = fixedSeconds(zones);

  // Parts de temps : au prorata des surfaces, puis bornées par ce que chaque zone peut accueillir.
  const weights = zones.map((z) => WEIGHT[z]);
  const budgets = allocate(
    total - fixed,
    weights,
    zones.map((z) => zoneBounds(z, intensity)),
  );

  const planned: { title: string; mod: Module; seconds: number; figure: FigureKind; zone?: BodyZoneId }[] = [];
  const first = FIGURE[zones[0]];
  const contact =
    first === 'face'
      ? G.visageContact
      : first === 'soles'
        ? G.piedsContact
        : zones.some((z) => ['nuque', 'epaules', 'dos', 'lombaires'].includes(z))
          ? G.dosContact
          : G.reposDosJambes;
  planned.push({
    title: 'Prise de contact',
    mod: m('', 'ouverture', 'contact', 'Paumes posées', contact, LIGHT, [OPEN, OPEN], 1, 'Posez les mains à plat, sans bouger. Respirez lentement avec la personne : c’est le signal que le massage commence.'),
    seconds: OPEN,
    figure: first,
  });

  zones.forEach((z, i) => {
    if (z === 'tete' && i > 0) {
      planned.push({
        title: 'Retourner la personne',
        mod: m('', 'ouverture', 'contact', 'Paumes posées', G.visageContact, LIGHT, [TURN, TURN], 1, 'Couvrez le dos d’une serviette et aidez la personne à se tourner sur le dos, un coussin sous les genoux. Installez-vous derrière sa tête et posez les paumes sur son front.'),
        seconds: TURN,
        figure: 'face',
      });
    }
    for (const it of planZone(z, budgets[i], intensity, rand)) planned.push({ title: it.title, mod: it.mod, seconds: it.seconds, figure: FIGURE[z], zone: z });
  });

  const last = zones[zones.length - 1];
  const close = last === 'tete' ? G.visageContact : last === 'pieds' ? G.piedsContact : zones.some((z) => ['dos', 'lombaires'].includes(z)) ? G.dosContact : G.reposDosJambes;
  planned.push({
    title: 'Mains posées, pour finir',
    mod: m('', 'fin', 'contact', 'Paumes posées', close, LIGHT, [CLOSE, CLOSE], 1, 'Laissez les mains immobiles quelques respirations, puis retirez-les très lentement. Proposez à la personne de rester allongée un moment.'),
    seconds: CLOSE,
    figure: FIGURE[last],
  });

  const secs = roundTo5(
    planned.map((p) => p.seconds),
    total,
  );
  const steps = planned.map((p, i) => step(p.mod, p.title, secs[i], intensity, p.figure));
  const label = intensityOf(intensity).label.toLowerCase();
  const names = zones.map((z) => zoneLabel(z).toLowerCase());
  const zonesText = names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}` : names[0];
  const prone = zones.some((z) => FIGURE[z] !== 'face');

  const massage: Massage = {
    id: COMPOSE_ID,
    name: `Mon massage ${label}`,
    short: `${minutes} min · ${zonesText}`,
    category: CATEGORY[intensity],
    audience: ['elle', 'lui'],
    figure: FIGURE[zones[0]],
    bodyZones: zones,
    level: levelFor(minutes),
    position: prone
      ? zones.includes('tete')
        ? 'Allongé sur le ventre, puis sur le dos pour la tête.'
        : 'Allongé sur le ventre, un coussin sous les chevilles.'
      : 'Allongé sur le dos, la tête sur un petit coussin. Vous êtes assis derrière sa tête.',
    intro: `Protocole composé pour ${zonesText}, intensité ${label}.`,
    benefits: [],
    material: ['Huile végétale neutre', 'Deux serviettes', 'Un coussin'],
    prep: ['Pièce chaude, autour de 24 °C.', 'Tiédissez l’huile entre vos paumes avant de toucher la peau.'],
    cautions: ['Restez à côté de la colonne, jamais dessus.', 'Jamais d’appui dans le creux du genou ni sur l’avant du cou.'],
    steps,
  };

  const shares = zones.map((z) => ({ zone: z, seconds: planned.reduce((a, p, i) => a + (p.zone === z ? secs[i] : 0), 0) }));
  return { massage, shares };
}
