import Link from "next/link";

type FeaturedCityCardProps = {
  owner: string;
  repo: string;
  description: string | null;
  stars: number;
  files: number;
};

export default function FeaturedCityCard({ owner, repo, description, stars, files }: FeaturedCityCardProps) {
  return (
    <li>
      <Link
        href={`/city/${owner}/${repo}`}
        className="group flex h-full flex-col gap-2.5 rounded-xl border border-line bg-card p-5 transition-[border-color,translate,background-color] duration-150 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="flex min-w-0 flex-col font-mono">
            <span className="truncate text-xs text-muted">{owner}/</span>
            <span className="truncate text-lg font-medium text-ink">{repo}</span>
          </span>
          <i
            className="bi bi-arrow-up-right text-muted transition-colors duration-150 group-hover:text-accent motion-reduce:transition-none"
            aria-hidden="true"
          />
        </span>
        {description && <span className="line-clamp-3 text-sm leading-relaxed text-muted">{description}</span>}
        <span className="mt-auto flex gap-4 border-t border-dashed border-line pt-3 text-sm text-muted">
          <span>
            <i className="bi bi-star-fill mr-1.5 text-heat-low" aria-hidden="true" />
            {stars.toLocaleString("es-AR")}
          </span>
          <span>
            <i className="bi bi-file-earmark mr-1.5" aria-hidden="true" />
            {files.toLocaleString("es-AR")} archivos
          </span>
        </span>
      </Link>
    </li>
  );
}
