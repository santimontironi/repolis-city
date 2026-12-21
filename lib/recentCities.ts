import { parseRepoUrl } from "@/lib/github/parseRepoUrl";

// Ciudades visitadas en este navegador, la más reciente primero (las muestra la home).
const KEY = "repolis:recent";
const MAX = 5;

// Texto crudo guardado: es estable entre lecturas, así sirve de snapshot para useSyncExternalStore.
export function readRecentRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // almacenamiento bloqueado por el navegador
  }
}

// Lo guardado lo pudo tocar cualquiera: solo pasan los "owner/repo" válidos.
export function parseRecentCities(raw: string | null): string[] {
  try {
    const stored: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((name): name is string => typeof name === "string" && !("error" in parseRepoUrl(name))).slice(0, MAX);
  } catch {
    return [];
  }
}

export function rememberCity(fullName: string) {
  const others = parseRecentCities(readRecentRaw()).filter((name) => name.toLowerCase() !== fullName.toLowerCase());
  try {
    localStorage.setItem(KEY, JSON.stringify([fullName, ...others].slice(0, MAX)));
  } catch {
    // Sin almacenamiento no hay recientes; la ciudad funciona igual.
  }
}
