import { config } from "@/lib/config";
import { githubFetch, GitHubError } from "@/lib/github/client";

type RepoResponse = {
  full_name: string;
  description: string | null;
  stargazers_count: number;
  default_branch: string;
  size: number;
};
type BranchResponse = { commit: { sha: string; commit: { tree: { sha: string } } } };

// Datos del repo y SHAs del HEAD y del árbol de la rama por defecto.
export async function getRepo(owner: string, repo: string, signal?: AbortSignal) {
  const { data, remaining, resetAt } = await githubFetch<RepoResponse>(`/repos/${owner}/${repo}`, signal);
  if (data.size === 0) throw new GitHubError("REPO_EMPTY");
  if (remaining < config.MIN_RATE_LIMIT_REMAINING) throw new GitHubError("RATE_LIMITED", resetAt);

  const { data: branch } = await githubFetch<BranchResponse>(
    `/repos/${owner}/${repo}/branches/${encodeURIComponent(data.default_branch)}`,
    signal,
  );

  return {
    fullName: data.full_name,
    description: data.description,
    stars: data.stargazers_count,
    defaultBranch: data.default_branch,
    headSha: branch.commit.sha,
    treeSha: branch.commit.commit.tree.sha,
  };
}
