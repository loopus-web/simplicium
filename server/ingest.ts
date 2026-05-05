import path from "node:path";
import { config } from "./config.js";
import { chunkPdfPages } from "./chunk.js";
import { createEmbeddings, hasOpenAIKey } from "./openai.js";
import { extractPdfText } from "./pdf.js";
import { listPdfSources } from "./sources.js";
import { saveVectorStore } from "./store.js";
import type { RagChunk, VectorStore } from "./types.js";

const EMBEDDING_BATCH_SIZE = 32;

async function main() {
  if (!hasOpenAIKey()) {
    throw new Error("OPENAI_API_KEY est absent. Copiez .env.example vers .env et renseignez la cle.");
  }

  const sources = await listPdfSources();
  if (sources.length === 0) {
    throw new Error(`Aucun PDF trouve dans ${config.sourcesDir}`);
  }

  const indexedSources = [];
  const chunksWithoutEmbeddings = [];

  console.log(`Simplicum indexe ${sources.length} PDF depuis ${path.relative(config.rootDir, config.sourcesDir)}.`);

  for (const source of sources) {
    const absolutePath = path.resolve(config.rootDir, source.relativePath);
    console.log(`\nLecture: ${source.fileName}`);
    const pdf = await extractPdfText(absolutePath);
    const drafts = chunkPdfPages({
      sourceId: source.id,
      sourceTitle: source.title,
      fileName: source.fileName,
      relativePath: source.relativePath,
      pages: pdf.pages
    });

    indexedSources.push({
      ...source,
      pages: pdf.pageCount,
      chunks: drafts.length
    });
    chunksWithoutEmbeddings.push(...drafts);
    console.log(`  ${pdf.pageCount} pages, ${drafts.length} fragments.`);
  }

  console.log(`\nCreation des embeddings: ${chunksWithoutEmbeddings.length} fragments.`);
  const embeddedChunks: RagChunk[] = [];

  for (let start = 0; start < chunksWithoutEmbeddings.length; start += EMBEDDING_BATCH_SIZE) {
    const batch = chunksWithoutEmbeddings.slice(start, start + EMBEDDING_BATCH_SIZE);
    const embeddings = await createEmbeddings(batch.map((chunk) => chunk.text));

    for (let index = 0; index < batch.length; index += 1) {
      const embedding = embeddings[index];
      embeddedChunks.push({
        ...batch[index],
        embedding,
        norm: vectorNorm(embedding)
      });
    }

    const done = Math.min(start + batch.length, chunksWithoutEmbeddings.length);
    console.log(`  ${done}/${chunksWithoutEmbeddings.length}`);
  }

  const store: VectorStore = {
    version: 1,
    createdAt: new Date().toISOString(),
    embeddingModel: config.embeddingModel,
    embeddingDimensions: config.embeddingDimensions,
    sourceDirectory: path.relative(config.rootDir, config.sourcesDir),
    sources: indexedSources,
    chunks: embeddedChunks
  };

  await saveVectorStore(store);
  console.log(`\nIndex ecrit dans ${path.relative(config.rootDir, config.vectorStorePath)}.`);
}

function vectorNorm(vector: number[]): number {
  return Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

