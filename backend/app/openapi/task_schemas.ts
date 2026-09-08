import { ApiProperty, ApiPropertyOptional } from '@foadonis/openapi/decorators'
import { TASK_STATUSES, type TaskStatus } from '#models/task'

/**
 * Las formas que la API de tareas devuelve y acepta, declaradas para el
 * documento OpenAPI.
 *
 * Estas clases NO se instancian ni participan en runtime: solo llevan
 * metadatos. La fuente de verdad sigue siendo el transformer o el validador
 * correspondiente, y cada clase de aquí dice de cuál es espejo. Si cambia uno,
 * esto se queda mintiendo, y por eso cada bloque nombra a quién copia.
 */

/**
 * Espejo de `TaskAssigneeTransformer`. El email queda fuera a propósito: el
 * requisito «Lo que cada tarea muestra de su responsable» prohíbe exponerlo
 * junto a una tarea, y declararlo aquí sería anunciar una fuga que no existe.
 */
export class TaskAssigneeResponse {
  @ApiProperty({ type: 'number', example: 5 })
  declare id: number

  /** Nulo cuando la cuenta se registró sin nombre. Las iniciales llegan igual. */
  @ApiProperty({ type: 'string', nullable: true, example: 'Ada Lovelace' })
  declare fullName: string | null

  @ApiProperty({ type: 'string', example: 'AL' })
  declare initials: string
}

/**
 * Espejo de `TaskTransformer`: lo que devuelven la lista y la creación.
 */
export class TaskResponse {
  @ApiProperty({ type: 'number', example: 3 })
  declare id: number

  @ApiProperty({ type: 'string', example: 'Revisar el informe' })
  declare title: string

  @ApiProperty({ enum: [...TASK_STATUSES], example: 'pending' })
  declare status: TaskStatus

  @ApiProperty({ type: () => TaskAssigneeResponse })
  declare assignee: TaskAssigneeResponse

  @ApiProperty({ type: 'string', format: 'date-time' })
  declare createdAt: string

  @ApiProperty({ type: 'string', format: 'date-time' })
  declare updatedAt: string
}

/**
 * Espejo de `TaskDetailTransformer`: la tarea suelta, con vencimiento.
 *
 * Repite las propiedades de `TaskResponse` en vez de extenderla, y es
 * deliberado: el requisito «La lista no lleva el vencimiento» exige que la
 * lista no pueda enseñar `dueDate` ni `isOverdue`. Heredar ataría las dos
 * formas, y añadir un campo a la lista pasaría a añadirlo aquí —o al revés—
 * sin que nadie lo decidiera. Son dos contratos distintos porque tienen que
 * poder divergir.
 */
export class TaskDetailResponse {
  @ApiProperty({ type: 'number', example: 3 })
  declare id: number

  @ApiProperty({ type: 'string', example: 'Revisar el informe' })
  declare title: string

  @ApiProperty({ enum: [...TASK_STATUSES], example: 'pending' })
  declare status: TaskStatus

  @ApiProperty({ type: () => TaskAssigneeResponse })
  declare assignee: TaskAssigneeResponse

  /**
   * Un día del calendario, sin hora ni huso, o nulo si la tarea no tiene fecha.
   * No tener fecha es el estado normal de una tarea, no un dato a medias.
   */
  @ApiProperty({ type: 'string', format: 'date', nullable: true, example: '2026-09-30' })
  declare dueDate: string | null

  /**
   * Resuelto por el servidor contra el `today` de la petición. Quien consume la
   * API no compara fechas: lee este booleano.
   */
  @ApiProperty({ type: 'boolean', example: false })
  declare isOverdue: boolean

  @ApiProperty({ type: 'string', format: 'date-time' })
  declare createdAt: string

  @ApiProperty({ type: 'string', format: 'date-time' })
  declare updatedAt: string
}

/**
 * Toda respuesta correcta va envuelta en `{ data: ... }` por el `ApiSerializer`
 * de `providers/api_provider.ts`. Los tres envoltorios existen porque el
 * envoltorio es parte del contrato, no un detalle de implementación.
 */
export class TaskEnvelope {
  @ApiProperty({ type: () => TaskResponse })
  declare data: TaskResponse
}

export class TaskListEnvelope {
  @ApiProperty({ type: () => [TaskResponse] })
  declare data: TaskResponse[]
}

export class TaskDetailEnvelope {
  @ApiProperty({ type: () => TaskDetailResponse })
  declare data: TaskDetailResponse
}

/**
 * Un error suelto tal y como lo emite VineJS. `rule` y `field` faltan en los
 * errores que no vienen de la validación —el `401` del middleware de auth es
 * uno—, y por eso son opcionales aquí.
 */
export class ApiErrorItem {
  @ApiProperty({ type: 'string', example: 'The title field must be defined' })
  declare message: string

  @ApiPropertyOptional({ type: 'string', example: 'required' })
  declare rule?: string

  @ApiPropertyOptional({ type: 'string', example: 'title' })
  declare field?: string
}

/**
 * El formato de error de la API para el `401` y el `422`: los que llegan de
 * VineJS y del middleware de auth, que sí traen su propio `handle()`.
 *
 * El `404` NO usa este formato — ver `NotFoundResponse`.
 */
export class ApiErrorResponse {
  @ApiProperty({ type: () => [ApiErrorItem] })
  declare errors: ApiErrorItem[]
}

/**
 * El `404` de `findOrFail()`. `E_ROW_NOT_FOUND` de Lucid no define `handle()`,
 * así que no lo formatea nadie: cae en `renderErrorAsJSON()` del exception
 * handler, que fuera de modo debug responde `{ message }` a secas. No trae
 * `errors`, y declararlo como si lo trajera haría que un cliente generado
 * desde este documento leyera `errors[0].message` y recibiera `undefined`.
 *
 * En desarrollo la forma es todavía otra —el JSON de Youch, con la traza—,
 * porque `handler.ts` deja `debug = !app.inProduction`. Aquí se documenta la
 * de producción, que es la que un cliente puede dar por buena.
 */
export class NotFoundResponse {
  @ApiProperty({ type: 'string', example: 'Row not found' })
  declare message: string
}

/**
 * Espejo de `createTaskValidator`. El título es lo único que se acepta:
 * responsable y estado los pone el sistema, y no aparecen aquí porque
 * declararlos invitaría a enviarlos.
 */
export class CreateTaskBody {
  @ApiProperty({
    type: 'string',
    minLength: 1,
    maxLength: 200,
    example: 'Revisar el informe',
    description:
      'Se recortan los espacios de los extremos antes de validar, así que un título de solo espacios se rechaza igual que uno vacío.',
  })
  declare title: string
}

/** Espejo de `updateTaskStatusValidator`. */
export class UpdateTaskStatusBody {
  @ApiProperty({ enum: [...TASK_STATUSES], example: 'in_progress' })
  declare status: TaskStatus
}

/** Espejo de `setTaskDueDateValidator`. */
export class SetTaskDueDateBody {
  /** `null` es retirar la fecha, y es una operación normal, no un error. */
  @ApiProperty({ type: 'string', format: 'date', nullable: true, example: '2026-09-30' })
  declare dueDate: string | null

  /**
   * El día de quien mira, `AAAA-MM-DD`. Obligatorio y sin valor por defecto: la
   * respuesta devuelve la tarea con su condición de vencida ya resuelta, y el
   * servidor no puede suponer ese día sin dar la lectura equivocada a quien
   * esté en otro huso.
   */
  @ApiProperty({ type: 'string', format: 'date', example: '2026-09-07' })
  declare today: string
}
