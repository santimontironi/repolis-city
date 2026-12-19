import { prisma } from "@/lib/db/prisma";
import { fromCity } from "@/lib/db/cityMapper";
import type { City } from "@/lib/validations/city";

export async function upsertCity(city: City) {
  const data = fromCity(city);
  await prisma.city.upsert({
    where: { owner_repo: { owner: city.owner, repo: city.repo } },
    create: data,
    // featured solo puede pasar a true (lo hace el seed): un análisis normal nunca lo apaga.
    update: { ...data, featured: city.featured || undefined },
  });
}

// "Actualizar" sin cambios en el repo: solo se registra que se comparó el HEAD.
export async function touchCheckedAt(owner: string, repo: string) {
  await prisma.city.update({
    where: { owner_repo: { owner, repo } },
    data: { checkedAt: new Date() },
  });
}
