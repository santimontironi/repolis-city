import { z } from "zod";

// Un segmento de "owner/repo": mismo patrón que acepta parseRepoUrl (§6.1), normalizado a minúscula.
export const repoSegmentSchema = z.string().regex(/^[A-Za-z0-9._-]+$/).toLowerCase();

// Body de POST /api/analyze: qué repo analizar y si forzar la actualización de una ciudad ya guardada.
export const analyzeBodySchema = z.object({
  owner: repoSegmentSchema,
  repo: repoSegmentSchema,
  force: z.boolean().optional(),
});
