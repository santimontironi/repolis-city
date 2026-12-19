import { prisma } from "@/lib/db/prisma";
import { config } from "@/lib/config";

// Postgres no tiene TTL: en cada registro se borran las filas que ya salieron de la ventana.
export async function register(ipHash: string) {
  await prisma.rateLimit.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - config.RATE_LIMIT_WINDOW_MS) } },
  });
  await prisma.rateLimit.create({ data: { ipHash } });
}
