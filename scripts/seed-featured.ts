import { analyze } from "@/lib/analysis/analyze";
import { config } from "@/lib/config";
import { upsertCity } from "@/service/city/city.action";

// Analiza las ciudades destacadas y las guarda con featured: true (§12). Volver a correrlo las actualiza.
async function main() {
  for (const fullName of config.FEATURED_REPOS) {
    const [owner, repo] = fullName.split("/");
    process.stdout.write(`${fullName}… `);
    const city = await analyze({ owner, repo, emit: () => {} });
    await upsertCity({ ...city, featured: true });
    console.log(`${city.stats.files} archivos, ${city.stats.commitsAnalyzed} commits`);
  }
}

// process.exit: el pool de conexiones de Prisma mantendría vivo el proceso.
main().then(
  () => process.exit(0),
  (error: unknown) => {
    console.error(error);
    process.exit(1);
  },
);
