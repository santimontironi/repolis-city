import { buildHierarchy } from "@/lib/analysis/buildHierarchy";
import { layout } from "@/lib/analysis/layout";
import { upsertCity } from "@/service/city/city.action";
import { findByRepo, listAll } from "@/service/city/city.query";

// Recalcula el layout de las ciudades guardadas cuando cambia config.LAYOUT, sin volver a pedir nada a GitHub:
// el layout solo depende de las rutas y los tamaños, y las métricas de cada archivo se conservan por ruta.
async function main() {
  for (const { owner, repo } of await listAll()) {
    const city = await findByRepo(owner, repo);
    if (!city) continue;
    const previous = new Map(city.buildings.map((building) => [building.path, building]));
    const scene = layout(buildHierarchy(city.buildings));
    const buildings = scene.buildings.map((building) => {
      const { commits, linesChanged, topAuthors, authorsCount, lastModified, heat } = previous.get(building.path) ?? building;
      return { ...building, commits, linesChanged, topAuthors, authorsCount, lastModified, heat };
    });
    await upsertCity({ ...city, world: scene.world, districts: scene.districts, buildings });
    console.log(`${owner}/${repo}: mundo ${scene.world.w}, ${scene.districts.length - 1} carpetas`);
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
