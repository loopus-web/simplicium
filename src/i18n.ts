import type { RemedyFamily } from "../shared/remedies";

export const languages = ["fr", "en"] as const;
export type Language = (typeof languages)[number];

export const languageLabels: Record<Language, string> = {
  fr: "Français",
  en: "English"
};

export function isLanguage(value: string | null): value is Language {
  return value === "fr" || value === "en";
}

export const familyLabels: Record<Language, Record<RemedyFamily, string>> = {
  fr: {
    digestive: "Digestion",
    respiratory: "Respiration",
    nervous: "Nerfs",
    pain: "Douleurs",
    skin: "Peau",
    circulation: "Circulation",
    cycle: "Cycle",
    general: "Général"
  },
  en: {
    digestive: "Digestion",
    respiratory: "Breathing",
    nervous: "Nerves",
    pain: "Pain",
    skin: "Skin",
    circulation: "Circulation",
    cycle: "Cycle",
    general: "General"
  }
};

export const ui = {
  fr: {
    appSubtitle: "Grimoire vivant des simples",
    statusAria: "État du grimoire",
    aiReady: "I.A prête",
    aiMissing: "Clé absente",
    indexReady: "Index chargé",
    indexMissing: "Index absent",
    grimoireAria: "Grimoire botanique",
    folioAria: "Folio",
    herbarium: "Herbier",
    grimoire: "Grimoire",
    refresh: "Actualiser",
    remedySearchAria: "Recherche de remèdes",
    remedyFinder: "Cherche-remède",
    smartIndex: "Index intelligent",
    coverageSummary: (covered: number, total: number, sources: number) =>
      `${covered}/${total} pistes repérées dans ${sources} sources.`,
    coveragePending: "Analyse les sources pour classer les pistes utiles.",
    closeIndex: "Fermer l'index",
    openIndex: "Ouvrir l'index",
    searchPlaceholder: "Filtrer un trouble...",
    familyFilters: "Familles de troubles",
    all: "Tout",
    findRemedyPrefix: "Trouver un remède",
    noLead: "Aucune piste",
    fragmentsSources: (chunks: number, sources: number) => `${chunks} fragments, ${sources} sources`,
    emptyFilter: "Aucune piste ne correspond à ce filtre.",
    sealStatusAria: "État du grimoire",
    sealReady: "Index prêt",
    sealMissing: "Index absent",
    conversationAria: "Conversation",
    oracle: "Oracle",
    questions: "Questions",
    clear: "Effacer",
    emptyState: "Le grimoire attend une plante, un usage, une légende ou une saison.",
    loading: "Consultation des folios...",
    quickQuestions: "Questions rapides",
    botanicalQuestion: "Question botanique",
    askPlaceholder: "Ex. Quelles plantes associer au sommeil ?",
    askButton: "Interroger",
    languageSelector: "Langue de l'application",
    serverUnavailable: "Serveur indisponible.",
    remedyUnavailable: "Index des remèdes indisponible.",
    answerFailed: "La réponse n'a pas pu être générée.",
    consultationInterrupted: "Une erreur a interrompu la consultation du grimoire.",
    documentDescription: "Simplicum, grimoire botanique interrogeable par IA.",
    questionSeeds: [
      "Quelles plantes sont citées pour apaiser les troubles digestifs ?",
      "Quelle est la symbolique de l'armoise dans les traditions ?",
      "Comment cultiver et récolter la sauge sans l'épuiser ?",
      "Compare les usages du thym, du romarin et de la lavande."
    ]
  },
  en: {
    appSubtitle: "A living herbal grimoire",
    statusAria: "Grimoire status",
    aiReady: "AI ready",
    aiMissing: "Missing key",
    indexReady: "Index loaded",
    indexMissing: "No index",
    grimoireAria: "Botanical grimoire",
    folioAria: "Folio",
    herbarium: "Herbarium",
    grimoire: "Grimoire",
    refresh: "Refresh",
    remedySearchAria: "Remedy search",
    remedyFinder: "Remedy finder",
    smartIndex: "Smart index",
    coverageSummary: (covered: number, total: number, sources: number) =>
      `${covered}/${total} leads found across ${sources} sources.`,
    coveragePending: "Analyzing sources to classify useful leads.",
    closeIndex: "Close index",
    openIndex: "Open index",
    searchPlaceholder: "Filter a concern...",
    familyFilters: "Concern families",
    all: "All",
    findRemedyPrefix: "Find a remedy",
    noLead: "No lead",
    fragmentsSources: (chunks: number, sources: number) => `${chunks} fragments, ${sources} sources`,
    emptyFilter: "No lead matches this filter.",
    sealStatusAria: "Grimoire status",
    sealReady: "Index ready",
    sealMissing: "No index",
    conversationAria: "Conversation",
    oracle: "Oracle",
    questions: "Questions",
    clear: "Clear",
    emptyState: "The grimoire is waiting for a plant, a use, a legend, or a season.",
    loading: "Consulting the folios...",
    quickQuestions: "Quick questions",
    botanicalQuestion: "Botanical question",
    askPlaceholder: "E.g. Which plants are associated with sleep?",
    askButton: "Ask",
    languageSelector: "Application language",
    serverUnavailable: "Server unavailable.",
    remedyUnavailable: "Remedy index unavailable.",
    answerFailed: "The answer could not be generated.",
    consultationInterrupted: "An error interrupted the grimoire consultation.",
    documentDescription: "Simplicum, an AI-searchable botanical grimoire.",
    questionSeeds: [
      "Which plants are cited to soothe digestive discomfort?",
      "What is the symbolism of mugwort in traditional lore?",
      "How can sage be grown and harvested without exhausting it?",
      "Compare the uses of thyme, rosemary, and lavender."
    ]
  }
} as const;

type TopicTranslation = {
  label: string;
  hint: string;
  terms: string[];
  question: string;
};

export const topicTranslations: Record<string, TopicTranslation> = {
  headache: {
    label: "Headaches",
    hint: "migraines, head pain",
    terms: ["headache", "headaches", "head pain", "migraine", "migraines"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for headaches or migraines? Answer carefully, distinguish tradition from medicinal use, and include important contraindications."
  },
  digestion: {
    label: "Difficult digestion",
    hint: "heaviness, bloating",
    terms: ["digestion", "indigestion", "bloating", "gas", "dyspepsia"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for difficult digestion, heaviness, or bloating? Answer carefully and include limits, risks, and contraindications."
  },
  stomachache: {
    label: "Stomach pain",
    hint: "stomach, spasms",
    terms: ["stomachache", "stomach pain", "belly pain", "spasm", "cramps", "colic"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for stomach pain, digestive troubles, spasms, or stomach aches? Answer carefully and include limits, risks, and contraindications."
  },
  nausea: {
    label: "Nausea",
    hint: "vomiting, queasiness",
    terms: ["nausea", "nauseous", "vomiting", "queasy", "queasiness"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for nausea, vomiting, or queasiness? Answer carefully and state when to seek care."
  },
  diarrhea: {
    label: "Diarrhea",
    hint: "rapid transit",
    terms: ["diarrhea", "loose stools", "rapid transit", "dysentery"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for diarrhea or overly rapid transit? Recall dehydration risks and situations that require medical advice."
  },
  constipation: {
    label: "Constipation",
    hint: "slow transit",
    terms: ["constipation", "constipated", "laxative", "slow transit"],
    question:
      "In the grimoire sources, which plants, foods, or practices are mentioned for constipation or slow transit? Answer carefully and include contraindications."
  },
  fever: {
    label: "Fever",
    hint: "chills, colds",
    terms: ["fever", "febrile", "sweating", "chills", "cold", "flu"],
    question:
      "In the grimoire sources, which plants or traditional practices are associated with fever, chills, or cold-like states? Do not diagnose and recall when to seek care quickly."
  },
  cough: {
    label: "Cough",
    hint: "dry, productive",
    terms: ["cough", "dry cough", "productive cough", "expectorant"],
    question:
      "In the grimoire sources, which plants or preparations are cited for dry or productive coughs? Present the uses carefully and include useful precautions."
  },
  "sore-throat": {
    label: "Sore throat",
    hint: "tonsils, hoarseness",
    terms: ["sore throat", "throat", "hoarseness", "laryngitis", "pharyngitis"],
    question:
      "In the grimoire sources, which plants or preparations are cited for sore throat, tonsil inflammation, or hoarseness? Answer carefully and include warning signs."
  },
  bronchial: {
    label: "Bronchial care",
    hint: "breathing, mucus",
    terms: ["bronchial", "bronchitis", "breathing", "mucus", "asthma", "respiration"],
    question:
      "In the grimoire sources, which plants or oils are cited for the bronchi, breathing, or congestion? Include precautions, especially for asthma, children, and essential oils."
  },
  sleep: {
    label: "Sleep",
    hint: "insomnia, relaxation",
    terms: ["sleep", "insomnia", "sleeping", "sedative", "relaxation"],
    question:
      "In the grimoire sources, which plants are mentioned to support sleep, calm, or insomnia? Distinguish traditional uses from medical precautions."
  },
  stress: {
    label: "Stress",
    hint: "anxiety, tension",
    terms: ["stress", "anxiety", "anxious", "nervousness", "nervous tension"],
    question:
      "In the grimoire sources, which plants or approaches are mentioned for stress, anxiety, or nervous tension? Answer carefully and cite important contraindications."
  },
  fatigue: {
    label: "Fatigue",
    hint: "tone, recovery",
    terms: ["fatigue", "tiredness", "tonic", "recovery", "exhaustion"],
    question:
      "In the grimoire sources, which plants or advice are mentioned for fatigue, lack of tone, or recovery? Answer carefully and include limits."
  },
  "joint-pain": {
    label: "Joint pain",
    hint: "rheumatism, stiffness",
    terms: ["joint pain", "rheumatism", "stiffness", "arthritis", "joints"],
    question:
      "In the grimoire sources, which plants, oils, or approaches are cited for joint pain, rheumatism, or stiffness? Include precautions and contraindications."
  },
  "muscle-pain": {
    label: "Muscle pain",
    hint: "soreness, cramps",
    terms: ["muscle pain", "soreness", "aches", "cramp", "cramps"],
    question:
      "In the grimoire sources, which plants, oils, or external preparations are mentioned for muscle pain, soreness, or cramps? Answer carefully and include precautions."
  },
  "skin-irritation": {
    label: "Irritated skin",
    hint: "eczema, itching",
    terms: ["irritated skin", "eczema", "itching", "itch", "dermatitis"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for irritated skin, eczema, or itching? Include precautions, possible allergies, and limits of use."
  },
  "wounds-burns": {
    label: "Wounds and burns",
    hint: "external care",
    terms: ["wound", "wounds", "burn", "burns", "healing", "external care"],
    question:
      "In the grimoire sources, which plants or external preparations are mentioned for small wounds, burns, or irritations? Answer carefully and recall situations that require medical advice."
  },
  acne: {
    label: "Acne",
    hint: "blemishes, oily skin",
    terms: ["acne", "blemish", "blemishes", "pimples", "oily skin"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for acne, blemishes, or oily skin? Include precautions, possible irritation, and limits."
  },
  circulation: {
    label: "Circulation",
    hint: "heavy legs",
    terms: ["circulation", "heavy legs", "veins", "varicose veins", "venous"],
    question:
      "In the grimoire sources, which plants or preparations are cited for circulation, heavy legs, or mild venous concerns? Include interaction risks and precautions."
  },
  "blood-pressure": {
    label: "Blood pressure",
    hint: "arterial pressure",
    terms: ["blood pressure", "hypertension", "hypotension", "arterial pressure"],
    question:
      "In the grimoire sources, which plants, foods, or precautions are mentioned around blood pressure? Do not recommend stopping treatment and emphasize medical advice."
  },
  "painful-periods": {
    label: "Painful periods",
    hint: "cycle, cramps",
    terms: ["painful periods", "period pain", "menstruation", "menstrual cramps", "cycle"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for painful periods or menstrual cramps? Answer carefully, especially around pregnancy, breastfeeding, and interactions."
  },
  urinary: {
    label: "Urinary comfort",
    hint: "urinary tract",
    terms: ["urinary", "urine", "cystitis", "diuretic", "kidneys", "bladder", "urinary tract"],
    question:
      "In the grimoire sources, which plants or preparations are mentioned for urinary comfort, the bladder, or the urinary tract? Answer carefully and recall signs that require medical care."
  }
};
