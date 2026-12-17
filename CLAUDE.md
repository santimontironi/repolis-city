# Repolis

## Documentación del proyecto

| Archivo | Qué tiene |
|---|---|
| `.claude/context.md` | Lo teórico: problema, solución, alcance, restricciones y glosario |
| `.claude/spec.md` | Lo técnico: stack, modelo de datos, integración con GitHub, API, flujos y escena 3D. Las referencias "§" apuntan a este archivo |
| `.claude/plan.md` | Tareas en orden, con código, nombre, descripción y estado |
| `.claude/rules.md` | Reglas del proyecto: qué hacer y qué no |
| `.claude/agents/` | Subagentes del proyecto |

Si hay conflicto: `rules.md` > `spec.md` > este archivo. Si algo no está definido en el spec, preguntar antes de inventarlo.

## Flujo de trabajo

1. Leer `context.md` y `rules.md` al empezar la sesión.
2. En `plan.md`, tomar la tarea 🟡 (si hay una en progreso) o la primera ⬜.
3. Marcarla 🟡 y leer las secciones del spec que referencia.
4. Implementar **solo esa tarea**, sin adelantar otras.
5. Verificar: typecheck y lint (sin tests por ahora, §14).
6. Marcarla ✅. Si cambió algo técnico, actualizar `spec.md` en el mismo paso.
7. Frenar, resumir qué se hizo y esperar confirmación antes de pasar a la siguiente.