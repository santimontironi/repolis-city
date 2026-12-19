"use client";

import { useEffect, useRef } from "react";
import { useCityStore } from "@/store/cityStore";

// Nombre del archivo bajo el puntero. La posición se escribe directo en el DOM para no re-renderizar en cada movimiento.
export default function Tooltip() {
  const name = useCityStore((s) => (s.hoveredIndex === null ? null : s.city?.buildings[s.hoveredIndex]?.name));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (ref.current) ref.current.style.transform = `translate(${event.clientX + 14}px, ${event.clientY + 14}px)`;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-20 rounded-sm border border-line bg-structural px-2 py-1 font-mono text-xs text-ink ${name ? "" : "hidden"}`}
    >
      {name}
    </div>
  );
}
