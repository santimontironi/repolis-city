<p align="center">
  <img src="public/images/logo.png" alt="Repolis" width="420">
</p>

# Repolis

Repolis convierte cualquier repositorio público de GitHub en una **ciudad 3D navegable**. Pegás la URL de un repo y lo recorrés como si fuera una ciudad:

| Repositorio | Ciudad |
|---|---|
| Carpeta | Barrio (se anidan igual que las carpetas) |
| Archivo | Edificio |
| Tamaño del archivo | Altura del edificio |
| Frecuencia de cambios | Color, de neutro a rojo ("zona caliente") |
| Lenguaje | Color en el modo alternativo "Lenguaje" |

Sirve para entender de un vistazo un codebase ajeno: qué partes son grandes, cómo está organizado y dónde está la actividad.

---

## Qué se puede hacer

- **Construir una ciudad en vivo:** pegás la URL (o `owner/repo`) y la ciudad aparece en gris apenas llega el árbol de archivos; después se va coloreando a medida que se leen los commits.
- **Abrir ciudades destacadas al instante:** la home muestra repos ya analizados que se cargan desde la base, sin esperar a GitHub.
- **Recorrerla:** `W` `A` `S` `D` para moverse, clic derecho para girar y rueda para el zoom.
- **Elevar una carpeta:** clic en un barrio (o en el listado de carpetas) para levantarlo y encuadrarlo; `Esc` lo baja.
- **Inspeccionar un archivo:** al seleccionar un edificio se ven su tamaño, sus commits recientes, las líneas cambiadas, los autores principales, el último cambio y un link al archivo en GitHub.
- **Cambiar el modo de color:** *Calor* (frecuencia de cambios) o *Lenguaje* (extensión del archivo).
- **Actualizar:** vuelve a analizar el repo; si no cambió desde la última vez, avisa que ya está al día.
- **Compartir:** cada ciudad tiene su imagen de vista previa (Open Graph) con el plano del repo.

---

## Cómo se desarrolla

El proyecto se construye con **Spec-Driven Development** usando **Claude Code**: primero se escribe la especificación y después el código la sigue, tarea por tarea.

| Pieza | Para qué |
|---|---|
| [`.claude/context.md`](.claude/context.md) | Lo teórico: problema, solución, alcance y glosario |
| [`.claude/spec.md`](.claude/spec.md) | Lo técnico: stack, modelo de datos, API, flujos y escena 3D |
| [`.claude/rules.md`](.claude/rules.md) | Reglas de código y de UI |
| **Subagentes** ([`.claude/agents/`](.claude/agents/)) | `frontend` diseña y construye la UI; `spec-reviewer` controla que el código cumpla la spec |
| **Skills** | Guías especializadas que usan los agentes, por ejemplo `ui-ux-pro-max` para las decisiones de diseño |

Cada tarea se implementa aislada, se verifica con typecheck y lint, y la revisa el agente `spec-reviewer` antes de pasar a la siguiente.

---

## Tecnologías

| Capa | Tecnología |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| UI | React, Tailwind CSS, Bootstrap Icons |
| 3D | Three.js, @react-three/fiber, @react-three/drei |
| Estado cliente | Zustand |
| Validación | Zod |
| Base de datos | PostgreSQL (Neon) + Prisma ORM |
| Layout de la ciudad | d3-hierarchy (treemap) |
| Concurrencia | p-limit |
| Datos | API REST de GitHub (`fetch` nativo, sin clonar repos) |
| Deploy | Vercel |

---

## Flujo de una petición

Qué pasa desde que el usuario escribe un repo hasta que ve la ciudad. El punto clave es que **el navegador nunca habla con GitHub**: le pide el análisis a la API propia, y es el servidor el que consulta a GitHub y devuelve la ciudad por stream a medida que la construye.

### En palabras

1. **El usuario pega la URL** del repo en la home. `parseRepoUrl` saca `owner` y `repo`, y el navegador va a `/city/owner/repo`.
2. **La página de la ciudad busca el repo en la base.**
   - Si la ciudad existe, la muestra y termina el flujo: no se llama a la API ni a GitHub.
   - Si no existe, monta `Analyzer` en el navegador.
3. **`Analyzer` le pide el análisis a la API** con `POST /api/analyze`, a través de `analyze.action.ts`.
4. **La API decide si hace falta analizar:**
   - valida el body con Zod (si es inválido, responde 400 y no abre el stream);
   - abre el stream;
   - vuelve a buscar en la base: si la ciudad apareció mientras tanto, responde `cached` y cierra;
   - chequea el límite por IP: si se superó, responde `error` y cierra.
5. **La API llama a `analyze()`** y le pasa `owner`, `repo`, `signal` y `emit`.
6. **`analyze()` hace el análisis** y va avisando cada avance con `emit`:
   - pide a GitHub los datos del repo y emite `meta`;
   - pide el árbol de archivos, arma el plano de la ciudad y emite `layout`;
   - pide los commits por tandas y emite `metrics` después de cada una;
   - al final calcula el calor y **devuelve el `City` completo** a la API.

   Cada vez que `analyze()` llama a `emit`, la API escribe ese evento en el stream y el navegador lo recibe al instante. La información sale de `analyze()` hacia el navegador, nunca al revés.
7. **La API recibe el `City`,** lo valida con Zod, lo guarda en la base, emite `done` y cierra el stream.
8. **En el navegador, `analyze.action.ts` lee el stream** línea por línea, valida cada evento con Zod y actualiza el store de Zustand.
9. **Los componentes reaccionan al store:** la ciudad aparece en gris con `layout`, se va coloreando con cada `metrics` y queda la versión final con `done`.

En resumen: **el servidor produce y transmite, el navegador recibe, valida y muestra.**

```
analyze()            API                      navegador
─────────            ───                      ─────────
emit(meta)    ──►  escribe línea  ──stream──►  Zustand → título
emit(layout)  ──►  escribe línea  ──stream──►  Zustand → ciudad gris
emit(metrics) ──►  escribe línea  ──stream──►  Zustand → se colorea
return City   ──►  valida, guarda,
                   escribe "done" ──stream──►  Zustand → ciudad final
```

> Hay dos "analyze" y no son lo mismo. `analyze()` corre en el **servidor** y hace el análisis. `analyze.action.ts` corre en el **navegador** y solo pide el análisis y lee el stream.

### Vista general

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant P as Página /city
    participant AN as Analyzer + Zustand
    participant API as /api/analyze
    participant F as analyze()
    participant GH as GitHub API
    participant DB as Base de datos

    U->>P: escribe la URL del repo y navega a /city/owner/repo
    P->>DB: ¿existe la ciudad?
    alt existe
        DB-->>P: City guardado
        P-->>U: muestra CityCanvas (fin, sin GitHub)
    else no existe
        P-->>AN: monta Analyzer en el navegador
        AN->>API: POST owner, repo
        API->>API: valida el body con Zod (inválido = 400)
        API-->>AN: abre el stream NDJSON
        API->>DB: ¿existe? (carreras, llamadas directas, force)
        API->>DB: chequea y registra el límite por IP
        API->>F: analyze(owner, repo, signal, emit)
        F->>GH: repo y rama
        F-->>AN: emit(meta)
        F->>GH: árbol de archivos
        F->>F: jerarquía y treemap
        F-->>AN: emit(layout): ciudad gris
        loop por cada tanda de commits
            F->>GH: commits
            F-->>AN: emit(metrics): se colorea
        end
        F-->>API: return City
        API->>DB: valida con Zod y hace upsert
        API-->>AN: evento done y cierra el stream
        AN-->>U: ciudad final en CityCanvas
    end
```

Las flechas punteadas que salen de `analyze()` hacia el navegador son llamadas a `emit`: `analyze()` llama a `emit(evento)`, la API lo escribe en el stream y el navegador lo recibe al instante.

### Quién hace qué

| Pieza | Dónde corre | Responsabilidad |
|---|---|---|
| `RepoInput` | Navegador | Recibe la URL, la convierte en `owner/repo` con `parseRepoUrl` y navega a la página de la ciudad |
| Página `/city/[owner]/[repo]` | Servidor | Decide **qué mostrar**: si la ciudad ya está en la base la renderiza directo; si no, monta `Analyzer` |
| `Analyzer` | Navegador | Llama a la API, lee el stream y guarda cada evento en el store |
| `/api/analyze` | Servidor | Decide **si hace falta analizar** (body, base, límite por IP), corre `analyze()`, guarda el resultado y transmite |
| `analyze()` | Servidor | El análisis en sí: consulta GitHub, arma la ciudad y avisa cada avance con `emit`. No sabe nada de HTTP ni de la base |
| Store (Zustand) | Navegador | Guarda el estado de la ciudad y la UI; cada componente lee solo la parte que usa |

### ¿Por qué la base se consulta dos veces?

No es una repetición: cada control responde una pregunta distinta.

- **La página** decide qué mostrar. Si la ciudad existe, la renderiza en el servidor sin stream ni análisis, y `generateMetadata` arma el título y la imagen para compartir el link.
- **La API** protege el análisis. Es un endpoint público (se puede llamar sin pasar por la página); dos personas pueden abrir el mismo repo nuevo a la vez y la segunda recibe `cached` en lugar de analizar de nuevo; y el botón "Actualizar" (`force: true`) necesita comparar el `headSha` para saber si el repo cambió.

### Glosario

| Término | Qué es |
|---|---|
| **Stream** | Respuesta HTTP que no llega toda junta: el servidor la va escribiendo de a partes y el navegador las lee apenas llegan. Así la ciudad se construye en vivo en vez de esperar al final |
| **NDJSON** | Formato del stream: un objeto JSON por línea (*Newline-Delimited JSON*). El navegador corta por `\n` y parsea cada línea por separado |
| **Evento** | Cada línea del stream. Tiene un `type` que dice qué es: `progress`, `meta`, `layout`, `metrics`, `cached`, `unchanged`, `done` o `error` |
| **`emit`** | Función que la API le pasa a `analyze()` como parámetro. `analyze()` la llama cada vez que tiene algo para contar (`emit({ type: 'layout', ... })`) y la API la implementa escribiendo ese evento en el stream. Gracias a esto `analyze()` no depende de HTTP: el script de ciudades destacadas la usa con otro `emit` |
| **`signal`** | Señal de cancelación (`AbortSignal`). Si el usuario cierra la pestaña, la API la activa y `analyze()` deja de pedirle datos a GitHub |
| **`City`** | El objeto final con toda la ciudad: datos del repo, barrios, edificios y métricas. Es lo que devuelve `analyze()`, lo que se guarda en la base y lo que llega en el evento `done` |
| **`layout`** | Posición y tamaño de cada barrio y edificio, calculados con un *treemap* (d3-hierarchy). Llega antes que los commits, por eso la ciudad aparece primero en gris |
| **`metrics`** | Cantidad de commits por archivo, enviada por tandas. Con eso se calcula el *heat* |
| **Heat** | "Calor" de un edificio, de 0 a 1, según su percentil de commits. Define el color: neutro = poco tocado, rojo = zona caliente |
| **`force`** | Flag del botón "Actualizar". Pide re-analizar una ciudad que ya existe |
| **`headSha`** | Hash del último commit de la rama principal. Si no cambió desde el último análisis, la API responde `unchanged` sin volver a analizar |
| **`cached` / `unchanged`** | Eventos que cierran el stream sin analizar: la ciudad ya estaba guardada, o se pidió actualizar y el repo no cambió |
| **Upsert** | Insertar o actualizar en una sola operación: si la ciudad no existe se crea, si existe se reemplaza |
| **Límite por IP** | Máximo de análisis por hora por visitante, para no agotar el cupo de la API de GitHub. La IP se guarda hasheada, nunca en claro |
| **Zod** | Librería de validación. Se usa en los tres bordes: el body que llega a la API, cada evento que llega al navegador y los datos que se leen o escriben en la base |
| **Zustand** | Store de estado del navegador. Guarda `city`, `liveCommits`, `progress`, `colorMode`, hover y selección. Cada componente se suscribe solo a lo que usa (mover el mouse re-renderiza el tooltip, no la escena de 5.000 edificios) y el loop 3D lo lee sin provocar renders |

### En detalle

#### 1. Del input a la página

```
[NAVEGADOR] RepoInput
   │  el usuario escribe "https://github.com/vercel/next.js"
   │  parseRepoUrl → { owner: "vercel", repo: "next.js" }   (solo valida el formato)
   ▼
[NAVEGADOR] navega a /city/vercel/next.js
   ▼
[SERVIDOR] page.tsx
   │  busca la ciudad en la base ──────────────► [BASE DE DATOS]
   │
   ├── ¿existe? ── SÍ ──► muestra CityCanvas ──► FIN (no se consulta a GitHub)
   │
   └── NO ──► monta <Analyzer> en el navegador
```

#### 2. El servidor analiza y transmite

```
[NAVEGADOR] Analyzer
   │  POST /api/analyze { owner, repo }
   ▼
[SERVIDOR] /api/analyze
   │  1. valida el body ───────── inválido ──► 400 JSON ──► FIN
   │  2. abre el stream (NDJSON: un evento JSON por línea)
   │  3. ¿ya está en la base?
   │       ├─ sin force ───────────────────────► evento cached ────► FIN
   │       └─ con force y mismo headSha ───────► evento unchanged ─► FIN
   │  4. límite por IP ─────────── superado ──► evento error ───► FIN
   │  5. registra el uso de la IP
   │  6. corre analyze({ owner, repo, signal, emit })
   ▼
[SERVIDOR] analyze()                                  ┌────────────┐
   │  datos del repo y rama  ── GET /repos/... ──────►│            │
   │  ◄────────────────────────── meta, sha ──────────│            │
   │  ═══► evento meta                                │            │
   │                                                  │            │
   │  árbol de archivos      ── GET /git/trees ──────►│   GITHUB   │
   │  ◄────────────────────────── archivos ───────────│    API     │
   │  arma el treemap (d3)                            │            │
   │  ═══► evento layout                              │            │
   │                                                  │            │
   │  commits por tandas     ── GET /commits ×N ─────►│            │
   │  ◄────────────────────────── detalles ───────────│            │
   │  ═══► evento metrics (uno por tanda)             └────────────┘
   ▼
[SERVIDOR] /api/analyze
   │  valida el City y lo guarda ──────────────► [BASE DE DATOS]
   │  ═══► evento done
   │  cierra el stream
```

`═══►` = llamada a `emit`: un evento que viaja por el stream hacia el navegador.

#### 3. El navegador construye la ciudad en vivo

```
[NAVEGADOR] lectura del stream
   │  reader.read() → buffer → separa por "\n" → valida cada línea con Zod
   ▼
[NAVEGADOR] store (Zustand)
   │
   │  progress  ──► avanza el panel de progreso
   │  meta      ──► título y estrellas del repo
   │  layout    ──► la ciudad aparece en gris y crece
   │  metrics   ──► se recalcula el calor y los edificios se colorean
   │  done      ──► se reemplaza por la ciudad final
   │  cached    ──► recarga la página y la lee de la base
   │  error     ──► pantalla de error con ciudades destacadas
   ▼
[NAVEGADOR] CityCanvas (Three.js) se re-renderiza
```

---

## Desarrollo local

Requiere Node.js 22, un Postgres y un archivo `.env.local` con las variables de [`spec.md` §2](.claude/spec.md):

| Variable | Para qué |
|---|---|
| `GITHUB_TOKEN` | Token fine-grained de GitHub, solo lectura de repos públicos |
| `DATABASE_URL` | Connection string de Postgres |
| `IP_HASH_SALT` | Salt para hashear las IPs del límite por hora |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio (metadata e imágenes OG) |

```bash
npm install                                        # también genera el cliente de Prisma
npx prisma migrate dev                             # crea las tablas
npm run seed                                       # analiza y guarda las ciudades destacadas
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

### Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Build y servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm run seed` | Analiza los repos de `FEATURED_REPOS` (`lib/config.ts`) y los guarda como destacados. Volver a correrlo los actualiza |
| `npm run relayout` | Recalcula el layout de las ciudades guardadas cuando cambia `config.LAYOUT`, sin volver a llamar a GitHub |

Los repos destacados se definen en un solo lugar, `FEATURED_REPOS` en `lib/config.ts`: de ahí salen el seed y los chips de "Probá con" de la home.

Lint y typecheck corren en CI (GitHub Actions) y en un hook `pre-push` de husky.

---

## Deploy

Pensado para Vercel con la base en Neon ([`spec.md` §15](.claude/spec.md)):

1. Cargar las variables de entorno en Vercel.
2. Correr `npx prisma migrate deploy` contra la base de producción **antes** del deploy (nunca dentro del build).
3. Después del primer deploy, correr `npm run seed` con `DATABASE_URL` apuntando a producción. Sin este paso la home no muestra ciudades destacadas, y los chips de "Probá con" analizan el repo en el momento en lugar de abrirlo al instante.
