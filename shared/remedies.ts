export type RemedyFamily =
  | "digestive"
  | "respiratory"
  | "nervous"
  | "pain"
  | "skin"
  | "circulation"
  | "cycle"
  | "general";

export type RemedyCatalogTopic = {
  id: string;
  family: RemedyFamily;
  label: string;
  hint: string;
  terms: string[];
  question: string;
};

export type RemedyCatalogFamily = {
  id: RemedyFamily;
  label: string;
};

export const remedyFamilies: RemedyCatalogFamily[] = [
  { id: "digestive", label: "Digestion" },
  { id: "respiratory", label: "Respiration" },
  { id: "nervous", label: "Nerfs" },
  { id: "pain", label: "Douleurs" },
  { id: "skin", label: "Peau" },
  { id: "circulation", label: "Circulation" },
  { id: "cycle", label: "Cycle" },
  { id: "general", label: "Général" }
];

export const remedyCatalog: RemedyCatalogTopic[] = [
  {
    id: "headache",
    family: "pain",
    label: "Maux de tête",
    hint: "migraines, céphalées",
    terms: ["maux de tete", "mal de tete", "migraine", "cephalee", "cephalees"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour les maux de tete, migraines ou cephalees ? Reponds avec prudence, distingue tradition et usage medicinal, et indique les contre-indications importantes."
  },
  {
    id: "digestion",
    family: "digestive",
    label: "Digestion difficile",
    hint: "lourdeurs, ballonnements",
    terms: ["digestion", "digestif", "ballonnement", "ballonnements", "dyspepsie"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour la digestion difficile, les lourdeurs ou les ballonnements ? Reponds avec prudence et indique les limites, risques et contre-indications."
  },
  {
    id: "stomachache",
    family: "digestive",
    label: "Mal de ventre",
    hint: "estomac, spasmes",
    terms: ["mal de ventre", "maux de ventre", "estomac", "spasme", "spasmes", "colique", "coliques"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour les maux de ventre, troubles digestifs, spasmes ou douleurs d'estomac ? Reponds avec prudence et indique les limites, risques et contre-indications."
  },
  {
    id: "nausea",
    family: "digestive",
    label: "Nausées",
    hint: "vomissements, haut-le-coeur",
    terms: ["nausee", "nausees", "vomissement", "vomissements", "haut-le-coeur"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour les nausees, vomissements ou hauts-le-coeur ? Reponds prudemment et indique quand consulter."
  },
  {
    id: "diarrhea",
    family: "digestive",
    label: "Diarrhée",
    hint: "transit trop rapide",
    terms: ["diarrhee", "diarrhees", "dysenterie", "selles liquides"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour la diarrhee ou le transit trop rapide ? Rappelle les risques de deshydratation et les situations necessitant un avis medical."
  },
  {
    id: "constipation",
    family: "digestive",
    label: "Constipation",
    hint: "transit lent",
    terms: ["constipation", "constipe", "laxatif", "laxative", "transit"],
    question:
      "Dans les sources du grimoire, quelles plantes, aliments ou pratiques sont mentionnes pour la constipation ou le transit lent ? Reponds avec prudence et indique les contre-indications."
  },
  {
    id: "fever",
    family: "general",
    label: "Fièvre",
    hint: "refroidissement",
    terms: ["fievre", "febrile", "sudorifique", "refroidissement", "grippe"],
    question:
      "Dans les sources du grimoire, quelles plantes ou pratiques traditionnelles sont associees a la fievre ou aux etats de refroidissement ? Reponds sans poser de diagnostic et rappelle quand consulter rapidement."
  },
  {
    id: "cough",
    family: "respiratory",
    label: "Toux",
    hint: "seche, grasse",
    terms: ["toux", "antitussif", "expectorant", "pectorale", "pectorales"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont citees pour la toux seche ou grasse ? Presente les usages avec prudence et les precautions utiles."
  },
  {
    id: "sore-throat",
    family: "respiratory",
    label: "Gorge irritée",
    hint: "angine, enrouement",
    terms: ["gorge", "angine", "enrouement", "laryngite", "pharyngite"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont citees pour la gorge irritee, l'angine ou l'enrouement ? Reponds avec prudence et indique les signes d'alerte."
  },
  {
    id: "bronchial",
    family: "respiratory",
    label: "Bronches",
    hint: "respiration, mucus",
    terms: ["bronche", "bronches", "bronchite", "mucus", "respiration", "asthme"],
    question:
      "Dans les sources du grimoire, quelles plantes ou huiles sont citees pour les bronches, la respiration ou l'encombrement ? Precise les precautions, notamment asthme, enfants et huiles essentielles."
  },
  {
    id: "sleep",
    family: "nervous",
    label: "Sommeil",
    hint: "insomnie, détente",
    terms: ["sommeil", "insomnie", "dormir", "sedatif", "sedative"],
    question:
      "Dans les sources du grimoire, quelles plantes sont mentionnees pour favoriser le sommeil, l'apaisement ou l'insomnie ? Distingue les usages traditionnels des precautions medicales."
  },
  {
    id: "stress",
    family: "nervous",
    label: "Stress",
    hint: "anxiété, tension",
    terms: ["stress", "anxiete", "angoisse", "nervosite", "tension nerveuse"],
    question:
      "Dans les sources du grimoire, quelles plantes ou approches sont mentionnees pour le stress, l'anxiete ou la tension nerveuse ? Reponds avec prudence et cite les contre-indications importantes."
  },
  {
    id: "fatigue",
    family: "general",
    label: "Fatigue",
    hint: "tonus, convalescence",
    terms: ["fatigue", "asthenie", "tonique", "convalescence", "epuisement"],
    question:
      "Dans les sources du grimoire, quelles plantes ou conseils sont mentionnes pour la fatigue, le manque de tonus ou la convalescence ? Reponds avec prudence et indique les limites."
  },
  {
    id: "joint-pain",
    family: "pain",
    label: "Douleurs articulaires",
    hint: "rhumatismes, raideurs",
    terms: ["douleur articulaire", "douleurs articulaires", "rhumatisme", "rhumatismes", "arthrite", "articulation", "articulations"],
    question:
      "Dans les sources du grimoire, quelles plantes, huiles ou approches sont citees pour les douleurs articulaires, rhumatismes ou raideurs ? Precise les precautions et contre-indications."
  },
  {
    id: "muscle-pain",
    family: "pain",
    label: "Douleurs musculaires",
    hint: "courbatures, crampes",
    terms: ["douleur musculaire", "douleurs musculaires", "courbature", "courbatures", "crampe", "crampes"],
    question:
      "Dans les sources du grimoire, quelles plantes, huiles ou preparations externes sont mentionnees pour les douleurs musculaires, courbatures ou crampes ? Reponds avec prudence et precise les precautions."
  },
  {
    id: "skin-irritation",
    family: "skin",
    label: "Peau irritée",
    hint: "eczema, demangeaisons",
    terms: ["peau irritee", "eczema", "demangeaison", "demangeaisons", "dermatite"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour la peau irritee, l'eczema ou les demangeaisons ? Indique les precautions, allergies possibles et limites d'usage."
  },
  {
    id: "wounds-burns",
    family: "skin",
    label: "Plaies et brûlures",
    hint: "soins externes",
    terms: ["plaie", "plaies", "brulure", "brulures", "cicatrisation", "cicatrisant"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations externes sont mentionnees pour les petites plaies, brulures ou irritations ? Reponds avec prudence et rappelle les situations necessitant un avis medical."
  },
  {
    id: "acne",
    family: "skin",
    label: "Acne",
    hint: "boutons, peau grasse",
    terms: ["acne", "bouton", "boutons", "peau grasse", "comedon"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour l'acne, les boutons ou la peau grasse ? Indique les precautions, irritations possibles et limites."
  },
  {
    id: "circulation",
    family: "circulation",
    label: "Circulation",
    hint: "jambes lourdes",
    terms: ["circulation", "jambes lourdes", "veine", "veines", "varice", "varices"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont citees pour la circulation, les jambes lourdes ou les troubles veineux legers ? Indique les risques d'interactions et les precautions."
  },
  {
    id: "blood-pressure",
    family: "circulation",
    label: "Tension",
    hint: "pression artérielle",
    terms: ["tension", "hypertension", "hypotension", "pression arterielle"],
    question:
      "Dans les sources du grimoire, quelles plantes, aliments ou precautions sont mentionnes autour de la tension arterielle ? Reponds sans recommander d'arret de traitement et insiste sur l'avis medical."
  },
  {
    id: "painful-periods",
    family: "cycle",
    label: "Règles douloureuses",
    hint: "cycle, crampes",
    terms: ["regles douloureuses", "menstruation", "menstruations", "douleurs menstruelles", "crampes menstruelles"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour les regles douloureuses ou crampes menstruelles ? Reponds avec prudence, notamment sur grossesse, allaitement et interactions."
  },
  {
    id: "urinary",
    family: "general",
    label: "Confort urinaire",
    hint: "voies urinaires",
    terms: ["urinaire", "urine", "cystite", "diuretique", "reins", "vessie"],
    question:
      "Dans les sources du grimoire, quelles plantes ou preparations sont mentionnees pour le confort urinaire, la vessie ou les voies urinaires ? Reponds avec prudence et rappelle les signes qui imposent de consulter."
  }
];
