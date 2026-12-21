"use client";

import { useMemo, useSyncExternalStore } from "react";
import ExampleRepoLink from "@/components/ui/ExampleRepoLink";
import { parseRecentCities, readRecentRaw } from "@/lib/recentCities";

// Se actualiza si otra pestaña visita una ciudad.
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

// Chips con las últimas ciudades que se abrieron en este navegador; en el servidor no hay ninguna.
export default function RecentCities() {
  const raw = useSyncExternalStore(subscribe, readRecentRaw, () => null);
  const recent = useMemo(() => parseRecentCities(raw), [raw]);
  if (recent.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-muted">
      <span id="recent-title">Visitaste hace poco</span>
      <ul aria-labelledby="recent-title" className="flex flex-wrap justify-center gap-2">
        {recent.map((fullName) => (
          <ExampleRepoLink key={fullName} fullName={fullName} />
        ))}
      </ul>
    </div>
  );
}
