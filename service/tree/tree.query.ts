import { githubFetch, GitHubError } from "@/lib/github/client";

type TreeResponse = { truncated: boolean; tree: { path: string; type: string; size?: number }[] };

// Todos los archivos del repo; los submódulos y carpetas (type !== "blob") quedan afuera.
export async function getFiles(owner: string, repo: string, treeSha: string, signal?: AbortSignal) {
  const { data } = await githubFetch<TreeResponse>(
    `/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`,
    signal,
  );
  // GitHub corta los árboles enormes: no se puede armar una ciudad incompleta.
  if (data.truncated) throw new GitHubError("REPO_TOO_LARGE");

  return data.tree
    .filter((entry) => entry.type === "blob")
    .map((entry) => ({ path: entry.path, size: entry.size ?? 0 }));
}
