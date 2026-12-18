import type { Audience, BodyZoneId, CategoryId, Level, TechniqueId } from './types';

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  { id: 'relaxant', label: 'Relaxant', blurb: 'Gestes lents et enveloppants pour lâcher prise.' },
  { id: 'dos-nuque', label: 'Dos & nuque', blurb: 'Cibler les tensions du quotidien.' },
  { id: 'sportif', label: 'Sportif', blurb: 'Accompagner la récupération après l’effort.' },
  { id: 'tonique', label: 'Tonique', blurb: 'Un rythme plus vif pour réveiller le corps.' },
  { id: 'traditions', label: 'Traditions', blurb: 'Des pratiques venues d’Asie, d’Inde et d’Hawaï.' },
];

export const categoryLabel = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export const AUDIENCES: { id: Audience; label: string }[] = [
  { id: 'elle', label: 'Elle' },
  { id: 'lui', label: 'Lui' },
];

export const TECHNIQUES: Record<TechniqueId, { label: string; definition: string }> = {
  contact: { label: 'Contact', definition: 'Mains posées, immobiles, pour établir la confiance et réchauffer la zone.' },
  effleurage: { label: 'Effleurage', definition: 'Glissés longs, paumes à plat, pression régulière. Ouvre et clôt chaque séquence.' },
  petrissage: { label: 'Pétrissage', definition: 'Saisir le muscle entre pouce et doigts, le soulever et le rouler, comme une pâte.' },
  friction: { label: 'Friction', definition: 'Petits cercles appuyés du bout des doigts ou des pouces, sans glisser sur la peau.' },
  pression: { label: 'Pression', definition: 'Appui tenu quelques secondes puis relâché lentement.' },
  percussion: { label: 'Percussion', definition: 'Tapotements rapides et souples, poignets relâchés, uniquement sur les zones musclées.' },
  vibration: { label: 'Vibration', definition: 'Main posée qui tremble finement pour détendre en profondeur.' },
  mobilisation: { label: 'Mobilisation', definition: 'Mouvement doux d’un membre, guidé par vos mains, sans forcer.' },
  acupression: { label: 'Acupression', definition: 'Appui perpendiculaire du pouce ou de la paume sur un point, tenu le temps d’une expiration, puis relâché.' },
  drainage: { label: 'Drainage', definition: 'Pompages et cercles très légers et lents, toujours dirigés vers le haut de la jambe.' },
  etirement: { label: 'Étirement', definition: 'Les mains s’écartent pour allonger un muscle, sans à-coup, jusqu’à une légère tension.' },
  'palper-rouler': { label: 'Palper-rouler', definition: 'Un pli de peau pincé entre pouces et doigts roule en avançant, comme une vague.' },
  'glisse-profond': { label: 'Glissé profond', definition: 'Glissé très lent de l’avant-bras ou du poing, qui suit le muscle dans sa longueur avec un appui marqué.' },
  roulement: { label: 'Roulement', definition: 'Le dos de la main, poing souple, roule d’avant en arrière sur le muscle sans glisser sur la peau.' },
  balancement: { label: 'Bercement', definition: 'Mains posées, vous balancez doucement le corps d’un côté à l’autre, en rythme.' },
};

export const LEVELS: { id: Level; blurb: string }[] = [
  { id: 'Débutant', blurb: 'Des gestes simples pour se lancer : 15 à 25 min.' },
  { id: 'Intermédiaire', blurb: 'Des enchaînements plus riches : 25 à 45 min.' },
  { id: 'Expérimenté', blurb: 'Des protocoles complets, de 45 min à plus d’une heure.' },
];

export const PRESSURE_LABEL = { 1: 'Légère', 2: 'Moyenne', 3: 'Appuyée' } as const;

/** Zones de la carte du corps, avec leur position dans le repère de la figure (dos). */
export const BODY_ZONES: { id: BodyZoneId; label: string; x: number; y: number }[] = [
  { id: 'tete', label: 'Tête', x: 100, y: 28 },
  { id: 'nuque', label: 'Nuque', x: 100, y: 58 },
  { id: 'epaules', label: 'Épaules', x: 136, y: 86 },
  { id: 'dos', label: 'Dos', x: 100, y: 122 },
  { id: 'lombaires', label: 'Lombaires', x: 100, y: 190 },
  { id: 'bras', label: 'Bras et mains', x: 51, y: 150 },
  { id: 'jambes', label: 'Jambes', x: 116, y: 320 },
  { id: 'pieds', label: 'Pieds', x: 85, y: 372 },
];

export const zoneLabel = (id: BodyZoneId) => BODY_ZONES.find((z) => z.id === id)?.label ?? id;

/** Précautions valables pour tous les massages. Rédigées d'après les sources listées plus bas. */
export const GENERAL_CAUTIONS: { title: string; items: string[] }[] = [
  {
    title: 'Ne massez pas en cas de',
    items: [
      'Fièvre, infection ou maladie contagieuse.',
      'Plaie, brûlure, coup de soleil, eczéma suintant ou éruption sur la zone.',
      'Suspicion de phlébite ou de caillot (mollet chaud, gonflé, douloureux) : consultez en urgence.',
      'Traumatisme récent : entorse, fracture, claquage, bleu important.',
    ],
  },
  {
    title: 'Demandez d’abord un avis médical en cas de',
    items: [
      'Grossesse.',
      'Varices, troubles de la circulation ou du cœur, hypertension.',
      'Diabète, surtout si la sensibilité de la peau est diminuée.',
      'Cancer ou traitement en cours, opération récente.',
      'Douleur inexpliquée ou qui dure.',
    ],
  },
  {
    title: 'Pendant le massage',
    items: [
      'Jamais d’appui sur la colonne vertébrale, l’avant du cou ou le creux derrière le genou.',
      'La personne massée guide : ralentissez ou arrêtez dès qu’elle le demande.',
      'Une douleur n’est jamais normale : allégez la pression.',
    ],
  },
];

export const LEGAL_NOTICE =
  'Massages de bien-être, sans visée thérapeutique. Ils ne remplacent ni un avis médical ni un soin. En France, le massage à visée thérapeutique relève des masseurs-kinésithérapeutes.';

export const SOURCES: { label: string; url: string }[] = [
  { label: 'Ali et al., Trials (2012) — Protocole manualisé de massage suédois (répartition du temps par zone)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3519579/' },
  { label: 'Arabaci, J Sports Sci Med (2008) — Massage avant l’effort : durée et cadence de chaque technique', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3761914/' },
  { label: 'Science of Massage — Vitesse des gestes (lents apaisants, vifs stimulants)', url: 'https://www.scienceofmassage.com/2009/07/speed-of-massage-strokes/' },
  { label: 'Harris & Richards, J Clin Nurs (2010) — Massage lent du dos et des mains : durées étudiées', url: 'https://pubmed.ncbi.nlm.nih.gov/20492036/' },
  { label: 'PubMed — Massage des pieds et des mains, 5 min par membre', url: 'https://pubmed.ncbi.nlm.nih.gov/15297952/' },
  { label: 'Physiopedia — Massage : ordre des techniques, effleurage en ouverture et en fin', url: 'https://www.physio-pedia.com/Massage' },
  { label: 'AMTA — Bases du massage : du superficiel au profond', url: 'https://www.amtamassage.org/publications/massage-therapy-journal/basics-of-massage-therapy/' },
  { label: 'Physiopedia — Drainage lymphatique manuel : rythme et répétitions', url: 'https://www.physio-pedia.com/Manual_Lymphatic_Drainage' },
  { label: 'AMTA — Shiatsu : appui, tenue et relâchement', url: 'https://www.amtamassage.org/publications/massage-therapy-journal/shiatsu-massage/' },
  { label: 'NUHS — Shiatsu : 3 à 10 secondes par point', url: 'https://www.nuhs.edu/patients/health-information/articles/shiatsu/' },
  { label: 'University of Minnesota — Acupression : durée des appuis', url: 'https://www.takingcharge.csh.umn.edu/acupressure-fatigue' },
  { label: 'Allodocteurs — Contre-indications au massage', url: 'https://www.allodocteurs.fr/archives-quelles-sont-les-contre-indications-absolues-au-massage-7575.html' },
  { label: 'Université de Fribourg — Massage et récupération après l’effort (travail de bachelor)', url: 'https://folia.unifr.ch/documents/315470/files/TB_Physio_6_Bennett_Warynski.pdf' },
  { label: 'Integrative Healthcare — When massage should be avoided', url: 'https://integrativehealthcare.org/mt/13-instances-when-massage-should-be-avoided' },
  { label: 'Wikipédia — Abhyanga', url: 'https://en.wikipedia.org/wiki/Abhyanga' },
  { label: 'Wikipédia — Shiatsu', url: 'https://fr.wikipedia.org/wiki/Shiatsu' },
  { label: 'Wikipédia — Anma (amma)', url: 'https://fr.wikipedia.org/wiki/Anma' },
  { label: 'Wikipédia — Tui na', url: 'https://en.wikipedia.org/wiki/Tui_na' },
  { label: 'Wikipédia — Lomilomi', url: 'https://en.wikipedia.org/wiki/Lomilomi_massage' },
  { label: 'Wikipédia — Massage thaï', url: 'https://en.wikipedia.org/wiki/Thai_massage' },
  { label: 'Wikipédia — Réflexologie', url: 'https://fr.wikipedia.org/wiki/R%C3%A9flexologie' },
  { label: 'Wikipédia — Drainage lymphatique manuel', url: 'https://fr.wikipedia.org/wiki/Drainage_lymphatique_manuel' },
  { label: 'Wikipédia — Points gâchettes myofasciaux', url: 'https://en.wikipedia.org/wiki/Myofascial_trigger_point' },
  { label: 'Wikipédia — Deep tissue', url: 'https://en.wikipedia.org/wiki/Deep_tissue_massage' },
  { label: 'Wikipédia — Massage indien de la tête', url: 'https://en.wikipedia.org/wiki/Indian_head_massage' },
  { label: 'Lemur Gosh, « Massage Relaxant Professionnel » (2023) — ambiance, huiles, pierres', url: '' },
];
