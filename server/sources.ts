import crypto from "node:crypto";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";
import type { PdfSource } from "./types.js";

export function titleFromFileName(fileName: string): string {
  return path
    .basename(fileName, path.extname(fileName))
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sourceIdFromPath(filePath: string): string {
  return crypto
    .createHash("sha1")
    .update(path.relative(config.rootDir, filePath).toLowerCase())
    .digest("hex")
    .slice(0, 12);
}

export async function listPdfSources(): Promise<PdfSource[]> {
  const entries = await readdir(config.sourcesDir, { withFileTypes: true });
  const pdfs = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".pdf"))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));

  return Promise.all(
    pdfs.map(async (entry) => {
      const absolutePath = path.join(config.sourcesDir, entry.name);
      const stats = await stat(absolutePath);

      return {
        id: sourceIdFromPath(absolutePath),
        title: titleFromFileName(entry.name),
        fileName: entry.name,
        relativePath: path.relative(config.rootDir, absolutePath),
        size: stats.size
      };
    })
  );
}

