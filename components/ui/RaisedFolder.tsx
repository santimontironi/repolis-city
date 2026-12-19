"use client";

import { useEffect } from "react";
import { useCityStore } from "@/store/cityStore";

function lower() {
  useCityStore.setState({ raisedPath: null });
}

// Carpeta elevada y cómo bajarla (botón, Esc o click afuera). Sin ninguna elevada, en mobile cuenta que se puede.
export default function RaisedFolder() {
  const raisedPath = useCityStore((s) => s.raisedPath);
  const hasCity = useCityStore((s) => Boolean(s.city));

  useEffect(() => {
    if (!raisedPath) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && lower();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [raisedPath]);

  if (!hasCity) return null;

  if (!raisedPath) {
    return (
      <p className="rounded-full border border-line bg-dominant/85 px-3 py-1.5 text-xs text-muted backdrop-blur-md md:hidden">
        <i className="bi bi-arrow-bar-up mr-1.5" aria-hidden="true" />
        Tocá una carpeta para elevarla
      </p>
    );
  }

  return (
    <div
      role="status"
      className="pointer-events-auto flex max-w-full items-center gap-2 rounded-full border border-accent/40 bg-dominant/85 py-1 pr-1 pl-4 shadow-lg shadow-black/40 backdrop-blur-md"
    >
      <i className="bi bi-folder2-open text-accent" aria-hidden="true" />
      <span className="truncate font-mono text-sm text-ink">{raisedPath}</span>
      <button
        type="button"
        onClick={lower}
        className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm text-muted transition-colors duration-150 hover:bg-line hover:text-ink focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none md:min-h-9"
      >
        <i className="bi bi-arrow-bar-down" aria-hidden="true" />
        Bajar
        <kbd className="rounded border border-line bg-structural px-1 font-mono text-[11px] max-md:hidden">Esc</kbd>
      </button>
    </div>
  );
}
