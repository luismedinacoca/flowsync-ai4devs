import Task, { DEFAULT_LIST_STATUSES } from '#models/task'
import {
  createTaskValidator,
  listTasksValidator,
  taskReferenceDayValidator,
  toCalendarDay,
} from '#validators/task'
import type { HttpContext } from '@adonisjs/core/http'
import TaskTransformer from '#transformers/task_transformer'
import TaskDetailTransformer from '#transformers/task_detail_transformer'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@foadonis/openapi/decorators'
import {
  ApiErrorResponse,
  CreateTaskBody,
  NotFoundResponse,
  TaskDetailEnvelope,
  TaskEnvelope,
  TaskListEnvelope,
} from '#openapi/task_schemas'
import { TASK_STATUSES } from '#models/task'

@ApiTags('Tasks')
@ApiBearerAuth()
@ApiResponse({
  status: 401,
  description: 'Falta el token de acceso o no es válido. No se devuelve ninguna tarea.',
  type: () => ApiErrorResponse,
})
export default class TasksController {
  /**
   * La lista del espacio: una sola, la misma para todo el mundo, sin filtrar
   * por quién la pide. El responsable va precargado en la misma consulta —
   * es el 100 % de los accesos y resolverlo tarea a tarea sería el error caro
   * y evidente aquí.
   *
   * Admite acotarse por estado, y aquí hay tres caminos que no se cruzan:
   * un estado válido devuelve solo el suyo (aunque no haya ninguna, y eso es
   * una lista vacía legítima, no un error); no pedir nada devuelve lo que
   * sigue abierto; y un estado que no existe ni siquiera llega, porque el
   * validador lo corta antes con un 422. Devolverlo vacío sería el fallo
   * silencioso que esta lista no se puede permitir.
   *
   * Acotar es solo lectura: ninguna tarea cambia por consultarla.
   */
  @ApiOperation({
    summary: 'La lista compartida del equipo',
    description:
      'Devuelve la misma lista para cualquier cuenta que pida el mismo alcance, de la más reciente a la más antigua, entera y sin paginar. Sin `status` el alcance es lo que sigue abierto —pendientes y en curso—, no «todas»: no existe ningún alcance que mezcle las hechas con el resto. Nunca informa del vencimiento.',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description:
      'Acota la lista a un único estado. Su ausencia significa la vista por defecto, no «todas». No admite dos estados a la vez.',
    enum: [...TASK_STATUSES],
  })
  @ApiResponse({
    status: 200,
    description:
      'La lista del alcance pedido. Sus tareas NO traen `dueDate` ni `isOverdue`. Un estado válido sin tareas devuelve una lista vacía, que es una respuesta legítima y no un error.',
    type: () => TaskListEnvelope,
  })
  @ApiResponse({
    status: 422,
    description:
      'El `status` pedido no es ninguno de los tres del dominio. Se rechaza señalando el campo en lugar de responder una lista vacía, para que pedir algo que no existe y no encontrar nada sean distinguibles desde fuera.',
    type: () => ApiErrorResponse,
  })
  async index({ request, serialize }: HttpContext) {
    const { status } = await request.validateUsing(listTasksValidator)

    const query = Task.query().preload('assignee')

    if (status) {
      query.where('status', status)
    } else {
      // Sin filtro no es «todas»: lo hecho se queda fuera.
      query.whereIn('status', [...DEFAULT_LIST_STATUSES])
    }

    const tasks = await query
      .orderBy('createdAt', 'desc')
      // Desempate estable: dos tareas creadas en el mismo milisegundo tienen
      // la misma marca de tiempo, y sin esto su orden relativo sería el que
      // quisiera la base de datos.
      .orderBy('id', 'desc')

    return serialize(TaskTransformer.transform(tasks))
  }

  /**
   * Una tarea suelta, con todo lo que tiene: es la única lectura que informa
   * del vencimiento, y por eso es la única que exige el día de quien mira.
   */
  @ApiOperation({
    summary: 'Una tarea suelta, con su vencimiento',
    description:
      'La única lectura que informa del vencimiento, y por eso la única que exige `today`. No comprueba quién es el responsable: cualquiera con sesión la recibe entera.',
  })
  @ApiParam({
    name: 'id',
    required: true,
    description: 'Identificador de la tarea.',
    schema: { type: 'integer', example: 3 },
  })
  @ApiQuery({
    name: 'today',
    required: true,
    description:
      'El día de quien mira, `AAAA-MM-DD`. Obligatorio y sin valor por defecto: el servidor no sustituye el día que falte por el de su propio reloj, porque eso daría la lectura equivocada a quien esté en otro huso. La condición de vencida se resuelve en cada consulta contra este día.',
    schema: { type: 'string', format: 'date', example: '2026-09-07' },
  })
  @ApiResponse({
    status: 200,
    description: 'La tarea, con su fecha de vencimiento —o su ausencia— y su condición de vencida.',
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
    description: 'Falta `today` o no es una fecha válida. No se devuelve ninguna tarea.',
    type: () => ApiErrorResponse,
  })
  async show({ params, request, serialize }: HttpContext) {
    const { today } = await request.validateUsing(taskReferenceDayValidator)
    const task = await Task.findOrFail(params.id)
    await task.load('assignee')

    return serialize(TaskDetailTransformer.transform(task, toCalendarDay(today)))
  }

  /**
   * Crear cuesta un título. El responsable y el estado no se leen de la
   * petición ni aunque vengan: los pone el sistema.
   */
  @ApiOperation({
    summary: 'Crear una tarea con solo el título',
    description:
      'El título es el único dato que se pide. El responsable es la cuenta dueña del token y el estado es `pending`: los pone el sistema, y enviarlos en el cuerpo no cambia nada. La tarea nace además sin fecha de vencimiento, que tampoco se admite aquí.',
  })
  @ApiBody({ type: () => CreateTaskBody })
  @ApiResponse({
    status: 201,
    description: 'La tarea ya creada, a nombre de quien la envía y en estado `pending`.',
    type: () => TaskEnvelope,
  })
  @ApiResponse({
    status: 422,
    description:
      'El título falta, está vacío, es solo espacios o supera los 200 caracteres. No se crea ninguna tarea y no se guarda ninguna versión recortada del título.',
    type: () => ApiErrorResponse,
  })
  async store({ request, response, auth, serialize }: HttpContext) {
    const { title } = await request.validateUsing(createTaskValidator)
    const user = auth.getUserOrFail()

    // El estado va explícito y no se deja al valor por defecto de la columna:
    // el modelo recién creado no vuelve a leerse de la base de datos, así que
    // ese defecto no llegaría a la respuesta.
    const task = await Task.create({ title, status: 'pending', assigneeId: user.id })
    await task.load('assignee')

    // El estado se marca aparte y el cuerpo se devuelve: `serialize()` entrega
    // una promesa que resuelve el pipeline al devolverla, y pasársela a
    // `response.created()` deja la respuesta con el cuerpo vacío.
    response.status(201)
    return serialize(TaskTransformer.transform(task))
  }
}
