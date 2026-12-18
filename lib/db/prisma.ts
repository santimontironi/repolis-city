import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

// Se guarda en globalThis para reutilizar el cliente (y su pool de conexiones) entre invocaciones
// y entre recargas del hot reload, en vez de abrir uno nuevo cada vez.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

globalForPrisma.prisma ??= new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

export const prisma = globalForPrisma.prisma;
