export const config = {
  MAX_FILES: 5000, // archivos permitidos después de filtrar; más que esto → REPO_TOO_LARGE
  MAX_COMMITS: 300, // ventana de análisis: commits recientes de la rama por defecto
  COMMITS_PER_PAGE: 100, // máximo que la API de GitHub devuelve por página
  COMMIT_CHUNK_SIZE: 30, // commits por tanda; al terminar cada tanda se emite un evento metrics
  COMMIT_CONCURRENCY: 10, // requests paralelos a GitHub dentro de una tanda
  MAX_FILES_PER_COMMIT: 100, // commits más grandes se descartan: suelen ser formateos o refactors masivos
  MIN_RATE_LIMIT_REMAINING: 400, // margen del rate limit de GitHub por debajo del cual no se arranca un análisis
  ANALYSES_PER_IP_PER_HOUR: 5, // análisis nuevos permitidos por IP en una hora
  IGNORED_PATTERNS: [
    /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?)$/, // lockfiles
    /\.min\.(js|css)$/, // archivos minificados
    /(^|\/)(dist|build|vendor)\//, // código generado o de terceros
    /\.(png|jpe?g|gif|webp|ico|svg|woff2?|ttf|otf|eot|mp4|webm|mp3|pdf|zip)$/i, // binarios y assets
  ],
  LAYOUT: {
    CELL: 2, // lado de la celda que ocupa cada archivo en el plano
    SLAB_H: 0.3, // alto de cada plataforma de barrio
    MIN_H: 0.5, // altura mínima de un edificio, para que los archivos chicos se vean
    MAX_H_MIN: 8, // piso de la altura máxima (repos chicos)
    MAX_H_MAX: 40, // techo de la altura máxima (repos grandes)
    FOOTPRINT: 0.6, // proporción de la celda que ocupa la base del edificio
    PADDING_OUTER: 1, // calle alrededor de cada barrio
    PADDING_INNER: 0.5, // separación entre edificios y barrios hermanos
  },
  FEATURED_REPOS: ["expressjs/express", "axios/axios", "pmndrs/zustand", "vuejs/core"], // precargados en la home; deben entrar en MAX_FILES
} as const;
