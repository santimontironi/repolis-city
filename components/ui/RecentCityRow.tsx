import Link from "next/link";

type RecentCityRowProps = {
  fullName: string; // owner/repo
};

// Fila de la lista de visitadas: a propósito no es una tarjeta, para no confundirse con las destacadas.
export default function RecentCityRow({ fullName }: RecentCityRowProps) {
  const [owner, repo] = fullName.split("/");
  return (
    <li>
      <Link
        href={`/city/${fullName}`}
        className="group flex min-h-14 items-center gap-3 px-4 transition-colors duration-150 hover:bg-accent/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <i className="bi bi-clock-history text-muted" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate font-mono">
          <span className="text-muted">{owner}/</span>
          <span className="text-ink">{repo}</span>
        </span>
        <span className="flex items-center gap-1.5 text-sm text-muted transition-colors duration-150 group-hover:text-accent motion-reduce:transition-none">
          Abrir
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </span>
      </Link>
    </li>
  );
}
