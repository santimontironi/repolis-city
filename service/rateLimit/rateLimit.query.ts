import { prisma } from "@/lib/db/prisma";
import { config } from "@/lib/config";

// Análisis de una IP dentro de la ventana del límite.
export function countRecent(ipHash: string) {
  return prisma.rateLimit.count({
    where: { ipHash, createdAt: { gte: new Date(Date.now() - config.RATE_LIMIT_WINDOW_MS) } },
  });
}
