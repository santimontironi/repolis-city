"use client";

import { useMemo, useState } from "react";
import { useCityStore } from "@/store/cityStore";

// Orden de árbol: cada carpeta seguida de sus subcarpetas (comparar por segmentos evita que "a-b" caiga entre "a" y "a/b").
function byTree(a: string, b: string) {
  const [as, bs] = [a.split("/"), b.split("/")];
  for (let i = 0; i < Math.min(as.length, bs.length); i++) {
    if (as[i] !== bs[i]) return as[i].localeCompare(bs[i]);
  }
  return as.length - bs.length;
}

// Archivos que muestra la búsqueda: más que esto no se recorre a ojo.
const MAX_FILES = 50;

// Atajos a cada carpeta del repo: tocar una la eleva y la cámara viaja hasta ella (§10.7), sin navegar la ciudad.
export default function FolderList() {
  const districts = useCityStore((s) => s.city?.districts);
  const buildings = useCityStore((s) => s.city?.buildings);
  const raisedPath = useCityStore((s) => s.raisedPath);
  const selectedIndex = useCityStore((s) => s.selectedIndex);
  const [query, setQuery] = useState("");
  // null: según el ancho (abierta en desktop, cerrada en mobile); después, lo que elija la persona.
  const [open, setOpen] = useState<boolean | null>(null);

  const folders = useMemo(() => {
    // Archivos por carpeta, contando los de sus subcarpetas.
    const files = new Map<string, number>();
    for (const { path } of buildings ?? []) {
      const parts = path.split("/").slice(0, -1);
      parts.forEach((_, i) => {
        const folder = parts.slice(0, i + 1).join("/");
        files.set(folder, (files.get(folder) ?? 0) + 1);
      });
    }
    return (districts ?? [])
      .filter((d) => d.level > 0)
      .sort((a, b) => byTree(a.path, b.path))
      .map((d) => ({ path: d.path, name: d.name, level: d.level, files: files.get(d.path) ?? 0 }));
  }, [districts, buildings]);

  if (!districts || !buildings || folders.length === 0) return null;

  const filter = query.trim().toLowerCase();
  const shown = filter ? folders.filter((f) => f.path.toLowerCase().includes(filter)) : folders;
  // Los archivos solo aparecen al buscar: sin filtro serían miles. El índice es el del edificio en la escena.
  const files = filter
    ? buildings.flatMap((b, index) => (b.path.toLowerCase().includes(filter) ? [{ path: b.path, index }] : []))
    : [];

  const isDesktop = () => window.matchMedia("(min-width: 48rem)").matches;

  function toggle() {
    setOpen(!(open ?? isDesktop()));
  }

  // En mobile la lista tapa la ciudad: se cierra al elegir, para ver cómo sube la carpeta.
  function pick(path: string | null) {
    useCityStore.setState({ raisedPath: path });
    if (!isDesktop()) setOpen(false);
  }

  // Elevar la carpeta del archivo lleva la cámara hasta él; los de la raíz solo se seleccionan.
  function pickFile(path: string, index: number) {
    const folder = path.split("/").slice(0, -1).join("/");
    useCityStore.setState({ raisedPath: folder || null, selectedIndex: index });
    if (!isDesktop()) setOpen(false);
  }

  return (
    <div className="pointer-events-auto absolute top-4 left-4 flex max-h-[calc(100%-2rem)] w-72 max-w-[calc(100%-2rem)] flex-col">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open ?? undefined}
        aria-controls="folder-list"
        className="flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg border border-line bg-dominant/85 px-3 text-sm font-medium text-ink backdrop-blur-md transition-colors duration-150 hover:bg-structural focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <i className="bi bi-folder2 text-accent" aria-hidden="true" />
        Carpetas
        <span className="text-muted">{folders.length}</span>
        <i
          className={`bi bi-chevron-down text-xs text-muted transition-transform duration-150 motion-reduce:transition-none ${
            open === false ? "-rotate-90" : open === null ? "max-md:-rotate-90" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <nav
        id="folder-list"
        aria-label="Carpetas y archivos del repo"
        className={`mt-2 min-h-0 flex-col overflow-hidden rounded-lg border border-line bg-dominant/85 backdrop-blur-md ${
          open === null ? "flex max-md:hidden" : open ? "flex" : "hidden"
        }`}
      >
        <label className="flex items-center gap-2 border-b border-line px-3">
          <i className="bi bi-search text-sm text-muted" aria-hidden="true" />
          <span className="sr-only">Buscar carpeta o archivo</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar carpeta o archivo"
            className="min-h-11 w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
        </label>

        <ul className="scrollbar-themed min-h-0 overflow-y-auto overscroll-contain p-1.5">
          {shown.map((folder) => {
            const active = folder.path === raisedPath;
            return (
              <li key={folder.path}>
                <button
                  type="button"
                  aria-current={active || undefined}
                  title={folder.path}
                  onClick={() => pick(active ? null : folder.path)}
                  onPointerEnter={() => useCityStore.setState({ hoveredPath: folder.path })}
                  onPointerLeave={() => useCityStore.setState({ hoveredPath: null })}
                  // Con filtro se muestra la ruta completa y sin sangría: el árbol ya no se ve entero.
                  style={{ paddingLeft: filter ? undefined : `${0.5 + (folder.level - 1) * 0.875}rem` }}
                  className="flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm text-muted transition-colors duration-150 hover:bg-structural hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-current:bg-accent/15 aria-current:text-ink motion-reduce:transition-none"
                >
                  <i
                    className={`bi ${active ? "bi-folder2-open text-accent" : "bi-folder2"} shrink-0`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate font-mono">{filter ? folder.path : folder.name}</span>
                  <span className="shrink-0 text-xs text-muted/70 tabular-nums">{folder.files}</span>
                </button>
              </li>
            );
          })}
          {files.slice(0, MAX_FILES).map((file) => (
            <li key={file.path}>
              <button
                type="button"
                aria-current={file.index === selectedIndex || undefined}
                title={file.path}
                onClick={() => pickFile(file.path, file.index)}
                className="flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-sm text-muted transition-colors duration-150 hover:bg-structural hover:text-ink focus-visible:outline-2 focus-visible:outline-accent aria-current:bg-accent/15 aria-current:text-ink motion-reduce:transition-none"
              >
                <i className="bi bi-file-earmark shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-mono">{file.path}</span>
              </button>
            </li>
          ))}
          {files.length > MAX_FILES && (
            <li className="px-2 py-2 text-xs text-muted">
              Y {(files.length - MAX_FILES).toLocaleString("es-AR")} archivos más: afiná la búsqueda.
            </li>
          )}
          {shown.length === 0 && files.length === 0 && <li className="px-2 py-3 text-sm text-muted">Nada coincide.</li>}
        </ul>
      </nav>
    </div>
  );
}
