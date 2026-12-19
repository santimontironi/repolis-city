import { config } from "@/lib/config";
import { githubFetch } from "@/lib/github/client";

type CommitListItem = {
  sha: string;
  parents: { sha: string }[];
  author: { login: string } | null; // null si el email no está asociado a una cuenta de GitHub
  commit: { author: { name: string; date: string } | null };
};
export type CommitFile = {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  previous_filename?: string;
};
type CommitDetail = { files?: CommitFile[] };

// Commits recientes desde `ref`, del más nuevo al más viejo, sin merges.
export async function listCommits(owner: string, repo: string, ref: string, signal?: AbortSignal) {
  const commits: CommitListItem[] = [];
  for (let page = 1; page <= config.MAX_COMMITS / config.COMMITS_PER_PAGE; page++) {
    const { data } = await githubFetch<CommitListItem[]>(
      `/repos/${owner}/${repo}/commits?sha=${encodeURIComponent(ref)}&per_page=${config.COMMITS_PER_PAGE}&page=${page}`,
      signal,
    );
    commits.push(...data);
    if (data.length < config.COMMITS_PER_PAGE) break; // no hay más páginas
  }

  return commits
    .filter((commit) => commit.parents.length <= 1)
    .map((commit) => ({
      sha: commit.sha,
      author: commit.author?.login ?? commit.commit.author?.name ?? "desconocido",
      date: commit.commit.author?.date ?? null,
    }));
}

// Archivos que tocó un commit, con líneas cambiadas y renombres.
export async function getCommitFiles(owner: string, repo: string, sha: string, signal?: AbortSignal) {
  const { data } = await githubFetch<CommitDetail>(`/repos/${owner}/${repo}/commits/${sha}`, signal);
  return data.files ?? [];
}
