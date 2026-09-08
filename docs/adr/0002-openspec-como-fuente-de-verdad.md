# 2. Las delta-specs de OpenSpec como fuente de verdad viva

## Contexto

FlowSync tiene hoy varios documentos que describen el producto y ninguno de ellos manda sobre los demás:

- `docs/prd/alcance-mvp.md` y `docs/backlog/` — doce historias de usuario repartidas en dos épicas. Describen lo que se quiere, en el momento en que se quiso, y no se reescriben cuando el producto cambia de opinión.
- `README.md` — el guion del curso.
- `CLAUDE.md` — instrucciones para agentes.
- El documento OpenAPI servido en `/api.json`, generado desde decoradores en los controladores.
- El código y sus tests.

Un backlog es un registro de intenciones: envejece bien como historia y mal como referencia, porque nadie vuelve a una historia ya entregada para tachar lo que dejó de ser cierto. La pregunta «¿qué hace hoy el sistema, y por qué?» no tenía sitio donde responderse.

Sobre eso se montó `openspec/`, y lo que hay dentro ahora mismo es:

**Dos specs vivas**, una por capability, en `openspec/specs/`:

| Capability | Requisitos | Escenarios |
|---|---|---|
| `auth` | 19 | 45 |
| `tasks` | 32 | 124 |

Cada requisito es una frase normativa (`El sistema SHALL...` / `NO SHALL...`) seguida de sus escenarios en formato `WHEN` / `THEN`. Describen el sistema en presente, sin fechas ni autores: no cuentan qué se pidió, cuentan qué es cierto.

**Tres changes, los tres archivados**, en `openspec/changes/archive/`, todos con fecha `2026-08-13`:

- `add-task-list` — la tarea, la lista compartida, los tres estados.
- `add-task-status-filter` — acotar la lista por estado.
- `add-task-due-date` — la fecha de vencimiento y la tarea suelta.

`openspec/changes/` no contiene nada más: no hay ningún change en vuelo (`openspec list` responde `No active changes found`).

**Cada change es un directorio con la misma forma**: `.openspec.yaml` (schema y fecha), `proposal.md` (por qué, qué cambia, qué queda fuera y a propósito, impacto y riesgos), `design.md` (las decisiones técnicas y sus alternativas descartadas), `tasks.md` (el plan de ejecución con casillas) y, lo que importa aquí, un **delta-spec** por capability tocada: `specs/<capability>/spec.md`.

**El delta no es una spec, es un diff sobre la spec.** Sus encabezados de primer nivel son `## ADDED Requirements` y `## MODIFIED Requirements`, y debajo van los requisitos completos con sus escenarios. `openspec archive` aplica ese diff sobre la spec viva: los `ADDED` se suman, los `MODIFIED` sustituyen al requisito del mismo nombre. La spec viva de `tasks` es exactamente la suma de los tres deltas archivados.

Y ahí está lo que hace que esto valga la pena. `add-task-status-filter` no se limita a añadir el filtro: **marca como `MODIFIED` cuatro requisitos que su propio cambio volvió falsos**, entre ellos *Una sola lista compartida del espacio*, que hasta entonces afirmaba que la lista devuelve todas las tareas del espacio. Su proposal lo dice sin rodeos: «lo que faltaba era la especificación — y, sobre todo, corregir los requisitos de la spec viva que este comportamiento vuelve falsos». El formato obliga a nombrar la contradicción antes de poder cerrar el change. Un backlog no obliga a nada: la historia `us-lista-compartida.md` sigue diciendo hoy lo que decía entonces.

## Decisión

**Las specs de `openspec/specs/` son la fuente de verdad del comportamiento de FlowSync, y se modifican únicamente aplicando delta-specs de changes de OpenSpec.**

En concreto:

1. **Ante una discrepancia entre la spec viva y cualquier otro documento, manda la spec.** El PRD y el backlog pasan a ser historia: se leen para entender de dónde viene algo, no para saber qué hace. El documento OpenAPI y los tests son proyecciones de la spec, no rivales suyos.
2. **Ningún requisito se edita a mano en `openspec/specs/`.** Todo cambio de comportamiento entra por un change: `proposal.md` con el porqué y el fuera de alcance, `design.md` con las decisiones, `tasks.md` con el plan, y el delta con los requisitos afectados.
3. **Un cambio que vuelve falso un requisito existente tiene que declararlo en `## MODIFIED Requirements`.** No vale añadir el comportamiento nuevo y dejar el requisito viejo contradiciéndolo.
4. **La spec se escribe en presente y sin dueño.** Nada de «se decidió», «FS-142 pide»; eso vive en el proposal. El requisito dice qué es cierto hoy.
5. **La aplicación del delta se hace con `openspec archive`**, no copiando y pegando: el archivado es lo que mantiene el delta y la spec viva coherentes.
6. **Los changes archivados no se tocan.** Son el registro de por qué la spec dice lo que dice, incluida la lista de lo que se dejó fuera a propósito.

## Estado

Aceptada. En vigor desde `2026-08-13`, fecha de los tres changes archivados, y aplicada de facto desde entonces: los 32 requisitos de `tasks` y los 19 de `auth` han llegado todos por esta vía.

No hay ADR 0001 en el repositorio. Este documento se numera `0002` por petición explícita; el hueco queda anotado.

## Consecuencias

### Lo que ganamos

- **Hay una respuesta a «¿qué hace hoy el sistema?»** y está en un solo sitio, en presente, sin tener que reconstruirla leyendo tres historias y adivinando cuál ganó.
- **La contradicción se paga en el momento.** El `MODIFIED` es un peaje: no se puede añadir comportamiento que rompe lo escrito sin escribir qué rompe. Es la parte que ningún backlog da gratis.
- **El porqué sobrevive al qué.** Los archivos guardan las alternativas descartadas y el fuera de alcance deliberado. `add-task-status-filter` documenta que la incompatibilidad entre filtro direccionable y filtro que no se persiste se resolvió a favor del primero; dentro de seis meses eso evita volver a discutirlo desde cero.
- **169 escenarios `WHEN`/`THEN` son material de test directo.** Los tests de `tasks` que existen se escribieron citando el requisito que cubren, no inventando casos.
- **Da algo contra lo que contrastar.** El documento OpenAPI de este repositorio se corrigió leyendo la spec: sin una referencia normativa, un contraste así no tiene contra qué hacerse.

### Lo que nos cuesta

- **Nada comprueba que la spec sea cierta.** Es el coste principal y no es teórico: el requisito *Un estado que no existe se rechaza, no se responde vacío* llevaba escrito desde el archivado del filtro, y el código hacía lo contrario —el validador aceptaba cualquier `string`, así que `?status=archivado` devolvía `200` con lista vacía, justo el fallo silencioso que el requisito prohíbe—. Todo estaba en verde. Una spec sin nada que la ate al código es una afirmación no verificada con muy buena presentación.
- **La cobertura real está muy por debajo.** 169 escenarios entre las dos capabilities frente a 24 tests en seis ficheros. Dos de los tres changes archivados declaran «sin tests» en su propio fuera de alcance. La spec crece a golpe de delta; los tests, no.
- **Los deltas se escribieron después de implementar.** `add-task-status-filter` lo admite en la primera línea: «Este change documenta comportamiento que ya está implementado y funcionando». Es deuda de documentación pagada tarde, no una puerta de diseño. Mientras se siga usando así, la spec describe decisiones que no ayudó a tomar.
- **Solo se delta-gestiona lo que va bajo `### Requirement`.** El bloque `## Purpose` de cada spec queda fuera del mecanismo, y ya ha derivado: el de `tasks` sigue diciendo «una sola lista compartida con **todas** las tareas del espacio» cuando el requisito que hay treinta líneas más abajo dice exactamente lo contrario desde que se archivó el filtro. El formato protege los requisitos, no el documento entero.
- **La ceremonia es cara para el tamaño del proyecto.** Cuatro archivos por change y proposals que superan en extensión al código que documentan. Para un cambio de una línea el coste es desproporcionado, y esa desproporción empuja a saltarse el proceso justo en los cambios pequeños, que son la mayoría.
- **Depende de una herramienta que el repositorio no fija.** `openspec` es una CLI global (1.11.0 en la máquina donde se escribe esto): no está en ningún `package.json`, ni en un lockfile, ni en CI. Un clon limpio tiene las specs pero no puede archivar un change. El formato de los deltas es legible a mano; el archivado, no reproducible sin instalar la herramienta por fuera.
- **Un documento normativo más para mantener alineado.** Ahora el mismo comportamiento vive en la spec, en los decoradores de OpenAPI, en los tests y en `CLAUDE.md` —que, sin ir más lejos, sigue afirmando que la capability `tasks` no tiene ni un test—. La spec manda cuando hay discrepancia, pero declarar quién manda no impide que los demás deriven: solo dice cuál se arregla.
- **El historial está partido en dos.** Para saber por qué un requisito vivo dice lo que dice hay que ir al change archivado que lo introdujo, y la spec no enlaza a ninguno. Con tres changes se busca a ojo; con treinta, no.
