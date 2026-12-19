import { z } from "zod";
import type { City as CityRow, Prisma } from "@/lib/generated/prisma/client";
import { buildingSchema, citySchema, districtSchema, type City } from "@/lib/validations/city";

// Fila de la base → City. Las columnas Json llegan sin tipo, por eso se validan con Zod.
export function toCity(row: CityRow): City {
  return {
    owner: row.owner,
    repo: row.repo,
    fullName: row.fullName,
    description: row.description,
    stars: row.stars,
    defaultBranch: row.defaultBranch,
    headSha: row.headSha,
    featured: row.featured,
    analyzedAt: row.analyzedAt.toISOString(),
    checkedAt: row.checkedAt.toISOString(),
    stats: {
      files: row.files,
      folders: row.folders,
      totalSize: row.totalSize,
      commitsAnalyzed: row.commitsAnalyzed,
      commitsSkipped: row.commitsSkipped,
      windowFrom: row.windowFrom?.toISOString() ?? null,
      windowTo: row.windowTo?.toISOString() ?? null,
    },
    world: { w: row.worldW, d: row.worldD },
    districts: z.array(districtSchema).parse(row.districts),
    buildings: z.array(buildingSchema).parse(row.buildings),
  };
}

// City → datos para Prisma. Valida antes de escribir, así nada inválido llega a las columnas Json.
export function fromCity(input: City): Prisma.CityCreateInput {
  const city = citySchema.parse(input);
  return {
    owner: city.owner,
    repo: city.repo,
    fullName: city.fullName,
    description: city.description,
    stars: city.stars,
    defaultBranch: city.defaultBranch,
    headSha: city.headSha,
    featured: city.featured,
    analyzedAt: new Date(city.analyzedAt),
    checkedAt: new Date(city.checkedAt),
    ...city.stats,
    windowFrom: city.stats.windowFrom && new Date(city.stats.windowFrom),
    windowTo: city.stats.windowTo && new Date(city.stats.windowTo),
    worldW: city.world.w,
    worldD: city.world.d,
    districts: city.districts,
    buildings: city.buildings,
  };
}
