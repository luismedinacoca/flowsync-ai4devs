# FlowSync

Proyecto de práctica del curso: gestión de tareas en equipo. API en AdonisJS 7 (`backend/`) + frontend en React 19 + Vite (`frontend/`).

## Empezar

```bash
git clone https://github.com/LIDR-academy/flowsync-ai4devs.git
cd flowsync-ai4devs
git checkout s2/start   # o la rama del módulo que estés cursando (te la indica el prework)
```

> Si el `clone` falla, avisa a tu TA.

## Arrancar la app

El repo trae un `Makefile` con los atajos de desarrollo (nace en el Módulo 1). Con dos comandos tienes todo en marcha:

```bash
make setup   # solo la primera vez: instala deps, crea los .env y migra
make start   # levanta backend (:3333) y frontend (:5173) a la vez
```

`make start` arranca los dos servidores juntos; `Ctrl-C` los para. `make help` lista todos los targets.

- Backend en `http://localhost:3333`.
- Frontend en `http://localhost:5173`. Apunta al backend por defecto; para cambiarlo, ajusta `VITE_API_URL` en `frontend/.env`.

> ¿Prefieres arrancar a mano, sin `make`? Los pasos por servidor (`npm install`, `.env`, migraciones, `npm run dev`) están en el Módulo 1 del asíncrono del curso.

Las instrucciones completas de prework (checklist + priming) están en el asíncrono del curso.


---



```bash
git log --oneline -15
```

```bash
449bb69 (HEAD -> s5/demo, upstream/s5/start, upstream/s4/end, s5/start, s4/end) docs(tasks): el documento OpenAPI recoge el contrato que la spec exige
5421e20 chore(harness): el revisor adversarial contrasta contra la spec viva
fd18981 docs(process): el contrato de una capability se actualiza en el mismo commit
b291f38 docs(tasks): README de la capability, enlazando la spec en vez de copiarla
b0fcedf docs(adr): los tests de integración pasan a ser la fuente de verdad ejecutable
350bbb7 docs(adr): registrar las delta-specs de OpenSpec como fuente de verdad viva
758f3a1 feat(openapi): registrar las rutas del documento y nombrar a FlowSync
e50aeb1 docs(architecture): diagrama de contenedores C4 de FlowSync
a2586f6 fix(tasks): dejar de publicar el email del responsable en la lista
f3f693b docs(process): la rama es por unidad de trabajo y el PR va una sola vez
5cb8726 test(tasks): cubrir con tests el responsable que muestra cada tarea
5131294 (upstream/s4/start, origin/s4/demo, s4/start, s4/demo) test(auth): cubrir el registro, el login y la sesión con tests de integración
2ccf2c1 refactor(tasks): aceptar el filtro como texto y dejar de acoplarlo al enum
707c9b6 refactor(tasks): simplificar isOverdueOn, que la fecha ya lo dice todo
ed2c748 refactor(tasks): reutilizar UserTransformer y no duplicar la forma del usuario
```

---

## PROMPT # 01:

> Lee las reglas de proceso de `CLAUDE.md` y contrástalas contra los últimos 15 commits de este repositorio y el estado actual del árbol. Para cada regla, una fila: qué dice, qué evidencia has mirado, y si se ha cumplido, no se ha cumplido, o no se puede comprobar desde el historial. Usa solo lo que puedas verificar con comandos de git y leyendo archivos: si una regla no deja rastro comprobable, dilo en vez de suponer. No cambies ningún archivo: esto es una auditoría, no un arreglo.

### Output:

```
⏺ Auditoría hecha. Dato que enmarca todo: los 15 commits los firma Earvin Saúl Pérez Ramos (upstream
  LIDR-academy), no el usuario git local. Árbol limpio, HEAD en s5/demo = s5/start = s4/end = 449bb69.

  Además, dos reglas se añadieron dentro de la ventana auditada: f3f693b (2026-08-20 16:45) mete la regla de
  rama/PR, fd18981 (2026-08-20 17:07) mete la de contrato+README. Solo los commits posteriores caen bajo
  ellas.

  Regla (CLAUDE.md): Rama por unidad de trabajo; si ya estás en rama de trabajo, sigues en ella
  Evidencia mirada: git branch --contains de los 15: solo aparecen s4/end, s5/start, s5/end, s5/demo. Ningún
    feat/* los contiene
  Veredicto: No comprobable. Git no registra en qué rama se hizo un commit; un feat/* borrado tras merge
    fast-forward sería indistinguible
  Regla (CLAUDE.md): Nunca commitear directo en main ni en sN/*
  Evidencia mirada: git log --merges -15: un solo merge, y es viejo (9987cf0, a s1/start). Historia lineal.
    Los 15 commits son alcanzables solo desde ramas sN/*. main está en a699566 (2026-07-24), por detrás
  Veredicto: Incumplida en la letra, no demostrable en la intención. Los commits viven hoy en sN/* sin merge;

    si hubo feat/* con fast-forward, el rastro no existe
  ────────────────────────────────────────
  Regla (CLAUDE.md): Commit por petición, con /commit
  Veredicto: Incumplida en la letra, no demostrable en la intención. Los commits viven hoy en sN/* sin merge;

    si hubo feat/* con fast-forward, el rastro no existe
  ────────────────────────────────────────
  Regla (CLAUDE.md): Commit por petición, con /commit
  Evidencia mirada: 15 commits, todos convencionales con scope (docs(tasks), fix(tasks), test(auth)…),
  cuerpos
    largos explicando el porqué. Los 11 posteriores a ed2c748 llevan trailer Co-Authored-By:  Claude Opus 5;

    si hubo feat/* con fast-forward, el rastro no existe
  ────────────────────────────────────────
  Regla (CLAUDE.md): Commit por petición, con /commit
  Evidencia mirada: 15 commits, todos convencionales con scope (docs(tasks), fix(tasks), test(auth)…),
  cuerpos
    largos explicando el porqué. Los 11 posteriores a ed2c748 llevan trailer Co-Authored-By:  Claude Opus 5;
    si hubo feat/* con fast-forward, el rastro no existe
  ────────────────────────────────────────
  Regla (CLAUDE.md): Commit por petición, con /commit
  Evidencia mirada: 15 commits, todos convencionales con scope (docs(tasks), fix(tasks), test(auth)…),
  cuerpos
    largos explicando el porqué. Los 11 posteriores a ed2c748 llevan trailer Co-Authored-By:  Claude Opus 5;
  Evidencia mirada: 15 commits, todos convencionales con scope (docs(tasks), fix(tasks), test(auth)…),
  cuerpos
    largos explicando el porqué. Los 11 posteriores a ed2c748 llevan trailer Co-Authored-By:  Claude Opus 5;
  cuerpos
    largos explicando el porqué. Los 11 posteriores a ed2c748 llevan trailer Co-Authored-By:  Claude Opus 5;
    5131294, 2ccf2c1, 707c9b6, ed2c748 no llevan trailer
    docs/capabilities/tasks/README.md. Sin diff de .adonisjs, coherente: los decoradores no cambian rutas ni
    firmas del router (git log -- backend/.adonisjs último toque es 758f3a1, donde sí se registraron rutas).
    5421e20 solo toca .claude/agents/
  Veredicto: Cumplida (una sola muestra)
  ────────────────────────────────────────
  Regla (CLAUDE.md): — la misma regla, en commits anteriores a que existiera
  Evidencia mirada: a2586f6 (16:46) cambia task_transformer.ts sin tocar README ni OpenAPI; ed2c748, 2ccf2c1,


    707c9b6 tocan transformer/validador/modelo de tasks sin docs
  Veredicto: No aplicable: la regla entra 21 min después (fd18981, 17:07) y docs/capabilities/tasks/README.md

    no nace hasta b291f38
  ────────────────────────────────────────
  Regla (CLAUDE.md): gh pr create una sola vez, al terminar la unidad
  Evidencia mirada: gh pr list --state all resuelve contra LIDR-academy/flowsync-ai4devs. Ningún PR con head
    s4/end, s5/start, s5/end ni s5/demo. Los PRs listados salen de otros forks/ramas (feat/openapi-*,
    backend/.adonisjs último toque es 758f3a1, donde sí se registraron rutas). 5421e20 solo toca
    .claude/agents/
  Veredicto: Cumplida (una sola muestra)
  ────────────────────────────────────────
  Regla (CLAUDE.md): — la misma regla, en commits anteriores a que existiera
  Evidencia mirada: a2586f6 (16:46) cambia task_transformer.ts sin tocar README ni OpenAPI;
    ed2c748, 2ccf2c1, 707c9b6 tocan transformer/validador/modelo de tasks sin docs
    feat/* los contiene
  Veredicto: No comprobable. Git no registra en qué rama se hizo un commit; un feat/* borrado tras merge
    fast-forward sería indistinguible
  ────────────────────────────────────────
  Regla (CLAUDE.md): Nunca commitear directo en main ni en sN/*
  Evidencia mirada: git log --merges -15: un solo merge, y es viejo (9987cf0, a s1/start). Historia lineal. Los
  15
    commits son alcanzables solo desde ramas sN/*. main está en a699566 (2026-07-24), por detrás
  Veredicto: Incumplida en la letra, no demostrable en la intención. Los commits viven hoy en sN/* sin merge; si
    hubo feat/* con fast-forward, el rastro no existe
  ────────────────────────────────────────
  Regla (CLAUDE.md): Commit por petición, con /commit
  Evidencia mirada: 15 commits, todos convencionales con scope (docs(tasks), fix(tasks), test(auth)…), cuerpos
    largos explicando el porqué. Los 11 posteriores a ed2c748 llevan trailer Co-Authored-By:  Claude Opus 5;
    5131294, 2ccf2c1, 707c9b6, ed2c748 no llevan trailer
  Veredicto: Formato: cumplido. Uso de /commit: no comprobable — la skill no deja marca propia, y el trailer solo

    prueba asistencia de Claude, no la skill. Que 4 commits no tengan trailer no prueba lo contrario
  ────────────────────────────────────────
  Regla (CLAUDE.md): Cambio en rutas/controladores/validadores/transformers de una capability cierra en el mismo
    commit con OpenAPI (.adonisjs regenerado) + README de la capability
  Evidencia mirada: Único commit posterior a fd18981 que toca esa capa: 449bb69 — toca tasks_controller.ts,
    task_statuses_controller.ts, task_due_dates_controller.ts, app/openapi/schemas.ts, config/openapi.ts y
    docs/capabilities/tasks/README.md. Sin diff de .adonisjs, coherente: los decoradores no cambian rutas ni
    firmas del router (git log -- backend/.adonisjs último toque es 758f3a1, donde sí se registraron rutas).
    5421e20 solo toca .claude/agents/
  Veredicto: Cumplida (una sola muestra)
  ────────────────────────────────────────
  Regla (CLAUDE.md): — la misma regla, en commits anteriores a que existiera
  Evidencia mirada: a2586f6 (16:46) cambia task_transformer.ts sin tocar README ni OpenAPI; ed2c748, 2ccf2c1,
    707c9b6 tocan transformer/validador/modelo de tasks sin docs
  Veredicto: No aplicable: la regla entra 21 min después (fd18981, 17:07) y docs/capabilities/tasks/README.md no
    nace hasta b291f38
  ────────────────────────────────────────
  Regla (CLAUDE.md): gh pr create una sola vez, al terminar la unidad
  Evidencia mirada: gh pr list --state all resuelve contra LIDR-academy/flowsync-ai4devs. Ningún PR con head
    s4/end, s5/start, s5/end ni s5/demo. Los PRs listados salen de otros forks/ramas (feat/openapi-*,
    docs/project-flow…)
  Veredicto: No comprobable / sin rastro. No hay PR asociado a estas ramas; tampoco hay unidad cerrada
    identificable en la ventana
  ────────────────────────────────────────
  Regla (CLAUDE.md): Pase del subagente adversarial-reviewer como último paso
  Evidencia mirada: 5421e20 reconfigura .claude/agents/adversarial-reviewer.md (contrasta contra openspec/specs/,

    pierde Bash). Ninguna ejecución deja artefacto en git
  Veredicto: No comprobable. El subagente no escribe nada al repo; su existencia no prueba que se pasara
  ────────────────────────────────────────
  Regla (CLAUDE.md): No repetir el resumen del PR en el chat, solo la URL
  Evidencia mirada: Regla sobre conversación
  Veredicto: No comprobable desde git. Ningún artefacto

  Resumen honesto: de 8 reglas, 1 verificable y cumplida (contrato+README en 449bb69), 1 incumplida en la letra
  (commits residiendo en ramas sN/* sin merge), 1 no aplicable por antigüedad, y 5 sin rastro comprobable porque
  dependen de conversación, de ramas efímeras o de subagentes que no escriben en el repo.

```