import type { RagChunk, TextPage } from "./types.js";

type ChunkInput = {
  sourceId: string;
  sourceTitle: string;
  fileName: string;
  relativePath: string;
  pages: TextPage[];
  chunkSize?: number;
  overlap?: number;
};

type DraftChunk = Omit<RagChunk, "embedding" | "norm">;

export function chunkPdfPages(input: ChunkInput): DraftChunk[] {
  const chunkSize = input.chunkSize ?? 2_400;
  const overlap = input.overlap ?? 320;
  const chunks: DraftChunk[] = [];
  let current = "";
  let pageStart = input.pages[0]?.pageNumber ?? 1;
  let pageEnd = pageStart;

  const flush = () => {
    const text = current.trim();
    if (!text) {
      return;
    }

    const chunkIndex = chunks.length;
    chunks.push({
      id: `${input.sourceId}-${chunkIndex.toString().padStart(5, "0")}`,
      sourceId: input.sourceId,
      sourceTitle: input.sourceTitle,
      fileName: input.fileName,
      relativePath: input.relativePath,
      chunkIndex,
      pageStart,
      pageEnd,
      text
    });

    const retained = text.slice(Math.max(0, text.length - overlap)).trim();
    current = retained ? `${retained}\n` : "";
    pageStart = pageEnd;
  };

  for (const page of input.pages) {
    const paragraphs = splitPageIntoParagraphs(page.text);

    for (const paragraph of paragraphs) {
      if (!paragraph) {
        continue;
      }

      if (current.length + paragraph.length > chunkSize && current.length > 0) {
        flush();
      }

      if (!current.trim()) {
        pageStart = page.pageNumber;
      }

      pageEnd = page.pageNumber;
      current += `Page ${page.pageNumber}: ${paragraph}\n\n`;

      while (current.length > chunkSize * 1.5) {
        flush();
      }
    }
  }

  current = current.trim();
  if (current.length > 0) {
    const chunkIndex = chunks.length;
    chunks.push({
      id: `${input.sourceId}-${chunkIndex.toString().padStart(5, "0")}`,
      sourceId: input.sourceId,
      sourceTitle: input.sourceTitle,
      fileName: input.fileName,
      relativePath: input.relativePath,
      chunkIndex,
      pageStart,
      pageEnd,
      text: current
    });
  }

  return chunks;
}

function splitPageIntoParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}|(?<=[.!?;:])\s+(?=[A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜŸ])/g)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter((part) => part.length > 20);
}

