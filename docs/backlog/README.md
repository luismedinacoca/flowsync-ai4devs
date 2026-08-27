# Backlog — FlowSync MVP

Deriva del PRD ([`../prd/flowsync-mvp.md`](../prd/flowsync-mvp.md)) y de sus puntos abiertos (PA-1…PA-10).

## Contenido

- [`E2-gestion-tareas/us-fechas-vencimiento.md`](./E2-gestion-tareas/us-fechas-vencimiento.md) — historia FS-118 con criterios.
- [`E2-gestion-tareas/us-filtrar-por-estado.md`](./E2-gestion-tareas/us-filtrar-por-estado.md) — historia FS-142 con criterios.
- [`E2-gestion-tareas/tickets-fs-118.md`](./E2-gestion-tareas/tickets-fs-118.md) — tickets, grafo y orden de FS-118.
- [`E2-gestion-tareas/tickets-fs-142.md`](./E2-gestion-tareas/tickets-fs-142.md) — tickets, grafo y orden de FS-142.

El resto de historias de E2 aún no están redactadas con criterios ni troceadas en tickets; se listan abajo para priorizar.

---

## Historias de E2 "Gestión de tareas"

| ID | Historia | En MVP |
|---|---|---|
| H-E2-1 | Crear tarea mínima (solo título) | Sí |
| H-E2-2 | Completar datos al crear (responsable, estado, vencimiento) | Sí |
| H-E2-3 | Cambiar estado desde la lista | Sí |
| H-E2-4 | Editar tarea | Sí |
| H-E2-5 | Reasignar responsable | Sí |
| H-E2-6 | Borrar tarea | Sí |
| FS-142 | Filtrar por estado | Sí |
| FS-118 | Fecha de vencimiento y tareas vencidas | Sí |
| H-E2-8 | Crear tarea sin responsable | Condicional — bloqueada por PA-7 |

Además, de E3 "Actividad del equipo" se prioriza aquí el **sync en tiempo real** por su peso en el bucle.

---

## Matriz Impacto × Complejidad

Impacto = cuánto mueve el bucle "veo qué hay → escribo la mía → otro lo ve sin preguntar". Complejidad = esfuerzo sobre el stack actual.

```
ALTO   │ H-E2-3 Cambiar estado ⭐   │ E3 Sync tiempo real 🎲
IMPACTO│ H-E2-1 Crear mínima   ⭐   │ FS-118 Fechas/vencidas
       │ FS-142 Filtrar        ⭐   │
       ├───────────────────────────┼───────────────────────────
       │ H-E2-4 Editar             │
 MEDIO │ H-E2-5 Reasignar          │
       │ H-E2-6 Borrar             │
       │ H-E2-2 Completar al crear │
       ├───────────────────────────┼───────────────────────────
       │ H-E2-8 Crear sin resp.⚠️  │ Ordenar/buscar/agrupar 🚫
 BAJO  │                           │ Historial de cambios   🚫
 (o −) │                           │ Prioridades/etiquetas/kanban 🚫
       │                           │ Subtareas/dependencias 🚫
       │                           │ Bandeja reasignar+avisar 🚫
       └───────────────────────────┴───────────────────────────
            BAJA COMPLEJIDAD            ALTA COMPLEJIDAD
```

⭐ quick win · 🎲 apuesta grande · ⚠️ bloqueado por decisión · 🚫 fuera de MVP

**Quick wins (alto impacto, baja complejidad):** H-E2-1, H-E2-3, FS-142.

**Apuesta grande:** E3 Sync tiempo real — impacto máximo (es la propuesta de valor) pero complejidad alta (realtime no existe en el stack + PA-2 sin cerrar).

---

## Orden de backlog priorizado

**Tanda 1 — núcleo escribible (quick wins):**
1. H-E2-1 Crear mínima
2. H-E2-3 Cambiar estado
3. H-E2-6 Borrar
4. H-E2-4 Editar
5. H-E2-5 Reasignar

**Tanda 2 — consumo y contexto:**
6. FS-142 Filtrar
7. H-E2-2 Completar datos al crear
8. FS-118 Fechas/vencidas — cerrar PA-4 antes de la regla de dominio.

**Tanda 3 — la apuesta que valida el producto:**
9. E3 Sync tiempo real — decidir PA-2 antes; sin esto el MVP informa pero no cumple "sin preguntar".

**Bloqueadas / fuera:** H-E2-8 espera PA-7. Ordenar/buscar, prioridades, kanban, subtareas, dependencias, bandeja de reasignación, historial → OUT del MVP.

**Tensión de secuencia:** las tandas 1–2 dan producto usable pero no validan la hipótesis central (frescura sin preguntar). Esa la valida la tanda 3, la más cara. Solo con quick wins tendrías un gestor de tareas plano más, no FlowSync.
