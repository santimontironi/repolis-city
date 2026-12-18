import { repoSegmentSchema } from "@/lib/validations/api";

// Saca owner y repo de lo que pegó el usuario: URL completa, sin protocolo o "owner/repo" (§6.1).
export function parseRepoUrl(input: string): { owner: string; repo: string } | { error: "INVALID_URL" } {
  const path = input
    .trim()
    .split(/[?#]/)[0] // descarta query string y anclas
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "");
  // Los segmentos después del repo (/tree/..., /blob/...) se ignoran.
  const [owner, repo] = path.split("/");

  const parsedOwner = repoSegmentSchema.safeParse(owner);
  const parsedRepo = repoSegmentSchema.safeParse(repo?.replace(/\.git$/i, ""));
  if (!parsedOwner.success || !parsedRepo.success) return { error: "INVALID_URL" };

  return { owner: parsedOwner.data, repo: parsedRepo.data };
}
