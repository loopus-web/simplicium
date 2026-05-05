import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";
import type { VectorStore } from "./types.js";

let cachedStore: VectorStore | null = null;
let cachedMtime = 0;

export async function loadVectorStore(): Promise<VectorStore | null> {
  try {
    const stats = await stat(config.vectorStorePath);
    if (cachedStore && stats.mtimeMs === cachedMtime) {
      return cachedStore;
    }

    const raw = await readFile(config.vectorStorePath, "utf8");
    const parsed = JSON.parse(raw) as VectorStore;
    cachedStore = parsed;
    cachedMtime = stats.mtimeMs;
    return parsed;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function saveVectorStore(store: VectorStore): Promise<void> {
  await mkdir(path.dirname(config.vectorStorePath), { recursive: true });
  await writeFile(config.vectorStorePath, `${JSON.stringify(store)}\n`, "utf8");
  cachedStore = store;
  cachedMtime = Date.now();
}

