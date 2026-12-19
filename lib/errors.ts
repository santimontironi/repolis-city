import type { ErrorCode } from "@/lib/validations/stream";

// Mensajes para el usuario de cada código de error (§8.3).
export function errorMessage(code: ErrorCode, resetAt?: string) {
  switch (code) {
    case "INVALID_URL":
      return "Eso no parece un repositorio de GitHub.";
    case "REPO_NOT_FOUND":
      return "No encontramos ese repo. ¿Existe y es público?";
    case "REPO_EMPTY":
      return "Este repo está vacío: no hay ciudad para construir.";
    case "REPO_TOO_LARGE":
      return "Este repo es demasiado grande (máximo 5.000 archivos).";
    case "RATE_LIMITED": {
      const minutes = resetAt ? Math.max(1, Math.ceil((Date.parse(resetAt) - Date.now()) / 60_000)) : 60;
      return `Llegamos al límite de uso de GitHub. Probá en ${minutes} minutos o mirá una ciudad destacada.`;
    }
    case "IP_LIMIT":
      return "Hiciste muchos análisis seguidos. Probá en un rato o mirá una ciudad destacada.";
    case "GITHUB_ERROR":
      return "GitHub respondió con un error. Probá de nuevo.";
    case "INTERNAL":
      return "Algo salió mal de nuestro lado.";
  }
}
