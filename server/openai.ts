import OpenAI from "openai";
import { config } from "./config.js";

let client: OpenAI | null = null;

export function hasOpenAIKey(): boolean {
  return Boolean(config.openaiApiKey);
}

export function getOpenAI(): OpenAI {
  if (!config.openaiApiKey) {
    throw new Error("OPENAI_API_KEY est absent. Ajoutez-le dans .env puis relancez le serveur.");
  }

  if (!client) {
    client = new OpenAI({ apiKey: config.openaiApiKey });
  }

  return client;
}

export async function createEmbedding(input: string): Promise<number[]> {
  const response = await getOpenAI().embeddings.create({
    model: config.embeddingModel,
    input,
    dimensions: config.embeddingDimensions
  });

  return response.data[0].embedding;
}

export async function createEmbeddings(inputs: string[]): Promise<number[][]> {
  const response = await getOpenAI().embeddings.create({
    model: config.embeddingModel,
    input: inputs,
    dimensions: config.embeddingDimensions
  });

  return response.data.map((item) => item.embedding);
}

