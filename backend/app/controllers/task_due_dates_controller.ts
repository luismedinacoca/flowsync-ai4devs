import Task from '#models/task'
import { setTaskDueDateValidator, toCalendarDay } from '#validators/task'
import type { HttpContext } from '@adonisjs/core/http'
import TaskDetailTransformer from '#transformers/task_detail_transformer'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@foadonis/openapi/decorators'
import {
  ApiErrorResponse,
  NotFoundResponse,
  SetTaskDueDateBody,
  TaskDetailEnvelope,
} from '#openapi/task_schemas'

@ApiTags('Tasks')
@ApiBearerAuth()
@ApiParam({
  name: 'id',
  required: true,
  description: 'Identificador de la tarea.',
  schema: { type: 'integer', example: 3 },
})
@ApiResponse({
  status: 401,
  description: 'Falta el token de acceso o no es válido. Nada cambia en el espacio.',
  type: () => ApiErrorResponse,
})
export default class TaskDueDatesController {
  /**
   * Fijar, cambiar y retirar la fecha de vencimiento son la misma operación, y
   * por eso comparten endpoint: quitar la fecha no es borrar un recurso, es
   * poner el valor «sin fecha», que es un valor legítimo del campo.
   *
   * Endpoint propio en vez de un update genérico de la tarea, por el mismo
   * motivo que el estado: por ahí se colarían el título y el responsable, que
   * este change no permite tocar.
   *
   * Cualquiera con sesión puede cambiar la fecha de cualquier tarea, igual que
   * el estado. No se comprueba quién es el responsable.
   */
  @ApiOperation({
    summary: 'Fijar, cambiar o retirar la fecha de vencimiento',
    description:
      'Las tres cosas son la misma operación: retirar la fecha es enviar `dueDate: null`, un valor legítimo del campo y no un error, y por eso no hay endpoint aparte para borrarla. Una fecha ya pasada se acepta sin advertir nada. No toca el título, el responsable ni el estado. Cualquier cuenta con sesión puede hacerlo sobre cualquier tarea.',
  })
  @ApiBody({ type: () => SetTaskDueDateBody })
  @ApiResponse({
    status: 200,
    description:
      'La tarea ya actualizada, con su condición de vencida resuelta contra el `today` enviado, de modo que aplazar una tarea vencida deje de mostrarla vencida en esta misma respuesta.',
    type: () => TaskDetailEnvelope,
  })
  @ApiResponse({
    status: 404,
    description:
      'No existe ninguna tarea con ese identificador. Es el único error que no llega en el formato `{ errors }`: `E_ROW_NOT_FOUND` no lo formatea nadie y sale como `{ message }`.',
    type: () => NotFoundResponse,
  })
  @ApiResponse({
    status: 422,
    description:
      'La fecha es imposible o está mal formada —`2026-02-31`, `30/09/2026`—, o falta `today`. La tarea conserva intacta la fecha que tuviera antes.',
    type: () => ApiErrorResponse,
  })
  async update({ params, request, serialize }: HttpContext) {
    const task = await Task.findOrFail(params.id)
    const { today, dueDate } = await request.validateUsing(setTaskDueDateValidator)

    // El `DateTime` del validador se queda aquí: hacia dentro, una fecha de
    // vencimiento es un día en texto y nunca un instante.
    task.dueDate = dueDate === null ? null : toCalendarDay(dueDate)
    await task.save()
    await task.load('assignee')

    // Se devuelve ya resuelta contra el día de quien pide, para que aplazar una
    // tarea vencida deje de mostrarla vencida en esta misma respuesta.
    return serialize(TaskDetailTransformer.transform(task, toCalendarDay(today)))
  }
}
