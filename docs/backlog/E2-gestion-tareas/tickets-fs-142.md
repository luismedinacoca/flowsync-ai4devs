# FS-142 — Tickets

Historia: [`us-filtrar-por-estado.md`](./us-filtrar-por-estado.md). Todos los tickets heredan los criterios CA-1…CA-10 de la historia. Sin ticket de Migración/DB: el estado de la tarea ya existe del núcleo de E2; aquí solo se filtra sobre él.

> **Bloqueo abierto heredado:** el conjunto de estados válidos depende de PA-3. La validación (142.1) usa ese conjunto cuando se cierre, no lo inventa.

---

### FS-142.1 — Definir qué estado de filtro es válido
**Tipo:** Modelo/Dominio
**Depende de:** — (PA-3 para el conjunto final)
**DoD:**
- El dominio distingue tres casos de un filtro: estado válido con tareas, estado válido sin tareas, estado inexistente (CA-5, CA-6, CA-8).
- "Ver todas" es un caso válido explícito, no la ausencia de filtro tratada como error (CA-3, CA-4).
- La distinción vacío-válido vs. inexistente queda cubierta por tests unitarios.
- No decide aquí cómo se codifica el estado ni su representación: eso es implementación.

### FS-142.2 — Filtrar la lista por estado
**Tipo:** Endpoint/API
**Depende de:** FS-142.1
**DoD:**
- La consulta de tareas admite filtrar por un estado y devolver solo esas (CA-1).
- "Ver todas" devuelve todas sin filtrar (CA-3).
- Estado válido sin tareas devuelve lista vacía informada, no error (CA-5).
- Estado inexistente devuelve error explícito, nunca lista vacía en silencio (CA-6, CA-8).
- Respuesta pasa por el transformer/serializer del proyecto (convención existente).
- Tests funcionales de los tres casos (con tareas, vacío válido, inexistente).
- No decide aquí nombre de ruta, parámetro ni status codes.

### FS-142.3 — Control de filtro en la interfaz
**Tipo:** Frontend
**Depende de:** FS-142.2
**DoD:**
- La persona puede filtrar por un estado y volver a "ver todas" (CA-1, CA-3).
- Queda visible qué estado se está filtrando: se ve que es una vista recortada, no todas (CA-2).
- Por defecto, al abrir sin tocar nada, se ven todas (CA-4).
- Llamada nueva añadida en `lib/api.ts`, no en el componente.
- Componentes shadcn/ui traídos con el CLI, no editados a mano.
- Pasa lint (oxlint) y typecheck (`build`).

### FS-142.4 — Estados vacío y de error en la vista
**Tipo:** Frontend
**Depende de:** FS-142.3
**DoD:**
- Filtro válido sin resultados muestra vacío con mensaje "no hay tareas en ese estado" (CA-5).
- Estado inexistente muestra el aviso de error en castellano y la vista sigue usable: se puede volver a "ver todas" o elegir válido, no queda en blanco ni rota (CA-6, CA-7).
- Vacío-válido y error se ven distintos, nunca se confunden (CA-8).
- Error traducido vía `ApiError` de `lib/api.ts`, no manejado a mano en el componente.
- Pasa lint y typecheck.

### FS-142.5 — Marca de vencida bajo filtro
**Tipo:** Frontend
**Depende de:** FS-142.3
**DoD:**
- Las tareas que salen del filtro conservan su marca de vencida (CA-10).
- El filtro por estado no oculta ni altera la marca de FS-118.
- **Dependencia cruzada:** requiere la marca de vencida entregada (FS-118.5). Si FS-118.5 no está, este ticket queda bloqueado.

### FS-142.6 — Refrescar la lista filtrada sin recargar
**Tipo:** Frontend
**Depende de:** FS-142.3
**DoD:**
- Con filtro aplicado, cuando otra persona cambia una tarea de forma que entra o sale del estado filtrado, la lista se actualiza sin refrescar (CA-9).
- **Bloqueo abierto:** el alcance del realtime depende de PA-2; si PA-2 recorta a solo-estado, revisar/ajustar este ticket.

### FS-142.7 — Cobertura de test de la historia
**Tipo:** Test
**Depende de:** FS-142.1, FS-142.2
**DoD:**
- Tests de dominio para la distinción válido-con-tareas / válido-vacío / inexistente (CA-5, CA-6, CA-8).
- Tests funcionales de filtrado, "ver todas" y error por estado inexistente (CA-1, CA-3, CA-6).
- Los que escriben en BD aíslan estado con los hooks de `testUtils.db()`.

---

## Grafo de dependencias

```mermaid
graph TD
    U1["FS-142.1 · Modelo/Dominio"]
    U2["FS-142.2 · Endpoint/API"]
    U3["FS-142.3 · Frontend: control de filtro"]
    U4["FS-142.4 · Frontend: vacío y error"]
    U5["FS-142.5 · Frontend: marca vencida bajo filtro"]
    U6["FS-142.6 · Frontend: refrescar sin recargar"]
    U7["FS-142.7 · Test"]
    X["FS-118.5 (cruce)"]

    U1 --> U2
    U2 --> U3
    U3 --> U4
    U3 --> U5
    U3 --> U6
    U1 --> U7
    U2 --> U7
    X -.-> U5
```

## Orden de implementación

1. **FS-142.1** — Dominio (validez del estado de filtro).
2. **FS-142.2** — Endpoint.
3. **FS-142.7** — Test. En paralelo tras 142.1/142.2.
4. **FS-142.3** — Frontend control de filtro.
5. **FS-142.4, FS-142.5, FS-142.6** — Frontend en paralelo tras 142.3.

**Bloqueos:** PA-3 tapa 142.1 y 142.7 (conjunto de estados). PA-2 tapa 142.6. Cruce con FS-118.5 para 142.5.
