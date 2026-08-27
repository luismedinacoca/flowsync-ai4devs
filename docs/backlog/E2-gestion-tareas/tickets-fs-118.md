# FS-118 — Tickets

Historia: [`us-fechas-vencimiento.md`](./us-fechas-vencimiento.md). Todos los tickets heredan los criterios CA-1…CA-15 de la historia. La Definition of Done es "cómo lo entregamos", no criterios nuevos.

---

### FS-118.1 — Persistir la fecha de vencimiento en la tarea
**Tipo:** Migración/DB
**Depende de:** —
**DoD:**
- La capa de datos guarda una fecha de vencimiento asociada a la tarea, opcional (una tarea puede no tenerla).
- El esquema se regenera por el flujo de migración del proyecto, no a mano.
- Migración aplica y revierte limpia sobre una base existente sin perder tareas.
- No decide aquí tipo de columna, nulabilidad ni índices: eso es implementación.

### FS-118.2 — Regla de dominio "tarea vencida"
**Tipo:** Modelo/Dominio
**Depende de:** FS-118.1
**DoD:**
- El modelo expone si una tarea está vencida a partir de su fecha y su estado (vencida = fecha pasada Y no terminada), cubriendo CA-7…CA-11.
- Quitar la fecha o terminar la tarea deja de marcarla vencida; reabrir vuelve a marcarla.
- **Bloqueo abierto:** el criterio de "día pasado" entre husos (CA-12/CA-13) queda pendiente de PA-4; el ticket implementa la regla con el criterio que PA-4 fije, no inventa uno.
- Lógica cubierta por tests unitarios de dominio.

### FS-118.3 — Aceptar y modificar la fecha al crear/editar
**Tipo:** Endpoint/API
**Depende de:** FS-118.1, FS-118.2
**DoD:**
- Crear y editar una tarea admiten fijar, cambiar y quitar la fecha de vencimiento (CA-1, CA-5, CA-6, CA-14).
- Crear sin fecha funciona y no marca vencida (CA-3).
- Fecha en el pasado se acepta (CA-14).
- Fecha inválida o mal formada se rechaza con error explícito, no se guarda basura.
- La respuesta pasa por el transformer/serializer del proyecto (convención existente).
- Tests funcionales del camino feliz y del rechazo.
- No decide aquí nombre de ruta ni status codes.

### FS-118.4 — Poner / cambiar / quitar la fecha en la interfaz
**Tipo:** Frontend
**Depende de:** FS-118.3
**DoD:**
- Al crear y editar una tarea, la persona puede asignar, cambiar y quitar la fecha (CA-1, CA-5, CA-6).
- Sin fecha, el campo queda vacío, no muestra fecha por defecto ni texto engañoso (CA-4).
- Errores de fecha del backend se muestran en castellano por campo (convención de `lib/api.ts`).
- Llamada nueva añadida en `lib/api.ts`, no en el componente.
- Pasa lint (oxlint) y typecheck (`build`).

### FS-118.5 — Mostrar fecha y marca de vencida en la lista
**Tipo:** Frontend
**Depende de:** FS-118.2, FS-118.4
**DoD:**
- La lista muestra la fecha de cada tarea (vacío si no tiene) (CA-2, CA-4).
- La tarea vencida lleva una marca visible que la distingue; la no vencida no (CA-7, CA-8).
- La marca respeta el estado: terminada nunca aparece vencida (CA-9, CA-10).
- Componentes shadcn/ui traídos con el CLI, no editados a mano.
- Pasa lint y typecheck.

### FS-118.6 — Refrescar fecha y marca sin recargar
**Tipo:** Frontend
**Depende de:** FS-118.5
**DoD:**
- Cuando otra persona cambia o quita la fecha, la lista abierta actualiza fecha y marca sin que el usuario refresque (CA-15).
- **Bloqueo abierto:** el alcance del realtime (solo estado vs. toda mutación) depende de PA-2; si PA-2 recorta, este ticket se ajusta o se marca fuera de FS-118.
- Sin notificación ni aviso: la actualización de la lista es la única señal (coherente con RF-21).

### FS-118.7 — Cobertura de test de la historia
**Tipo:** Test
**Depende de:** FS-118.2, FS-118.3
**DoD:**
- Tests de dominio para vencida/no vencida incluyendo transiciones de estado (CA-7…CA-11).
- Tests funcionales para poner/cambiar/quitar fecha y fecha pasada (CA-1, CA-5, CA-6, CA-14).
- Los que escriben en BD aíslan estado con los hooks de `testUtils.db()` (evitar fuga entre runs).
- CA-12/CA-13 (husos) quedan como test pendiente/skip hasta cerrar PA-4.

---

## Grafo de dependencias

```mermaid
graph TD
    T1["FS-118.1 · Migración/DB"]
    T2["FS-118.2 · Modelo/Dominio"]
    T3["FS-118.3 · Endpoint/API"]
    T4["FS-118.4 · Frontend: poner/cambiar/quitar"]
    T5["FS-118.5 · Frontend: lista + marca vencida"]
    T6["FS-118.6 · Frontend: refrescar sin recargar"]
    T7["FS-118.7 · Test"]

    T1 --> T2
    T1 --> T3
    T2 --> T3
    T2 --> T5
    T2 --> T7
    T3 --> T4
    T3 --> T7
    T4 --> T5
    T5 --> T6
```

## Orden de implementación

1. **FS-118.1** — Migración/DB. Raíz.
2. **FS-118.2** — Dominio. Desbloquea endpoint, marca y tests.
3. **FS-118.3** — Endpoint. Cierra backend.
4. **FS-118.7** — Test. En paralelo desde aquí (ya tiene 118.2 y 118.3).
5. **FS-118.4** — Frontend edición de fecha.
6. **FS-118.5** — Frontend lista + marca.
7. **FS-118.6** — Frontend realtime. Último; tapado por PA-2.

**Ruta crítica:** 118.1 → 118.2 → 118.3 → 118.4 → 118.5 → 118.6.
**Bloqueos externos:** PA-4 afecta 118.2 y 118.7 (husos). PA-2 afecta 118.6.

## Tallas y riesgo (t-shirt, sin horas)

| Ticket | Tipo | Talla | Riesgo | Base |
|---|---|---|---|---|
| 118.1 | Migración/DB | S | Bajo | Un campo opcional; flujo de migración ya existe. |
| 118.2 | Modelo/Dominio | M | Alto | Regla con transiciones de estado; PA-4 sin cerrar. |
| 118.3 | Endpoint/API | S | Bajo | Sobre endpoints existentes; convención montada. |
| 118.4 | Frontend | M | Medio | Dos flujos, date-picker, vacío honesto (CA-4). |
| 118.5 | Frontend | S | Bajo | Consume la condición de 118.2; trabajo visual acotado. |
| 118.6 | Frontend | L | Alto | Realtime no existe en el stack; PA-2 sin decidir. |
| 118.7 | Test | M | Medio | Dominio + funcional + aislamiento BD; husos en skip. |
