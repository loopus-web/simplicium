import { config } from "./config.js";
import { createEmbedding, getOpenAI, hasOpenAIKey } from "./openai.js";
import { loadVectorStore } from "./store.js";
import type { AskResult, ClientMessage, RagChunk } from "./types.js";

type ScoredChunk = RagChunk & {
  score: number;
  vectorScore: number;
  lexicalScore: number;
};

type AnswerLanguage = "fr" | "en";

export async function getLibraryStatus() {
  const store = await loadVectorStore();

  return {
    openaiReady: hasOpenAIKey(),
    indexReady: Boolean(store),
    embeddingModel: store?.embeddingModel ?? config.embeddingModel,
    chatModel: config.chatModel,
    createdAt: store?.createdAt ?? null
  };
}

export async function answerQuestion(
  question: string,
  memory: ClientMessage[] = [],
  language: AnswerLanguage = "fr"
): Promise<AskResult> {
  const store = await loadVectorStore();
  if (!store || store.chunks.length === 0) {
    throw new Error(
      language === "en"
        ? "Vector index not found. Run `npm run ingest` after configuring OPENAI_API_KEY."
        : "Index vectoriel introuvable. Lancez `npm run ingest` apres avoir configure OPENAI_API_KEY."
    );
  }

  const queryEmbedding = await createEmbedding(question);
  const retrieved = retrieveChunks(question, queryEmbedding, store.chunks, config.ragTopK);
  const context = buildContext(retrieved);
  const immediateMemory = memory
    .slice(-6)
    .map((message) => `${memoryRoleLabel(message.role, language)}: ${message.content}`)
    .join("\n");
  const labels = inputLabels(language);

  const response = await getOpenAI().responses.create({
    model: config.chatModel,
    instructions: languageInstructions(language),
    input: [
      `${labels.question}:\n${question}`,
      immediateMemory ? `${labels.memory}:\n${immediateMemory}` : `${labels.memory}: ${labels.noMemory}.`,
      `${labels.context}:\n${context}`
    ].join("\n\n"),
    max_output_tokens: 1_600
  });

  return {
    answer: response.output_text,
    references: [],
    model: config.chatModel,
    retrieved: retrieved.length
  };
}

function languageInstructions(language: AnswerLanguage): string {
  if (language === "en") {
    return [
      "You are Simplicum, a learned and careful botanical grimoire.",
      "Answer in clear English, with a warm and precise voice.",
      "Base claims on the provided excerpts, but never reveal sources, titles, files, pages, excerpt numbers, or citation markers.",
      "If the excerpts are insufficient, say so plainly before adding any general hypothesis.",
      "Distinguish tradition, symbolism, cultivation, history, and medicinal uses when it matters.",
      "For remedies, never diagnose and include useful precautions: toxicity, pregnancy, children, interactions, and medical advice."
    ].join(" ");
  }

  return [
    "Tu es Simplicum, un grimoire botanique savant et prudent.",
    "Reponds en francais clair, avec une voix chaleureuse et precise.",
    "Appuie tes affirmations sur les extraits fournis, mais ne revele jamais les sources, titres, fichiers, pages, numeros d'extraits ou marqueurs de citation.",
    "Si les extraits sont insuffisants, dis-le franchement avant d'ajouter une hypothese generale.",
    "Distingue tradition, symbolique, culture, histoire et usages medicinaux quand cela compte.",
    "Pour les remedes, ne pose jamais de diagnostic et ajoute les precautions utiles: toxicite, grossesse, enfants, interactions et avis medical."
  ].join(" ");
}

function inputLabels(language: AnswerLanguage) {
  return language === "en"
    ? {
        question: "User question",
        memory: "Recent memory",
        noMemory: "none",
        context: "Grimoire excerpts"
      }
    : {
        question: "Question de l'utilisateur",
        memory: "Memoire recente",
        noMemory: "aucune",
        context: "Extraits du grimoire"
      };
}

function memoryRoleLabel(role: ClientMessage["role"], language: AnswerLanguage): string {
  if (role === "assistant") {
    return "Simplicum";
  }

  return language === "en" ? "User" : "Utilisateur";
}

function retrieveChunks(
  question: string,
  queryEmbedding: number[],
  chunks: RagChunk[],
  topK: number
): ScoredChunk[] {
  const queryTokens = tokenize(question);

  return chunks
    .map((chunk) => {
      const vectorScore = cosineSimilarity(queryEmbedding, chunk.embedding, chunk.norm);
      const lexicalScore = lexicalOverlap(queryTokens, chunk.text);
      const score = vectorScore * 0.84 + lexicalScore * 0.16;

      return {
        ...chunk,
        score,
        vectorScore,
        lexicalScore
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function cosineSimilarity(query: number[], target: number[], targetNorm: number): number {
  let dot = 0;
  let queryNorm = 0;

  for (let index = 0; index < query.length && index < target.length; index += 1) {
    dot += query[index] * target[index];
    queryNorm += query[index] * query[index];
  }

  const denominator = Math.sqrt(queryNorm) * targetNorm;
  return denominator > 0 ? dot / denominator : 0;
}

function lexicalOverlap(queryTokens: Set<string>, text: string): number {
  if (queryTokens.size === 0) {
    return 0;
  }

  const textTokens = tokenize(text);
  let hits = 0;
  for (const token of queryTokens) {
    if (textTokens.has(token)) {
      hits += 1;
    }
  }

  return hits / queryTokens.size;
}

function tokenize(text: string): Set<string> {
  const words = text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .match(/[a-z0-9]{3,}/g);

  return new Set(words ?? []);
}

function buildContext(chunks: ScoredChunk[]): string {
  return chunks
    .map((chunk) => chunk.text)
    .join("\n\n---\n\n");
}
