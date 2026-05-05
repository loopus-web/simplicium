import "dotenv/config";
import path from "node:path";

const rootDir = process.cwd();

function numberFromEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }

  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? value : fallback;
}

function optionalNumberFromEnv(name: string): number | undefined {
  const raw = process.env[name];
  if (!raw) {
    return undefined;
  }

  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

export const config = {
  rootDir,
  port: numberFromEnv("PORT", 8787),
  sourcesDir: path.resolve(rootDir, process.env.SOURCES_DIR ?? "sources"),
  vectorStorePath: path.resolve(rootDir, process.env.VECTOR_STORE_PATH ?? "data/vector-store.json"),
  openaiApiKey: process.env.OPENAI_API_KEY,
  chatModel: process.env.OPENAI_MODEL ?? "gpt-5.4-mini",
  embeddingModel: process.env.OPENAI_EMBEDDING_MODEL ?? "text-embedding-3-small",
  embeddingDimensions: optionalNumberFromEnv("OPENAI_EMBEDDING_DIMENSIONS") ?? 768,
  ragTopK: numberFromEnv("RAG_TOP_K", 8)
};

