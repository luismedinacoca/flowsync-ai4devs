# 2. Los tests de integración son la única fuente de verdad ejecutable

---

## Contexto

El [ADR 0001](0001-openspec-como-fuente-de-verdad.md) puso las delta-specs de OpenSpec como fuente de verdad del comportamiento de FlowSync. Un año después, la decisión se sostiene en el papel y no en los hechos, y el propio 0001 ya había nombrado el motivo en su apartado de costes: **169 escenarios de prosa que nada ejecuta.**

Lo que ha pasado desde entonces:

**La distancia entre lo afirmado y lo demostrado no se ha cerrado.** `openspec/specs/` sigue con 169 escenarios `WHEN`/`THEN` —124 en `tasks`, 45 en `auth`— y la suite de `backend/tests/functional/` tiene 24 tests repartidos en seis ficheros: cuatro de `auth` (`signup`, `login`, `session`, `initials`) y dos de `tasks` (`assignee`, `status_filter`). El resto de la spec son afirmaciones que nadie comprueba.

**Y esa distancia se ha cobrado una pieza.** El requisito *Un estado que no existe se rechaza, no se responde vacío* exige que `GET /api/v1/tasks?status=archivado` termine en `422` señalando el campo, y prohíbe expresamente responder una lista vacía: «pedir algo que no existe y no encontrar nada SHALL ser distinguible desde fuera». Durante todo el tiempo que ese requisito llevó escrito, el código hizo lo contrario —`listTasksValidator` aceptaba cualquier `string`, así que el estado inventado llegaba a la consulta y devolvía `200` con `{"data": []}`—. Nada falló. Ni el lint, ni el typecheck, ni la suite. El fallo se destapó leyendo la spec a mano contra el documento OpenAPI, y lo que lo cerró no fue reescribir el requisito: fue el test que lo ejecuta.

Ese episodio es el argumento entero. Un requisito en prosa y un test que lo ejerce afirman lo mismo; solo uno de los dos se pone en rojo cuando deja de ser cierto.

**Lo que el 0001 daba por descontado también ha envejecido.** Su decisión decía que los documentos derivados «se corrigen» cuando se desvían. Nada lo comprueba, y el propio 0001 ya citaba `CLAUDE.md` describiendo una API de cuatro rutas y negando que `tasks` tuviera tests. Un año después el patrón se repite: cada documento derivado deriva a su ritmo, y declarar cuál manda no sincroniza ninguno.

**La infraestructura para ejecutar el contrato, en cambio, sí existe y ha mejorado.** `adonisrc.ts` declara dos suites Japa —`unit` y `functional`—; `tests/bootstrap.ts` engancha el registro Tuyau de `.adonisjs/client/registry/` al `apiClient`, así que las rutas y los payloads están **tipados** dentro de los tests: una respuesta que cambia de forma rompe la compilación antes de romper un assert. `testUtils.db()` da aislamiento por transacción global. La barrera para escribir un test que ejerza un escenario es hoy más baja que la de redactar el escenario.

Quedan dos huecos conocidos, y hay que nombrarlos antes de apoyarse en esto: `config/database.ts` define **una sola conexión** apuntando a `app.tmpPath('db.sqlite3')` sin override por entorno, de modo que las suites functional pegan contra el mismo fichero que el servidor de desarrollo; y en `frontend/` **no hay runner de tests instalado**.

---

## Decisión

**Los tests de integración de `backend/tests/functional/` son la única fuente de verdad ejecutable de FlowSync.** Cuando un test y cualquier documento del repositorio se contradigan —incluida una spec de OpenSpec—, manda el test.

De ahí se siguen cinco reglas:

1. **Un comportamiento no existe hasta que un test lo ejerce.** Lo que no está cubierto no es «comportamiento especificado pendiente de test»: es comportamiento no garantizado, y se trata como tal al decidir si algo puede cambiarse.

2. **Los tests citan el requisito que ejercen.** En el comentario de cabecera, por su nombre y su fichero. Es lo que convierte la prosa en material trazable y lo que permite responder «¿qué escenario dejó de estar cubierto?» cuando se borra un test.

3. **Un defecto se cierra con un test que falle primero.** El arreglo no se acepta sin la prueba que lo habría detectado. Es la regla que el episodio del `422` deja pagada por adelantado.

4. **`openspec/` pasa a solo lectura.** Se conserva íntegro como registro histórico: las specs vivas, los tres changes archivados y sus `proposal.md`, que siguen siendo el mejor registro de **por qué** se decidió lo que se decidió. No se archivan changes nuevos y no se edita ninguna spec. Un requisito de `openspec/` es a partir de ahora una intención documentada, no una garantía.

5. **Los documentos derivados se contrastan contra los tests, no entre sí.** El documento OpenAPI, `CLAUDE.md` y los README describen; el que decide qué es cierto es el test que pasa.

**Estas reglas no dan por buenas las carencias de la suite actual.** La cobertura de partida es de 24 tests frente a 169 escenarios, no hay ni un test `unit`, y el frontend no tiene runner. Elevar los tests a fuente de verdad no cierra esos huecos: los hace visibles y los convierte en el trabajo pendiente.

---

## Estado

Aceptada el 2027-08-25. Reemplaza al [ADR 0001 — Las delta-specs de OpenSpec son la fuente de verdad viva del proyecto](0001-openspec-como-fuente-de-verdad.md), cuyo contexto y decisión se conservan sin tocar como registro de lo que se creía entonces.

---

## Consecuencias

### Lo que ganamos

- **La verdad se pone en rojo sola.** Es lo único que la prosa no podía dar. Un requisito falso podía sobrevivir meses; un test falso no sobrevive a la siguiente ejecución.

- **El coste de mentir sube.** Actualizar un documento cuesta escribir una frase; hacer pasar un test que afirma algo falso obliga a cambiar el código. Deja de ser posible declarar un comportamiento sin construirlo.

- **La cobertura es medible.** «Cuántos escenarios están cubiertos» pasa a ser una cuenta y no una impresión, y la lista de descubiertos es una lista de trabajo concreta en lugar de una queja general.

- **El contrato se verifica con tipos, no solo con asserts.** Con el registro Tuyau enganchado al `apiClient`, cambiar la forma de una respuesta rompe la compilación de los tests. El contrato deja de depender de que alguien se acuerde de mirarlo.

- **Un documento normativo menos que reconciliar.** Con `openspec/` en solo lectura desaparece la obligación —nunca cumplida del todo— de mantener specs, OpenAPI, README y `CLAUDE.md` alineados entre sí.

### Lo que nos cuesta

- **Perdemos el «por qué», que es lo que el 0001 hacía mejor.** Un test demuestra que algo pasa; no dice por qué se decidió así ni qué alternativa se descartó. Los `proposal.md` archivados guardan que la incompatibilidad entre filtro direccionable y filtro no persistente se resolvió a favor del primero — un test de ese comportamiento no habría dejado constancia de que hubo una elección. Ese conocimiento deja de generarse el día que se deja de escribir changes.

- **Perdemos el `MODIFIED`, y con él la contradicción declarada.** El mecanismo de deltas obligaba a nombrar qué requisito volvías falso antes de cerrar el cambio. Los tests no obligan a nada parecido: se borra el test viejo, se escribe el nuevo, y en el diff no queda ninguna frase que diga «esto que afirmábamos ha dejado de ser cierto».

- **Solo se puede afirmar lo que es ejecutable.** Buena parte de los 169 escenarios no lo es tal como está escrita: los de pantalla —«el control de filtro es operable con teclado», «se avisa adónde ha ido la tarea»— no tienen nada que los ejecute mientras el frontend no tenga runner. Elevando los tests a única fuente de verdad, esos escenarios se quedan sin sitio: ni son verdad demostrada ni tienen ya un documento normativo donde vivir.

- **La suite hereda los problemas de la suite.** `config/database.ts` tiene una sola conexión, así que los tests functional escriben en el mismo `tmp/db.sqlite3` que el servidor de desarrollo. El aislamiento es una transacción global —un rollback, no un truncate—, y eso ya obligó a reescribir un test que daba por vacía una lista que no lo estaba. Un test que pasa por el motivo equivocado es peor que un requisito en prosa: la prosa no da falsa confianza.

- **Un test verde no dice qué cubre.** «24 tests en verde» no responde a qué parte del sistema está garantizada. Sin la disciplina de la regla 2 —citar el requisito—, la suite se convierte en un número que tranquiliza sin informar.

- **El coste se desplaza, no desaparece.** Cubrir de verdad los escenarios que quedan es mucho más trabajo que redactarlos. Mientras no se haga, esta decisión reduce lo que el proyecto **afirma** sin aumentar lo que **garantiza**: durante la transición sabremos menos, no más.

- **La deuda se vuelve visible y hay que sostener la mirada.** El día que esto entre en vigor, la respuesta honesta a «¿qué garantiza FlowSync?» son 24 tests. Es un número incómodo, y la tentación de volver a apoyarse en la spec —que suena mucho mejor— va a seguir ahí.
