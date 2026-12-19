export const config = {
  MAX_FILES: 5000, // archivos permitidos después de filtrar; más que esto → REPO_TOO_LARGE
  MAX_COMMITS: 300, // ventana de análisis: commits recientes de la rama por defecto
  COMMITS_PER_PAGE: 100, // máximo que la API de GitHub devuelve por página
  COMMIT_CHUNK_SIZE: 30, // commits por tanda; al terminar cada tanda se emite un evento metrics
  COMMIT_CONCURRENCY: 10, // requests paralelos a GitHub dentro de una tanda
  MAX_FILES_PER_COMMIT: 100, // commits más grandes se descartan: suelen ser formateos o refactors masivos
  MIN_RATE_LIMIT_REMAINING: 400, // margen del rate limit de GitHub por debajo del cual no se arranca un análisis
  ANALYSES_PER_IP_PER_HOUR: 5, // análisis nuevos permitidos por IP en una hora
  RATE_LIMIT_WINDOW_MS: 60 * 60 * 1000, // ventana del límite por IP; las filas más viejas se borran
  IGNORED_PATTERNS: [
    /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?)$/, // lockfiles
    /\.min\.(js|css)$/, // archivos minificados
    /(^|\/)(dist|build|vendor)\//, // código generado o de terceros
    /\.(png|jpe?g|gif|webp|ico|svg|woff2?|ttf|otf|eot|mp4|webm|mp3|pdf|zip)$/i, // binarios y assets
  ],
  LAYOUT: {
    CELL: 16, // lado de la celda que ocupa cada archivo en el plano (incluye su parte de las calles y nombres)
    SLAB_H: 0.3, // alto de cada plataforma de barrio
    MIN_H: 0.5, // altura mínima de un edificio, para que los archivos chicos se vean
    MAX_H_MIN: 8, // piso de la altura máxima (repos chicos)
    MAX_H_MAX: 40, // techo de la altura máxima (repos grandes)
    FOOTPRINT: 0.5, // proporción de la celda que ocupa la base del edificio; el resto es aire entre edificios
    // Calles según el nivel: [raíz, carpetas de la raíz, más profundas]. El último valor vale para todos los niveles de abajo.
    PADDING_OUTER: [3, 1.5, 1], // borde interior de cada barrio
    PADDING_INNER: [6, 3, 0.8], // separación entre hermanos: avenidas entre carpetas de la raíz, calles adentro
    // Franja para el nombre de cada carpeta, por nivel (la raíz no lleva). Baja poco entre niveles a propósito:
    // la jerarquía la marca el color del texto, y así los nombres de las subcarpetas no quedan diminutos.
    LABEL_STRIP: [0, 7, 6, 5],
  },
  FEATURED_REPOS: ["expressjs/express", "axios/axios", "pmndrs/zustand", "vuejs/core"], // precargados en la home; deben entrar en MAX_FILES
} as const;

// Valor de una escala por nivel (las de LAYOUT): los niveles más profundos que la escala usan el último.
export function byDepth(values: readonly number[], depth: number) {
  return values[Math.min(depth, values.length - 1)];
}

// El nombre de una carpeta corre a lo largo de su lado largo: al frente si es más ancha que profunda,
// por el costado izquierdo si no. Lo usan el layout (para reservar la franja) y la escena (para ubicar el texto).
export function labelOnFront(w: number, d: number) {
  return w >= d;
}

// Franja del nombre de una carpeta: la de su nivel, pero nunca más que 2/5 de su lado corto,
// para que en carpetas chicas el nombre no les deje sin lugar a los edificios.
export function labelStrip(depth: number, w: number, d: number) {
  return Math.min(byDepth(config.LAYOUT.LABEL_STRIP, depth), Math.min(w, d) / 2.5);
}
