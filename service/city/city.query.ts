import { prisma } from "@/lib/db/prisma";
import { toCity } from "@/lib/db/cityMapper";

// Ciudad completa de un repo, o null si nunca se analizó.
export async function findByRepo(owner: string, repo: string) {
  const row = await prisma.city.findUnique({ where: { owner_repo: { owner, repo } } });
  return row ? toCity(row) : null;
}

// Tarjetas de la home: solo columnas livianas, sin districts ni buildings.
export function listFeatured() {
  return prisma.city.findMany({
    where: { featured: true },
    select: { owner: true, repo: true, description: true, stars: true, files: true },
    orderBy: { stars: "desc" },
  });
}

// Solo el HEAD guardado: alcanza para saber si la ciudad existe y si cambió, sin traer los edificios.
export async function findHeadSha(owner: string, repo: string) {
  const row = await prisma.city.findUnique({ where: { owner_repo: { owner, repo } }, select: { headSha: true } });
  return row?.headSha ?? null;
}

// Todas las ciudades guardadas, solo la clave: lo usa el script que recalcula el layout.
export function listAll() {
  return prisma.city.findMany({ select: { owner: true, repo: true } });
}
