# Plan de desarrollo: Repolis

Estados: ⬜ Pendiente · 🟡 En progreso · ✅ Hecho

Las referencias "§" apuntan a secciones de `spec.md`.

Convenciones (§4): toda petición (GitHub, API propia o Prisma) va en `service/<entidad>/`, lecturas en `<entidad>.query.ts` y escrituras en `<entidad>.action.ts`; los handlers, componentes y `lib` no hacen `fetch` ni usan `prisma` directo. Los esquemas Zod van en `lib/validations/`. Sin tests por ahora (§14): cada tarea se verifica con typecheck, lint y prueba manual.

## F0 · Setup
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F0-01 | Crear proyecto | Next.js con App Router, TypeScript, Tailwind y ESLint. Crear la estructura de carpetas (§4), incluyendo `service/` y `lib/validations/`. | ⬜ Pendiente |
| F0-02 | Instalar dependencias | three, @react-three/fiber, @react-three/drei, zustand, zod, @prisma/client, @prisma/adapter-pg, d3-hierarchy, p-limit, bootstrap-icons (importar su CSS en `app/layout.tsx`). Dev: prisma, dotenv, tsx, @types/three, @types/d3-hierarchy. | ⬜ Pendiente |
| F0-03 | Configuración y entorno | `lib/config.ts` (§3) y `.env.example` con las variables de §2. | ⬜ Pendiente |
| F0-04 | Base de datos | Crear la base en Neon (URL con pooling y directa), `prisma.config.ts`, schema (§5.2) y primera migración (§5.4). | ⬜ Pendiente |
| F0-05 | Cliente de Prisma | Singleton con PrismaPg en `lib/db/prisma.ts`, script `postinstall` con `prisma generate` y `lib/generated` en `.gitignore` (§5.4, §15). | ⬜ Pendiente |
| F0-06 | CI y hooks | GitHub Actions con lint y typecheck en push a `develop` y PRs a `master`; husky con `pre-push` que corre lo mismo (§14). | ✅ Hecho |

## F1 · Esquemas y datos
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F1-01 | Esquemas de la ciudad | `lib/validations/city.ts`: Zod de District, Building y City con tipos inferidos (§5.1). | ⬜ Pendiente |
| F1-02 | Esquemas de API y stream | `lib/validations/api.ts`: body de `/api/analyze` y códigos de error. `lib/validations/stream.ts`: unión discriminada de eventos (§8.1, §8.2, §8.3). | ⬜ Pendiente |
| F1-03 | Acceso a ciudades | Mappers `toCity` y `fromCity` en `lib/db/cityMapper.ts`. `service/city/city.query.ts`: findByRepo y listFeatured (sin columnas JSON). `service/city/city.action.ts`: upsertCity (no pisa `featured`) y touchCheckedAt (§4, §5.4). | ⬜ Pendiente |
| F1-04 | Acceso a rate limits | `service/rateLimit/rateLimit.query.ts`: countRecent (última hora). `service/rateLimit/rateLimit.action.ts`: register y limpieza de filas de más de una hora (§4, §13). | ⬜ Pendiente |

## F2 · Cliente de GitHub
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F2-01 | Parser de URL | `parseRepoUrl` (§6.1). | ⬜ Pendiente |
| F2-02 | Cliente base | fetch con token, lectura de rate limit, traducción de errores y AbortSignal (§6.2). | ⬜ Pendiente |
| F2-03 | Repo y rama | `service/repo/repo.query.ts`, requests 1 y 2: metadata, headSha, treeSha, repo vacío y chequeo de rate limit (§6.3). | ⬜ Pendiente |
| F2-04 | Árbol de archivos | `service/tree/tree.query.ts`, request 3 y filtrado: blobs, ignorados, truncado y MAX_FILES (§6.3, §6.4). | ⬜ Pendiente |
| F2-05 | Lista de commits | `service/commits/commits.query.ts`, request 4 paginado hasta MAX_COMMITS, descartando merges (§6.3). | ⬜ Pendiente |
| F2-06 | Detalle de commits | `service/commits/commits.query.ts`, request 5 por tandas en orden cronológico, con p-limit dentro de cada tanda (§6.5). | ⬜ Pendiente |

## F3 · Análisis
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F3-01 | Jerarquía | `buildHierarchy` (§7.1). | ⬜ Pendiente |
| F3-02 | Métricas | Acumulación por archivo, renombres, commits masivos, autores y lastModified (§6.5). | ⬜ Pendiente |
| F3-03 | Heat | Cálculo por percentil compartido entre cliente y servidor (§7.3). | ⬜ Pendiente |
| F3-04 | Layout | Treemap, barrios, edificios y altura logarítmica, sin superposiciones (§7.2). | ⬜ Pendiente |
| F3-05 | Orquestador | `analyze()` con `emit` y `signal`, sin dependencias de HTTP ni de la base (§7.4). | ⬜ Pendiente |
| F3-06 | Prueba real del análisis | Script temporal que corre `analyze()` contra un repo real e imprime stats, tiempo y requests consumidos. | ⬜ Pendiente |

## F4 · API
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F4-01 | Ruta de análisis | `app/api/analyze/route.ts`: `POST /api/analyze` con streaming NDJSON y configuración de runtime; valida el body con `lib/validations/api.ts` y solo llama a funciones de `service/` (§8.1). | ⬜ Pendiente |
| F4-02 | Caché y actualización | Eventos `cached` y `unchanged`, `force` y comparación de headSha, usando `service/city/city.query.ts` (findByRepo), `service/repo/repo.query.ts` y `service/city/city.action.ts` (touchCheckedAt) (§8.1). | ⬜ Pendiente |
| F4-03 | Límite por IP | Hash de IP, conteo y registro con `service/rateLimit/` (query y action) y error `IP_LIMIT` (§8.1, §13). | ⬜ Pendiente |
| F4-04 | Guardado y cierre | Validar City con `lib/validations/city.ts`, upsert con `service/city/city.action.ts`, evento `done` y abortar si el cliente se desconecta (§8.1). | ⬜ Pendiente |

## F5 · Escena 3D
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F5-01 | Store | Store de Zustand con selectores puntuales (§11). | ⬜ Pendiente |
| F5-02 | Canvas base | Cámara según `world`, MapControls con límites, luces, niebla y piso (§10.1). | ⬜ Pendiente |
| F5-03 | Barrios | InstancedMesh de plataformas con color por nivel (§10.2). | ⬜ Pendiente |
| F5-04 | Edificios | InstancedMesh con matrices y colores, probado a mano con un City de ejemplo (§10.3). | ⬜ Pendiente |
| F5-05 | Animación de crecimiento | La ciudad se levanta al recibir el layout (§10.3). | ⬜ Pendiente |
| F5-06 | Hover y selección | instanceId, tooltip y resaltado del edificio seleccionado (§10.3, §10.6). | ⬜ Pendiente |
| F5-07 | Etiquetas | Nombres de los barrios de nivel 1 (§10.4). | ⬜ Pendiente |
| F5-08 | Modos de color | Calor y Lenguaje, toggle y leyenda (§10.5). | ⬜ Pendiente |

## F6 · Páginas y UI
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F6-01 | Home | RepoInput con validación (`parseRepoUrl`) y tarjetas de ciudades destacadas leídas con `service/city/city.query.ts` (listFeatured) (§9.1). | ⬜ Pendiente |
| F6-02 | Página de ciudad | Server component: findByRepo de `service/city/city.query.ts` → CityCanvas; si no existe → Analyzer. generateMetadata (§9.2). | ⬜ Pendiente |
| F6-03 | Analyzer | `service/analyze/analyze.action.ts` con el POST y consumo del stream (cada evento validado con `lib/validations/stream.ts`), render progresivo y ProgressPanel (§9.3). | ⬜ Pendiente |
| F6-04 | Panel de edificio | Datos del archivo y link a GitHub (§11). | ⬜ Pendiente |
| F6-05 | Estados de error | ErrorState por código, con salida a las ciudades destacadas (§8.3). | ⬜ Pendiente |
| F6-06 | Actualizar | Botón de actualizar (`service/analyze/analyze.action.ts` con `force: true`) y aviso de "ya está al día" (§9.4). | ⬜ Pendiente |
| F6-07 | Responsive | Panel como hoja inferior en mobile y controles táctiles. | ⬜ Pendiente |

## F7 · Compartir y destacados
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F7-01 | Imagen OG | Vista previa por ciudad con plano desde arriba (§9.5). | ⬜ Pendiente |
| F7-02 | Seed de destacadas | Script de seed con upsert vía `service/city/city.action.ts` y verificación de que cada repo entre en MAX_FILES (§12). | ⬜ Pendiente |

## F8 · Calidad y deploy
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| F8-01 | Performance | Probar con un repo cercano a 5.000 archivos, medir fps y ajustar (§10.6). | ⬜ Pendiente |
| F8-02 | Revisión de errores | Probar cada código de error con casos reales: URL inválida, repo inexistente, vacío y gigante. | ⬜ Pendiente |
| F8-03 | Deploy | Vercel + Neon en la misma región, variables, `prisma migrate deploy` contra producción y seed (§15). | ⬜ Pendiente |
| F8-04 | README | Qué es, GIF o video, arquitectura, decisiones técnicas (API en vez de clonar, streaming, InstancedMesh, modelo híbrido con JSONB) y cómo correrlo. | ⬜ Pendiente |

## Backlog (fuera de v1)
| Código | Nombre | Descripción | Estado |
|---|---|---|---|
| B-01 | Buscador de archivos | Buscar un archivo por ruta y volar la cámara hasta su edificio. | ⬜ Pendiente |
| B-02 | Time-lapse | Ver crecer la ciudad commit a commit. | ⬜ Pendiente |
| B-03 | Tour de onboarding | Recorrido sugerido por los archivos clave del repo. | ⬜ Pendiente |
| B-04 | Deduplicar análisis | Evitar dos análisis simultáneos del mismo repo. | ⬜ Pendiente |
| B-05 | GitHub App | Usar una GitHub App para tener más rate limit. | ⬜ Pendiente |
| B-06 | Tabla de edificios normalizada | Tabla `Building` para consultas entre repos, como un ranking global de zonas calientes (§5.3). | ⬜ Pendiente |