"use client";

import { useMemo, useSyncExternalStore } from "react";
import RecentCityRow from "@/components/ui/RecentCityRow";
import SectionHeading from "@/components/ui/SectionHeading";
import { parseRecentCities, readRecentRaw } from "@/lib/recentCities";

// Se actualiza si otra pestaña visita una ciudad.
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

// Últimas ciudades abiertas en este navegador. Se muestra aunque esté vacía: el header siempre enlaza a #recientes.
export default function RecentCities() {
  // En el servidor no hay localStorage: arranca vacía y se completa al hidratar.
  const raw = useSyncExternalStore(subscribe, readRecentRaw, () => null);
  const recent = useMemo(() => parseRecentCities(raw), [raw]);

  return (
    <section id="recientes" aria-labelledby="recent-title" className="mx-auto w-full max-w-6xl px-5 pt-24 md:px-8 md:pt-30">
      <SectionHeading id="recent-title" kicker="03 — VISITADAS" title="Volvé a donde estabas" />
      {recent.length > 0 ? (
        <ul className="mt-10 divide-y divide-line overflow-hidden rounded-xl border border-line">
          {recent.map((fullName) => (
            <RecentCityRow key={fullName} fullName={fullName} />
          ))}
        </ul>
      ) : (
        <p className="mt-10 flex items-center gap-3 rounded-xl border border-dashed border-line px-4 py-5 text-muted">
          <i className="bi bi-clock-history" aria-hidden="true" />
          Todavía no visitaste ninguna ciudad. Las que abras van a aparecer acá.
        </p>
      )}
    </section>
  );
}
