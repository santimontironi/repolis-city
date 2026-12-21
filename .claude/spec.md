# Especificación técnica: Repolis

## 1. Stack
| Capa | Tecnología | Motivo |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Front y API en un solo proyecto desplegable en Vercel; rutas dinámicas e imágenes OG |
| 3D | three + @react-three/fiber + @react-three/drei | Three.js declarativo integrado con React |
| Estado cliente | Zustand | Suscripciones selectivas (el hover no re-renderiza la escena) y lectura sin renders dentro de `useFrame` |
| Estilos | Tailwind CSS | UI rápida y consistente |
| Validación | Zod | Tipos y validación del body de la API, de los eventos del stream y de las columnas JSONB. Todos los esquemas viven en `lib/validations/` |
| Base de datos | PostgreSQL (Neon) + Prisma ORM 7 con `@prisma/adapter-pg` | Tipado y migraciones; modelo híbrido con columnas y JSONB (§5.3) |
| Layout | d3-hierarchy | Treemap para ubicar barrios y edificios |
| Concurrencia | p-limit | Limitar requests paralelos a GitHub |
| Datos | API REST de GitHub con `fetch` nativo | Sin clonar repos |
| Tests | Ninguno (por ahora) | Ver §14 |
| CI y hooks | GitHub Actions + husky | Lint y typecheck antes de que algo llegue a `master` (§14) |
| Deploy | Vercel (Hobby) | |

Runtime: toda ruta que use la base de datos o el análisis corre en **Node.js** (no Edge).

## 2. Variables de entorno
| Variable | Descripción |
|---|---|
| `GITHUB_TOKEN` | Token fine-grained de GitHub con acceso de solo lectura a repos públicos. Solo servidor. |
| `DATABASE_URL` | Connection string de Postgres. La usan la app en runtime y la CLI de Prisma (migraciones). |
| `IP_HASH_SALT` | Salt para hashear IPs en el límite por IP. |

Se leen directo de `process.env`, sin validación ni tipado propio. En local viven en `.env.local`. En desarrollo, `DATABASE_URL` apunta a un Postgres local; en producción, a Neon. Ninguna llega al cliente.

No hay `metadataBase`: en Vercel, Next arma las URLs absolutas de las imágenes OG con `VERCEL_PROJECT_PRODUCTION_URL` (producción) o `VERCEL_BRANCH_URL` (previews), que Vercel carga solo; en local usa `http://localhost:3000`.

## 3. Configuración (`lib/config.ts`)
```ts
export const config = {
  MAX_FILES: 5000,              // archivos después de filtrar
  MAX_COMMITS: 300,             // ventana de análisis
  COMMITS_PER_PAGE: 100,
  COMMIT_CHUNK_SIZE: 30,        // commits por tanda (las tandas van en orden cronológico)
  COMMIT_CONCURRENCY: 10,       // requests paralelos dentro de una tanda
  MAX_FILES_PER_COMMIT: 100,    // commits más grandes se descartan (formateos, refactors masivos)
  MIN_RATE_LIMIT_REMAINING: 400,
  ANALYSES_PER_IP_PER_HOUR: 5,
  RATE_LIMIT_WINDOW_MS: 60 * 60 * 1000, // ventana del límite por IP
  IGNORED_PATTERNS: [
    /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?)$/,
    /\.min\.(js|css)$/,
    /(^|\/)(dist|build|vendor)\//,
    /\.(png|jpe?g|gif|webp|ico|svg|woff2?|ttf|otf|eot|mp4|webm|mp3|pdf|zip)$/i,
  ],
  LAYOUT: {
    CELL: 16,           // lado de la celda por archivo (incluye su parte de las calles y nombres)
    SLAB_H: 0.3,        // alto de cada plataforma de barrio
    MIN_H: 0.5,         // altura mínima de un edificio
    MAX_H_MIN: 8,       // límites para MAX_H (ver §7.2)
    MAX_H_MAX: 40,
    FOOTPRINT: 0.5,     // proporción de la celda que ocupa el edificio
    PADDING_OUTER: [3, 1.5, 1], // borde interior de cada barrio por nivel [raíz, nivel 1, más profundos]
    PADDING_INNER: [6, 3, 0.8], // separación entre hermanos por nivel del padre: avenidas, calles, pasajes
    LABEL_STRIP: [0, 7, 6, 5],     // franja para el nombre de cada carpeta, por nivel; baja poco para que las subcarpetas se lean (§10.4)
  },
  FEATURED_REPOS: ['expressjs/express', 'axios/axios', 'pmndrs/zustand', 'vuejs/core'], // verificar que entren en MAX_FILES
} as const;
```

## 4. Estructura de carpetas
```
.github/
  workflows/ci.yml                      # CI: lint + typecheck (§14)
.husky/
  pre-push                              # lint + typecheck antes de cada push (§14)
app/
  page.tsx                              # Home: input + ciudades destacadas
  city/[owner]/[repo]/page.tsx          # Vista de la ciudad
  city/[owner]/[repo]/opengraph-image.tsx
  api/analyze/route.ts                  # POST: análisis con streaming
components/
  city/        # CityCanvas, Ground, Districts, DistrictOutlines, Buildings, BuildingOutline, DistrictLabels,
               # KeyboardMovement, FolderFocus, Tooltip
  ui/          # RepoInput, RecentCities (+ RecentCityRow), Analyzer, CityHeader (+ ScreenshotButton), ProgressPanel, BuildingPanel (+ PanelRow),
               # Legend (+ LegendSwatch, ControlHint + Key), RaisedFolder, FolderList,
               # ColorModeToggle (+ ColorModeOption), ErrorState, FeaturedCities (+ FeaturedCityCard),
               # SiteHeader (+ NavAnchor), SectionHeading, HeroSkyline (+ HeroTower), Glossary (+ GlossaryItem), SkylineBuilding,
               # HowItWorks (+ HowStep), ClosingCta, SiteFooter (+ FooterLink)
lib/
  github/      # client.ts (fetch base a la API de GitHub), parseRepoUrl.ts
  analysis/    # buildHierarchy.ts, metrics.ts, heat.ts, layout.ts, analyze.ts
  db/          # prisma.ts, cityMapper.ts
  generated/   # cliente de Prisma generado (en .gitignore)
  validations/ # esquemas Zod: city.ts, api.ts, stream.ts
  config.ts
  errors.ts    # mensajes de §8.3 por código (los usan la API y el cliente)
  colors.ts    # colores de la escena (§10.5): heat y lenguaje
  raise.ts     # animación de la carpeta elevada (§10.7)
  recentCities.ts # ciudades visitadas en localStorage (§9.1)
prisma/
  schema.prisma
  migrations/
service/
  repo/
    repo.query.ts            # GitHub: requests 1 y 2 (§6.3)
  tree/
    tree.query.ts            # GitHub: request 3 (§6.3)
  commits/
    commits.query.ts         # GitHub: requests 4 y 5 (§6.3)
  analyze/
    analyze.action.ts        # POST /api/analyze (lo usa Analyzer)
  city/
    city.query.ts            # findByRepo, findHeadSha, listFeatured, listAll
    city.action.ts           # upsertCity, touchCheckedAt
  rateLimit/
    rateLimit.query.ts       # countRecent
    rateLimit.action.ts      # register (+ limpieza de filas viejas)
store/
  cityStore.ts
scripts/
  seed-featured.ts
  relayout.ts                # recalcula el layout de las ciudades guardadas sin usar GitHub
prisma.config.ts
```

**Peticiones:** toda petición (HTTP a GitHub o a la API propia, y todo acceso a la base con Prisma) vive en `service/`, salvo los handlers de `app/api`. Una subcarpeta por entidad (`service/<entidad>/`): las lecturas (`GET`, `find`, `count`) van en `<entidad>.query.ts` y las escrituras (`POST`, `PUT`, `PATCH`, `DELETE`, `create`, `upsert`, `update`, `delete`) en `<entidad>.action.ts`. Ningún componente, handler ni módulo de `lib` hace `fetch` directo ni usa `prisma` directo.

## 5. Modelo de datos

### 5.1 Forma de los datos (se define con Zod en `lib/validations/city.ts`; acá en notación TS)
Es la forma que usan la API, el stream y el cliente.
```ts
type District = {
  path: string;          // '' para la raíz
  name: string;
  level: number;         // 0 = raíz
  x: number; z: number;  // centro en el plano
  w: number; d: number;  // ancho (x) y profundidad (z)
  y: number;             // base de la plataforma = level * SLAB_H
};

type Building = {
  path: string;
  name: string;
  ext: string;           // extensión en minúscula, '' si no tiene
  size: number;          // bytes
  x: number; z: number;
  w: number;             // lado de la base (cuadrada)
  h: number;             // altura
  y: number;             // base del edificio (encima de su barrio)
  commits: number;       // churn en la ventana
  linesChanged: number;  // additions + deletions en la ventana
  topAuthors: string[];  // hasta 3
  authorsCount: number;
  lastModified: string | null; // ISO; null si no aparece en la ventana
  heat: number;          // 0..1
};

type City = {
  owner: string;         // minúscula
  repo: string;          // minúscula
  fullName: string;      // como lo devuelve GitHub
  description: string | null;
  stars: number;
  defaultBranch: string;
  headSha: string;
  featured: boolean;
  analyzedAt: string;    // ISO
  checkedAt: string;     // ISO, última comparación del HEAD
  stats: {
    files: number; folders: number; totalSize: number;
    commitsAnalyzed: number; commitsSkipped: number;
    windowFrom: string | null; windowTo: string | null;
  };
  world: { w: number; d: number };
  districts: District[];   // array plano
  buildings: Building[];   // array plano: el índice es el instanceId en la escena
};
```

### 5.2 Esquema de Prisma (`prisma/schema.prisma`)
```prisma
generator client {
  provider = "prisma-client"
  output   = "../lib/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model City {
  id              String    @id @default(cuid())
  owner           String
  repo            String
  fullName        String
  description     String?
  stars           Int
  defaultBranch   String
  headSha         String
  featured        Boolean   @default(false)
  analyzedAt      DateTime
  checkedAt       DateTime
  files           Int
  folders         Int
  totalSize       Int
  commitsAnalyzed Int
  commitsSkipped  Int
  windowFrom      DateTime?
  windowTo        DateTime?
  worldW          Float
  worldD          Float
  districts       Json      // District[] (validado con Zod)
  buildings       Json      // Building[] (validado con Zod)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  @@unique([owner, repo])
  @@index([featured])
  @@map("cities")
}

model RateLimit {
  id        Int      @id @default(autoincrement())
  ipHash    String
  createdAt DateTime @default(now())

  @@index([ipHash, createdAt])
  @@index([createdAt])
  @@map("rate_limits")
}
```

### 5.3 Por qué un modelo híbrido
- Una ciudad tiene hasta 5.000 edificios y **siempre se lee y se escribe entera**. Normalizarla en tablas `District` y `Building` implicaría insertar miles de filas por análisis y volver a armarlas en cada lectura, sin ningún beneficio para la v1.
- Por eso, lo que se consulta o filtra (`owner`, `repo`, `featured`, stats) son columnas reales con índices, y `districts`/`buildings` van en columnas `Json` (JSONB en Postgres).
- Como Prisma tipa las columnas `Json` de forma genérica, se validan con Zod al leer y al escribir.
- Si a futuro hacen falta consultas entre repos (por ejemplo, "los archivos más calientes de todas las ciudades"), se puede agregar una tabla `Building` normalizada.

### 5.4 Conexión
- `prisma.config.ts` (raíz): carga `.env.local` con dotenv (`config({ path: '.env.local' })`) y define `schema: 'prisma/schema.prisma'`, `migrations.path: 'prisma/migrations'` y `datasource.url: process.env.DATABASE_URL` (no `env()`, que falla si falta la variable y rompería `prisma generate` en el `postinstall` y en el CI). Lo usa solo la CLI.
- `lib/db/prisma.ts`: `new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })`, importando el cliente desde `lib/generated/prisma/client`. Se cachea en `globalThis` para reutilizar la instancia entre invocaciones serverless y evitar instancias duplicadas con el hot reload.
- `lib/db/cityMapper.ts` expone mappers entre la fila de Prisma y el `City` de Zod:
  - `toCity(row)`: arma el `City`, convierte fechas a ISO y valida `districts`/`buildings` con Zod.
  - `fromCity(city)`: convierte al formato de Prisma (fechas a `Date`, arrays a JSON).
- Las lecturas de ciudades están en `service/city/city.query.ts` y las escrituras en `service/city/city.action.ts`, usando estos mappers.
- Upsert (`city.action.ts`): `prisma.city.upsert({ where: { owner_repo: { owner, repo } }, create, update })`. El `update` nunca pisa `featured` (solo el seed lo pone en `true`).

## 6. Integración con GitHub

### 6.1 Parseo de URL (`parseRepoUrl.ts`)
Acepta `https://github.com/owner/repo`, `github.com/owner/repo` y `owner/repo`, con `.git` final, barra final o subrutas (`/tree/...`, `/blob/...`) que se ignoran. Valida `owner` y `repo` con `[A-Za-z0-9._-]+`. Devuelve `{ owner, repo }` en minúscula o el error `INVALID_URL`.

### 6.2 Cliente (`client.ts`)
- `fetch` a `https://api.github.com` con `Authorization: Bearer ${GITHUB_TOKEN}` y `Accept: application/vnd.github+json`.
- Lee `x-ratelimit-remaining` y `x-ratelimit-reset` de cada respuesta.
- Traduce errores: 404 → `REPO_NOT_FOUND`; 403/429 con remaining en 0 → `RATE_LIMITED` (con `resetAt`); resto → `GITHUB_ERROR`.
- Recibe un `AbortSignal` para cortar si el cliente se desconecta.

### 6.3 Secuencia de requests
Las funciones viven en `service/repo/repo.query.ts`, `service/tree/tree.query.ts` y `service/commits/commits.query.ts` y usan el cliente de §6.2.

| # | Request | Para qué |
|---|---|---|
| 1 | `GET /repos/{owner}/{repo}` | `full_name`, `description`, `stargazers_count`, `default_branch`, `size`. Si `size === 0` → `REPO_EMPTY`. Si el rate limit restante es menor a `MIN_RATE_LIMIT_REMAINING` → `RATE_LIMITED`. |
| 2 | `GET /repos/{owner}/{repo}/branches/{default_branch}` | `headSha` (`commit.sha`) y SHA del árbol (`commit.commit.tree.sha`). |
| 3 | `GET /repos/{owner}/{repo}/git/trees/{treeSha}?recursive=1` | Todos los archivos con `path` y `size`. Si `truncated === true` → `REPO_TOO_LARGE`. |
| 4 | `GET /repos/{owner}/{repo}/commits?sha={headSha}&per_page=100&page=N` | Hasta `MAX_COMMITS / COMMITS_PER_PAGE` páginas; después se descartan merges (`parents.length > 1`). Se usa `headSha` y no el nombre de la rama para que commits y árbol salgan del mismo HEAD. Acá vienen el autor y la fecha. |
| 5 | `GET /repos/{owner}/{repo}/commits/{sha}` (uno por commit) | `files` con `filename`, `status`, `additions`, `deletions`, `previous_filename`. |

Presupuesto: ~3 + 3 + 300 ≈ 306 requests por análisis. Un repo privado responde 404 (el token solo ve repos públicos).

### 6.4 Filtrado del árbol
- Solo entradas `type === 'blob'` (se ignoran los submódulos).
- Se excluyen las rutas que matchean `IGNORED_PATTERNS`.
- Si quedan más de `MAX_FILES` → `REPO_TOO_LARGE`.
- Las carpetas se derivan de las rutas que quedaron (una carpeta vacía tras el filtro no existe).

### 6.5 Procesamiento de commits
- Los commits (sin merges) se procesan en tandas de `COMMIT_CHUNK_SIZE`, **del más nuevo al más viejo**. Dentro de una tanda, los detalles se piden en paralelo con `p-limit(COMMIT_CONCURRENCY)`; las tandas son secuenciales y cada una se procesa en orden.
- Un commit que modifica más de `MAX_FILES_PER_COMMIT` archivos se descarta (`commitsSkipped++`).
- **Renombres:** se mantiene un mapa `alias` (ruta vieja → ruta actual). Por cada archivo del commit: `actual = resolve(filename)` siguiendo el mapa; si `status === 'renamed'`, se agrega `alias[previous_filename] = actual`. Como se procesa del más nuevo al más viejo, los commits anteriores al renombre se atribuyen al nombre actual.
- Solo se acumulan métricas de rutas que existen en el árbol filtrado.
- Por archivo: `commits += 1`, `linesChanged += additions + deletions`, autor (login de GitHub si existe, sino el nombre del commit) y `lastModified` = fecha del commit más nuevo que lo tocó.
- Al terminar cada tanda se emite un evento `metrics` (§8.2).

## 7. Análisis y layout (`lib/analysis`)

### 7.1 Jerarquía
`buildHierarchy(files)` arma un árbol `{ name, path, children }` a partir de las rutas. Cada archivo es una hoja con `value = 1`.

### 7.2 Layout (treemap)
- `d3.hierarchy(root).sum(d => d.value)` + `d3.treemap().tile(d3.treemapSquarify)` con calles que dependen del nivel (`PADDING_INNER` y `PADDING_OUTER` son escalas por profundidad; el último valor vale para los niveles más profundos): avenidas anchas entre las carpetas de la raíz, calles adentro y pasajes finos más abajo, para que en repos grandes se distingan los bloques. `PADDING_OUTER` va en tres lados; en el borde de adelante (`paddingBottom`, que queda en +z, mirando a la cámara) cada barrio reserva la franja de `LABEL_STRIP` de su nivel, limitada a 2/5 de su lado corto (`labelStrip()` de `lib/config.ts`, para que en carpetas chicas no deje sin lugar a los edificios), o `PADDING_OUTER` si es mayor, sobre su lado largo para su nombre: al frente si es más ancho que profundo, a la izquierda si no (`labelOnFront(w, d)` de `lib/config.ts`, que usan el layout y la escena). d3 llama a las funciones de padding con las medidas finales del barrio. Las escalas por nivel se leen con `byDepth()` de `lib/config.ts`.
- Los valores de `LAYOUT` se eligieron midiendo repos reales (hasta ~2.900 archivos: `nestjs/nest`, `vitejs/vite`): con calles anchas y celdas chicas, las calles se comen el espacio y los edificios quedan casi invisibles.
- El layout se guarda en la base con la ciudad: si cambia `LAYOUT`, las ciudades guardadas conservan el viejo hasta que se vuelven a analizar (`npm run seed` para las destacadas). Para no gastar GitHub en eso, `npm run relayout` (`scripts/relayout.ts`) recalcula el layout de todas las ciudades guardadas a partir de sus rutas y tamaños, conservando las métricas por ruta.
- Tamaño del mundo proporcional a la cantidad de archivos, para que los edificios tengan un tamaño parecido en cualquier repo: `lado = ceil(sqrt(files)) * CELL`.
- El treemap devuelve `x0, y0, x1, y1`, que se mapean al plano `x/z` centrado en el origen (`y` es la altura).
- Barrio: centro, `w`, `d` e `y = level * SLAB_H`.
- Edificio: centro de su celda, `w = min(anchoCelda, profCelda) * FOOTPRINT`, `y = (nivelDelBarrioPadre + 1) * SLAB_H`.
- Altura con escala logarítmica, para que los archivos enormes no aplasten al resto:
  `h = MIN_H + (MAX_H - MIN_H) * log(size + 1) / log(maxSize + 1)`, con `MAX_H = clamp(lado * 0.3, MAX_H_MIN, MAX_H_MAX)`.
- Todos los valores son ajustables. El layout se calcula en el servidor; el cliente solo dibuja.

### 7.3 Heat (`heat.ts`, compartido entre cliente y servidor)
- `commits = 0` → `heat = 0`.
- Resto: percentil de su `commits` entre los archivos con `commits > 0` (los empates comparten percentil), normalizado a `(0, 1]`.
- Se usa percentil y no `commits / max` para que un único archivo extremo no deje a todos los demás del mismo color.

### 7.4 Orquestador (`analyze.ts`)
`analyze({ owner, repo, signal, emit }): Promise<City>`
1. Repo y rama (requests 1 y 2) → `emit(meta)`.
2. Árbol (3) → filtrado → jerarquía → layout → `emit(layout)`.
3. Commits (4 y 5) por tandas → `emit(metrics)` después de cada tanda.
4. Heat final → arma el `City` completo y lo devuelve.

No depende de HTTP ni de la base de datos: lo usan tanto `/api/analyze` como `scripts/seed-featured.ts`.

## 8. API

### 8.1 `POST /api/analyze`
- `maxDuration = 60`. El runtime por defecto ya es Node.js, y con Cache Components (`cacheComponents: true`) no existe `dynamic`: un `POST` siempre corre por request.
- Body: `{ owner: string, repo: string, force?: boolean }`.
- Body inválido → JSON 400. Todo lo demás se responde por stream.
- Respuesta: `Content-Type: application/x-ndjson; charset=utf-8`, `Cache-Control: no-store`. Un evento JSON por línea.

Lógica:
1. Validar el body con el esquema de `lib/validations/api.ts`.
2. Abrir el stream (`ReadableStream`; cada evento es `JSON.stringify(evento) + '\n'`).
3. Si la ciudad existe en la base (`findHeadSha`, que lee solo el `headSha` sin traer los edificios):
   - `force` falso → emitir `cached` y cerrar.
   - `force` verdadero → pedir solo repo y rama (requests 1 y 2). Si `headSha` no cambió → actualizar `checkedAt`, emitir `unchanged` y cerrar.
4. Chequear el límite por IP (IP = primer valor de `x-forwarded-for`, guardada como `sha256(ip + IP_HASH_SALT)`): contar filas de `rate_limits` de esa IP en la última hora. Si se superó → evento `error` con `IP_LIMIT`.
5. Registrar el uso de la IP (y borrar las filas de más de una hora) y correr `analyze()` con un `emit` que escribe en el stream.
6. Validar el `City` con Zod, hacer upsert (conservando `featured`), emitir `done` y cerrar.
7. Si el cliente se desconecta (`request.signal`), se aborta el análisis.

### 8.2 Eventos del stream (`lib/validations/stream.ts`, unión discriminada por `type`)
```ts
{ type: 'progress', stage: 'repo' | 'tree' | 'layout' | 'commits' | 'saving', done?: number, total?: number }
{ type: 'meta', data: { fullName, description, stars, defaultBranch, headSha } }
{ type: 'layout', data: { world, districts, buildings } }   // buildings con métricas en 0
{ type: 'metrics', data: { counts: [index: number, commits: number][] } } // valores acumulados de los edificios tocados en la tanda
{ type: 'cached' }
{ type: 'unchanged' }
{ type: 'done', data: City }
{ type: 'error', code: ErrorCode, message: string, resetAt?: string }
```

### 8.3 Códigos de error
| Código | Cuándo | Mensaje para el usuario |
|---|---|---|
| `INVALID_URL` | URL u `owner/repo` inválido | "Eso no parece un repositorio de GitHub." |
| `REPO_NOT_FOUND` | 404 | "No encontramos ese repo. ¿Existe y es público?" |
| `REPO_EMPTY` | Repo sin contenido | "Este repo está vacío: no hay ciudad para construir." |
| `REPO_TOO_LARGE` | Árbol truncado o más de `MAX_FILES` | "Este repo es demasiado grande (máximo 5.000 archivos)." |
| `RATE_LIMITED` | Rate limit de GitHub bajo | "Llegamos al límite de uso de GitHub. Probá en X minutos o mirá una ciudad destacada." |
| `IP_LIMIT` | Superó `ANALYSES_PER_IP_PER_HOUR` | "Hiciste muchos análisis seguidos. Probá en un rato o mirá una ciudad destacada." |
| `GITHUB_ERROR` | Otro error de GitHub | "GitHub respondió con un error. Probá de nuevo." |
| `INTERNAL` | Error inesperado | "Algo salió mal de nuestro lado." |

## 9. Páginas y flujos

### 9.1 Home (`/`)
- `SiteHeader`: logo (`public/images/logo.png`, link a `/`) y, desde md, anclas a `#glosario`, `#destacadas`, `#recientes` ("Visitadas") y `#como` (`NavAnchor`).
- Hero (`#inicio`): ocupa la pantalla menos el header. Retícula `bg-blueprint`, título grande, bajada y `RepoInput` (con el aviso "Solo repos públicos.") centrados; al pie, `HeroSkyline`: una ciudad de noche a todo el ancho (30 `HeroTower` fluidos, con los pisos marcados con `bg-floors`, que crecen con `animate-rise` al cargar y se desvanecen en los bordes). La mayoría son oscuros y unos pocos se iluminan con los colores de calor, con un brillo cálido que sube desde la ciudad. Los repos destacados no se repiten en el hero: están en `FeaturedCities`.
- Debajo, en orden: `Glossary` (`#glosario`, 4 tarjetas `GlossaryItem` con figuras de `SkylineBuilding`), `FeaturedCities` (`#destacadas`), `RecentCities` (`#recientes`), `HowItWorks` (`#como`, 3 `HowStep`), `ClosingCta` (link a `#inicio`) y `SiteFooter`. Cada sección arranca con `SectionHeading` (rótulo mono numerado + h2).
- Scroll suave a las anclas con `motion-safe:scroll-smooth` y `data-scroll-behavior="smooth"` en `<html>` (Next no lo aplica al navegar entre rutas).
- `FeaturedCities` (server component dentro de `<Suspense>`, con `await connection()` para leer la base por request y no en el build): lee las ciudades con `featured: true` y muestra tarjetas (owner/repo, descripción, estrellas, cantidad de archivos). Para las tarjetas se seleccionan solo las columnas necesarias, sin `districts` ni `buildings`.
- `RepoInput` (cliente): valida con `parseRepoUrl` y navega a `/city/{owner}/{repo}`.
- `RecentCities` (cliente, sección `03 — VISITADAS`): las últimas 5 ciudades abiertas en este navegador, como una lista de filas `RecentCityRow` (ícono de historial, `owner/` + `repo` en mono, "Abrir"), a propósito distinta de las tarjetas de destacadas. Se guardan en `localStorage` (`repolis:recent`, array de `fullName`) cuando una ciudad llega a `status: "ready"`; al leerlas se descarta lo que no pase `parseRepoUrl`. Se lee con `useSyncExternalStore` (en el servidor arranca vacía y se completa al hidratar) y escucha el evento `storage` para otras pestañas. Sin recientes muestra un estado vacío, para que el ancla del header siempre tenga destino.

### 9.2 Ciudad (`/city/[owner]/[repo]`)
- Server component dentro de `<Suspense>` (lee `params`): valida `owner`/`repo` (si no son válidos, `ErrorState` con `INVALID_URL`) y busca la ciudad en la base.
- Renderiza siempre `Analyzer` (cliente) con `initialCity`:
  - **Existe** → la muestra en `CityCanvas` con el botón "Actualizar".
  - **No existe** (`null`) → llama a `/api/analyze` y construye la ciudad en vivo. El arranque va en un `setTimeout` para que el doble montaje de StrictMode no dispare dos análisis.
- `generateMetadata`: título, descripción e imagen OG.
- **Captura (`ScreenshotButton`):** en el `CityHeader`, junto a "Actualizar" (cuando `status` es `ready`), un botón con ícono de cámara descarga la vista actual como `repolis-{owner}-{repo}.png` (`canvas.toDataURL`). Para eso el `<Canvas>` usa `gl={{ preserveDrawingBuffer: true }}`.

### 9.3 Flujo: ciudad nueva (streaming)
1. `Analyzer` llama a `service/analyze/analyze.action.ts`, que hace `POST /api/analyze` y lee el body con `response.body.getReader()` + `TextDecoder`, separa por `\n` y valida cada evento con Zod.
2. `progress` → actualiza `ProgressPanel`.
3. `layout` → la ciudad aparece en gris con la animación de crecimiento.
4. `metrics` → actualiza `liveCommits` en el store; el cliente recalcula el heat con `heat.ts` y los edificios se colorean.
5. `done` → reemplaza los datos en vivo por el `City` final (fuente de verdad).
6. `cached` → `router.refresh()` para que la página lea la base.
7. `error` → `ErrorState` con link a las ciudades destacadas.

### 9.4 Flujo: actualizar
"Actualizar" → `POST /api/analyze` con `force: true`. Si llega `unchanged` → aviso "La ciudad ya está al día". Si cambió, sigue el flujo de §9.3 sobre la ciudad actual.

### 9.5 Imagen OG (`opengraph-image.tsx`)
`ImageResponse` de `next/og`, 1200×630: nombre del repo, estrellas, cantidad de archivos y un plano visto desde arriba con los barrios de nivel ≤ 2 dibujados como rectángulos (divs con posición absoluta).

## 10. Escena 3D

### 10.1 Base
- `<Canvas dpr={[1, 2]}>` con fondo oscuro y `fog` para dar profundidad.
- Cámara en perspectiva con posición inicial calculada según `world` (vista diagonal de toda la ciudad).
- `MapControls` de drei: arrastrar para desplazarse, rotar manteniendo el botón derecho (`rotateSpeed = 0.5`, más suave que el default) y zoom con la rueda.
- Teclado (`KeyboardMovement`): WASD mueve cámara y objetivo sobre el plano, hacia donde mira la cámara, con velocidad proporcional a la distancia a la ciudad. Usa `event.code` (tecla física) y suelta todas las teclas si la ventana pierde el foco. La leyenda lo indica en desktop. Límites de zoom y de ángulo polar para no meterse bajo el piso.
- Luces: `ambientLight` + `directionalLight`. Sin sombras en v1 (performance).

### 10.2 Barrios
Un `InstancedMesh` de cajas (una instancia por barrio), con alto `SLAB_H` y color según `level` (tonos oscuros alternados).

### 10.3 Edificios
- Un único `InstancedMesh` con `buildings.length` instancias. La geometría de caja se traslada (`geometry.translate(0, 0.5, 0)`) para que el origen quede en la base.
- Matriz de cada instancia: posición `(x, y, z)`, escala `(w, h, w)`.
- Color con `setColorAt` según el modo activo; `instanceColor.needsUpdate = true` al cambiar.
- **Animación de crecimiento:** al recibir el layout, la escala en Y va de 0 a `h` en ~800 ms con easing. Las matrices se actualizan en `useFrame` solo mientras dura la animación.
- **Interacción:** `onPointerMove`, `onPointerOut` y `onClick` del `InstancedMesh` devuelven `instanceId`, que es el índice en `buildings`. Hover → tooltip con el nombre, el edificio se aclara y aparece un contorno gris (`BuildingOutline target="hoveredIndex"`). Click → `selectedIndex` en el store; el seleccionado se aclara un poco más y lleva un contorno claro fijo (`BuildingOutline target="selectedIndex"`). El aclarado es en luminosidad (`offsetHSL`), no mezclando con blanco, para que el edificio conserve su color de calor o lenguaje. Hover y contornos se aplican suscribiéndose al store por fuera de React (`useCityStore.subscribe`), sin re-renderizar la escena.

### 10.4 Etiquetas, recuadros y piso
- **Piso (`Ground`):** una base apenas más clara que el fondo, debajo de toda la ciudad, que sobresale un margen (4% del mundo, mínimo 4) y tiene su contorno. Enmarca el plano.
- **Recuadros (`DistrictOutlines`):** el borde superior de cada barrio dibujado con líneas, en dos `LineSegments` (uno por intensidad, no uno por barrio). Raíz y carpetas de la raíz en `#64748b`; subcarpetas en `#475569`, más sutil, para que se lea la jerarquía.
- **Nombres (`DistrictLabels`):** todas las carpetas (no la raíz), con `Text` de drei acostado en la franja `LABEL_STRIP` que el layout les reserva sobre el lado largo de su recuadro. La franja baja poco entre niveles: la jerarquía la marca el color del texto, no un tamaño diminuto.
  - Se dibujan encima de todo (`depthTest` apagado y `renderOrder` 1), como las etiquetas de un mapa: ni los edificios ni las subcarpetas los tapan.
  - Van sobre el lado largo, en la franja que reservó el layout: al frente se leen de izquierda a derecha; al costado, de adelante hacia atrás (como el lomo de un libro). Así entran los nombres de carpetas angostas.
  - Cuando troika termina de armar el texto (`onSync`), se mide su caja real (`textRenderInfo.blockBounds`) y se escala para que entre exacto en el largo y el alto de su franja. No depende de estimar el ancho de los caracteres, así que nunca desborda ni pisa otro nombre.
  - Solo si no entraría ni a 1,2 de tamaño se corta con "…" (el texto ocupa el 65% del alto de la franja).
  - Nivel 1 en `#e8ecf1`, más profundos en `#aab3bf` (contraste mayor a 4,5:1 sobre las plataformas).
- Nunca etiquetas por edificio.

### 10.5 Colores
- **Calor:** `heat = 0` → `#64748b`; de 0 a 1, gradiente `#facc15` → `#f97316` → `#dc2626`.
- **Lenguaje:** mapa de extensión a color (ts, tsx, js, jsx, json, css, md, py, go, rs, etc.); el resto en gris. La leyenda muestra las 8 extensiones más frecuentes del repo.
- **Leyenda (`Legend`):** pie de ancho completo que replica el header (borde superior, fondo `dominant` translúcido). Tres zonas: selector Calor/Lenguaje con íconos, la leyenda del modo activo con su rótulo y, en desktop, los controles de la cámara con las teclas en chips `<kbd>`. En mobile se apila y oculta los controles.

### 10.6 Performance
- Un draw call para edificios y uno para barrios.
- El hover no re-renderiza la escena: se guarda en el store y solo el tooltip se suscribe a ese valor.
- Dentro de `useFrame` el estado se lee con `useCityStore.getState()`, sin suscribirse.
- Objetivo: ~60 fps con 5.000 edificios.

### 10.7 Carpeta elevada
- Click en una carpeta (en su plataforma o su franja de nombre) → `raisedPath` en el store: la carpeta, con sus subcarpetas, edificios, recuadros y nombres, sube `RAISE_H` (8) en 600 ms con ease-out, y la cámara viaja a encuadrarla (mismo ángulo, distancia 1,5 × su lado más largo, nunca menos de 0,4 × el lado del mundo para no pegarse a las carpetas chicas). Click en la misma carpeta, en la raíz, en el piso, en el vacío o en un edificio fuera de ella la baja (el edificio igual se selecciona), y también `Esc`; click en otra cambia cuál está elevada. Un arrastre no cuenta como click.
- El primer impacto del raycast es la plataforma de más arriba, así que se eleva la carpeta más profunda bajo el puntero. Los edificios frenan la propagación: clickearlos sigue seleccionándolos.
- La animación vive fuera de React (`lib/raise.ts`): `FolderFocus` la avanza en `useFrame` y `Districts`, `Buildings`, `BuildingOutline`, `DistrictOutlines` y `DistrictLabels` reescriben posiciones solo cuando cambia su contador `frame`. `liftOf(path)` da la altura extra de cada cosa. Con `prefers-reduced-motion` el cambio es instantáneo.
- Hover sobre una carpeta (no la raíz) → `hoveredPath`: su plataforma se pinta `#2a4670`. Con una carpeta elevada, las plataformas y edificios fuera de ella bajan su brillo al 35% (`DIM`) para destacarla.
- R3F 9 crea un `THREE.Clock` interno, deprecado desde three r183: `CityCanvas` calla solo ese aviso con `setConsoleFunction` de three.
- **Lista de carpetas (`FolderList`):** panel arriba a la izquierda con todas las carpetas (sin la raíz) en orden de árbol, sangría por nivel y cantidad de archivos (contando subcarpetas). Tocar una hace lo mismo que el click en la ciudad (eleva y la cámara viaja); tocar la elevada la baja. El hover pinta su plataforma (`hoveredPath`). Tiene un buscador por ruta ("Buscar carpeta o archivo"): con texto muestra las carpetas que coinciden con su ruta completa y sin sangría y, debajo, hasta 50 archivos que coinciden (con un aviso de cuántos más hay). Tocar un archivo lo selecciona (`selectedIndex`, abre `BuildingPanel`) y eleva su carpeta para que la cámara viaje hasta él; los archivos de la raíz solo se seleccionan. Se pliega con su botón: abierta por defecto en desktop, cerrada en mobile, donde se cierra sola al elegir.
- UI: `RaisedFolder`, chip flotante arriba de la leyenda, muestra la ruta elevada y un botón "Bajar" (con `Esc` en desktop); sin ninguna elevada, en mobile avisa "Tocá una carpeta para elevarla". En desktop los controles de la leyenda incluyen elevar y bajar.

## 11. Estado cliente (`store/cityStore.ts`, Zustand)
```ts
{
  city: City | null;                    // datos finales o en construcción
  liveCommits: Record<number, number>;  // durante el streaming
  status: 'idle' | 'analyzing' | 'ready' | 'error';
  progress: { stage: string; done?: number; total?: number } | null;
  error: { code: ErrorCode; message: string; resetAt?: string } | null;
  notice: string | null;                // aviso pasajero ("La ciudad ya está al día")
  colorMode: 'heat' | 'language';
  hoveredIndex: number | null;
  selectedIndex: number | null;
  raisedPath: string | null;            // carpeta elevada (§10.7)
  hoveredPath: string | null;           // carpeta bajo el puntero (§10.7)
}
```
Cada componente se suscribe con selectores puntuales (`useCityStore(s => s.hoveredIndex)`), nunca al store entero.

`BuildingPanel` muestra: ruta, tamaño formateado, commits, líneas cambiadas, autores principales, último cambio y link a `https://github.com/{fullName}/blob/{defaultBranch}/{path}`.

## 12. Ciudades destacadas
`scripts/seed-featured.ts` se corre localmente con `npm run seed` (tsx con las variables de `.env.local`): ejecuta `analyze()` para cada repo de `FEATURED_REPOS` y hace upsert con `featured: true`. Volver a correrlo actualiza las ciudades.

## 13. Seguridad y límites
- `GITHUB_TOKEN` solo en el servidor; token fine-grained de solo lectura sobre repos públicos.
- Validación con Zod (esquemas en `lib/validations/`) del body de la API, de cada evento del stream en el cliente y de las columnas JSONB al leer y escribir.
- IPs guardadas solo como hash. Postgres no tiene TTL: cada vez que se registra un uso, se borran las filas de `rate_limits` con más de una hora.
- Concurrencia: en v1 no se deduplican dos análisis simultáneos del mismo repo (se acepta el doble gasto).

## 14. Tests
Por ahora **no se usa Vitest ni ninguna herramienta de testing**, y no se escriben tests, hasta que el usuario diga lo contrario. La verificación de cada tarea es typecheck y lint, más la prueba manual en la app.

- Scripts: `npm run lint` (`eslint`) y `npm run typecheck` (`next typegen && tsc --noEmit`). El `next typegen` hace falta porque `next-env.d.ts` está en `.gitignore` y no existe en un clon limpio.
- **CI** (`.github/workflows/ci.yml`, GitHub Actions): corre en push a `develop` y en pull requests hacia `master`. Node 22, `npm ci`, lint y typecheck.
- **Hook local** (husky, `.husky/pre-push`): corre lint y typecheck antes de cada push y lo cancela si alguno falla. Se instala solo con el script `"prepare": "husky"`.
- Para que el CI bloquee el merge, `master` necesita una regla de protección en GitHub que exija el check `check`.

## 15. Deploy
- Base en Neon (tier gratuito, se puede crear desde el Marketplace de Vercel). Funciones de Vercel en la misma región que la base.
- Variables de §2 cargadas en Vercel.
- El cliente de Prisma se genera en el build: script `"postinstall": "prisma generate"` (la carpeta `lib/generated` está en `.gitignore`).
- Migraciones en producción con `prisma migrate deploy`, corridas a mano o desde CI **antes** del deploy, nunca en el build de Vercel (así los deploys de preview no tocan la base de producción).
- Después del primer deploy, correr el seed contra la base de producción.