import cors from "cors";
import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { config } from "./config.js";
import { answerQuestion, getLibraryStatus } from "./rag.js";
import { getRemedyIndex } from "./remedies.js";

const app = express();
const distDir = path.resolve(config.rootDir, "dist");

const askSchema = z.object({
  language: z.enum(["fr", "en"]).default("fr"),
  question: z.string().min(2).max(2_000),
  memory: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4_000)
      })
    )
    .max(12)
    .optional()
});

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (_request, response) => {
  const status = await getLibraryStatus();
  response.json({ ok: true, ...status });
});

app.get("/api/library", async (_request, response, next) => {
  try {
    response.json(await getLibraryStatus());
  } catch (error) {
    next(error);
  }
});

app.get("/api/remedies", async (_request, response, next) => {
  try {
    response.json(await getRemedyIndex());
  } catch (error) {
    next(error);
  }
});

app.post("/api/ask", async (request, response, next) => {
  try {
    const payload = askSchema.parse(request.body);
    const result = await answerQuestion(payload.question, payload.memory ?? [], payload.language);
    response.json(result);
  } catch (error) {
    next(error);
  }
});

if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((request, response, next) => {
    if (request.path.startsWith("/api")) {
      next();
      return;
    }

    response.sendFile(path.join(distDir, "index.html"));
  });
}

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  if (error instanceof z.ZodError) {
    response.status(400).json({ error: "Requete invalide.", details: error.flatten() });
    return;
  }

  const message = error instanceof Error ? error.message : "Erreur inconnue.";
  const status = /OPENAI_API_KEY|Index vectoriel|introuvable/i.test(message) ? 400 : 500;
  response.status(status).json({ error: message });
});

app.listen(config.port, () => {
  console.log(`Simplicum API ecoute http://localhost:${config.port}`);
});
