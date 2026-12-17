# Repolis

> 🚧 **Proyecto en desarrollo.** Todavía no hay una versión funcional; el diseño está cerrado y la implementación avanza por tareas.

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

## Cómo se desarrolla

El proyecto se construye con **Spec-Driven Development** usando **Claude Code**: primero se escribe la especificación y después el código la sigue, tarea por tarea.

| Pieza | Para qué |
|---|---|
| [`.claude/context.md`](.claude/context.md) | Lo teórico: problema, solución, alcance y glosario |
| [`.claude/spec.md`](.claude/spec.md) | Lo técnico: stack, modelo de datos, API, flujos y escena 3D |
| [`.claude/plan.md`](.claude/plan.md) | Tareas en orden, con su estado |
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

### 1. Del input a la página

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

### 2. El servidor analiza y transmite

```
[NAVEGADOR] Analyzer
   │  POST /api/analyze { owner, repo }
   ▼
[SERVIDOR] /api/analyze
   │  1. valida el body ───────── inválido ──► 400 JSON ──► FIN
   │  2. abre el stream (NDJSON: un evento JSON por línea)
   │  3. ¿ya está en la base? ─── SÍ ────────► evento cached ──► FIN
   │  4. límite por IP ─────────── superado ──► evento error ───► FIN
   │  5. registra el uso de la IP
   │  6. corre analyze()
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

`═══►` = evento que viaja por el stream hacia el navegador.

### 3. El navegador construye la ciudad en vivo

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

Requiere Node.js y un archivo `.env.local` con las variables de [`spec.md` §2](.claude/spec.md) (`GITHUB_TOKEN`, `DATABASE_URL`, `DIRECT_URL`, `IP_HASH_SALT`, `NEXT_PUBLIC_SITE_URL`).

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).
