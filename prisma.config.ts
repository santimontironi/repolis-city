import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// La CLI no lee .env.local por su cuenta (Next.js sí).
config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // process.env y no env(): env() falla si falta la variable, y "prisma generate" (postinstall, CI) no la necesita.
  datasource: { url: process.env.DATABASE_URL },
});
