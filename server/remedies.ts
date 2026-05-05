import { remedyCatalog, remedyFamilies, type RemedyFamily } from "../shared/remedies.js";
import { loadVectorStore } from "./store.js";
import type { RagChunk } from "./types.js";

export type RemedyIndexTopic = {
  id: string;
  family: RemedyFamily;
  label: string;
  hint: string;
  question: string;
  terms: string[];
  chunkCount: number;
  sourceCount: number;
  matchCount: number;
  coverage: "forte" | "moyenne" | "faible" | "absente";
};

export type RemedyIndexFamily = {
  id: RemedyFamily;
  label: string;
  topicCount: number;
  coveredTopicCount: number;
};

export type RemedyIndex = {
  generatedAt: string | null;
  indexReady: boolean;
  totalChunks: number;
  totalSources: number;
  families: RemedyIndexFamily[];
  topics: RemedyIndexTopic[];
};

let cachedKey = "";
let cachedIndex: RemedyIndex | null = null;

export async function getRemedyIndex(): Promise<RemedyIndex> {
  const store = await loadVectorStore();
  const key = store ? `${store.createdAt}:${store.sources.length}:${store.chunks.length}` : "missing";
  if (cachedIndex && cachedKey === key) {
    return cachedIndex;
  }

  const topics = store
    ? buildTopics(store.chunks)
    : remedyCatalog.map((topic) => ({
        ...topic,
        chunkCount: 0,
        sourceCount: 0,
        matchCount: 0,
        coverage: "absente" as const
      }));

  const families = remedyFamilies.map((family) => {
    const familyTopics = topics.filter((topic) => topic.family === family.id);
    return {
      ...family,
      topicCount: familyTopics.length,
      coveredTopicCount: familyTopics.filter((topic) => topic.chunkCount > 0).length
    };
  });

  cachedIndex = {
    generatedAt: store?.createdAt ?? null,
    indexReady: Boolean(store),
    totalChunks: store?.chunks.length ?? 0,
    totalSources: store?.sources.length ?? 0,
    families,
    topics
  };
  cachedKey = key;
  return cachedIndex;
}

function buildTopics(chunks: RagChunk[]): RemedyIndexTopic[] {
  const preparedChunks = chunks.map((chunk) => ({
    sourceId: chunk.sourceId,
    text: normalize(chunk.text)
  }));

  return remedyCatalog
    .map((topic) => {
      const terms = topic.terms.map(normalize);
      const sourceIds = new Set<string>();
      let chunkCount = 0;
      let matchCount = 0;

      for (const chunk of preparedChunks) {
        let chunkMatches = 0;
        for (const term of terms) {
          chunkMatches += countOccurrences(chunk.text, term);
        }

        if (chunkMatches > 0) {
          chunkCount += 1;
          matchCount += chunkMatches;
          sourceIds.add(chunk.sourceId);
        }
      }

      return {
        ...topic,
        chunkCount,
        sourceCount: sourceIds.size,
        matchCount,
        coverage: coverageFor(chunkCount, sourceIds.size)
      };
    })
    .sort((a, b) => {
      const familyOrder = familyRank(a.family) - familyRank(b.family);
      if (familyOrder !== 0) {
        return familyOrder;
      }

      return b.chunkCount - a.chunkCount || a.label.localeCompare(b.label, "fr");
    });
}

function coverageFor(chunkCount: number, sourceCount: number): RemedyIndexTopic["coverage"] {
  if (chunkCount === 0) {
    return "absente";
  }

  if (chunkCount >= 60 || sourceCount >= 6) {
    return "forte";
  }

  if (chunkCount >= 15 || sourceCount >= 3) {
    return "moyenne";
  }

  return "faible";
}

function familyRank(family: RemedyFamily): number {
  return remedyFamilies.findIndex((item) => item.id === family);
}

function countOccurrences(text: string, term: string): number {
  if (!term) {
    return 0;
  }

  let count = 0;
  let fromIndex = 0;
  while (fromIndex < text.length) {
    const index = text.indexOf(term, fromIndex);
    if (index === -1) {
      break;
    }

    count += 1;
    fromIndex = index + term.length;
  }

  return count;
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}
