import type { ErrorCode } from "@/lib/validations/stream";

// Error con un código de §8.3: la API lo convierte en el evento "error" del stream.
export class GitHubError extends Error {
  constructor(
    public code: ErrorCode,
    public resetAt?: string,
  ) {
    super(code);
  }
}

export async function githubFetch<T>(path: string, signal?: AbortSignal) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
    },
    signal,
  });
  const remaining = Number(response.headers.get("x-ratelimit-remaining"));
  // x-ratelimit-reset viene en segundos desde epoch.
  const resetAt = new Date(Number(response.headers.get("x-ratelimit-reset")) * 1000).toISOString();

  if (response.status === 404) throw new GitHubError("REPO_NOT_FOUND");
  if ((response.status === 403 || response.status === 429) && remaining === 0) {
    throw new GitHubError("RATE_LIMITED", resetAt);
  }
  if (!response.ok) throw new GitHubError("GITHUB_ERROR");

  return { data: (await response.json()) as T, remaining, resetAt };
}
