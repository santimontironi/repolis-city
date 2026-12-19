import type { CommitFile } from "@/service/commits/commits.query";
import type { Building } from "@/lib/validations/city";

type FileMetrics = {
  commits: number;
  linesChanged: number;
  authors: Map<string, number>; // autor → commits que hizo sobre el archivo
  lastModified: string | null;
};

export type Metrics = {
  files: FileMetrics[]; // mismo índice que buildings
  indexByPath: Map<string, number>;
  alias: Map<string, string>; // ruta vieja → ruta actual, por renombres
};

export function createMetrics(buildings: Building[]): Metrics {
  return {
    files: buildings.map(() => ({ commits: 0, linesChanged: 0, authors: new Map(), lastModified: null })),
    indexByPath: new Map(buildings.map((building, index) => [building.path, index])),
    alias: new Map(),
  };
}

// Suma un commit a las métricas y devuelve los índices de los edificios que tocó.
// Hay que llamarla del commit más nuevo al más viejo: de eso dependen los renombres y lastModified.
export function addCommit(metrics: Metrics, commit: { author: string; date: string | null }, files: CommitFile[]) {
  const touched: number[] = [];

  for (const file of files) {
    const path = metrics.alias.get(file.filename) ?? file.filename;
    // Los commits más viejos que este todavía usan el nombre anterior: se atribuyen al nombre actual.
    if (file.status === "renamed" && file.previous_filename) metrics.alias.set(file.previous_filename, path);

    const index = metrics.indexByPath.get(path);
    if (index === undefined) continue; // archivo borrado o filtrado: no es un edificio

    const current = metrics.files[index];
    current.commits += 1;
    current.linesChanged += file.additions + file.deletions;
    current.authors.set(commit.author, (current.authors.get(commit.author) ?? 0) + 1);
    current.lastModified ??= commit.date; // el primero que llega es el más nuevo
    touched.push(index);
  }

  return touched;
}

// Vuelca las métricas acumuladas en los edificios (el heat se calcula aparte).
export function applyMetrics(buildings: Building[], metrics: Metrics): Building[] {
  return buildings.map((building, index) => {
    const { commits, linesChanged, authors, lastModified } = metrics.files[index];
    const byCommits = [...authors].sort((a, b) => b[1] - a[1]);
    return {
      ...building,
      commits,
      linesChanged,
      topAuthors: byCommits.slice(0, 3).map(([author]) => author),
      authorsCount: authors.size,
      lastModified,
    };
  });
}
