"use client";

import Link from "next/link";
import ScreenshotButton from "@/components/ui/ScreenshotButton";
import { useCityStore } from "@/store/cityStore";

type CityHeaderProps = {
  owner: string;
  repo: string;
  onRefresh: () => void;
};

export default function CityHeader({ owner, repo, onRefresh }: CityHeaderProps) {
  const fullName = useCityStore((s) => s.city?.fullName);
  const stars = useCityStore((s) => s.city?.stars);
  const files = useCityStore((s) => s.city?.stats.files);
  const canRefresh = useCityStore((s) => s.status === "ready");
  const notice = useCityStore((s) => s.notice);

  return (
    <header className="pointer-events-auto flex items-center gap-3 border-b border-line bg-dominant/85 px-4 py-2 backdrop-blur-sm md:px-6">
      <Link
        href="/"
        aria-label="Volver al inicio"
        className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-line hover:text-ink motion-reduce:transition-none"
      >
        <i className="bi bi-arrow-left" aria-hidden="true" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-mono text-sm font-medium text-ink md:text-base">{fullName ?? `${owner}/${repo}`}</h1>
        {stars !== undefined && (
          <p className="flex gap-3 text-xs text-muted">
            <span>
              <i className="bi bi-star-fill mr-1" aria-hidden="true" />
              {stars.toLocaleString("es-AR")} estrellas
            </span>
            {files !== undefined && files > 0 && <span>{files.toLocaleString("es-AR")} archivos</span>}
          </p>
        )}
      </div>
      {notice && (
        <p role="status" className="text-xs text-muted md:text-sm">
          {notice}
        </p>
      )}
      {canRefresh && <ScreenshotButton fileName={`repolis-${owner}-${repo}`} />}
      {canRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-dominant transition-colors duration-150 hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
        >
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Actualizar
        </button>
      )}
    </header>
  );
}
