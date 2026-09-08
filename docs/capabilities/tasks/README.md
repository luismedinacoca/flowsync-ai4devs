# Capability `tasks`

La lista de trabajo del equipo. Una sola lista compartida por todo el espacio, donde apuntar algo cuesta escribir un título y donde el responsable y el estado de cada tarea se leen sin abrir nada.

Este documento describe **dónde está cada cosa y cómo ejercitarla**. Las reglas de negocio no se repiten aquí: viven en [`openspec/specs/tasks/spec.md`](../../../openspec/specs/tasks/spec.md), y lo que hay abajo son enlaces a ellas más el sitio del código donde cada una está implementada. Si algo de este README contradice a la spec, el equivocado es este README — ver [ADR 0001](../../adr/0001-openspec-como-fuente-de-verdad.md) y su reemplazo, el [ADR 0002](../../adr/0002-tests-como-fuente-de-verdad-ejecutable.md).

## Endpoints

Todos cuelgan de `/api/v1/tasks` y **todos exigen sesión**: el grupo lleva `.use(middleware.auth())` en [`start/routes.ts`](../../../backend/start/routes.ts). El token va en `Authorization: Bearer`.

| Método | Ruta | Controlador | Devuelve |
|---|---|---|---|
| `GET` | `/api/v1/tasks` | `TasksController.index` | Lista de tareas |
| `POST` | `/api/v1/tasks` | `TasksController.store` | `201` con la tarea creada |
| `GET` | `/api/v1/tasks/:id` | `TasksController.show` | Una tarea, con vencimiento |
| `PATCH` | `/api/v1/tasks/:id/status` | `TaskStatusesController.update` | La tarea en su nuevo estado |
| `PUT` | `/api/v1/tasks/:id/due-date` | `TaskDueDatesController.update` | La tarea con su nueva fecha |

Parámetros que no son obvios:

- `GET /api/v1/tasks` acepta `?status=` con **un** estado. Opcional; su ausencia no significa «todas».
- `GET /api/v1/tasks/:id` exige `?today=AAAA-MM-DD`. Sin valor por defecto, a propósito.
- `PUT .../due-date` recibe `{ "today": "...", "dueDate": "..." | null }`. Es también la forma de **retirar** la fecha.

El contrato completo —cuerpos, códigos y forma de cada respuesta— está publicado en OpenAPI: con el servidor arrancado, la interfaz en `http://localhost:3333/api` y el documento en `/api.json` y `/api.yaml`. Sale de los decoradores de los tres controladores y de [`app/openapi/task_schemas.ts`](../../../backend/app/openapi/task_schemas.ts).

### Dos formas de tarea, no una

- **`TaskTransformer`** — la que devuelven la lista, la creación y el cambio de estado. Sin `dueDate` ni `isOverdue`.
- **`TaskDetailTransformer`** — la que devuelven el detalle y el cambio de fecha. Añade `dueDate` e `isOverdue`, y recibe el día de referencia al construirse.

Son clases separadas y **no** una con campos opcionales: el requisito [*La lista no lleva el vencimiento*](../../../openspec/specs/tasks/spec.md) se garantiza porque el objeto que la lista devuelve no contiene esos campos, no porque alguien se acuerde de omitirlos.

El responsable pasa siempre por `TaskAssigneeTransformer` (`id`, `fullName`, `initials`), nunca por `UserTransformer` — el email no sale junto a una tarea.

## Dónde vive cada regla

Cada fila enlaza el requisito de la spec y apunta al **único** sitio del código que lo implementa. La regla está en la spec; aquí solo está su dirección.

| Requisito en [la spec](../../../openspec/specs/tasks/spec.md) | Dónde se cumple |
|---|---|
| *Creación de una tarea con solo el título* | `createTaskValidator` + `TasksController.store` (fija `status` y `assigneeId`, no los lee del cuerpo) |
| *Ninguna tarea sin título* / *Aviso ante un título demasiado largo* | `createTaskValidator` — `trim()` antes de `minLength()`, y `maxLength(200)` sobre el título ya recortado |
| *Tres estados fijos* | `TASK_STATUSES` en [`app/models/task.ts`](../../../backend/app/models/task.ts) y la columna `status` del esquema generado |
| *Una sola lista compartida del espacio* | `TasksController.index` — sin `where` por usuario, orden `createdAt desc` con desempate por `id desc` |
| *Acotar la lista por estado* | `DEFAULT_LIST_STATUSES` (el alcance por defecto) + la rama `if (status)` de `index` |
| *Un estado que no existe se rechaza, no se responde vacío* | `listTasksValidator` — `vine.enum(...)`, que corta antes de tocar la base de datos |
| *Lo que cada tarea muestra de su responsable* | `TaskAssigneeTransformer` y el getter `initials` de `User` |
| *Cambio de estado de cualquier tarea* | `TaskStatusesController.update` — sin comprobación de propiedad ni de transición |
| *Cuándo una tarea está vencida* | `Task.isOverdueOn()`. **Única definición del sistema**; el frontend no compara fechas |
| *El día de referencia lo pone quien mira* | `taskReferenceDayValidator` y `setTaskDueDateValidator` — `today` obligatorio y sin defecto |
| *Fijar, cambiar y retirar la fecha de vencimiento* | `setTaskDueDateValidator` con `dueDate` nulable + `TaskDueDatesController.update` |
| *Las tareas exigen sesión* | El `.use(middleware.auth())` del grupo en `start/routes.ts` |

Dos invariantes que no son de un endpoint concreto y conviene tener presentes al tocar esto:

- **Una fecha de vencimiento es un día en texto (`AAAA-MM-DD`), nunca un instante.** El `DateTime` de luxon que devuelve el validador se reduce con `toCalendarDay()` en el borde del controlador y no entra más adentro.
- **`DEFAULT_LIST_STATUSES` está escrito dos veces**, en `backend/app/models/task.ts` y en `frontend/src/lib/types.ts`, y tienen que coincidir: de eso depende que marcar una tarea como hecha la saque de la vista al instante. Nada lo comprueba automáticamente.

## Persistencia

Tabla `tasks`, dos migraciones: `1786642030284_create_tasks_table.ts` y `1786644500000_add_due_date_to_tasks_table.ts`. Columnas: `id`, `title`, `status`, `assignee_id`, `due_date` (nulable), `created_at`, `updated_at`.

El modelo **no declara columnas**: extiende `TaskSchema` de [`database/schema.ts`](../../../backend/database/schema.ts), que está autogenerado desde las migraciones y no se edita a mano. Para cambiar el modelo de datos: migración nueva → `node ace migration:run` → commitear el `schema.ts` regenerado.

## Cómo se prueba en local

### Arrancar

```bash
cd backend
npm install
cp .env.example .env && node ace generate:key   # solo la primera vez
node ace migration:run
npm run dev                                     # http://localhost:3333
```

El frontend, en otra terminal: `cd frontend && npm run dev` (`http://localhost:5173`).

### A mano, contra la API

Hace falta un token. Con el servidor arrancado:

```bash
TOKEN=$(curl -s localhost:3333/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ada@example.com","password":"secreto123"}' \
  | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"]["token"])')

# La lista por defecto: pendientes y en curso, nunca las hechas
curl -s localhost:3333/api/v1/tasks -H "Authorization: Bearer $TOKEN"

# Acotada. Un estado inventado tiene que dar 422 sobre el campo, no una lista vacía
curl -s -i localhost:3333/api/v1/tasks?status=archivado -H "Authorization: Bearer $TOKEN"

# Crear: solo el título
curl -s localhost:3333/api/v1/tasks -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"title":"Revisar el informe"}'

# El detalle exige el día de quien mira
curl -s "localhost:3333/api/v1/tasks/1?today=2026-09-08" -H "Authorization: Bearer $TOKEN"

# Retirar la fecha es un valor, no un DELETE
curl -s -X PUT localhost:3333/api/v1/tasks/1/due-date -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"today":"2026-09-08","dueDate":null}'
```

Si no existe la cuenta, créala con `POST /api/v1/auth/signup` (`fullName`, `email`, `password`, `passwordConfirmation`).

### Suite automática

```bash
cd backend
npm test                                  # todo
node ace test --files=status_filter       # un fichero
node ace test --tests="un estado válido"  # un test
```

Los tests de esta capability están en `backend/tests/functional/tasks/`:

| Fichero | Tests | Requisito que cita |
|---|---:|---|
| `assignee.spec.ts` | 3 | *Lo que cada tarea muestra de su responsable* |
| `status_filter.spec.ts` | 3 | *Un estado que no existe se rechaza, no se responde vacío* |

**Seis tests frente a los 124 escenarios de la spec.** El resto de la capability —creación, título obligatorio, estados, vencimiento— no tiene ni un test. No es una omisión de este documento: es el estado real, y los `proposal.md` de los tres changes archivados lo declaran como fuera de alcance deliberado.

### Dos trampas al escribir tests aquí

1. **La base de datos es la misma que la del servidor de desarrollo.** `config/database.ts` define una única conexión a `app.tmpPath('db.sqlite3')` sin override por entorno. Un test que corra con el `npm run dev` abierto ve —y toca— esos datos.
2. **El aislamiento es un rollback, no un truncate.** `testUtils.db().withGlobalTransaction()` deshace lo que el test escribe, pero **no** vacía lo que ya había. Nunca des por hecho que una lista llega vacía ni que tu tarea es la primera: comprueba predicados sobre todas las filas, no posiciones.

El `apiClient` de Japa va tipado con el registro Tuyau de `.adonisjs/client/registry/`, así que las rutas y los cuerpos de respuesta se comprueban en compilación. Para el cuerpo de un error —que no encaja en el tipo del caso correcto— hace falta estrechar; hay dos helpers de ejemplo al principio de `status_filter.spec.ts`.
