import pLimit from "p-limit";
import { config } from "@/lib/config";
import { GitHubError } from "@/lib/github/client";
import { buildHierarchy } from "@/lib/analysis/buildHierarchy";
import { layout } from "@/lib/analysis/layout";
import { addCommit, applyMetrics, createMetrics } from "@/lib/analysis/metrics";
import { computeHeat } from "@/lib/analysis/heat";
import { getRepo } from "@/service/repo/repo.query";
import { getFiles } from "@/service/tree/tree.query";
import { getCommitFiles, listCommits } from "@/service/commits/commits.query";
import type { City } from "@/lib/validations/city";
import type { StreamEvent } from "@/lib/validations/stream";

type AnalyzeOptions = {
  owner: string;
  repo: string;
  signal?: AbortSignal;
  emit: (event: StreamEvent) => void;
};

// Analiza un repo de punta a punta (§7.4). No sabe de HTTP ni de la base: lo usan la API y el seed.
export async function analyze({ owner, repo, signal, emit }: AnalyzeOptions): Promise<City> {
  emit({ type: "progress", stage: "repo" });
  const info = await getRepo(owner, repo, signal);
  const { fullName, description, stars, defaultBranch, headSha } = info;
  emit({ type: "meta", data: { fullName, description, stars, defaultBranch, headSha } });

  emit({ type: "progress", stage: "tree" });
  const files = (await getFiles(owner, repo, info.treeSha, signal)).filter(
    (file) => !config.IGNORED_PATTERNS.some((pattern) => pattern.test(file.path)),
  );
  if (files.length === 0) throw new GitHubError("REPO_EMPTY");
  if (files.length > config.MAX_FILES) throw new GitHubError("REPO_TOO_LARGE");

  emit({ type: "progress", stage: "layout" });
  const scene = layout(buildHierarchy(files));
  emit({ type: "layout", data: scene });

  emit({ type: "progress", stage: "commits", done: 0 });
  // Desde headSha y no desde el nombre de la rama: así los commits salen del mismo HEAD que el árbol.
  const commits = await listCommits(owner, repo, headSha, signal);
  const metrics = createMetrics(scene.buildings);
  const limit = pLimit(config.COMMIT_CONCURRENCY);
  let skipped = 0;

  for (let start = 0; start < commits.length; start += config.COMMIT_CHUNK_SIZE) {
    const chunk = commits.slice(start, start + config.COMMIT_CHUNK_SIZE);
    const details = await Promise.all(
      chunk.map((commit) => limit(() => getCommitFiles(owner, repo, commit.sha, signal))),
    );

    // Los detalles llegan en paralelo, pero se suman en orden: addCommit necesita ir del más nuevo al más viejo.
    const touched = new Set<number>();
    chunk.forEach((commit, i) => {
      if (details[i].length > config.MAX_FILES_PER_COMMIT) {
        skipped++;
        return;
      }
      for (const index of addCommit(metrics, commit, details[i])) touched.add(index);
    });

    emit({
      type: "metrics",
      data: { counts: [...touched].map((index) => [index, metrics.files[index].commits]) },
    });
    emit({ type: "progress", stage: "commits", done: start + chunk.length, total: commits.length });
  }

  const buildings = applyMetrics(scene.buildings, metrics);
  const heat = computeHeat(buildings.map((building) => building.commits));
  const now = new Date().toISOString();

  return {
    owner,
    repo,
    fullName,
    description,
    stars,
    defaultBranch,
    headSha,
    featured: false,
    analyzedAt: now,
    checkedAt: now,
    stats: {
      files: files.length,
      folders: scene.districts.length - 1, // sin contar la raíz
      totalSize: files.reduce((total, file) => total + file.size, 0),
      commitsAnalyzed: commits.length - skipped,
      commitsSkipped: skipped,
      windowFrom: commits.at(-1)?.date ?? null,
      windowTo: commits[0]?.date ?? null,
    },
    world: scene.world,
    districts: scene.districts,
    buildings: buildings.map((building, i) => ({ ...building, heat: heat[i] })),
  };
}
