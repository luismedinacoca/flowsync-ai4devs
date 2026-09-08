# Arquitectura — diagrama de contenedores (C4 nivel 2)

Este diagrama muestra las piezas ejecutables de FlowSync y cómo se hablan entre ellas: la SPA de React que corre en el navegador, la API de AdonisJS y el fichero SQLite donde vive todo el estado. Dentro de cada contenedor se listan solo los elementos que se pueden verificar leyendo el código —las rutas declaradas en `start/routes.ts`, los controladores de `app/controllers/`, los transformers de `app/transformers/`, los modelos de `app/models/` y las tablas que crean las migraciones—, y las flechas entre navegador y API están etiquetadas con los endpoints reales que consume `frontend/src/lib/api.ts`. No hay reverse proxy, caché, cola, servicio externo ni despliegue dibujados porque en el repositorio no existe nada de eso: ambos procesos se arrancan a mano en `localhost` y la única persistencia es el `.sqlite3` local.

```mermaid
flowchart LR
  user(["Miembro del equipo<br/>Persona"])

  subgraph browser["Navegador"]
    spa["<b>SPA FlowSync</b><br/>React 19 + Vite 8 + react-router — localhost:5173<br/>Pantallas: login, register, tasks, tasks/:id, profile<br/>Guards: ProtectedRoute, PublicOnlyRoute<br/>Sesión: AuthProvider"]
    apiclient["<b>Cliente de API</b><br/>src/lib/api.ts<br/>fetch, cabecera Authorization Bearer,<br/>desenvuelve el data, traduce errores a ApiError,<br/>calcula el día local para hoy"]
    store[("<b>localStorage</b><br/>clave flowsync.token")]
  end

  subgraph api["API FlowSync — AdonisJS 7, localhost:3333"]
    routes["<b>Rutas</b><br/>start/routes.ts, prefijo /api/v1<br/>más /api, /api.json y /api.yaml<br/>de openapi.registerRoutes(), sin auth"]
    mw["<b>Middleware</b><br/>server: force_json_response,<br/>container_bindings, cors<br/>router: bodyparser, session, shield,<br/>initialize_auth, silent_auth<br/>— y auth por grupo"]
    validators["<b>Validadores VineJS 4</b><br/>app/validators: user, task"]
    controllers["<b>Controladores</b><br/>NewAccount, AccessTokens, Profile,<br/>Tasks, TaskStatuses, TaskDueDates"]
    transformers["<b>Transformers</b><br/>User, Task, TaskDetail, TaskAssignee<br/>envueltos en data por ApiSerializer"]
    models["<b>Modelos Lucid 22</b><br/>User (accessTokens, initials)<br/>Task (belongsTo assignee, isOverdueOn)<br/>extienden database/schema.ts generado"]
  end

  db[("<b>SQLite</b><br/>better-sqlite3 — backend/tmp/db.sqlite3<br/>Tablas: users, tasks, auth_access_tokens")]

  user -->|"usa por HTTP"| spa
  spa --> apiclient
  apiclient -->|"lee y escribe el token"| store
  apiclient -->|"POST /api/v1/auth/signup<br/>POST /api/v1/auth/login"| routes
  apiclient -->|"GET /api/v1/account/profile<br/>POST /api/v1/account/logout"| routes
  apiclient -->|"GET /api/v1/tasks?status=<br/>POST /api/v1/tasks<br/>GET /api/v1/tasks/:id?today="| routes
  apiclient -->|"PATCH /api/v1/tasks/:id/status<br/>PUT /api/v1/tasks/:id/due-date"| routes

  routes --> mw
  mw --> controllers
  controllers -->|"request.validateUsing"| validators
  controllers -->|"serialize"| transformers
  controllers --> models
  transformers --> models
  models -->|"SQL vía Lucid"| db
```

## Notas de lectura

- **La autenticación es por access token opaco.** `config/auth.ts` declara dos guards y el que se usa por defecto es `api` (`DbAccessTokensProvider` sobre `User`); el guard `web` de sesión está configurado pero ninguna ruta lo usa. El token viaja en `Authorization: Bearer` y se guarda en `localStorage`.
- **Todo lo que cuelga de `/api/v1/account` y de `/api/v1/tasks` está detrás de `middleware.auth()`.** `signup` y `login` son las dos únicas rutas públicas del prefijo. Fuera del prefijo hay más: un `GET /` suelto que devuelve `{ hello: 'world' }` y que el frontend no llama nunca, y las tres que registra `openapi.registerRoutes()` —la interfaz en `/api` y el documento en `/api.json` y `/api.yaml`—, que no llevan ningún middleware de autenticación y publican el contrato entero a quien lo pida.
- **Ningún controlador devuelve un modelo crudo:** siempre pasan por un transformer y por `serialize()`, que envuelve la respuesta en `{ data: ... }`. `TaskTransformer` y `TaskDetailTransformer` son tipos distintos a propósito: solo el segundo expone `dueDate` e `isOverdue`.
- **`database/schema.ts` está autogenerado** desde las migraciones; los modelos lo extienden y solo añaden relaciones, mixins y lógica de dominio.
- **La misma base de datos sirve al servidor de desarrollo y a los tests:** `config/database.ts` define una única conexión apuntando a `app.tmpPath('db.sqlite3')`, sin override por entorno.
