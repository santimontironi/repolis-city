# Contexto del proyecto: Repolis

## Resumen
Repolis es una aplicación web que convierte cualquier repositorio público de GitHub en una ciudad 3D navegable. El usuario pega la URL de un repo y, en segundos, puede recorrer su estructura como si fuera una ciudad: cada carpeta es un barrio, cada archivo es un edificio, y las zonas que más cambian se iluminan en rojo.

Es un proyecto de portfolio: tiene que resolver un problema real, impactar a primera vista y demostrar habilidades fullstack (consumo de APIs, procesamiento de datos, streaming, visualización 3D y deploy).

## Problema
Llegar a un repositorio desconocido es desorientador. Pasa al:
- Entrar a un trabajo o proyecto nuevo y tener que entender un codebase existente.
- Querer contribuir a un proyecto open source.
- Evaluar la calidad o la deuda técnica de un proyecto antes de adoptarlo como dependencia.

El explorador de archivos de GitHub o del editor muestra una lista de carpetas, pero no responde las preguntas que importan al principio:
- ¿Qué partes del proyecto son grandes y cuáles chicas?
- ¿Cómo está organizado a grandes rasgos?
- ¿Dónde está la actividad? ¿Qué archivos se modifican todo el tiempo?
- ¿Por dónde conviene empezar a mirar?

## Solución
Una visualización espacial del repositorio que se entiende de un vistazo. Es mucho más fácil procesar "este barrio es enorme y tiene un rascacielos rojo" que una lista de 2.000 rutas.

Principios:
- **Cero fricción:** sin registro, sin instalación, sin configuración. Pegar URL → ver ciudad.
- **Rápido:** las ciudades ya analizadas cargan al instante desde caché.
- **Compartible:** cada ciudad tiene su propia URL (`/city/{owner}/{repo}`) con vista previa al compartirla en redes.

## Metáfora visual
| Elemento del repo | Elemento de la ciudad |
|---|---|
| Repositorio | Ciudad |
| Carpeta | Barrio (los barrios se anidan igual que las carpetas) |
| Archivo | Edificio |
| Tamaño del archivo | Altura del edificio |
| Frecuencia de cambios reciente | Color, de neutro a rojo ("zona caliente") |
| Lenguaje (extensión) | Color en el modo alternativo "Lenguaje" |

## Usuarios
- **Principal:** desarrolladores que necesitan entender rápido un repo ajeno.
- **Secundario:** tech leads que quieren detectar zonas con mucha actividad o posible deuda técnica.
- **Contexto de portfolio:** reclutadores y otros devs que visitan el portfolio. Tienen poco tiempo: la experiencia tiene que impactar en los primeros 10 segundos y funcionar sin explicación.

## Diferencial
Existen herramientas parecidas (CodeCity, CodeCharta, Gource), pero requieren instalar herramientas, correr análisis locales o generan videos. Repolis es web, instantáneo e interactivo: no hay que clonar ni instalar nada.

## Alcance (v1)
Incluido:
- Ingresar la URL de un repositorio público de GitHub (o `owner/repo`).
- Analizar el repo y generar la ciudad 3D.
- Construcción progresiva en vivo durante el análisis: los edificios aparecen primero y después se colorean.
- Navegar la ciudad: desplazarse, rotar y hacer zoom.
- Hover sobre un edificio: nombre del archivo.
- Click en un edificio: panel con ruta, tamaño, commits recientes, líneas cambiadas, autores principales, fecha del último cambio y link al archivo en GitHub.
- Modos de color "Calor" (por defecto) y "Lenguaje", con leyenda.
- Caché de ciudades analizadas.
- Botón para actualizar una ciudad si el repo cambió.
- Ciudades destacadas precargadas en la home.
- Imagen de vista previa (Open Graph) por ciudad.
- Pantallas de error claras: repo inexistente, privado, vacío, demasiado grande o límite de uso alcanzado.

Fuera de alcance (v1):
- Repositorios privados y autenticación de usuarios.
- Otros proveedores (GitLab, Bitbucket).
- Time-lapse de la evolución commit a commit.
- Tour guiado de onboarding.
- Comparar ramas o versiones.
- Métricas de complejidad del código (requieren leer el contenido de cada archivo).
- Historial completo: solo se analizan los commits recientes.

## Restricciones
- **Despliegue 100% en Vercel** (plan Hobby). Sin servidores ni workers aparte.
- **Sin clonar repos:** todos los datos salen de la API REST de GitHub.
- **Rate limit de GitHub:** 5.000 requests por hora con token, y un análisis consume alrededor de 300. La caché y las ciudades destacadas son obligatorias, no opcionales.
- **Tamaño máximo:** repos de hasta 5.000 archivos (después de filtrar).
- **Ventana de actividad:** últimos 300 commits de la rama por defecto, sin merges.
- **Sin tests por ahora:** no se usa Vitest ni ninguna herramienta de testing hasta que se decida lo contrario.
- **Organización del código:** toda petición (a GitHub, a la API propia o a la base) vive en `service/<entidad>/`, separada en lecturas (`<entidad>.query.ts`) y escrituras (`<entidad>.action.ts`); los handlers de la API solo las llaman. Todas las validaciones con Zod viven en `lib/validations/`.

## Criterios de éxito
- Una ciudad en caché queda interactiva en menos de 2 segundos.
- Un repo mediano nuevo se analiza en menos de 20 segundos, con feedback visible desde el primer segundo.
- La escena mantiene ~60 fps con 5.000 edificios en una notebook de gama media.
- Un visitante sin contexto entiende qué hace la app sin leer instrucciones.

## Glosario
- **Edificio:** representación 3D de un archivo.
- **Barrio:** representación de una carpeta; una plataforma que contiene edificios y otros barrios.
- **Churn:** cantidad de commits recientes que modificaron un archivo.
- **Zona caliente (hotspot):** archivo con churn alto en relación al resto del repo.
- **Ventana de análisis:** conjunto de commits recientes que se analizan.
- **Ciudad destacada:** repo conocido precargado en la base; se muestra en la home y carga sin consumir la API de GitHub.