export type ChatRole = "user" | "assistant";

export type ClientMessage = {
  role: ChatRole;
  content: string;
};

export type PdfSource = {
  id: string;
  title: string;
  fileName: string;
  relativePath: string;
  size: number;
  pages?: number;
  chunks?: number;
};

export type TextPage = {
  pageNumber: number;
  text: string;
};

export type RagChunk = {
  id: string;
  sourceId: string;
  sourceTitle: string;
  fileName: string;
  relativePath: string;
  chunkIndex: number;
  pageStart: number;
  pageEnd: number;
  text: string;
  embedding: number[];
  norm: number;
};

export type VectorStore = {
  version: 1;
  createdAt: string;
  embeddingModel: string;
  embeddingDimensions?: number;
  sourceDirectory: string;
  sources: PdfSource[];
  chunks: RagChunk[];
};

export type Reference = {
  marker: number;
  chunkId: string;
  title: string;
  fileName: string;
  pageStart: number;
  pageEnd: number;
  excerpt: string;
  score: number;
};

export type AskResult = {
  answer: string;
  references: Reference[];
  model: string;
  retrieved: number;
};

