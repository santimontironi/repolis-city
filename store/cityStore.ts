import { create } from "zustand";
import type { City } from "@/lib/validations/city";
import type { ErrorCode } from "@/lib/validations/stream";

export type CityState = {
  city: City | null; // datos finales o en construcción
  liveCommits: Record<number, number>; // durante el streaming: índice del edificio → commits
  status: "idle" | "analyzing" | "ready" | "error";
  progress: { stage: string; done?: number; total?: number } | null;
  error: { code: ErrorCode; message: string; resetAt?: string } | null;
  notice: string | null; // aviso pasajero, como "La ciudad ya está al día"
  colorMode: "heat" | "language";
  hoveredIndex: number | null;
  selectedIndex: number | null;
  raisedPath: string | null; // carpeta elevada con un click (§10.7)
  hoveredPath: string | null; // carpeta bajo el puntero
};

export const initialCityState: CityState = {
  city: null,
  liveCommits: {},
  status: "idle",
  progress: null,
  error: null,
  notice: null,
  colorMode: "heat",
  hoveredIndex: null,
  selectedIndex: null,
  raisedPath: null,
  hoveredPath: null,
};

// Sin acciones: los componentes escriben con useCityStore.setState y leen con selectores puntuales.
export const useCityStore = create<CityState>()(() => initialCityState);
