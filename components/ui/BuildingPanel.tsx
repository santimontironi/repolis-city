"use client";

import { useEffect } from "react";
import PanelRow from "@/components/ui/PanelRow";
import { useCityStore } from "@/store/cityStore";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const dateFormat = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", year: "numeric" });

function close() {
  useCityStore.setState({ selectedIndex: null });
}

// Detalle del edificio seleccionado: hoja inferior en mobile, panel lateral desde md.
export default function BuildingPanel() {
  const building = useCityStore((s) => (s.selectedIndex === null ? null : s.city?.buildings[s.selectedIndex]));
  const liveCommits = useCityStore((s) => (s.selectedIndex === null ? undefined : s.liveCommits[s.selectedIndex]));
  const fullName = useCityStore((s) => s.city?.fullName);
  const defaultBranch = useCityStore((s) => s.city?.defaultBranch);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!building) return null;

  const otherAuthors = building.authorsCount - building.topAuthors.length;

  return (
    <aside
      aria-labelledby="building-panel-title"
      className="pointer-events-auto absolute inset-x-0 bottom-0 scrollbar-themed max-h-[60dvh] overflow-y-auto rounded-t-lg border-t border-line bg-structural p-5 md:inset-x-auto md:top-20 md:right-4 md:bottom-auto md:w-96 md:rounded-lg md:border"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="building-panel-title" className="truncate font-mono text-base font-medium text-ink">
            {building.name}
          </h2>
          <p className="mt-1 font-mono text-xs break-all text-muted">{building.path}</p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Cerrar detalle"
          className="-mt-2 -mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-line hover:text-ink focus-visible:outline-2 focus-visible:outline-muted motion-reduce:transition-none"
        >
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      </div>

      <dl className="mt-4">
        <PanelRow label="Tamaño">{formatSize(building.size)}</PanelRow>
        <PanelRow label="Commits recientes">{liveCommits ?? building.commits}</PanelRow>
        <PanelRow label="Líneas cambiadas">{building.linesChanged.toLocaleString("es-AR")}</PanelRow>
        <PanelRow label="Autores principales">
          {building.topAuthors.length > 0 ? building.topAuthors.join(", ") : "—"}
          {otherAuthors > 0 && <span className="text-muted"> y {otherAuthors} más</span>}
        </PanelRow>
        <PanelRow label="Último cambio">
          {building.lastModified ? dateFormat.format(new Date(building.lastModified)) : "Sin cambios recientes"}
        </PanelRow>
      </dl>

      {fullName && defaultBranch && (
        <a
          href={`https://github.com/${fullName}/blob/${defaultBranch}/${building.path}`}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-ink underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-muted motion-reduce:transition-none"
        >
          <i className="bi bi-github" aria-hidden="true" />
          Ver archivo en GitHub
          <i className="bi bi-box-arrow-up-right text-xs text-muted" aria-hidden="true" />
        </a>
      )}
    </aside>
  );
}
