"use client";

import { useMemo } from "react";
import ColorModeToggle from "@/components/ui/ColorModeToggle";
import ControlHint, { Key } from "@/components/ui/ControlHint";
import LegendSwatch from "@/components/ui/LegendSwatch";
import { HEAT_NONE, languageColor } from "@/lib/colors";
import { useCityStore } from "@/store/cityStore";

const TOP_EXTENSIONS = 8;

function SectionLabel({ children }: { children: string }) {
  return <span className="text-xs font-medium tracking-wider text-muted/80 uppercase">{children}</span>;
}

// Barra inferior de ancho completo, como el header: modo de color, su leyenda y, en desktop, los controles.
export default function Legend() {
  const colorMode = useCityStore((s) => s.colorMode);
  const buildings = useCityStore((s) => s.city?.buildings);

  // Las extensiones más frecuentes del repo; el resto entra en "otros".
  const topExtensions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const building of buildings ?? []) counts.set(building.ext, (counts.get(building.ext) ?? 0) + 1);
    return [...counts]
      .sort((a, b) => b[1] - a[1])
      .slice(0, TOP_EXTENSIONS)
      .map(([ext]) => ext);
  }, [buildings]);

  if (!buildings) return null;

  return (
    <footer
      aria-label="Leyenda"
      className="pointer-events-auto flex flex-col gap-3 border-t border-line bg-dominant/85 px-4 py-3 backdrop-blur-md md:flex-row md:items-center md:gap-6 md:px-6"
    >
      <ColorModeToggle />

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <SectionLabel>{colorMode === "heat" ? "Cambios recientes" : "Extensión"}</SectionLabel>
        {colorMode === "heat" ? (
          <div className="flex items-center gap-4">
            <ul className="shrink-0">
              <LegendSwatch color={HEAT_NONE} label="Sin cambios" />
            </ul>
            <div className="flex max-w-80 min-w-0 flex-1 items-center gap-2 text-sm text-muted">
              <span>Pocos</span>
              <div aria-hidden="true" className="h-2.5 flex-1 rounded-full bg-linear-to-r from-heat-low via-heat-mid to-heat-high" />
              <span>Muchos</span>
            </div>
          </div>
        ) : (
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {topExtensions.map((ext) => (
              <LegendSwatch key={ext} color={languageColor(ext)} label={ext ? `.${ext}` : "sin ext."} />
            ))}
            <LegendSwatch color={HEAT_NONE} label="otros" />
          </ul>
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-1.5 border-l border-line pl-6 max-md:hidden">
        <SectionLabel>Controles</SectionLabel>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
          <ControlHint action="Mover">
            <Key>W</Key>
            <Key>A</Key>
            <Key>S</Key>
            <Key>D</Key>
          </ControlHint>
          <ControlHint action="Girar">
            <Key>Clic der.</Key>
          </ControlHint>
          <ControlHint action="Zoom">
            <Key>Rueda</Key>
          </ControlHint>
          <ControlHint action="Elevar carpeta">
            <Key>Clic</Key>
          </ControlHint>
          <ControlHint action="Bajar">
            <Key>Esc</Key>
          </ControlHint>
        </ul>
      </div>
    </footer>
  );
}
