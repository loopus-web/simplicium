import { readFile } from "node:fs/promises";
import { PDFParse } from "pdf-parse";
import type { TextPage } from "./types.js";

export type ExtractedPdf = {
  pages: TextPage[];
  pageCount: number;
};

export async function extractPdfText(filePath: string): Promise<ExtractedPdf> {
  const buffer = await readFile(filePath);
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText({ lineThreshold: 1.5 });

    return {
      pageCount: result.total,
      pages: result.pages.map((page) => ({
        pageNumber: page.num,
        text: normalizePdfText(page.text)
      }))
    };
  } finally {
    await parser.destroy().catch(() => undefined);
  }
}

function normalizePdfText(text: string): string {
  return text
    .replace(/\u0000/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

