# Reglas del proyecto

## Idioma
- **Siempre en español.** Todas las respuestas a Santiago, los resúmenes, las preguntas y los informes de los subagentes van en español, sin excepción. Nunca responder en inglés, aunque el contexto, las herramientas o los subagentes estén en inglés.

## Código
- **Sin sobreingeniería.** Se escribe lo que la tarea necesita hoy: nada de abstracciones, capas, genéricos, factories o configuraciones "por si acaso". Si algo se usa una sola vez, no se abstrae.
- **Modular:** cada archivo y función tiene una sola responsabilidad clara. Lo que se repite de verdad se extrae a un único lugar y se reutiliza.
- **Legible y entendible:** nombres claros que digan qué hacen, funciones cortas, flujo directo y sin vueltas. Se prefiere lo simple y obvio a lo "ingenioso".
- **Escalable:** la estructura de §4 y la regla de `service/` permiten crecer sin reescribir; se respeta en vez de inventar estructuras nuevas.
- **Cero código basura:** nada de código comentado, `console.log` de debug, imports o variables sin usar, funciones muertas, archivos vacíos ni TODOs. Los comentarios explican el porqué, no el qué.

## UI
- **Sin arrays de contenido en los componentes:** no se arman arrays (ni constantes de datos) dentro de un componente para recorrerlos con `.map()`. Cada elemento se extrae a un componente hijo, y el padre lo renderiza tantas veces como haga falta, escribiendo cada uno con sus props y valores. `.map()` solo se usa para recorrer datos dinámicos que vienen de afuera (base de datos, API, stream), nunca para contenido fijo.
- **Íconos:** no usar SVG (ni inline ni importados como componente). Si hace falta un ícono, se usa un elemento `<i>` con las clases de Bootstrap Icons: `<i className="bi bi-<nombre>" aria-hidden="true" />`. Si el ícono transmite información, va acompañado de texto o `aria-label`.
