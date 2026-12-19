"use client";

import { useCityStore } from "@/store/cityStore";

function stageLabel(stage: string) {
  switch (stage) {
    case "repo":
      return "Leyendo el repositorio";
    case "tree":
      return "Recorriendo los archivos";
    case "layout":
      return "Trazando el plano";
    case "commits":
      return "Analizando la actividad";
    default:
      return "Guardando la ciudad";
  }
}

export default function ProgressPanel() {
  const status = useCityStore((s) => s.status);
  const progress = useCityStore((s) => s.progress);
  if (status !== "analyzing") return null;

  const percent = progress?.total ? Math.round(((progress.done ?? 0) / progress.total) * 100) : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex w-72 flex-col gap-2 rounded-md border border-line bg-structural/90 px-4 py-3 backdrop-blur-sm"
    >
      <p className="flex items-center gap-2 text-sm text-ink">
        <i className="bi bi-arrow-repeat animate-spin text-muted motion-reduce:animate-none" aria-hidden="true" />
        {stageLabel(progress?.stage ?? "repo")}
        {percent !== null && <span className="ml-auto font-mono text-xs text-muted">{percent}%</span>}
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-line">
        <div
          className="h-full bg-heat-mid transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${percent ?? 8}%` }}
        />
      </div>
    </div>
  );
}
