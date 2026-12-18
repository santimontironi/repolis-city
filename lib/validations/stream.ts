import { z } from "zod";
import { citySchema } from "@/lib/validations/city";

// Códigos de error que la API le puede devolver al cliente (§8.3).
export const errorCodeSchema = z.enum([
  "INVALID_URL",
  "REPO_NOT_FOUND",
  "REPO_EMPTY",
  "REPO_TOO_LARGE",
  "RATE_LIMITED",
  "IP_LIMIT",
  "GITHUB_ERROR",
  "INTERNAL",
]);

// Eventos que /api/analyze emite por el stream, uno por línea; el campo "type" indica cuál es.
export const streamEventSchema = z.discriminatedUnion("type", [
  // Avance del análisis, para el panel de progreso.
  z.object({
    type: z.literal("progress"),
    stage: z.enum(["repo", "tree", "layout", "commits", "saving"]),
    done: z.number().int().min(0).optional(),
    total: z.number().int().min(0).optional(),
  }),
  // Datos básicos del repo, apenas se consultan.
  z.object({
    type: z.literal("meta"),
    data: citySchema.pick({ fullName: true, description: true, stars: true, defaultBranch: true, headSha: true }),
  }),
  // La ciudad ya ubicada en el plano, con las métricas de los edificios en 0.
  z.object({
    type: z.literal("layout"),
    data: citySchema.pick({ world: true, districts: true, buildings: true }),
  }),
  // Commits acumulados por edificio tras cada tanda: [índice del edificio, commits].
  z.object({
    type: z.literal("metrics"),
    data: z.object({ counts: z.array(z.tuple([z.number().int().min(0), z.number().int().min(0)])) }),
  }),
  // La ciudad ya estaba en la base: el cliente la lee de ahí.
  z.object({ type: z.literal("cached") }),
  // Se pidió actualizar pero el repo no cambió desde el último análisis.
  z.object({ type: z.literal("unchanged") }),
  // Análisis terminado: la ciudad final, que reemplaza a los datos en vivo.
  z.object({ type: z.literal("done"), data: citySchema }),
  // El análisis falló; resetAt indica cuándo se libera el rate limit de GitHub.
  z.object({
    type: z.literal("error"),
    code: errorCodeSchema,
    message: z.string(),
    resetAt: z.iso.datetime().optional(),
  }),
]);

export type ErrorCode = z.infer<typeof errorCodeSchema>;
export type StreamEvent = z.infer<typeof streamEventSchema>;
