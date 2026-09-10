# Cómo se revisa en FlowSync

Instrucciones para quien revisa un cambio, humano o automático. El árbitro es
`openspec/specs/<capability>/spec.md`; las reglas de proceso están en `CLAUDE.md`.

## Grave

Se reporta como hallazgo, con severidad, siempre:

- **Contradice un scenario de la spec.** Cita el título del scenario.
- **Publica un dato que la spec prohíbe** (email del responsable, hash, token).
- **Un `refactor` que cambia comportamiento.** Aquí ha pasado dos veces y las dos
  se colaron: `707c9b6` borró `if (this.status === 'done') return false` de
  `isOverdueOn`; `2ccf2c1` degradó `vine.enum(TASK_STATUSES)` a `vine.string()`.
  Si el diff cambia lo que el sistema responde, el commit no es un refactor.
- **Contrato que promete lo que el código no hace**: un `@ApiQuery` con `enum`
  sobre un validador que acepta cualquier cadena, un transformer que devuelve
  campos que el documento no declara.
- **Ruta o dato sin `middleware.auth()` que debería tenerlo.**

## Sugerencia

Nombres, estructura, duplicación, comentarios, orden de los ficheros, tests que
podrían existir pero cuya ausencia no rompe ningún scenario. No llevan severidad.

## Tope

**Máximo 3 sugerencias menores por revisión.** El resto se resume contado:
«7 sugerencias menores más, no listadas». Un informe de treinta líneas entierra
el hallazgo que importa entre las que no.

## Dónde no reportar

Nada de esto entra en una revisión: ya lo vigila otra comprobación, y repetirlo
gasta turnos y atención.

| No reportar | Quién lo vigila |
|---|---|
| `docs/api/openapi.json` desfasado | `.github/workflows/openapi.yml` (`npm run openapi:check`) |
| Formato, comillas, punto y coma, saltos | Prettier (`npm run format`) y el hook de `.claude/settings.json` |
| Reglas de lint | `eslint` en `backend/`, `oxlint` en `frontend/` |
| Errores de tipos | `npm run typecheck`, `npm run build` en el frontend |
| `backend/.adonisjs/**` y `backend/database/schema.ts` | Generados: se regeneran, no se editan |
| `frontend/src/components/ui/**` | shadcn/ui: se traen con el CLI, no se editan |
| `node_modules/`, `package-lock.json`, `tmp/` | No son código del proyecto |

## Evidencia

Para afirmar que el código **se comporta** de una manera, hay que citar
`archivo:línea` de donde se ha visto. Un nombre no es evidencia:
`listTasksValidator` suena a que valida la lista de estados y no lo hace
(`app/validators/task.ts:30`).

Si no se ha abierto el fichero, no se afirma: se dice «no verificado» y se deja
como pregunta. Un hallazgo inventado cuesta más caro que un hallazgo omitido,
porque quema la confianza en los otros cinco. En la última pasada, de 6 hallazgos
2 eran especulaciones sobre un driver que nadie había abierto y 1 era falso.
