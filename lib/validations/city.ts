import { z } from "zod";

// Barrio: una carpeta del repo, dibujada como plataforma que contiene edificios y otros barrios.
export const districtSchema = z.object({
  path: z.string(), // '' para la raíz
  name: z.string(),
  level: z.number().int().min(0), // 0 = raíz
  x: z.number(),
  z: z.number(),
  w: z.number(),
  d: z.number(),
  y: z.number(), // base de la plataforma
});

// Edificio: un archivo del repo, con su posición en la escena y sus métricas de actividad.
export const buildingSchema = z.object({
  path: z.string(),
  name: z.string(),
  ext: z.string(), // en minúscula, '' si no tiene
  size: z.number().int().min(0), // bytes
  x: z.number(),
  z: z.number(),
  w: z.number(),
  h: z.number(),
  y: z.number(),
  commits: z.number().int().min(0),
  linesChanged: z.number().int().min(0),
  topAuthors: z.array(z.string()).max(3),
  authorsCount: z.number().int().min(0),
  lastModified: z.iso.datetime().nullable(), // null si no aparece en la ventana
  heat: z.number().min(0).max(1),
});

// Ciudad: el resultado completo del análisis de un repo; es lo que se guarda en la base y dibuja el cliente.
export const citySchema = z.object({
  owner: z.string(),
  repo: z.string(),
  fullName: z.string(),
  description: z.string().nullable(),
  stars: z.number().int().min(0),
  defaultBranch: z.string(),
  headSha: z.string(),
  featured: z.boolean(),
  analyzedAt: z.iso.datetime(),
  checkedAt: z.iso.datetime(),
  stats: z.object({
    files: z.number().int().min(0),
    folders: z.number().int().min(0),
    totalSize: z.number().int().min(0),
    commitsAnalyzed: z.number().int().min(0),
    commitsSkipped: z.number().int().min(0),
    windowFrom: z.iso.datetime().nullable(),
    windowTo: z.iso.datetime().nullable(),
  }),
  world: z.object({ w: z.number(), d: z.number() }),
  districts: z.array(districtSchema),
  buildings: z.array(buildingSchema), // el índice es el instanceId en la escena
});

export type District = z.infer<typeof districtSchema>;
export type Building = z.infer<typeof buildingSchema>;
export type City = z.infer<typeof citySchema>;
