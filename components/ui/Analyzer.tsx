"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import CityCanvas from "@/components/city/CityCanvas";
import Tooltip from "@/components/city/Tooltip";
import BuildingPanel from "@/components/ui/BuildingPanel";
import CityHeader from "@/components/ui/CityHeader";
import ErrorState from "@/components/ui/ErrorState";
import FolderList from "@/components/ui/FolderList";
import Legend from "@/components/ui/Legend";
import ProgressPanel from "@/components/ui/ProgressPanel";
import RaisedFolder from "@/components/ui/RaisedFolder";
import { errorMessage } from "@/lib/errors";
import { rememberCity } from "@/lib/recentCities";
import type { City } from "@/lib/validations/city";
import type { StreamEvent } from "@/lib/validations/stream";
import { analyzeRepo } from "@/service/analyze/analyze.action";
import { initialCityState, useCityStore } from "@/store/cityStore";

type AnalyzerProps = {
  owner: string;
  repo: string;
  initialCity: City | null; // la ciudad guardada en la base, o null si hay que analizarla
};

const NOTICE_MS = 4000;

// Raíz de la vista de una ciudad: muestra la guardada o la construye en vivo desde /api/analyze (§9.3 y §9.4).
export default function Analyzer({ owner, repo, initialCity }: AnalyzerProps) {
  const router = useRouter();
  const error = useCityStore((s) => s.error);
  const controllerRef = useRef<AbortController | null>(null);
  const metaRef = useRef<Extract<StreamEvent, { type: "meta" }>["data"] | null>(null);

  const handleEvent = useCallback(
    (event: StreamEvent) => {
      switch (event.type) {
        case "progress":
          return useCityStore.setState({ progress: event });
        case "meta":
          metaRef.current = event.data;
          return;
        case "layout":
          return useCityStore.setState({
            city: provisionalCity(owner, repo, metaRef.current, event.data),
            liveCommits: {},
            hoveredIndex: null,
            selectedIndex: null,
            raisedPath: null,
            hoveredPath: null,
          });
        case "metrics":
          return useCityStore.setState((s) => ({
            liveCommits: { ...s.liveCommits, ...Object.fromEntries(event.data.counts) },
          }));
        case "done":
          return useCityStore.setState({ city: event.data, liveCommits: {}, status: "ready", progress: null });
        case "cached":
          // Otro análisis la guardó mientras tanto: la página la vuelve a leer de la base.
          return router.refresh();
        case "unchanged":
          return useCityStore.setState({ status: "ready", progress: null, notice: "La ciudad ya está al día." });
        case "error":
          return useCityStore.setState({ status: "error", progress: null, error: event });
      }
    },
    [owner, repo, router],
  );

  const run = useCallback(
    (force: boolean) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      useCityStore.setState({ status: "analyzing", error: null, notice: null, progress: null });
      analyzeRepo({ owner, repo, force }, handleEvent, controller.signal).catch(() => {
        if (controller.signal.aborted) return;
        handleEvent({ type: "error", code: "INTERNAL", message: errorMessage("INTERNAL") });
      });
    },
    [owner, repo, handleEvent],
  );

  useEffect(() => {
    useCityStore.setState({ ...initialCityState, city: initialCity, status: initialCity ? "ready" : "idle" });
    if (initialCity) return;
    // El setTimeout evita que el doble montaje de StrictMode (dev) dispare dos análisis y gaste el límite por IP.
    const timer = setTimeout(() => run(false));
    return () => {
      clearTimeout(timer);
      controllerRef.current?.abort();
    };
  }, [initialCity, run]);

  // Solo se recuerda una ciudad que llegó a verse (no un repo inexistente o con error).
  const readyName = useCityStore((s) => (s.status === "ready" ? s.city?.fullName : undefined));
  useEffect(() => {
    if (readyName) rememberCity(readyName);
  }, [readyName]);

  const notice = useCityStore((s) => s.notice);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => useCityStore.setState({ notice: null }), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <div className="relative h-full">
      <div className="absolute inset-0">
        <CityCanvas />
      </div>
      <Tooltip />
      <div className="pointer-events-none absolute inset-0 flex flex-col">
        <CityHeader owner={owner} repo={repo} onRefresh={() => run(true)} />
        <div className="relative flex flex-1 items-start justify-center p-4">
          <FolderList />
          <ProgressPanel />
        </div>
        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <ErrorState message={error.message} />
          </div>
        )}
        <div className="flex justify-center px-4 pb-3">
          <RaisedFolder />
        </div>
        <Legend />
        <BuildingPanel />
      </div>
    </div>
  );
}

// Ciudad en construcción: el layout ya está, las métricas llegan después y el `done` la reemplaza entera.
function provisionalCity(
  owner: string,
  repo: string,
  meta: Extract<StreamEvent, { type: "meta" }>["data"] | null,
  scene: Pick<City, "world" | "districts" | "buildings">,
): City {
  const now = new Date().toISOString();
  return {
    owner,
    repo,
    fullName: meta?.fullName ?? `${owner}/${repo}`,
    description: meta?.description ?? null,
    stars: meta?.stars ?? 0,
    defaultBranch: meta?.defaultBranch ?? "HEAD",
    headSha: meta?.headSha ?? "",
    featured: false,
    analyzedAt: now,
    checkedAt: now,
    stats: {
      files: scene.buildings.length,
      folders: scene.districts.length - 1,
      totalSize: scene.buildings.reduce((total, building) => total + building.size, 0),
      commitsAnalyzed: 0,
      commitsSkipped: 0,
      windowFrom: null,
      windowTo: null,
    },
    ...scene,
  };
}
